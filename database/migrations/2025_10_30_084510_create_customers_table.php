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
        // Based on your 3.sql schema for 'customers'
        Schema::create('customers', function (Blueprint $table) {
            $table->id(); // Replaces bigserial
            $table->string('name', 100);
            $table->string('phone', 20)->nullable();
            $table->string('email', 100)->nullable();
            $table->text('address')->nullable();
            
            // This replaces: "status user_status_enum NOT NULL DEFAULT 'active'"
            // We'll use the same 'active'/'inactive' values as users/suppliers
            $table->string('status', 20)->default('active'); 
            
            $table->timestamps(); // Replaces created_at and updated_at
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('customers');
    }
};