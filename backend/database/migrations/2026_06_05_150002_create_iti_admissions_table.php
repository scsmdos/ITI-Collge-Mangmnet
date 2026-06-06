<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('iti_admissions', function (Blueprint $table) {
            $table->id();
            $table->string('applicant_name');
            $table->string('father_name');
            $table->string('mobile');
            $table->string('email')->nullable();
            $table->string('address')->nullable();
            $table->date('dob')->nullable();
            $table->string('trade_applied');
            $table->string('batch_year');
            $table->string('qualification'); // 8th, 10th, 12th
            $table->enum('gender', ['Male', 'Female', 'Other'])->default('Male');
            // Document checklist
            $table->boolean('aadhar_submitted')->default(false);
            $table->boolean('marksheet_submitted')->default(false);
            $table->boolean('photo_submitted')->default(false);
            $table->boolean('tc_submitted')->default(false);
            $table->boolean('caste_cert_submitted')->default(false);
            // Status pipeline
            $table->enum('status', ['Enquiry', 'Applied', 'Documents Verified', 'Admitted', 'Rejected'])->default('Enquiry');
            $table->string('enquiry_source')->nullable(); // Walk-in, Phone, Online
            $table->text('remarks')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('iti_admissions');
    }
};
