<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Role; // <-- ADD THIS
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash; // <-- ADD THIS

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Run the seeder to create permissions and roles
        $this->call(PermissionsAndRolesSeeder::class);

        // 2. Find the roles we just created
        $adminRole = Role::where('name', 'Admin')->first();
        $salesRole = Role::where('name', 'Salesperson')->first();

        // 3. Create the default Admin User
        User::firstOrCreate(
            ['email' => 'admin@example.com'], // Find by email
            [ // Create with these details
                'name' => 'Admin User',
                'password' => Hash::make('password'), // Default password is 'password'
                'role_id' => $adminRole->id, // Assign the Admin role
            ]
        );

        // 4. Create a default Sales User
        User::firstOrCreate(
            ['email' => 'sales@example.com'], // Find by email
            [ // Create with these details
                'name' => 'Sales User',
                'password' => Hash::make('password'), // Default password is 'password'
                'role_id' => $salesRole->id, // Assign the Salesperson role
            ]
        );
        
        // 5. (Optional) Create a few random users for testing
        // User::factory(5)->create(); 
    }
}