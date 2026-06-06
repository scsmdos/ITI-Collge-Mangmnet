<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Trade;
use App\Models\Instructor;
use App\Models\Inventory;
use App\Models\Schedule;

class AdditionalModulesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $trades = Trade::all();
        if ($trades->count() === 0) {
            return;
        }

        $elec = Trade::where('code', 'ELEC')->first() ?? $trades[0];
        $fitt = Trade::where('code', 'FITT')->first() ?? ($trades[1] ?? $trades[0]);
        $copa = Trade::where('code', 'COPA')->first() ?? ($trades[2] ?? $trades[0]);
        $weld = Trade::where('code', 'WELD')->first() ?? ($trades[3] ?? $trades[0]);

        // 1. Seed Inventories
        $inventories = [
            // Electrician tools
            [
                'trade_id' => $elec->id,
                'item_name' => 'Digital Multimeter (Fluke)',
                'total_qty' => 25,
                'available_qty' => 22,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $elec->id,
                'item_name' => 'Electrician Insulated Tool Kit',
                'total_qty' => 30,
                'available_qty' => 30,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $elec->id,
                'item_name' => 'AC Induction Motor Trainer Kit',
                'total_qty' => 5,
                'available_qty' => 4,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $elec->id,
                'item_name' => 'Soldering Iron 25W',
                'total_qty' => 15,
                'available_qty' => 10,
                'condition' => 'Needs Repair'
            ],

            // Fitter tools
            [
                'trade_id' => $fitt->id,
                'item_name' => 'Bench Vice 4 Inch',
                'total_qty' => 40,
                'available_qty' => 38,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $fitt->id,
                'item_name' => 'Hacksaw Frame Adjustable',
                'total_qty' => 30,
                'available_qty' => 27,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $fitt->id,
                'item_name' => 'Bastard Flat File 12 Inch',
                'total_qty' => 50,
                'available_qty' => 45,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $fitt->id,
                'item_name' => 'Vernier Caliper 0-150mm',
                'total_qty' => 15,
                'available_qty' => 12,
                'condition' => 'Good'
            ],

            // COPA equipment
            [
                'trade_id' => $copa->id,
                'item_name' => 'Desktop Computer Intel Core i5',
                'total_qty' => 35,
                'available_qty' => 34,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $copa->id,
                'item_name' => 'HP Laser Network Printer',
                'total_qty' => 3,
                'available_qty' => 2,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $copa->id,
                'item_name' => 'D-Link 24-Port Switch',
                'total_qty' => 4,
                'available_qty' => 4,
                'condition' => 'Good'
            ],

            // Welder tools
            [
                'trade_id' => $weld->id,
                'item_name' => 'Welding Transformer AC/DC',
                'total_qty' => 8,
                'available_qty' => 7,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $weld->id,
                'item_name' => 'Auto-Darkening Welding Helmet',
                'total_qty' => 20,
                'available_qty' => 18,
                'condition' => 'Good'
            ],
            [
                'trade_id' => $weld->id,
                'item_name' => 'Oxygen Gas Regulator',
                'total_qty' => 6,
                'available_qty' => 5,
                'condition' => 'Needs Repair'
            ]
        ];

        foreach ($inventories as $inv) {
            Inventory::create($inv);
        }

        // 2. Seed Schedules (Timetable)
        $instructors = Instructor::all();
        if ($instructors->count() === 0) {
            return;
        }

        $instElec = Instructor::where('trade_id', $elec->id)->first() ?? $instructors[0];
        $instFitt = Instructor::where('trade_id', $fitt->id)->first() ?? ($instructors[1] ?? $instructors[0]);
        $instCopa = Instructor::where('trade_id', $copa->id)->first() ?? ($instructors[2] ?? $instructors[0]);
        $instWeld = Instructor::where('trade_id', $weld->id)->first() ?? ($instructors[3] ?? $instructors[0]);

        $schedules = [
            // Electrician Schedule
            [
                'trade_id' => $elec->id,
                'instructor_id' => $instElec->id,
                'subject_name' => 'Trade Theory',
                'day_of_week' => 'Monday',
                'start_time' => '09:00 AM',
                'end_time' => '11:00 AM',
                'room_no' => 'Room 101',
                'type' => 'Class'
            ],
            [
                'trade_id' => $elec->id,
                'instructor_id' => $instElec->id,
                'subject_name' => 'Trade Practical',
                'day_of_week' => 'Tuesday',
                'start_time' => '09:00 AM',
                'end_time' => '01:00 PM',
                'room_no' => 'Electrician Workshop',
                'type' => 'Practical'
            ],
            [
                'trade_id' => $elec->id,
                'instructor_id' => $instElec->id,
                'subject_name' => 'Workshop Calculation & Science',
                'day_of_week' => 'Wednesday',
                'start_time' => '11:30 AM',
                'end_time' => '01:30 PM',
                'room_no' => 'Room 101',
                'type' => 'Class'
            ],

            // Fitter Schedule
            [
                'trade_id' => $fitt->id,
                'instructor_id' => $instFitt->id,
                'subject_name' => 'Trade Theory',
                'day_of_week' => 'Monday',
                'start_time' => '11:30 AM',
                'end_time' => '01:30 PM',
                'room_no' => 'Room 102',
                'type' => 'Class'
            ],
            [
                'trade_id' => $fitt->id,
                'instructor_id' => $instFitt->id,
                'subject_name' => 'Trade Practical',
                'day_of_week' => 'Thursday',
                'start_time' => '09:00 AM',
                'end_time' => '01:00 PM',
                'room_no' => 'Fitter Workshop',
                'type' => 'Practical'
            ],
            [
                'trade_id' => $fitt->id,
                'instructor_id' => $instFitt->id,
                'subject_name' => 'Engineering Drawing',
                'day_of_week' => 'Friday',
                'start_time' => '02:00 PM',
                'end_time' => '04:00 PM',
                'room_no' => 'Drawing Hall',
                'type' => 'Class'
            ],

            // COPA Schedule
            [
                'trade_id' => $copa->id,
                'instructor_id' => $instCopa->id,
                'subject_name' => 'Computer Theory',
                'day_of_week' => 'Tuesday',
                'start_time' => '02:00 PM',
                'end_time' => '04:00 PM',
                'room_no' => 'Room 104',
                'type' => 'Class'
            ],
            [
                'trade_id' => $copa->id,
                'instructor_id' => $instCopa->id,
                'subject_name' => 'Programming Practical',
                'day_of_week' => 'Wednesday',
                'start_time' => '09:00 AM',
                'end_time' => '01:00 PM',
                'room_no' => 'IT Lab',
                'type' => 'Practical'
            ],
            [
                'trade_id' => $copa->id,
                'instructor_id' => $instCopa->id,
                'subject_name' => 'Employability Skills',
                'day_of_week' => 'Thursday',
                'start_time' => '01:30 PM',
                'end_time' => '03:30 PM',
                'room_no' => 'Room 104',
                'type' => 'Class'
            ],

            // Welder Schedule
            [
                'trade_id' => $weld->id,
                'instructor_id' => $instWeld->id,
                'subject_name' => 'Trade Practical',
                'day_of_week' => 'Wednesday',
                'start_time' => '09:00 AM',
                'end_time' => '01:00 PM',
                'room_no' => 'Welding Shop',
                'type' => 'Practical'
            ],
            [
                'trade_id' => $weld->id,
                'instructor_id' => $instWeld->id,
                'subject_name' => 'Semester Assessment Test',
                'day_of_week' => 'Saturday',
                'start_time' => '10:00 AM',
                'end_time' => '01:00 PM',
                'room_no' => 'Exam Cell 1',
                'type' => 'Exam'
            ]
        ];

        foreach ($schedules as $sched) {
            Schedule::create($sched);
        }
    }
}
