<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Inspiring; // Keep this
use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\Permission;
use Illuminate\Support\Facades\Log;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        // Your custom quote logic
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');
        
        $user = $request->user();

    //    $permissions = Permission::pluck('name')->toArray();

    // Log for debugging
     // Get the current user's permissions from their role
        $permissions = $request->user()
            ? $request->user()->role
                ? $request->user()->role->permissions->pluck('name')->toArray()
                : []
            : [];
    // Log::debug('Permissions sent to Inertia:', $permissions);
    

        return [
            ...parent::share($request), // This provides the base 'auth' object
            'name' => config('app.name'),
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            
         'auth' => [
            'user' => fn () => $request->user()
                ? $request->user()->only('id', 'name', 'email', 'role_id')
                : null,

            // Here we get all permission names from the table
            'permissions' => $permissions,
        ],

            // Share whether the system is currently "event locked". This
            // reads the EVENT_LOCKED env flag (replace with DB/setting if needed).
            'eventLocked' => filter_var(env('EVENT_LOCKED', false), FILTER_VALIDATE_BOOLEAN),
            // -----------------------

            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'flash' => [
                'message' => fn () => $request->session()->get('message'),
                'receipt_sale' => fn () => $request->session()->get('receipt_sale'),
            ],
        ];
    }
}
