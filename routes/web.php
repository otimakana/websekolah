<?php

use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\MenuController;
use App\Http\Controllers\Admin\NewsController;
use App\Http\Controllers\Admin\PageBuilderController;
use App\Http\Controllers\Admin\PageController;
use App\Http\Controllers\Admin\PagePreviewController;
use App\Http\Controllers\Admin\TeacherController;
use App\Http\Controllers\Admin\VideoController;
use App\Http\Controllers\NewsController as PublicNewsController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')
        ->name('dashboard');
});

/*
|--------------------------------------------------------------------------
| Admin
|--------------------------------------------------------------------------
*/

Route::middleware(['auth'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {

        /*
        |--------------------------------------------------------------------------
        | Dashboard
        |--------------------------------------------------------------------------
        */

        Route::get('/', DashboardController::class)
            ->name('dashboard');

        /*
        |--------------------------------------------------------------------------
        | Pages
        |--------------------------------------------------------------------------
        */

        Route::resource('pages', PageController::class)
            ->except(['show']);

        /*
        |--------------------------------------------------------------------------
        | Page Builder
        |--------------------------------------------------------------------------
        */

        Route::prefix('pages/{page}')
            ->name('pages.')
            ->group(function () {

                Route::get('/builder', [
                    PageBuilderController::class,
                    'index',
                ])->name('builder');

                Route::post('/builder/blocks', [
                    PageBuilderController::class,
                    'store',
                ])->name('builder.blocks.store');

                Route::patch('/builder/blocks/reorder', [
                    PageBuilderController::class,
                    'reorder',
                ])->name('builder.blocks.reorder');

                Route::get('/preview', [
                    PagePreviewController::class,
                    'show',
                ])->name('preview');
            });

        /*
        |--------------------------------------------------------------------------
        | Page Blocks
        |--------------------------------------------------------------------------
        */

        Route::patch('/page-blocks/{block}', [
            PageBuilderController::class,
            'update',
        ])->name('page-blocks.update');

        Route::delete('/page-blocks/{block}', [
            PageBuilderController::class,
            'destroy',
        ])->name('page-blocks.destroy');

        Route::patch('/page-blocks/{block}/toggle', [
            PageBuilderController::class,
            'toggle',
        ])->name('page-blocks.toggle');

        /*
        |--------------------------------------------------------------------------
        | News
        |--------------------------------------------------------------------------
        */

        Route::resource('news', NewsController::class)
            ->except(['show']);

        /*
        |--------------------------------------------------------------------------
        | Videos
        |--------------------------------------------------------------------------
        */

        Route::get('/videos', [
            VideoController::class,
            'index',
        ])->name('videos.index');

        Route::get('/videos/create', [
            VideoController::class,
            'create',
        ])->name('videos.create');

        Route::post('/videos', [
            VideoController::class,
            'store',
        ])->name('videos.store');

        Route::get('/videos/{video}/edit', [
            VideoController::class,
            'edit',
        ])->name('videos.edit');

        Route::put('/videos/{video}', [
            VideoController::class,
            'update',
        ])->name('videos.update');

        Route::delete('/videos/{video}', [
            VideoController::class,
            'destroy',
        ])->name('videos.destroy');

        /*
            /---------------------------------------------
            Menus controller
            /---------------------------------------------
         */

        Route::resource('menus', MenuController::class)
            ->only([
                'index',
                'store',
                'update',
                'destroy',
            ]);

        Route::patch('/menus/{menu}/toggle', [
            MenuController::class,
            'toggle',
        ])->name('menus.toggle');

        Route::patch('/menus/reorder', [
            MenuController::class,
            'reorder',
        ])->name('menus.reorder');

        /*
            /--------------------------------------------
            Teacher Controller
            /---------------------------------------------

         */
        Route::resource('teachers', TeacherController::class)
            ->only([
                'index',
                'store',
                'update',
                'destroy',
            ]);

        Route::patch('/teachers/{teacher}/toggle', [
            TeacherController::class,
            'toggle',
        ])->name('teachers.toggle');

        Route::patch('/teachers/reorder', [
            TeacherController::class,
            'reorder',
        ])->name('teachers.reorder');

        /*
        |--------------------------------------------------------------------------
        | Media Library
        |--------------------------------------------------------------------------
        |
        | Karena kita sudah berada di prefix /admin,
        | cukup gunakan /media di sini.
        |
        */

        Route::prefix('media')
            ->name('media.')
            ->group(function () {

                Route::get('/', [
                    MediaController::class,
                    'index',
                ])->name('index');

                Route::get('/data', [
                    MediaController::class,
                    'data',
                ])->name('data');

                Route::post('/upload', [
                    MediaController::class,
                    'upload',
                ])->name('upload');

                Route::delete('/{media}', [
                    MediaController::class,
                    'destroy',
                ])->name('destroy');
            });
    });

/*
|--------------------------------------------------------------------------
| Public News
|--------------------------------------------------------------------------
*/

Route::get('/news/{slug}', [
    PublicNewsController::class,
    'show',
])->name('news.show');

Route::get('/guru-tendik', [TeacherController::class, 'index'])
    ->name('teachers.public.index');

/*
|--------------------------------------------------------------------------
| Settings
|--------------------------------------------------------------------------
*/

require __DIR__.'/settings.php';
