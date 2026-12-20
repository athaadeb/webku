import { Link } from '@inertiajs/react';
import { useState } from 'react';

import { PortfolioLayout } from '@/layouts/PortfolioLayout';

interface HackingUser {
    id: number;
    name: string;
    hacking_level: number | null;
}

interface ChallengeItem {
    id: number;
    level: number;
    title: string;
    description: string;
    difficulty: string;
    tags: string[];
    target_score: number;
    time_limit: number;
}

interface HackingIndexProps {
    user: HackingUser;
    levels: ChallengeItem[];
    next_level: number | null;
    completed_ids: number[];
    total_score: number;
}

export default function HackingIndex({ user, levels, next_level, completed_ids, total_score }: HackingIndexProps) {
    const [difficultyFilter, setDifficultyFilter] = useState<
        'Semua' | 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
    >('Semua');
    const completedSet = new Set(completed_ids);

    const filteredLevels =
        difficultyFilter === 'Semua' ? levels : levels.filter((level) => level.difficulty === difficultyFilter);

    const currentLevel = user.hacking_level ?? 0;
    const progressPercent = levels.length > 0 ? Math.round((completed_ids.length / levels.length) * 100) : 0;

    return (
        <PortfolioLayout>
            <section className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 sm:py-14">
                <header className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <Link
                                href="/dasbor"
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
                            >
                                <span aria-hidden="true">&larr;</span>
                                Kembali ke Dasbor
                            </Link>
                            <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-zinc-100">
                                Hacking Challenge
                            </h1>
                            <p className="max-w-2xl text-sm text-stone-600 dark:text-zinc-400">
                                Latih perintah Linux, scripting, crypto, forensik, dan web security lewat tantangan
                                interaktif bertahap. Beberapa level punya lab terpisah yang bisa dibuka di tab baru.
                            </p>
                        </div>

                        {next_level && (
                            <Link
                                href={`/hacking/challenge/${next_level}`}
                                className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                            >
                                Lanjut Level Berikutnya &rarr;
                            </Link>
                        )}
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                        <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                            <p className="text-xs font-medium text-stone-600 dark:text-zinc-400">Level Saat Ini</p>
                            <p className="mt-1 text-2xl font-semibold text-stone-900 dark:text-zinc-100">
                                Level {currentLevel}
                            </p>
                        </div>
                        <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                            <p className="text-xs font-medium text-stone-600 dark:text-zinc-400">Tantangan Selesai</p>
                            <p className="mt-1 text-2xl font-semibold text-stone-900 dark:text-zinc-100">
                                {completed_ids.length} / {levels.length}{' '}
                                <span className="text-sm font-normal text-stone-600 dark:text-zinc-400">
                                    ({progressPercent}%)
                                </span>
                            </p>
                        </div>
                        <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                            <p className="text-xs font-medium text-stone-600 dark:text-zinc-400">Total Poin</p>
                            <p className="mt-1 text-2xl font-semibold text-teal-700 dark:text-teal-400">
                                {total_score} pts
                            </p>
                        </div>
                    </div>
                </header>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-2">
                        {(['Semua', 'Beginner', 'Intermediate', 'Advanced', 'Expert'] as const).map((filter) => {
                            const active = difficultyFilter === filter;
                            return (
                                <button
                                    key={filter}
                                    type="button"
                                    onClick={() => setDifficultyFilter(filter)}
                                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                        active
                                            ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-zinc-950'
                                            : 'border border-stone-200 bg-white text-stone-700 hover:border-teal-700/40 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
                                    }`}
                                >
                                    {filter}
                                </button>
                            );
                        })}
                    </div>
                    <span className="text-xs text-stone-600 dark:text-zinc-400">
                        Menampilkan {filteredLevels.length} tantangan
                    </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredLevels.map((challenge) => {
                        const done = completedSet.has(challenge.id);

                        return (
                            <Link
                                key={challenge.id}
                                href={`/hacking/challenge/${challenge.id}`}
                                className="group flex flex-col justify-between rounded-2xl border border-stone-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400/40"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs font-semibold text-stone-600 dark:text-zinc-400">
                                            LEVEL {String(challenge.level).padStart(2, '0')}
                                        </span>
                                        {done ? (
                                            <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                                                Selesai
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-zinc-800 dark:text-zinc-300">
                                                {challenge.difficulty}
                                            </span>
                                        )}
                                    </div>

                                    <h2 className="text-base font-semibold text-stone-900 transition group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
                                        {challenge.title}
                                    </h2>

                                    <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                        {challenge.description}
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs dark:border-zinc-800">
                                    <span className="text-stone-600 dark:text-zinc-400">
                                        {challenge.target_score} pts · {challenge.time_limit}d
                                    </span>
                                    <span className="font-semibold text-teal-700 dark:text-teal-400">
                                        {done ? 'Main lagi' : 'Mulai'} &rarr;
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </section>
        </PortfolioLayout>
    );
}
