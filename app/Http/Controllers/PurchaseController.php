<?php

namespace App\Http\Controllers;

use App\Models\GlassInventory;
use App\Models\GlassStockType;
use App\Models\Purchase;
use App\Models\Supplier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage; // <--- Added
use Inertia\Inertia;
use Throwable;

class PurchaseController extends Controller
{
    public function index()
    {
        // Eager load the supplier for the listing page
        $purchases = Purchase::with('supplier')->latest()->get();
        return Inertia::render('Purchases/Index', compact('purchases'));
    }

    public function create()
    {
        // We need all suppliers and all defined glass types for dropdowns
        $suppliers = Supplier::all(['id', 'name']);
        $glassStockTypes = GlassStockType::all(['id', 'name', 'cost_per_sq_ft']);
        
        return Inertia::render('Purchases/Create', compact('suppliers', 'glassStockTypes'));
    }

    /**
     * Store a new purchase and populate inventory.
     * This is the core "Buy" logic.
     */
    public function store(Request $request)
    {
        // --- UPDATED VALIDATION ---
        $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'purchase_date' => 'required|date',
            'total_amount' => 'required|numeric|min:0',
            'paid_amount' => 'required|numeric|min:0',
            'items' => 'required|array|min:1',
            'items.*.glass_stock_type_id' => 'required|exists:glass_stock_types,id',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.sheet_width_in' => 'required|numeric|gt:0', // <-- ADDED
            'items.*.sheet_height_in' => 'required|numeric|gt:0', // <-- ADDED
            'items.*.cost_per_sq_ft' => 'required|numeric|min:0',
            'payment_due_date' => 'nullable|date|required_if:status,partial,unpaid', // Logic check below handles status, but for validation we can check paid_amount vs total
            'invoice_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,bmp,doc,docx|max:10240', // 10MB
        ]);

        // Custom validation for due date
        if ($request->paid_amount < $request->total_amount && empty($request->payment_due_date)) {
             return redirect()->back()->withErrors(['payment_due_date' => 'Payment due date is required for partial or unpaid purchases.']);
        }
        // --- END OF UPDATED VALIDATION ---

        try {
            DB::beginTransaction();

            $due = $request->total_amount - $request->paid_amount;
            $status = ($due <= 0.01) ? 'paid' : (($request->paid_amount > 0) ? 'partial' : 'unpaid');

            // Handle File Upload
            $invoicePath = null;
            if ($request->hasFile('invoice_file')) {
                $invoicePath = $request->file('invoice_file')->store('invoices', 'public');
            }

            $purchase = Purchase::create([
                // ... (purchase creation is unchanged) ...
                'supplier_id' => $request->supplier_id,
                'user_id' => Auth::id(),
                'purchase_date' => $request->purchase_date,
                'total_amount' => $request->total_amount,
                'paid_amount' => $request->paid_amount,
                'due_amount' => $due,
                'status' => $status,
                'notes' => $request->notes,
                'invoice_number' => $request->invoice_number,
                'payment_due_date' => ($status !== 'paid') ? $request->payment_due_date : null,
                'invoice_path' => $invoicePath,
            ]);

// --- UPDATED ITEM LOGIC ---
            foreach ($request->items as $item) {
                // Server-side calculation
                $sheet_sq_ft = ($item['sheet_width_in'] * $item['sheet_height_in']) / 144;
                $total_cost = $item['quantity'] * $sheet_sq_ft * $item['cost_per_sq_ft'];

                $purchaseItem = $purchase->items()->create([
                    'glass_stock_type_id' => $item['glass_stock_type_id'],
                    'quantity' => $item['quantity'],
                    'cost_per_sq_ft' => $item['cost_per_sq_ft'],
                    'sheet_width_in' => $item['sheet_width_in'], // <-- SAVE
                    'sheet_height_in' => $item['sheet_height_in'], // <-- SAVE
                    'sheet_sq_ft' => $sheet_sq_ft, // <-- SAVE
                    'total_cost' => $total_cost, // <-- SAVE
                ]);

                // Create the individual inventory rows
                for ($i = 0; $i < $item['quantity']; $i++) {
                    GlassInventory::create([
                        'glass_stock_type_id' => $item['glass_stock_type_id'],
                        'purchase_item_id' => $purchaseItem->id,
                        'batch_number' => $request->invoice_number,
                        'location' => $item['location'] ?? null,
                        'initial_width_in' => $item['sheet_width_in'], // <-- SAVE
                        'initial_height_in' => $item['sheet_height_in'], // <-- SAVE
                        'initial_sq_ft' => $sheet_sq_ft, // <-- SAVE
                        'current_sq_ft' => $sheet_sq_ft,
                        'status' => 'in_stock',
                        'is_offcut' => false // <-- SET FLAG TO FALSE
                    ]);
                }
            }
            // --- END OF UPDATED LOGIC ---

            DB::commit();
            
            return redirect()->route('purchases.index')->with('message', 'Purchase created and inventory stocked.');

        } catch (Throwable $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'Failed to create purchase. Error: ' . $e->getMessage()]);
        }
    }



    // ... edit, update, destroy methods ...

    // --- ADD THIS METHOD ---
    public function edit(Purchase $purchase)
    {
        // Get all suppliers for the dropdown
        $suppliers = Supplier::all(['id', 'name']);
        
        return Inertia::render('Purchases/Edit', [
            'purchase' => $purchase,
            'suppliers' => $suppliers,
        ]);
    }

    // --- ADD THIS METHOD ---
    public function update(Request $request, Purchase $purchase)
    {
        $request->validate([
            'supplier_id' => 'required|exists:suppliers,id',
            'purchase_date' => 'required|date',
            'invoice_number' => 'nullable|string',
            'paid_amount' => 'required|numeric|min:0|max:' . $purchase->total_amount,
            'notes' => 'nullable|string',
            'payment_due_date' => 'nullable|date',
            'invoice_file' => 'nullable|file|mimes:pdf,jpg,jpeg,png,bmp,doc,docx|max:10240',
        ]);

        $due = $purchase->total_amount - $request->paid_amount;
        $status = ($due <= 0.01) ? 'paid' : (($request->paid_amount > 0) ? 'partial' : 'unpaid');

        // Custom validation for due date
        if ($status !== 'paid' && empty($request->payment_due_date) && empty($purchase->payment_due_date)) {
             // If not paid, and no new date sent, and no existing date... strictly we should require it if the status is changing to partial/unpaid. 
             // But for simplicity, we'll enforce it if provided or if logic dictates.
             if(!$request->payment_due_date) {
                 return redirect()->back()->withErrors(['payment_due_date' => 'Payment due date is required for partial or unpaid purchases.']);
             }
        }
        
        $data = [
            'supplier_id' => $request->supplier_id,
            'purchase_date' => $request->purchase_date,
            'invoice_number' => $request->invoice_number,
            'paid_amount' => $request->paid_amount,
            'due_amount' => $due,
            'status' => $status,
            'notes' => $request->notes,
            'payment_due_date' => ($status !== 'paid') ? $request->payment_due_date : null,
        ];

        if ($request->hasFile('invoice_file')) {
            // Delete old file if exists
            if ($purchase->invoice_path) {
                Storage::disk('public')->delete($purchase->invoice_path);
            }
            $data['invoice_path'] = $request->file('invoice_file')->store('invoices', 'public');
        }

        $purchase->update($data);

        return redirect()->route('purchases.index')->with('message', 'Purchase updated successfully.');
    }

    public function complete(Purchase $purchase)
    {
        $purchase->update([
            'paid_amount' => $purchase->total_amount,
            'due_amount' => 0,
            'status' => 'paid',
        ]);

        return redirect()->back()->with('message', 'Purchase marked as completed.');
    }


    // Note: Updating/Deleting a purchase would need to handle inventory, which is complex.
    // We will skip this for now and focus on 'create'.
}