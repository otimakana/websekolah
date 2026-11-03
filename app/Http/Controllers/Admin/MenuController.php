<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    /**
     * Menampilkan Navigation Manager.
     */
    public function index(): Response
    {
        $menus = Menu::query()
            ->with([
                'children' => fn ($query) => $query
                    ->with('children')
                    ->orderBy('sort_order'),
            ])
            ->root()
            ->orderBy('sort_order')
            ->get();

        $pages = Page::query()
            ->orderBy('title')
            ->get([
                'id',
                'title',
                'slug',
            ]);

        return Inertia::render('admin/Menus/Index', [
            'menus' => $menus,
            'pages' => $pages,
        ]);
    }

    /**
     * Menyimpan menu baru.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateMenu($request);

        $validated['sort_order'] = $this->nextSortOrder(
            $validated['parent_id'] ?? null
        );

        Menu::create($validated);

        return back()->with(
            'success',
            'Menu berhasil ditambahkan.'
        );
    }

    /**
     * Memperbarui menu.
     */
    public function update(
        Request $request,
        Menu $menu
    ): RedirectResponse {
        $validated = $this->validateMenu(
            $request,
            $menu
        );

        /*
         * Jika parent berubah, letakkan menu
         * di posisi terakhir pada parent baru.
         */
        if (
            ($validated['parent_id'] ?? null)
            !== $menu->parent_id
        ) {
            $validated['sort_order'] = $this->nextSortOrder(
                $validated['parent_id'] ?? null
            );
        }

        $menu->update($validated);

        return back()->with(
            'success',
            'Menu berhasil diperbarui.'
        );
    }

    /**
     * Menghapus menu.
     */
    public function destroy(Menu $menu): RedirectResponse
    {
        /*
         * Child menu akan ikut terhapus karena
         * relasi database menggunakan nullOnDelete,
         * tetapi kita tidak ingin kehilangan child
         * secara diam-diam.
         *
         * Child dipindahkan menjadi root terlebih dahulu.
         */
        Menu::query()
            ->where('parent_id', $menu->id)
            ->update([
                'parent_id' => null,
            ]);

        $menu->delete();

        $this->normalizeSortOrders();

        return back()->with(
            'success',
            'Menu berhasil dihapus.'
        );
    }

    /**
     * Toggle aktif/nonaktif.
     */
    public function toggle(Menu $menu): RedirectResponse
    {
        $menu->update([
            'is_active' => ! $menu->is_active,
        ]);

        return back()->with(
            'success',
            $menu->is_active
                ? 'Menu diaktifkan.'
                : 'Menu dinonaktifkan.'
        );
    }

    /**
     * Menyimpan perubahan struktur dan urutan menu.
     *
     * Payload:
     *
     * [
     *     [
     *         'id' => 1,
     *         'parent_id' => null,
     *         'sort_order' => 0,
     *     ],
     * ]
     */
    public function reorder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => [
                'required',
                'array',
            ],
            'items.*.id' => [
                'required',
                'integer',
                'exists:menus,id',
            ],
            'items.*.parent_id' => [
                'nullable',
                'integer',
                'exists:menus,id',
            ],
            'items.*.sort_order' => [
                'required',
                'integer',
                'min:0',
            ],
        ]);

        $items = collect($validated['items']);

        /*
         * Pastikan sebuah menu tidak menjadi
         * parent bagi dirinya sendiri.
         */
        foreach ($items as $item) {
            if (
                $item['parent_id'] !== null &&
                (int) $item['parent_id'] === (int) $item['id']
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'Menu tidak dapat menjadi parent dirinya sendiri.',
                ], 422);
            }
        }

        /*
         * Cegah circular hierarchy sederhana.
         */
        foreach ($items as $item) {
            if ($this->createsCircularReference(
                (int) $item['id'],
                $item['parent_id'] !== null
                    ? (int) $item['parent_id']
                    : null
            )) {
                return response()->json([
                    'success' => false,
                    'message' => 'Struktur menu tidak valid karena membentuk hierarki melingkar.',
                ], 422);
            }
        }

        foreach ($items as $item) {
            Menu::whereKey($item['id'])->update([
                'parent_id' => $item['parent_id'],
                'sort_order' => $item['sort_order'],
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Urutan menu berhasil disimpan.',
        ]);
    }

    /**
     * Validasi menu.
     */
    private function validateMenu(
        Request $request,
        ?Menu $menu = null
    ): array {
        $menuId = $menu?->id;

        return $request->validate([
            'parent_id' => [
                'nullable',
                'integer',
                'exists:menus,id',
                function (
                    string $attribute,
                    mixed $value,
                    \Closure $fail
                ) use ($menuId) {
                    if (
                        $menuId !== null &&
                        $value !== null &&
                        (int) $value === (int) $menuId
                    ) {
                        $fail(
                            'Menu tidak dapat menjadi parent dirinya sendiri.'
                        );
                    }
                },
            ],

            'title' => [
                'required',
                'string',
                'max:255',
            ],

            'type' => [
                'required',
                Rule::in([
                    'page',
                    'news',
                    'videos',
                    'teachers',
                    'programs',
                    'achievements',
                    'url',
                ]),
            ],

            'target_id' => [
                'nullable',
                'integer',
            ],

            'url' => [
                'nullable',
                'string',
                'max:2048',
            ],

            'slug' => [
                'nullable',
                'string',
                'max:255',
            ],

            'sort_order' => [
                'nullable',
                'integer',
                'min:0',
            ],

            'is_active' => [
                'nullable',
                'boolean',
            ],

            'show_in_navigation' => [
                'nullable',
                'boolean',
            ],

            'open_new_tab' => [
                'nullable',
                'boolean',
            ],
        ]);
    }

    /**
     * Mendapatkan urutan berikutnya pada parent tertentu.
     */
    private function nextSortOrder(
        ?int $parentId
    ): int {
        return (
            (int) Menu::query()
                ->where('parent_id', $parentId)
                ->max('sort_order')
        ) + 1;
    }

    /**
     * Mengecek apakah pemindahan menu akan
     * menghasilkan circular hierarchy.
     */
    private function createsCircularReference(
        int $menuId,
        ?int $parentId
    ): bool {
        if ($parentId === null) {
            return false;
        }

        if ($menuId === $parentId) {
            return true;
        }

        $visited = [];

        while ($parentId !== null) {
            if (in_array($parentId, $visited, true)) {
                return true;
            }

            $visited[] = $parentId;

            $parent = Menu::query()
                ->select([
                    'id',
                    'parent_id',
                ])
                ->find($parentId);

            if (! $parent) {
                return false;
            }

            if ((int) $parent->id === $menuId) {
                return true;
            }

            $parentId = $parent->parent_id !== null
                ? (int) $parent->parent_id
                : null;
        }

        return false;
    }

    /**
     * Menormalkan urutan menu berdasarkan parent.
     */
    private function normalizeSortOrders(): void
    {
        $parentIds = Menu::query()
            ->select('parent_id')
            ->distinct()
            ->pluck('parent_id');

        foreach ($parentIds as $parentId) {
            $menus = Menu::query()
                ->where('parent_id', $parentId)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get();

            foreach ($menus as $index => $menu) {
                $menu->update([
                    'sort_order' => $index,
                ]);
            }
        }
    }
}
