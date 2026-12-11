import { Link } from '@inertiajs/react';

import { formatDate } from '@/lib/format';
import type { Post } from '@/types/portfolio';

interface PostCardProps {
    post: Post;
}

export function PostCard({ post }: PostCardProps) {
    return (
        <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-6 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400/40">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-12 size-32 rounded-full bg-amber-300/15 blur-2xl transition group-hover:bg-amber-300/25"
            />

            <div className="relative">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-zinc-400">
                    <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5 font-semibold text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                        {post.topics.join(', ')}
                    </span>
                    <time dateTime={post.published_at ?? undefined}>{formatDate(post.published_at)}</time>
                    <span aria-hidden="true">&middot;</span>
                    <span>{post.reading_minutes} menit baca</span>
                </div>

                <h3 className="mt-4 text-lg font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                    <Link
                        href={`/blog/${post.slug}`}
                        prefetch
                        className="transition group-hover:text-teal-700 dark:group-hover:text-teal-400"
                    >
                        {post.title}
                    </Link>
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">{post.excerpt}</p>
            </div>

            <div className="relative mt-5 flex items-center justify-between border-t border-stone-100 pt-4 dark:border-zinc-800/80">
                <Link
                    href={`/blog/${post.slug}`}
                    prefetch
                    className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                >
                    <span>Baca artikel</span>
                    <span aria-hidden="true">&rarr;</span>
                </Link>
                <span
                    aria-hidden="true"
                    className="flex size-7 items-center justify-center rounded-full bg-stone-100 text-xs text-stone-500 transition group-hover:bg-teal-700 group-hover:text-white dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-teal-400 dark:group-hover:text-zinc-950"
                >
                    &#8599;
                </span>
            </div>
        </article>
    );
}
