<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Trade;
use App\Models\Student;
use App\Models\Instructor;
use App\Models\Attendance;
use App\Models\Mark;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 0. Seed Admin User
        if (!\App\Models\User::where('email', 'mkiti@gmail.com')->exists()) {
            \App\Models\User::create([
                'name' => 'MK ITI Admin',
                'email' => 'mkiti@gmail.com',
                'password' => \Illuminate\Support\Facades\Hash::make('123456'),
            ]);
        }

        // 1. Seed Trades
        $trades = [
            [
                'name' => 'Electrician',
                'code' => 'ELEC',
                'duration_years' => 2,
            ],
            [
                'name' => 'Fitter',
                'code' => 'FITT',
                'duration_years' => 2,
            ],
            [
                'name' => 'Computer Operator & Programming Assistant',
                'code' => 'COPA',
                'duration_years' => 1,
            ],
            [
                'name' => 'Welder',
                'code' => 'WELD',
                'duration_years' => 1,
            ]
        ];

        $tradeModels = [];
        foreach ($trades as $trade) {
            $tradeModels[] = Trade::create($trade);
        }

        // 2. Seed Instructors
        $instructors = [
            [
                'name' => 'Shri Rajesh Kumar',
                'email' => 'rajesh.electrician@iti.edu',
                'phone' => '9876543210',
                'trade_id' => $tradeModels[0]->id,
            ],
            [
                'name' => 'Shri Sunil Sharma',
                'email' => 'sunil.fitter@iti.edu',
                'phone' => '9876543211',
                'trade_id' => $tradeModels[1]->id,
            ],
            [
                'name' => 'Smt. Anita Verma',
                'email' => 'anita.copa@iti.edu',
                'phone' => '9876543212',
                'trade_id' => $tradeModels[2]->id,
            ],
            [
                'name' => 'Shri Manoj Singh',
                'email' => 'manoj.welder@iti.edu',
                'phone' => '9876543213',
                'trade_id' => $tradeModels[3]->id,
            ],
        ];

        foreach ($instructors as $instructor) {
            Instructor::create($instructor);
        }

        // 3. Seed Students
        $studentsData = [
            // Electrician (2024-2026 Batch)
            ['roll_no' => 'ITI24E01', 'name' => 'Aakash Yadav', 'email' => 'aakash@gmail.com', 'phone' => '9123456780', 'trade_id' => $tradeModels[0]->id, 'batch_year' => '2024-2026', 'status' => 'Active'],
            ['roll_no' => 'ITI24E02', 'name' => 'Deepak Maurya', 'email' => 'deepak@gmail.com', 'phone' => '9123456781', 'trade_id' => $tradeModels[0]->id, 'batch_year' => '2024-2026', 'status' => 'Active'],
            ['roll_no' => 'ITI24E03', 'name' => 'Vikram Rathore', 'email' => 'vikram@gmail.com', 'phone' => '9123456782', 'trade_id' => $tradeModels[0]->id, 'batch_year' => '2024-2026', 'status' => 'Active'],
            
            // Fitter (2024-2026 Batch)
            ['roll_no' => 'ITI24F01', 'name' => 'Rahul Vishwakarma', 'email' => 'rahul@gmail.com', 'phone' => '9123456783', 'trade_id' => $tradeModels[1]->id, 'batch_year' => '2024-2026', 'status' => 'Active'],
            ['roll_no' => 'ITI24F02', 'name' => 'Aman Gupta', 'email' => 'aman@gmail.com', 'phone' => '9123456784', 'trade_id' => $tradeModels[1]->id, 'batch_year' => '2024-2026', 'status' => 'Active'],
            ['roll_no' => 'ITI24F03', 'name' => 'Sandeep Prajapati', 'email' => 'sandeep@gmail.com', 'phone' => '9123456785', 'trade_id' => $tradeModels[1]->id, 'batch_year' => '2024-2026', 'status' => 'Active'],
            
            // COPA (2025-2026 Batch)
            ['roll_no' => 'ITI25C01', 'name' => 'Pooja Kumari', 'email' => 'pooja@gmail.com', 'phone' => '9123456786', 'trade_id' => $tradeModels[2]->id, 'batch_year' => '2025-2026', 'status' => 'Active'],
            ['roll_no' => 'ITI25C02', 'name' => 'Karan Singh', 'email' => 'karan@gmail.com', 'phone' => '9123456787', 'trade_id' => $tradeModels[2]->id, 'batch_year' => '2025-2026', 'status' => 'Active'],
            ['roll_no' => 'ITI25C03', 'name' => 'Nisha Patel', 'email' => 'nisha@gmail.com', 'phone' => '9123456788', 'trade_id' => $tradeModels[2]->id, 'batch_year' => '2025-2026', 'status' => 'Active'],
            
            // Welder (2025-2026 Batch)
            ['roll_no' => 'ITI25W01', 'name' => 'Rohit Pal', 'email' => 'rohit@gmail.com', 'phone' => '9123456789', 'trade_id' => $tradeModels[3]->id, 'batch_year' => '2025-2026', 'status' => 'Active'],
            ['roll_no' => 'ITI25W02', 'name' => 'Sunny Kashyap', 'email' => 'sunny@gmail.com', 'phone' => '9123456790', 'trade_id' => $tradeModels[3]->id, 'batch_year' => '2025-2026', 'status' => 'Active'],
        ];

        $studentModels = [];
        foreach ($studentsData as $studentData) {
            $studentModels[] = Student::create($studentData);
        }

        // 4. Seed Attendances (for the last 30 days)
        $statuses = ['Present', 'Present', 'Present', 'Present', 'Present', 'Absent', 'Leave'];
        $remarksList = [
            'Absent' => ['Sick leave', 'Family event', 'Out of town', 'Personal work', 'Unexcused'],
            'Leave' => ['Medical leave approved', 'Prior permission', 'Sister\'s wedding', 'Official duty']
        ];
        for ($i = 0; $i < 30; $i++) {
            $carbonDate = Carbon::now()->subDays($i);
            if ($carbonDate->isSunday()) {
                continue;
            }
            $date = $carbonDate->format('Y-m-d');
            foreach ($studentModels as $student) {
                // Random status (weighted towards Present)
                $status = $statuses[array_rand($statuses)];
                
                $remarks = null;
                if ($status === 'Absent' && rand(1, 10) <= 6) {
                    $remarks = $remarksList['Absent'][array_rand($remarksList['Absent'])];
                } elseif ($status === 'Leave') {
                    $remarks = $remarksList['Leave'][array_rand($remarksList['Leave'])];
                }

                Attendance::create([
                    'student_id' => $student->id,
                    'date' => $date,
                    'status' => $status,
                    'remarks' => $remarks,
                ]);
            }
        }

        // 5. Seed Marks (Theory, Practical, Workshop)
        $subjects = ['Trade Theory', 'Trade Practical', 'Workshop Calculation'];
        foreach ($studentModels as $student) {
            foreach ($subjects as $subject) {
                $maxMarks = ($subject === 'Trade Practical') ? 250 : 100;
                $marksObtained = ($subject === 'Trade Practical') 
                    ? rand(180, 240) 
                    : rand(60, 95);

                Mark::create([
                    'student_id' => $student->id,
                    'subject' => $subject,
                    'marks_obtained' => $marksObtained,
                    'max_marks' => $maxMarks,
                    'exam_date' => Carbon::now()->subMonths(1)->format('Y-m-d'),
                ]);
            }
        }
    }
}
