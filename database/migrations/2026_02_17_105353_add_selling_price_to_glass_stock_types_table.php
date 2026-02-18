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
        Schema::table('glass_stock_types', function (Blueprint $table) {
            $table->decimal('selling_price', 8, 2)->default(0.00)->after('cost_per_sq_ft');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('glass_stock_types', function (Blueprint $table) {
            $table->dropColumn('selling_price');
        });
    }
};
