import { router, useForm, usePage } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import { SocialLinkCard } from '@/components/SocialLinkCard';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import type { SocialLink } from '@/types/portfolio';

interface ContactProps {
    rateLimitMessage?: string;
    socialLinks?: SocialLink[];
    contactEmail?: string;
}

export default function Contact({ rateLimitMessage, socialLinks = [], contactEmail = '' }: ContactProps) {
    const { flash } = usePage();
    const successMessage = typeof flash.success === 'string' ? flash.success : null;
    const [httpRateLimitError, setHttpRateLimitError] = useState<string | null>(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        subject: '',
        message: '',
    });

    useEffect(() => {
        const removeListener = router.on('httpException', (event) => {
            if (event.detail.response.status === 429) {
                event.preventDefault();
                setHttpRateLimitError(
                    'Terlalu banyak pengiriman pesan dalam satu menit. Silakan tunggu sebentar sebelum mencoba lagi.',
                );
            }
        });

        return () => {
            removeListener();
        };
    }, []);

    const activeRateLimitMessage = rateLimitMessage ?? httpRateLimitError;
    const hasEmailLink = socialLinks.some((link) => link.platform === 'email');
    const showFallbackEmail = !hasEmailLink && contactEmail !== '';

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setHttpRateLimitError(null);

        post('/kontak', {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    }

    return (
        <PortfolioLayout>
            <div className="space-y-8">
                <header className="max-w-2xl space-y-3">
                    <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
                        Kontak
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl dark:text-zinc-100">
                        Mari terhubung
                    </h1>
                    <p className="text-base leading-relaxed text-stone-600 dark:text-zinc-400">
                        Ada pertanyaan, masukan, atau ajakan kolaborasi proyek sekolah? Kirim pesan lewat formulir, atau
                        sapa saya langsung di media sosial.
                    </p>
                </header>

                {successMessage && (
                    <div
                        role="status"
                        className="rounded-xl border border-teal-700/30 bg-teal-700/10 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-400/30 dark:bg-teal-400/15 dark:text-teal-200"
                    >
                        {successMessage}
                    </div>
                )}

                {activeRateLimitMessage && (
                    <div
                        role="alert"
                        className="rounded-xl border border-amber-600/30 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-200"
                    >
                        {activeRateLimitMessage}
                    </div>
                )}

                <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:items-start">
                    <aside className="space-y-4">
                        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900">
                            <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                                Terhubung
                            </p>
                            <h2 className="mt-1 text-xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                Media sosial
                            </h2>
                            <p className="mt-1 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                Ikuti perjalanan belajar saya atau sapa langsung lewat kanal di bawah.
                            </p>

                            <div className="mt-5 space-y-2">
                                {showFallbackEmail && (
                                    <SocialLinkCard
                                        platform="email"
                                        label="Email"
                                        url={`mailto:${contactEmail}`}
                                        handle={contactEmail}
                                    />
                                )}

                                {socialLinks.map((link) => (
                                    <SocialLinkCard
                                        key={link.id}
                                        platform={link.platform}
                                        label={link.label}
                                        url={link.url}
                                        handle={link.handle}
                                    />
                                ))}
                            </div>

                            {socialLinks.length === 0 && !showFallbackEmail && (
                                <p className="mt-4 rounded-xl border border-dashed border-stone-300 px-4 py-5 text-center text-sm text-stone-600 dark:border-zinc-700 dark:text-zinc-400">
                                    Belum ada tautan sosial.
                                </p>
                            )}
                        </div>

                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-teal-700 via-teal-800 to-emerald-900 p-5 text-white">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full border border-white/15"
                            />
                            <div className="relative">
                                <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-100/80 uppercase">
                                    Waktu respons
                                </p>
                                <p className="mt-2 text-3xl font-semibold tracking-tight">1–2 hari</p>
                                <p className="mt-1 text-sm leading-relaxed text-teal-50/80">
                                    Biasanya saya balas pesan setelah jam sekolah. Untuk hal mendesak, sapa lewat media
                                    sosial.
                                </p>
                            </div>
                        </div>
                    </aside>

                    <form
                        onSubmit={handleSubmit}
                        noValidate
                        className="space-y-5 rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900"
                    >
                        <div className="space-y-1">
                            <h2 className="text-xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                Kirim pesan
                            </h2>
                            <p className="text-sm text-stone-600 dark:text-zinc-400">
                                Formulir ini langsung masuk ke inbox saya.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="contact-name"
                                className="block text-sm font-medium text-stone-800 dark:text-zinc-200"
                            >
                                Nama lengkap
                            </label>
                            <input
                                id="contact-name"
                                name="name"
                                type="text"
                                autoComplete="name"
                                value={data.name}
                                onChange={(event) => setData('name', event.target.value)}
                                aria-invalid={Boolean(errors.name)}
                                aria-describedby={errors.name ? 'contact-name-error' : undefined}
                                placeholder="Contoh: Budi Santoso"
                                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                            />
                            {errors.name && (
                                <p
                                    id="contact-name-error"
                                    className="text-xs font-medium text-red-600 dark:text-red-400"
                                >
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="contact-email"
                                    className="block text-sm font-medium text-stone-800 dark:text-zinc-200"
                                >
                                    Alamat email
                                </label>
                                <input
                                    id="contact-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    value={data.email}
                                    onChange={(event) => setData('email', event.target.value)}
                                    aria-invalid={Boolean(errors.email)}
                                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                                    placeholder="nama@contoh.com"
                                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                                />
                                {errors.email && (
                                    <p
                                        id="contact-email-error"
                                        className="text-xs font-medium text-red-600 dark:text-red-400"
                                    >
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="contact-subject"
                                    className="block text-sm font-medium text-stone-800 dark:text-zinc-200"
                                >
                                    Subjek
                                </label>
                                <input
                                    id="contact-subject"
                                    name="subject"
                                    type="text"
                                    value={data.subject}
                                    onChange={(event) => setData('subject', event.target.value)}
                                    aria-invalid={Boolean(errors.subject)}
                                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                                    placeholder="Misal: Kolaborasi materi presentasi"
                                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                                />
                                {errors.subject && (
                                    <p
                                        id="contact-subject-error"
                                        className="text-xs font-medium text-red-600 dark:text-red-400"
                                    >
                                        {errors.subject}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="contact-message"
                                className="block text-sm font-medium text-stone-800 dark:text-zinc-200"
                            >
                                Pesan
                            </label>
                            <textarea
                                id="contact-message"
                                name="message"
                                rows={6}
                                value={data.message}
                                onChange={(event) => setData('message', event.target.value)}
                                aria-invalid={Boolean(errors.message)}
                                aria-describedby={errors.message ? 'contact-message-error' : undefined}
                                placeholder="Tulis pesanmu minimal 10 karakter..."
                                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                            />
                            {errors.message && (
                                <p
                                    id="contact-message-error"
                                    className="text-xs font-medium text-red-600 dark:text-red-400"
                                >
                                    {errors.message}
                                </p>
                            )}
                        </div>

                        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-stone-500 dark:text-zinc-400">
                                Maksimal 5 pengiriman per menit untuk menjaga formulir tetap aman dari spam.
                            </p>
                            <button
                                type="submit"
                                disabled={processing}
                                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                            >
                                {processing ? 'Mengirim...' : 'Kirim pesan'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </PortfolioLayout>
    );
}
