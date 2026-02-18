<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Middleware to block access to most authenticated routes when the application
 * is in an "event locked" state. When locked, only the dashboard route (and
 * commonly-allowed auth routes) remain accessible.
 */
class EventLock
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next)
    {
        // Determine whether the app is currently event-locked.
        // This uses the environment variable EVENT_LOCKED (boolean-like).
        // You can replace this with a DB-backed setting if preferred.
        $locked = filter_var(env('EVENT_LOCKED', false), FILTER_VALIDATE_BOOLEAN);

        if (! $locked) {
            return $next($request);
        }

        // Allow the dashboard page and its subpaths
        if ($request->is('dashboard') || $request->is('dashboard/*')) {
            return $next($request);
        }

        // Allow authentication routes (login, logout, password, verification)
        // so users can still re-authenticate if needed.
        $allowedAuthPatterns = [
            'login', 'logout', 'password/*', 'forgot-password', 'reset-password*',
            'register', // optional: keep if you want registration available
            'email/verify*'
        ];

        foreach ($allowedAuthPatterns as $pattern) {
            if ($request->is($pattern)) {
                return $next($request);
            }
        }

        // Allow common public endpoints (home, assets, vendor paths)
        $publicPatterns = ['/', 'home', 'api/*', 'assets/*', 'build/*', 'mix-manifest.json', 'favicon.ico'];
        foreach ($publicPatterns as $pattern) {
            if ($request->is($pattern)) {
                return $next($request);
            }
        }

        // For GET requests redirect to dashboard; for others, return 403.
        if ($request->isMethod('get')) {
            return redirect()->to('/dashboard');
        }

        abort(403, 'Site is currently locked — only the dashboard is available.');
    }
}
