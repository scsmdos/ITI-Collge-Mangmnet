<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\LibraryBook;
use App\Models\Payroll;
use App\Models\Admission;
use App\Models\Notice;
use App\Models\Certificate;

class NewModulesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 1. Seed Library Books
        $books = [
            [
                'title' => 'Basic Electrical Engineering',
                'author' => 'B.L. Theraja',
                'subject' => 'Electrical Science',
                'isbn' => '978-8121902441',
                'rack_no' => 'R-01-A',
                'total_copies' => 15,
                'available_copies' => 12,
                'status' => 'Available',
                'trade_subject' => 'Electrician'
            ],
            [
                'title' => 'Workshop Calculation and Science for ITI',
                'author' => 'Kapil Dev',
                'subject' => 'Workshop Calculation',
                'isbn' => '978-9352615605',
                'rack_no' => 'R-02-B',
                'total_copies' => 20,
                'available_copies' => 18,
                'status' => 'Available',
                'trade_subject' => 'Common'
            ],
            [
                'title' => 'Fitter Trade Practical',
                'author' => 'Balbir Singh',
                'subject' => 'Fitter Practical',
                'isbn' => '978-9350142349',
                'rack_no' => 'R-03-C',
                'total_copies' => 10,
                'available_copies' => 9,
                'issued_to_student' => 'Aman Gupta',
                'issued_to_roll' => 'ITI24F02',
                'issue_date' => '2026-06-01',
                'return_due_date' => '2026-06-15',
                'status' => 'Issued',
                'trade_subject' => 'Fitter'
            ],
            [
                'title' => 'COPA Theory & Practical Guide',
                'author' => 'S.K. Singh',
                'subject' => 'Computer Programming',
                'isbn' => '978-9351084224',
                'rack_no' => 'R-04-A',
                'total_copies' => 12,
                'available_copies' => 12,
                'status' => 'Available',
                'trade_subject' => 'COPA'
            ],
            [
                'title' => 'Welding Technology Handbook',
                'author' => 'O.P. Khanna',
                'subject' => 'Welding',
                'isbn' => '978-8174092144',
                'rack_no' => 'R-05-D',
                'total_copies' => 8,
                'available_copies' => 8,
                'status' => 'Available',
                'trade_subject' => 'Welder'
            ]
        ];

        foreach ($books as $book) {
            LibraryBook::create($book);
        }

        // 2. Seed Staff Payroll & Salary
        $payrolls = [
            [
                'staff_name' => 'Shri Rajesh Kumar',
                'designation' => 'Senior Electrician Instructor',
                'department' => 'Electrician Trade',
                'employee_id' => 'EMP001',
                'basic_salary' => 32000.00,
                'da' => 4800.00,
                'hra' => 6400.00,
                'ta' => 1500.00,
                'pf_deduction' => 3200.00,
                'other_deduction' => 500.00,
                'net_salary' => 41000.00,
                'month_year' => 'May 2026',
                'payment_status' => 'Paid',
                'payment_date' => '2026-05-31',
                'payment_mode' => 'Bank Transfer'
            ],
            [
                'staff_name' => 'Shri Sunil Sharma',
                'designation' => 'Fitter Instructor',
                'department' => 'Fitter Trade',
                'employee_id' => 'EMP002',
                'basic_salary' => 30000.00,
                'da' => 4500.00,
                'hra' => 6000.00,
                'ta' => 1500.00,
                'pf_deduction' => 3000.00,
                'other_deduction' => 0.00,
                'net_salary' => 39000.00,
                'month_year' => 'May 2026',
                'payment_status' => 'Paid',
                'payment_date' => '2026-05-31',
                'payment_mode' => 'Bank Transfer'
            ],
            [
                'staff_name' => 'Smt. Anita Verma',
                'designation' => 'COPA Instructor',
                'department' => 'Computer Science',
                'employee_id' => 'EMP003',
                'basic_salary' => 28000.00,
                'da' => 4200.00,
                'hra' => 5600.00,
                'ta' => 1500.00,
                'pf_deduction' => 2800.00,
                'other_deduction' => 0.00,
                'net_salary' => 36500.00,
                'month_year' => 'May 2026',
                'payment_status' => 'Paid',
                'payment_date' => '2026-05-31',
                'payment_mode' => 'Bank Transfer'
            ],
            [
                'staff_name' => 'Shri Manoj Singh',
                'designation' => 'Welder Instructor',
                'department' => 'Welder Trade',
                'employee_id' => 'EMP004',
                'basic_salary' => 26000.00,
                'da' => 3900.00,
                'hra' => 5200.00,
                'ta' => 1200.00,
                'pf_deduction' => 2600.00,
                'other_deduction' => 200.00,
                'net_salary' => 33500.00,
                'month_year' => 'May 2026',
                'payment_status' => 'Paid',
                'payment_date' => '2026-05-31',
                'payment_mode' => 'Bank Transfer'
            ],
            [
                'staff_name' => 'Shri Ramesh Chand',
                'designation' => 'Office Clerk',
                'department' => 'Administration',
                'employee_id' => 'EMP005',
                'basic_salary' => 18000.00,
                'da' => 2700.00,
                'hra' => 3600.00,
                'ta' => 1000.00,
                'pf_deduction' => 1800.00,
                'other_deduction' => 0.00,
                'net_salary' => 23500.00,
                'month_year' => 'June 2026',
                'payment_status' => 'Pending'
            ]
        ];

        foreach ($payrolls as $payroll) {
            Payroll::create($payroll);
        }

        // 3. Seed Admission Records
        $admissions = [
            [
                'applicant_name' => 'Ritesh Kumar Yadav',
                'father_name' => 'Suresh Yadav',
                'mobile' => '9888776655',
                'email' => 'ritesh@gmail.com',
                'address' => '12, Gomti Nagar, Lucknow',
                'dob' => '2008-07-15',
                'trade_applied' => 'Electrician',
                'batch_year' => '2026-2028',
                'qualification' => '10th Passed',
                'gender' => 'Male',
                'aadhar_submitted' => true,
                'marksheet_submitted' => true,
                'photo_submitted' => true,
                'status' => 'Documents Verified',
                'enquiry_source' => 'Walk-in'
            ],
            [
                'applicant_name' => 'Amit Vishwakarma',
                'father_name' => 'Ramachandra Vishwakarma',
                'mobile' => '9888776656',
                'email' => 'amit@gmail.com',
                'address' => 'Rajajipuram, Lucknow',
                'dob' => '2009-02-18',
                'trade_applied' => 'Fitter',
                'batch_year' => '2026-2028',
                'qualification' => '10th Passed',
                'gender' => 'Male',
                'aadhar_submitted' => true,
                'marksheet_submitted' => true,
                'photo_submitted' => true,
                'tc_submitted' => true,
                'status' => 'Admitted',
                'enquiry_source' => 'Phone'
            ],
            [
                'applicant_name' => 'Neha Sharma',
                'father_name' => 'Devender Sharma',
                'mobile' => '9888776657',
                'email' => 'neha@gmail.com',
                'address' => 'Indira Nagar, Lucknow',
                'dob' => '2007-12-05',
                'trade_applied' => 'COPA',
                'batch_year' => '2026-2027',
                'qualification' => '12th Passed',
                'gender' => 'Female',
                'aadhar_submitted' => true,
                'marksheet_submitted' => false,
                'status' => 'Applied',
                'enquiry_source' => 'Online'
            ],
            [
                'applicant_name' => 'Shubham Singh',
                'father_name' => 'Rajesh Singh',
                'mobile' => '9888776658',
                'email' => 'shubham@gmail.com',
                'address' => 'Alambagh, Lucknow',
                'dob' => '2009-08-22',
                'trade_applied' => 'Welder',
                'batch_year' => '2026-2027',
                'qualification' => '8th Passed',
                'gender' => 'Male',
                'status' => 'Enquiry',
                'enquiry_source' => 'Walk-in'
            ]
        ];

        foreach ($admissions as $admission) {
            Admission::create($admission);
        }

        // 4. Seed Notices
        $notices = [
            [
                'title' => 'NCVT Semester Exam Registration July 2026',
                'content' => 'All students are hereby informed that the registration for NCVT Semester Exams scheduled in July 2026 has started. Please submit your exam form and clearing dues before June 20th, 2026.',
                'category' => 'Exam',
                'priority' => 'Urgent',
                'audience' => 'Students',
                'posted_by' => 'Principal Office',
                'valid_till' => '2026-06-20'
            ],
            [
                'title' => 'Summer Vacation Holiday Notice',
                'content' => 'The college will remain closed from June 10th to June 25th, 2026 on account of summer vacation. Regular classes will resume on June 26th.',
                'category' => 'Holiday',
                'priority' => 'Normal',
                'audience' => 'All',
                'posted_by' => 'Principal',
                'valid_till' => '2026-06-25'
            ],
            [
                'title' => 'Annual Sports Meet & Cultural Event 2026',
                'content' => 'The annual sports meet and cultural celebration is scheduled on June 8th and 9th in the main playground. Students interested in participating in 100m race, kabaddi, or singing should register with their trade instructors by June 6th.',
                'category' => 'Event',
                'priority' => 'Important',
                'audience' => 'Students',
                'posted_by' => 'Sports Coordinator',
                'valid_till' => '2026-06-09',
                'event_date' => '2026-06-08',
                'event_venue' => 'Main Playground'
            ],
            [
                'title' => 'Staff Meeting: Academic Syllabus Review',
                'content' => 'A mandatory academic review meeting for all trade instructors will be held in the Conference Room to discuss syllabus progress and practical exam readiness.',
                'category' => 'Meeting',
                'priority' => 'Normal',
                'audience' => 'Staff',
                'posted_by' => 'Academic Incharge',
                'valid_till' => '2026-06-06',
                'event_date' => '2026-06-06',
                'event_venue' => 'Conference Room'
            ]
        ];

        foreach ($notices as $notice) {
            Notice::create($notice);
        }

        // 5. Seed Certificates
        $certificates = [
            [
                'student_name' => 'Aakash Yadav',
                'roll_no' => 'ITI24E01',
                'trade' => 'Electrician',
                'batch_year' => '2024-2026',
                'father_name' => 'Manoj Yadav',
                'certificate_type' => 'Bonafide Certificate',
                'purpose' => 'For applying for State Scholarship Scheme',
                'status' => 'Issued',
                'requested_date' => '2026-06-01',
                'issued_date' => '2026-06-03',
                'issued_by' => 'Principal',
                'certificate_no' => 'ITI/2026/BON/042',
                'fee_charged' => 50.00
            ],
            [
                'student_name' => 'Pooja Kumari',
                'roll_no' => 'ITI25C01',
                'trade' => 'COPA',
                'batch_year' => '2025-2026',
                'father_name' => 'Rajendra Prasad',
                'certificate_type' => 'Character Certificate',
                'purpose' => 'For joining part-time job',
                'status' => 'Ready',
                'requested_date' => '2026-06-03',
                'certificate_no' => 'ITI/2026/CHA/019',
                'fee_charged' => 30.00
            ],
            [
                'student_name' => 'Rahul Vishwakarma',
                'roll_no' => 'ITI24F01',
                'trade' => 'Fitter',
                'batch_year' => '2024-2026',
                'father_name' => 'Lalchand Vishwakarma',
                'certificate_type' => 'TC (Transfer Certificate)',
                'purpose' => 'Family relocation to another city',
                'status' => 'Under Process',
                'requested_date' => '2026-06-04',
                'fee_charged' => 100.00
            ],
            [
                'student_name' => 'Rohit Pal',
                'roll_no' => 'ITI25W01',
                'trade' => 'Welder',
                'batch_year' => '2025-2026',
                'father_name' => 'Shiv Pal',
                'certificate_type' => 'Marksheet Copy',
                'purpose' => 'Lost original marksheet',
                'status' => 'Requested',
                'requested_date' => '2026-06-05',
                'fee_charged' => 150.00
            ]
        ];

        foreach ($certificates as $cert) {
            Certificate::create($cert);
        }
    }
}
