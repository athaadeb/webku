import { Link } from '@inertiajs/react';

import { DeleteButton } from '@/components/AdminDeleteButton';
import { AdminLayout } from '@/layouts/AdminLayout';
import { formatDate } from '@/lib/format';
import type { Post } from '@/types/portfolio';

interface PostsIndexProps {
    posts: Post[];
}

export default function PostsIndex({ posts }: PostsIndexProps) {
    return (
        <AdminLayout
            title="Kelola Blog"
            description="Tulis, terbitkan, dan kelola tulisan blog."
            actions={
                <Link
                    href="/admin/blog/create"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                >
                    <span aria-hidden="true">+</span>
                    Tambah tulisan
                </Link>
            }
        >
            {posts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm text-stone-600 dark:text-zinc-400">Belum ada tulisan.</p>
                    <Link
                        href="/admin/blog/create"
                        className="mt-3 inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                    >
                        Tulis artikel pertama
                    </Link>
                </div>
            ) : (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {posts.map((post) => {
                        const published = post.published_at !== null;

                        return (
                            <li
                                key={post.id}
                                className="group relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400/40"
                            >
                                <div
                                    aria-hidden="true"
                                    className="pointer-events-none absolute -top-14 -right-10 size-28 rounded-full bg-amber-300/10 blur-2xl transition group-hover:bg-amber-300/20"
                                />

                                <div className="relative flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0 space-y-1.5">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h2 className="text-base font-semibold tracking-tight">{post.title}</h2>
                                            <span
                                                className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                                                    published
                                                        ? 'bg-teal-700/10 text-teal-800 dark:bg-teal-400/15 dark:text-teal-300'
                                                        : 'bg-stone-500/10 text-stone-700 dark:bg-zinc-400/15 dark:text-zinc-300'
                                                }`}
                                            >
                                                {published ? 'Terbit' : 'Draft'}
                                            </span>
                                        </div>
                                        <p className="text-sm text-stone-600 dark:text-zinc-400">
                                            {post.topics.join(', ')} &middot; {post.reading_minutes} menit baca
                                        </p>
                                        <p className="text-xs text-stone-500 dark:text-zinc-500">
                                            {published ? formatDate(post.published_at) : 'Belum diterbitkan'}
                                        </p>
                                    </div>
                                </div>

                                <p className="relative mt-4 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                    {post.excerpt}
                                </p>

                                <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4 dark:border-zinc-800">
                                    <Link
                                        href={`/admin/blog/${post.slug}/edit`}
                                        className="inline-flex items-center justify-center rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-stone-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                                    >
                                        Ubah
                                    </Link>
                                    {published && (
                                        <Link
                                            href={`/blog/${post.slug}`}
                                            className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                                        >
                                            Lihat
                                        </Link>
                                    )}
                                    <DeleteButton url={`/admin/blog/${post.slug}`} itemLabel="tulisan ini" />
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </AdminLayout>
    );
}
