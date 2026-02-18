<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sale_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('sale_id')->constrained('sales')->onDelete('cascade');
            
            // This is the "hybrid" part. An item can be EITHER
            // a piece of glass OR a standard product.
            $table->foreignId('inventory_id')->nullable()->constrained('glass_inventory')->onDelete('restrict');
            $table->foreignId('product_id')->nullable()->constrained('products')->onDelete('restrict');

            $table->integer('quantity'); // Used for products (e.g., 5 squeegees)
            $table->decimal('sq_ft_sold', 8, 2)->nullable(); // Used for glass
            
            $table->decimal('unit_price', 10, 2); // Price per sq_ft OR price per product
            $table->decimal('total_price', 10, 2);
            
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sale_items');
    }
};