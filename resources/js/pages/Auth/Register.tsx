import { Link, useForm } from '@inertiajs/react';
import { type FormEvent, useState } from 'react';

import { ThemeToggle } from '@/components/ThemeToggle';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        post('/daftar');
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-stone-100/80 px-4 py-10 text-stone-900 dark:bg-zinc-950 dark:text-zinc-100">
            <div className="w-full max-w-4xl overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white shadow-xl shadow-stone-900/5 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="grid lg:grid-cols-[0.95fr_1.05fr]">
                    <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-teal-700 via-teal-800 to-emerald-900 p-8 text-white lg:flex">
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-16 -right-12 size-56 rounded-full border border-white/15"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute -bottom-24 -left-10 size-64 rounded-full bg-white/10 blur-3xl"
                        />
                        <div
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/3 right-8 size-24 rounded-full bg-amber-300/20 blur-2xl"
                        />

                        <Link href="/" className="relative flex w-fit items-center gap-3">
                            <span className="flex size-11 items-center justify-center rounded-2xl bg-white font-serif text-lg text-teal-800 italic shadow-sm">
                                AD
                            </span>
                            <div className="leading-tight">
                                <p className="text-sm font-semibold tracking-tight">Athaa Debian</p>
                                <p className="text-xs text-teal-100/70">Portofolio & catatan belajar</p>
                            </div>
                        </Link>

                        <div className="relative space-y-4">
                            <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-100/70 uppercase">
                                Mulai dari sini
                            </p>
                            <h2 className="text-3xl font-semibold tracking-tight text-balance">
                                Buat akun, ikut <span className="font-serif font-normal italic">bertumbuh.</span>
                            </h2>
                            <p className="max-w-sm text-sm leading-relaxed text-teal-50/80">
                                Daftar untuk mendapatkan akses akun dan mengikuti perkembangan proyek serta tulisan
                                terbaru dari Athaa.
                            </p>

                            <ul className="space-y-3 pt-2 text-sm text-teal-50/90">
                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px] font-semibold">
                                        1
                                    </span>
                                    <span>Isi data akun dengan email aktif.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px] font-semibold">
                                        2
                                    </span>
                                    <span>Buka email aktivasi yang kami kirim.</span>
                                </li>
                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-white/15 text-[10px] font-semibold">
                                        3
                                    </span>
                                    <span>Masuk dan mulai jelajahi dasbor.</span>
                                </li>
                            </ul>
                        </div>

                        <p className="relative text-xs text-teal-100/60">Gratis dan hanya butuh beberapa detik.</p>
                    </div>

                    <div className="p-6 sm:p-9">
                        <div className="mb-8 flex items-center justify-between gap-3">
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:border-teal-700/30 hover:text-teal-700 lg:hidden dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:text-teal-400"
                            >
                                <span aria-hidden="true">←</span>
                                <span className="font-serif italic text-teal-700 dark:text-teal-400">AD</span>
                                <span>Beranda</span>
                            </Link>
                            <div className="ml-auto">
                                <ThemeToggle />
                            </div>
                        </div>

                        <header className="mb-7 space-y-2">
                            <p className="text-xs font-semibold tracking-[0.18em] text-teal-700 uppercase dark:text-teal-400">
                                Registrasi
                            </p>
                            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Buat akun baru</h1>
                            <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                Daftar dengan email aktif. Kami akan mengirim link aktivasi ke inbox kamu.
                            </p>
                        </header>

                        <form onSubmit={handleSubmit} noValidate className="space-y-4">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="name"
                                    className="block text-sm font-medium text-stone-800 dark:text-zinc-200"
                                >
                                    Nama lengkap
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    required
                                    value={data.name}
                                    onChange={(event) => setData('name', event.target.value)}
                                    aria-invalid={Boolean(errors.name)}
                                    aria-describedby={errors.name ? 'name-error' : undefined}
                                    placeholder="Nama kamu"
                                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-teal-400 dark:focus:bg-zinc-900 dark:focus:ring-teal-400/15"
                                />
                                {errors.name && (
                                    <p id="name-error" className="text-xs font-medium text-rose-600 dark:text-rose-400">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="email"
                                    className="block text-sm font-medium text-stone-800 dark:text-zinc-200"
                                >
                                    Alamat email
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    value={data.email}
                                    onChange={(event) => setData('email', event.target.value)}
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'email-error' : undefined}
                                    placeholder="nama@email.com"
                                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-teal-400 dark:focus:bg-zinc-900 dark:focus:ring-teal-400/15"
                                />
                                {errors.email && (
                                    <p
                                        id="email-error"
                                        className="text-xs font-medium text-rose-600 dark:text-rose-400"
                                    >
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between gap-3">
                                        <label
                                            htmlFor="password"
                                            className="block text-sm font-medium text-stone-800 dark:text-zinc-200"
                                        >
                                            Password
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((v) => !v)}
                                            className="text-xs font-medium text-stone-500 transition hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400 sm:hidden"
                                        >
                                            {showPassword ? 'Sembunyikan' : 'Tampilkan'}
                                        </button>
                                    </div>
                                    <input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        required
                                        value={data.password}
                                        onChange={(event) => setData('password', event.target.value)}
                                        aria-invalid={Boolean(errors.password)}
                                        aria-describedby={errors.password ? 'password-error' : 'password-hint'}
                                        placeholder="Minimal 8 karakter"
                                        className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-teal-400 dark:focus:bg-zinc-900 dark:focus:ring-teal-400/15"
                                    />
                                    {errors.password ? (
                                        <p
                                            id="password-error"
                                            className="text-xs font-medium text-rose-600 dark:text-rose-400"
                                        >
                                            {errors.password}
                                        </p>
                                    ) : (
                                        <p id="password-hint" className="text-xs text-stone-500 dark:text-zinc-500">
                                            Minimal 8 karakter.
                                        </p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <label
                                        htmlFor="password_confirmation"
                                        className="block text-sm font-medium text-stone-800 dark:text-zinc-200"
                                    >
                                        Konfirmasi password
                                    </label>
                                    <input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="new-password"
                                        required
                                        value={data.password_confirmation}
                                        onChange={(event) => setData('password_confirmation', event.target.value)}
                                        aria-invalid={Boolean(errors.password_confirmation)}
                                        aria-describedby={
                                            errors.password_confirmation ? 'password-confirmation-error' : undefined
                                        }
                                        placeholder="Ulangi password"
                                        className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-teal-600 focus:bg-white focus:ring-2 focus:ring-teal-600/15 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-teal-400 dark:focus:bg-zinc-900 dark:focus:ring-teal-400/15"
                                    />
                                    {errors.password_confirmation && (
                                        <p
                                            id="password-confirmation-error"
                                            className="text-xs font-medium text-rose-600 dark:text-rose-400"
                                        >
                                            {errors.password_confirmation}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="hidden sm:block">
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((v) => !v)}
                                    className="text-xs font-medium text-stone-500 transition hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                                >
                                    {showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex w-full items-center justify-center rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                            >
                                {processing ? 'Mendaftarkan...' : 'Daftar & kirim email aktivasi'}
                            </button>
                        </form>

                        <p className="mt-5 text-center text-xs leading-relaxed text-stone-500 dark:text-zinc-500">
                            Dengan mendaftar, kamu akan menerima email untuk mengaktifkan akun.
                        </p>

                        <div className="mt-6 space-y-4">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-stone-200 dark:border-zinc-800" />
                                </div>
                                <div className="relative flex justify-center">
                                    <span className="bg-white px-3 text-xs text-stone-500 dark:bg-zinc-900 dark:text-zinc-500">
                                        Sudah punya akun?
                                    </span>
                                </div>
                            </div>

                            <Link
                                href="/masuk"
                                className="inline-flex w-full items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-800 transition hover:border-teal-700/40 hover:bg-stone-50 hover:text-teal-700 dark:border-zinc-700 dark:bg-transparent dark:text-zinc-200 dark:hover:border-teal-400/40 dark:hover:bg-zinc-800 dark:hover:text-teal-400"
                            >
                                Masuk ke akun
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
