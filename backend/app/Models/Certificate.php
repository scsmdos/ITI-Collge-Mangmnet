<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Certificate extends Model
{
    protected $table = 'iti_certificates';
    protected $fillable = [
        'student_name', 'roll_no', 'trade', 'batch_year', 'father_name',
        'certificate_type', 'purpose', 'status', 'requested_date',
        'issued_date', 'issued_by', 'certificate_no', 'fee_charged', 'remarks'
    ];
}
