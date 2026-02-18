<?php

namespace App\Http\Controllers;

use App\Models\Permission;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PermissionController extends Controller
{
    public function index()
    {
        $permissions = Permission::all();
        return Inertia::render('Permissions/Index', compact('permissions'));
    }

    public function create()
    {
        // 1. Get all permissions defined in the config file
        $masterList = config('permissions');
        
        // 2. Get all permissions already in the database
        $dbList = Permission::pluck('name')->all();

        // 3. Find which permissions are in the config but NOT in the database
        //    array_flip($dbList) turns ['access-admin'] into ['access-admin' => 0]
        //    array_diff_key finds all keys in $masterList that are not in the flipped $dbList
        $availablePermissions = array_diff_key($masterList, array_flip($dbList));
        
        return Inertia::render('Permissions/Create', [
            // Pass the available permissions as an array of {name, description}
            'availablePermissions' => array_map(function($name, $description) {
                return [
                    'name' => $name,
                    'description' => $description,
                ];
            }, array_keys($availablePermissions), $availablePermissions)
        ]);
    }

    public function store(Request $request)
    {
       $request->validate([
            // Validate that the name is a non-empty string
            'name' => 'required|string|max:50|unique:permissions',
       ]);

       // Get the description from our master config file
       $name = $request->name;
       $description = config('permissions')[$name] ?? 'No description provided in config.';

       Permission::create([
            'name' => $name,
            'description' => $description,
       ]);

       return redirect()->route('permissions.index')->with('message', 'Permission created');
    }

    public function edit(Permission $permission)
    {
        return Inertia::render('Permissions/Edit', [
            'permission' => $permission,
        ]);
    }

    public function update(Request $request, Permission $permission)
    {
        // We will only allow updating the description.
        // The name (e.g., 'access-admin-area') is tied to the code and MUST NOT change.
        $request->validate([
            'description' => 'nullable|string',
        ]);

        $permission->update($request->only('description'));

        return redirect()->route('permissions.index')->with('message', 'Permission updated');
    }

    public function destroy(Permission $permission)
    {
        // When a permission is deleted, it is also removed from all roles (due to 'onDelete(cascade)')
        $permission->delete();
        return redirect()->route('permissions.index')->with('message', 'Permission deleted. It is now available to be added again.');
    }
}