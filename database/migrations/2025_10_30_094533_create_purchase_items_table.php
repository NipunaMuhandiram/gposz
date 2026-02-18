<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('purchase_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('purchase_id')->constrained('purchases')->onDelete('cascade');
            $table->foreignId('glass_stock_type_id')->constrained('glass_stock_types')->onDelete('restrict');
            
            $table->integer('quantity'); // e.g., 5 sheets
            $table->decimal('cost_per_sq_ft', 8, 2);
            $table->decimal('total_cost'); // Will be calculated (qty * size * cost)
            
            // We store the size of *one sheet* here
            $table->decimal('sheet_sq_ft', 8, 2); 
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('purchase_items');
    }
};