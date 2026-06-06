<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('iti_notices', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('content');
            $table->enum('category', ['General', 'Exam', 'Holiday', 'Event', 'Meeting', 'Circular', 'Urgent'])->default('General');
            $table->enum('priority', ['Normal', 'Important', 'Urgent'])->default('Normal');
            $table->enum('audience', ['All', 'Students', 'Staff', 'Parents'])->default('All');
            $table->string('posted_by');
            $table->date('valid_till')->nullable();
            $table->date('event_date')->nullable();
            $table->string('event_venue')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('iti_notices');
    }
};
