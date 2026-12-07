import { Link, useForm, usePage } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { PortfolioLayout } from '@/layouts/PortfolioLayout';

interface DashboardUser {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
}

interface DashboardProps {
    user: DashboardUser;
}

export default function Dashboard({ user }: DashboardProps) {
    const { props } = usePage();
    const status = typeof props.status === 'string' ? props.status : null;
    const logoutForm = useForm({});

    function handleLogout(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        logoutForm.post('/keluar');
    }

    return (
        <PortfolioLayout>
            <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6 sm:py-20">
                {status && (
                    <div className="mb-6 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-200">
                        {status}
                    </div>
                )}

                <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-10 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="space-y-2">
                            <span className="inline-flex items-center gap-2 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 text-xs font-semibold tracking-wide text-amber-800 uppercase dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                                Under Construction
                            </span>
                            <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-zinc-100">
                                Halo, {user.name}
                            </h1>
                            <p className="text-sm text-stone-600 dark:text-zinc-400">
                                Akun Anda (
                                <span className="font-medium text-stone-800 dark:text-zinc-200">{user.email}</span>)
                                sudah aktif dan terverifikasi.
                            </p>
                        </div>

                        <form onSubmit={handleLogout}>
                            <button
                                type="submit"
                                disabled={logoutForm.processing}
                                className="inline-flex items-center justify-center rounded-xl border border-stone-200 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Keluar
                            </button>
                        </form>
                    </div>

                    <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-stone-50/80 p-6 sm:p-8 dark:border-zinc-700 dark:bg-zinc-950/60">
                        <h2 className="text-lg font-semibold text-stone-900 dark:text-zinc-100">
                            Dashboard Sedang Dalam Pengembangan
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                            Halaman dashboard anggota ini masih dalam tahap pembangunan (under construction) dan akan
                            terus dikembangkan dengan fitur-fitur baru ke depannya.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Link
                                href="/"
                                className="inline-flex items-center rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
                            >
                                Kembali ke Beranda
                            </Link>
                            <Link
                                href="/blog"
                                className="inline-flex items-center rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Baca Blog
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PortfolioLayout>
    );
}
