<?php

namespace App\Http\Controllers;

use App\Models\News;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    public function show(string $slug): Response
    {
        $news = News::query()
            ->with([
                'featuredMedia:id,path,filename,original_name,width,height',
                'author:id,name',
            ])
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        return Inertia::render('news/Show', [
            'news' => [
                'id' => $news->id,
                'title' => $news->title,
                'slug' => $news->slug,
                'category' => $news->category,
                'content' => $news->content,
                'published_at' => $news->published_at?->format('d F Y'),
                'author' => $news->author
                    ? [
                        'id' => $news->author->id,
                        'name' => $news->author->name,
                    ]
                    : null,
                'featured_media' => $news->featuredMedia
                    ? [
                        'id' => $news->featuredMedia->id,
                        'url' => $news->featuredMedia->url,
                        'original_name' => $news->featuredMedia->original_name,
                        'filename' => $news->featuredMedia->filename,
                        'width' => $news->featuredMedia->width,
                        'height' => $news->featuredMedia->height,
                    ]
                    : null,
            ],
        ]);
    }
}