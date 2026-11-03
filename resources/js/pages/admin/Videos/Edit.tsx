import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Film, Play, Save } from 'lucide-react';
import { useMemo } from 'react';
import AdminLayout from '@/layouts/admin/AdminLayout';

interface VideoData {
    id: number;
    title: string;
    youtube_url: string;
    youtube_id?: string | null;
    description?: string | null;
    thumbnail_media_id?: number | null;
    is_published: boolean;
}

interface Props {
    video: VideoData;
}

export default function Edit({ video }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        title: video.title ?? '',
        youtube_url: video.youtube_url ?? '',
        description: video.description ?? '',
        thumbnail_media_id: video.thumbnail_media_id ?? null,
        is_published: video.is_published ?? false,
    });

    const youtubeId = useMemo(() => {
        const url = data.youtube_url.trim();

        try {
            const parsed = new URL(url);
            const host = parsed.hostname.replace(/^www\./, '');

            if (host === 'youtu.be') {
                return parsed.pathname.split('/')[1] ?? null;
            }

            if (
                host === 'youtube.com' ||
                host === 'm.youtube.com'
            ) {
                if (parsed.pathname === '/watch') {
                    return parsed.searchParams.get('v');
                }

                if (parsed.pathname.startsWith('/shorts/')) {
                    return parsed.pathname.split('/')[2] ?? null;
                }

                if (parsed.pathname.startsWith('/embed/')) {
                    return parsed.pathname.split('/')[2] ?? null;
                }
            }
        } catch {
            return null;
        }

        return null;
    }, [data.youtube_url]);

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        put(`/admin/videos/${video.id}`);
    };

    return (
        <AdminLayout>
            <Head title={`Edit Video — ${video.title}`} />

            <div className="mx-auto max-w-4xl space-y-6">
                {/* Header */}
                <div className="flex items-center gap-3">
                    <Link
                        href="/admin/videos"
                        className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                    >
                        <ArrowLeft className="h-4 w-4" />
                    </Link>

                    <div>
                        <h1 className="text-xl font-bold text-slate-950">
                            Edit Video
                        </h1>

                        <p className="text-sm text-slate-500">
                            Perbarui informasi video YouTube.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={submit}
                    className="space-y-6"
                >
                    {/* Informasi Video */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                <Film className="h-4 w-4" />
                            </div>

                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Informasi Video
                                </h2>

                                <p className="text-xs text-slate-500">
                                    Perbarui data video yang sudah tersimpan.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            {/* Judul */}
                            <div>
                                <label
                                    htmlFor="title"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Judul Video
                                </label>

                                <input
                                    id="title"
                                    type="text"
                                    value={data.title}
                                    onChange={(event) =>
                                        setData(
                                            'title',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Contoh: Profil SMK Grafika"
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                />

                                {errors.title && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            {/* URL YouTube */}
                            <div>
                                <label
                                    htmlFor="youtube_url"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    URL YouTube
                                </label>

                                <input
                                    id="youtube_url"
                                    type="url"
                                    value={data.youtube_url}
                                    onChange={(event) =>
                                        setData(
                                            'youtube_url',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="https://www.youtube.com/watch?v=..."
                                    className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                />

                                <p className="mt-1.5 text-xs text-slate-400">
                                    Bisa menggunakan youtube.com, youtu.be,
                                    Shorts, atau embed URL.
                                </p>

                                {errors.youtube_url && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.youtube_url}
                                    </p>
                                )}
                            </div>

                            {/* Deskripsi */}
                            <div>
                                <label
                                    htmlFor="description"
                                    className="mb-2 block text-sm font-medium text-slate-700"
                                >
                                    Deskripsi
                                </label>

                                <textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(event) =>
                                        setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    rows={5}
                                    placeholder="Deskripsi singkat video..."
                                    className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                />

                                {errors.description && (
                                    <p className="mt-1.5 text-xs text-red-600">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            {/* Publish */}
                            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:bg-slate-100">
                                <input
                                    type="checkbox"
                                    checked={data.is_published}
                                    onChange={(event) =>
                                        setData(
                                            'is_published',
                                            event.target.checked,
                                        )
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-300"
                                />

                                <div>
                                    <div className="text-sm font-semibold text-slate-800">
                                        Publikasikan video
                                    </div>

                                    <div className="text-xs text-slate-500">
                                        Video akan tersedia sebagai konten
                                        publik.
                                    </div>
                                </div>
                            </label>
                        </div>
                    </div>

                    {/* Preview YouTube */}
                    {youtubeId && (
                        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="mb-4 flex items-center gap-2">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-600">
                                    <Play className="h-4 w-4" />
                                </div>

                                <div>
                                    <h2 className="font-semibold text-slate-900">
                                        Preview
                                    </h2>

                                    <p className="text-xs text-slate-500">
                                        Preview video dari YouTube.
                                    </p>
                                </div>
                            </div>

                            <div className="aspect-video overflow-hidden rounded-xl bg-slate-100">
                                <iframe
                                    src={`https://www.youtube.com/embed/${youtubeId}`}
                                    title={
                                        data.title ||
                                        'Preview video YouTube'
                                    }
                                    className="h-full w-full"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    allowFullScreen
                                />
                            </div>
                        </div>
                    )}

                    {/* Action */}
                    <div className="flex items-center justify-end gap-3">
                        <Link
                            href="/admin/videos"
                            className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        >
                            Batal
                        </Link>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Save className="h-4 w-4" />

                            {processing
                                ? 'Menyimpan...'
                                : 'Simpan Perubahan'}
                        </button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
