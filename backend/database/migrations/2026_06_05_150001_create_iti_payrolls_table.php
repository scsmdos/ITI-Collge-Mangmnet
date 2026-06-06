<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('iti_payrolls', function (Blueprint $table) {
            $table->id();
            $table->string('staff_name');
            $table->string('designation');
            $table->string('department');
            $table->string('employee_id')->unique();
            $table->decimal('basic_salary', 10, 2)->default(0);
            $table->decimal('da', 10, 2)->default(0);       // Dearness Allowance
            $table->decimal('hra', 10, 2)->default(0);      // House Rent Allowance
            $table->decimal('ta', 10, 2)->default(0);       // Travel Allowance
            $table->decimal('pf_deduction', 10, 2)->default(0);  // PF deduction
            $table->decimal('other_deduction', 10, 2)->default(0);
            $table->decimal('net_salary', 10, 2)->default(0);
            $table->string('month_year');  // e.g. "June 2026"
            $table->enum('payment_status', ['Pending', 'Paid'])->default('Pending');
            $table->date('payment_date')->nullable();
            $table->string('payment_mode')->nullable(); // Cash, Bank Transfer, Cheque
            $table->text('remarks')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('iti_payrolls');
    }
};
