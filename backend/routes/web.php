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

// API routes have been moved to routes/api.php and secured with Sanctum.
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

Route::get('/magic-setup-db', function (Request $request) {
    if ($request->query('key') !== 'guddu123') {
        return 'Unauthorized. Please provide the correct key.';
    }

    try {
        \Illuminate\Support\Facades\Artisan::call('migrate:fresh', ['--force' => true]);
        \Illuminate\Support\Facades\Artisan::call('db:seed', ['--force' => true]);
        
        return "<h3>✨ Magic Setup Complete! ✨</h3>
                <p>All database tables have been successfully created and seeded.</p>
                <p style='color:red;'><b>SECURITY WARNING:</b> Please delete this route from routes/web.php once you are done!</p>";
    } catch (\Throwable $e) {
        return "Error setting up database: " . $e->getMessage() . " in " . $e->getFile() . " on line " . $e->getLine();
    }
});

Route::get('/magic-link-storage', function (Request $request) {
    if ($request->query('key') !== 'guddu123') {
        return 'Unauthorized. Please provide the correct key.';
    }

    try {
        \Illuminate\Support\Facades\Artisan::call('storage:link');
        return "<h3>✅ Storage Link Created!</h3>
                <p>Images will now load perfectly. You can close this window and refresh your admin panel.</p>";
    } catch (\Throwable $e) {
        return "Error creating storage link: " . $e->getMessage();
    }
});
