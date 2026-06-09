<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Student extends Model
{
    protected $table = 'iti_students';

    protected $fillable = [
        'roll_no', 'name', 'father_name', 'mother_name', 'dob', 'gender',
        'category', 'aadhar_no', 'qualification', 'address', 'email', 'phone',
        'trade_id', 'batch_year', 'status', 'profile_photo'
    ];

    public function trade(): BelongsTo
    {
        return $this->belongsTo(Trade::class, 'trade_id');
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class, 'student_id');
    }

    public function marks(): HasMany
    {
        return $this->hasMany(Mark::class, 'student_id');
    }

    public function fees(): HasMany
    {
        return $this->hasMany(Fee::class, 'student_id');
    }

    public function placements(): HasMany
    {
        return $this->hasMany(Placement::class, 'student_id');
    }
}
