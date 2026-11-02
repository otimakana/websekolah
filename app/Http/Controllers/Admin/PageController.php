<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    /**
     * Menampilkan daftar halaman.
     */
    public function index(Request $request): Response
    {
        $pages = Page::query()
            ->with('creator:id,name')
            ->when(
                $request->filled('search'),
                function ($query) use ($request) {
                    $search = $request->string('search')->toString();

                    $query->where(function ($query) use ($search) {
                        $query
                            ->where('title', 'like', "%{$search}%")
                            ->orWhere('slug', 'like', "%{$search}%");
                    });
                }
            )
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/Pages/Index', [
            'pages' => $pages,
            'filters' => [
                'search' => $request->input('search'),
            ],
        ]);
    }

    /**
     * Menampilkan form tambah halaman.
     */
    public function create(): Response
    {
        return Inertia::render('admin/Pages/Create');
    }

    /**
     * Menyimpan halaman baru.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => [
                'required',
                'string',
                'max:255',
            ],

            'slug' => [
                'nullable',
                'string',
                'max:255',
                'unique:pages,slug',
            ],

            'excerpt' => [
                'nullable',
                'string',
            ],

            'template' => [
                'required',
                'string',
                'max:100',
            ],

            'status' => [
                'required',
                'in:draft,review,published,archived',
            ],

            'meta_title' => [
                'nullable',
                'string',
                'max:255',
            ],

            'meta_description' => [
                'nullable',
                'string',
            ],

            'published_at' => [
                'nullable',
                'date',
            ],
        ]);

        /*
        |--------------------------------------------------------------------------
        | Generate slug otomatis
        |--------------------------------------------------------------------------
        */

        $validated['slug'] = !empty($validated['slug'])
            ? Str::slug($validated['slug'])
            : Str::slug($validated['title']);

        /*
        |--------------------------------------------------------------------------
        | User tracking
        |--------------------------------------------------------------------------
        */

        $validated['created_by'] = $request->user()->id;
        $validated['updated_by'] = $request->user()->id;

        /*
        |--------------------------------------------------------------------------
        | Publication logic
        |--------------------------------------------------------------------------
        */

        if ($validated['status'] === 'published') {
            $validated['published_at'] = now();
        } else {
            $validated['published_at'] = null;
        }

        /*
        |--------------------------------------------------------------------------
        | Create page
        |--------------------------------------------------------------------------
        */

        $page = Page::create($validated);

        return redirect()
            ->route('admin.pages.edit', $page)
            ->with('success', 'Halaman berhasil dibuat.');
    }

    /**
     * Menampilkan halaman edit.
     */
    public function edit(Page $page): Response
    {
        $page->load([
            'blocks' => fn ($query) =>
                $query->orderBy('sort_order'),
        ]);

        return Inertia::render('admin/Pages/Edit', [
            'page' => $page,
        ]);
    }

    /**
     * Memperbarui halaman.
     */
    public function update(
        Request $request,
        Page $page
    ): RedirectResponse {
        $validated = $request->validate([
            'title' => [
                'required',
                'string',
                'max:255',
            ],

            'slug' => [
                'required',
                'string',
                'max:255',
                'unique:pages,slug,' . $page->id,
            ],

            'excerpt' => [
                'nullable',
                'string',
            ],

            'template' => [
                'required',
                'string',
                'max:100',
            ],

            'status' => [
                'required',
                'in:draft,review,published,archived',
            ],

            'meta_title' => [
                'nullable',
                'string',
                'max:255',
            ],

            'meta_description' => [
                'nullable',
                'string',
            ],

            'published_at' => [
                'nullable',
                'date',
            ],
        ]);

        $validated['updated_by'] = $request->user()->id;

        /*
        |--------------------------------------------------------------------------
        | Publication logic
        |--------------------------------------------------------------------------
        */

        if ($validated['status'] === 'published') {
            /*
             * Jika halaman baru dipublish,
             * gunakan waktu sekarang.
             *
             * Jika sudah pernah dipublish,
             * pertahankan tanggal publikasi sebelumnya.
             */
            $validated['published_at'] =
                $page->published_at ?? now();
        } elseif (
            in_array(
                $validated['status'],
                ['draft', 'review'],
                true
            )
        ) {
            /*
             * Draft dan review belum dianggap
             * sebagai halaman yang dipublikasikan.
             */
            $validated['published_at'] = null;
        } else {
            /*
             * Archived mempertahankan tanggal publikasi
             * sebelumnya jika ada.
             */
            $validated['published_at'] =
                $page->published_at;
        }

        /*
        |--------------------------------------------------------------------------
        | Update page
        |--------------------------------------------------------------------------
        */

        $page->update($validated);

        return back()->with(
            'success',
            'Halaman berhasil diperbarui.'
        );
    }

    /**
     * Memindahkan halaman ke trash.
     */
    public function destroy(Page $page): RedirectResponse
    {
        $page->delete();

        return redirect()
            ->route('admin.pages.index')
            ->with(
                'success',
                'Halaman berhasil dipindahkan ke sampah.'
            );
    }
}