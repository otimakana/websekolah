import { PropsWithChildren, useState } from 'react'
import Sidebar from '@/components/admin/Sidebar'
import Topbar from '@/components/admin/Topbar'
import Breadcrumbs from '@/components/admin/Breadcrumbs'

export default function AdminLayout({
    children,
}: PropsWithChildren) {
    const [mobileSidebar, setMobileSidebar] =
        useState(false)

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Desktop Sidebar */}
            <div className="fixed inset-y-0 left-0 z-40 hidden w-72 lg:block">
                <Sidebar />
            </div>

            {/* Mobile Sidebar */}
            {mobileSidebar && (
                <>
                    <div
                        className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
                        onClick={() =>
                            setMobileSidebar(false)
                        }
                    />

                    <div className="fixed inset-y-0 left-0 z-50 w-72 lg:hidden">
                        <Sidebar
                            mobile
                            onClose={() =>
                                setMobileSidebar(false)
                            }
                        />
                    </div>
                </>
            )}

            {/* Main */}
            <div className="lg:pl-72">
                <Topbar
                    onMenuClick={() =>
                        setMobileSidebar(true)
                    }
                />

                <main className="min-h-[calc(100vh-5rem)] p-4 sm:p-6">
                    <div className="mb-5">
                        <Breadcrumbs />
                    </div>

                    {children}
                </main>
            </div>
        </div>
    )
}