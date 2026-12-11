import { Link, router } from '@inertiajs/react';
import { useState } from 'react';

import { DeleteButton } from '@/components/AdminDeleteButton';
import { AdminLayout } from '@/layouts/AdminLayout';

interface MailAccount {
    id: number;
    name: string;
    email: string;
}

interface InboxMessage {
    uid: number;
    subject: string;
    from: string;
    date: string;
    seen: boolean;
}

interface FolderInfo {
    slug: string;
    label: string;
}

interface EmailIndexProps {
    account: MailAccount | null;
    messages: InboxMessage[];
    error: string | null;
    folder?: FolderInfo;
}

export default function EmailIndex({
    account,
    messages,
    error,
    folder = { slug: 'kotak-masuk', label: 'Kotak Masuk' },
}: EmailIndexProps) {
    const [refreshing, setRefreshing] = useState(false);

    function messageUrl(uid: number): string {
        return folder.slug === 'kotak-masuk' ? `/admin/email/${uid}` : `/admin/email/${folder.slug}/${uid}`;
    }

    function handleRefresh() {
        setRefreshing(true);
        router.reload({
            only: ['messages', 'error'],
            onFinish: () => setRefreshing(false),
        });
    }

    return (
        <AdminLayout
            title={`Email · ${folder.label}`}
            description={
                account
                    ? `${folder.label} ${account.name} (${account.email}), dibaca lewat IMAP.`
                    : 'Hubungkan kotak masuk email Anda terlebih dahulu.'
            }
            actions={
                <>
                    {account && (
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={refreshing}
                            className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                        >
                            {refreshing ? 'Memuat...' : 'Refresh'}
                        </button>
                    )}
                    <Link
                        href="/admin/email/tulis"
                        className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                    >
                        Tulis baru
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
                <section className="space-y-4">
                    <header className="flex items-center justify-between gap-3">
                        <h2 className="text-base font-semibold tracking-tight">{folder.label}</h2>
                        <span className="text-xs text-stone-500 dark:text-zinc-500">
                            {messages.length} email terbaru
                        </span>
                    </header>

                    {error && (
                        <div
                            role="alert"
                            className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                        >
                            Gagal membaca folder {folder.label}: {error}
                        </div>
                    )}

                    {messages.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
                            <p className="text-sm text-stone-600 dark:text-zinc-400">
                                Folder {folder.label} masih kosong.
                            </p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-stone-200/80 overflow-hidden rounded-2xl border border-stone-200/80 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
                            {messages.map((message) => {
                                const url = messageUrl(message.uid);

                                return (
                                    <li key={message.uid}>
                                        <div className="flex flex-wrap items-center gap-3 px-4 py-3 transition hover:bg-stone-50 dark:hover:bg-zinc-950/60">
                                            <span
                                                aria-hidden="true"
                                                className={`size-2 shrink-0 rounded-full ${
                                                    message.seen
                                                        ? 'bg-stone-300 dark:bg-zinc-700'
                                                        : 'bg-teal-600 dark:bg-teal-400'
                                                }`}
                                            />
                                            <Link href={url} className="min-w-0 flex-1 space-y-0.5">
                                                <span
                                                    className={`block truncate text-sm ${
                                                        message.seen
                                                            ? 'text-stone-700 dark:text-zinc-300'
                                                            : 'font-semibold text-stone-900 dark:text-zinc-100'
                                                    }`}
                                                >
                                                    {message.subject}
                                                </span>
                                                <span className="block truncate text-xs text-stone-500 dark:text-zinc-500">
                                                    {message.from}
                                                </span>
                                            </Link>
                                            <span className="shrink-0 text-xs text-stone-500 dark:text-zinc-500">
                                                {message.date}
                                            </span>
                                            <DeleteButton url={url} itemLabel="email ini" />
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </section>
            )}
        </AdminLayout>
    );
}
