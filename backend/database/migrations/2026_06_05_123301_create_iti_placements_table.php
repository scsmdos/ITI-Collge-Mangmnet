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
        Schema::create('iti_placements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('iti_students')->onDelete('cascade');
            $table->string('company_name');
            $table->string('job_role');
            $table->string('package_or_stipend'); // e.g. "Rs. 15,000/month stipend" or "Rs. 2.4 LPA"
            $table->string('status')->default('Placed'); // Placed, Apprenticeship, In-Training
            $table->date('placement_date');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('iti_placements');
    }
};
