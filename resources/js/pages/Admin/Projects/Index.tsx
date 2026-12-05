import { Link } from '@inertiajs/react';

import { DeleteButton } from '@/components/AdminDeleteButton';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Project } from '@/types/portfolio';

interface ProjectsIndexProps {
    projects: Project[];
}

export default function ProjectsIndex({ projects }: ProjectsIndexProps) {
    return (
        <AdminLayout
            title="Kelola Proyek"
            description="Tambah, ubah, dan hapus proyek yang tampil di halaman portofolio."
            actions={
                <Link
                    href="/admin/proyek/create"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                >
                    <span aria-hidden="true">+</span>
                    Tambah proyek
                </Link>
            }
        >
            {projects.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm text-stone-600 dark:text-zinc-400">Belum ada proyek.</p>
                    <Link
                        href="/admin/proyek/create"
                        className="mt-3 inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                    >
                        Tambah proyek pertama
                    </Link>
                </div>
            ) : (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {projects.map((project) => (
                        <li
                            key={project.id}
                            className="group relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400/40"
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-14 -right-10 size-28 rounded-full bg-teal-400/10 blur-2xl transition group-hover:bg-teal-400/20"
                            />

                            <div className="relative flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0 space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base font-semibold tracking-tight">{project.title}</h2>
                                        {project.is_featured && (
                                            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
                                                Unggulan
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-stone-600 dark:text-zinc-400">
                                        {project.category} &middot; {project.role}
                                    </p>
                                    <p className="font-mono text-xs text-stone-500 dark:text-zinc-500">
                                        /proyek/{project.slug}
                                    </p>
                                </div>

                                <span className="rounded-full bg-stone-500/10 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-zinc-400/15 dark:text-zinc-300">
                                    Urutan {project.sort_order}
                                </span>
                            </div>

                            <p className="relative mt-4 line-clamp-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                {project.summary}
                            </p>

                            <div className="relative mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4 dark:border-zinc-800">
                                <Link
                                    href={`/admin/proyek/${project.slug}/edit`}
                                    className="inline-flex items-center justify-center rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-stone-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                                >
                                    Ubah
                                </Link>
                                <Link
                                    href={`/proyek/${project.slug}`}
                                    className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                                >
                                    Lihat
                                </Link>
                                <DeleteButton url={`/admin/proyek/${project.slug}`} itemLabel="proyek ini" />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </AdminLayout>
    );
}
