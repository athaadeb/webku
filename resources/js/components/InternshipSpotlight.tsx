import { Link } from '@inertiajs/react';

import type { Internship } from '@/types/internship';

interface InternshipSpotlightProps {
    internship: Internship;
}

export function InternshipSpotlight({ internship }: InternshipSpotlightProps) {
    const [lead, ...rest] = internship.hero_images;

    return (
        <section
            aria-labelledby="internship-heading"
            className="overflow-hidden rounded-3xl border border-stone-200/90 bg-white shadow-sm shadow-stone-900/5 dark:border-zinc-800 dark:bg-zinc-900"
        >
            <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
                <div className="order-2 flex flex-col gap-6 p-6 sm:p-8 lg:order-1 lg:p-10">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-2 rounded-full bg-teal-700/10 px-3 py-1 font-semibold text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-teal-600 dark:bg-teal-400" />
                            {internship.eyebrow}
                        </span>
                        <span className="text-stone-500 dark:text-zinc-400">
                            {internship.location} &middot; {internship.country}
                        </span>
                    </div>

                    <div className="space-y-3">
                        <p className="text-xs font-semibold tracking-[0.2em] text-amber-700 uppercase dark:text-amber-300">
                            {internship.title}
                        </p>
                        <h2
                            id="internship-heading"
                            className="max-w-xl text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl dark:text-zinc-100"
                        >
                            Dua puluh hari di{' '}
                            <span className="font-serif font-normal text-teal-700 italic dark:text-teal-300">
                                Cobden Technical School.
                            </span>
                        </h2>
                        <p className="max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base dark:text-zinc-400">
                            {internship.summary}
                        </p>
                    </div>

                    <dl className="grid max-w-md grid-cols-3 gap-3 rounded-2xl bg-stone-50 p-4 dark:bg-zinc-950/50">
                        {internship.stats.slice(0, 3).map((stat) => (
                            <div key={stat.label} className="space-y-0.5">
                                <dt className="sr-only">{stat.label}</dt>
                                <dd className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-zinc-100">
                                    {stat.value}
                                </dd>
                                <dd className="text-[11px] font-medium tracking-wide text-stone-500 uppercase dark:text-zinc-400">
                                    {stat.label}
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href="/magang"
                            prefetch
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                        >
                            Lihat Dokumentasi Magang
                            <span aria-hidden="true">&rarr;</span>
                        </Link>
                        <a
                            href={internship.site_url}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 transition hover:border-teal-700/50 hover:text-teal-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-teal-400/50 dark:hover:text-teal-400"
                        >
                            Field log asli
                            <span aria-hidden="true">&#8599;</span>
                        </a>
                    </div>
                </div>

                <div className="relative order-1 h-[300px] overflow-hidden border-b border-stone-200/80 sm:h-[360px] lg:order-2 lg:h-auto lg:min-h-[420px] lg:border-b-0 lg:border-l dark:border-zinc-800">
                    <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-1.5 p-1.5 sm:gap-2 sm:p-2">
                        {lead && (
                            <div className="relative col-span-2 overflow-hidden rounded-lg sm:rounded-xl">
                                <img
                                    src={lead}
                                    alt="Dokumentasi Summer Internship di Cobden Technical School"
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 size-full object-cover"
                                />
                            </div>
                        )}
                        {rest.slice(0, 2).map((image) => (
                            <div key={image} className="relative overflow-hidden rounded-lg sm:rounded-xl">
                                <img
                                    src={image}
                                    alt="Momen kegiatan internship di Victoria, Australia"
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 size-full object-cover"
                                />
                            </div>
                        ))}
                    </div>

                    <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-stone-800 shadow-sm backdrop-blur dark:bg-zinc-900/90 dark:text-zinc-100">
                        {internship.period}
                    </span>
                </div>
            </div>
        </section>
    );
}
