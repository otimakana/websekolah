import { Link, usePage } from '@inertiajs/react'
import { ChevronRight, Home } from 'lucide-react'

export default function Breadcrumbs() {
    const { url } = usePage()

    const parts = url
        .split('?')[0]
        .split('/')
        .filter(Boolean)

    if (parts.length <= 1) {
        return null
    }

    const labels: Record<string, string> = {
        admin: 'Admin',
        pages: 'Halaman',
        posts: 'Berita',
        events: 'Agenda',
        announcements: 'Pengumuman',
        programs: 'Program',
        teachers: 'Guru & Tendik',
        achievements: 'Prestasi',
        galleries: 'Galeri',
        videos: 'Video',
        media: 'Media',
        menus: 'Menu Website',
        'social-links': 'Social Media',
        users: 'Pengguna',
        settings: 'Pengaturan',
        'activity-logs': 'Activity Log',
    }

    return (
        <div className="flex items-center gap-2 text-sm">
            <Link
                href="/admin"
                className="text-slate-400 hover:text-slate-600"
            >
                <Home size={15} />
            </Link>

            {parts.slice(1).map((part, index) => {
                const path =
                    '/' +
                    parts
                        .slice(0, index + 2)
                        .join('/')

                const last =
                    index === parts.length - 2

                return (
                    <div
                        key={`${part}-${index}`}
                        className="flex items-center gap-2"
                    >
                        <ChevronRight
                            size={14}
                            className="text-slate-300"
                        />

                        {last ? (
                            <span className="font-medium text-slate-700">
                                {labels[part] ??
                                    part}
                            </span>
                        ) : (
                            <Link
                                href={path}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                {labels[part] ??
                                    part}
                            </Link>
                        )}
                    </div>
                )
            })}
        </div>
    )
}