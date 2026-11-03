<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Teacher;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TeacherController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Teacher::query()
            ->with('photoMedia')
            ->orderBy('sort_order')
            ->orderBy('name');

        if ($request->filled('search')) {
            $search = $request->string('search')->trim();

            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%")
                    ->orWhere('position', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%");
            });
        }

        if (
            $request->filled('type') &&
            in_array($request->type, ['guru', 'tendik'], true)
        ) {
            $query->where('type', $request->type);
        }

        if ($request->has('active')) {
            $query->where(
                'is_active',
                $request->boolean('active')
            );
        }

        $teachers = $query
            ->paginate(20)
            ->withQueryString();

        $media = Media::query()
            ->latest()
            ->get()
            ->map(fn (Media $item) => [
                'id' => $item->id,
                'url' => $item->url,
                'filename' => $item->filename,
                'original_name' => $item->original_name,
                'alt' => $item->alt,
            ]);

        return Inertia::render('admin/Teachers/Index', [
            'teachers' => $teachers,
            'media' => $media,
            'filters' => [
                'search' => $request->search,
                'type' => $request->type,
                'active' => $request->has('active')
                    ? $request->boolean('active')
                    : null,
            ],
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateTeacher($request);

        Teacher::create($validated);

        return back()->with(
            'success',
            'Data guru/tendik berhasil ditambahkan.'
        );
    }

    public function update(
        Request $request,
        Teacher $teacher
    ): RedirectResponse {
        $validated = $this->validateTeacher($request);

        $teacher->update($validated);

        return back()->with(
            'success',
            'Data guru/tendik berhasil diperbarui.'
        );
    }

    public function destroy(
        Teacher $teacher
    ): RedirectResponse {
        $teacher->delete();

        return back()->with(
            'success',
            'Data guru/tendik berhasil dihapus.'
        );
    }

    public function toggle(
        Teacher $teacher
    ): RedirectResponse {
        $teacher->update([
            'is_active' => ! $teacher->is_active,
        ]);

        return back()->with(
            'success',
            $teacher->is_active
                ? 'Data berhasil diaktifkan.'
                : 'Data berhasil dinonaktifkan.'
        );
    }

    public function reorder(
        Request $request
    ): RedirectResponse {
        $validated = $request->validate([
            'items' => [
                'required',
                'array',
            ],
            'items.*.id' => [
                'required',
                'integer',
                'exists:teachers,id',
            ],
            'items.*.sort_order' => [
                'required',
                'integer',
                'min:0',
            ],
        ]);

        foreach ($validated['items'] as $item) {
            Teacher::where('id', $item['id'])
                ->update([
                    'sort_order' => $item['sort_order'],
                ]);
        }

        return back()->with(
            'success',
            'Urutan berhasil diperbarui.'
        );
    }

    private function validateTeacher(
        Request $request
    ): array {
        return $request->validate([
            'name' => [
                'required',
                'string',
                'max:255',
            ],

            'nip' => [
                'nullable',
                'string',
                'max:100',
            ],

            'type' => [
                'required',
                'in:guru,tendik',
            ],

            'position' => [
                'nullable',
                'string',
                'max:255',
            ],

            'subject' => [
                'nullable',
                'string',
                'max:255',
            ],

            'photo_media_id' => [
                'nullable',
                'integer',
                'exists:media,id',
            ],

            'email' => [
                'nullable',
                'email',
                'max:255',
            ],

            'phone' => [
                'nullable',
                'string',
                'max:50',
            ],

            'bio' => [
                'nullable',
                'string',
                'max:5000',
            ],

            'sort_order' => [
                'nullable',
                'integer',
                'min:0',
            ],

            'is_active' => [
                'boolean',
            ],
        ]);
    }
}
