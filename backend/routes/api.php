<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ItiCollegeController;
use App\Http\Controllers\AuthController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // ITI College Management API Routes
    Route::prefix('iti')->group(function () {
        Route::get('/stats', [ItiCollegeController::class, 'getStats']);
        
        Route::get('/trades', [ItiCollegeController::class, 'getTrades']);
        Route::post('/trades', [ItiCollegeController::class, 'storeTrade']);
        Route::delete('/trades/{id}', [ItiCollegeController::class, 'deleteTrade']);
        
        Route::get('/students', [ItiCollegeController::class, 'getStudents']);
        Route::post('/students', [ItiCollegeController::class, 'storeStudent']);
        Route::put('/students/{id}', [ItiCollegeController::class, 'updateStudent']);
        Route::delete('/students/{id}', [ItiCollegeController::class, 'deleteStudent']);
        
        Route::get('/instructors', [ItiCollegeController::class, 'getInstructors']);
        Route::post('/instructors', [ItiCollegeController::class, 'storeInstructor']);
        Route::put('/instructors/{id}', [ItiCollegeController::class, 'updateInstructor']);
        Route::delete('/instructors/{id}', [ItiCollegeController::class, 'deleteInstructor']);
        
        Route::get('/attendance', [ItiCollegeController::class, 'getAttendanceSheet']);
        Route::post('/attendance', [ItiCollegeController::class, 'saveAttendance']);
        Route::delete('/attendance/{id}', [ItiCollegeController::class, 'deleteAttendance']);
        Route::get('/attendance/monthly', [ItiCollegeController::class, 'getMonthlyAttendanceReport']);
        
        Route::get('/marks', [ItiCollegeController::class, 'getMarks']);
        Route::post('/marks', [ItiCollegeController::class, 'saveMarks']);
        Route::delete('/marks/{id}', [ItiCollegeController::class, 'deleteMark']);

        Route::get('/fees', [ItiCollegeController::class, 'getFees']);
        Route::post('/fees', [ItiCollegeController::class, 'saveFees']);
        Route::delete('/fees/{id}', [ItiCollegeController::class, 'deleteFee']);

        Route::get('/placements', [ItiCollegeController::class, 'getPlacements']);
        Route::post('/placements', [ItiCollegeController::class, 'storePlacement']);
        Route::delete('/placements/{id}', [ItiCollegeController::class, 'deletePlacement']);

        Route::get('/inventories', [ItiCollegeController::class, 'getInventories']);
        Route::post('/inventories', [ItiCollegeController::class, 'storeInventory']);
        Route::delete('/inventories/{id}', [ItiCollegeController::class, 'deleteInventory']);

        Route::get('/schedules', [ItiCollegeController::class, 'getSchedules']);
        Route::post('/schedules', [ItiCollegeController::class, 'storeSchedule']);
        Route::delete('/schedules/{id}', [ItiCollegeController::class, 'deleteSchedule']);

        Route::get('/library', [ItiCollegeController::class, 'getLibraryBooks']);
        Route::post('/library', [ItiCollegeController::class, 'storeLibraryBook']);
        Route::delete('/library/{id}', [ItiCollegeController::class, 'deleteLibraryBook']);

        Route::get('/payrolls', [ItiCollegeController::class, 'getPayrolls']);
        Route::post('/payrolls', [ItiCollegeController::class, 'storePayroll']);
        Route::delete('/payrolls/{id}', [ItiCollegeController::class, 'deletePayroll']);

        Route::get('/admissions', [ItiCollegeController::class, 'getAdmissions']);
        Route::post('/admissions', [ItiCollegeController::class, 'storeAdmission']);
        Route::delete('/admissions/{id}', [ItiCollegeController::class, 'deleteAdmission']);

        Route::get('/notices', [ItiCollegeController::class, 'getNotices']);
        Route::post('/notices', [ItiCollegeController::class, 'storeNotice']);
        Route::delete('/notices/{id}', [ItiCollegeController::class, 'deleteNotice']);

        // Certificates
        Route::get('/certificates', [ItiCollegeController::class, 'getCertificates']);
        Route::post('/certificates', [ItiCollegeController::class, 'storeCertificate']);
        Route::delete('/certificates/{id}', [ItiCollegeController::class, 'deleteCertificate']);

        // Settings
        Route::get('/settings', [ItiCollegeController::class, 'getSettings']);
        Route::post('/settings', [ItiCollegeController::class, 'updateSettings']);
    });
});
