import { Link, router, usePage } from '@inertiajs/react';
import { type ReactNode } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';

interface AdminNavSubItem {
    href: string;
    label: string;
    matches: (url: string) => boolean;
}

interface AdminNavItem {
    href: string;
    label: string;
    icon: ReactNode;
    matches: (url: string) => boolean;
    children?: AdminNavSubItem[];
}

function Icon({ path }: { path: string }) {
    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-[18px]"
        >
            <path d={path} />
        </svg>
    );
}

const navItems: AdminNavItem[] = [
    {
        href: '/admin',
        label: 'Dashboard',
        icon: <Icon path="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />,
        matches: (url) => url === '/admin' || url === '/admin/',
    },
    {
        href: '/admin/beranda',
        label: 'Beranda',
        icon: <Icon path="M3 11.5 12 4l9 7.5M5.5 10v9h13v-9" />,
        matches: (url) => url.startsWith('/admin/beranda'),
    },
    {
        href: '/admin/tampilan',
        label: 'Tampilan',
        icon: <Icon path="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
        matches: (url) => url.startsWith('/admin/tampilan'),
    },
    {
        href: '/admin/proyek',
        label: 'Proyek',
        icon: (
            <Icon path="M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z" />
        ),
        matches: (url) => url.startsWith('/admin/proyek'),
    },
    {
        href: '/admin/blog',
        label: 'Blog',
        icon: <Icon path="M4 20h4l10-10-4-4L4 16zM13.5 5.5l4 4" />,
        matches: (url) => url.startsWith('/admin/blog'),
    },
    {
        href: '/admin/sosial',
        label: 'Sosial',
        icon: (
            <Icon path="M10 13a5 5 0 0 0 7.07 0l1.41-1.41a5 5 0 0 0-7.07-7.07L10 5.93M14 11a5 5 0 0 0-7.07 0L5.5 12.4a5 5 0 0 0 7.07 7.07L14 18.07" />
        ),
        matches: (url) => url.startsWith('/admin/sosial'),
    },
    {
        href: '/admin/pesan',
        label: 'Pesan',
        icon: <Icon path="M4 5h16v12H7l-3 3z" />,
        matches: (url) => url.startsWith('/admin/pesan'),
    },
    {
        href: '/admin/email',
        label: 'Email',
        icon: <Icon path="M3 6h18v12H3zM3 6l9 7 9-7" />,
        matches: (url) => url.startsWith('/admin/email'),
        children: [
            {
                href: '/admin/email/tulis',
                label: 'Tulis baru',
                matches: (url) => url.startsWith('/admin/email/tulis'),
            },
            {
                href: '/admin/email/kotak-masuk',
                label: 'Kotak masuk',
                matches: (url) =>
                    url === '/admin/email' ||
                    url === '/admin/email/' ||
                    url.startsWith('/admin/email/kotak-masuk') ||
                    /^\/admin\/email\/\d+$/.test(url),
            },
            {
                href: '/admin/email/junk',
                label: 'Spam/Junk',
                matches: (url) => url.startsWith('/admin/email/junk'),
            },
            {
                href: '/admin/email/terkirim',
                label: 'Terkirim',
                matches: (url) => url.startsWith('/admin/email/terkirim'),
            },
            {
                href: '/admin/email/draf',
                label: 'Draf',
                matches: (url) => url.startsWith('/admin/email/draf'),
            },
            {
                href: '/admin/email/sampah',
                label: 'Sampah',
                matches: (url) => url.startsWith('/admin/email/sampah'),
            },
        ],
    },
];

interface AdminLayoutProps {
    title: string;
    description?: string;
    actions?: ReactNode;
    children: ReactNode;
}

export function AdminLayout({ title, description, actions, children }: AdminLayoutProps) {
    const { url, flash } = usePage();
    const currentPath = url.split('?')[0] ?? '/admin';
    const status = typeof flash.status === 'string' ? flash.status : null;

    function logout() {
        router.post('/admin/logout');
    }

    return (
        <div className="min-h-screen bg-stone-100/70 text-stone-900 dark:bg-zinc-950 dark:text-zinc-100">
            <div className="lg:flex">
                <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-stone-200/80 bg-white/95 backdrop-blur lg:flex dark:border-zinc-800/80 dark:bg-zinc-900/95">
                    <div className="px-5 py-6">
                        <Link href="/admin" className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-2xl bg-stone-900 font-serif text-base tracking-tight text-white italic dark:bg-teal-400 dark:text-zinc-950">
                                AD
                            </span>
                            <span className="leading-tight">
                                <span className="block text-sm font-semibold tracking-tight">Athaa Studio</span>
                                <span className="block text-xs text-stone-500 dark:text-zinc-400">Panel admin</span>
                            </span>
                        </Link>
                    </div>

                    <nav aria-label="Navigasi panel admin" className="flex-1 space-y-1 px-3">
                        {navItems.map((item) => {
                            const active = item.matches(currentPath);

                            return (
                                <div key={item.href} className="space-y-1">
                                    <Link
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                                            active
                                                ? 'bg-stone-900 text-white shadow-sm dark:bg-teal-400 dark:text-zinc-950'
                                                : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                                        }`}
                                    >
                                        {item.icon}
                                        {item.label}
                                    </Link>

                                    {active && item.children && (
                                        <div className="ml-4 space-y-0.5 border-l border-stone-200 pl-3 dark:border-zinc-800">
                                            {item.children.map((child) => {
                                                const childActive = child.matches(currentPath);

                                                return (
                                                    <Link
                                                        key={child.href}
                                                        href={child.href}
                                                        aria-current={childActive ? 'page' : undefined}
                                                        className={`block rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                                                            childActive
                                                                ? 'bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300'
                                                                : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100'
                                                        }`}
                                                    >
                                                        {child.label}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </nav>

                    <div className="space-y-3 border-t border-stone-200/80 px-4 py-4 dark:border-zinc-800/80">
                        <Link
                            href="/"
                            className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                        >
                            <span>Lihat situs</span>
                            <span aria-hidden="true">&#8599;</span>
                        </Link>

                        <div className="flex items-center gap-2">
                            <ThemeToggle />
                            <button
                                type="button"
                                onClick={logout}
                                className="inline-flex flex-1 items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-700 transition hover:border-red-500/40 hover:text-red-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-red-400/40 dark:hover:text-red-400"
                            >
                                Keluar
                            </button>
                        </div>
                    </div>
                </aside>

                <div className="flex min-h-screen flex-1 flex-col lg:pl-64">
                    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-stone-100/80 backdrop-blur lg:hidden dark:border-zinc-800/80 dark:bg-zinc-950/80">
                        <div className="flex items-center justify-between gap-3 px-4 py-3">
                            <Link href="/admin" className="flex items-center gap-2.5">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-stone-900 font-serif text-sm text-white italic dark:bg-teal-400 dark:text-zinc-950">
                                    AD
                                </span>
                                <span className="text-sm font-semibold tracking-tight">Athaa Studio</span>
                            </Link>

                            <div className="flex items-center gap-2">
                                <ThemeToggle />
                                <button
                                    type="button"
                                    onClick={logout}
                                    className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:border-red-500/40 hover:text-red-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-red-400/40 dark:hover:text-red-400"
                                >
                                    Keluar
                                </button>
                            </div>
                        </div>

                        <nav aria-label="Navigasi panel admin seluler" className="flex gap-1 overflow-x-auto px-3 pb-3">
                            {navItems.map((item) => {
                                const active = item.matches(currentPath);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        aria-current={active ? 'page' : undefined}
                                        className={`flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                                            active
                                                ? 'bg-stone-900 text-white dark:bg-teal-400 dark:text-zinc-950'
                                                : 'bg-white text-stone-600 dark:bg-zinc-900 dark:text-zinc-400'
                                        }`}
                                    >
                                        {item.icon}
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        {currentPath.startsWith('/admin/email') && (
                            <nav
                                aria-label="Folder email seluler"
                                className="flex gap-1 overflow-x-auto border-t border-stone-200/70 px-3 py-2 dark:border-zinc-800/70"
                            >
                                {navItems
                                    .find((item) => item.href === '/admin/email')
                                    ?.children?.map((child) => {
                                        const childActive = child.matches(currentPath);

                                        return (
                                            <Link
                                                key={child.href}
                                                href={child.href}
                                                aria-current={childActive ? 'page' : undefined}
                                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium transition ${
                                                    childActive
                                                        ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-zinc-950'
                                                        : 'bg-white text-stone-600 dark:bg-zinc-900 dark:text-zinc-400'
                                                }`}
                                            >
                                                {child.label}
                                            </Link>
                                        );
                                    })}
                            </nav>
                        )}
                    </header>

                    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 lg:px-8 lg:py-10">
                        <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
                            <div className="space-y-1">
                                <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                                    Panel Admin
                                </p>
                                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
                                {description && (
                                    <p className="max-w-2xl text-sm text-stone-600 dark:text-zinc-400">{description}</p>
                                )}
                            </div>
                            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
                        </div>

                        {status && (
                            <div
                                role="status"
                                className="mb-6 flex items-center gap-2 rounded-xl border border-teal-700/30 bg-teal-700/10 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-400/30 dark:bg-teal-400/15 dark:text-teal-200"
                            >
                                <span aria-hidden="true">&#10003;</span>
                                {status}
                            </div>
                        )}

                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
