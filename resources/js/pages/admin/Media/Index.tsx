import { Head, router } from '@inertiajs/react';
import {
    Check,
    Copy,
    FileImage,
    ImagePlus,
    Loader2,
    Search,
    Trash2,
    Upload,
    X,
} from 'lucide-react';
import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import AdminLayout from '@/layouts/admin/AdminLayout';

interface MediaItem {
    id: number;
    url: string;
    filename: string;
    original_name?: string | null;
    mime_type?: string | null;
    width?: number | null;
    height?: number | null;
    size?: number | null;
    alt?: string | null;
    created_at?: string | null;
}

interface MediaResponse {
    data: MediaItem[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

function formatFileSize(bytes?: number | null) {
    if (!bytes) {
        return '0 KB';
    }

    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Index() {
    const [media, setMedia] = useState<MediaResponse>({
        data: [],
        current_page: 1,
        last_page: 1,
        per_page: 24,
        total: 0,
    });

    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState<MediaItem | null>(null);
    const [copied, setCopied] = useState(false);

    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const loadMedia = async (page = 1) => {
        setLoading(true);

        try {
            const response = await fetch(
                `/admin/media/data?page=${page}`,
                {
                    headers: {
                        Accept: 'application/json',
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                }
            );

            if (!response.ok) {
                throw new Error(
                    'Gagal mengambil data media.'
                );
            }

            const result =
                (await response.json()) as MediaResponse;

            setMedia(result);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMedia();
    }, []);

    const filteredMedia = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) {
            return media.data;
        }

        return media.data.filter((item) => {
            return (
                item.original_name
                    ?.toLowerCase()
                    .includes(keyword) ||
                item.filename
                    ?.toLowerCase()
                    .includes(keyword) ||
                item.alt
                    ?.toLowerCase()
                    .includes(keyword)
            );
        });
    }, [media.data, search]);

    const handleUpload = async (
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const files = event.target.files;

        if (!files || files.length === 0) {
            return;
        }

        const file = files[0];

        if (!file.type.startsWith('image/')) {
            window.alert(
                'File yang dipilih harus berupa gambar.'
            );

            event.target.value = '';

            return;
        }

        if (file.size > 10 * 1024 * 1024) {
            window.alert(
                'Ukuran file maksimal 10 MB.'
            );

            event.target.value = '';

            return;
        }

        setUploading(true);

        const formData = new FormData();

        formData.append('file', file);

        try {
            await router.post(
                '/admin/media/upload',
                formData,
                {
                    forceFormData: true,
                    preserveScroll: true,
                    onSuccess: () => {
                        loadMedia();
                    },
                    onFinish: () => {
                        setUploading(false);
                    },
                }
            );
        } catch (error) {
            console.error(error);
            setUploading(false);
        }

        event.target.value = '';
    };

    const handleDelete = (item: MediaItem) => {
        const confirmed = window.confirm(
            `Hapus media "${item.original_name || item.filename}"?`
        );

        if (!confirmed) {
            return;
        }

        router.delete(
            `/admin/media/${item.id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSelected(null);
                    loadMedia(media.current_page);
                },
            }
        );
    };

    const copyUrl = async (url: string) => {
        try {
            await navigator.clipboard.writeText(url);

            setCopied(true);

            window.setTimeout(() => {
                setCopied(false);
            }, 1800);
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <AdminLayout>
            <Head title="Media Library" />

            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <FileImage className="h-5 w-5" />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold tracking-tight text-slate-950">
                                    Media Library
                                </h1>

                                <p className="text-sm text-slate-500">
                                    Kelola gambar yang digunakan di website.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleUpload}
                            className="hidden"
                        />

                        <button
                            type="button"
                            onClick={() =>
                                fileInputRef.current?.click()
                            }
                            disabled={uploading}
                            className="inline-flex h-10 items-center gap-2 rounded-xl bg-slate-950 px-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {uploading ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Upload className="h-4 w-4" />
                            )}

                            {uploading
                                ? 'Mengupload...'
                                : 'Upload Media'}
                        </button>
                    </div>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-sm">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Cari nama file..."
                            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                        />
                    </div>

                    <div className="text-sm text-slate-500">
                        <span className="font-semibold text-slate-900">
                            {media.total}
                        </span>{' '}
                        media
                    </div>
                </div>

                {/* Content */}
                {loading ? (
                    <div className="flex min-h-[360px] items-center justify-center rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center gap-3 text-sm text-slate-500">
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Mengambil data media...
                        </div>
                    </div>
                ) : filteredMedia.length === 0 ? (
                    <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 text-center shadow-sm">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <ImagePlus className="h-7 w-7" />
                        </div>

                        <h2 className="font-semibold text-slate-900">
                            {search
                                ? 'Media tidak ditemukan'
                                : 'Belum ada media'}
                        </h2>

                        <p className="mt-1 max-w-md text-sm text-slate-500">
                            {search
                                ? 'Coba gunakan kata kunci pencarian yang berbeda.'
                                : 'Upload gambar pertama untuk mulai membangun media library sekolah.'}
                        </p>

                        {!search && (
                            <button
                                type="button"
                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                            >
                                <Upload className="h-4 w-4" />
                                Upload Media
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Grid */}
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                            {filteredMedia.map((item) => (
                                <button
                                    type="button"
                                    key={item.id}
                                    onClick={() =>
                                        setSelected(item)
                                    }
                                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                                >
                                    <div className="relative aspect-square overflow-hidden bg-slate-100">
                                        <img
                                            src={item.url}
                                            alt={
                                                item.alt ||
                                                item.original_name ||
                                                'Media'
                                            }
                                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                        />

                                        <div className="absolute inset-0 bg-slate-950/0 transition group-hover:bg-slate-950/10" />
                                    </div>

                                    <div className="p-3">
                                        <p
                                            className="truncate text-xs font-semibold text-slate-800"
                                            title={
                                                item.original_name ||
                                                item.filename
                                            }
                                        >
                                            {item.original_name ||
                                                item.filename}
                                        </p>

                                        <div className="mt-1 flex items-center justify-between gap-2 text-[11px] text-slate-400">
                                            <span>
                                                {item.width &&
                                                item.height
                                                    ? `${item.width}×${item.height}`
                                                    : '—'}
                                            </span>

                                            <span>
                                                {formatFileSize(
                                                    item.size
                                                )}
                                            </span>
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {/* Pagination */}
                        {media.last_page > 1 && (
                            <div className="flex items-center justify-center gap-2">
                                <button
                                    type="button"
                                    disabled={
                                        media.current_page <= 1
                                    }
                                    onClick={() =>
                                        loadMedia(
                                            media.current_page - 1
                                        )
                                    }
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Sebelumnya
                                </button>

                                <div className="rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
                                    {media.current_page} /{' '}
                                    {media.last_page}
                                </div>

                                <button
                                    type="button"
                                    disabled={
                                        media.current_page >=
                                        media.last_page
                                    }
                                    onClick={() =>
                                        loadMedia(
                                            media.current_page + 1
                                        )
                                    }
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Berikutnya
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Detail Modal */}
            {selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-slate-950">
                                    Detail Media
                                </h2>

                                <p className="mt-0.5 text-xs text-slate-500">
                                    Informasi gambar yang dipilih.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() =>
                                    setSelected(null)
                                }
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Modal Content */}
                        <div className="grid gap-6 p-5 md:grid-cols-[1.3fr_0.7fr]">
                            {/* Preview */}
                            <div className="flex min-h-[320px] items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
                                <img
                                    src={selected.url}
                                    alt={
                                        selected.alt ||
                                        selected.original_name ||
                                        'Media'
                                    }
                                    className="max-h-[520px] max-w-full object-contain"
                                />
                            </div>

                            {/* Info */}
                            <div className="space-y-5">
                                <div>
                                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                                        Nama File
                                    </p>

                                    <p
                                        className="break-words text-sm font-semibold text-slate-900"
                                        title={
                                            selected.original_name ||
                                            selected.filename
                                        }
                                    >
                                        {selected.original_name ||
                                            selected.filename}
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                                            Dimensi
                                        </p>

                                        <p className="text-sm font-semibold text-slate-800">
                                            {selected.width &&
                                            selected.height
                                                ? `${selected.width} × ${selected.height}`
                                                : '—'}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                                            Ukuran
                                        </p>

                                        <p className="text-sm font-semibold text-slate-800">
                                            {formatFileSize(
                                                selected.size
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                                        URL
                                    </p>

                                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                                        <p className="break-all text-xs leading-5 text-slate-600">
                                            {selected.url}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            copyUrl(
                                                selected.url
                                            )
                                        }
                                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                                    >
                                        {copied ? (
                                            <Check className="h-4 w-4" />
                                        ) : (
                                            <Copy className="h-4 w-4" />
                                        )}

                                        {copied
                                            ? 'Tersalin'
                                            : 'Salin URL'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleDelete(
                                                selected
                                            )
                                        }
                                        className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}