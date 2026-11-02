import { Head, Link, router } from '@inertiajs/react';
import {
    CalendarDays,
    Eye,
    FileText,
    Image as ImageIcon,
    Pencil,
    Plus,
    Search,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

import AdminLayout from "@/layouts/admin/AdminLayout";

interface NewsItem {
    id: number;
    title: string;
    slug: string;
    category: string | null;
    is_published: boolean;
    published_at: string | null;
    created_at: string;
    featured_media?: {
        id: number;
        url: string;
        filename?: string | null;
        original_name?: string | null;
    } | null;
    author?: {
        id: number;
        name: string;
    } | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface NewsPagination {
    data: NewsItem[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
}

interface NewsIndexProps {
    news: NewsPagination;
    filters: {
        search?: string | null;
        status?: string | null;
    };
}

export default function NewsIndex({
    news,
    filters,
}: NewsIndexProps) {
    const [search, setSearch] = useState(filters.search ?? '');

    const applyFilters = () => {
        router.get(
            '/admin/news',
            {
                search: search || undefined,
                status: filters.status || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const changeStatus = (status: string) => {
        router.get(
            '/admin/news',
            {
                search: search || undefined,
                status: status || undefined,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const deleteNews = (item: NewsItem) => {
        if (
            !window.confirm(
                `Hapus berita "${item.title}"?`,
            )
        ) {
            return;
        }

        router.delete(`/admin/news/${item.id}`, {
            preserveScroll: true,
        });
    };

    const formatDate = (date: string | null) => {
        if (!date) {
            return '-';
        }

        return new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
        }).format(new Date(date));
    };

    return (
        <>
            <Head title="Berita" />

            <AdminLayout>
                <div className="space-y-6 p-4 sm:p-6">
                    {/* Header */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-blue-600" />

                                <h1 className="text-xl font-bold text-slate-900">
                                    Berita
                                </h1>
                            </div>

                            <p className="mt-1 text-sm text-slate-500">
                                Kelola berita dan artikel website sekolah.
                            </p>
                        </div>

                        <Link
                            href="/admin/news/create"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                        >
                            <Plus className="h-4 w-4" />
                            Tambah Berita
                        </Link>
                    </div>

                    {/* Filters */}
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex flex-col gap-3 lg:flex-row">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    onKeyDown={(event) => {
                                        if (event.key === 'Enter') {
                                            applyFilters();
                                        }
                                    }}
                                    placeholder="Cari judul atau kategori..."
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                                />
                            </div>

                            <select
                                value={filters.status ?? ''}
                                onChange={(event) =>
                                    changeStatus(event.target.value)
                                }
                                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                            >
                                <option value="">
                                    Semua Status
                                </option>

                                <option value="published">
                                    Terbit
                                </option>

                                <option value="draft">
                                    Draft
                                </option>
                            </select>

                            <button
                                type="button"
                                onClick={applyFilters}
                                className="h-10 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800"
                            >
                                Cari
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px]">
                                <thead>
                                    <tr className="border-b border-slate-200 bg-slate-50">
                                        <th className="w-24 px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Gambar
                                        </th>

                                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Berita
                                        </th>

                                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Kategori
                                        </th>

                                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Status
                                        </th>

                                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Penulis
                                        </th>

                                        <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Tanggal
                                        </th>

                                        <th className="w-28 px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                                            Aksi
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {news.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-5 py-16 text-center"
                                            >
                                                <FileText className="mx-auto h-8 w-8 text-slate-300" />

                                                <p className="mt-3 text-sm font-medium text-slate-600">
                                                    Belum ada berita.
                                                </p>

                                                <p className="mt-1 text-xs text-slate-400">
                                                    Silakan buat berita pertama.
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        news.data.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="transition hover:bg-slate-50/70"
                                            >
                                                <td className="px-5 py-4">
                                                    {item.featured_media?.url ? (
                                                        <img
                                                            src={
                                                                item
                                                                    .featured_media
                                                                    .url
                                                            }
                                                            alt=""
                                                            className="h-14 w-20 rounded-lg object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-14 w-20 items-center justify-center rounded-lg bg-slate-100">
                                                            <ImageIcon className="h-5 w-5 text-slate-300" />
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="max-w-md">
                                                        <p className="font-semibold text-slate-800">
                                                            {item.title}
                                                        </p>

                                                        <p className="mt-1 truncate text-xs text-slate-400">
                                                            /{item.slug}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {item.category ? (
                                                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                                                            {item.category}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-slate-400">
                                                            —
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className={[
                                                            'rounded-full px-2.5 py-1 text-xs font-semibold',
                                                            item.is_published
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-amber-50 text-amber-700',
                                                        ].join(' ')}
                                                    >
                                                        {item.is_published
                                                            ? 'Terbit'
                                                            : 'Draft'}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="text-sm text-slate-600">
                                                        {item.author?.name ??
                                                            '—'}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                                        <CalendarDays className="h-4 w-4 text-slate-400" />

                                                        {formatDate(
                                                            item.published_at ??
                                                                item.created_at,
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-1">
                                                        <Link
                                                            href={`/admin/news/${item.id}/edit`}
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                                                            title="Edit"
                                                        >
                                                            <Pencil className="h-4 w-4" />
                                                        </Link>

                                                        {item.is_published && (
                                                            <a
                                                                href={`/news/${item.slug}`}
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                                                                title="Lihat"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </a>
                                                        )}

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                deleteNews(
                                                                    item,
                                                                )
                                                            }
                                                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                                                            title="Hapus"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {news.last_page > 1 && (
                            <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-xs text-slate-500">
                                    Menampilkan {news.from ?? 0}–{news.to ?? 0}{' '}
                                    dari {news.total} berita
                                </p>

                                <div className="flex flex-wrap gap-1">
                                    {news.links.map(
                                        (link, index) => (
                                            <button
                                                key={`${link.label}-${index}`}
                                                type="button"
                                                disabled={!link.url}
                                                onClick={() => {
                                                    if (link.url) {
                                                        router.visit(
                                                            link.url,
                                                            {
                                                                preserveState:
                                                                    true,
                                                                preserveScroll:
                                                                    true,
                                                            },
                                                        );
                                                    }
                                                }}
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                                className={[
                                                    'min-w-8 rounded-lg px-3 py-2 text-xs font-medium',
                                                    link.active
                                                        ? 'bg-slate-900 text-white'
                                                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100',
                                                    !link.url
                                                        ? 'cursor-not-allowed opacity-40'
                                                        : '',
                                                ].join(' ')}
                                            />
                                        ),
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </AdminLayout>
        </>
    );
}