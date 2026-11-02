import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) =>
        title
            ? `${title} - ${appName}`
            : appName,

    layout: (name) => {
        switch (true) {
            /*
             * Public welcome page
             * tidak menggunakan AppLayout.
             */
            case name === 'welcome':
                return null;

            /*
             * Admin CMS
             *
             * Admin pages sudah menggunakan
             * AdminLayout masing-masing.
             */
            case name.startsWith('admin/'):
                return null;

            /*
             * Authentication
             */
            case name.startsWith('auth/'):
                return AuthLayout;

            /*
             * Settings bawaan Laravel starter kit
             */
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];

            /*
             * Halaman aplikasi biasa
             */
            default:
                return AppLayout;
        }
    },

    strictMode: true,

    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}

                <Toaster />
            </TooltipProvider>
        );
    },

    progress: {
        color: '#4B5563',
    },
});

// Initialize light/dark mode
initializeTheme();