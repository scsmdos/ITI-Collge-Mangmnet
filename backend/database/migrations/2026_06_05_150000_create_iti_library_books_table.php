<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('iti_library_books', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('author');
            $table->string('subject');
            $table->string('isbn')->nullable();
            $table->string('rack_no')->nullable();
            $table->integer('total_copies')->default(1);
            $table->integer('available_copies')->default(1);
            $table->string('issued_to_student')->nullable(); // student name
            $table->string('issued_to_roll')->nullable();
            $table->date('issue_date')->nullable();
            $table->date('return_due_date')->nullable();
            $table->date('returned_date')->nullable();
            $table->decimal('fine_amount', 8, 2)->default(0);
            $table->enum('status', ['Available', 'Issued', 'Lost', 'Damaged'])->default('Available');
            $table->string('trade_subject')->nullable(); // which trade this book is for
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('iti_library_books');
    }
};
