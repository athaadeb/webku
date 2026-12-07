import { Link } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

import {
    ArrowRightIcon,
    BriefcaseIcon,
    ClockIcon,
    FolderIcon,
    GraduationCapIcon,
    SparklesIcon,
    TagIcon,
    UserIcon,
} from '@/components/nav/NavIcons';
import { NavPillCta, NavSectionHeading } from '@/components/nav/NavItem';
import { type MegaMenuKey, type NavData, type NavPostCard, type NavProjectCard } from '@/components/nav/types';

interface MegaMenuProps {
    activeMenu: MegaMenuKey;
    nav: NavData;
    onClose: () => void;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
}

const menuMeta: Record<
    MegaMenuKey,
    { eyebrow: string; title: string; description: string; href: string; cta: string }
> = {
    tentang: {
        eyebrow: 'Kenali lebih dekat',
        title: 'Tentang Athaa',
        description: 'Profil, pengalaman magang, dan hal yang sedang dipelajari.',
        href: '/tentang',
        cta: 'Lihat profil lengkap',
    },
    proyek: {
        eyebrow: 'Karya & eksperimen',
        title: 'Proyek',
        description: 'Dari desain presentasi sampai latihan Python dan kerja tim.',
        href: '/proyek',
        cta: 'Lihat semua proyek',
    },
    blog: {
        eyebrow: 'Catatan belajar',
        title: 'Blog',
        description: 'Refleksi singkat tentang proses belajar dan hal yang dicoba.',
        href: '/blog',
        cta: 'Lihat semua artikel',
    },
};

function monogram(text: string): string {
    return text
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function ProjectRow({
    project,
    onNavigate,
    compact = false,
}: {
    project: NavProjectCard;
    onNavigate: () => void;
    compact?: boolean;
}) {
    return (
        <Link
            href={`/proyek/${project.slug}`}
            onClick={onNavigate}
            className="group flex items-start gap-3 rounded-2xl p-2.5 transition hover:bg-stone-100/90 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:hover:bg-zinc-800/70 dark:focus-visible:ring-teal-400"
        >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-50 to-amber-50 text-[11px] font-semibold tracking-wide text-teal-800 ring-1 ring-stone-200/70 dark:from-teal-950/60 dark:to-zinc-800 dark:text-teal-300 dark:ring-zinc-700/70">
                {monogram(project.category || project.title)}
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-stone-900 transition group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-300">
                        {project.title}
                    </p>
                    {!compact && (
                        <span className="hidden shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-500 sm:inline dark:bg-zinc-800 dark:text-zinc-400">
                            {project.category}
                        </span>
                    )}
                </div>
                <p className="mt-0.5 line-clamp-1 text-xs text-stone-500 dark:text-zinc-400">{project.summary}</p>
                <p className="mt-1 text-[11px] font-medium text-teal-700 dark:text-teal-400">{project.meta}</p>
            </div>
        </Link>
    );
}

function PostRow({ post, onNavigate }: { post: NavPostCard; onNavigate: () => void }) {
    return (
        <Link
            href={`/blog/${post.slug}`}
            onClick={onNavigate}
            className="group flex items-start gap-3 rounded-2xl p-2.5 transition hover:bg-stone-100/90 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:hover:bg-zinc-800/70 dark:focus-visible:ring-teal-400"
        >
            <div className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-stone-100 text-stone-700 ring-1 ring-stone-200/70 dark:bg-zinc-800 dark:text-zinc-200 dark:ring-zinc-700/70">
                <span className="text-[11px] leading-none font-semibold">{post.reading_minutes}</span>
                <span className="mt-0.5 text-[9px] leading-none text-stone-500 dark:text-zinc-400">mnt</span>
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-stone-900 transition group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-300">
                    {post.title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-stone-500 dark:text-zinc-400">{post.excerpt}</p>
                <p className="mt-1 text-[11px] font-medium text-teal-700 dark:text-teal-400">
                    {post.topic} · {post.date}
                </p>
            </div>
        </Link>
    );
}

export function MegaMenu({ activeMenu, nav, onClose, onMouseEnter, onMouseLeave }: MegaMenuProps) {
    const panelRef = useRef<HTMLDivElement>(null);
    const meta = menuMeta[activeMenu];

    useEffect(() => {
        const active = document.activeElement as HTMLElement | null;
        const openedByKeyboard = active?.getAttribute('aria-haspopup') === 'true';
        if (!openedByKeyboard) {
            return;
        }
        const first = panelRef.current?.querySelector<HTMLElement>('a[href], button:not([disabled])');
        first?.focus();
    }, [activeMenu]);

    return (
        <div
            ref={panelRef}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            role="region"
            aria-label={`Menu ${meta.title}`}
            className="mx-auto w-[min(94vw,64rem)] origin-top rounded-3xl border border-stone-200/80 bg-white/96 p-5 shadow-2xl shadow-stone-900/10 backdrop-blur-xl dark:border-zinc-800/90 dark:bg-zinc-900/96 dark:shadow-black/40"
        >
            <div className="mb-4 flex items-start justify-between gap-4 border-b border-stone-200/70 pb-4 dark:border-zinc-800/80">
                <div>
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-teal-700 uppercase dark:text-teal-400">
                        {meta.eyebrow}
                    </p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <h2 className="text-lg font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                            {meta.title}
                        </h2>
                        <p className="text-sm text-stone-500 dark:text-zinc-400">{meta.description}</p>
                    </div>
                </div>
                <Link
                    href={meta.href}
                    onClick={onClose}
                    className="group hidden shrink-0 items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:border-teal-600/40 hover:text-teal-700 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none sm:inline-flex dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-200 dark:hover:border-teal-400/40 dark:hover:text-teal-300 dark:focus-visible:ring-teal-400"
                >
                    <span>{meta.cta}</span>
                    <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                </Link>
            </div>

            {activeMenu === 'tentang' && (
                <div className="grid grid-cols-12 gap-5">
                    <div className="col-span-12 flex flex-col rounded-2xl border border-stone-200/70 bg-stone-50/70 p-4 md:col-span-5 dark:border-zinc-800 dark:bg-zinc-950/50">
                        <NavSectionHeading icon={<UserIcon className="size-3.5" />} label="Profil" />
                        <div className="flex items-start gap-4">
                            <img
                                src={nav.profile.portrait}
                                alt={nav.profile.name}
                                className="size-16 shrink-0 rounded-2xl object-cover ring-1 ring-stone-200 dark:ring-zinc-700"
                            />
                            <div className="min-w-0">
                                <p className="text-base font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                    {nav.profile.name}
                                </p>
                                <p className="mt-0.5 text-sm text-teal-700 dark:text-teal-400">
                                    {nav.profile.role} · {nav.profile.location}
                                </p>
                            </div>
                        </div>
                        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                            {nav.profile.tagline}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-1.5">
                            {nav.profile.skills.slice(0, 4).map((skill) => (
                                <span
                                    key={skill.name}
                                    className="rounded-full border border-stone-200/80 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-300"
                                >
                                    {skill.name}
                                </span>
                            ))}
                            {nav.profile.skills.length > 4 && (
                                <span className="rounded-full px-2 py-1 text-xs text-stone-500 dark:text-zinc-400">
                                    +{nav.profile.skills.length - 4} lainnya
                                </span>
                            )}
                        </div>
                        <div className="mt-auto pt-4">
                            <NavPillCta href="/tentang" label="Baca cerita saya" onNavigate={onClose} />
                        </div>
                    </div>

                    <div className="col-span-12 md:col-span-4">
                        <NavSectionHeading icon={<BriefcaseIcon />} label="Pengalaman Magang" />
                        <Link
                            href="/magang"
                            onClick={onClose}
                            className="group block overflow-hidden rounded-2xl border border-stone-200/70 bg-stone-50/70 transition hover:border-teal-600/40 hover:shadow-md hover:shadow-teal-900/5 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-teal-400/40"
                        >
                            <div className="relative aspect-[16/9] overflow-hidden bg-stone-200 dark:bg-zinc-800">
                                <img
                                    src={nav.internship.image}
                                    alt={nav.internship.school}
                                    className="size-full object-cover transition duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
                                />
                                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-950/70 to-transparent p-3 pt-10">
                                    <p className="text-[11px] font-semibold tracking-[0.14em] text-white/80 uppercase">
                                        Field Log
                                    </p>
                                    <p className="mt-0.5 text-sm font-semibold text-white">{nav.internship.school}</p>
                                </div>
                            </div>
                            <div className="p-3.5">
                                <p className="text-sm font-semibold text-stone-900 group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-300">
                                    {nav.internship.title}
                                </p>
                                <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">
                                    {nav.internship.location}, {nav.internship.country}
                                </p>
                                <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="inline-flex rounded-full bg-teal-50 px-2.5 py-1 text-[11px] font-medium text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                                        {nav.internship.period}
                                    </span>
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 group-hover:text-teal-700 dark:text-zinc-400 dark:group-hover:text-teal-300">
                                        Lihat{' '}
                                        <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
                                    </span>
                                </div>
                            </div>
                        </Link>
                    </div>

                    <div className="col-span-12 md:col-span-3">
                        <NavSectionHeading icon={<GraduationCapIcon />} label="Pendidikan & Sorotan" />
                        <div className="space-y-2.5">
                            {nav.education.map((item) => (
                                <div
                                    key={item.title}
                                    className="rounded-2xl border border-stone-200/70 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900/70"
                                >
                                    <p className="text-sm font-semibold leading-snug text-stone-900 dark:text-zinc-100">
                                        {item.title}
                                    </p>
                                    <p className="mt-1 text-xs text-stone-500 dark:text-zinc-400">{item.subtitle}</p>
                                    <p className="mt-1.5 text-[11px] font-medium text-teal-700 dark:text-teal-400">
                                        {item.period}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {activeMenu === 'proyek' && (
                <div className="grid grid-cols-12 gap-5">
                    <div className="col-span-12 md:col-span-3">
                        <NavSectionHeading icon={<FolderIcon />} label="Kategori" />
                        <div className="space-y-1">
                            {nav.project_categories.map((category) => (
                                <Link
                                    key={category.name}
                                    href={category.href}
                                    onClick={onClose}
                                    className="group flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100 dark:focus-visible:ring-teal-400"
                                >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500 transition group-hover:bg-teal-50 group-hover:text-teal-700 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-teal-500/15 dark:group-hover:text-teal-300">
                                            <FolderIcon className="size-3.5" />
                                        </span>
                                        <span className="truncate">{category.name}</span>
                                    </span>
                                    <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500 group-hover:bg-teal-100 group-hover:text-teal-700 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-teal-500/15 dark:group-hover:text-teal-300">
                                        {category.count}
                                    </span>
                                </Link>
                            ))}
                        </div>
                        <div className="mt-4">
                            <NavPillCta href="/proyek" label="Jelajahi semua proyek" onNavigate={onClose} />
                        </div>
                    </div>

                    <div className="col-span-12 md:col-span-5 md:border-x md:border-stone-200/70 md:px-5 dark:md:border-zinc-800/80">
                        <NavSectionHeading icon={<SparklesIcon />} label="Proyek Unggulan" />
                        {nav.featured_projects.length > 0 ? (
                            <div className="space-y-1">
                                {nav.featured_projects[0] && (
                                    <Link
                                        href={`/proyek/${nav.featured_projects[0].slug}`}
                                        onClick={onClose}
                                        className="group mb-3 block rounded-2xl border border-stone-200/70 bg-gradient-to-br from-stone-50 to-teal-50/40 p-4 transition hover:border-teal-600/30 hover:shadow-md hover:shadow-teal-900/5 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:border-zinc-800 dark:from-zinc-900 dark:to-teal-950/20 dark:hover:border-teal-400/30"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <span className="inline-flex rounded-full bg-teal-100 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-teal-800 uppercase dark:bg-teal-500/15 dark:text-teal-300">
                                                {nav.featured_projects[0].category}
                                            </span>
                                            <ArrowRightIcon className="size-4 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-700 motion-reduce:transition-none dark:text-zinc-500 dark:group-hover:text-teal-300" />
                                        </div>
                                        <p className="mt-3 text-base font-semibold tracking-tight text-stone-900 group-hover:text-teal-800 dark:text-zinc-100 dark:group-hover:text-teal-200">
                                            {nav.featured_projects[0].title}
                                        </p>
                                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                            {nav.featured_projects[0].summary}
                                        </p>
                                        <p className="mt-3 text-xs font-medium text-teal-700 dark:text-teal-400">
                                            {nav.featured_projects[0].meta}
                                        </p>
                                    </Link>
                                )}
                                {nav.featured_projects.slice(1).map((project) => (
                                    <ProjectRow key={project.id} project={project} onNavigate={onClose} compact />
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-5 text-sm text-stone-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
                                Belum ada proyek unggulan.{' '}
                                <Link
                                    href="/proyek"
                                    onClick={onClose}
                                    className="font-medium text-teal-700 underline underline-offset-2 dark:text-teal-400"
                                >
                                    Lihat semua proyek
                                </Link>
                            </div>
                        )}
                    </div>

                    <div className="col-span-12 md:col-span-4">
                        <NavSectionHeading icon={<ClockIcon />} label="Update Terbaru" />
                        <div className="space-y-1">
                            {nav.latest_projects.length > 0 ? (
                                nav.latest_projects.map((project) => (
                                    <ProjectRow key={project.id} project={project} onNavigate={onClose} />
                                ))
                            ) : (
                                <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-5 text-sm text-stone-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
                                    Belum ada update proyek terbaru.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {activeMenu === 'blog' && (
                <div className="grid grid-cols-12 gap-5">
                    <div className="col-span-12 md:col-span-3">
                        <NavSectionHeading icon={<TagIcon />} label="Topik" />
                        <div className="space-y-1">
                            {nav.blog_topics.map((topic) => (
                                <Link
                                    key={topic.name}
                                    href={topic.href}
                                    onClick={onClose}
                                    className="group flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100 dark:focus-visible:ring-teal-400"
                                >
                                    <span className="flex min-w-0 items-center gap-2.5">
                                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500 transition group-hover:bg-teal-50 group-hover:text-teal-700 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-teal-500/15 dark:group-hover:text-teal-300">
                                            <TagIcon className="size-3.5" />
                                        </span>
                                        <span className="truncate">{topic.name}</span>
                                    </span>
                                    <span className="shrink-0 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-500 group-hover:bg-teal-100 group-hover:text-teal-700 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-teal-500/15 dark:group-hover:text-teal-300">
                                        {topic.count}
                                    </span>
                                </Link>
                            ))}
                        </div>
                        <div className="mt-4">
                            <NavPillCta href="/blog" label="Baca semua artikel" onNavigate={onClose} />
                        </div>
                    </div>

                    <div className="col-span-12 md:col-span-5 md:border-x md:border-stone-200/70 md:px-5 dark:md:border-zinc-800/80">
                        <NavSectionHeading icon={<SparklesIcon />} label="Untuk Mulai Baca" />
                        <div className="space-y-1">
                            {nav.recommended_posts.length > 0 ? (
                                nav.recommended_posts.map((post) => (
                                    <PostRow key={post.id} post={post} onNavigate={onClose} />
                                ))
                            ) : nav.latest_posts.length > 0 ? (
                                nav.latest_posts
                                    .slice(0, 2)
                                    .map((post) => <PostRow key={post.id} post={post} onNavigate={onClose} />)
                            ) : (
                                <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-5 text-sm text-stone-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
                                    Belum ada artikel yang diterbitkan.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="col-span-12 md:col-span-4">
                        <NavSectionHeading icon={<ClockIcon />} label="Terbaru" />
                        <div className="space-y-1">
                            {nav.latest_posts.length > 0 ? (
                                nav.latest_posts.map((post) => (
                                    <PostRow key={post.id} post={post} onNavigate={onClose} />
                                ))
                            ) : (
                                <p className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-5 text-sm text-stone-500 dark:border-zinc-700 dark:bg-zinc-900/40 dark:text-zinc-400">
                                    Belum ada artikel terbaru.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
