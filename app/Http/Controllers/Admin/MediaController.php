<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Intervention\Image\Drivers\Gd\Driver;
use Intervention\Image\ImageManager;

class MediaController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/Media/Index');
    }

    public function data(Request $request): JsonResponse
    {
        $media = Media::query()
            ->latest()
            ->paginate(24);

        return response()->json([
            'data' => $media->getCollection()
                ->map(fn (Media $item) => $this->serializeMedia($item))
                ->values(),
            'current_page' => $media->currentPage(),
            'last_page' => $media->lastPage(),
            'per_page' => $media->perPage(),
            'total' => $media->total(),
        ]);
    }

    public function upload(Request $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validate([
            'file' => [
                'required',
                'file',
                'mimes:jpg,jpeg,png,webp,gif',
                'max:10240',
            ],
        ]);

        $file = $validated['file'];

        $manager = new ImageManager(
            new Driver()
        );

        $image = $manager->decodeSplFileInfo($file);

        $maxWidth = 1600;
        $maxHeight = 1200;

        if (
            $image->width() > $maxWidth ||
            $image->height() > $maxHeight
        ) {
            $image->scaleDown(
                width: $maxWidth,
                height: $maxHeight,
            );
        }

        $encoded = $image->encodeUsingFileExtension(
            'webp',
            quality: 84,
        );

        $year = now()->format('Y');
        $month = now()->format('m');

        $filename = Str::uuid()->toString() . '.webp';
        $path = "media/{$year}/{$month}/{$filename}";

        $disk = Storage::disk('public');

        $disk->put($path, (string) $encoded);

        $media = Media::create([
            'disk' => 'public',
            'path' => $path,
            'filename' => $filename,
            'original_name' => $file->getClientOriginalName(),
            'mime_type' => 'image/webp',
            'size' => $disk->size($path),
            'width' => $image->width(),
            'height' => $image->height(),
            'variants' => null,
            'alt' => pathinfo(
                $file->getClientOriginalName(),
                PATHINFO_FILENAME
            ),
        ]);

        if ($request->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Media berhasil diupload.',
                'data' => $this->serializeMedia($media),
            ], 201);
        }

        return back()->with(
            'success',
            'Media berhasil diupload.'
        );
    }

    public function destroy(Media $media): JsonResponse|RedirectResponse
    {
        $disk = Storage::disk(
            $media->disk ?: 'public'
        );

        if ($disk->exists($media->path)) {
            $disk->delete($media->path);
        }

        $media->delete();

        if (request()->expectsJson()) {
            return response()->json([
                'success' => true,
                'message' => 'Media berhasil dihapus.',
            ]);
        }

        return back()->with(
            'success',
            'Media berhasil dihapus.'
        );
    }

    private function serializeMedia(Media $item): array
    {
        return [
            'id' => $item->id,
            'url' => $item->url,
            'filename' => $item->filename,
            'original_name' => $item->original_name,
            'mime_type' => $item->mime_type,
            'width' => $item->width,
            'height' => $item->height,
            'size' => $item->size,
            'alt' => $item->alt,
            'created_at' => $item->created_at?->format('d M Y H:i'),
        ];
    }
}
