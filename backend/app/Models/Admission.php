<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Admission extends Model
{
    protected $table = 'iti_admissions';
    protected $fillable = [
        'applicant_name', 'father_name', 'mobile', 'email', 'address', 'dob',
        'trade_applied', 'batch_year', 'qualification', 'gender',
        'aadhar_submitted', 'marksheet_submitted', 'photo_submitted',
        'tc_submitted', 'caste_cert_submitted', 'status', 'enquiry_source',
        'remarks'
    ];

    protected $casts = [
        'aadhar_submitted' => 'boolean',
        'marksheet_submitted' => 'boolean',
        'photo_submitted' => 'boolean',
        'tc_submitted' => 'boolean',
        'caste_cert_submitted' => 'boolean',
    ];
}
