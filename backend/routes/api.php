<?php

use App\Http\Controllers\Api\V1\AdminController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\FavoriteController;
use App\Http\Controllers\Api\V1\ListingContactController;
use App\Http\Controllers\Api\V1\ListingController;
use App\Http\Controllers\Api\V1\ListingReportController;
use App\Http\Controllers\Api\V1\PublicShopController;
use App\Http\Controllers\Api\V1\SellerController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:api')->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
    Route::get('/auth/user', [AuthController::class, 'user']);

    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/shops/{shop:slug}', [PublicShopController::class, 'show']);
    Route::get('/listings/filters', [ListingController::class, 'filters']);
    Route::get('/listings', [ListingController::class, 'index']);
    Route::get('/listings/{listing}', [ListingController::class, 'show']);
    Route::post('/listings/{listing}/contact', [ListingContactController::class, 'store'])->middleware('throttle:10,1');

    Route::middleware(['auth:sanctum', 'active-user'])->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::patch('/auth/profile', [AuthController::class, 'updateProfile']);

        Route::get('/favorites', [FavoriteController::class, 'index']);
        Route::post('/favorites/{listing}', [FavoriteController::class, 'store']);
        Route::delete('/favorites/{listing}', [FavoriteController::class, 'destroy']);
        Route::post('/listings/{listing}/reports', [ListingReportController::class, 'store'])->middleware('throttle:5,1');

        Route::prefix('seller')->middleware('role:seller')->group(function () {
            Route::get('/dashboard', [SellerController::class, 'dashboard']);
            Route::get('/shop', [SellerController::class, 'shop']);
            Route::put('/shop', [SellerController::class, 'updateShop']);
            Route::get('/listings', [SellerController::class, 'listings']);
            Route::get('/contacts', [SellerController::class, 'contacts']);
            Route::patch('/contacts/{contact}/status', [SellerController::class, 'updateContactStatus']);
            Route::post('/listings', [SellerController::class, 'storeListing']);
            Route::put('/listings/{listing}', [SellerController::class, 'updateListing']);
            Route::patch('/listings/{listing}/status', [SellerController::class, 'updateListingStatus']);
            Route::delete('/listings/{listing}', [SellerController::class, 'destroyListing']);
        });

        Route::prefix('admin')->middleware('role:admin')->group(function () {
            Route::get('/dashboard', [AdminController::class, 'dashboard']);
            Route::get('/users', [AdminController::class, 'users']);
            Route::patch('/users/{user}/status', [AdminController::class, 'updateUserStatus']);
            Route::get('/listings', [AdminController::class, 'listings']);
            Route::patch('/listings/{listing}/moderation', [AdminController::class, 'moderateListing']);
            Route::get('/categories', [AdminController::class, 'categories']);
            Route::post('/categories', [AdminController::class, 'storeCategory']);
            Route::put('/categories/{category}', [AdminController::class, 'updateCategory']);
            Route::delete('/categories/{category}', [AdminController::class, 'destroyCategory']);
            Route::get('/reports', [AdminController::class, 'reports']);
            Route::patch('/reports/{report}/status', [AdminController::class, 'updateReportStatus']);
        });
    });
});
