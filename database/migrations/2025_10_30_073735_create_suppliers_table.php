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
        // Based on your 3.sql schema for 'suppliers'
        Schema::create('suppliers', function (Blueprint $table) {
            $table->id(); // This replaces 'bigserial NOT NULL'
            $table->string('name', 100);
            $table->string('contact_name', 100)->nullable();
            $table->string('phone', 20)->nullable();
            $table->string('email', 100)->nullable();
            $table->text('address')->nullable();
            $table->text('notes')->nullable();
            
            // This replaces: "status supplier_status_enum NOT NULL DEFAULT 'active'"
            $table->string('status', 20)->default('active'); 
            
            $table->timestamps(); // This replaces 'created_at' and 'updated_at'
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('suppliers');
    }
};