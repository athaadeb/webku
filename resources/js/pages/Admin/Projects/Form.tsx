import { Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { MarkdownEditor } from '@/components/MarkdownEditor';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Project } from '@/types/portfolio';

interface ProjectFormProps {
    project?: Project | null;
}

interface TextFieldProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    hint?: string;
    placeholder?: string;
    type?: 'text' | 'number' | 'url';
    onChange: (value: string) => void;
}

function TextField({ id, label, value, error, hint, placeholder, type = 'text', onChange }: TextFieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <input
                id={id}
                name={id}
                type={type}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                placeholder={placeholder}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            {hint && !error && <p className="text-xs text-stone-500 dark:text-zinc-500">{hint}</p>}
            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

export default function ProjectForm({ project }: ProjectFormProps) {
    const { data, setData, post, put, processing, errors } = useForm({
        title: project?.title ?? '',
        slug: project?.slug ?? '',
        category: project?.category ?? '',
        summary: project?.summary ?? '',
        description: project?.description ?? '',
        role: project?.role ?? '',
        tools: project?.tools.join(', ') ?? '',
        project_url: project?.project_url ?? '',
        is_featured: project?.is_featured ?? false,
        sort_order: project?.sort_order ?? 0,
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (project) {
            put(`/admin/proyek/${project.slug}`);
        } else {
            post('/admin/proyek');
        }
    }

    return (
        <AdminLayout
            title={project ? 'Ubah Proyek' : 'Tambah Proyek'}
            description={project ? 'Perbarui informasi proyek.' : 'Tambahkan proyek baru ke portofolio.'}
        >
            <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-5 rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900"
            >
                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        id="title"
                        label="Judul"
                        value={data.title}
                        error={errors.title}
                        onChange={(value) => setData('title', value)}
                    />
                    <TextField
                        id="slug"
                        label="Slug"
                        value={data.slug}
                        error={errors.slug}
                        hint="Dipakai di URL, misal: deck-presentasi-sekolah"
                        onChange={(value) => setData('slug', value)}
                    />
                    <TextField
                        id="category"
                        label="Kategori"
                        value={data.category}
                        error={errors.category}
                        onChange={(value) => setData('category', value)}
                    />
                    <TextField
                        id="role"
                        label="Peran"
                        value={data.role}
                        error={errors.role}
                        onChange={(value) => setData('role', value)}
                    />
                </div>

                <TextField
                    id="summary"
                    label="Ringkasan"
                    value={data.summary}
                    error={errors.summary}
                    onChange={(value) => setData('summary', value)}
                />

                <MarkdownEditor
                    id="description"
                    value={data.description}
                    error={errors.description}
                    onChange={(value) => setData('description', value)}
                />

                <div className="grid gap-5 sm:grid-cols-2">
                    <TextField
                        id="tools"
                        label="Tools"
                        value={data.tools}
                        error={errors.tools}
                        hint="Pisahkan dengan koma, misal: Canva, Presentasi, Kerja Tim"
                        onChange={(value) => setData('tools', value)}
                    />
                    <TextField
                        id="project_url"
                        label="URL Proyek (opsional)"
                        type="url"
                        value={data.project_url}
                        error={errors.project_url}
                        placeholder="https://contoh.com/proyek"
                        onChange={(value) => setData('project_url', value)}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-6">
                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            name="is_featured"
                            checked={data.is_featured}
                            onChange={(event) => setData('is_featured', event.target.checked)}
                            className="size-4 rounded border-stone-300 text-teal-700 dark:border-zinc-700"
                        />
                        Tampilkan sebagai proyek unggulan
                    </label>

                    <div className="flex items-center gap-2">
                        <label htmlFor="sort_order" className="text-sm font-medium">
                            Urutan
                        </label>
                        <input
                            id="sort_order"
                            name="sort_order"
                            type="number"
                            value={data.sort_order}
                            onChange={(event) => setData('sort_order', Number(event.target.value))}
                            className="w-24 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                        />
                        {errors.sort_order && (
                            <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.sort_order}</p>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <Link
                        href="/admin/proyek"
                        className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
