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
        Schema::table('sale_items', function (Blueprint $table) {
            // Add columns to record exactly what was sold
            // We make 'quantity' nullable because it's for products,
            // but we'll use 'glass_quantity' for this.
            // Let's re-use 'quantity' for both.
            $table->decimal('width_in', 8, 2)->nullable()->after('product_id');
            $table->decimal('height_in', 8, 2)->nullable()->after('width_in');
            
            // 'quantity' column (already exists): 
            // For Products, it's '5' squeegees.
            // For Glass, it's '3' pieces.
        });

        // We can now drop the 'is_offcut' flag as it's no longer needed.
        Schema::table('glass_inventory', function (Blueprint $table) {
            $table->dropColumn('is_offcut');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sale_items', function (Blueprint $table) {
            $table->dropColumn(['width_in', 'height_in']);
        });

        Schema::table('glass_inventory', function (Blueprint $table) {
            $table->boolean('is_offcut')->default(false);
        });
    }
};
