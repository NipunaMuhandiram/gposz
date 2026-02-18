<?php

namespace App\Http\Controllers;

use App\Models\GlassGrade;
use Illuminate\Http\Request;
use Inertia\Inertia;

class GlassGradeController extends Controller
{
    public function index()
    {
        $glassGrades = GlassGrade::all();
        return Inertia::render('Glass/Grades/Index', compact('glassGrades'));
    }

    public function create()
    {
        return Inertia::render('Glass/Grades/Create');
    }

    public function store(Request $request)
    {
       $request->validate([
            'name' => 'required|string|max:50|unique:glass_grades',
            'price_multiplier' => 'nullable|numeric|min:0',
       ]);
       GlassGrade::create($request->all());
       return redirect()->route('glass-grades.index')->with('message', 'Glass Grade created');
    }

    // ... edit, update, destroy methods ...

    // --- ADD THIS METHOD ---
    public function edit(GlassGrade $glassGrade)
    {
        return Inertia::render('Glass/Grades/Edit', [
            'glassGrade' => $glassGrade,
        ]);
    }

    // --- ADD THIS METHOD ---
    public function update(Request $request, GlassGrade $glassGrade)
    {
        $request->validate([
            'name' => 'required|string|max:50|unique:glass_grades,name,' . $glassGrade->id,
            'price_multiplier' => 'nullable|numeric|min:0',
            'description' => 'nullable|string',
        ]);

        $glassGrade->update($request->all());

        return redirect()->route('glass-grades.index')->with('message', 'Glass Grade updated');
    }
}