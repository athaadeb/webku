import { Link, router, useForm } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import { applyTheme, currentTheme, isTheme, storeTheme, THEMES, type Theme } from '@/lib/theme';

import { ActionCards } from './ActionCards';
import { QuickLinksGrid } from './QuickLinksGrid';
import { WelcomeBadge } from './WelcomeBadge';

interface DashboardUser {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    theme?: string | null;
    hacking_level?: number | null;
}

interface DashboardContentProps {
    user: DashboardUser;
    status: string | null;
    totalChallenges?: number;
}

const THEME_OPTIONS: { value: Theme; label: string; hint: string }[] = [
    { value: 'clean', label: 'Bersih', hint: 'Terang & minimalis' },
    { value: 'dark', label: 'Gelap', hint: 'Nyaman di malam hari' },
    { value: 'acid', label: 'Asam', hint: 'Kontras tinggi neon' },
];

function userInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return 'M';
    }
    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardContent({ user, status, totalChallenges = 0 }: DashboardContentProps) {
    const logoutForm = useForm({});
    const [activeTheme, setActiveTheme] = useState<Theme>(() => (isTheme(user.theme) ? user.theme : 'clean'));
    const [savingTheme, setSavingTheme] = useState(false);

    useEffect(() => {
        setActiveTheme(currentTheme());

        function onThemeChange() {
            setActiveTheme(currentTheme());
        }

        window.addEventListener('theme-change', onThemeChange);
        return () => window.removeEventListener('theme-change', onThemeChange);
    }, []);

    function selectTheme(next: Theme) {
        if (!THEMES.includes(next)) {
            return;
        }

        applyTheme(next);
        storeTheme(next);
        setActiveTheme(next);
        window.dispatchEvent(new Event('theme-change'));

        setSavingTheme(true);
        router.patch(
            '/dasbor/tema',
            { theme: next },
            {
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setSavingTheme(false),
            },
        );
    }

    function handleLogout(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        logoutForm.post('/keluar');
    }

    return (
        <div className="space-y-6">
            {status && (
                <div
                    role="status"
                    className="flex items-center gap-2 rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-medium text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-200"
                >
                    <span aria-hidden="true">&#10003;</span>
                    <span>{status}</span>
                </div>
            )}

            <header className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div
                            aria-hidden="true"
                            className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-stone-900 font-serif text-lg font-semibold text-white italic dark:bg-teal-400 dark:text-zinc-950"
                        >
                            {userInitials(user.name)}
                        </div>
                        <div className="space-y-1.5">
                            <WelcomeBadge>Akun Terverifikasi</WelcomeBadge>
                            <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-zinc-100">
                                Halo, {user.name}
                            </h1>
                            <p className="text-sm text-stone-600 dark:text-zinc-400">{user.email}</p>
                        </div>
                    </div>

                    <form onSubmit={handleLogout}>
                        <button
                            type="submit"
                            disabled={logoutForm.processing}
                            className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-red-500/40 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:border-red-400/40 dark:hover:text-red-400"
                        >
                            {logoutForm.processing ? 'Keluar...' : 'Keluar'}
                        </button>
                    </form>
                </div>
            </header>

            <div className="grid gap-6 lg:grid-cols-3">
                <section className="space-y-4 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm lg:col-span-2 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-700/20 bg-gradient-to-r from-teal-700 via-teal-800 to-emerald-900 p-5 text-white">
                        <div className="space-y-1">
                            <p className="text-[11px] font-semibold tracking-[0.18em] text-teal-100 uppercase">
                                Lab Interaktif Member
                            </p>
                            <h2 className="text-lg font-semibold tracking-tight">Hacking Challenge</h2>
                            <p className="text-xs leading-relaxed text-teal-50">
                                Level Anda saat ini: <strong>Level {user.hacking_level ?? 0}</strong>
                                {totalChallenges > 0 ? ` dari ${totalChallenges} tantangan tersedia.` : '.'}
                            </p>
                        </div>
                        <Link
                            href="/hacking"
                            className="inline-flex shrink-0 items-center justify-center rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-100"
                        >
                            Mulai Tantangan &rarr;
                        </Link>
                    </div>

                    <div className="space-y-1">
                        <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                            Jelajahi Konten
                        </h2>
                        <p className="text-sm text-stone-600 dark:text-zinc-400">
                            Akses cepat ke tulisan terbaru, daftar proyek, dan halaman kontak.
                        </p>
                    </div>

                    <ActionCards />
                </section>

                <aside className="space-y-4 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                Tema Tampilan
                            </h2>
                            {savingTheme && (
                                <span className="text-xs text-stone-500 dark:text-zinc-400">Menyimpan...</span>
                            )}
                        </div>
                        <p className="text-xs text-stone-600 dark:text-zinc-400">
                            Preferensi tema tersimpan otomatis di akun Anda.
                        </p>
                    </div>

                    <div className="space-y-2">
                        {THEME_OPTIONS.map((option) => {
                            const selected = activeTheme === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => selectTheme(option.value)}
                                    aria-pressed={selected}
                                    className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                                        selected
                                            ? 'border-teal-700 bg-teal-700/10 text-teal-900 dark:border-teal-400 dark:bg-teal-400/15 dark:text-teal-200'
                                            : 'border-stone-200 bg-stone-50/70 text-stone-700 hover:border-stone-300 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300 dark:hover:border-zinc-700'
                                    }`}
                                >
                                    <span>
                                        <span className="block text-sm font-medium">{option.label}</span>
                                        <span className="block text-xs text-stone-500 dark:text-zinc-400">
                                            {option.hint}
                                        </span>
                                    </span>
                                    {selected && (
                                        <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                                            Aktif
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </aside>
            </div>

            <section className="space-y-3 rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="text-sm font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                    Pintas Halaman
                </h2>
                <QuickLinksGrid />
            </section>
        </div>
    );
}
