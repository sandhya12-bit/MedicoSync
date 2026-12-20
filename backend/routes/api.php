<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HealthProfileController;
use App\Http\Controllers\CaregiverProfileController;
use App\Http\Controllers\AuthController;

Route::prefix('auth')->group(function (): void {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);

    Route::middleware('auth:sanctum')->group(function (): void {
        Route::get('/user', [AuthController::class, 'user']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::middleware(['auth:sanctum', 'role:admin'])->get('/admin/test', function (Request $request) {
    return response()->json([
        'message' => 'Admin access granted',
        'user' => $request->user(),
    ]);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/health-profile', [HealthProfileController::class, 'show']);
    Route::post('/health-profile', [HealthProfileController::class, 'store']);
    Route::put('/health-profile', [HealthProfileController::class, 'update']);

    Route::get('/health-profile/allergies', [HealthProfileController::class, 'allergies']);
    Route::post('/health-profile/allergies', [HealthProfileController::class, 'storeAllergy']);
    Route::put('/health-profile/allergies/{allergy}', [HealthProfileController::class, 'updateAllergy']);
    Route::delete('/health-profile/allergies/{allergy}', [HealthProfileController::class, 'destroyAllergy']);

    Route::get('/health-profile/conditions', [HealthProfileController::class, 'conditions']);
    Route::post('/health-profile/conditions', [HealthProfileController::class, 'storeCondition']);
    Route::put('/health-profile/conditions/{condition}', [HealthProfileController::class, 'updateCondition']);
    Route::delete('/health-profile/conditions/{condition}', [HealthProfileController::class, 'destroyCondition']);
});

Route::prefix('caregiver-profile')->middleware(['auth:sanctum', 'role:caregiver'])->group(function () {
    Route::get('/', [CaregiverProfileController::class, 'show']);
    Route::post('/', [CaregiverProfileController::class, 'store']);
    Route::put('/', [CaregiverProfileController::class, 'update']);
});
