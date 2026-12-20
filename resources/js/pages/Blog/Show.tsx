import { Link } from '@inertiajs/react';

import { CopyLinkButton } from '@/components/CopyLinkButton';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import { formatDate, topicSlug } from '@/lib/format';
import { Markdown } from '@/lib/markdown';
import type { Post, Profile } from '@/types/portfolio';

interface BlogShowProps {
    post: Post;
    relatedPosts: Post[];
    profile: Profile;
}

export default function BlogShow({ post, relatedPosts, profile }: BlogShowProps) {
    return (
        <PortfolioLayout>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12">
                <article className="min-w-0 space-y-8">
                    <nav aria-label="Breadcrumb">
                        <Link
                            href="/blog"
                            prefetch
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                        >
                            <span aria-hidden="true">&larr;</span>
                            <span>Kembali ke daftar blog</span>
                        </Link>
                    </nav>

                    <header className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-16 -right-12 size-40 rounded-full bg-teal-400/15 blur-3xl"
                        />

                        <div className="relative space-y-5">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-zinc-400">
                                {post.topics.map((topic) => (
                                    <Link
                                        key={topic}
                                        href={`/blog/topik/${topicSlug(topic)}`}
                                        className="rounded-full bg-teal-700/10 px-2.5 py-0.5 font-semibold text-teal-800 transition hover:bg-teal-700/20 dark:bg-teal-400/15 dark:text-teal-300 dark:hover:bg-teal-400/25"
                                    >
                                        {topic}
                                    </Link>
                                ))}
                                <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                                <span aria-hidden="true">&middot;</span>
                                <span>{post.reading_minutes} menit baca</span>
                            </div>

                            <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-5xl dark:text-zinc-100">
                                {post.title}
                            </h1>

                            <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg dark:text-zinc-400">
                                {post.excerpt}
                            </p>
                        </div>
                    </header>

                    <Markdown
                        content={post.body}
                        className="space-y-5 text-base leading-relaxed text-stone-800 sm:text-[1.0625rem] dark:text-zinc-200"
                    />

                    <footer className="border-t border-stone-200/80 pt-6 dark:border-zinc-800">
                        <Link
                            href="/blog"
                            prefetch
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                        >
                            <span aria-hidden="true">&larr;</span>
                            <span>Lihat tulisan lainnya</span>
                        </Link>
                    </footer>
                </article>

                <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                    <div className="rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="flex items-center gap-3">
                            <img
                                src={profile.portrait}
                                alt={`Foto profil ${profile.name}`}
                                width={96}
                                height={96}
                                loading="lazy"
                                decoding="async"
                                className="size-12 rounded-xl object-cover"
                            />
                            <div className="min-w-0">
                                <p className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                                    {profile.name}
                                </p>
                                <p className="truncate text-xs text-stone-500 dark:text-zinc-500">
                                    {profile.role} &middot; {profile.location}
                                </p>
                            </div>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                            {profile.tagline}
                        </p>

                        <Link
                            href="/tentang"
                            prefetch
                            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                        >
                            Tentang saya
                            <span aria-hidden="true">&rarr;</span>
                        </Link>

                        <dl className="mt-4 space-y-2 border-t border-stone-100 pt-4 text-sm dark:border-zinc-800">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-stone-500 dark:text-zinc-500">Topik</dt>
                                <dd className="text-right font-medium text-stone-800 dark:text-zinc-200">
                                    {post.topics.join(', ')}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-stone-500 dark:text-zinc-500">Terbit</dt>
                                <dd className="text-right font-medium text-stone-800 dark:text-zinc-200">
                                    {formatDate(post.published_at)}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-stone-500 dark:text-zinc-500">Waktu baca</dt>
                                <dd className="font-medium text-stone-800 dark:text-zinc-200">
                                    {post.reading_minutes} menit
                                </dd>
                            </div>
                        </dl>

                        <div className="mt-4 border-t border-stone-100 pt-4 dark:border-zinc-800">
                            <CopyLinkButton />
                        </div>
                    </div>

                    {relatedPosts.length > 0 && (
                        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                            <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                                Tulisan lain
                            </p>
                            <ul className="mt-3 space-y-3">
                                {relatedPosts.map((related) => (
                                    <li key={related.id}>
                                        <Link href={`/blog/${related.slug}`} prefetch className="group block">
                                            <p className="text-sm leading-snug font-medium text-stone-900 transition group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
                                                {related.title}
                                            </p>
                                            <p className="mt-0.5 text-xs text-stone-500 dark:text-zinc-500">
                                                {related.topics.join(', ')} &middot; {formatDate(related.published_at)}
                                            </p>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-700 via-teal-800 to-emerald-900 p-5 text-white">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-8 -right-8 size-28 rounded-full border border-white/15"
                        />
                        <p className="relative text-[11px] font-semibold tracking-[0.2em] text-teal-100/80 uppercase">
                            Kolaborasi
                        </p>
                        <p className="relative mt-2 text-lg font-semibold tracking-tight">Punya ide proyek bareng?</p>
                        <p className="relative mt-1 text-sm leading-relaxed text-teal-50/80">
                            Saya terbuka untuk diskusi, presentasi, dan kerja tim.
                        </p>
                        <Link
                            href="/kontak"
                            prefetch
                            className="relative mt-3 inline-flex items-center justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-stone-900 transition hover:bg-stone-100"
                        >
                            Kirim pesan
                        </Link>
                    </div>
                </aside>
            </div>
        </PortfolioLayout>
    );
}
