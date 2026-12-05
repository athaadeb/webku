import { Link, useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { MarkdownEditor } from '@/components/MarkdownEditor';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Post } from '@/types/portfolio';

interface PostFormProps {
    post?: Post | null;
}

interface TextFieldProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    hint?: string;
    type?: 'text' | 'number';
    onChange: (value: string) => void;
}

function TextField({ id, label, value, error, hint, type = 'text', onChange }: TextFieldProps) {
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

interface TextAreaProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    rows?: number;
    onChange: (value: string) => void;
}

function TextArea({ id, label, value, error, rows = 4, onChange }: TextAreaProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <textarea
                id={id}
                name={id}
                rows={rows}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

export default function PostForm({ post }: PostFormProps) {
    const {
        data,
        setData,
        post: submitPost,
        put,
        processing,
        errors,
    } = useForm({
        title: post?.title ?? '',
        slug: post?.slug ?? '',
        topic: post?.topic ?? '',
        excerpt: post?.excerpt ?? '',
        body: post?.body ?? '',
        reading_minutes: post?.reading_minutes ?? 3,
        status: post?.published_at ? 'published' : 'draft',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (post) {
            put(`/admin/blog/${post.slug}`);
        } else {
            submitPost('/admin/blog');
        }
    }

    return (
        <AdminLayout
            title={post ? 'Ubah Tulisan' : 'Tambah Tulisan'}
            description={post ? 'Perbarui isi dan status tulisan.' : 'Tulis artikel baru untuk blog.'}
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
                        hint="Dipakai di URL, misal: belajar-presentasi-canva"
                        onChange={(value) => setData('slug', value)}
                    />
                    <TextField
                        id="topic"
                        label="Topik"
                        value={data.topic}
                        error={errors.topic}
                        onChange={(value) => setData('topic', value)}
                    />
                    <TextField
                        id="reading_minutes"
                        label="Waktu baca (menit)"
                        type="number"
                        value={String(data.reading_minutes)}
                        error={errors.reading_minutes}
                        onChange={(value) => setData('reading_minutes', Number(value))}
                    />
                </div>

                <TextArea
                    id="excerpt"
                    label="Ringkasan"
                    value={data.excerpt}
                    error={errors.excerpt}
                    rows={3}
                    onChange={(value) => setData('excerpt', value)}
                />

                <MarkdownEditor
                    id="body"
                    value={data.body}
                    error={errors.body}
                    onChange={(value) => setData('body', value)}
                />

                <div className="space-y-1.5">
                    <label htmlFor="status" className="block text-sm font-medium">
                        Status
                    </label>
                    <select
                        id="status"
                        name="status"
                        value={data.status}
                        onChange={(event) => setData('status', event.target.value)}
                        aria-invalid={Boolean(errors.status)}
                        aria-describedby={errors.status ? 'status-error' : undefined}
                        className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 sm:w-64 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                    >
                        <option value="draft">Draft</option>
                        <option value="published">Terbit</option>
                    </select>
                    {errors.status && (
                        <p id="status-error" className="text-xs font-medium text-red-600 dark:text-red-400">
                            {errors.status}
                        </p>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    <Link
                        href="/admin/blog"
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
