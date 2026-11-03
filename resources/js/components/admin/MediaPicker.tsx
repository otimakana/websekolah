import {
    Check,
    FileImage,
    LoaderCircle,
    Search,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export interface MediaItem {
    id: number;
    url: string;
    filename?: string | null;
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
    per_page?: number;
    total: number;
}

interface MediaPickerProps {
    open: boolean;
    onClose: () => void;
    onSelect: (media: MediaItem) => void;
    selectedId?: number | null;
    title?: string;
    description?: string;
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

export default function MediaPicker({
    open,
    onClose,
    onSelect,
    selectedId = null,
    title = 'Pilih Media',
    description = 'Pilih gambar dari Media Library.',
}: MediaPickerProps) {
    const [media, setMedia] = useState<MediaItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const loadMedia = async (targetPage = 1) => {
        setLoading(true);
        setError(null);

        try {
            const url = `${window.location.origin}/admin/media/data?page=${targetPage}`;

            const response = await fetch(url, {
                method: 'GET',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            const contentType =
                response.headers.get('content-type') ?? '';

            /*
             * Jangan langsung response.json().
             *
             * Kalau Laravel mengembalikan HTML/login page,
             * kita bisa melihat penyebab sebenarnya.
             */
            if (!response.ok) {
                const text = await response.text();

                throw new Error(
                    `Gagal mengambil Media Library (${response.status}). ${text.slice(
                        0,
                        200,
                    )}`,
                );
            }

            if (!contentType.includes('application/json')) {
                const text = await response.text();

                throw new Error(
                    `Media Library tidak mengembalikan JSON. Response: ${text.slice(
                        0,
                        200,
                    )}`,
                );
            }

            const result = (await response.json()) as MediaResponse;

            setMedia(Array.isArray(result.data) ? result.data : []);
            setPage(result.current_page ?? 1);
            setLastPage(result.last_page ?? 1);
            setTotal(result.total ?? 0);
        } catch (error) {
            console.error('MediaPicker error:', error);

            setMedia([]);
            setPage(1);
            setLastPage(1);
            setTotal(0);

            setError(
                error instanceof Error
                    ? error.message
                    : 'Gagal mengambil data Media Library.',
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!open) {
            return;
        }

        setSearch('');
        setError(null);

        void loadMedia(1);
    }, [open]);

    const filteredMedia = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) {
            return media;
        }

        return media.filter((item) => {
            const originalName =
                item.original_name?.toLowerCase() ?? '';

            const filename =
                item.filename?.toLowerCase() ?? '';

            const alt =
                item.alt?.toLowerCase() ?? '';

            return (
                originalName.includes(keyword) ||
                filename.includes(keyword) ||
                alt.includes(keyword)
            );
        });
    }, [media, search]);

    if (!open) {
        return null;
    }

    return (
        <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div className="flex max-h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <FileImage className="h-4 w-4" />
                        </div>

                        <div>
                            <h2 className="font-semibold text-slate-950">
                                {title}
                            </h2>

                            <p className="text-xs text-slate-500">
                                {description}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Tutup"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Toolbar */}
                <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-sm">
                        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(event.target.value)
                            }
                            placeholder="Cari nama file..."
                            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10"
                        />
                    </div>

                    <div className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-900">
                            {total}
                        </span>{' '}
                        media
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="border-b border-red-100 bg-red-50 px-5 py-4">
                        <div className="rounded-xl border border-red-200 bg-white p-4">
                            <p className="text-sm font-semibold text-red-700">
                                Gagal mengambil Media Library
                            </p>

                            <p className="mt-1 break-words text-xs leading-5 text-red-600">
                                {error}
                            </p>

                            <button
                                type="button"
                                onClick={() => void loadMedia(page)}
                                className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                            >
                                Coba lagi
                            </button>
                        </div>
                    </div>
                )}

                {/* Content */}
                <div className="min-h-0 flex-1 overflow-y-auto p-5">
                    {loading ? (
                        <div className="flex min-h-[360px] items-center justify-center">
                            <div className="flex items-center gap-3 text-sm text-slate-500">
                                <LoaderCircle className="h-5 w-5 animate-spin" />
                                Mengambil data media...
                            </div>
                        </div>
                    ) : filteredMedia.length === 0 ? (
                        <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                                <FileImage className="h-7 w-7" />
                            </div>

                            <p className="mt-4 text-sm font-semibold text-slate-700">
                                {search
                                    ? 'Media tidak ditemukan'
                                    : 'Belum ada media'}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                {search
                                    ? 'Coba gunakan kata kunci lain.'
                                    : 'Upload gambar melalui Media Library terlebih dahulu.'}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                            {filteredMedia.map((item) => {
                                const isSelected =
                                    selectedId === item.id;

                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => {
                                            onSelect(item);
                                        }}
                                        className={[
                                            'group overflow-hidden rounded-xl border bg-white text-left transition',
                                            isSelected
                                                ? 'border-blue-500 ring-2 ring-blue-500/20'
                                                : 'border-slate-200 hover:border-blue-400 hover:shadow-md',
                                        ].join(' ')}
                                    >
                                        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                                            <img
                                                src={item.url}
                                                alt={
                                                    item.alt ||
                                                    item.original_name ||
                                                    'Media'
                                                }
                                                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                                            />

                                            {isSelected && (
                                                <div className="absolute inset-0 flex items-center justify-center bg-blue-600/25">
                                                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg">
                                                        <Check className="h-5 w-5" />
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-3">
                                            <p
                                                className="truncate text-xs font-semibold text-slate-800"
                                                title={
                                                    item.original_name ||
                                                    item.filename ||
                                                    ''
                                                }
                                            >
                                                {item.original_name ||
                                                    item.filename ||
                                                    'Tanpa nama'}
                                            </p>

                                            <div className="mt-1 flex items-center justify-between gap-2 text-[10px] text-slate-400">
                                                <span>
                                                    {item.width &&
                                                    item.height
                                                        ? `${item.width}×${item.height}`
                                                        : '—'}
                                                </span>

                                                <span>
                                                    {formatFileSize(
                                                        item.size,
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-5 py-3">
                    <p className="text-xs text-slate-500">
                        Halaman {page} dari {lastPage}
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={loading || page <= 1}
                            onClick={() => void loadMedia(page - 1)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Sebelumnya
                        </button>

                        <button
                            type="button"
                            disabled={
                                loading || page >= lastPage
                            }
                            onClick={() => void loadMedia(page + 1)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Berikutnya
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}