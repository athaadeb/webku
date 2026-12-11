import { Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';

import { InternshipGallery } from '@/components/InternshipGallery';
import { SectionHeader } from '@/components/SectionHeader';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import type { Internship } from '@/types/internship';

interface InternshipProps {
    internship: Internship;
}

const sectionLinks = [
    { href: '#ringkasan', label: 'Ringkasan' },
    { href: '#log-mingguan', label: 'Log Mingguan' },
    { href: '#catatan-harian', label: 'Catatan Harian' },
    { href: '#galeri', label: 'Galeri' },
    { href: '#proses', label: 'Proses' },
];

export default function InternshipPage({ internship }: InternshipProps) {
    const [selectedWeek, setSelectedWeek] = useState(internship.weeks[0]?.id ?? '01');
    const [dayFilter, setDayFilter] = useState<'semua' | number>('semua');

    const activeWeek = internship.weeks.find((week) => week.id === selectedWeek) ?? internship.weeks[0];

    const filteredDays = useMemo(
        () => (dayFilter === 'semua' ? internship.days : internship.days.filter((day) => day.week === dayFilter)),
        [dayFilter, internship.days],
    );

    return (
        <PortfolioLayout>
            <div className="space-y-12 sm:space-y-16">
                <section
                    aria-labelledby="internship-title"
                    className="relative overflow-hidden rounded-[2rem] bg-stone-950 text-white"
                >
                    <img
                        src={internship.hero_images[0]}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full object-cover opacity-45"
                    />
                    <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-r from-stone-950 via-stone-950/85 to-stone-950/20"
                    />

                    <div className="relative flex flex-col gap-7 p-6 sm:p-10 lg:p-14">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="inline-flex items-center gap-2 rounded-full border border-teal-300/30 bg-teal-300/10 px-3 py-1 font-medium text-teal-200">
                                <span className="size-1.5 rounded-full bg-teal-300" aria-hidden="true" />
                                {internship.eyebrow}
                            </span>
                            <span className="text-stone-400">{internship.log_id}</span>
                        </div>

                        <div className="max-w-3xl space-y-4">
                            <p className="text-xs font-semibold tracking-[0.2em] text-amber-200/80 uppercase">
                                {internship.title}
                            </p>
                            <h1
                                id="internship-title"
                                className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl"
                            >
                                {internship.school}
                                <span className="text-teal-300">.</span>
                            </h1>
                            <p className="max-w-2xl text-base leading-relaxed text-stone-300 sm:text-lg">
                                {internship.summary}
                            </p>
                        </div>

                        <dl className="grid max-w-3xl grid-cols-2 gap-4 border-y border-white/10 py-5 sm:grid-cols-4">
                            <div>
                                <dt className="text-[11px] font-medium tracking-wide text-stone-400 uppercase">
                                    Lokasi
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-white">
                                    {internship.location}, {internship.country}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-[11px] font-medium tracking-wide text-stone-400 uppercase">
                                    Periode
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-white">{internship.period}</dd>
                            </div>
                            <div>
                                <dt className="text-[11px] font-medium tracking-wide text-stone-400 uppercase">
                                    Durasi
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-white">{internship.duration}</dd>
                            </div>
                            <div>
                                <dt className="text-[11px] font-medium tracking-wide text-stone-400 uppercase">
                                    Sekolah
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-white">Cobden Technical School</dd>
                            </div>
                        </dl>

                        <div className="flex flex-wrap items-center gap-3">
                            <a
                                href={internship.site_url}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-400 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-teal-300"
                            >
                                Buka Field Log Lengkap
                                <span aria-hidden="true">&#8599;</span>
                            </a>
                            <a
                                href="#log-mingguan"
                                className="inline-flex items-center justify-center rounded-lg border border-white/15 px-4 py-2.5 text-sm font-medium text-stone-200 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
                            >
                                Jelajahi dokumentasi
                            </a>
                        </div>
                    </div>
                </section>

                <nav aria-label="Bagian dokumentasi magang" className="flex flex-wrap gap-2">
                    {sectionLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <section id="ringkasan" aria-labelledby="ringkasan-heading" className="scroll-mt-24 space-y-6">
                    <SectionHeader eyebrow="Ringkasan" title="Belajar, tinggal, dan mendokumentasikan." />

                    <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
                        <div className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/70">
                            <h3
                                id="ringkasan-heading"
                                className="text-lg font-semibold text-stone-900 dark:text-zinc-100"
                            >
                                Tentang program
                            </h3>
                            <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                {internship.intro}
                            </p>
                            <dl className="grid gap-3 pt-2 sm:grid-cols-2">
                                <div className="rounded-xl bg-stone-50 p-3 dark:bg-zinc-950/60">
                                    <dt className="text-[11px] font-medium tracking-wide text-stone-600 uppercase dark:text-zinc-400">
                                        Sekolah
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium text-stone-900 dark:text-zinc-100">
                                        {internship.school}
                                    </dd>
                                </div>
                                <div className="rounded-xl bg-stone-50 p-3 dark:bg-zinc-950/60">
                                    <dt className="text-[11px] font-medium tracking-wide text-stone-600 uppercase dark:text-zinc-400">
                                        Lokasi
                                    </dt>
                                    <dd className="mt-1 text-sm font-medium text-stone-900 dark:text-zinc-100">
                                        {internship.location}, {internship.country}
                                    </dd>
                                </div>
                            </dl>
                        </div>

                        <dl className="grid grid-cols-2 gap-3">
                            {internship.stats.map((stat) => (
                                <div
                                    key={stat.label}
                                    className="flex flex-col justify-between rounded-2xl border border-stone-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/70"
                                >
                                    <dt className="text-[11px] font-medium tracking-wide text-stone-600 uppercase dark:text-zinc-400">
                                        {stat.label}
                                    </dt>
                                    <dd>
                                        <span className="mt-2 block text-3xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                            {stat.value}
                                        </span>
                                        <span className="mt-1 block text-xs text-stone-500 dark:text-zinc-400">
                                            {stat.detail}
                                        </span>
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section id="log-mingguan" aria-labelledby="log-heading" className="scroll-mt-24 space-y-6">
                    <SectionHeader eyebrow="Field Log" title="Tiga minggu, tiga cerita." />

                    <div role="tablist" aria-label="Pilih minggu dokumentasi" className="flex flex-wrap gap-2">
                        {internship.weeks.map((week) => {
                            const isActive = week.id === selectedWeek;

                            return (
                                <button
                                    key={week.id}
                                    type="button"
                                    role="tab"
                                    id={`week-tab-${week.id}`}
                                    aria-selected={isActive}
                                    aria-controls={`week-panel-${week.id}`}
                                    onClick={() => setSelectedWeek(week.id)}
                                    className={`inline-flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition ${
                                        isActive
                                            ? 'border-teal-700 bg-teal-700 text-white dark:border-teal-400 dark:bg-teal-400 dark:text-zinc-950'
                                            : 'border-stone-200 bg-white text-stone-700 hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400'
                                    }`}
                                >
                                    <span className="text-xs font-semibold">{week.label}</span>
                                    <span
                                        className={`text-[11px] ${isActive ? 'text-white/80 dark:text-zinc-900/70' : 'text-stone-500 dark:text-zinc-400'}`}
                                    >
                                        {week.range}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {activeWeek && (
                        <div
                            role="tabpanel"
                            id={`week-panel-${activeWeek.id}`}
                            aria-labelledby={`week-tab-${activeWeek.id}`}
                            className="grid overflow-hidden rounded-2xl border border-stone-200/80 bg-white lg:grid-cols-[0.9fr_1.1fr] dark:border-zinc-800 dark:bg-zinc-900/70"
                        >
                            <div className="relative aspect-[4/3] overflow-hidden bg-stone-100 lg:aspect-auto lg:min-h-[20rem] dark:bg-zinc-950">
                                <img
                                    src={activeWeek.image}
                                    alt={`Dokumentasi ${activeWeek.label} internship di Cobden`}
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 size-full object-cover"
                                />
                            </div>
                            <div className="space-y-5 p-6 sm:p-8">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5 font-medium text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                                        {activeWeek.label}
                                    </span>
                                    <span className="text-stone-500 dark:text-zinc-400">{activeWeek.range}</span>
                                    <span className="text-stone-600 dark:text-zinc-400">
                                        {activeWeek.media_count} media
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <h3
                                        id="log-heading"
                                        className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100"
                                    >
                                        {activeWeek.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                        {activeWeek.summary}
                                    </p>
                                </div>

                                <ul className="grid gap-2 sm:grid-cols-2">
                                    {activeWeek.highlights.map((highlight) => (
                                        <li
                                            key={highlight}
                                            className="flex items-start gap-2 rounded-lg bg-stone-50 px-3 py-2 text-sm text-stone-700 dark:bg-zinc-950/60 dark:text-zinc-300"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-teal-700/10 text-[10px] font-bold text-teal-700 dark:bg-teal-400/15 dark:text-teal-300"
                                            >
                                                ✓
                                            </span>
                                            {highlight}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    )}
                </section>

                <blockquote className="rounded-2xl border-l-4 border-amber-400 bg-amber-50 px-6 py-5 dark:border-amber-300 dark:bg-amber-300/10">
                    <p className="font-serif text-xl leading-snug text-stone-900 italic sm:text-2xl dark:text-stone-100">
                        &ldquo;Cobden akan selalu memiliki tempat istimewa di ingatan dan hati saya.&rdquo;
                    </p>
                    <footer className="mt-3 text-xs font-medium tracking-wide text-stone-600 uppercase dark:text-stone-400">
                        Athaa Debian &middot; Farewell Speech, Cobden Technical School 2026
                    </footer>
                </blockquote>

                <section id="catatan-harian" aria-labelledby="harian-heading" className="scroll-mt-24 space-y-6">
                    <SectionHeader eyebrow="Catatan Harian" title="Dua puluh hari, satu per satu." />

                    <div role="group" aria-label="Filter catatan harian" className="flex flex-wrap gap-2">
                        {[
                            { value: 'semua' as const, label: 'Semua' },
                            ...internship.weeks.map((week) => ({ value: Number(week.id), label: week.label })),
                        ].map((option) => {
                            const isActive = dayFilter === option.value;

                            return (
                                <button
                                    key={option.label}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => setDayFilter(option.value)}
                                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                        isActive
                                            ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-zinc-950'
                                            : 'border border-stone-200 bg-white text-stone-700 hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400'
                                    }`}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredDays.map((day) => (
                            <article
                                key={day.day}
                                className="group flex flex-col overflow-hidden rounded-xl border border-stone-200/80 bg-white transition hover:border-teal-700/40 dark:border-zinc-800 dark:bg-zinc-900/70 dark:hover:border-teal-400/40"
                            >
                                <div className="relative aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-zinc-950">
                                    <img
                                        src={day.image}
                                        alt={`Catatan hari ${day.day}: ${day.title}`}
                                        loading="lazy"
                                        decoding="async"
                                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                                    />
                                    <span className="absolute top-3 left-3 rounded-full bg-stone-950/75 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur">
                                        Hari {day.day}
                                    </span>
                                    <span className="absolute right-3 bottom-3 rounded-full bg-stone-950/75 px-2.5 py-0.5 text-[11px] font-medium text-stone-200 backdrop-blur">
                                        {day.media_count} media
                                    </span>
                                </div>

                                <div className="flex flex-1 flex-col gap-2 p-4">
                                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                                        <time dateTime={day.date} className="text-stone-500 dark:text-zinc-400">
                                            {day.display_date}
                                        </time>
                                        <span className="text-teal-700 dark:text-teal-400">Minggu {day.week}</span>
                                    </div>
                                    <h3 className="text-base font-semibold leading-snug text-stone-900 dark:text-zinc-100">
                                        {day.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                        {day.excerpt}
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div>
                        <a
                            href={`${internship.site_url}daily`}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                        >
                            Buka semua catatan harian di field log
                            <span aria-hidden="true">&#8599;</span>
                        </a>
                    </div>
                </section>

                <section id="galeri" aria-labelledby="galeri-heading" className="scroll-mt-24 space-y-6">
                    <SectionHeader eyebrow="Galeri" title="Momen yang tersimpan." />

                    <p className="max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                        Sebagian dokumentasi visual dari perjalanan internship. Klik foto untuk melihat versi lebih
                        besar, lalu gunakan tombol panah untuk berpindah.
                    </p>

                    <InternshipGallery items={internship.gallery} />
                </section>

                <section id="proses" aria-labelledby="proses-heading" className="scroll-mt-24 space-y-6">
                    <SectionHeader eyebrow="Proses" title="Dari perjalanan hingga farewell night." />

                    <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {internship.steps.map((step) => (
                            <li
                                key={step.number}
                                className="flex flex-col gap-3 rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/70"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <span className="inline-flex size-9 items-center justify-center rounded-full bg-teal-700/10 text-sm font-semibold text-teal-700 dark:bg-teal-400/15 dark:text-teal-300">
                                        {step.number}
                                    </span>
                                    <span className="text-[11px] font-medium tracking-wide text-stone-600 uppercase dark:text-zinc-400">
                                        Tahap
                                    </span>
                                </div>
                                <div className="space-y-1.5">
                                    <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                                        {step.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                        {step.description}
                                    </p>
                                </div>
                                <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
                                    {step.tags.map((tag) => (
                                        <li
                                            key={tag}
                                            className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700 dark:bg-zinc-800 dark:text-zinc-300"
                                        >
                                            {tag}
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ol>
                </section>

                <section
                    aria-labelledby="cta-heading"
                    className="relative overflow-hidden rounded-[2rem] bg-teal-700 px-6 py-10 text-white sm:px-10 dark:bg-teal-500"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 right-0 size-64 rounded-full bg-white/10 blur-3xl"
                    />
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl space-y-2">
                            <p className="text-xs font-semibold tracking-[0.2em] text-teal-100 uppercase dark:text-teal-950/70">
                                Field Log / Cobden 2026
                            </p>
                            <h2
                                id="cta-heading"
                                className="text-3xl font-semibold tracking-tight sm:text-4xl dark:text-zinc-950"
                            >
                                Masih ada 347 momen yang bisa dijelajahi.
                            </h2>
                            <p className="text-sm leading-relaxed text-teal-50 dark:text-teal-950/80">
                                Field log lengkap berisi seluruh catatan harian, galeri, dan arsip kurasi selama
                                internship di Cobden Technical School.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <a
                                href={internship.site_url}
                                target="_blank"
                                rel="noreferrer noopener"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-50 dark:bg-zinc-950 dark:text-teal-300 dark:hover:bg-zinc-900"
                            >
                                Buka Field Log
                                <span aria-hidden="true">&#8599;</span>
                            </a>
                            <Link
                                href="/kontak"
                                prefetch
                                className="inline-flex items-center rounded-lg border border-white/30 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/10 dark:border-zinc-950/30 dark:text-zinc-950 dark:hover:bg-zinc-950/10"
                            >
                                Hubungi Saya
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </PortfolioLayout>
    );
}
