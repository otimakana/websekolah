<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use App\Models\PageBlock;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PageBuilderController extends Controller
{
    /**
     * Menampilkan Page Builder.
     */
    public function index(Page $page): Response
    {
        $page->load([
            'blocks' => fn ($query) => $query
                ->orderBy('sort_order')
                ->orderBy('id'),
        ]);

        return Inertia::render('admin/Pages/Builder', [
            'page' => $page,
            'blocks' => $page->blocks,
        ]);
    }

    /**
     * Menambahkan block baru.
     */
    public function store(
        Request $request,
        Page $page
    ): RedirectResponse {
        $validated = $request->validate([
            'type' => [
                'required',
                'string',
                'max:100',
            ],

            'content' => [
                'nullable',
                'array',
            ],
        ]);

        $maxSortOrder = $page->blocks()->max('sort_order');

        $block = $page->blocks()->create([
            'type' => $validated['type'],
            'content' => $validated['content'] ?? [],
            'sort_order' => ($maxSortOrder ?? -1) + 1,
            'is_active' => true,
        ]);

        return back()->with(
            'success',
            'Block berhasil ditambahkan.'
        );
    }

    /**
     * Memperbarui block.
     */
public function update(
    Request $request,
    PageBlock $block
): RedirectResponse {
    $validated = $request->validate([
        'type' => [
            'sometimes',
            'required',
            'string',
            'max:100',
        ],

        'content' => [
            'sometimes',
            'nullable',
            'array',
        ],

        'is_active' => [
            'sometimes',
            'boolean',
        ],
    ]);

    $block->update($validated);

    return back()->with(
        'success',
        'Block berhasil diperbarui.'
    );
}
    /**
     * Menghapus block.
     */
    public function destroy(PageBlock $block): RedirectResponse
    {
        $block->delete();

        return back()->with(
            'success',
            'Block berhasil dihapus.'
        );
    }

    /**
     * Mengubah urutan block.
     */
    public function reorder(
        Request $request,
        Page $page
    ): RedirectResponse {
        $validated = $request->validate([
            'blocks' => [
                'required',
                'array',
            ],

            'blocks.*.id' => [
                'required',
                'integer',
            ],

            'blocks.*.sort_order' => [
                'required',
                'integer',
                'min:0',
            ],
        ]);

        DB::transaction(function () use ($page, $validated) {
            foreach ($validated['blocks'] as $item) {
                $page->blocks()
                    ->whereKey($item['id'])
                    ->update([
                        'sort_order' => $item['sort_order'],
                    ]);
            }
        });

        return back()->with(
            'success',
            'Urutan block berhasil diperbarui.'
        );
    }

    /**
     * Mengaktifkan / menonaktifkan block.
     */
    public function toggle(PageBlock $block): RedirectResponse
    {
        $block->update([
            'is_active' => ! $block->is_active,
        ]);

        return back()->with(
            'success',
            $block->is_active
                ? 'Block diaktifkan.'
                : 'Block dinonaktifkan.'
        );
    }
}