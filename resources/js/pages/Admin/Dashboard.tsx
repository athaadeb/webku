import { Link } from '@inertiajs/react';

import { AdminLayout } from '@/layouts/AdminLayout';
import { formatDate } from '@/lib/format';
import type { Post, Profile } from '@/types/portfolio';

interface ContactMessage {
    id: number;
    name: string;
    email: string;
    subject: string;
    created_at: string;
}

interface DashboardProps {
    project_count: number;
    post_count: number;
    draft_count: number;
    message_count: number;
    recent_posts: Post[];
    recent_messages: ContactMessage[];
    profile: Profile;
}

interface StatCard {
    label: string;
    value: number;
    hint: string;
    href: string;
    className: string;
    dotClassName: string;
}

export default function Dashboard({
    project_count,
    post_count,
    draft_count,
    message_count,
    recent_posts,
    recent_messages,
    profile,
}: DashboardProps) {
    const firstName = profile.name.split(' ')[0] ?? profile.name;

    const cards: StatCard[] = [
        {
            label: 'Proyek',
            value: project_count,
            hint: 'Karya di portofolio',
            href: '/admin/proyek',
            className: 'bg-stone-900 text-white dark:bg-zinc-900',
            dotClassName: 'bg-teal-400',
        },
        {
            label: 'Tulisan',
            value: post_count,
            hint: 'Termasuk draft',
            href: '/admin/blog',
            className: 'bg-white text-stone-900 dark:bg-zinc-900 dark:text-zinc-100',
            dotClassName: 'bg-teal-600 dark:bg-teal-400',
        },
        {
            label: 'Draft',
            value: draft_count,
            hint: 'Belum diterbitkan',
            href: '/admin/blog',
            className: 'bg-amber-300 text-stone-950',
            dotClassName: 'bg-stone-900',
        },
        {
            label: 'Pesan',
            value: message_count,
            hint: 'Dari formulir kontak',
            href: '/admin/pesan',
            className: 'bg-white text-stone-900 dark:bg-zinc-900 dark:text-zinc-100',
            dotClassName: 'bg-rose-500',
        },
    ];

    return (
        <AdminLayout title="Dashboard" description="Ringkasan konten, tulisan, dan pesan yang masuk.">
            <div className="space-y-5">
                <section className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
                    <div className="relative overflow-hidden rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-teal-400/20 blur-3xl"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-20 left-10 size-40 rounded-full bg-amber-300/25 blur-3xl"
                        />

                        <div className="relative space-y-4">
                            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                                <span className="size-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                                Semua sistem siap
                            </span>

                            <div className="space-y-2">
                                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Halo, {firstName}</h2>
                                <p className="max-w-lg text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                    Kelola isi beranda, tulis catatan baru, dan pantau pesan pengunjung dari satu
                                    tempat.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-2 pt-1">
                                <Link
                                    href="/admin/beranda"
                                    className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                                >
                                    Edit beranda
                                </Link>
                                <Link
                                    href="/admin/blog/create"
                                    className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 transition hover:border-teal-700/50 hover:text-teal-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-teal-400/50 dark:hover:text-teal-400"
                                >
                                    Tulis blog
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-800 to-emerald-900 p-6 text-white sm:p-8">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-10 -right-10 size-40 rounded-full border border-white/15"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-2 -right-4 size-24 rounded-full border border-white/10"
                        />

                        <div className="relative flex h-full flex-col justify-between gap-6">
                            <div className="space-y-1">
                                <p className="text-xs font-semibold tracking-[0.2em] text-teal-100/80 uppercase">
                                    Pintasan cepat
                                </p>
                                <h3 className="text-xl font-semibold tracking-tight">Lanjut berkarya</h3>
                            </div>

                            <ul className="space-y-2 text-sm">
                                <li>
                                    <Link
                                        href="/admin/proyek/create"
                                        className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 font-medium backdrop-blur transition hover:bg-white/20"
                                    >
                                        <span>Tambah proyek</span>
                                        <span aria-hidden="true">&rarr;</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/admin/sosial"
                                        className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 font-medium backdrop-blur transition hover:bg-white/20"
                                    >
                                        <span>Kelola sosial media</span>
                                        <span aria-hidden="true">&rarr;</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/magang"
                                        className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 font-medium backdrop-blur transition hover:bg-white/20"
                                    >
                                        <span>Lihat halaman magang</span>
                                        <span aria-hidden="true">&#8599;</span>
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/"
                                        className="flex items-center justify-between rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 font-medium backdrop-blur transition hover:bg-white/20"
                                    >
                                        <span>Buka situs publik</span>
                                        <span aria-hidden="true">&#8599;</span>
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </section>

                <section aria-label="Statistik konten" className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                    {cards.map((card) => (
                        <Link
                            key={card.label}
                            href={card.href}
                            className={`group relative overflow-hidden rounded-3xl border border-stone-200/80 p-5 transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 ${card.className}`}
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-semibold tracking-[0.15em] uppercase opacity-60">
                                    {card.label}
                                </span>
                                <span className={`size-2 rounded-full ${card.dotClassName}`} aria-hidden="true" />
                            </div>
                            <p className="mt-4 text-4xl font-semibold tracking-tight">{card.value}</p>
                            <p className="mt-1 text-xs opacity-60">{card.hint}</p>
                            <span
                                aria-hidden="true"
                                className="absolute right-5 bottom-5 text-sm opacity-0 transition group-hover:opacity-70"
                            >
                                &rarr;
                            </span>
                        </Link>
                    ))}
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                    <div className="rounded-3xl border border-stone-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-semibold tracking-tight">Tulisan terbaru</h2>
                                <p className="text-xs text-stone-500 dark:text-zinc-400">
                                    3 tulisan yang terakhir dibuat
                                </p>
                            </div>
                            <Link
                                href="/admin/blog"
                                className="text-sm font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                            >
                                Kelola
                            </Link>
                        </div>

                        {recent_posts.length === 0 ? (
                            <p className="mt-5 rounded-xl border border-dashed border-stone-300 px-4 py-6 text-center text-sm text-stone-600 dark:border-zinc-700 dark:text-zinc-400">
                                Belum ada tulisan. Mulai dari tombol{' '}
                                <Link
                                    href="/admin/blog/create"
                                    className="font-medium text-teal-700 dark:text-teal-400"
                                >
                                    Tulis blog
                                </Link>
                                .
                            </p>
                        ) : (
                            <ul className="mt-4 divide-y divide-stone-100 dark:divide-zinc-800">
                                {recent_posts.map((post) => (
                                    <li key={post.id}>
                                        <Link
                                            href={`/admin/blog/${post.slug}/edit`}
                                            className="flex items-start justify-between gap-3 py-3 transition hover:text-teal-700 dark:hover:text-teal-400"
                                        >
                                            <span className="min-w-0">
                                                <span className="block truncate text-sm font-medium">{post.title}</span>
                                                <span className="mt-0.5 block text-xs text-stone-500 dark:text-zinc-500">
                                                    {post.topics.join(', ')} &middot; {formatDate(post.published_at)}
                                                </span>
                                            </span>
                                            <span
                                                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                                    post.published_at
                                                        ? 'bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300'
                                                        : 'bg-stone-500/10 text-stone-700 dark:bg-zinc-400/15 dark:text-zinc-300'
                                                }`}
                                            >
                                                {post.published_at ? 'Terbit' : 'Draft'}
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="rounded-3xl border border-stone-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-semibold tracking-tight">Pesan terbaru</h2>
                                <p className="text-xs text-stone-500 dark:text-zinc-400">Masuk lewat formulir kontak</p>
                            </div>
                            <Link
                                href="/admin/pesan"
                                className="text-sm font-medium text-teal-700 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                            >
                                Buka
                            </Link>
                        </div>

                        {recent_messages.length === 0 ? (
                            <p className="mt-5 rounded-xl border border-dashed border-stone-300 px-4 py-6 text-center text-sm text-stone-600 dark:border-zinc-700 dark:text-zinc-400">
                                Belum ada pesan masuk.
                            </p>
                        ) : (
                            <ul className="mt-4 divide-y divide-stone-100 dark:divide-zinc-800">
                                {recent_messages.map((message) => (
                                    <li key={message.id} className="py-3">
                                        <p className="truncate text-sm font-medium">{message.subject}</p>
                                        <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-zinc-500">
                                            {message.name} &middot; {formatDate(message.created_at)}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
}
