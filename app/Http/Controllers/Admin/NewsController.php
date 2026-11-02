<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\News;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    public function index(Request $request): Response
    {
        $news = News::query()
            ->with([
                'author:id,name',
                'featuredMedia:id,path,filename,original_name',
            ])
            ->when($request->filled('search'), function ($query) use ($request) {
                $search = $request->string('search')->toString();

                $query->where(function ($query) use ($search) {
                    $query
                        ->where('title', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%")
                        ->orWhere('category', 'like', "%{$search}%");
                });
            })
            ->when(
                $request->filled('status'),
                function ($query) use ($request) {
                    $status = $request->string('status')->toString();

                    if ($status === 'published') {
                        $query->where('is_published', true);
                    }

                    if ($status === 'draft') {
                        $query->where('is_published', false);
                    }
                }
            )
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/News/Index', [
            'news' => $news,
            'filters' => [
                'search' => $request->input('search'),
                'status' => $request->input('status'),
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/News/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => [
                'required',
                'string',
                'max:255',
            ],

            'content' => [
                'nullable',
                'string',
            ],

            'featured_media_id' => [
                'nullable',
                'integer',
                'exists:media,id',
            ],

            'category' => [
                'nullable',
                'string',
                'max:100',
            ],

            'is_published' => [
                'required',
                'boolean',
            ],
        ]);

        /*
         * Slug selalu dibuat dari judul.
         * User tidak perlu mengisi slug secara manual.
         */
        $validated['slug'] = $this->generateUniqueSlug(
            $validated['title']
        );

        $validated['author_id'] = $request->user()->id;

        /*
         * Kalau langsung diterbitkan:
         * published_at otomatis menggunakan waktu saat disimpan.
         */
        $validated['published_at'] = $validated['is_published']
            ? now()
            : null;

        News::create($validated);

        return redirect()
            ->route('admin.news.index')
            ->with('success', 'Berita berhasil dibuat.');
    }

    public function edit(News $news): Response
    {
        $news->load([
            'featuredMedia:id,path,filename,original_name,width,height,size',
            'author:id,name',
        ]);

        return Inertia::render('admin/News/Edit', [
            'news' => $news,
        ]);
    }

    public function update(
        Request $request,
        News $news
    ): RedirectResponse {
        $validated = $request->validate([
            'title' => [
                'required',
                'string',
                'max:255',
            ],

            'content' => [
                'nullable',
                'string',
            ],

            'featured_media_id' => [
                'nullable',
                'integer',
                'exists:media,id',
            ],

            'category' => [
                'nullable',
                'string',
                'max:100',
            ],

            'is_published' => [
                'required',
                'boolean',
            ],
        ]);

        /*
         * Slug tetap otomatis.
         *
         * Jika judul berubah, slug akan mengikuti.
         * Kalau ternyata sama dengan slug berita lain,
         * generateUniqueSlug akan membuat suffix -2, -3, dst.
         */
        $validated['slug'] = $this->generateUniqueSlug(
            $validated['title'],
            $news->id
        );

        /*
         * Jika sebelumnya draft lalu sekarang diterbitkan,
         * published_at dibuat saat update.
         *
         * Jika sudah terbit dan tetap terbit,
         * tanggal publikasi lama dipertahankan.
         */
        if ($validated['is_published']) {
            $validated['published_at'] = $news->is_published
                ? $news->published_at
                : now();
        } else {
            $validated['published_at'] = null;
        }

        $news->update($validated);

        return redirect()
            ->route('admin.news.index')
            ->with('success', 'Berita berhasil diperbarui.');
    }

    public function destroy(News $news): RedirectResponse
    {
        $news->delete();

        return redirect()
            ->route('admin.news.index')
            ->with('success', 'Berita berhasil dihapus.');
    }

    private function generateUniqueSlug(
        string $title,
        ?int $ignoreId = null
    ): string {
        $baseSlug = Str::slug($title);

        if ($baseSlug === '') {
            $baseSlug = 'berita';
        }

        $slug = $baseSlug;
        $counter = 2;

        while (
            News::query()
                ->where('slug', $slug)
                ->when(
                    $ignoreId,
                    fn ($query) => $query->whereKeyNot($ignoreId)
                )
                ->exists()
        ) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}