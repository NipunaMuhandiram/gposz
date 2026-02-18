<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RoleController extends Controller
{
    public function index()
    {
        // Eager load the count of permissions for the index page
        $roles = Role::withCount('permissions')->get();
        return Inertia::render('Roles/Index', compact('roles'));
    }

   public function create()
    {
        // --- THIS IS THE CHANGE ---
        // Get all permissions to show on the create page
        $allPermissions = Permission::all(['id', 'name']);
        
        return Inertia::render('Roles/Create', [
            'allPermissions' => $allPermissions, // <-- PASS THEM TO THE VIEW
        ]);
        // -------------------------
    }
    public function store(Request $request)
    {
        // --- THIS IS THE CHANGE ---
        $request->validate([
            'name' => 'required|string|max:50|unique:roles',
            'description' => 'nullable|string',
            'permissions' => 'nullable|array', // <-- VALIDATE THE NEW ARRAY
            'permissions.*' => 'integer|exists:permissions,id',
        ]);

        // Create the role
        $role = Role::create($request->only('name', 'description'));

        // Attach the permissions
        $role->permissions()->sync($request->input('permissions', [])); // <-- SYNC PERMISSIONS

        return redirect()->route('roles.index')->with('message', 'Role created');
        // -------------------------
    }

    public function edit(Role $role)
    {
        // Get all permissions
        $allPermissions = Permission::all(['id', 'name']);
        
        // Get the IDs of permissions this role *already has*
        $rolePermissions = $role->permissions()->pluck('permissions.id')->toArray();

        return Inertia::render('Roles/Edit', [
            'role' => $role,
            'allPermissions' => $allPermissions,
            'rolePermissions' => $rolePermissions,
        ]);
    }

    public function update(Request $request, Role $role)
    {
        $request->validate([
            'name' => 'required|string|max:50|unique:roles,name,' . $role->id,
            'description' => 'nullable|string',
            'permissions' => 'nullable|array', // This will be an array of Permission IDs
            'permissions.*' => 'integer|exists:permissions,id',
        ]);

        // Update the role's name and description
        $role->update($request->only('name', 'description'));

        // Sync the permissions
        // This is the magic: Laravel will add/remove records from the
        // 'permission_role' pivot table to match the array provided.
        $role->permissions()->sync($request->input('permissions', []));

        return redirect()->route('roles.index')->with('message', 'Role updated');
    }

    public function destroy(Role $role)
    {
        // Note: You might want to check if this role is assigned to users first
        $role->delete();
        return redirect()->route('roles.index')->with('message', 'Role deleted');
    }
}