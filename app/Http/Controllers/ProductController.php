<?php

namespace App\Http\Controllers;

use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ProductController extends Controller
{
    public function index()
    {
        return Inertia::render('Products/Index', [
            'products' => Product::all(),
        ]);
    }

    public function create()
    {
        $categories = Product::distinct()->whereNotNull('category')->pluck('category');
        return Inertia::render('Products/Create', [
            'categories' => $categories
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'sku' => 'nullable|string|max:50|unique:products,sku',
            'category' => 'nullable|string|max:50',
            'price' => 'required|numeric',
            'cost' => 'nullable|numeric',
            'stock' => 'required|integer',
            'unit' => 'nullable|string|max:20',
            'low_stock_threshold' => 'integer',
        ]);

        Product::create($validated);

        return redirect()->route('products.index')->with('message', 'Product created successfully.');
    }

    public function restock(Request $request, Product $product)
    {
        $validated = $request->validate([
            'quantity' => 'required|integer|min:0',
            'mode' => 'required|string|in:add,set',
            'cost' => 'nullable|numeric|min:0',
            'price' => 'nullable|numeric|min:0',
        ]);

        if ($validated['mode'] === 'add') {
             $product->stock += $validated['quantity'];
        } else {
             $product->stock = $validated['quantity'];
        }
        
        if (isset($validated['cost'])) {
            $product->cost = $validated['cost'];
        }
        
        if (isset($validated['price'])) {
            $product->price = $validated['price'];
        }

        $product->save();

        $message = $validated['mode'] === 'add' 
            ? "Stock added to '{$product->name}'." 
            : "Stock set for '{$product->name}'.";

        return redirect()->back()->with('message', "$message New stock: {$product->stock}");
    }

    public function edit(Product $product)
    {
        $categories = Product::distinct()->whereNotNull('category')->pluck('category');
        return Inertia::render('Products/Edit', [
            'product' => $product,
            'categories' => $categories
        ]);
    }

    public function update(Request $request, Product $product)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:100',
            'sku' => 'nullable|string|max:50|unique:products,sku,' . $product->id,
            'category' => 'nullable|string|max:50',
            'price' => 'required|numeric',
            'cost' => 'nullable|numeric',
            'stock' => 'required|integer',
            'unit' => 'nullable|string|max:20',
            'low_stock_threshold' => 'integer',
            'status' => 'string|in:active,inactive', // Added status validation
        ]);

        $product->update($validated);

        return redirect()->route('products.index')->with('message', 'Product updated successfully.');
    }

    public function destroy(Product $product)
    {
        $product->delete();

        return redirect()->route('products.index')->with('message', 'Product deleted successfully.');
    }
}
