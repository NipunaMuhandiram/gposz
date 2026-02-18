<?php

namespace App\Http\Controllers;

use App\Models\ExpenseCategory;
use Illuminate\Http\Request;

class ExpenseCategoryController extends Controller
{
    public function index()
    {
        return ExpenseCategory::all();
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|unique:expense_categories|max:255',
            'description' => 'nullable|string|max:255',
        ]);

        $category = ExpenseCategory::create($validated);

        return response()->json($category, 201);
    }
}
