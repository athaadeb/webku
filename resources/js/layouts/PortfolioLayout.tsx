import { Link, usePage } from '@inertiajs/react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';
import { AccountMenu } from '@/components/nav/AccountMenu';
import { MegaMenu } from '@/components/nav/MegaMenu';
import { MobileDrawer } from '@/components/nav/MobileDrawer';
import { ChevronDownIcon, SearchIcon } from '@/components/nav/NavIcons';
import { SearchModal } from '@/components/nav/SearchModal';
import {
    type AuthUser,
    type MegaMenuKey,
    type NavCategory,
    type NavData,
    type NavPostCard,
    type NavProjectCard,
    type NavTopic,
} from '@/components/nav/types';

const FALLBACK_NAV: NavData = {
    profile: {
        name: 'Athaa Debian',
        role: 'Pelajar',
        location: 'Indonesia',
        portrait: '/images/profile-cobden.webp',
        tagline: 'Pelajar yang gemar merancang presentasi visual, belajar dasar Python, dan berkolaborasi.',
        skills: [],
    },
    internship: {
        title: 'Summer Internship Program',
        school: 'Cobden Technical School',
        location: 'Cobden, Victoria',
        country: 'Australia',
        period: '23 Juli – 12 Agustus 2026',
        duration: '20 hari',
        image: '/images/internship/week-03.webp',
    },
    education: [],
    project_categories: [
        { name: 'Desain Canva', count: 0, href: '/proyek?kategori=Desain%20Canva' },
        { name: 'Python', count: 0, href: '/proyek?kategori=Python' },
        { name: 'Presentasi', count: 0, href: '/proyek?kategori=Presentasi' },
        { name: 'Kolaborasi', count: 0, href: '/proyek?kategori=Kolaborasi' },
    ],
    featured_projects: [],
    latest_projects: [],
    blog_topics: [
        { name: 'Python', count: 0, href: '/blog?topik=Python' },
        { name: 'Desain Canva', count: 0, href: '/blog?topik=Desain%20Canva' },
        { name: 'Presentasi', count: 0, href: '/blog?topik=Presentasi' },
        { name: 'Bahasa Inggris', count: 0, href: '/blog?topik=Bahasa%20Inggris' },
    ],
    recommended_posts: [],
    latest_posts: [],
    social_links: [],
    search_items: [],
};

function asArray<T>(value: unknown): T[] {
    return Array.isArray(value) ? (value as T[]) : [];
}

function asString(value: unknown, fallback = ''): string {
    return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
    return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function normalizeCategories(raw: unknown): NavCategory[] {
    const items = asArray<unknown>(raw);
    if (items.length === 0) return FALLBACK_NAV.project_categories;
    if (typeof items[0] === 'string') {
        return (items as string[]).map((name) => ({
            name,
            count: 0,
            href: `/proyek?kategori=${encodeURIComponent(name)}`,
        }));
    }
    return items
        .map((item) => {
            const o = (item ?? {}) as Record<string, unknown>;
            const name = asString(o.name);
            return {
                name,
                count: asNumber(o.count),
                href: asString(o.href, `/proyek?kategori=${encodeURIComponent(name)}`),
            };
        })
        .filter((c) => c.name);
}

function normalizeTopics(raw: unknown): NavTopic[] {
    const items = asArray<unknown>(raw);
    if (items.length === 0) return FALLBACK_NAV.blog_topics;
    if (typeof items[0] === 'string') {
        return (items as string[]).map((name) => ({ name, count: 0, href: `/blog?topik=${encodeURIComponent(name)}` }));
    }
    return items
        .map((item) => {
            const o = (item ?? {}) as Record<string, unknown>;
            const name = asString(o.name);
            return {
                name,
                count: asNumber(o.count),
                href: asString(o.href, `/blog?topik=${encodeURIComponent(name)}`),
            };
        })
        .filter((t) => t.name);
}

function normalizeProjectCards(raw: unknown): NavProjectCard[] {
    return asArray<Record<string, unknown>>(raw)
        .map((p) => ({
            id: asNumber(p.id),
            title: asString(p.title),
            slug: asString(p.slug),
            category: asString(p.category),
            summary: asString(p.summary),
            meta: asString(p.meta),
        }))
        .filter((p) => p.slug && p.title);
}

function normalizePostCards(raw: unknown): NavPostCard[] {
    return asArray<Record<string, unknown>>(raw)
        .map((p) => ({
            id: asNumber(p.id),
            title: asString(p.title),
            slug: asString(p.slug),
            topic: asString(p.topic),
            excerpt: asString(p.excerpt),
            date: asString(p.date),
            reading_minutes: asNumber(p.reading_minutes),
        }))
        .filter((p) => p.slug && p.title);
}

function normalizeNav(raw: NavData | undefined): NavData {
    if (!raw) return FALLBACK_NAV;
    const source = raw as unknown as Record<string, unknown>;
    const latestPosts = normalizePostCards(source.latest_posts);
    const recommended = normalizePostCards(source.recommended_posts);
    const popular = normalizePostCards((source as Record<string, unknown>).popular_posts); // legacy

    return {
        ...FALLBACK_NAV,
        ...raw,
        project_categories: normalizeCategories(source.project_categories),
        blog_topics: normalizeTopics(source.blog_topics),
        featured_projects: normalizeProjectCards(source.featured_projects),
        latest_projects: normalizeProjectCards(source.latest_projects),
        latest_posts: latestPosts,
        recommended_posts:
            recommended.length > 0 ? recommended : popular.length > 0 ? popular : latestPosts.slice(0, 3),
        search_items: asArray(raw.search_items),
        social_links: asArray(raw.social_links),
        education: asArray(raw.education),
    };
}

const megaMenus: { key: MegaMenuKey; label: string; matches: (url: string) => boolean }[] = [
    { key: 'tentang', label: 'Tentang', matches: (url) => url.startsWith('/tentang') || url.startsWith('/magang') },
    { key: 'proyek', label: 'Proyek', matches: (url) => url.startsWith('/proyek') },
    { key: 'blog', label: 'Blog', matches: (url) => url.startsWith('/blog') },
];

export function PortfolioLayout({ children }: { children: ReactNode }) {
    const { url, props } = usePage<{
        auth?: { user?: AuthUser | null };
        nav?: NavData;
    }>();

    const authUser = props.auth?.user ?? null;
    const nav = normalizeNav(props.nav);
    const currentPath = url.split('?')[0] ?? '/';

    const [activeMega, setActiveMega] = useState<MegaMenuKey | null>(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const headerRef = useRef<HTMLElement>(null);
    const openTimer = useRef<number | null>(null);
    const closeTimer = useRef<number | null>(null);

    const clearHoverTimers = useCallback(() => {
        if (openTimer.current !== null) {
            window.clearTimeout(openTimer.current);
            openTimer.current = null;
        }
        if (closeTimer.current !== null) {
            window.clearTimeout(closeTimer.current);
            closeTimer.current = null;
        }
    }, []);

    const scheduleOpen = useCallback(
        (key: MegaMenuKey) => {
            clearHoverTimers();
            openTimer.current = window.setTimeout(() => {
                setActiveMega(key);
            }, 100);
        },
        [clearHoverTimers],
    );

    const scheduleClose = useCallback(() => {
        clearHoverTimers();
        closeTimer.current = window.setTimeout(() => {
            setActiveMega(null);
        }, 140);
    }, [clearHoverTimers]);

    const closeMegaImmediate = useCallback(() => {
        clearHoverTimers();
        setActiveMega(null);
    }, [clearHoverTimers]);

    const closeMegaAndRestoreFocus = useCallback(() => {
        clearHoverTimers();
        setActiveMega((current) => {
            if (current) {
                const trigger = headerRef.current?.querySelector<HTMLElement>(`button[data-mega="${current}"]`);
                window.setTimeout(() => trigger?.focus(), 0);
            }
            return null;
        });
    }, [clearHoverTimers]);

    useEffect(() => {
        function handleScroll() {
            setScrolled(window.scrollY > 8);
        }

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        function handleGlobalKeyDown(event: KeyboardEvent) {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                closeMegaImmediate();
                setMobileOpen(false);
                setSearchOpen((prev) => !prev);
                return;
            }

            if (event.key === 'Escape' && activeMega) {
                event.preventDefault();
                closeMegaAndRestoreFocus();
            }
        }

        function handleClickOutside(event: MouseEvent) {
            if (activeMega && headerRef.current && !headerRef.current.contains(event.target as Node)) {
                closeMegaImmediate();
            }
        }

        document.addEventListener('keydown', handleGlobalKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('keydown', handleGlobalKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [activeMega, closeMegaImmediate]);

    useEffect(() => {
        return () => clearHoverTimers();
    }, [clearHoverTimers]);

    return (
        <div className="flex min-h-screen flex-col">
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-teal-700 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white dark:focus:bg-teal-400 dark:focus:text-zinc-950"
            >
                Langsung ke konten utama
            </a>

            <header
                ref={headerRef}
                className={`sticky top-0 z-30 border-b border-stone-200/80 bg-stone-50/85 backdrop-blur-md transition-shadow duration-200 motion-reduce:transition-none dark:border-zinc-800/80 dark:bg-zinc-950/85 ${
                    scrolled ? 'shadow-sm shadow-stone-900/5 dark:shadow-black/30' : ''
                }`}
            >
                <div className="relative mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-16">
                    <Link
                        href="/"
                        prefetch
                        onClick={closeMegaImmediate}
                        aria-label="Athaa Debian — Beranda"
                        className="group inline-flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:focus-visible:ring-teal-400"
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
                            <span className="mt-1 hidden text-[10px] font-medium tracking-[0.18em] text-stone-500 uppercase lg:inline dark:text-zinc-500">
                                Portofolio
                            </span>
                        </span>
                    </Link>

                    <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
                        <Link
                            href="/"
                            prefetch
                            onMouseEnter={closeMegaImmediate}
                            aria-current={currentPath === '/' ? 'page' : undefined}
                            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:focus-visible:ring-teal-400 ${
                                currentPath === '/'
                                    ? 'bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300'
                                    : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                            }`}
                        >
                            Beranda
                        </Link>

                        {megaMenus.map((item) => {
                            const isOpen = activeMega === item.key;
                            const isActiveRoute = item.matches(currentPath);

                            return (
                                <button
                                    key={item.key}
                                    type="button"
                                    data-mega={item.key}
                                    aria-expanded={isOpen}
                                    aria-haspopup="true"
                                    onMouseEnter={() => scheduleOpen(item.key)}
                                    onMouseLeave={scheduleClose}
                                    onFocus={() => scheduleOpen(item.key)}
                                    onBlur={(e) => {
                                        if (!headerRef.current?.contains(e.relatedTarget as Node)) {
                                            scheduleClose();
                                        }
                                    }}
                                    onClick={() => {
                                        clearHoverTimers();
                                        setActiveMega((prev) => (prev === item.key ? null : item.key));
                                    }}
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:focus-visible:ring-teal-400 ${
                                        isOpen
                                            ? 'bg-white text-teal-700 shadow-sm ring-1 ring-stone-200/80 dark:bg-zinc-900 dark:text-teal-300 dark:ring-zinc-700'
                                            : isActiveRoute
                                              ? 'bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300'
                                              : 'text-stone-600 hover:bg-stone-200/60 hover:text-stone-950 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100'
                                    }`}
                                >
                                    <span>{item.label}</span>
                                    <ChevronDownIcon rotated={isOpen} />
                                </button>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-1.5 lg:gap-2">
                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            aria-label="Cari (Ctrl+K)"
                            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl border border-stone-200/80 bg-white/80 text-stone-700 transition hover:border-stone-300 hover:bg-white hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none lg:min-h-9 lg:min-w-0 lg:px-2.5 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100 dark:focus-visible:ring-teal-400"
                        >
                            <SearchIcon className="size-4" />
                            <kbd className="hidden rounded bg-stone-100 px-1.5 py-0.5 font-mono text-[10px] font-medium text-stone-500 lg:inline dark:bg-zinc-800 dark:text-zinc-400">
                                ⌘K
                            </kbd>
                        </button>

                        <ThemeToggle />

                        <div className="hidden lg:flex lg:items-center lg:gap-2">
                            <AccountMenu user={authUser} />
                            <Link
                                href="/kontak"
                                prefetch
                                onClick={closeMegaImmediate}
                                className="inline-flex h-9 items-center justify-center rounded-full bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 focus-visible:outline-none dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400 dark:focus-visible:ring-teal-400"
                            >
                                Hubungi Saya
                            </Link>
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-expanded={mobileOpen}
                            aria-label="Buka menu navigasi"
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none lg:hidden dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                className="size-5"
                            >
                                <path d="M4 7h16M4 12h16M4 17h16" />
                            </svg>
                        </button>
                    </div>

                    <div
                        className={`absolute inset-x-0 top-full z-40 pt-2 transition duration-150 ease-out motion-reduce:transition-none ${
                            activeMega
                                ? 'pointer-events-auto translate-y-0 opacity-100'
                                : 'pointer-events-none -translate-y-1 opacity-0'
                        }`}
                        aria-hidden={!activeMega}
                        onMouseEnter={clearHoverTimers}
                        onMouseLeave={scheduleClose}
                        onFocusCapture={clearHoverTimers}
                        onBlurCapture={(e) => {
                            if (!headerRef.current?.contains(e.relatedTarget as Node)) {
                                scheduleClose();
                            }
                        }}
                    >
                        {activeMega && (
                            <MegaMenu
                                activeMenu={activeMega}
                                nav={nav}
                                onClose={closeMegaImmediate}
                                onMouseEnter={clearHoverTimers}
                                onMouseLeave={scheduleClose}
                            />
                        )}
                    </div>
                </div>
            </header>

            <MobileDrawer
                open={mobileOpen}
                nav={nav}
                user={authUser}
                currentPath={currentPath}
                onClose={() => setMobileOpen(false)}
            />

            <SearchModal open={searchOpen} items={nav.search_items} onClose={() => setSearchOpen(false)} />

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
