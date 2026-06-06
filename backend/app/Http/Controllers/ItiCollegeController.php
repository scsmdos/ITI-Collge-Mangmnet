<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Trade;
use App\Models\Student;
use App\Models\Instructor;
use App\Models\Attendance;
use App\Models\Mark;
use App\Models\Fee;
use App\Models\Placement;
use App\Models\Inventory;
use App\Models\Schedule;
use App\Models\LibraryBook;
use App\Models\Payroll;
use App\Models\Admission;
use App\Models\Notice;
use App\Models\Certificate;
use Illuminate\Support\Facades\DB;

class ItiCollegeController extends Controller
{
    /**
     * Get dashboard summary statistics
     */
    public function getStats()
    {
        try {
            $totalStudents = Student::count();
            $totalTrades = Trade::count();
            $totalInstructors = Instructor::count();
            
            // Calculate overall attendance rate
            $totalAttendanceLogs = Attendance::count();
            $presentLogs = Attendance::where('status', 'Present')->count();
            $attendanceRate = $totalAttendanceLogs > 0 
                ? round(($presentLogs / $totalAttendanceLogs) * 100, 1) 
                : 0;

            // Calculate student performance averages
            $avgMarksPercentage = 0;
            $marks = Mark::all();
            if ($marks->count() > 0) {
                $totalPercentage = 0;
                foreach ($marks as $mark) {
                    $totalPercentage += ($mark->marks_obtained / $mark->max_marks) * 100;
                }
                $avgMarksPercentage = round($totalPercentage / $marks->count(), 1);
            }

            // Student status counts
            $activeStudents = Student::where('status', 'Active')->count();
            $completedStudents = Student::where('status', 'Completed')->count();

            // Recent 5 students admitted
            $recentStudents = Student::with('trade')
                ->orderBy('created_at', 'desc')
                ->take(5)
                ->get();

            $totalFees = Fee::sum('paid_amount');
            $totalPlacements = Placement::count();

            return response()->json([
                'success' => true,
                'stats' => [
                    'total_students' => $totalStudents,
                    'total_trades' => $totalTrades,
                    'total_instructors' => $totalInstructors,
                    'attendance_rate' => $attendanceRate,
                    'avg_marks' => $avgMarksPercentage,
                    'active_students' => $activeStudents,
                    'completed_students' => $completedStudents,
                    'total_fees_collected' => $totalFees,
                    'total_placements' => $totalPlacements,
                    'total_inventory_items' => Inventory::count()
                ],
                'recent_students' => $recentStudents
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'error' => $e->getMessage()
            ], 500);
        }
    }

    /**
     * Retrieve all ITI trades
     */
    public function getTrades()
    {
        try {
            $trades = Trade::withCount('students')->get();
            return response()->json(['success' => true, 'trades' => $trades]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new trade course
     */
    public function storeTrade(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'code' => 'required|string|max:50|unique:iti_trades,code',
                'duration_years' => 'required|integer|min:1|max:4',
            ]);

            $trade = Trade::create($validated);
            return response()->json([
                'success' => true,
                'message' => 'Trade course registered successfully!',
                'trade' => $trade
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all students
     */
    public function getStudents()
    {
        try {
            $students = Student::with('trade')->orderBy('name', 'asc')->get();
            return response()->json(['success' => true, 'students' => $students]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new student (Admission)
     */
    public function storeStudent(Request $request)
    {
        try {
            $validated = $request->validate([
                'roll_no' => 'required|string|max:100|unique:iti_students,roll_no',
                'name' => 'required|string|max:255',
                'email' => 'nullable|email|max:255',
                'phone' => 'nullable|string|max:20',
                'trade_id' => 'required|exists:iti_trades,id',
                'batch_year' => 'required|string|max:50',
                'status' => 'required|string|in:Active,Completed,Dropout',
            ]);

            $student = Student::create($validated);
            
            // Generate blank marks sheets for new student
            $subjects = ['Trade Theory', 'Trade Practical', 'Workshop Calculation'];
            foreach ($subjects as $subject) {
                Mark::create([
                    'student_id' => $student->id,
                    'subject' => $subject,
                    'marks_obtained' => 0,
                    'max_marks' => ($subject === 'Trade Practical') ? 250 : 100,
                    'exam_date' => now()->format('Y-m-d'),
                ]);
            }

            return response()->json([
                'success' => true,
                'message' => 'Student enrolled successfully!',
                'student' => Student::with('trade')->find($student->id)
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all instructors
     */
    public function getInstructors()
    {
        try {
            $instructors = Instructor::with('trade')->orderBy('name', 'asc')->get();
            return response()->json(['success' => true, 'instructors' => $instructors]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new instructor
     */
    public function storeInstructor(Request $request)
    {
        try {
            $validated = $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'nullable|email|max:255',
                'phone' => 'nullable|string|max:20',
                'trade_id' => 'required|exists:iti_trades,id',
            ]);

            $instructor = Instructor::create($validated);
            return response()->json([
                'success' => true,
                'message' => 'Instructor registered successfully!',
                'instructor' => Instructor::with('trade')->find($instructor->id)
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve attendance roll sheet for a specific trade and date
     */
    public function getAttendanceSheet(Request $request)
    {
        try {
            $request->validate([
                'trade_id' => 'required|exists:iti_trades,id',
                'date' => 'required|date_format:Y-m-d'
            ]);

            $tradeId = $request->query('trade_id');
            $date = $request->query('date');

            // Find all active students in that trade
            $students = Student::where('trade_id', $tradeId)
                ->where('status', 'Active')
                ->orderBy('name', 'asc')
                ->get();

            // Find existing attendance logs for this date
            $attendanceLogs = Attendance::whereIn('student_id', $students->pluck('id'))
                ->where('date', $date)
                ->get()
                ->keyBy('student_id');

            $sheet = $students->map(function ($student) use ($attendanceLogs) {
                return [
                    'student_id' => $student->id,
                    'roll_no' => $student->roll_no,
                    'name' => $student->name,
                    'attendance_id' => $attendanceLogs->has($student->id) ? $attendanceLogs[$student->id]->id : null,
                    'status' => $attendanceLogs->has($student->id) ? $attendanceLogs[$student->id]->status : 'Unmarked'
                ];
            });

            return response()->json([
                'success' => true,
                'sheet' => $sheet
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Submit attendance records for students
     */
    public function saveAttendance(Request $request)
    {
        try {
            $validated = $request->validate([
                'date' => 'required|date_format:Y-m-d',
                'records' => 'required|array',
                'records.*.student_id' => 'required|exists:iti_students,id',
                'records.*.status' => 'required|string|in:Present,Absent,Leave'
            ]);

            $date = $validated['date'];

            DB::beginTransaction();

            foreach ($validated['records'] as $record) {
                Attendance::updateOrCreate(
                    [
                        'student_id' => $record['student_id'],
                        'date' => $date
                    ],
                    [
                        'status' => $record['status']
                    ]
                );
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Attendance saved successfully!'
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all academic grades
     */
    public function getMarks()
    {
        try {
            // Load marks with students and their trades
            $marks = Mark::with(['student.trade'])->orderBy('id', 'desc')->get();
            
            // Format and group marks by student
            $studentsWithMarks = Student::with(['trade', 'marks'])->orderBy('name', 'asc')->get();

            return response()->json([
                'success' => true,
                'students_marks' => $studentsWithMarks
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Submit or edit student marks
     */
    public function saveMarks(Request $request)
    {
        try {
            $validated = $request->validate([
                'student_id' => 'required|exists:iti_students,id',
                'marks' => 'required|array',
                'marks.*.subject' => 'required|string',
                'marks.*.marks_obtained' => 'required|integer|min:0',
                'marks.*.max_marks' => 'required|integer|min:1'
            ]);

            DB::beginTransaction();

            foreach ($validated['marks'] as $item) {
                // Validate marks obtained does not exceed max marks
                if ($item['marks_obtained'] > $item['max_marks']) {
                    throw new \Exception("Marks obtained cannot exceed Maximum Marks (" . $item['max_marks'] . ") for " . $item['subject']);
                }

                Mark::updateOrCreate(
                    [
                        'student_id' => $validated['student_id'],
                        'subject' => $item['subject']
                    ],
                    [
                        'marks_obtained' => $item['marks_obtained'],
                        'max_marks' => $item['max_marks'],
                        'exam_date' => now()->format('Y-m-d')
                    ]
                );
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Student performance grades saved successfully!'
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve student fee records
     */
    public function getFees()
    {
        try {
            $fees = Fee::with('student.trade')->orderBy('id', 'desc')->get();
            return response()->json([
                'success' => true,
                'fees' => $fees
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Save student fee records
     */
    public function saveFees(Request $request)
    {
        try {
            $validated = $request->validate([
                'student_id' => 'required|exists:iti_students,id',
                'total_amount' => 'required|numeric|min:0',
                'paid_amount' => 'required|numeric|min:0',
            ]);

            $status = 'Pending';
            if ($validated['paid_amount'] >= $validated['total_amount']) {
                $status = 'Paid';
            } elseif ($validated['paid_amount'] > 0) {
                $status = 'Partial';
            }

            $fee = Fee::updateOrCreate(
                ['student_id' => $validated['student_id']],
                [
                    'total_amount' => $validated['total_amount'],
                    'paid_amount' => $validated['paid_amount'],
                    'status' => $status,
                    'payment_date' => $status !== 'Pending' ? now()->format('Y-m-d') : null
                ]
            );

            return response()->json([
                'success' => true,
                'message' => 'Student fee record saved successfully!',
                'fee' => $fee
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve placement / apprentice records
     */
    public function getPlacements()
    {
        try {
            $placements = Placement::with('student.trade')->orderBy('placement_date', 'desc')->get();
            return response()->json([
                'success' => true,
                'placements' => $placements
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new student placement record
     */
    public function storePlacement(Request $request)
    {
        try {
            $validated = $request->validate([
                'student_id' => 'required|exists:iti_students,id',
                'company_name' => 'required|string|max:255',
                'job_role' => 'required|string|max:255',
                'package_or_stipend' => 'required|string|max:255',
                'status' => 'required|string|in:Placed,Apprenticeship,In-Training',
                'placement_date' => 'required|date_format:Y-m-d'
            ]);

            $placement = Placement::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Placement record stored successfully!',
                'placement' => $placement
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all inventories
     */
    public function getInventories()
    {
        try {
            $inventories = Inventory::with('trade')->orderBy('item_name', 'asc')->get();
            return response()->json([
                'success' => true,
                'inventories' => $inventories
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new inventory item
     */
    public function storeInventory(Request $request)
    {
        try {
            $validated = $request->validate([
                'trade_id' => 'required|exists:iti_trades,id',
                'item_name' => 'required|string|max:255',
                'total_qty' => 'required|integer|min:0',
                'available_qty' => 'required|integer|min:0|max:' . $request->input('total_qty', 9999),
                'condition' => 'required|string|in:Good,Needs Repair,Condemned',
            ]);

            $inventory = Inventory::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Inventory tool registered successfully!',
                'inventory' => Inventory::with('trade')->find($inventory->id)
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all schedules
     */
    public function getSchedules()
    {
        try {
            $schedules = Schedule::with(['trade', 'instructor'])->orderBy('id', 'desc')->get();
            return response()->json([
                'success' => true,
                'schedules' => $schedules
            ]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new schedule
     */
    public function storeSchedule(Request $request)
    {
        try {
            $validated = $request->validate([
                'trade_id' => 'required|exists:iti_trades,id',
                'instructor_id' => 'required|exists:iti_instructors,id',
                'subject_name' => 'required|string|max:255',
                'day_of_week' => 'required|string|in:Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday',
                'start_time' => 'required|string',
                'end_time' => 'required|string',
                'room_no' => 'required|string|max:100',
                'type' => 'required|string|in:Class,Practical,Exam',
            ]);

            $schedule = Schedule::create($validated);

            return response()->json([
                'success' => true,
                'message' => 'Schedule slot created successfully!',
                'schedule' => Schedule::with(['trade', 'instructor'])->find($schedule->id)
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all library books
     */
    public function getLibraryBooks()
    {
        try {
            $books = LibraryBook::orderBy('title', 'asc')->get();
            return response()->json(['success' => true, 'books' => $books]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new library book
     */
    public function storeLibraryBook(Request $request)
    {
        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'author' => 'required|string|max:255',
                'subject' => 'required|string|max:255',
                'isbn' => 'nullable|string|max:255',
                'rack_no' => 'nullable|string|max:255',
                'total_copies' => 'required|integer|min:0',
                'available_copies' => 'required|integer|min:0',
                'issued_to_student' => 'nullable|string|max:255',
                'issued_to_roll' => 'nullable|string|max:255',
                'issue_date' => 'nullable|date_format:Y-m-d',
                'return_due_date' => 'nullable|date_format:Y-m-d',
                'returned_date' => 'nullable|date_format:Y-m-d',
                'fine_amount' => 'nullable|numeric|min:0',
                'status' => 'required|string|in:Available,Issued,Lost,Damaged',
                'trade_subject' => 'nullable|string|max:255',
            ]);

            $book = LibraryBook::create($validated);
            return response()->json(['success' => true, 'message' => 'Book registered successfully!', 'book' => $book], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all payrolls
     */
    public function getPayrolls()
    {
        try {
            $payrolls = Payroll::orderBy('id', 'desc')->get();
            return response()->json(['success' => true, 'payrolls' => $payrolls]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new payroll
     */
    public function storePayroll(Request $request)
    {
        try {
            $validated = $request->validate([
                'staff_name' => 'required|string|max:255',
                'designation' => 'required|string|max:255',
                'department' => 'required|string|max:255',
                'employee_id' => 'required|string|max:255|unique:iti_payrolls,employee_id',
                'basic_salary' => 'required|numeric|min:0',
                'da' => 'nullable|numeric|min:0',
                'hra' => 'nullable|numeric|min:0',
                'ta' => 'nullable|numeric|min:0',
                'pf_deduction' => 'nullable|numeric|min:0',
                'other_deduction' => 'nullable|numeric|min:0',
                'net_salary' => 'required|numeric|min:0',
                'month_year' => 'required|string|max:255',
                'payment_status' => 'required|string|in:Pending,Paid',
                'payment_date' => 'nullable|date_format:Y-m-d',
                'payment_mode' => 'nullable|string|max:255',
                'remarks' => 'nullable|string',
            ]);

            $payroll = Payroll::create($validated);
            return response()->json(['success' => true, 'message' => 'Payroll recorded successfully!', 'payroll' => $payroll], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all admissions
     */
    public function getAdmissions()
    {
        try {
            $admissions = Admission::orderBy('id', 'desc')->get();
            return response()->json(['success' => true, 'admissions' => $admissions]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new admission record
     */
    public function storeAdmission(Request $request)
    {
        try {
            $validated = $request->validate([
                'applicant_name' => 'required|string|max:255',
                'father_name' => 'required|string|max:255',
                'mobile' => 'required|string|max:255',
                'email' => 'nullable|email|max:255',
                'address' => 'nullable|string|max:255',
                'dob' => 'nullable|date_format:Y-m-d',
                'trade_applied' => 'required|string|max:255',
                'batch_year' => 'required|string|max:255',
                'qualification' => 'required|string|max:255',
                'gender' => 'required|string|in:Male,Female,Other',
                'aadhar_submitted' => 'nullable|boolean',
                'marksheet_submitted' => 'nullable|boolean',
                'photo_submitted' => 'nullable|boolean',
                'tc_submitted' => 'nullable|boolean',
                'caste_cert_submitted' => 'nullable|boolean',
                'status' => 'required|string|in:Enquiry,Applied,Documents Verified,Admitted,Rejected',
                'enquiry_source' => 'nullable|string|max:255',
                'remarks' => 'nullable|string',
            ]);

            $admission = Admission::create($validated);
            return response()->json(['success' => true, 'message' => 'Admission record registered successfully!', 'admission' => $admission], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all notices
     */
    public function getNotices()
    {
        try {
            $notices = Notice::orderBy('id', 'desc')->get();
            return response()->json(['success' => true, 'notices' => $notices]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new notice
     */
    public function storeNotice(Request $request)
    {
        try {
            $validated = $request->validate([
                'title' => 'required|string|max:255',
                'content' => 'required|string',
                'category' => 'required|string|in:General,Exam,Holiday,Event,Meeting,Circular,Urgent',
                'priority' => 'required|string|in:Normal,Important,Urgent',
                'audience' => 'required|string|in:All,Students,Staff,Parents',
                'posted_by' => 'required|string|max:255',
                'valid_till' => 'nullable|date_format:Y-m-d',
                'event_date' => 'nullable|date_format:Y-m-d',
                'event_venue' => 'nullable|string|max:255',
                'is_active' => 'nullable|boolean',
            ]);

            $notice = Notice::create($validated);
            return response()->json(['success' => true, 'message' => 'Notice posted successfully!', 'notice' => $notice], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Retrieve all certificates
     */
    public function getCertificates()
    {
        try {
            $certificates = Certificate::orderBy('id', 'desc')->get();
            return response()->json(['success' => true, 'certificates' => $certificates]);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Store a new certificate record
     */
    public function storeCertificate(Request $request)
    {
        try {
            $validated = $request->validate([
                'student_name' => 'required|string|max:255',
                'roll_no' => 'required|string|max:255',
                'trade' => 'required|string|max:255',
                'batch_year' => 'required|string|max:255',
                'father_name' => 'nullable|string|max:255',
                'certificate_type' => 'required|string|in:Bonafide Certificate,Character Certificate,TC (Transfer Certificate),Marksheet Copy,NCVT Certificate,SCVT Certificate,Course Completion Certificate',
                'purpose' => 'nullable|string|max:255',
                'status' => 'required|string|in:Requested,Under Process,Ready,Issued',
                'requested_date' => 'required|date_format:Y-m-d',
                'issued_date' => 'nullable|date_format:Y-m-d',
                'issued_by' => 'nullable|string|max:255',
                'certificate_no' => 'nullable|string|max:255',
                'fee_charged' => 'nullable|numeric|min:0',
                'remarks' => 'nullable|string',
            ]);

            $certificate = Certificate::create($validated);
            return response()->json(['success' => true, 'message' => 'Certificate request recorded successfully!', 'certificate' => $certificate], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json(['success' => false, 'error' => $e->errors()], 422);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'error' => $e->getMessage()], 500);
        }
    }
}
