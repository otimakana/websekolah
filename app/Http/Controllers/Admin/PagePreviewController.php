<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Inertia\Inertia;
use Inertia\Response;

class PagePreviewController extends Controller
{
    public function show(Page $page): Response
    {
        $page->load([
            'blocks' => function ($query) {
                $query
                    ->orderBy('sort_order')
                    ->orderBy('id');
            },
        ]);

        return Inertia::render('admin/Pages/PagePreview', [
            'page' => [
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'status' => $page->status,
            ],
            'blocks' => $page->blocks
                ->map(function ($block) {
                    return [
                        'id' => $block->id,
                        'page_id' => $block->page_id,
                        'type' => $block->type,
                        'content' => $block->content ?? [],
                        'sort_order' => $block->sort_order,
                        'is_active' => $block->is_active,
                    ];
                })
                ->values(),
        ]);
    }
}