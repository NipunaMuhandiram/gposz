<?php

// config/permissions.php
// This is the master list of all permissions the application knows about.

return [
    /*
     * Format: 'permission-name' => 'User-friendly description'
     */

    // General Admin
    'access-admin-area' => 'Access all admin & settings pages',

    // Products
    'manage-products' => 'Create, edit, and delete non-glass products',

    // Purchases
    'view-purchases' => 'View purchase history',
    'create-purchases' => 'Create new purchases & add stock',

    // Sales
    'delete-sales' => 'Delete sales records & restock inventory',
    
    // Suppliers
    'manage-suppliers' => 'Create, edit, and delete suppliers',

    // Customers
    'manage-customers' => 'Create, edit, and delete customers',

    // Glass Definitions
    'manage-glass-definitions' => 'Manage glass types, grades, and stock',
    
    // User Management
    'manage-users' => 'Create, edit, and delete users',
    'manage-roles' => 'Create, edit, and delete roles/permissions',

    // Expenses
    'manage-expenses' => 'Create, edit, and delete business expenses',

];