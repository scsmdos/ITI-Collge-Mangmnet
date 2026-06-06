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
        Schema::create('iti_marks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('student_id')->constrained('iti_students')->onDelete('cascade');
            $table->string('subject'); // e.g. Trade Theory, Practical, etc.
            $table->integer('marks_obtained');
            $table->integer('max_marks')->default(100);
            $table->date('exam_date')->nullable();
            $table->timestamps();

            $table->unique(['student_id', 'subject', 'exam_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('iti_marks');
    }
};
