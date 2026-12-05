import { useForm, usePage } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';

export default function AdminLogin() {
    const { flash } = usePage();
    const status = typeof flash.status === 'string' ? flash.status : null;

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/admin/login');
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-stone-100/80 px-4 py-10 text-stone-900 dark:bg-zinc-950 dark:text-zinc-100">
            <div className="w-full max-w-4xl overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white shadow-xl shadow-stone-900/5 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
                    <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-teal-700 via-teal-800 to-emerald-900 p-8 text-white lg:flex">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-16 -right-12 size-56 rounded-full border border-white/15"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-24 -left-10 size-64 rounded-full bg-white/10 blur-3xl"
                        />

                        <div className="relative flex items-center gap-3">
                            <span className="flex size-11 items-center justify-center rounded-2xl bg-white font-serif text-lg text-teal-800 italic">
                                AD
                            </span>
                            <div className="leading-tight">
                                <p className="text-sm font-semibold tracking-tight">Athaa Studio</p>
                                <p className="text-xs text-teal-100/70">Panel admin portofolio</p>
                            </div>
                        </div>

                        <div className="relative space-y-4">
                            <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-100/70 uppercase">
                                Ruang kerja
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight">
                                Satu tempat untuk <span className="font-serif font-normal italic">semua karyamu.</span>
                            </h2>
                            <p className="max-w-sm text-sm leading-relaxed text-teal-50/80">
                                Sunting beranda, tulis catatan blog dengan Markdown, kelola proyek, dan baca pesan
                                pengunjung tanpa ribet.
                            </p>
                        </div>

                        <div className="relative flex flex-wrap gap-2 text-xs font-medium">
                            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">Beranda</span>
                            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">Blog</span>
                            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">Proyek</span>
                            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1">Pesan</span>
                        </div>
                    </div>

                    <div className="p-6 sm:p-9">
                        <div className="mb-8 flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-600 lg:hidden dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                                <span className="size-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                                Admin
                            </span>
                            <div className="ml-auto">
                                <ThemeToggle />
                            </div>
                        </div>

                        <header className="mb-6 space-y-2">
                            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Masuk ke panel admin</h1>
                            <p className="text-sm text-stone-600 dark:text-zinc-400">
                                Gunakan email dan password admin untuk melanjutkan.
                            </p>
                        </header>

                        {status && (
                            <div
                                role="status"
                                className="mb-5 rounded-xl border border-teal-700/30 bg-teal-700/10 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-400/30 dark:bg-teal-400/15 dark:text-teal-200"
                            >
                                {status}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} noValidate className="space-y-4">
                            <div className="space-y-1.5">
                                <label htmlFor="admin-email" className="block text-sm font-medium">
                                    Email
                                </label>
                                <input
                                    id="admin-email"
                                    name="email"
                                    type="email"
                                    autoComplete="username"
                                    value={data.email}
                                    onChange={(event) => setData('email', event.target.value)}
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'admin-email-error' : undefined}
                                    placeholder="admin@example.com"
                                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                                />
                                {errors.email && (
                                    <p
                                        id="admin-email-error"
                                        className="text-xs font-medium text-red-600 dark:text-red-400"
                                    >
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="admin-password" className="block text-sm font-medium">
                                    Password
                                </label>
                                <input
                                    id="admin-password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    value={data.password}
                                    onChange={(event) => setData('password', event.target.value)}
                                    aria-invalid={Boolean(errors.password)}
                                    aria-describedby={errors.password ? 'admin-password-error' : undefined}
                                    placeholder="••••••••"
                                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                                />
                                {errors.password && (
                                    <p
                                        id="admin-password-error"
                                        className="text-xs font-medium text-red-600 dark:text-red-400"
                                    >
                                        {errors.password}
                                    </p>
                                )}
                            </div>

                            <label className="flex items-center gap-2 text-sm text-stone-700 dark:text-zinc-300">
                                <input
                                    type="checkbox"
                                    name="remember"
                                    checked={data.remember}
                                    onChange={(event) => setData('remember', event.target.checked)}
                                    className="size-4 rounded border-stone-300 text-teal-700 dark:border-zinc-700"
                                />
                                Ingat saya
                            </label>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex w-full items-center justify-center rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                            >
                                {processing ? 'Memeriksa...' : 'Masuk'}
                            </button>
                        </form>

                        <p className="mt-6 text-center text-xs text-stone-500 dark:text-zinc-500">
                            Hanya admin yang dapat mengakses halaman ini.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
