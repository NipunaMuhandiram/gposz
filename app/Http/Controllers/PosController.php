<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\GlassInventory;
use App\Models\Product;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Throwable;

class PosController extends Controller
{
    public function index()
    {
        $customers = Customer::all(['id', 'name', 'discount_type', 'discount_value']);
        // We now get ALL inventory data, including new fields
        $glassInventory = GlassInventory::with('glassStockType')
            ->where('status', 'in_stock')
            ->where('current_sq_ft', '>', 0)
            ->get();
        $products = Product::where('stock', '>', 0)->get();

        $recentSales = Sale::with(['customer', 'user', 'items.product', 'items.glassInventory.glassStockType'])
            ->where('status', '!=', 'held')
            ->latest()
            ->take(5)
            ->get();

        $heldOrders = Sale::with(['customer', 'user', 'items.product', 'items.glassInventory.glassStockType'])
            ->where('status', 'held')
            ->latest()
            ->get();

        return Inertia::render('POS/Index', compact('customers', 'glassInventory', 'products', 'recentSales', 'heldOrders'));
    }

    public function store(Request $request)
    {
        $this->validateSale($request);
        
        try {
            DB::beginTransaction();
            
            $due = $request->total_amount - $request->paid_amount;
            
            if ($request->action === 'hold') {
                $status = 'held';
            } else {
                $status = ($due <= 0) ? 'paid' : (($request->paid_amount > 0) ? 'partial' : 'unpaid');
            }
            
            $customerId = $request->customer_id === 'walk-in' ? null : $request->customer_id;

            $invoiceNumber = null;
            if ($request->action !== 'hold') {
                $lastInvoice = Sale::max(DB::raw('CAST(invoice_number AS UNSIGNED)'));
                $invoiceNumber = $lastInvoice ? $lastInvoice + 1 : 1;
            }

            $sale = Sale::create([
                'invoice_number' => $invoiceNumber,
                'user_id' => Auth::id(),
                'customer_id' => $customerId,
                'walk_in_name' => $customerId ? null : $request->walk_in_name,
                'walk_in_mobile' => $customerId ? null : $request->walk_in_mobile,
                'total_amount' => $request->total_amount,
                'paid_amount' => $request->paid_amount,
                'due_amount' => $due,
                'status' => $status,
                'status' => $status,
                'notes' => $request->notes,
                'discount_amount' => $request->discount_amount ?? 0,
            ]);

            $this->processSaleItems($request, $sale);

            DB::commit();
            
            // Eager load relationships for receipt
            $sale->load('items.product', 'items.glassInventory.glassStockType', 'customer', 'user');

            $message = ($status === 'held') ? 'Order held successfully!' : 'Sale completed successfully!';

            if ($status === 'held') {
                 return redirect()->route('pos.index')->with(['message' => $message]);
            }

            return redirect()->route('pos.index')->with([
                'message' => $message,
                'receipt_sale' => $sale
            ]);

        } catch (Throwable $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'Sale failed. ' . $e->getMessage()]);
        }
    }

    public function edit(Sale $sale)
    {
        $sale->load('items.product', 'items.glassInventory.glassStockType', 'customer');

        $customers = Customer::all(['id', 'name', 'discount_type', 'discount_value']);
        
        // Base Inventory (In Stock or belonging to this sale)
        $inventorySheets = GlassInventory::with('glassStockType')
             ->where('status', 'in_stock')
             ->orWhere(function($query) use ($sale) {
                 $query->whereIn('id', $sale->items->pluck('inventory_id')->filter());
             })
             ->get();

        $products = Product::all();

        // Virtual Restock Logic
        $glassInventory = $inventorySheets->map(function ($inv) use ($sale) {
            $saleItems = $sale->items->where('inventory_id', $inv->id);
            foreach ($saleItems as $item) {
                // Add back sold area to simulate availability
                $inv->current_sq_ft += $item->sq_ft_sold;
            }
            return $inv;
        })->filter(function($inv) {
             return $inv->current_sq_ft > 0;
        })->values();

        $products = $products->map(function ($prod) use ($sale) {
             $saleItems = $sale->items->where('product_id', $prod->id);
             foreach ($saleItems as $item) {
                 $prod->stock += $item->quantity;
             }
             return $prod;
        })->filter(function($p) { return $p->stock > 0; })->values();


        $recentSales = Sale::with(['customer', 'items', 'user']) // Eager load relationships
            ->where('status', '!=', 'held')
            ->latest()
            ->take(5)
            ->get();

        $heldOrders = Sale::with(['customer', 'items', 'user']) // Eager load relationships
            ->where('status', 'held')
            ->latest()
            ->get();

        return Inertia::render('POS/Index', [
            'customers' => $customers,
            'glassInventory' => $glassInventory,
            'products' => $products,
            'sale' => $sale,
            'recentSales' => $recentSales,
            'heldOrders' => $heldOrders,
        ]);
    }

    public function update(Request $request, Sale $sale)
    {
        $this->validateSale($request);

        try {
            DB::beginTransaction();

            // 1. REVERT OLD INVENTORY
            foreach ($sale->items as $item) {
                if ($item->inventory_id) {
                    $inv = GlassInventory::find($item->inventory_id);
                    if ($inv) {
                        $inv->current_sq_ft += $item->sq_ft_sold;
                        $inv->status = 'in_stock';
                        $inv->save();
                    }
                } elseif ($item->product_id) {
                    $prod = Product::find($item->product_id);
                    if ($prod) {
                        $prod->increment('stock', $item->quantity);
                    }
                }
            }
            
            // 2. DELETE OLD ITEMS
            $sale->items()->delete();

            // 3. UPDATE SALE DETAILS
            $due = $request->total_amount - $request->paid_amount;
            
            if ($request->action === 'hold') {
                 $status = 'held';
            } else {
                 $status = ($due <= 0) ? 'paid' : (($request->paid_amount > 0) ? 'partial' : 'unpaid');
            }
            
            $customerId = $request->customer_id === 'walk-in' ? null : $request->customer_id;

            $invoiceData = [];
            if ($request->action !== 'hold' && !$sale->invoice_number) {
                 $lastInvoice = Sale::max(DB::raw('CAST(invoice_number AS UNSIGNED)'));
                 $invoiceData['invoice_number'] = $lastInvoice ? $lastInvoice + 1 : 1;
            }

            $sale->update(array_merge([
                'user_id' => Auth::id(),
                'customer_id' => $customerId,
                'walk_in_name' => $customerId ? null : $request->walk_in_name,
                'walk_in_mobile' => $customerId ? null : $request->walk_in_mobile,
                'total_amount' => $request->total_amount,
                'paid_amount' => $request->paid_amount,
                'due_amount' => $due,
                'status' => $status,
                'notes' => $request->notes,
            ], $invoiceData));
            
             // Separate update for discount_amount to ensure it's saved even if not in the array merge above (safety)
            $sale->update(['discount_amount' => $request->discount_amount ?? 0]);

            // 4. PROCESS NEW ITEMS
            $this->processSaleItems($request, $sale);

            DB::commit();
            return redirect()->route('pos.index')->with('message', 'Sale updated successfully!');

        } catch (Throwable $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'Update failed. ' . $e->getMessage()]);
        }
    }

    private function validateSale(Request $request) {
        $request->validate([
            'customer_id' => [
                'required',
                function ($attribute, $value, $fail) {
                    if ($value !== 'walk-in' && !\App\Models\Customer::where('id', $value)->exists()) {
                         $fail('The selected customer is invalid.');
                    }
                },
            ],
            'walk_in_name' => 'nullable|string|max:255',
            'walk_in_mobile' => 'nullable|string|max:255',

            'paid_amount' => 'required|numeric|min:0',
            'total_amount' => 'required|numeric|min:0',
            'discount_amount' => 'nullable|numeric|min:0',
            'items' => 'required|array|min:1',
            'items.*.type' => 'required|in:glass,product',
            'items.*.id' => 'required|integer',
            'items.*.unit_price' => 'required|numeric',
            'items.*.width_in' => 'nullable|required_if:items.*.type,glass|numeric|gt:0',
            'items.*.height_in' => 'nullable|required_if:items.*.type,glass|numeric|gt:0',
            'items.*.quantity' => 'required|integer|gt:0',
            'items.*.sq_ft_sold' => 'nullable|required_if:items.*.type,glass|numeric|gt:0',
            'items.*.total_price' => 'required|numeric',
        ]);
    }

    private function processSaleItems(Request $request, Sale $sale) {
        foreach ($request->items as $item) {
            if ($item['type'] === 'glass') {
                $inventorySheet = GlassInventory::findOrFail($item['id']);
                
                $area_per_piece = ($item['width_in'] * $item['height_in']) / 144;
                $total_area_sold = $area_per_piece * $item['quantity'];
                $total_price = $total_area_sold * $item['unit_price'];

                if ($total_area_sold > $inventorySheet->current_sq_ft + 0.01) {
                    throw new \Exception("Not enough AREA on sheet #{$inventorySheet->id}. Requested: {$total_area_sold} sq.ft, Available: {$inventorySheet->current_sq_ft} sq.ft.");
                }

                $sale->items()->create([
                    'inventory_id' => $item['id'],
                    'width_in' => $item['width_in'],
                    'height_in' => $item['height_in'],
                    'quantity' => $item['quantity'],
                    'sq_ft_sold' => $total_area_sold,
                    'unit_price' => $item['unit_price'],
                    'total_price' => $total_price,
                ]);
                
                $inventorySheet->current_sq_ft -= $total_area_sold;
                if ($inventorySheet->current_sq_ft <= 0.01) {
                    $inventorySheet->status = 'sold';
                    $inventorySheet->current_sq_ft = 0;
                }
                $inventorySheet->save();

            } else if ($item['type'] === 'product') {
                $product = Product::findOrFail($item['id']);
                if ($product->stock < $item['quantity']) {
                    throw new \Exception('Not enough stock for ' . $product->name);
                }
                $sale->items()->create([
                    'product_id' => $item['id'],
                    'quantity' => $item['quantity'],
                    'sq_ft_sold' => null,
                    'unit_price' => $item['unit_price'],
                    'total_price' => $item['total_price'],
                ]);
                $product->decrement('stock', $item['quantity']);
            }
        }
    }
}