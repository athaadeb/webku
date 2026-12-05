import { Link } from '@inertiajs/react';

import type { Project } from '@/types/portfolio';

interface ProjectCardProps {
    project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
    return (
        <article className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-6 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400/40">
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-16 -right-12 size-32 rounded-full bg-teal-400/10 blur-2xl transition group-hover:bg-teal-400/20"
            />

            <div className="relative">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded-full bg-teal-700/10 px-2.5 py-0.5 text-xs font-medium text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                        {project.category}
                    </span>
                    <span className="text-xs text-stone-500 dark:text-zinc-400">{project.role}</span>
                </div>

                <h3 className="mt-4 text-lg font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                    <Link
                        href={`/proyek/${project.slug}`}
                        prefetch
                        className="transition group-hover:text-teal-700 dark:group-hover:text-teal-400"
                    >
                        {project.title}
                    </Link>
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">{project.summary}</p>
            </div>

            <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4 dark:border-zinc-800/80">
                <ul className="flex flex-wrap gap-1.5" aria-label="Perangkat yang digunakan">
                    {project.tools.map((tool) => (
                        <li
                            key={tool}
                            className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700 dark:bg-zinc-800 dark:text-zinc-300"
                        >
                            {tool}
                        </li>
                    ))}
                </ul>

                <Link
                    href={`/proyek/${project.slug}`}
                    prefetch
                    className="text-xs font-semibold text-teal-700 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                >
                    Detail &rarr;
                </Link>
            </div>
        </article>
    );
}
