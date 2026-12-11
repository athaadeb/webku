import { Link } from '@inertiajs/react';

import { EnglishStudyClubDemo } from '@/components/EnglishStudyClubDemo';
import { PointerReflexGame } from '@/components/PointerReflexGame';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import { Markdown } from '@/lib/markdown';
import type { Project } from '@/types/portfolio';

interface ProjectsShowProps {
    project: Project;
    relatedProjects: Project[];
}

export default function ProjectsShow({ project, relatedProjects }: ProjectsShowProps) {
    return (
        <PortfolioLayout>
            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-12">
                <article className="min-w-0 space-y-8">
                    <nav aria-label="Breadcrumb">
                        <Link
                            href="/proyek"
                            prefetch
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                        >
                            <span aria-hidden="true">&larr;</span>
                            <span>Kembali ke daftar proyek</span>
                        </Link>
                    </nav>

                    <header className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-16 -right-12 size-40 rounded-full bg-amber-300/20 blur-3xl"
                        />

                        <div className="relative space-y-5">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded-full bg-teal-700/10 px-3 py-1 font-medium text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                                    {project.category}
                                </span>
                                <span className="text-stone-500 dark:text-zinc-400">Peran: {project.role}</span>
                            </div>

                            <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl lg:text-5xl dark:text-zinc-100">
                                {project.title}
                            </h1>

                            <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg dark:text-zinc-400">
                                {project.summary}
                            </p>

                            <ul className="flex flex-wrap gap-2 pt-1" aria-label="Perangkat dan keahlian terkait">
                                {project.tools.map((tool) => (
                                    <li
                                        key={tool}
                                        className="rounded-md bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-zinc-800 dark:text-zinc-300"
                                    >
                                        {tool}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </header>

                    {project.slug === 'english-study-club-flashcard-quiz' && <EnglishStudyClubDemo />}
                    {project.slug === 'mini-game-tangkap-target' && <PointerReflexGame />}

                    <Markdown
                        content={project.description}
                        className="space-y-4 text-base leading-relaxed text-stone-700 sm:text-[1.0625rem] dark:text-zinc-300"
                    />

                    <footer className="flex flex-wrap items-center gap-3 border-t border-stone-200/80 pt-6 dark:border-zinc-800">
                        <Link
                            href="/proyek"
                            prefetch
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                        >
                            <span aria-hidden="true">&larr;</span>
                            <span>Kembali ke daftar proyek</span>
                        </Link>
                        <Link
                            href="/kontak"
                            prefetch
                            className="inline-flex items-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                        >
                            Diskusikan proyek ini
                        </Link>
                    </footer>
                </article>

                <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
                    <div className="rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                            Detail proyek
                        </p>

                        <dl className="mt-3 space-y-2 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-stone-500 dark:text-zinc-500">Kategori</dt>
                                <dd className="font-medium text-stone-800 dark:text-zinc-200">{project.category}</dd>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                                <dt className="text-stone-500 dark:text-zinc-500">Peran</dt>
                                <dd className="text-right font-medium text-stone-800 dark:text-zinc-200">
                                    {project.role}
                                </dd>
                            </div>
                        </dl>

                        <div className="mt-4 border-t border-stone-100 pt-4 dark:border-zinc-800">
                            <p className="text-xs text-stone-500 dark:text-zinc-500">Tools</p>
                            <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tools proyek">
                                {project.tools.map((tool) => (
                                    <li
                                        key={tool}
                                        className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:bg-zinc-800 dark:text-zinc-300"
                                    >
                                        {tool}
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {project.project_url && (
                            <div className="mt-4 border-t border-stone-100 pt-4 dark:border-zinc-800">
                                <a
                                    href={project.project_url}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                                >
                                    Buka tautan proyek
                                    <span aria-hidden="true">&#8599;</span>
                                </a>
                            </div>
                        )}
                    </div>

                    {relatedProjects.length > 0 && (
                        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                            <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                                Proyek lain
                            </p>
                            <ul className="mt-3 space-y-3">
                                {relatedProjects.map((related) => (
                                    <li key={related.id}>
                                        <Link href={`/proyek/${related.slug}`} prefetch className="group block">
                                            <p className="text-sm leading-snug font-medium text-stone-900 transition group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-400">
                                                {related.title}
                                            </p>
                                            <p className="mt-0.5 text-xs text-stone-500 dark:text-zinc-500">
                                                {related.category}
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
                        <p className="relative mt-2 text-lg font-semibold tracking-tight">
                            Tertarik dengan proyek ini?
                        </p>
                        <p className="relative mt-1 text-sm leading-relaxed text-teal-50/80">
                            Diskusikan ide, revisi, atau versi lanjutannya bersama saya.
                        </p>
                        <Link
                            href="/kontak"
                            prefetch
                            className="relative mt-3 inline-flex items-center justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-stone-900 transition hover:bg-stone-100"
                        >
                            Mulai diskusi
                        </Link>
                    </div>
                </aside>
            </div>
        </PortfolioLayout>
    );
}
