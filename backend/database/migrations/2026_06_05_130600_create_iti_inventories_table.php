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
        Schema::create('iti_inventories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trade_id')->constrained('iti_trades')->onDelete('cascade');
            $table->string('item_name');
            $table->integer('total_qty');
            $table->integer('available_qty');
            $table->string('condition'); // Good, Needs Repair, Condemned
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('iti_inventories');
    }
};
