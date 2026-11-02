import { Head, Link, router } from '@inertiajs/react'
import {
    Plus,
    Search,
    Pencil,
    Blocks,
    Trash2,
    FileText,
} from 'lucide-react'
import { useState } from 'react'
import AdminLayout from '@/layouts/admin/AdminLayout'

type PageItem = {
    id: number
    title: string
    slug: string
    status: string
    template: string
    published_at: string | null
    creator?: {
        id: number
        name: string
    }
}

type Props = {
    pages: {
        data: PageItem[]
        current_page: number
        last_page: number
        total: number
    }
    filters: {
        search?: string
    }
}

const statusLabels: Record<string, string> = {
    draft: 'Draft',
    review: 'Review',
    published: 'Published',
    archived: 'Archived',
}

export default function Index({
    pages,
    filters,
}: Props) {
    const [search, setSearch] = useState(
        filters.search ?? '',
    )

    const submitSearch = (
        event: React.FormEvent,
    ) => {
        event.preventDefault()

        router.get(
            '/admin/pages',
            {
                search: search || undefined,
            },
            {
                preserveState: true,
                replace: true,
            },
        )
    }

    const deletePage = (page: PageItem) => {
        if (
            !confirm(
                `Pindahkan halaman "${page.title}" ke sampah?`,
            )
        ) {
            return
        }

        router.delete(
            `/admin/pages/${page.id}`,
        )
    }

    return (
        <AdminLayout>
            <Head title="Halaman" />

            <div className="space-y-6">

                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Halaman
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Kelola halaman website sekolah.
                        </p>
                    </div>

                    <Link
                        href="/admin/pages/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                        <Plus size={17} />
                        Tambah Halaman
                    </Link>
                </div>

                {/* Search */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <form
                        onSubmit={submitSearch}
                        className="flex flex-col gap-3 sm:flex-row"
                    >
                        <div className="relative flex-1">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(
                                        event.target.value,
                                    )
                                }
                                placeholder="Cari halaman..."
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <button
                            type="submit"
                            className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
                        >
                            Cari
                        </button>
                    </form>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px] text-left text-sm">

                            <thead className="border-b border-slate-200 bg-slate-50">
                                <tr>
                                    <th className="px-5 py-4 font-semibold text-slate-600">
                                        Halaman
                                    </th>

                                    <th className="px-5 py-4 font-semibold text-slate-600">
                                        Template
                                    </th>

                                    <th className="px-5 py-4 font-semibold text-slate-600">
                                        Status
                                    </th>

                                    <th className="px-5 py-4 font-semibold text-slate-600">
                                        Dibuat oleh
                                    </th>

                                    <th className="px-5 py-4 text-right font-semibold text-slate-600">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {pages.data.map((page) => (
                                    <tr
                                        key={page.id}
                                        className="transition hover:bg-slate-50"
                                    >

                                        {/* Page */}
                                        <td className="px-5 py-4">
                                            <Link
                                                href={`/admin/pages/${page.id}/edit`}
                                                className="flex items-center gap-3"
                                            >
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                                    <FileText
                                                        size={18}
                                                    />
                                                </div>

                                                <div>
                                                    <div className="font-semibold text-slate-800 transition hover:text-blue-600">
                                                        {page.title}
                                                    </div>

                                                    <div className="mt-0.5 text-xs text-slate-400">
                                                        /{page.slug}
                                                    </div>
                                                </div>
                                            </Link>
                                        </td>

                                        {/* Template */}
                                        <td className="px-5 py-4 text-slate-500">
                                            {page.template}
                                        </td>

                                        {/* Status */}
                                        <td className="px-5 py-4">
                                            <StatusBadge
                                                status={page.status}
                                            />
                                        </td>

                                        {/* Creator */}
                                        <td className="px-5 py-4 text-slate-500">
                                            {page.creator?.name ?? '-'}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-2">

                                                {/* Edit */}
                                                <Link
                                                    href={`/admin/pages/${page.id}/edit`}
                                                    title="Edit halaman"
                                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
                                                >
                                                    <Pencil
                                                        size={14}
                                                    />
                                                    Edit
                                                </Link>

                                                {/* Builder */}
                                                <Link
                                                    href={`/admin/pages/${page.id}/builder`}
                                                    title="Buka Page Builder"
                                                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 text-xs font-medium text-blue-600 transition hover:border-blue-200 hover:bg-blue-100 hover:text-blue-700"
                                                >
                                                    <Blocks
                                                        size={14}
                                                    />
                                                    Builder
                                                </Link>

                                                {/* Delete */}
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        deletePage(
                                                            page,
                                                        )
                                                    }
                                                    title="Hapus halaman"
                                                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-100 text-red-500 transition hover:bg-red-50 hover:text-red-600"
                                                >
                                                    <Trash2
                                                        size={15}
                                                    />
                                                </button>

                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {/* Empty State */}
                                {pages.data.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-5 py-16 text-center"
                                        >
                                            <div className="mx-auto max-w-sm">

                                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                                                    <FileText
                                                        size={22}
                                                    />
                                                </div>

                                                <h3 className="mt-4 font-semibold text-slate-800">
                                                    Belum ada halaman
                                                </h3>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    Buat halaman pertama
                                                    website sekolah.
                                                </p>

                                            </div>
                                        </td>
                                    </tr>
                                )}

                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </AdminLayout>
    )
}

function StatusBadge({
    status,
}: {
    status: string
}) {
    const styles: Record<string, string> = {
        draft:
            'bg-slate-100 text-slate-600',

        review:
            'bg-amber-50 text-amber-700',

        published:
            'bg-emerald-50 text-emerald-700',

        archived:
            'bg-red-50 text-red-600',
    }

    return (
        <span
            className={[
                'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
                styles[status] ??
                    'bg-slate-100 text-slate-600',
            ].join(' ')}
        >
            {statusLabels[status] ?? status}
        </span>
    )
}