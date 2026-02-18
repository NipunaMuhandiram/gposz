<?php

namespace App\Http\Controllers;

use App\Models\GlassType;
use Illuminate\Http\Request;
use Inertia\Inertia;

class GlassTypeController extends Controller
{
    public function index()
    {
        $glassTypes = GlassType::all();
        return Inertia::render('Glass/Types/Index', compact('glassTypes'));
    }

    public function create()
    {
        return Inertia::render('Glass/Types/Create');
    }

    public function store(Request $request)
    {
       $request->validate(['name' => 'required|string|max:100']);
       GlassType::create($request->all());
       return redirect()->route('glass-types.index')->with('message', 'Glass Type created');
    }

    public function edit(GlassType $glassType)
    {
        return Inertia::render('Glass/Types/Edit', [
            'glassType' => $glassType,
        ]);
    }

    // --- ADD THIS METHOD ---
    public function update(Request $request, GlassType $glassType)
    {
        $request->validate([
            'name' => 'required|string|max:100|unique:glass_types,name,' . $glassType->id,
            'description' => 'nullable|string',
        ]);

        $glassType->update($request->all());

        return redirect()->route('glass-types.index')->with('message', 'Glass Type updated');
    }
    
    // ... edit, update, destroy methods would follow the same pattern ...
}