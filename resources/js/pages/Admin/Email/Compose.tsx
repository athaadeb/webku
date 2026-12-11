import { Link, useForm, usePage } from '@inertiajs/react';
import { type ChangeEvent, type FormEvent } from 'react';

import { MarkdownEditor } from '@/components/MarkdownEditor';
import { AdminLayout } from '@/layouts/AdminLayout';

interface MailAccount {
    id: number;
    name: string;
    email: string;
}

interface ComposeInitial {
    to: string;
    subject: string;
    body: string;
}

interface EmailComposeProps {
    account: MailAccount | null;
    initial?: ComposeInitial;
}

function initialQuery(url: string) {
    const query = new URLSearchParams(url.split('?')[1] ?? '');

    return {
        to: query.get('to') ?? '',
        subject: query.get('subject') ?? '',
    };
}

function formatBytes(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    const kb = bytes / 1024;
    if (kb < 1024) {
        return `${kb.toFixed(1)} KB`;
    }

    return `${(kb / 1024).toFixed(1)} MB`;
}

export default function EmailCompose({ account, initial }: EmailComposeProps) {
    const { url } = usePage();
    const query = initialQuery(url);
    const { data, setData, post, processing, errors, reset } = useForm<{
        to: string;
        subject: string;
        body: string;
        format: 'markdown' | 'plain';
        attachments: File[];
    }>({
        to: initial?.to || query.to,
        subject: initial?.subject || query.subject,
        body: initial?.body ?? '',
        format: 'markdown',
        attachments: [],
    });

    function handleFilesChange(event: ChangeEvent<HTMLInputElement>) {
        const selected = Array.from(event.target.files ?? []);
        if (selected.length === 0) {
            return;
        }

        setData('attachments', [...data.attachments, ...selected]);
        event.target.value = '';
    }

    function removeAttachment(index: number) {
        setData(
            'attachments',
            data.attachments.filter((_, itemIndex) => itemIndex !== index),
        );
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/admin/email/kirim', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => reset('to', 'subject', 'body', 'attachments'),
        });
    }

    return (
        <AdminLayout
            title="Tulis Email"
            description={
                account
                    ? `Kirim email dari ${account.name} (${account.email}).`
                    : 'Hubungkan kredensial email Anda terlebih dahulu.'
            }
            actions={
                <>
                    <Link
                        href="/admin/email/kotak-masuk"
                        className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                    >
                        Kotak masuk
                    </Link>
                    <Link
                        href="/admin/email/pengaturan"
                        className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                    >
                        Pengaturan email
                    </Link>
                </>
            }
        >
            {!account ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm text-stone-600 dark:text-zinc-400">Belum ada kredensial email tersimpan.</p>
                    <Link
                        href="/admin/email/pengaturan"
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
                    >
                        Isi kredensial email
                        <span aria-hidden="true">&rarr;</span>
                    </Link>
                </div>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5 rounded-2xl border border-stone-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
                >
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <label htmlFor="to" className="block text-sm font-medium">
                                Penerima
                            </label>
                            <input
                                id="to"
                                name="to"
                                type="email"
                                value={data.to}
                                onChange={(event) => setData('to', event.target.value)}
                                aria-invalid={Boolean(errors.to)}
                                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            {errors.to && (
                                <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.to}</p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label htmlFor="subject" className="block text-sm font-medium">
                                Subjek
                            </label>
                            <input
                                id="subject"
                                name="subject"
                                type="text"
                                value={data.subject}
                                onChange={(event) => setData('subject', event.target.value)}
                                aria-invalid={Boolean(errors.subject)}
                                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            {errors.subject && (
                                <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.subject}</p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-medium text-stone-600 dark:text-zinc-400">Format pengiriman</span>
                        <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-0.5 dark:bg-zinc-800">
                            <button
                                type="button"
                                onClick={() => setData('format', 'markdown')}
                                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                    data.format === 'markdown'
                                        ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                        : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                                }`}
                            >
                                Markdown (HTML + Teks)
                            </button>
                            <button
                                type="button"
                                onClick={() => setData('format', 'plain')}
                                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                    data.format === 'plain'
                                        ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                        : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                                }`}
                            >
                                Teks biasa
                            </button>
                        </div>
                    </div>

                    {data.format === 'markdown' ? (
                        <MarkdownEditor
                            id="body"
                            value={data.body}
                            error={errors.body}
                            onChange={(value) => setData('body', value)}
                        />
                    ) : (
                        <div className="space-y-1.5">
                            <label htmlFor="body" className="block text-sm font-medium">
                                Isi email
                            </label>
                            <textarea
                                id="body"
                                name="body"
                                rows={12}
                                value={data.body}
                                onChange={(event) => setData('body', event.target.value)}
                                aria-invalid={Boolean(errors.body)}
                                className="w-full rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm leading-relaxed dark:border-zinc-700 dark:bg-zinc-950"
                            />
                            {errors.body && (
                                <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.body}</p>
                            )}
                        </div>
                    )}

                    <div className="space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label htmlFor="attachments" className="block text-sm font-medium">
                                Lampiran
                            </label>
                            <span className="text-xs text-stone-500 dark:text-zinc-500">Maksimal 10 MB per file</span>
                        </div>
                        <input
                            id="attachments"
                            name="attachments"
                            type="file"
                            multiple
                            onChange={handleFilesChange}
                            className="block w-full cursor-pointer rounded-lg border border-dashed border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-600 file:mr-3 file:rounded-md file:border-0 file:bg-stone-200 file:px-3 file:py-1 file:text-xs file:font-medium file:text-stone-800 hover:file:bg-stone-300 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400 dark:file:bg-zinc-800 dark:file:text-zinc-200"
                        />
                        {errors.attachments && (
                            <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.attachments}</p>
                        )}

                        {data.attachments.length > 0 && (
                            <ul className="divide-y divide-stone-200/80 rounded-xl border border-stone-200/80 bg-stone-50/70 px-3.5 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/60">
                                {data.attachments.map((file, index) => (
                                    <li
                                        key={`${file.name}-${file.size}-${index}`}
                                        className="flex items-center justify-between gap-3 py-2 text-xs"
                                    >
                                        <span className="truncate font-medium text-stone-800 dark:text-zinc-200">
                                            {file.name}{' '}
                                            <span className="font-normal text-stone-500 dark:text-zinc-500">
                                                ({formatBytes(file.size)})
                                            </span>
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => removeAttachment(index)}
                                            className="shrink-0 font-medium text-red-600 hover:underline dark:text-red-400"
                                        >
                                            Hapus
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <div className="flex items-center justify-end">
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                        >
                            {processing ? 'Mengirim...' : 'Kirim email'}
                        </button>
                    </div>
                </form>
            )}
        </AdminLayout>
    );
}
