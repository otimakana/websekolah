<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\PageBuilderController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\PagePreviewController;
use App\Http\Controllers\Admin\NewsController;
use App\Http\Controllers\Admin\VideoController;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

Route::middleware(['auth'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('/', DashboardController::class)
            ->name('dashboard');

        Route::resource('pages', PageController::class)
            ->except(['show']);
        Route::resource('news', NewsController::class)
            ->except(['show']);
        
        Route::get('/videos', [VideoController::class, 'index'])
    ->name('videos.index');

Route::get('/videos/create', [VideoController::class, 'create'])
    ->name('videos.create');

Route::post('/videos', [VideoController::class, 'store'])
    ->name('videos.store');

Route::get('/videos/{video}/edit', [VideoController::class, 'edit'])
    ->name('videos.edit');

Route::put('/videos/{video}', [VideoController::class, 'update'])
    ->name('videos.update');

Route::delete('/videos/{video}', [VideoController::class, 'destroy'])
    ->name('videos.destroy');


        Route::prefix('pages/{page}')->name('pages.')->group(function () {
    Route::get('/builder', [PageBuilderController::class, 'index'])
        ->name('builder');

    Route::post('/builder/blocks', [PageBuilderController::class, 'store'])
        ->name('builder.blocks.store');

    Route::patch('/builder/blocks/reorder', [PageBuilderController::class, 'reorder'])
        ->name('builder.blocks.reorder');
});

Route::patch('/page-blocks/{block}', [PageBuilderController::class, 'update'])
    ->name('page-blocks.update');

Route::delete('/page-blocks/{block}', [PageBuilderController::class, 'destroy'])
    ->name('page-blocks.destroy');

Route::patch('/page-blocks/{block}/toggle', [PageBuilderController::class, 'toggle'])
    ->name('page-blocks.toggle');

Route::get('/media', [MediaController::class, 'index'])
    ->name('media.index');

Route::post('/media/upload', [MediaController::class, 'upload'])
    ->name('media.upload');

Route::delete('/media/{media}', [MediaController::class, 'destroy'])
    ->name('media.destroy');
Route::get(
    '/pages/{page}/preview',
    [PagePreviewController::class, 'show']
)->name('admin.pages.preview');
    });

Route::get('/news/{slug}', [\App\Http\Controllers\NewsController::class, 'show'])
    ->name('news.show');

    

require __DIR__.'/settings.php';
