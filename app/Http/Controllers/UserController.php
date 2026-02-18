<?php

namespace App\Http\Controllers;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        // Eager load the role name for the listing
        $users = User::with('role')->get();
        return Inertia::render('Users/Index', compact('users'));
    }

    public function edit(User $user)
    {
        // Get all available roles for the dropdown
        $roles = Role::all(['id', 'name']);
        
        return Inertia::render('Users/Edit', [
            'userToEdit' => $user, // Renamed to avoid conflict with auth user
            'roles' => $roles,
        ]);
    }

    public function update(Request $request, User $user)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
            'role_id' => 'nullable|integer|exists:roles,id',
            'password' => ['nullable', 'confirmed', Rules\Password::defaults()],
        ]);

        // Prepare data for update
        $data = [
            'name' => $request->name,
            'email' => $request->email,
            'role_id' => $request->role_id,
        ];

        // Only update password if one is provided
        if ($request->filled('password')) {
            $data['password'] = Hash::make($request->password);
        }

        $user->update($data);

        return redirect()->route('users.index')->with('message', 'User updated successfully');
    }

    public function destroy(User $user)
    {
        // Add logic to prevent self-deletion
        if ($user->id === auth()->id()) {
            return redirect()->back()->withErrors(['error' => 'You cannot delete yourself.']);
        }
        
        $user->delete();
        return redirect()->route('users.index')->with('message', 'User deleted');
    }
}