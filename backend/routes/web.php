<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use Illuminate\Http\Request;
use App\Http\Controllers\ItiCollegeController;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/api/status', function () {
    try {
        DB::connection()->getPdo();
        $dbStatus = 'Connected';
    } catch (\Exception $e) {
        $dbStatus = 'Disconnected (' . $e->getMessage() . ')';
    }

    return response()->json([
        'status' => 'success',
        'backend' => 'Running',
        'laravel_version' => app()->version(),
        'php_version' => PHP_VERSION,
        'database' => $dbStatus,
        'database_name' => config('database.connections.mysql.database'),
    ]);
});

// ITI College Management API Routes
Route::prefix('api/iti')->group(function () {
    Route::get('/stats', [ItiCollegeController::class, 'getStats']);
    
    Route::get('/trades', [ItiCollegeController::class, 'getTrades']);
    Route::post('/trades', [ItiCollegeController::class, 'storeTrade']);
    
    Route::get('/students', [ItiCollegeController::class, 'getStudents']);
    Route::post('/students', [ItiCollegeController::class, 'storeStudent']);
    
    Route::get('/instructors', [ItiCollegeController::class, 'getInstructors']);
    Route::post('/instructors', [ItiCollegeController::class, 'storeInstructor']);
    
    Route::get('/attendance', [ItiCollegeController::class, 'getAttendanceSheet']);
    Route::post('/attendance', [ItiCollegeController::class, 'saveAttendance']);
    
    Route::get('/marks', [ItiCollegeController::class, 'getMarks']);
    Route::post('/marks', [ItiCollegeController::class, 'saveMarks']);

    Route::get('/fees', [ItiCollegeController::class, 'getFees']);
    Route::post('/fees', [ItiCollegeController::class, 'saveFees']);

    Route::get('/placements', [ItiCollegeController::class, 'getPlacements']);
    Route::post('/placements', [ItiCollegeController::class, 'storePlacement']);

    Route::get('/inventories', [ItiCollegeController::class, 'getInventories']);
    Route::post('/inventories', [ItiCollegeController::class, 'storeInventory']);

    Route::get('/schedules', [ItiCollegeController::class, 'getSchedules']);
    Route::post('/schedules', [ItiCollegeController::class, 'storeSchedule']);

    Route::get('/library', [ItiCollegeController::class, 'getLibraryBooks']);
    Route::post('/library', [ItiCollegeController::class, 'storeLibraryBook']);

    Route::get('/payrolls', [ItiCollegeController::class, 'getPayrolls']);
    Route::post('/payrolls', [ItiCollegeController::class, 'storePayroll']);

    Route::get('/admissions', [ItiCollegeController::class, 'getAdmissions']);
    Route::post('/admissions', [ItiCollegeController::class, 'storeAdmission']);

    Route::get('/notices', [ItiCollegeController::class, 'getNotices']);
    Route::post('/notices', [ItiCollegeController::class, 'storeNotice']);

    Route::get('/certificates', [ItiCollegeController::class, 'getCertificates']);
    Route::post('/certificates', [ItiCollegeController::class, 'storeCertificate']);
});

Route::get('/api/items', function () {
    try {
        $items = DB::table('items')->orderBy('created_at', 'desc')->take(10)->get();
        return response()->json($items);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
});

Route::post('/api/items', function (Request $request) {
    try {
        $request->validate([
            'name' => 'required|string|max:255',
        ]);

        DB::table('items')->insert([
            'name' => $request->name,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['message' => 'Item successfully saved to MySQL database!'], 201);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
});
