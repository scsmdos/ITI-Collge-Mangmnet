<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Student;
use App\Models\Fee;
use App\Models\Placement;
use Carbon\Carbon;

class FeesAndPlacementsSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $students = Student::all();
        if ($students->count() === 0) {
            return;
        }

        // 1. Seed Fees for each student
        $feeAmounts = [0, 6000, 12000]; // Pending, Partial, Fully Paid
        foreach ($students as $student) {
            $paid = $feeAmounts[array_rand($feeAmounts)];
            $status = 'Pending';
            if ($paid === 12000) {
                $status = 'Paid';
            } elseif ($paid > 0) {
                $status = 'Partial';
            }

            Fee::create([
                'student_id' => $student->id,
                'total_amount' => 12000.00,
                'paid_amount' => $paid,
                'status' => $status,
                'payment_date' => $status !== 'Pending' ? Carbon::now()->subDays(rand(5, 30))->format('Y-m-d') : null,
            ]);
        }

        // 2. Seed Placements for a few students
        $companies = [
            [
                'company_name' => 'Maruti Suzuki India Ltd.',
                'job_role' => 'Junior Technician Apprentice',
                'package_or_stipend' => 'Rs. 16,800/month stipend',
                'status' => 'Apprenticeship',
            ],
            [
                'company_name' => 'Tata Motors Ltd.',
                'job_role' => 'Associate Fitter Trainee',
                'package_or_stipend' => 'Rs. 2.15 LPA',
                'status' => 'Placed',
            ],
            [
                'company_name' => 'L&T Construction',
                'job_role' => 'Assistant Electrician',
                'package_or_stipend' => 'Rs. 2.40 LPA',
                'status' => 'Placed',
            ],
            [
                'company_name' => 'Suzuki Motor Gujarat',
                'job_role' => 'Welding Technician Apprentice',
                'package_or_stipend' => 'Rs. 15,200/month stipend',
                'status' => 'Apprenticeship',
            ]
        ];

        // Let's place 4 students
        $studentsToPlace = $students->take(4);
        $idx = 0;
        foreach ($studentsToPlace as $student) {
            $comp = $companies[$idx];
            Placement::create([
                'student_id' => $student->id,
                'company_name' => $comp['company_name'],
                'job_role' => $comp['job_role'],
                'package_or_stipend' => $comp['package_or_stipend'],
                'status' => $comp['status'],
                'placement_date' => Carbon::now()->subDays(rand(10, 45))->format('Y-m-d'),
            ]);
            $idx++;
        }
    }
}
