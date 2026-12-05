import { Link, usePage } from '@inertiajs/react';
import { type ReactNode, useState } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';

interface NavItem {
    href: string;
    label: string;
    matches: (url: string) => boolean;
}

const navItems: NavItem[] = [
    { href: '/', label: 'Beranda', matches: (url) => url === '/' },
    { href: '/tentang', label: 'Tentang', matches: (url) => url.startsWith('/tentang') },
    { href: '/magang', label: 'Magang', matches: (url) => url.startsWith('/magang') },
    { href: '/proyek', label: 'Proyek', matches: (url) => url.startsWith('/proyek') },
    { href: '/blog', label: 'Blog', matches: (url) => url.startsWith('/blog') },
    { href: '/kontak', label: 'Kontak', matches: (url) => url.startsWith('/kontak') },
];

export function PortfolioLayout({ children }: { children: ReactNode }) {
    const { url } = usePage();
    const currentPath = url.split('?')[0] ?? '/';
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <div className="flex min-h-screen flex-col">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white dark:focus:bg-teal-400 dark:focus:text-zinc-950"
            >
                Langsung ke konten utama
            </a>

            <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-stone-50/90 backdrop-blur dark:border-zinc-800/80 dark:bg-zinc-950/90">
                <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
                    <Link
                        href="/"
                        prefetch
                        aria-label="Athaa Debian — Beranda"
                        className="group inline-flex items-center gap-2.5"
                    >
                        <span
                            aria-hidden="true"
                            className="relative flex size-9 shrink-0 items-center justify-center rounded-xl bg-stone-900 font-serif text-sm tracking-tight text-white italic shadow-sm transition group-hover:bg-teal-700 dark:bg-teal-400 dark:text-zinc-950 dark:group-hover:bg-teal-300"
                        >
                            AD
                            <span className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full border-2 border-stone-50 bg-teal-500 dark:border-zinc-950 dark:bg-teal-300" />
                        </span>
                        <span className="flex flex-col leading-none">
                            <span className="text-base font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                Athaa{' '}
                                <span className="font-serif font-normal text-teal-700 italic dark:text-teal-400">
                                    Debian
                                </span>
                            </span>
                            <span className="mt-1 text-[10px] font-medium tracking-[0.18em] text-stone-500 uppercase dark:text-zinc-500">
                                Portofolio
                            </span>
                        </span>
                    </Link>

                    <div className="flex items-center gap-2 sm:gap-5">
                        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 sm:flex">
                            {navItems.map((item) => {
                                const active = item.matches(currentPath);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        prefetch
                                        aria-current={active ? 'page' : undefined}
                                        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                                            active
                                                ? 'bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300'
                                                : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>

                        <ThemeToggle />

                        <button
                            type="button"
                            onClick={() => setMenuOpen((open) => !open)}
                            aria-expanded={menuOpen}
                            aria-controls="mobile-navigation"
                            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
                            className="inline-flex size-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 sm:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                        >
                            {menuOpen ? (
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    className="size-4"
                                >
                                    <path d="M18 6 6 18M6 6l12 12" />
                                </svg>
                            ) : (
                                <svg
                                    aria-hidden="true"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    className="size-4"
                                >
                                    <path d="M4 7h16M4 12h16M4 17h16" />
                                </svg>
                            )}
                        </button>
                    </div>
                </div>

                {menuOpen && (
                    <nav
                        id="mobile-navigation"
                        aria-label="Navigasi seluler"
                        className="border-t border-stone-200/80 bg-stone-50 px-4 py-3 sm:hidden dark:border-zinc-800/80 dark:bg-zinc-950"
                    >
                        <ul className="flex flex-col gap-1">
                            {navItems.map((item) => {
                                const active = item.matches(currentPath);

                                return (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            onClick={() => setMenuOpen(false)}
                                            aria-current={active ? 'page' : undefined}
                                            className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                                                active
                                                    ? 'bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300'
                                                    : 'text-stone-700 hover:bg-stone-200/60 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
                                            }`}
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                )}
            </header>

            <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
                {children}
            </main>

            <footer className="border-t border-stone-200/80 dark:border-zinc-800/80">
                <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8 text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 dark:text-zinc-400">
                    <p className="flex items-center gap-2">
                        <span
                            aria-hidden="true"
                            className="flex size-6 items-center justify-center rounded-lg bg-stone-900 font-serif text-[10px] text-white italic dark:bg-teal-400 dark:text-zinc-950"
                        >
                            AD
                        </span>
                        <span>
                            &copy; {new Date().getFullYear()} <span className="font-semibold">Athaa</span>{' '}
                            <span className="font-serif italic">Debian</span> &middot; Portofolio
                        </span>
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
                        <Link href="/tentang" className="hover:text-teal-700 dark:hover:text-teal-400">
                            Tentang
                        </Link>
                        <Link href="/magang" className="hover:text-teal-700 dark:hover:text-teal-400">
                            Magang
                        </Link>
                        <Link href="/proyek" className="hover:text-teal-700 dark:hover:text-teal-400">
                            Proyek
                        </Link>
                        <Link href="/blog" className="hover:text-teal-700 dark:hover:text-teal-400">
                            Blog
                        </Link>
                        <Link href="/kontak" className="hover:text-teal-700 dark:hover:text-teal-400">
                            Kontak
                        </Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
