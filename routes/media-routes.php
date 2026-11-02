<?php

use App\Http\Controllers\Admin\MediaController;
use Illuminate\Support\Facades\Route;

// Tambahkan route ini ke routes/admin.php di dalam middleware auth + prefix admin.
Route::get('/media', [MediaController::class, 'index'])->name('media.index');
Route::post('/media/upload', [MediaController::class, 'upload'])->name('media.upload');
Route::delete('/media/{media}', [MediaController::class, 'destroy'])->name('media.destroy');
