<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserCollectionController;
use Illuminate\Support\Facades\Route;

// Public auth routes
Route::prefix('auth')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

// Public media read routes
Route::get('media', [MediaController::class, 'index']);
Route::get('media/{medium}', [MediaController::class, 'show']);

// Protected routes (semua user yang sudah login)
Route::middleware('auth:api')->group(function () {
    // Sesuaikan dengan route koleksi user dari Modul 4 bila ada
    // Route::post('users/{user}/collection', [UserCollectionController::class, 'store']);
    // Route::delete('users/{user}/collection/{medium}', [UserCollectionController::class, 'destroy']);

    // Creator Studio: CRUD konten khusus role creator (urutan wajib auth:api -> role:creator)
    Route::middleware('role:creator')->group(function () {
        Route::post('media', [MediaController::class, 'store']);
        Route::put('media/{medium}', [MediaController::class, 'update']);
        Route::patch('media/{medium}', [MediaController::class, 'update']);
        Route::delete('media/{medium}', [MediaController::class, 'destroy']);
    });
});
