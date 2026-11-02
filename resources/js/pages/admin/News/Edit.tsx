import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Eye,
    Image as ImageIcon,
    LoaderCircle,
    Save,
    X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

import NewsPreviewModal from '@/components/admin/NewsPreviewModal';
import NewsRichTextEditor from '@/components/admin/NewsRichTextEditor';
import AdminLayout from '@/layouts/admin/AdminLayout';
import { NEWS_CATEGORIES } from '@/lib/newsCategories';

interface MediaItem {
    id: number;
    url: string;
    filename?: string | null;
    original_name?: string | null;
    width?: number | null;
    height?: number | null;
    size?: number | null;
}

interface NewsData {
    id: number;
    title: string;
    slug: string;
    content: string | null;
    category: string | null;
    featured_media_id: number | null;
    featured_media?: MediaItem | null;
    is_published: boolean;
    published_at: string | null;
}

interface MediaResponse {
    data: MediaItem[];
}

interface EditNewsProps {
    news: NewsData;
}

export default function EditNews({ news }: EditNewsProps) {
    const [mediaOpen, setMediaOpen] = useState(false);
    const [previewOpen, setPreviewOpen] = useState(false);
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [loadingMedia, setLoadingMedia] = useState(false);
    const [selectedMedia, setSelectedMedia] =
        useState<MediaItem | null>(
            news.featured_media ?? null,
        );

    const { data, setData, put, processing, errors } = useForm({
        title: news.title ?? '',
        content: news.content ?? '',
        featured_media_id:
            news.featured_media_id ?? null,
        category: news.category ?? '',
        is_published: Boolean(news.is_published),
    });

    useEffect(() => {
        if (!mediaOpen) {
            return;
        }

        setLoadingMedia(true);

        fetch('/admin/media')
            .then((response) => response.json())
            .then((result: MediaResponse) => {
                setMedia(result.data ?? []);
            })
            .catch(() => {
                setMedia([]);
            })
            .finally(() => {
                setLoadingMedia(false);
            });
    }, [mediaOpen]);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        put(`/admin/news/${news.id}`);
    };

    const selectMedia = (item: MediaItem) => {
        setSelectedMedia(item);
        setData('featured_media_id', item.id);
        setMediaOpen(false);
    };

    const removeMedia = () => {
        setSelectedMedia(null);
        setData('featured_media_id', null);
    };

    const formatDate = (date: string | null) => {
        if (!date) {
            return '-';
        }

        return new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'long',
            timeStyle: 'short',
        }).format(new Date(date));
    };

    return (
        <>
            <Head title={`Edit: ${news.title}`} />

            <AdminLayout>
                <div className="mx-auto max-w-6xl space-y-6 p-4 sm:p-6">
                    {/* Header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3">
                            <Link
                                href="/admin/news"
                                className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Link>

                            <div className="min-w-0">
                                <h1 className="text-xl font-bold text-slate-900">
                                    Edit Berita
                                </h1>

                                <p className="max-w-xl truncate text-sm text-slate-500">
                                    {news.title}
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={() => setPreviewOpen(true)}
                                className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                <Eye className="h-4 w-4" />
                                Preview
                            </button>

                            <button
                                type="submit"
                                form="news-edit-form"
                                disabled={processing}
                                className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? (
                                    <LoaderCircle className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Save className="h-4 w-4" />
                                )}

                                Simpan Perubahan
                            </button>
                        </div>
                    </div>

                    <form
                        id="news-edit-form"
                        onSubmit={handleSubmit}
                        className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]"
                    >
                        <div className="space-y-6">
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <div className="mb-5">
                                    <h2 className="font-semibold text-slate-900">
                                        Isi Berita
                                    </h2>

                                    <p className="mt-1 text-sm text-slate-500">
                                        Perbarui isi artikel berita.
                                    </p>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Judul Berita
                                    </label>

                                    <input
                                        type="text"
                                        value={data.title}
                                        onChange={(event) =>
                                            setData(
                                                'title',
                                                event.target.value,
                                            )
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    />

                                    {errors.title && (
                                        <p className="mt-2 text-sm text-red-500">
                                            {errors.title}
                                        </p>
                                    )}

                                    <p className="mt-2 text-xs text-slate-400">
                                        Slug otomatis mengikuti judul.
                                    </p>
                                </div>

                                <div className="mt-6">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Isi Berita
                                    </label>

                                    <NewsRichTextEditor
                                        value={data.content}
                                        onChange={(value) =>
                                            setData('content', value)
                                        }
                                    />

                                    {errors.content && (
                                        <p className="mt-2 text-sm text-red-500">
                                            {errors.content}
                                        </p>
                                    )}
                                </div>
                            </section>
                        </div>

                        <aside className="space-y-6">
                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <h2 className="font-semibold text-slate-900">
                                    Pengaturan
                                </h2>

                                <div className="mt-5">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Kategori
                                    </label>

                                    <select
                                        value={data.category}
                                        onChange={(event) =>
                                            setData(
                                                'category',
                                                event.target.value,
                                            )
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                    >
                                        <option value="">
                                            Pilih kategori
                                        </option>

                                        {NEWS_CATEGORIES.map(
                                            (category) => (
                                                <option
                                                    key={category}
                                                    value={category}
                                                >
                                                    {category}
                                                </option>
                                            ),
                                        )}
                                    </select>

                                    {errors.category && (
                                        <p className="mt-2 text-sm text-red-500">
                                            {errors.category}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
                                    <label className="flex cursor-pointer items-start gap-3">
                                        <input
                                            type="checkbox"
                                            checked={data.is_published}
                                            onChange={(event) =>
                                                setData(
                                                    'is_published',
                                                    event.target.checked,
                                                )
                                            }
                                            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                        />

                                        <span>
                                            <span className="block text-sm font-semibold text-slate-800">
                                                Berita diterbitkan
                                            </span>

                                            <span className="mt-1 block text-xs leading-5 text-slate-500">
                                                Matikan jika ingin menyimpan
                                                sebagai draft.
                                            </span>
                                        </span>
                                    </label>
                                </div>

                                {news.published_at && (
                                    <div className="mt-4 rounded-xl bg-slate-50 p-4">
                                        <p className="text-xs font-medium text-slate-400">
                                            Dipublikasikan
                                        </p>

                                        <p className="mt-1 text-sm font-semibold text-slate-700">
                                            {formatDate(
                                                news.published_at,
                                            )}
                                        </p>

                                        <p className="mt-2 text-xs leading-5 text-slate-400">
                                            Tanggal tidak berubah selama
                                            berita tetap berstatus terbit.
                                        </p>
                                    </div>
                                )}
                            </section>

                            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="font-semibold text-slate-900">
                                            Gambar Utama
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Featured image berita.
                                        </p>
                                    </div>

                                    <ImageIcon className="h-5 w-5 text-slate-400" />
                                </div>

                                {selectedMedia ? (
                                    <div className="mt-4 overflow-hidden rounded-xl border border-slate-200">
                                        <div className="relative">
                                            <img
                                                src={selectedMedia.url}
                                                alt={
                                                    selectedMedia.original_name ||
                                                    'Gambar berita'
                                                }
                                                className="aspect-video w-full object-cover"
                                            />

                                            <button
                                                type="button"
                                                onClick={removeMedia}
                                                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-slate-700 shadow-sm backdrop-blur transition hover:bg-white"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>

                                        <div className="p-3">
                                            <p className="truncate text-xs font-medium text-slate-600">
                                                {selectedMedia.original_name ||
                                                    selectedMedia.filename}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => setMediaOpen(true)}
                                        className="mt-4 flex w-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center transition hover:border-blue-400 hover:bg-blue-50/50"
                                    >
                                        <ImageIcon className="h-7 w-7 text-slate-400" />

                                        <span className="mt-2 text-sm font-semibold text-slate-700">
                                            Pilih dari Media Library
                                        </span>

                                        <span className="mt-1 text-xs text-slate-400">
                                            Gunakan gambar yang sudah diunggah.
                                        </span>
                                    </button>
                                )}

                                {errors.featured_media_id && (
                                    <p className="mt-2 text-sm text-red-500">
                                        {errors.featured_media_id}
                                    </p>
                                )}
                            </section>
                        </aside>
                    </form>
                </div>
            </AdminLayout>

            {mediaOpen && (
                <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <div className="flex max-h-[85vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-slate-900">
                                    Pilih Gambar
                                </h2>

                                <p className="text-xs text-slate-500">
                                    Pilih gambar dari Media Library.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setMediaOpen(false)}
                                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="overflow-y-auto p-5">
                            {loadingMedia ? (
                                <div className="flex min-h-48 items-center justify-center">
                                    <LoaderCircle className="h-6 w-6 animate-spin text-slate-400" />
                                </div>
                            ) : media.length === 0 ? (
                                <div className="py-16 text-center text-sm text-slate-400">
                                    Belum ada media.
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                                    {media.map((item) => (
                                        <button
                                            type="button"
                                            key={item.id}
                                            onClick={() =>
                                                selectMedia(item)
                                            }
                                            className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:border-blue-500 hover:shadow-md"
                                        >
                                            <img
                                                src={item.url}
                                                alt={
                                                    item.original_name ||
                                                    item.filename ||
                                                    ''
                                                }
                                                className="aspect-[4/3] w-full object-cover transition group-hover:scale-[1.02]"
                                            />

                                            <div className="p-3">
                                                <p className="truncate text-xs font-medium text-slate-700">
                                                    {item.original_name ||
                                                        item.filename}
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <NewsPreviewModal
                open={previewOpen}
                onClose={() => setPreviewOpen(false)}
                title={data.title}
                category={data.category}
                content={data.content}
                media={selectedMedia}
                isPublished={data.is_published}
            />
        </>
    );
}