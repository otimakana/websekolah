import { Head, Link, router } from '@inertiajs/react';
import {
    CheckCircle2,
    Edit3,
    Eye,
    Film,
    Plus,
    Search,
    Trash2,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/layouts/admin/AdminLayout';

interface VideoItem {
    id: number;
    title: string;
    youtube_url: string;
    youtube_id: string | null;
    embed_url: string | null;
    youtube_thumbnail: string | null;
    description: string | null;
    published_at: string | null;
    is_published: boolean;
    created_at: string | null;
}

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginatedVideos {
    data: VideoItem[];
    current_page: number;
    last_page: number;
    total: number;
    links: PaginationLink[];
}

interface Props {
    videos: PaginatedVideos;
    filters: {
        search?: string | null;
        status?: string | null;
    };
}

export default function Index({ videos, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    const submitSearch = (event: React.FormEvent) => {
        event.preventDefault();

        router.get(
            '/admin/videos',
            {
                search: search || undefined,
                status: status || undefined,
            },
            {
                preserveState: true,
                replace: true,
            },
        );
    };

    const deleteVideo = (video: VideoItem) => {
        if (
            !confirm(
                `Hapus video "${video.title}"? Tindakan ini tidak dapat dibatalkan.`,
            )
        ) {
            return;
        }

        router.delete(`/admin/videos/${video.id}`);
    };

    return (
        <AdminLayout>
            <Head title="Video" />

            <div className="space-y-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                                <Film className="h-5 w-5" />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold text-slate-950">
                                    Video
                                </h1>
                                <p className="text-sm text-slate-500">
                                    Kelola video YouTube sekolah.
                                </p>
                            </div>
                        </div>
                    </div>

                    <Link
                        href="/admin/videos/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Video
                    </Link>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <form
                        onSubmit={submitSearch}
                        className="flex flex-col gap-3 lg:flex-row"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Cari judul video..."
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm outline-none transition focus:border-slate-400 focus:bg-white"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);

                                router.get(
                                    '/admin/videos',
                                    {
                                        search: search || undefined,
                                        status:
                                            event.target.value || undefined,
                                    },
                                    {
                                        preserveState: true,
                                        replace: true,
                                    },
                                );
                            }}
                            className="h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-slate-400"
                        >
                            <option value="">Semua status</option>
                            <option value="published">Published</option>
                            <option value="draft">Draft</option>
                        </select>

                        <button
                            type="submit"
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
                        >
                            <Search className="h-4 w-4" />
                            Cari
                        </button>
                    </form>
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {videos.data.length === 0 ? (
                        <div className="px-6 py-16 text-center">
                            <Film className="mx-auto h-10 w-10 text-slate-300" />

                            <h3 className="mt-4 font-semibold text-slate-900">
                                Belum ada video
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Tambahkan video YouTube pertama sekolah.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-sm">
                                    <thead className="border-b border-slate-200 bg-slate-50">
                                        <tr>
                                            <th className="w-28 px-5 py-3 text-left font-semibold text-slate-600">
                                                Preview
                                            </th>

                                            <th className="px-5 py-3 text-left font-semibold text-slate-600">
                                                Video
                                            </th>

                                            <th className="px-5 py-3 text-left font-semibold text-slate-600">
                                                Status
                                            </th>

                                            <th className="px-5 py-3 text-left font-semibold text-slate-600">
                                                Tanggal
                                            </th>

                                            <th className="w-32 px-5 py-3 text-right font-semibold text-slate-600">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {videos.data.map((video) => (
                                            <tr
                                                key={video.id}
                                                className="transition hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4">
                                                    {video.youtube_thumbnail ? (
                                                        <img
                                                            src={
                                                                video.youtube_thumbnail
                                                            }
                                                            alt={video.title}
                                                            className="h-16 w-24 rounded-lg object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-16 w-24 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                                                            <Film className="h-5 w-5" />
                                                        </div>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="font-semibold text-slate-900">
                                                        {video.title}
                                                    </div>

                                                    <div className="mt-1 max-w-xl truncate text-xs text-slate-400">
                                                        {video.youtube_url}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    {video.is_published ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                                            Published
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                                                            <XCircle className="h-3.5 w-3.5" />
                                                            Draft
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-slate-500">
                                                    {video.published_at ?? '-'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-1">
                                                        {video.embed_url && (
                                                            <a
                                                                href={
                                                                    video.youtube_url
                                                                }
                                                                target="_blank"
                                                                rel="noreferrer"
                                                                title="Buka YouTube"
                                                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </a>
                                                        )}

                                                        <Link
                                                            href={`/admin/videos/${video.id}/edit`}
                                                            title="Edit"
                                                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                                        >
                                                            <Edit3 className="h-4 w-4" />
                                                        </Link>

                                                        <button
                                                            type="button"
                                                            title="Hapus"
                                                            onClick={() =>
                                                                deleteVideo(
                                                                    video,
                                                                )
                                                            }
                                                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {videos.last_page > 1 && (
                                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-5 py-4">
                                    <p className="text-xs text-slate-500">
                                        Halaman {videos.current_page} dari{' '}
                                        {videos.last_page} · {videos.total}{' '}
                                        video
                                    </p>

                                    <div className="flex gap-1">
                                        {videos.links.map((link, index) => (
                                            <button
                                                key={`${link.label}-${index}`}
                                                type="button"
                                                disabled={!link.url}
                                                onClick={() =>
                                                    link.url &&
                                                    router.visit(link.url, {
                                                        preserveState: true,
                                                    })
                                                }
                                                className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                                                    link.active
                                                        ? 'bg-slate-900 text-white'
                                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                } disabled:cursor-not-allowed disabled:opacity-40`}
                                                dangerouslySetInnerHTML={{
                                                    __html: link.label,
                                                }}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}