<?php

namespace App\Http\Controllers;

use App\Models\Customer; // Changed
use Illuminate\Http\Request;
use Inertia\Inertia;

class CustomerController extends Controller
{
    public function index()
    {
        $customers = Customer::all(); // Changed
        return Inertia::render('Customers/Index', compact('customers')); // Changed
    }

    public function create()
    {
        return Inertia::render('Customers/Create'); // Changed
    }

    public function store(Request $request)
    {
       $request->validate([
            'name' => 'required|string|max:100',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:100',
            'address' => 'nullable|string',
            'discount_type' => 'nullable|in:percentage,fixed',
            'discount_value' => 'nullable|numeric|min:0',
       ]);

       $customer = Customer::create($request->all());

       if ($request->wantsJson()) {
           return response()->json($customer, 201);
       }

       return redirect()->route('customers.index')->with('message', 'Customer created successfully');
    }

    public function edit(Customer $customer) // Changed
    {
        return Inertia::render('Customers/Edit', compact('customer')); // Changed
    }

    public function update(Request $request, Customer $customer) // Changed
    {
        $request->validate([
            'name' => 'required|string|max:100',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:100',
            'address' => 'nullable|string',
            'status' => 'required|string|in:active,inactive',
            'discount_type' => 'nullable|in:percentage,fixed',
            'discount_value' => 'nullable|numeric|min:0',
        ]);

        $customer->update($request->all()); // Changed

        return redirect()->route('customers.index')->with('message', 'Customer updated successfully'); // Changed
    }

    public function destroy(Customer $customer) // Changed
    {
        $customer->delete(); // Changed
        return redirect()->route('customers.index')->with('message', 'Customer deleted successfully'); // Changed
    }
}