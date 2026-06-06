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
        Schema::create('iti_schedules', function (Blueprint $table) {
            $table->id();
            $table->foreignId('trade_id')->constrained('iti_trades')->onDelete('cascade');
            $table->foreignId('instructor_id')->constrained('iti_instructors')->onDelete('cascade');
            $table->string('subject_name');
            $table->string('day_of_week'); // Monday, Tuesday, etc.
            $table->string('start_time'); // e.g. 09:00 AM
            $table->string('end_time');   // e.g. 01:00 PM
            $table->string('room_no');
            $table->string('type'); // Class, Practical, Exam
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('iti_schedules');
    }
};
