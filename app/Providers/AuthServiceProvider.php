<?php

namespace App\Providers;

use App\Models\User;
use App\Models\Permission;
use Illuminate\Support\Facades\Gate;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\QueryException;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        //
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();

        // Use a try-catch block. This is crucial because this code
        // runs BEFORE migrations. Without this, 'php artisan migrate'
        // will fail because the 'permissions' table doesn't exist yet.
        try {
            // Check if the table exists
            if (Schema::hasTable('permissions')) {
                // Get all permissions from the database
                $permissions = Permission::all();

                // Create a Gate (e.g., 'delete-sales') for each permission
                foreach ($permissions as $permission) {
                    Gate::define($permission->name, function (User $user) use ($permission) {
                        // We will add a helper function to our User model
                        // to make this check clean.
                        return $user->hasPermission($permission->name);
                    });
                }
            }
        } catch (QueryException $e) {
            // If the database isn't ready, just log it and continue.
            \Log::warning("Could not register permissions: " . $e->getMessage());
        }
    }
}