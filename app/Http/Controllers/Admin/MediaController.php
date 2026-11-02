<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class MediaController extends Controller
{
    /**
     * Ukuran standar berdasarkan preset.
     *
     * Format:
     * preset => [width, height]
     */
    private const PRESETS = [
        'hero' => [1920, 720],
        'image' => [1200, 800],
        'news' => [1200, 675],
        'gallery' => [1200, 800],
        'teacher' => [600, 800],
        'video' => [1280, 720],
        'logo' => [800, 800],
    ];

    /**
     * Menampilkan daftar media.
     */
    public function index(): JsonResponse
{
    $media = Media::query()
        ->where('mime_type', 'like', 'image/%')
        ->latest()
        ->paginate(48);

    return response()->json([
        'data' => $media->getCollection()->map(
            function (Media $item) {
                return [
                    'id' => $item->id,
                    'url' => $item->url,
                    'filename' => $item->filename,
                    'original_name' => $item->original_name,
                    'width' => $item->width,
                    'height' => $item->height,
                    'size' => $item->size,
                ];
            }
        )->values(),

        'current_page' => $media->currentPage(),
        'last_page' => $media->lastPage(),
        'per_page' => $media->perPage(),
        'total' => $media->total(),
    ]);
}

    /**
     * Upload dan proses gambar.
     */
    public function upload(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'file' => [
                'required',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:5120',
            ],

            'preset' => [
                'nullable',
                Rule::in(array_keys(self::PRESETS)),
            ],
        ]);

        $file = $validated['file'];

        $preset = $validated['preset'] ?? 'image';

        [$width, $height] = self::PRESETS[$preset];

        /*
        |--------------------------------------------------------------------------
        | Storage
        |--------------------------------------------------------------------------
        */

        $disk = Storage::disk('public');

        $directory = 'media/' . now()->format('Y/m');

        $filename = Str::uuid()->toString() . '.webp';

        $path = $directory . '/' . $filename;

        /*
        |--------------------------------------------------------------------------
        | Intervention Image v4 + GD
        |--------------------------------------------------------------------------
        |
        | Intervention Image 4.x tidak lagi menggunakan:
        |
        |   ImageManager::gd()
        |   $manager->read()
        |   $image->toWebp()
        |
        | Untuk UploadedFile kita gunakan:
        |
        |   decodeSplFileInfo()
        |
        | dan untuk encoding:
        |
        |   encodeUsingFileExtension()
        |
        */

        $manager = new ImageManager(
            new Driver()
        );

        /*
        |--------------------------------------------------------------------------
        | Decode UploadedFile
        |--------------------------------------------------------------------------
        */

        $image = $manager->decodeSplFileInfo($file);

        /*
        |--------------------------------------------------------------------------
        | Crop / Cover
        |--------------------------------------------------------------------------
        |
        | cover() akan membuat gambar memenuhi ukuran preset
        | dengan melakukan crop pada bagian yang diperlukan.
        |
        */

        $image->cover(
            $width,
            $height
        );

        /*
        |--------------------------------------------------------------------------
        | Encode menjadi WebP
        |--------------------------------------------------------------------------
        */

        $encoded = $image->encodeUsingFileExtension(
            'webp',
            quality: 82
        );

        /*
        |--------------------------------------------------------------------------
        | Simpan ke storage
        |--------------------------------------------------------------------------
        */

        $disk->put(
            $path,
            (string) $encoded
        );

        /*
        |--------------------------------------------------------------------------
        | Simpan metadata ke database
        |--------------------------------------------------------------------------
        */

        $media = Media::create([
            'disk' => 'public',

            'path' => $path,

            'filename' => $filename,

            'original_name' => $file->getClientOriginalName(),

            'mime_type' => 'image/webp',

            'size' => $disk->size($path),

            'width' => $width,

            'height' => $height,

            'variants' => [
                $preset => [
                    'width' => $width,
                    'height' => $height,
                    'path' => $path,
                ],
            ],
        ]);

        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */

        return response()->json([
            'data' => [
                'id' => $media->id,

                'url' => $media->url,

                'filename' => $media->filename,

                'original_name' => $media->original_name,

                'width' => $media->width,

                'height' => $media->height,

                'size' => $media->size,
            ],
        ], 201);
    }

    /**
     * Hapus media.
     */
    public function destroy(Media $media): JsonResponse
    {
        /*
        |--------------------------------------------------------------------------
        | Hapus file fisik
        |--------------------------------------------------------------------------
        */

        Storage::disk(
            $media->disk ?: 'public'
        )->delete(
            $media->path
        );

        /*
        |--------------------------------------------------------------------------
        | Hapus database record
        |--------------------------------------------------------------------------
        */

        $media->delete();

        return response()->json([
            'message' => 'Media dihapus.',
        ]);
    }
}