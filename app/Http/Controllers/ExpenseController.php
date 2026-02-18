<?php

namespace App\Http\Controllers;

use App\Models\Expense;
use App\Models\ExpenseCategory;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Storage;

class ExpenseController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $expenses = Expense::with(['user', 'category'])
            ->latest('expense_date')
            ->paginate(10);
            
        $categories = ExpenseCategory::all();
        
        return Inertia::render('Expenses/Index', [
            'expenses' => $expenses,
            'categories' => $categories,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'description' => 'nullable|string|max:255',
            'amount' => 'required|numeric|min:0',
            'expense_category_id' => 'nullable|exists:expense_categories,id',
            'expense_date' => 'required|date',
            'reference' => 'nullable|string|max:255',
            'evidence' => 'nullable|file|max:10240', // 10MB max
        ]);

        $data = $validated;
        unset($data['evidence']);

        if ($request->hasFile('evidence')) {
            $path = $request->file('evidence')->store('expense-evidence', 'public');
            $data['evidence_path'] = $path;
        }

        $request->user()->expenses()->create($data);

        return redirect()->back()->with('success', 'Expense created successfully.');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Expense $expense)
    {
        $validated = $request->validate([
            'description' => 'nullable|string|max:255',
            'amount' => 'required|numeric|min:0',
            'expense_category_id' => 'nullable|exists:expense_categories,id',
            'expense_date' => 'required|date',
            'reference' => 'nullable|string|max:255',
            'evidence' => 'nullable|file|max:10240',
        ]);
        
        $data = $validated;
        unset($data['evidence']);

        if ($request->hasFile('evidence')) {
            // Delete old evidence if exists
            if ($expense->evidence_path) {
                Storage::disk('public')->delete($expense->evidence_path);
            }
            $path = $request->file('evidence')->store('expense-evidence', 'public');
            $data['evidence_path'] = $path;
        }

        $expense->update($data);

        return redirect()->back()->with('success', 'Expense updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Expense $expense)
    {
        if ($expense->evidence_path) {
            Storage::disk('public')->delete($expense->evidence_path);
        }
        
        $expense->delete();

        return redirect()->back()->with('success', 'Expense deleted successfully.');
    }
}
