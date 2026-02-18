<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sales', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->onDelete('set null');
            $table->foreignId('customer_id')->nullable()->constrained('customers')->onDelete('set null');
            
            // Your 3.sql has a 'terminals' table. We haven't built it,
            // so I'll add the column but keep it simple for now.
            // We'd run 'php artisan make:migration create_terminals_table' first.
            // For now, I'll assume that table exists or just make it nullable.
            
            // $table->foreignId('terminal_id')->nullable()->constrained('terminals')->onDelete('set null');

            $table->decimal('total_amount', 10, 2);
            $table->decimal('paid_amount', 10, 2)->default(0.00);
            $table->decimal('due_amount', 10, 2); // Will be calculated

            // Replaces: paid_status_enum
            $table->string('status', 20)->default('unpaid'); // unpaid, partial, paid
            
            $table->text('notes')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sales');
    }
};