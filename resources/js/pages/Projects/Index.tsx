import { useEffect, useMemo, useState } from 'react';

import { ProjectCard } from '@/components/ProjectCard';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import type { Project } from '@/types/portfolio';

interface ProjectsIndexProps {
    projects: Project[];
}

export default function ProjectsIndex({ projects }: ProjectsIndexProps) {
    const [selectedCategory, setSelectedCategory] = useState<string>('Semua');

    const categories = useMemo(
        () => ['Semua', ...Array.from(new Set(projects.map((project) => project.category)))],
        [projects],
    );

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const fromQuery = params.get('kategori');
        if (fromQuery && categories.includes(fromQuery)) {
            setSelectedCategory(fromQuery);
        } else {
            setSelectedCategory('Semua');
        }
    }, [categories]);

    const filteredProjects = useMemo(
        () =>
            selectedCategory === 'Semua'
                ? projects
                : projects.filter((project) => project.category === selectedCategory),
        [projects, selectedCategory],
    );

    function selectCategory(category: string) {
        setSelectedCategory(category);
        const url = new URL(window.location.href);
        if (category === 'Semua') {
            url.searchParams.delete('kategori');
        } else {
            url.searchParams.set('kategori', category);
        }
        window.history.replaceState({}, '', url.toString());
    }

    return (
        <PortfolioLayout>
            <div className="space-y-8">
                <header className="space-y-3">
                    <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
                        Portofolio
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl dark:text-zinc-100">
                        Proyek &amp; Karya Belajar
                    </h1>
                    <p className="max-w-2xl text-base leading-relaxed text-stone-600 dark:text-zinc-400">
                        Kumpulan proyek tugas sekolah, kegiatan kelompok, dan latihan mandiri yang saya kerjakan
                        menggunakan Canva, Python dasar, presentasi, dan bahasa Inggris.
                    </p>
                </header>

                {categories.length > 1 && (
                    <div role="group" aria-label="Filter kategori proyek" className="flex flex-wrap gap-2">
                        {categories.map((category) => {
                            const active = selectedCategory === category;
                            const count =
                                category === 'Semua'
                                    ? projects.length
                                    : projects.filter((project) => project.category === category).length;

                            return (
                                <button
                                    key={category}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => selectCategory(category)}
                                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                        active
                                            ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-zinc-950'
                                            : 'border border-stone-200 bg-white text-stone-700 hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400'
                                    }`}
                                >
                                    <span>{category}</span>
                                    <span
                                        className={`rounded-full px-1.5 py-0.5 text-[10px] ${active ? 'bg-white/20 text-white dark:bg-zinc-950/20 dark:text-zinc-950' : 'bg-stone-100 text-stone-600 dark:bg-zinc-800 dark:text-zinc-300'}`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}

                {filteredProjects.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {filteredProjects.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                ) : (
                    <p className="rounded-xl border border-stone-200 bg-white p-6 text-sm text-stone-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                        Tidak ada proyek pada kategori ini.
                    </p>
                )}
            </div>
        </PortfolioLayout>
    );
}
