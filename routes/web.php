<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;


use App\Http\Controllers\SupplierController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\GlassTypeController;
use App\Http\Controllers\GlassGradeController;
use App\Http\Controllers\GlassStockTypeController;
use App\Http\Controllers\PurchaseController;
use App\Http\Controllers\PosController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\ProductController;

use App\Http\Controllers\RoleController;
use App\Http\Controllers\PermissionController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\NotificationController;




Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// Route::middleware(['auth', 'verified'])->group(function () {
//     Route::get('/dashboard', [DashboardController::class, 'index'])->middleware(['auth', 'verified'])->name('dashboard');
    
//     // Route::resource('suppliers', SupplierController::class);
//     Route::resource('/suppliers', SupplierController::class);
//     Route::resource('/customers', CustomerController::class);
//     Route::resource('glass-types', GlassTypeController::class)->except(['show']);
//     Route::resource('glass-grades', GlassGradeController::class)->except(['show']);
//     Route::resource('glass-stock-types', GlassStockTypeController::class)->except(['show']);
//     Route::resource('purchases', PurchaseController::class);

//     Route::get('/pos', [PosController::class, 'index'])->name('pos.index');
//     Route::post('/pos/sale', [PosController::class, 'store'])->name('pos.store');
//     Route::resource('products', ProductController::class);

//     Route::resource('roles', RoleController::class);
//     Route::resource('permissions', PermissionController::class);
//     Route::resource('users', UserController::class)->except(['create', 'store', 'show']);
//     Route::resource('sales', SaleController::class)->except(['create', 'store']);

// });


// Route::get('/dashboard', [DashboardController::class, 'index'])->middleware(['auth', 'verified'])->name('dashboard');


Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    // --- Public Routes (for all logged-in users) ---
    Route::get('/pos', [PosController::class, 'index'])->name('pos.index');
    Route::post('/pos/sale', [PosController::class, 'store'])->name('pos.store');
    Route::get('/pos/{sale}/edit', [PosController::class, 'edit'])->name('pos.edit');
    Route::put('/pos/{sale}', [PosController::class, 'update'])->name('pos.update');
    
    // Sales History (everyone can view, but delete is protected in the controller)
    Route::resource('sales', SaleController::class)->except(['create', 'store']);


    // --- SPECIFIC PERMISSION ROUTES (THIS IS THE FIX) ---

    // Products
    Route::put('/products/{product}/restock', [ProductController::class, 'restock'])->name('products.restock')->middleware('can:manage-products');
    Route::resource('products', ProductController::class) ->middleware('can:manage-products');
        
    // Suppliers
    Route::resource('suppliers', SupplierController::class)->middleware('can:manage-suppliers');

    // Customers
    Route::resource('customers', CustomerController::class)->middleware('can:manage-customers');

    // Glass Definitions
    Route::resource('glass-types', GlassTypeController::class)->middleware('can:manage-glass-definitions');
    Route::resource('glass-grades', GlassGradeController::class)->middleware('can:manage-glass-definitions');
    Route::resource('glass-stock-types', GlassStockTypeController::class)->middleware('can:manage-glass-definitions');

    // Purchases (Split permissions)
    Route::put('/purchases/{purchase}/complete', [PurchaseController::class, 'complete'])->name('purchases.complete')->middleware('can:create-purchases');
    Route::resource('purchases', PurchaseController::class)->except(['create', 'store','show'])->middleware('can:view-purchases');
    Route::resource('purchases', PurchaseController::class)->only(['create', 'store'])->middleware('can:create-purchases');
    


    // User Management
    Route::resource('users', UserController::class)->except(['create', 'store', 'show'])->middleware('can:manage-users');
    
    // Roles & Permissions Management
    Route::resource('roles', RoleController::class)->middleware('can:manage-roles');
    Route::resource('permissions', PermissionController::class)->middleware('can:manage-roles'); // Controlled by 'manage-roles'

    // Expenses
    Route::resource('expenses', \App\Http\Controllers\ExpenseController::class)->middleware('can:manage-expenses');
    Route::post('/expense-categories', [\App\Http\Controllers\ExpenseCategoryController::class, 'store'])->name('expense-categories.store')->middleware('can:manage-expenses');

});



    // Notifications
    Route::get('/notifications/unread', [NotificationController::class, 'unread'])->name('notifications.unread'); // Polling endpoint
    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications.index'); // Full page
    Route::post('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])->name('notifications.markAsRead');
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.markAllAsRead');



require __DIR__.'/settings.php';
