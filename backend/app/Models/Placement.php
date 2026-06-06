<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Placement extends Model
{
    protected $table = 'iti_placements';

    protected $fillable = ['student_id', 'company_name', 'job_role', 'package_or_stipend', 'status', 'placement_date'];

    public function student(): BelongsTo
    {
        return $this->belongsTo(Student::class, 'student_id');
    }
}
