import { Link, usePage } from '@inertiajs/react'
import {
    Activity,
    CalendarDays,
    ChevronDown,
    FileText,
    Globe,
    GraduationCap,
    Images,
    LayoutDashboard,
    Newspaper,
    Settings,
    Users,
    Video,
    X,
} from 'lucide-react'
import { useState } from 'react'

type SidebarProps = {
    mobile?: boolean
    onClose?: () => void
}

type MenuChild = {
    title: string
    href: string
}

type MenuItem = {
    title: string
    href?: string
    icon: React.ElementType
    children?: MenuChild[]
}

const menuItems: MenuItem[] = [
    {
        title: 'Dashboard',
        href: '/admin',
        icon: LayoutDashboard,
    },

    {
        title: 'Konten',
        icon: FileText,
        children: [
            {
                title: 'Halaman',
                href: '/admin/pages',
            },
            {
                title: 'Berita',
                href: '/admin/news',
            },
        ],
    },

    {
        title: 'Media',
        icon: Images,
        children: [
            {
                title: 'Media Library',
                href: '/admin/media',
            },
            {
                title: 'Video',
                href: '/admin/videos',
            },
            {
                title: 'Galeri',
                href: '/admin/galleries',
            },
        ],
    },

    {
        title: 'Sekolah',
        icon: GraduationCap,
        children: [
            {
                title: 'Program',
                href: '/admin/programs',
            },
            {
                title: 'Guru & Tendik',
                href: '/admin/teachers',
            },
            {
                title: 'Prestasi',
                href: '/admin/achievements',
            },
        ],
    },

    {
        title: 'Website',
        icon: Globe,
        children: [
            {
                title: 'Menu Website',
                href: '/admin/menus',
            },
            {
                title: 'Social Media',
                href: '/admin/social-links',
            },
        ],
    },

    {
        title: 'Pengguna',
        href: '/admin/users',
        icon: Users,
    },

    {
        title: 'Pengaturan',
        href: '/admin/settings',
        icon: Settings,
    },

    {
        title: 'Activity Log',
        href: '/admin/activity-logs',
        icon: Activity,
    },
]

export default function Sidebar({
    mobile = false,
    onClose,
}: SidebarProps) {
    const { url } = usePage()

    const getPath = () => {
        return url.split('?')[0]
    }

    const currentPath = getPath()

    const findActiveParentMenus = () => {
        return menuItems
            .filter((item) =>
                item.children?.some((child) =>
                    isActive(child.href),
                ),
            )
            .map((item) => item.title)
    }

    const [openMenus, setOpenMenus] = useState<string[]>(() => [
        'Konten',
        'Media',
        ...findActiveParentMenus(),
    ])

    function isActive(href?: string) {
        if (!href) {
            return false
        }

        if (href === '/admin') {
            return currentPath === '/admin'
        }

        return (
            currentPath === href ||
            currentPath.startsWith(`${href}/`)
        )
    }

    const toggleMenu = (title: string) => {
        setOpenMenus((current) =>
            current.includes(title)
                ? current.filter((item) => item !== title)
                : [...current, title],
        )
    }

    return (
        <aside
            className={[
                'flex h-full w-72 flex-col bg-white',
                mobile ? '' : 'border-r border-slate-200',
            ].join(' ')}
        >
            {/* Logo */}
            <div className="flex h-20 items-center justify-between border-b border-slate-200 px-5">
                <Link
                    href="/admin"
                    className="flex items-center gap-3"
                    onClick={onClose}
                >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
                        <GraduationCap size={22} />
                    </div>

                    <div>
                        <div className="text-sm font-bold tracking-tight text-slate-900">
                            SCHOOL CMS
                        </div>

                        <div className="text-xs text-slate-500">
                            Administration
                        </div>
                    </div>
                </Link>

                {mobile && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                        <X size={20} />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-3 py-5">
                <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Main Menu
                </p>

                <nav className="space-y-1">
                    {menuItems.map((item) => {
                        const Icon = item.icon

                        /*
                         * Menu tanpa submenu
                         */
                        if (!item.children) {
                            const active = isActive(item.href)

                            return (
                                <Link
                                    key={item.title}
                                    href={item.href!}
                                    onClick={onClose}
                                    className={[
                                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                                        active
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                    ].join(' ')}
                                >
                                    <Icon size={18} />

                                    <span>{item.title}</span>
                                </Link>
                            )
                        }

                        const open = openMenus.includes(item.title)

                        const hasActiveChild =
                            item.children.some((child) =>
                                isActive(child.href),
                            )

                        return (
                            <div key={item.title}>
                                <button
                                    type="button"
                                    onClick={() =>
                                        toggleMenu(item.title)
                                    }
                                    className={[
                                        'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition',
                                        hasActiveChild
                                            ? 'bg-blue-50 text-blue-700'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                                    ].join(' ')}
                                >
                                    <span className="flex items-center gap-3">
                                        <Icon size={18} />

                                        <span>
                                            {item.title}
                                        </span>
                                    </span>

                                    <ChevronDown
                                        size={16}
                                        className={[
                                            'transition-transform duration-200',
                                            open
                                                ? 'rotate-180'
                                                : '',
                                        ].join(' ')}
                                    />
                                </button>

                                {open && (
                                    <div className="ml-5 mt-1 space-y-1 border-l border-slate-200 pl-3">
                                        {item.children.map(
                                            (child) => {
                                                const active =
                                                    isActive(
                                                        child.href,
                                                    )

                                                return (
                                                    <Link
                                                        key={
                                                            child.href
                                                        }
                                                        href={
                                                            child.href
                                                        }
                                                        onClick={
                                                            onClose
                                                        }
                                                        className={[
                                                            'block rounded-lg px-3 py-2 text-sm transition',
                                                            active
                                                                ? 'bg-blue-50 font-medium text-blue-700'
                                                                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900',
                                                        ].join(
                                                            ' ',
                                                        )}
                                                    >
                                                        {
                                                            child.title
                                                        }
                                                    </Link>
                                                )
                                            },
                                        )}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </nav>
            </div>

            {/* Footer */}
            <div className="border-t border-slate-200 p-4">
                <Link
                    href="/"
                    target="_blank"
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                >
                    <Globe size={18} />

                    <span>Lihat Website</span>
                </Link>
            </div>
        </aside>
    )
}