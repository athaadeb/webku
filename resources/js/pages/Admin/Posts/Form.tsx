import { Link, useForm } from '@inertiajs/react';
import { type FormEvent, type KeyboardEvent, useState } from 'react';

import { MarkdownEditor } from '@/components/MarkdownEditor';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { Post } from '@/types/portfolio';

interface PostFormProps {
    post?: Post | null;
    topic_options: string[];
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

interface TopicsFieldProps {
    value: string[];
    options: string[];
    error?: string;
    onChange: (value: string[]) => void;
}

function TopicsField({ value, options, error, onChange }: TopicsFieldProps) {
    const [query, setQuery] = useState('');

    function addTopic(raw: string) {
        const topic = raw.trim().replace(/,+$/, '');

        if (!topic || value.length >= 5) {
            setQuery('');
            return;
        }

        if (value.some((item) => item.toLowerCase() === topic.toLowerCase())) {
            setQuery('');
            return;
        }

        onChange([...value, topic]);
        setQuery('');
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            addTopic(query);
        } else if (event.key === 'Backspace' && query === '' && value.length > 0) {
            onChange(value.slice(0, -1));
        }
    }

    return (
        <div className="space-y-1.5 sm:col-span-2">
            <label htmlFor="topics" className="block text-sm font-medium">
                Topik
            </label>
            <div
                className={`flex flex-wrap items-center gap-2 rounded-lg border bg-stone-50 px-3 py-2 dark:bg-zinc-950 ${
                    error ? 'border-red-400 dark:border-red-500' : 'border-stone-300 dark:border-zinc-700'
                }`}
            >
                {value.map((topic) => (
                    <span
                        key={topic}
                        className="inline-flex items-center gap-1.5 rounded-full bg-teal-700/10 px-2.5 py-1 text-xs font-medium text-teal-800 dark:bg-teal-400/15 dark:text-teal-300"
                    >
                        {topic}
                        <button
                            type="button"
                            aria-label={`Hapus topik ${topic}`}
                            onClick={() => onChange(value.filter((item) => item !== topic))}
                            className="text-teal-700/70 transition hover:text-teal-900 dark:text-teal-300/70 dark:hover:text-teal-100"
                        >
                            &times;
                        </button>
                    </span>
                ))}
                <input
                    id="topics"
                    name="topics"
                    list="post-topic-options"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={() => addTopic(query)}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'topics-error' : 'topics-hint'}
                    placeholder={value.length >= 5 ? 'Maksimal 5 topik' : 'Cari atau buat topik baru...'}
                    disabled={value.length >= 5}
                    className="min-w-40 flex-1 bg-transparent py-1 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none disabled:cursor-not-allowed dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
                <datalist id="post-topic-options">
                    {options.map((option) => (
                        <option key={option} value={option} />
                    ))}
                </datalist>
            </div>
            <p id="topics-hint" className="text-xs text-stone-500 dark:text-zinc-500">
                Tekan Enter atau koma untuk menambah. Topik baru otomatis dibuat.
            </p>
            {error && (
                <p id="topics-error" className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

export default function PostForm({ post, topic_options }: PostFormProps) {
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
        topics: post?.topics ?? [],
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
                        id="reading_minutes"
                        label="Waktu baca (menit)"
                        type="number"
                        value={String(data.reading_minutes)}
                        error={errors.reading_minutes}
                        onChange={(value) => setData('reading_minutes', Number(value))}
                    />
                </div>

                <TopicsField
                    value={data.topics}
                    options={topic_options}
                    error={errors.topics}
                    onChange={(value) => setData('topics', value)}
                />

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
