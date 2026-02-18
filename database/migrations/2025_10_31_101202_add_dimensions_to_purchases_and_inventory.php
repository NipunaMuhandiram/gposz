<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Add dimension columns to the purchase invoice item
        Schema::table('purchase_items', function (Blueprint $table) {
            $table->decimal('sheet_width_in', 8, 2)->after('cost_per_sq_ft');
            $table->decimal('sheet_height_in', 8, 2)->after('sheet_width_in');
        });

        // Add dimension columns to the physical inventory item
        // We name them 'initial_' because they will not change after the first cut.
        Schema::table('glass_inventory', function (Blueprint $table) {
            $table->decimal('initial_width_in', 8, 2)->after('location');
            $table->decimal('initial_height_in', 8, 2)->after('initial_width_in');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('purchase_items', function (Blueprint $table) {
            $table->dropColumn(['sheet_width_in', 'sheet_height_in']);
        });

        Schema::table('glass_inventory', function (Blueprint $table) {
            $table->dropColumn(['initial_width_in', 'initial_height_in']);
        });
    }
};