<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Video;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class VideoController extends Controller
{
    public function index(Request $request): Response
    {
        $videos = Video::query()
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->toString();

                $query->where(function ($query) use ($search) {
                    $query
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('youtube_url', 'like', "%{$search}%");
                });
            })
            ->when($request->filled('status'), function ($query) use ($request) {
                $status = $request->string('status')->toString();

                if ($status === 'published') {
                    $query->where('is_published', true);
                }

                if ($status === 'draft') {
                    $query->where('is_published', false);
                }
            })
            ->latest()
            ->paginate(15)
            ->withQueryString();

        $videos->getCollection()->transform(function (Video $video) {
            return [
                'id' => $video->id,
                'title' => $video->title,
                'youtube_url' => $video->youtube_url,
                'youtube_id' => $video->youtube_id,
                'embed_url' => $video->embed_url,
                'youtube_thumbnail' => $video->youtube_thumbnail,
                'description' => $video->description,
                'published_at' => $video->published_at?->format('d M Y'),
                'is_published' => $video->is_published,
                'created_at' => $video->created_at?->format('d M Y H:i'),
            ];
        });

        return Inertia::render('admin/Videos/Index', [
            'videos' => $videos,
            'filters' => [
                'search' => $request->input('search'),
                'status' => $request->input('status'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/Videos/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'youtube_url' => ['required', 'url', 'max:500'],
            'description' => ['nullable', 'string'],
            'thumbnail_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'is_published' => ['required', 'boolean'],
        ]);

        $youtubeId = $this->extractYoutubeId($validated['youtube_url']);

        if (! $youtubeId) {
            return back()
                ->withErrors([
                    'youtube_url' => 'URL YouTube tidak valid. Gunakan link youtube.com atau youtu.be.',
                ])
                ->withInput();
        }

        $validated['youtube_id'] = $youtubeId;
        $validated['published_at'] = $validated['is_published']
            ? now()
            : null;

        Video::create($validated);

        return redirect()
            ->route('admin.videos.index')
            ->with('success', 'Video berhasil ditambahkan.');
    }

    public function edit(Video $video): Response
    {
        return Inertia::render('admin/Videos/Edit', [
            'video' => [
                'id' => $video->id,
                'title' => $video->title,
                'youtube_url' => $video->youtube_url,
                'youtube_id' => $video->youtube_id,
                'embed_url' => $video->embed_url,
                'youtube_thumbnail' => $video->youtube_thumbnail,
                'description' => $video->description,
                'thumbnail_media_id' => $video->thumbnail_media_id,
                'published_at' => $video->published_at?->format('d M Y H:i'),
                'is_published' => $video->is_published,
            ],
        ]);
    }

    public function update(Request $request, Video $video): RedirectResponse
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'youtube_url' => ['required', 'url', 'max:500'],
            'description' => ['nullable', 'string'],
            'thumbnail_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'is_published' => ['required', 'boolean'],
        ]);

        $youtubeId = $this->extractYoutubeId($validated['youtube_url']);

        if (! $youtubeId) {
            return back()
                ->withErrors([
                    'youtube_url' => 'URL YouTube tidak valid. Gunakan link youtube.com atau youtu.be.',
                ])
                ->withInput();
        }

        $validated['youtube_id'] = $youtubeId;

        if ($validated['is_published']) {
            $validated['published_at'] = $video->is_published
                ? $video->published_at
                : now();
        } else {
            $validated['published_at'] = null;
        }

        $video->update($validated);

        return redirect()
            ->route('admin.videos.index')
            ->with('success', 'Video berhasil diperbarui.');
    }

    public function destroy(Video $video): RedirectResponse
    {
        $video->delete();

        return redirect()
            ->route('admin.videos.index')
            ->with('success', 'Video berhasil dihapus.');
    }

    private function extractYoutubeId(string $url): ?string
    {
        $parsed = parse_url(trim($url));

        if (! $parsed || empty($parsed['host'])) {
            return null;
        }

        $host = strtolower($parsed['host']);
        $host = preg_replace('/^www\./', '', $host);

        $videoId = null;

        if ($host === 'youtu.be') {
            $videoId = trim($parsed['path'] ?? '', '/');
        }

        if (in_array($host, ['youtube.com', 'm.youtube.com'], true)) {
            $path = trim($parsed['path'] ?? '', '/');

            if ($path === 'watch') {
                parse_str($parsed['query'] ?? '', $query);

                $videoId = $query['v'] ?? null;
            }

            if (Str::startsWith($path, 'shorts/')) {
                $videoId = Str::after($path, 'shorts/');
            }

            if (Str::startsWith($path, 'embed/')) {
                $videoId = Str::after($path, 'embed/');
            }
        }

        if (! $videoId) {
            return null;
        }

        $videoId = preg_replace(
            '/[^A-Za-z0-9_-].*$/',
            '',
            $videoId
        );

        if (! preg_match('/^[A-Za-z0-9_-]{11}$/', $videoId)) {
            return null;
        }

        return $videoId;
    }
}