<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Permission;
use App\Models\Role;

class PermissionsAndRolesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Get all permissions from the config file
        $allPermissionNames = config('permissions');
        $permissionIds = [];

        // Create each permission
        foreach ($allPermissionNames as $name => $description) {
            $permission = Permission::firstOrCreate(
                ['name' => $name],
                ['description' => $description]
            );
            $permissionIds[] = $permission->id;
        }
        
        // 2. Create Roles
        $adminRole = Role::firstOrCreate(['name' => 'Admin', 'description' => 'Super Administrator']);
        $salesRole = Role::firstOrCreate(['name' => 'Salesperson', 'description' => 'Standard sales user']);

        // 3. Attach ALL permissions to the Admin role
        $adminRole->permissions()->sync($permissionIds);

        // 4. (Optional) Attach specific permissions to the Salesperson role
        // For example, let's just give them permission to 'delete-sales'
        $deleteSalesPerm = Permission::where('name', 'delete-sales')->first();
        if ($deleteSalesPerm) {
            $salesRole->permissions()->sync([$deleteSalesPerm->id]);
        }
    }
}