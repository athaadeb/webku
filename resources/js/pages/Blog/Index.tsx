import { useMemo, useState } from 'react';

import { PostCard } from '@/components/PostCard';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import type { Post } from '@/types/portfolio';

interface BlogIndexProps {
    posts: Post[];
}

export default function BlogIndex({ posts }: BlogIndexProps) {
    const [selectedTopic, setSelectedTopic] = useState<string>('Semua');

    const topics = useMemo(() => ['Semua', ...Array.from(new Set(posts.map((post) => post.topic)))], [posts]);

    const filteredPosts = useMemo(
        () => (selectedTopic === 'Semua' ? posts : posts.filter((post) => post.topic === selectedTopic)),
        [posts, selectedTopic],
    );

    return (
        <PortfolioLayout>
            <div className="space-y-8">
                <header className="space-y-3">
                    <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
                        Blog
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl dark:text-zinc-100">
                        Catatan &amp; Refleksi Belajar
                    </h1>
                    <p className="max-w-2xl text-base leading-relaxed text-stone-600 dark:text-zinc-400">
                        Tulisan singkat mengenai pengalaman belajar Python, desain slide dengan Canva, presentasi kelas,
                        kerja tim, dan latihan bahasa Inggris.
                    </p>
                </header>

                {topics.length > 1 && (
                    <div role="group" aria-label="Filter topik tulisan" className="flex flex-wrap gap-2">
                        {topics.map((topic) => {
                            const active = selectedTopic === topic;

                            return (
                                <button
                                    key={topic}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => setSelectedTopic(topic)}
                                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                        active
                                            ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-zinc-950'
                                            : 'border border-stone-200 bg-white text-stone-700 hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400'
                                    }`}
                                >
                                    {topic}
                                </button>
                            );
                        })}
                    </div>
                )}

                {filteredPosts.length > 0 ? (
                    <div className="space-y-4">
                        {filteredPosts.map((post) => (
                            <PostCard key={post.id} post={post} />
                        ))}
                    </div>
                ) : (
                    <p className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                        Belum ada tulisan pada topik ini.
                    </p>
                )}
            </div>
        </PortfolioLayout>
    );
}
