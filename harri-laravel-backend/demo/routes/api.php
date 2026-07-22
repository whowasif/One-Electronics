<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\CouponController;
use App\Http\Controllers\Api\UserOrderController;
use App\Http\Controllers\Api\CloudinaryController;
use App\Http\Controllers\Api\AdminAuthController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\AboutController;
use App\Http\Controllers\Api\BlogController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\CareerController;
use App\Http\Controllers\Api\JobApplicationController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\ApplicationPostController;
use App\Http\Controllers\Api\ApplicationController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Controllers\Api\DealerApplicationController;
use App\Http\Controllers\Api\BusinessInquiryController;
use App\Http\Controllers\Api\HomepageImageController;
use App\Http\Controllers\Api\PortfolioController;
use App\Http\Controllers\Api\CategorySpecTemplateController;
use App\Http\Controllers\Api\AnalyticsEventController;
Route::post('/about', [AboutController::class, 'store']);
Route::patch('/about/{id}', [AboutController::class, 'update']);
Route::delete('/about/{id}', [AboutController::class, 'destroy']);
Route::get('/blog', [BlogController::class, 'index']);
Route::get('/blogs/types', [BlogController::class, 'types']);
Route::get('/blogs/featured', [BlogController::class, 'featured']);
Route::get('/blogs/{id}', [BlogController::class, 'show']);
Route::get('/contact', [ContactController::class, 'index']);
Route::post('/contact', [ContactController::class, 'store']);
Route::get('/homepage-images', [HomepageImageController::class, 'index']);
Route::patch('/homepage-images/{id}', [HomepageImageController::class, 'update']);
Route::get('/messages', [MessageController::class, 'index']);
Route::post('/messages', [MessageController::class, 'store']);
Route::get('/messages/recent', [MessageController::class, 'recent']);
// Structured endpoints for dealer and business submissions
Route::post('/dealer', [DealerApplicationController::class, 'store']);
Route::post('/business', [BusinessInquiryController::class, 'store']);
Route::get('/portfolio', [PortfolioController::class, 'index']);
Route::post('/portfolio', [PortfolioController::class, 'store']);
Route::patch('/portfolio/{id}', [PortfolioController::class, 'update']);
Route::delete('/portfolio/{id}', [PortfolioController::class, 'destroy']);
Route::get('/users', [UserController::class, 'index']);
Route::get('/careers', [CareerController::class, 'index']);
Route::post('/applications', [JobApplicationController::class, 'store']);
Route::get('/media', [MediaController::class, 'index']);
Route::get('/media/types', [MediaController::class, 'types']);
Route::get('/media/featured', [MediaController::class, 'featured']);
Route::get('/media/{id}', [MediaController::class, 'show']);

// Lightweight analytics ingestion endpoint (public)
Route::post('/analytics/events', [AnalyticsEventController::class, 'store']);

// Legacy compatibility endpoints expected by Next.js frontend
Route::prefix('user')->group(function() {
    Route::post('/signup', [AuthController::class, 'signup']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::get('/me', [AuthController::class, 'me']);
});

// Admin authentication (login & register)
Route::prefix('admin')->group(function() {
    Route::post('/login', [AdminAuthController::class, 'login']);
    Route::post('/register', [AdminAuthController::class, 'register']);
    Route::get('/me', [AdminAuthController::class, 'me']);
    Route::patch('/profile', [AdminAuthController::class, 'updateProfile']);
    Route::post('/change-password', [AdminAuthController::class, 'changePassword']);

    // Password reset (no auth)
    Route::patch('/forget-password', [AdminAuthController::class, 'forgetPassword']);
    Route::patch('/confirm-forget-password', [AdminAuthController::class, 'confirmForgetPassword']);

    // admin user management for staff page (protected)
    Route::middleware(['admin.jwt','admin.super'])->group(function() {
        Route::get('/all', [AdminUserController::class, 'index']);
        Route::post('/add', [AdminUserController::class, 'store']);
        Route::get('/get/{id}', [AdminUserController::class, 'show']);
        Route::patch('/{id}', [AdminUserController::class, 'update']);
        Route::delete('/{id}', [AdminUserController::class, 'destroy']);
    });
});

// Product endpoints expected by frontend
Route::prefix('products')->group(function() {
    Route::get('/all', [ProductController::class, 'legacyAll']);
    Route::post('/add', [ProductController::class, 'add']);
    Route::get('/show', [ProductController::class, 'showing']);
    Route::get('/discount', [ProductController::class, 'discount']);
    Route::get('/relatedProduct', [ProductController::class, 'related']);
    Route::get('/featured', [ProductController::class, 'featured']);
    Route::get('/{id}', [ProductController::class, 'single']);
    Route::get('/admin/{id}', [ProductController::class, 'adminSingle']);
    Route::patch('/edit-product/{id}', [ProductController::class, 'edit']);
    Route::delete('/{id}', [ProductController::class, 'remove']);
});

// Category endpoint
Route::prefix('category')->group(function() {
    Route::get('/show', [CategoryController::class, 'show']);
    Route::post('/add', [CategoryController::class, 'add']);
    Route::patch('/{id}', [CategoryController::class, 'update']);
    Route::delete('/{id}', [CategoryController::class, 'destroy']);

    // Category-based specification templates
    Route::get('/{id}/spec-template', [CategorySpecTemplateController::class, 'show']);
    Route::post('/{id}/spec-template', [CategorySpecTemplateController::class, 'upsert']);
});

// Coupon endpoints
Route::prefix('coupon')->group(function() {
    // Coupon endpoints (CRUD)
    Route::get('/', [CouponController::class, 'index']);
    Route::post('/add', [CouponController::class, 'add']);
    Route::get('/{id}', [CouponController::class, 'single']);
    Route::patch('/{id}', [CouponController::class, 'edit']);
    Route::delete('/{id}', [CouponController::class, 'delete']);
});

// Cloudinary image upload & delete
Route::prefix('cloudinary')->group(function() {
    Route::post('/upload', [CloudinaryController::class, 'upload']);
    Route::delete('/delete', [CloudinaryController::class, 'delete']);
    Route::post('/upload-video', [CloudinaryController::class, 'uploadVideo']);
    // Legacy endpoints expected by some frontend parts
    Route::post('/add-img', [CloudinaryController::class, 'upload']);
    Route::delete('/img-delete', [CloudinaryController::class, 'delete']);
});

// User Order endpoints (require bearer token auth)
Route::prefix('user-order')->middleware('api.token')->group(function() {
    Route::get('/order-by-user', [UserOrderController::class, 'ordersByUser']);
    Route::get('/single-order/{id}', [UserOrderController::class, 'single']);
});

// Public order creation endpoint (guest checkout)
Route::post('/orders', [UserOrderController::class, 'createOrder']);
Route::get('/orders/lookup', [UserOrderController::class, 'lookupByOrderNumber']);


// Admin order management endpoints (require admin bearer token)
Route::prefix('order')->middleware('admin.jwt')->group(function() {
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/recent', [OrderController::class, 'recent']);
    Route::get('/{id}', [OrderController::class, 'show']);
    Route::patch('/update-status/{id}', [OrderController::class, 'updateStatus']);
    Route::patch('/bulk-status', [OrderController::class, 'bulkStatus']);
    Route::delete('/bulk-delete', [OrderController::class, 'bulkDelete']);
});

// Alias for admin notifications - matches frontend expectations
Route::get('/orders/recent', [OrderController::class, 'recent'])->middleware('admin.jwt');
Route::get('/applications/recent', [ApplicationController::class, 'recent'])->middleware('admin.jwt');
Route::get('/business-inquiries/recent', [BusinessInquiryController::class, 'recent'])->middleware('admin.jwt');
Route::get('/dealer-applications/recent', [DealerApplicationController::class, 'recent'])->middleware('admin.jwt');

// Admin dashboard aggregated endpoint (require admin bearer token)
Route::prefix('dashboard')->middleware('admin.jwt')->group(function() {
    Route::get('/', [DashboardController::class, 'index']);
});

// Admin protected content management
Route::middleware('admin.jwt')->prefix('admin')->group(function() {
    // Blog write operations
    Route::post('/blog', [BlogController::class, 'store']);
    Route::patch('/blog/{id}', [BlogController::class, 'update']);
    Route::delete('/blog/{id}', [BlogController::class, 'destroy']);

    // Media CRUD
    Route::post('/media', [MediaController::class, 'store']);
    Route::patch('/media/{id}', [MediaController::class, 'update']);
    Route::delete('/media/{id}', [MediaController::class, 'destroy']);

    // Application posts CRUD
    Route::get('/application-posts', [ApplicationPostController::class, 'index']);
    Route::post('/application-posts', [ApplicationPostController::class, 'store']);
    Route::get('/application-posts/{id}', [ApplicationPostController::class, 'show']);
    Route::patch('/application-posts/{id}', [ApplicationPostController::class, 'update']);
    Route::delete('/application-posts/{id}', [ApplicationPostController::class, 'destroy']);

    // Applications listing & management (read + delete)
    Route::get('/applications', [ApplicationController::class, 'index']);
    Route::get('/applications/recent', [ApplicationController::class, 'recent']);
    Route::get('/applications/{id}', [ApplicationController::class, 'show']);
    Route::delete('/applications/{id}', [ApplicationController::class, 'destroy']);

    // Contact info upsert & message management
    Route::post('/contact/upsert', [ContactController::class, 'upsert']);
    Route::patch('/messages/{id}', [MessageController::class, 'update']);
    Route::delete('/messages/{id}', [MessageController::class, 'destroy']);

    // Business inquiries listing
    Route::get('/business-inquiries', [BusinessInquiryController::class, 'index']);
    Route::get('/business-inquiries/recent', [BusinessInquiryController::class, 'recent']);

    // Dealer applications listing
    Route::get('/dealer-applications', [DealerApplicationController::class, 'index']);
    Route::get('/dealer-applications/recent', [DealerApplicationController::class, 'recent']);
});








