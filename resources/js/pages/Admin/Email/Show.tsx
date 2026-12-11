import { Link } from '@inertiajs/react';
import { useState } from 'react';

import { DeleteButton } from '@/components/AdminDeleteButton';
import { AdminLayout } from '@/layouts/AdminLayout';

interface MailAttachment {
    part_number: number;
    filename: string;
    mime_type: string;
    size: number;
}

interface MailMessage {
    uid: number;
    subject: string;
    from: string;
    to: string;
    date: string;
    body: string;
    html_body: string | null;
    attachments: MailAttachment[];
}

interface FolderInfo {
    slug: string;
    label: string;
}

interface EmailShowProps {
    message: MailMessage | null;
    error: string | null;
    folder?: FolderInfo;
}

function bareAddress(value: string): string {
    const match = value.match(/<([^>]+)>/);

    return (match?.[1] ?? value).trim();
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

export default function EmailShow({
    message,
    error,
    folder = { slug: 'kotak-masuk', label: 'Kotak Masuk' },
}: EmailShowProps) {
    const [viewMode, setViewMode] = useState<'html' | 'plain'>(message?.html_body ? 'html' : 'plain');
    const backUrl = folder.slug === 'kotak-masuk' ? '/admin/email' : `/admin/email/${folder.slug}`;

    if (!message) {
        return (
            <AdminLayout title="Baca Email">
                <div className="space-y-4">
                    {error && (
                        <div
                            role="alert"
                            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                        >
                            Gagal membuka email: {error}
                        </div>
                    )}
                    <Link
                        href={backUrl}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline dark:text-teal-400"
                    >
                        <span aria-hidden="true">&larr;</span>
                        Kembali ke {folder.label}
                    </Link>
                </div>
            </AdminLayout>
        );
    }

    const deleteUrl =
        folder.slug === 'kotak-masuk' ? `/admin/email/${message.uid}` : `/admin/email/${folder.slug}/${message.uid}`;

    const attachmentBaseUrl =
        folder.slug === 'kotak-masuk'
            ? `/admin/email/${message.uid}/lampiran`
            : `/admin/email/${folder.slug}/${message.uid}/lampiran`;

    const replyUrl = `/admin/email/tulis?reply_uid=${message.uid}&reply_folder=${encodeURIComponent(
        folder.slug,
    )}&to=${encodeURIComponent(bareAddress(message.from))}&subject=${encodeURIComponent(
        message.subject.startsWith('Re:') ? message.subject : `Re: ${message.subject}`,
    )}`;

    const showHtml = viewMode === 'html' && Boolean(message.html_body);

    return (
        <AdminLayout
            title={message.subject}
            description={`Dari ${message.from} pada ${message.date}`}
            actions={
                <>
                    <Link
                        href={backUrl}
                        className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                    >
                        Kembali
                    </Link>
                    <Link
                        href={replyUrl}
                        className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                    >
                        Balas
                    </Link>
                    <DeleteButton url={deleteUrl} itemLabel="email ini" />
                </>
            }
        >
            <div className="space-y-6">
                <article className="rounded-2xl border border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                    <header className="space-y-3 border-b border-stone-200/80 px-5 py-4 dark:border-zinc-800">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <h2 className="text-lg font-semibold tracking-tight">{message.subject}</h2>
                            {message.html_body && (
                                <div className="flex items-center gap-1 rounded-lg bg-stone-100 p-0.5 dark:bg-zinc-800">
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('html')}
                                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                            showHtml
                                                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                                : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                                        }`}
                                    >
                                        HTML
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewMode('plain')}
                                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                            !showHtml
                                                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                                : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                                        }`}
                                    >
                                        Teks
                                    </button>
                                </div>
                            )}
                        </div>
                        <dl className="grid gap-1 text-sm text-stone-600 sm:grid-cols-[5rem_1fr] dark:text-zinc-400">
                            <dt className="font-medium text-stone-800 dark:text-zinc-200">Dari</dt>
                            <dd className="break-words">{message.from}</dd>
                            <dt className="font-medium text-stone-800 dark:text-zinc-200">Kepada</dt>
                            <dd className="break-words">{message.to}</dd>
                            <dt className="font-medium text-stone-800 dark:text-zinc-200">Tanggal</dt>
                            <dd>{message.date}</dd>
                        </dl>
                    </header>

                    <div className="px-5 py-5">
                        {showHtml && message.html_body ? (
                            <iframe
                                title={message.subject}
                                sandbox=""
                                srcDoc={message.html_body}
                                className="h-[520px] w-full rounded-xl border border-stone-200/80 bg-white dark:border-zinc-800"
                            />
                        ) : (
                            <div className="text-sm leading-relaxed whitespace-pre-line text-stone-800 dark:text-zinc-200">
                                {message.body.trim() === '' ? (
                                    <p className="text-stone-500 dark:text-zinc-500">
                                        (Email tidak memiliki isi teks.)
                                    </p>
                                ) : (
                                    message.body
                                )}
                            </div>
                        )}
                    </div>
                </article>

                {message.attachments.length > 0 && (
                    <section className="space-y-3 rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                        <h3 className="text-sm font-semibold tracking-tight">
                            Lampiran ({message.attachments.length})
                        </h3>
                        <ul className="divide-y divide-stone-200/80 dark:divide-zinc-800">
                            {message.attachments.map((attachment) => {
                                const downloadUrl = `${attachmentBaseUrl}/${attachment.part_number}`;
                                const isImage =
                                    attachment.mime_type.startsWith('image/') &&
                                    attachment.mime_type !== 'image/svg+xml';
                                const canPreview = isImage || attachment.mime_type === 'application/pdf';
                                const inlineUrl = `${downloadUrl}?inline=1`;

                                return (
                                    <li
                                        key={attachment.part_number}
                                        className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                                    >
                                        <div className="flex min-w-0 flex-1 items-center gap-3">
                                            {isImage && (
                                                <a
                                                    href={inlineUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title={`Buka ${attachment.filename}`}
                                                    className="shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-stone-50 transition hover:opacity-85 dark:border-zinc-700 dark:bg-zinc-950"
                                                >
                                                    <img
                                                        src={inlineUrl}
                                                        alt={attachment.filename}
                                                        loading="lazy"
                                                        className="size-14 object-cover"
                                                    />
                                                </a>
                                            )}
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium text-stone-800 dark:text-zinc-200">
                                                    {attachment.filename}
                                                </p>
                                                <p className="text-xs text-stone-500 dark:text-zinc-500">
                                                    {attachment.mime_type} · {formatBytes(attachment.size)}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-2">
                                            {canPreview && (
                                                <a
                                                    href={inlineUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                                                >
                                                    Buka
                                                </a>
                                            )}
                                            <a
                                                href={downloadUrl}
                                                download={attachment.filename}
                                                className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                                            >
                                                Unduh
                                            </a>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                )}
            </div>
        </AdminLayout>
    );
}
