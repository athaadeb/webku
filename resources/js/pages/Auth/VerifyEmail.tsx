import { useForm, usePage } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { PortfolioLayout } from '@/layouts/PortfolioLayout';

interface VerifyEmailProps {
    email: string;
}

export default function VerifyEmail({ email }: VerifyEmailProps) {
    const { props } = usePage();
    const status = typeof props.status === 'string' ? props.status : null;

    const resendForm = useForm({});
    const logoutForm = useForm({});

    function handleResend(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        resendForm.post('/verifikasi-email');
    }

    function handleLogout(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        logoutForm.post('/keluar');
    }

    return (
        <PortfolioLayout>
            <section className="mx-auto max-w-lg px-4 py-14 sm:px-6 sm:py-20">
                <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="space-y-2">
                        <p className="text-xs font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                            Aktivasi Akun
                        </p>
                        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                            Konfirmasi Alamat Email Anda
                        </h1>
                        <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                            Kami telah mengirimkan tautan aktivasi ke{' '}
                            <span className="font-medium text-stone-900 dark:text-zinc-100">{email}</span>. Silakan buka
                            email tersebut dan klik tautan aktivasi untuk mengaktifkan akun Anda.
                        </p>
                    </div>

                    {status && (
                        <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800 dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-200">
                            {status}
                        </div>
                    )}

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <form onSubmit={handleResend}>
                            <button
                                type="submit"
                                disabled={resendForm.processing}
                                className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-500 dark:text-zinc-950 dark:hover:bg-teal-400"
                            >
                                {resendForm.processing ? 'Mengirim...' : 'Kirim Ulang Email Aktivasi'}
                            </button>
                        </form>

                        <form onSubmit={handleLogout}>
                            <button
                                type="submit"
                                disabled={logoutForm.processing}
                                className="inline-flex items-center justify-center rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Keluar
                            </button>
                        </form>
                    </div>
                </div>
            </section>
        </PortfolioLayout>
    );
}
