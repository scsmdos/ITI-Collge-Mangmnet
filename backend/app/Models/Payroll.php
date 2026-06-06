<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payroll extends Model
{
    protected $table = 'iti_payrolls';
    protected $fillable = [
        'staff_name', 'designation', 'department', 'employee_id',
        'basic_salary', 'da', 'hra', 'ta', 'pf_deduction', 'other_deduction',
        'net_salary', 'month_year', 'payment_status', 'payment_date',
        'payment_mode', 'remarks'
    ];
}
