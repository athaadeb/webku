import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { SocialIcon } from '@/components/SocialIcon';
import { BriefcaseIcon, ChevronDownIcon, FolderIcon, TagIcon } from '@/components/nav/NavIcons';
import { NavListItem, NavPreviewCard } from '@/components/nav/NavItem';
import { type AuthUser, type MegaMenuKey, type NavData } from '@/components/nav/types';

interface MobileDrawerProps {
    open: boolean;
    nav: NavData;
    user: AuthUser | null;
    currentPath: string;
    onClose: () => void;
}

export function MobileDrawer({ open, nav, user, currentPath, onClose }: MobileDrawerProps) {
    const [openAccordion, setOpenAccordion] = useState<MegaMenuKey | null>(null);
    const drawerRef = useRef<HTMLDivElement>(null);
    const touchStartX = useRef<number | null>(null);

    useEffect(() => {
        if (!open) {
            setOpenAccordion(null);
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const drawer = drawerRef.current;
        const focusableSelector =
            'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

        const focusTimer = window.setTimeout(() => {
            const firstFocusable = drawer?.querySelector<HTMLElement>(focusableSelector);
            firstFocusable?.focus();
        }, 20);

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
                return;
            }

            if (event.key === 'Tab' && drawer) {
                const focusables = Array.from(drawer.querySelectorAll<HTMLElement>(focusableSelector));
                if (focusables.length === 0) {
                    return;
                }

                const first = focusables[0];
                const last = focusables[focusables.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        }

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            window.clearTimeout(focusTimer);
            document.body.style.overflow = previousOverflow;
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open, onClose]);

    if (!open) {
        return null;
    }

    function toggleAccordion(key: MegaMenuKey) {
        setOpenAccordion((prev) => (prev === key ? null : key));
    }

    function handleTouchStart(event: React.TouchEvent<HTMLDivElement>) {
        touchStartX.current = event.touches[0]?.clientX ?? null;
    }

    function handleTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
        if (touchStartX.current === null) {
            return;
        }

        const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
        if (endX - touchStartX.current > 64) {
            onClose();
        }
        touchStartX.current = null;
    }

    return (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu navigasi">
            <div
                aria-hidden="true"
                onClick={onClose}
                className="fixed inset-0 bg-stone-950/60 backdrop-blur-xs transition-opacity duration-200 motion-reduce:transition-none"
            />

            <div
                ref={drawerRef}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="fixed inset-y-0 right-0 flex w-[85%] max-w-sm flex-col border-l border-stone-200/80 bg-stone-50 shadow-2xl transition-transform duration-200 ease-out motion-reduce:transition-none dark:border-zinc-800 dark:bg-zinc-950"
            >
                <div className="flex h-14 shrink-0 items-center justify-between border-b border-stone-200/80 px-4 dark:border-zinc-800">
                    <span className="text-sm font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                        Menu Navigasi
                    </span>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup menu navigasi"
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-stone-600 hover:bg-stone-200/60 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="size-5"
                        >
                            <path d="M18 6 6 18M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-4">
                    <Link
                        href="/"
                        onClick={onClose}
                        aria-current={currentPath === '/' ? 'page' : undefined}
                        className={`flex min-h-11 items-center rounded-2xl px-3.5 text-sm font-semibold transition ${
                            currentPath === '/'
                                ? 'bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300'
                                : 'text-stone-800 hover:bg-stone-200/60 dark:text-zinc-200 dark:hover:bg-zinc-800/70'
                        }`}
                    >
                        Beranda
                    </Link>

                    <div className="mt-2 space-y-2">
                        <div className="rounded-2xl border border-stone-200/80 bg-white/80 dark:border-zinc-800 dark:bg-zinc-900/70">
                            <button
                                type="button"
                                onClick={() => toggleAccordion('tentang')}
                                aria-expanded={openAccordion === 'tentang'}
                                className="flex min-h-11 w-full items-center justify-between px-3.5 text-sm font-semibold text-stone-900 dark:text-zinc-100"
                            >
                                <span>Tentang</span>
                                <ChevronDownIcon
                                    rotated={openAccordion === 'tentang'}
                                    className="size-4 text-stone-500"
                                />
                            </button>
                            {openAccordion === 'tentang' && (
                                <div className="space-y-3 border-t border-stone-200/70 px-3.5 py-3 dark:border-zinc-800">
                                    <NavListItem
                                        href="/tentang"
                                        icon={<BriefcaseIcon />}
                                        label="Profil Lengkap"
                                        onNavigate={onClose}
                                    />
                                    <NavListItem
                                        href="/magang"
                                        icon={<BriefcaseIcon />}
                                        label="Field Log Magang"
                                        onNavigate={onClose}
                                    />
                                    <p className="px-1 text-xs leading-relaxed text-stone-500 dark:text-zinc-400">
                                        {nav.profile.tagline}
                                    </p>
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {nav.profile.skills.map((skill) => (
                                            <span
                                                key={skill.name}
                                                className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs text-stone-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                                            >
                                                {skill.name}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-stone-200/80 bg-white/80 dark:border-zinc-800 dark:bg-zinc-900/70">
                            <button
                                type="button"
                                onClick={() => toggleAccordion('proyek')}
                                aria-expanded={openAccordion === 'proyek'}
                                className="flex min-h-11 w-full items-center justify-between px-3.5 text-sm font-semibold text-stone-900 dark:text-zinc-100"
                            >
                                <span>Proyek</span>
                                <ChevronDownIcon
                                    rotated={openAccordion === 'proyek'}
                                    className="size-4 text-stone-500"
                                />
                            </button>
                            {openAccordion === 'proyek' && (
                                <div className="space-y-3 border-t border-stone-200/70 px-3.5 py-3 dark:border-zinc-800">
                                    <div className="space-y-1">
                                        {nav.project_categories.map((category) => (
                                            <Link
                                                key={category.name}
                                                href={category.href}
                                                onClick={onClose}
                                                className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                            >
                                                <span className="flex min-w-0 items-center gap-2.5">
                                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500 dark:bg-zinc-800 dark:text-zinc-400">
                                                        <FolderIcon className="size-3.5" />
                                                    </span>
                                                    <span className="truncate">{category.name}</span>
                                                </span>
                                                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500 dark:bg-zinc-800 dark:text-zinc-400">
                                                    {category.count}
                                                </span>
                                            </Link>
                                        ))}
                                        <Link
                                            href="/proyek"
                                            onClick={onClose}
                                            className="mt-1 flex min-h-10 items-center justify-center rounded-xl bg-stone-900 px-3 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950"
                                        >
                                            Lihat semua proyek
                                        </Link>
                                    </div>
                                    {nav.featured_projects.length > 0 && (
                                        <div className="-mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-1">
                                            {nav.featured_projects.map((project) => (
                                                <NavPreviewCard
                                                    key={project.id}
                                                    href={`/proyek/${project.slug}`}
                                                    badge={project.category.slice(0, 2).toUpperCase()}
                                                    title={project.title}
                                                    subtitle={project.summary}
                                                    meta={project.meta}
                                                    onNavigate={onClose}
                                                    compact
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="rounded-2xl border border-stone-200/80 bg-white/80 dark:border-zinc-800 dark:bg-zinc-900/70">
                            <button
                                type="button"
                                onClick={() => toggleAccordion('blog')}
                                aria-expanded={openAccordion === 'blog'}
                                className="flex min-h-11 w-full items-center justify-between px-3.5 text-sm font-semibold text-stone-900 dark:text-zinc-100"
                            >
                                <span>Blog</span>
                                <ChevronDownIcon rotated={openAccordion === 'blog'} className="size-4 text-stone-500" />
                            </button>
                            {openAccordion === 'blog' && (
                                <div className="space-y-3 border-t border-stone-200/70 px-3.5 py-3 dark:border-zinc-800">
                                    <div className="space-y-1">
                                        {nav.blog_topics.map((topic) => (
                                            <Link
                                                key={topic.name}
                                                href={topic.href}
                                                onClick={onClose}
                                                className="flex min-h-11 items-center justify-between gap-3 rounded-xl px-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                            >
                                                <span className="flex min-w-0 items-center gap-2.5">
                                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500 dark:bg-zinc-800 dark:text-zinc-400">
                                                        <TagIcon className="size-3.5" />
                                                    </span>
                                                    <span className="truncate">{topic.name}</span>
                                                </span>
                                                <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500 dark:bg-zinc-800 dark:text-zinc-400">
                                                    {topic.count}
                                                </span>
                                            </Link>
                                        ))}
                                        <Link
                                            href="/blog"
                                            onClick={onClose}
                                            className="mt-1 flex min-h-10 items-center justify-center rounded-xl bg-stone-900 px-3 text-xs font-semibold text-white dark:bg-zinc-100 dark:text-zinc-950"
                                        >
                                            Lihat semua artikel
                                        </Link>
                                    </div>
                                    {nav.latest_posts.length > 0 && (
                                        <div className="-mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-1 pb-1">
                                            {nav.latest_posts.map((post) => (
                                                <NavPreviewCard
                                                    key={post.id}
                                                    href={`/blog/${post.slug}`}
                                                    badge={`${post.reading_minutes}m`}
                                                    title={post.title}
                                                    subtitle={post.excerpt}
                                                    meta={`${post.topic} · ${post.date}`}
                                                    onNavigate={onClose}
                                                    compact
                                                />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="shrink-0 space-y-3 border-t border-stone-200/80 bg-white/90 p-4 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/90">
                    <Link
                        href="/kontak"
                        onClick={onClose}
                        className="flex min-h-11 w-full items-center justify-center rounded-full bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
                    >
                        Hubungi Saya
                    </Link>

                    {user ? (
                        <div className="grid grid-cols-2 gap-2">
                            <Link
                                href="/dasbor"
                                onClick={onClose}
                                className="flex min-h-11 items-center justify-center rounded-xl border border-stone-200 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                Dasbor
                            </Link>
                            <button
                                type="button"
                                onClick={() => {
                                    onClose();
                                    router.post('/keluar');
                                }}
                                className="flex min-h-11 items-center justify-center rounded-xl border border-rose-200 text-sm font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-950/40"
                            >
                                Keluar
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-2">
                            <Link
                                href="/masuk"
                                onClick={onClose}
                                className="flex min-h-11 items-center justify-center rounded-xl border border-stone-200 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                Masuk
                            </Link>
                            <Link
                                href="/daftar"
                                onClick={onClose}
                                className="flex min-h-11 items-center justify-center rounded-xl border border-stone-200 text-sm font-medium text-stone-700 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                            >
                                Daftar
                            </Link>
                        </div>
                    )}

                    {nav.social_links.length > 0 && (
                        <div className="flex items-center justify-center gap-2 pt-1">
                            {nav.social_links.map((link) => (
                                <a
                                    key={link.url}
                                    href={link.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={link.label}
                                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-teal-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-teal-400"
                                >
                                    <SocialIcon platform={link.platform} className="size-4" />
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
