<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\GlassInventory;
use App\Models\Product;
use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Throwable;
use Illuminate\Support\Facades\Gate;

class SaleController extends Controller
{
    /**
     * READ (Index): Display a list of all sales.
     */
    public function index()
    {
        $sales = Sale::with('customer', 'user')->latest()->get();
        return Inertia::render('Sales/Index', compact('sales'));
    }

    /**
     * READ (Show): Display the details of a single sale.
     */
    public function show(Sale $sale)
    {
        // Load the sale with all its items and the related item details
        $sale->load([
            'customer', 
            'user', 
            'items.product', // Load the product details for product items
            'items.glassInventory.glassStockType' // Load the glass "SKU" for glass items
        ]);
        
        return Inertia::render('Sales/Show', compact('sale'));
    }

    /**
     * UPDATE (Edit): Show the form to edit a sale's "safe" details.
     */
    public function edit(Sale $sale)
    {
        $customers = Customer::all(['id', 'name']);
        return Inertia::render('Sales/Edit', [
            'sale' => $sale,
            'customers' => $customers,
        ]);
    }

    /**
     * UPDATE (Update): Handle the submission of the edit form.
     */
    public function update(Request $request, Sale $sale)
    {
        $request->validate([
            'customer_id' => 'required|exists:customers,id',
            'paid_amount' => 'required|numeric|min:0|max:' . $sale->total_amount,
            'notes' => 'nullable|string',
        ]);

        $due = $sale->total_amount - $request->paid_amount;
        $status = ($due <= 0.01) ? 'paid' : (($request->paid_amount > 0) ? 'partial' : 'unpaid');

        $sale->update([
            'customer_id' => $request->customer_id,
            'paid_amount' => $request->paid_amount,
            'due_amount' => $due,
            'status' => $status,
            'notes' => $request->notes,
        ]);

        return redirect()->route('sales.index')->with('message', 'Sale updated successfully.');
    }

    /**
     * DELETE (Destroy): Delete a sale and RESTOCK the inventory.
     * This is the complex "Return" logic.
     */
    public function destroy(Sale $sale)
    {
        // Allow deleting IF it's a "held" order OR if user has permission
        if ($sale->status !== 'held' && Gate::denies('delete-sales')) {
            // If not, send them back with an error
            return redirect()->back()->withErrors(['error' => 'You do not have permission to delete sales.']);
        }
        try {
            DB::beginTransaction();

            // 1. Get all items from the sale
            $saleItems = $sale->items()->get();

            foreach ($saleItems as $item) {
                // 2. Check if it was a Product
                if ($item->product_id) {
                    $product = Product::find($item->product_id);
                    if ($product) {
                        // Add the stock back
                        $product->increment('stock', $item->quantity);
                    }
                } 
                // 3. Check if it was Glass
                else if ($item->inventory_id) {
                    $inventorySheet = GlassInventory::find($item->inventory_id);
                    if ($inventorySheet) {
                        // Add the sq_ft back and set status to 'in_stock'
                        $inventorySheet->current_sq_ft += $item->sq_ft_sold;
                        $inventorySheet->status = 'in_stock';
                        $inventorySheet->save();
                    }
                }
            }

            // 4. Now that inventory is restocked, delete the sale.
            $sale->delete();

            DB::commit();
            return redirect()->back()->with('message', 'Sale deleted and inventory restocked.');

        } catch (Throwable $e) {
            DB::rollBack();
            return redirect()->back()->withErrors(['error' => 'Failed to delete sale: ' . $e->getMessage()]);
        }
    }
}