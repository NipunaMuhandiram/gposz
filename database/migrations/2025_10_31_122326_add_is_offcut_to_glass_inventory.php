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
        Schema::table('glass_inventory', function (Blueprint $table) {
            // This flag tracks if the sheet is new or an offcut
            $table->boolean('is_offcut')->default(false)->after('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('glass_inventory', function (Blueprint $table) {
            $table->dropColumn('is_offcut');
        });
    }
};