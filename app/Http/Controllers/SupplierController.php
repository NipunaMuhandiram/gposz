<?php

namespace App\Http\Controllers;

use App\Models\Supplier; // Changed from Product
use Illuminate\Http\Request;
use Inertia\Inertia;

class SupplierController extends Controller
{
    public function index()
    {
        $suppliers = Supplier::all(); // Changed from Product
        return Inertia::render('Suppliers/Index', compact('suppliers')); // Changed path
    }

    public function create()
    {
        return Inertia::render('Suppliers/Create'); // Changed path
    }

    public function store(Request $request)
    {
       $request->validate([
            'name' => 'required|string|max:100',
            'contact_name' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:100',
            'address' => 'nullable|string',
            'notes' => 'nullable|string',
       ]);

       Supplier::create($request->all()); // Changed from Product
       return redirect()->route('suppliers.index')->with('message', 'Supplier created successfully'); // Changed route
    }

    public function edit(Supplier $supplier) // Changed from Product $product
    {
        return Inertia::render('Suppliers/Edit', compact('supplier')); // Changed path and variable
    }

    public function update(Request $request, Supplier $supplier) // Changed from Product $product
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'contact_name' => 'nullable|string|max:100',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:100',
            'address' => 'nullable|string',
            'notes' => 'nullable|string',
        ]);

        $supplier->update($request->all()); // Changed variable

        return redirect()->route('suppliers.index')->with('message', 'Supplier updated successfully'); // Changed route
    }

    public function destroy(Supplier $supplier) // Changed from Product $product
    {
        $supplier->delete(); // Changed variable
        return redirect()->route('suppliers.index')->with('message', 'Supplier deleted successfully'); // Changed route
    }
}