import { Head } from '@inertiajs/react'
import {
    FileText,
    Newspaper,
    CalendarDays,
    FolderOpen,
    ArrowUpRight,
} from 'lucide-react'
import AdminLayout from '@/layouts/admin/AdminLayout'

export default function Dashboard() {
    return (
        <AdminLayout>
            <Head title="Dashboard" />

            {/* Header */}
            <div className="mb-8">
                <div>
                    <p className="text-sm font-medium text-blue-600">
                        SCHOOL CMS
                    </p>

                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Dashboard
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Kelola konten dan informasi website
                        sekolah dari satu tempat.
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Halaman"
                    value="0"
                    description="Halaman website"
                    icon={FileText}
                />

                <StatCard
                    title="Berita"
                    value="0"
                    description="Artikel berita"
                    icon={Newspaper}
                />

                <StatCard
                    title="Agenda"
                    value="0"
                    description="Agenda sekolah"
                    icon={CalendarDays}
                />

                <StatCard
                    title="Media"
                    value="0"
                    description="File media"
                    icon={FolderOpen}
                />
            </div>

            {/* Content */}
            <div className="mt-6 grid gap-6 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Aktivitas Terbaru
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Aktivitas terakhir pada CMS.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                        >
                            Lihat semua
                            <ArrowUpRight size={15} />
                        </button>
                    </div>

                    <div className="mt-8 flex min-h-40 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
                        <p className="text-sm text-slate-400">
                            Belum ada aktivitas.
                        </p>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="font-semibold text-slate-900">
                        Status Website
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Informasi singkat website.
                    </p>

                    <div className="mt-6 space-y-4">
                        <StatusItem
                            label="Website"
                            value="Aktif"
                        />

                        <StatusItem
                            label="CMS"
                            value="Development"
                        />

                        <StatusItem
                            label="Database"
                            value="Connected"
                        />
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}

function StatCard({
    title,
    value,
    description,
    icon: Icon,
}: {
    title: string
    value: string
    description: string
    icon: React.ElementType
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {title}
                    </p>

                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {value}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        {description}
                    </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Icon size={19} />
                </div>
            </div>
        </div>
    )
}

function StatusItem({
    label,
    value,
}: {
    label: string
    value: string
}) {
    return (
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
            <span className="text-sm text-slate-500">
                {label}
            </span>

            <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {value}
            </span>
        </div>
    )
}