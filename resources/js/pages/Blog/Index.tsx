import { Link } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

import { PostCard } from '@/components/PostCard';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import { topicSlug } from '@/lib/format';
import type { Post } from '@/types/portfolio';

interface BlogIndexProps {
    posts: Post[];
    activeTopic?: string | null;
}

export default function BlogIndex({ posts, activeTopic = null }: BlogIndexProps) {
    const [selectedTopic, setSelectedTopic] = useState<string>(activeTopic ?? 'Semua');

    const topics = useMemo(() => ['Semua', ...Array.from(new Set(posts.flatMap((post) => post.topics)))], [posts]);

    useEffect(() => {
        if (activeTopic) {
            setSelectedTopic(activeTopic);
            return;
        }

        const params = new URLSearchParams(window.location.search);
        const fromQuery = params.get('topik');
        if (fromQuery && topics.includes(fromQuery)) {
            setSelectedTopic(fromQuery);
        } else {
            setSelectedTopic('Semua');
        }
    }, [activeTopic, topics]);

    const filteredPosts = useMemo(
        () => (selectedTopic === 'Semua' ? posts : posts.filter((post) => post.topics.includes(selectedTopic))),
        [posts, selectedTopic],
    );

    return (
        <PortfolioLayout>
            <div className="space-y-8">
                <header className="space-y-3">
                    <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
                        {activeTopic ? `Blog · Topik ${activeTopic}` : 'Blog'}
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl dark:text-zinc-100">
                        {activeTopic ? `Topik: ${activeTopic}` : 'Catatan & Refleksi Belajar'}
                    </h1>
                    <p className="max-w-2xl text-base leading-relaxed text-stone-600 dark:text-zinc-400">
                        {activeTopic
                            ? `Kumpulan tulisan dan catatan belajar seputar ${activeTopic}.`
                            : 'Tulisan singkat mengenai pengalaman belajar Python, desain slide dengan Canva, presentasi kelas, kerja tim, dan latihan bahasa Inggris.'}
                    </p>
                </header>

                {topics.length > 1 && (
                    <nav aria-label="Filter topik tulisan" className="flex flex-wrap gap-2">
                        {topics.map((topic) => {
                            const active = selectedTopic === topic;
                            const count =
                                topic === 'Semua'
                                    ? posts.length
                                    : posts.filter((post) => post.topics.includes(topic)).length;
                            const href = topic === 'Semua' ? '/blog' : `/blog/topik/${topicSlug(topic)}`;

                            return (
                                <Link
                                    key={topic}
                                    href={href}
                                    aria-current={active ? 'page' : undefined}
                                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                        active
                                            ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-zinc-950'
                                            : 'border border-stone-200 bg-white text-stone-700 hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400'
                                    }`}
                                >
                                    <span>{topic}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-white/20 text-white dark:bg-zinc-950/20 dark:text-zinc-950' : 'bg-stone-100 text-stone-500 dark:bg-zinc-800 dark:text-zinc-400'}`}
                                    >
                                        {count}
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>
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
