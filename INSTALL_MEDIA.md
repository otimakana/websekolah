# Media Library + Page Builder image standardization

## 1. Copy files
Copy these files into the Laravel project preserving paths:
- `Builder.tsx` -> `resources/js/pages/admin/Pages/Builder.tsx`
- `app/Models/Media.php`
- `app/Http/Controllers/Admin/MediaController.php`
- `database/migrations/2026_10_30_000001_create_media_table.php`

## 2. Install image processor
From the Laravel project:

```bash
composer require intervention/image-laravel
```

## 3. Add routes
Open `routes/admin.php` and, inside the existing `auth` + `admin` route group, add:

```php
use App\Http\Controllers\Admin\MediaController;

Route::get('/media', [MediaController::class, 'index'])->name('media.index');
Route::post('/media/upload', [MediaController::class, 'upload'])->name('media.upload');
Route::delete('/media/{media}', [MediaController::class, 'destroy'])->name('media.destroy');
```

Do not add another nested `prefix('admin')` if `routes/admin.php` already has that prefix.

## 4. Storage + database

```bash
php artisan migrate
php artisan storage:link
```

## 5. Rebuild Vite

```bash
rm -rf node_modules/.vite
npm run dev
```

## Standard image sizes

- Hero: 1920x720 (8:3)
- Image: 1200x800 (3:2)
- News: 1200x675 (16:9)
- Gallery: 1200x800 (3:2)
- Teacher: 600x800 (3:4)
- Video: 1280x720 (16:9)
- Logo: 800x800 (1:1)

The upload endpoint validates images, crops them to the selected preset, converts them to WebP quality 82, and stores the optimized image in `storage/app/public/media/YYYY/MM`.

The Builder's image controls no longer ask for an image URL. They use a Media Picker with upload + search.
