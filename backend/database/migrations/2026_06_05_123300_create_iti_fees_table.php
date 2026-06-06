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
        Schema::create('iti_fees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('iti_students')->onDelete('cascade');
            $table->decimal('total_amount', 10, 2)->default(12000.00); // Standard ITI annual course fee
            $table->decimal('paid_amount', 10, 2)->default(0.00);
            $table->string('status')->default('Pending'); // Paid, Pending, Partial
            $table->date('payment_date')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('iti_fees');
    }
};
