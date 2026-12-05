import { Link } from '@inertiajs/react';

import { DeleteButton } from '@/components/AdminDeleteButton';
import { SocialIcon } from '@/components/SocialIcon';
import { AdminLayout } from '@/layouts/AdminLayout';
import { displayUrl, platformBadgeClass, platformLabel } from '@/lib/social';
import type { SocialLink } from '@/types/portfolio';

interface SocialIndexProps {
    links: SocialLink[];
}

export default function SocialIndex({ links }: SocialIndexProps) {
    return (
        <AdminLayout
            title="Kelola Sosial Media"
            description="Atur tautan sosial yang tampil di halaman kontak."
            actions={
                <Link
                    href="/admin/sosial/create"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                >
                    <span aria-hidden="true">+</span>
                    Tambah tautan
                </Link>
            }
        >
            {links.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center dark:border-zinc-700 dark:bg-zinc-900">
                    <p className="text-sm text-stone-600 dark:text-zinc-400">
                        Belum ada tautan sosial. Tambahkan Instagram, GitHub, atau kanal lainnya.
                    </p>
                    <Link
                        href="/admin/sosial/create"
                        className="mt-3 inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                    >
                        Tambah tautan pertama
                    </Link>
                </div>
            ) : (
                <ul className="grid gap-4 lg:grid-cols-2">
                    {links.map((link) => (
                        <li
                            key={link.id}
                            className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400/40"
                        >
                            <div className="flex items-start gap-3">
                                <span
                                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${platformBadgeClass(link.platform)}`}
                                >
                                    <SocialIcon platform={link.platform} className="size-5" />
                                </span>

                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-base font-semibold tracking-tight">{link.label}</h2>
                                        <span className="rounded-full bg-stone-500/10 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-zinc-400/15 dark:text-zinc-300">
                                            {platformLabel(link.platform)}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm text-stone-600 dark:text-zinc-400">
                                        {link.handle || displayUrl(link.url)}
                                    </p>
                                    <p className="mt-0.5 truncate font-mono text-xs text-stone-500 dark:text-zinc-500">
                                        {link.url}
                                    </p>
                                </div>

                                <span className="shrink-0 rounded-full bg-stone-500/10 px-2 py-0.5 text-[11px] font-medium text-stone-600 dark:bg-zinc-400/15 dark:text-zinc-300">
                                    Urutan {link.sort_order}
                                </span>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-4 dark:border-zinc-800">
                                <Link
                                    href={`/admin/sosial/${link.id}/edit`}
                                    className="inline-flex items-center justify-center rounded-lg bg-stone-900 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-stone-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                                >
                                    Ubah
                                </Link>
                                <a
                                    href={link.url}
                                    target={link.url.startsWith('mailto:') ? undefined : '_blank'}
                                    rel={link.url.startsWith('mailto:') ? undefined : 'noreferrer noopener'}
                                    className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                                >
                                    Buka
                                </a>
                                <DeleteButton url={`/admin/sosial/${link.id}`} itemLabel="tautan ini" />
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </AdminLayout>
    );
}
