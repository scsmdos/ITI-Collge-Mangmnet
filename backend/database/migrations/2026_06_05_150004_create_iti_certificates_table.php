<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('iti_certificates', function (Blueprint $table) {
            $table->id();
            $table->string('student_name');
            $table->string('roll_no');
            $table->string('trade');
            $table->string('batch_year');
            $table->string('father_name')->nullable();
            $table->enum('certificate_type', [
                'Bonafide Certificate',
                'Character Certificate',
                'TC (Transfer Certificate)',
                'Marksheet Copy',
                'NCVT Certificate',
                'SCVT Certificate',
                'Course Completion Certificate'
            ]);
            $table->string('purpose')->nullable(); // why they need it
            $table->enum('status', ['Requested', 'Under Process', 'Ready', 'Issued'])->default('Requested');
            $table->date('requested_date');
            $table->date('issued_date')->nullable();
            $table->string('issued_by')->nullable();
            $table->string('certificate_no')->nullable(); // unique certificate number
            $table->decimal('fee_charged', 8, 2)->default(0);
            $table->text('remarks')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('iti_certificates');
    }
};
