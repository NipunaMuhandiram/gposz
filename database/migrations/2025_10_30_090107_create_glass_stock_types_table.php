<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('glass_stock_types', function (Blueprint $table) {
            $table->id();
            $table->foreignId('glass_type_id')->constrained('glass_types')->onDelete('cascade');
            $table->foreignId('glass_grade_id')->constrained('glass_grades')->onDelete('cascade');
            $table->decimal('thickness', 5, 2); // e.g., 6.00 (for 6mm)
            
            // This name will be auto-generated, like "6mm Tempered Grade A"
            $table->string('name', 255); 
            
            $table->text('description')->nullable();
            $table->decimal('cost_per_sq_ft', 8, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('glass_stock_types');
    }
};