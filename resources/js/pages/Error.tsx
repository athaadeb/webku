import { Link } from '@inertiajs/react';

import { PortfolioLayout } from '@/layouts/PortfolioLayout';

interface ErrorProps {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: ErrorProps) {
    const isNotFound = error.status === 404;
    const isRateLimited = error.status === 429;

    const heading = isNotFound
        ? 'Halaman tidak ditemukan'
        : isRateLimited
          ? 'Terlalu banyak permintaan'
          : 'Terjadi kesalahan';

    const description = isNotFound
        ? 'Maaf, halaman atau tulisan yang kamu cari tidak tersedia atau telah dipindahkan.'
        : isRateLimited
          ? 'Kamu mengirim permintaan terlalu cepat dalam satu menit. Silakan tunggu sebentar sebelum mencoba lagi.'
          : error.message;

    return (
        <PortfolioLayout>
            <section className="mx-auto max-w-xl space-y-6 rounded-2xl border border-stone-200/80 bg-white p-8 text-center sm:p-10 dark:border-zinc-800 dark:bg-zinc-900/70">
                <p className="text-sm font-semibold tracking-wider text-teal-700 dark:text-teal-400">
                    Kesalahan {error.status}
                </p>
                <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-zinc-100">
                    {heading}
                </h1>
                <p className="text-sm leading-relaxed text-stone-600 sm:text-base dark:text-zinc-400">{description}</p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <Link
                        href="/"
                        className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                    >
                        Kembali ke Beranda
                    </Link>
                    {isRateLimited ? (
                        <Link
                            href="/kontak"
                            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 transition hover:border-teal-700/50 hover:text-teal-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-teal-400/50 dark:hover:text-teal-400"
                        >
                            Kembali ke Kontak
                        </Link>
                    ) : (
                        <Link
                            href="/proyek"
                            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-800 transition hover:border-teal-700/50 hover:text-teal-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-teal-400/50 dark:hover:text-teal-400"
                        >
                            Lihat Proyek
                        </Link>
                    )}
                </div>
            </section>
        </PortfolioLayout>
    );
}
