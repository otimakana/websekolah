import { Link, usePage } from '@inertiajs/react'
import {
    Bell,
    Menu,
    Search,
    User,
    LogOut,
    Settings,
} from 'lucide-react'
import { useState } from 'react'

type TopbarProps = {
    onMenuClick: () => void
}

type PageProps = {
    auth?: {
        user?: {
            name: string
            email: string
        }
    }
}

export default function Topbar({
    onMenuClick,
}: TopbarProps) {
    const { auth } = usePage<PageProps>().props

    const [openUserMenu, setOpenUserMenu] =
        useState(false)

    const user = auth?.user

    return (
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
            {/* Left */}
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onMenuClick}
                    className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                >
                    <Menu size={21} />
                </button>

                <div className="hidden md:flex md:w-80">
                    <div className="relative w-full">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="search"
                            placeholder="Cari sesuatu..."
                            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 pl-10 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:text-slate-900 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>
                </div>
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"
                >
                    <Bell size={19} />

                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
                </button>

                <div className="mx-1 h-8 w-px bg-slate-200" />

                <div className="relative">
                    <button
                        type="button"
                        onClick={() =>
                            setOpenUserMenu(
                                !openUserMenu,
                            )
                        }
                        className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-slate-50"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
                            {user?.name
                                ?.charAt(0)
                                .toUpperCase() ?? 'A'}
                        </div>

                        <div className="hidden text-left sm:block">
                            <div className="text-sm font-semibold text-slate-800">
                                {user?.name ??
                                    'Administrator'}
                            </div>

                            <div className="text-xs text-slate-500">
                                Administrator
                            </div>
                        </div>
                    </button>

                    {openUserMenu && (
                        <div className="absolute right-0 top-14 z-50 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                            <div className="border-b border-slate-100 px-4 py-3">
                                <p className="text-sm font-semibold text-slate-800">
                                    {user?.name}
                                </p>

                                <p className="mt-0.5 truncate text-xs text-slate-500">
                                    {user?.email}
                                </p>
                            </div>

                            <div className="p-2">
                                <Link
                                    href="/admin/profile"
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                                >
                                    <User size={16} />

                                    Profil
                                </Link>

                                <Link
                                    href="/admin/settings"
                                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                                >
                                    <Settings size={16} />

                                    Pengaturan
                                </Link>
                            </div>

                            <div className="border-t border-slate-100 p-2">
                                <Link
                                    href="/logout"
                                    method="post"
                                    as="button"
                                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                                >
                                    <LogOut size={16} />

                                    Keluar
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}