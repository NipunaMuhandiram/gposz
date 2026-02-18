<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('glass_inventory', function (Blueprint $table) {
            $table->id();
            $table->foreignId('glass_stock_type_id')->constrained('glass_stock_types')->onDelete('restrict');
            
            // This links the physical sheet back to the purchase line item
            $table->foreignId('purchase_item_id')->constrained('purchase_items')->onDelete('cascade');

            $table->string('batch_number')->nullable();
            $table->string('location', 100)->nullable(); // e.g., "Rack A-1"
            
            $table->decimal('initial_sq_ft', 8, 2);
            $table->decimal('current_sq_ft', 8, 2);
            
            // Replaces: inventory_status_enum
            $table->string('status', 20)->default('in_stock'); // in_stock, reserved, sold, damaged
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('glass_inventory');
    }
};