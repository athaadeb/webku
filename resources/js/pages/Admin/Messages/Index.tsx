import { DeleteButton } from '@/components/AdminDeleteButton';
import { AdminLayout } from '@/layouts/AdminLayout';
import { formatDate } from '@/lib/format';

interface ContactMessage {
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    created_at: string;
}

interface MessagesIndexProps {
    messages: ContactMessage[];
}

export default function MessagesIndex({ messages }: MessagesIndexProps) {
    return (
        <AdminLayout title="Pesan Kontak" description="Pesan yang dikirim pengunjung lewat formulir kontak.">
            {messages.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm text-stone-600 dark:text-zinc-400">Belum ada pesan masuk.</p>
                </div>
            ) : (
                <ul className="space-y-4">
                    {messages.map((message) => (
                        <li
                            key={message.id}
                            className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-14 -right-10 size-28 rounded-full bg-rose-400/10 blur-2xl"
                            />

                            <div className="relative flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0 space-y-1">
                                    <h2 className="text-base font-semibold tracking-tight">{message.subject}</h2>
                                    <p className="text-sm text-stone-600 dark:text-zinc-400">
                                        <span className="font-medium text-stone-800 dark:text-zinc-200">
                                            {message.name}
                                        </span>{' '}
                                        &middot;{' '}
                                        <a
                                            href={`mailto:${message.email}`}
                                            className="text-teal-700 hover:underline dark:text-teal-400"
                                        >
                                            {message.email}
                                        </a>
                                    </p>
                                    <p className="text-xs text-stone-500 dark:text-zinc-500">
                                        {formatDate(message.created_at)}
                                    </p>
                                </div>
                                <DeleteButton url={`/admin/pesan/${message.id}`} itemLabel="pesan ini" />
                            </div>

                            <p className="relative mt-4 rounded-xl bg-stone-100/80 px-4 py-3 text-sm whitespace-pre-line text-stone-700 dark:bg-zinc-950/60 dark:text-zinc-300">
                                {message.message}
                            </p>

                            <a
                                href={`mailto:${message.email}?subject=Re: ${message.subject}`}
                                className="relative mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                            >
                                Balas lewat email
                                <span aria-hidden="true">&rarr;</span>
                            </a>
                        </li>
                    ))}
                </ul>
            )}
        </AdminLayout>
    );
}
