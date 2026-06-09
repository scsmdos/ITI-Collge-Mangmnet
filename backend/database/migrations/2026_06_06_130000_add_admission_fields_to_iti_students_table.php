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
        Schema::table('iti_students', function (Blueprint $table) {
            $table->string('father_name')->nullable()->after('name');
            $table->string('mother_name')->nullable()->after('father_name');
            $table->date('dob')->nullable()->after('mother_name');
            $table->string('gender')->nullable()->after('dob');
            $table->string('category')->nullable()->after('gender');
            $table->string('aadhar_no')->nullable()->after('category');
            $table->string('qualification')->nullable()->after('aadhar_no');
            $table->text('address')->nullable()->after('qualification');
            $table->string('profile_photo')->nullable()->after('status');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('iti_students', function (Blueprint $table) {
            $table->dropColumn([
                'father_name', 'mother_name', 'dob', 'gender',
                'category', 'aadhar_no', 'qualification', 'address', 'profile_photo'
            ]);
        });
    }
};
