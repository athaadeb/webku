import { Link } from '@inertiajs/react';

import { SkillList } from '@/components/SkillList';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import type { Internship } from '@/types/internship';
import type { Profile } from '@/types/portfolio';

interface AboutProps {
    profile: Profile;
    internship: Internship;
}

export default function About({ profile, internship }: AboutProps) {
    return (
        <PortfolioLayout>
            <div className="space-y-12">
                <header className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-center">
                    <div className="space-y-4">
                        <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
                            Tentang Saya
                        </p>
                        <h1 className="text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl dark:text-zinc-100">
                            {profile.name} &mdash; {profile.role}
                        </h1>
                        <p className="max-w-2xl text-base leading-relaxed text-stone-600 sm:text-lg dark:text-zinc-400">
                            {profile.summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
                                <span
                                    aria-hidden="true"
                                    className="size-1.5 rounded-full bg-teal-600 dark:bg-teal-400"
                                />
                                Terbuka untuk kolaborasi
                            </span>
                            <span className="text-xs text-stone-500 dark:text-zinc-400">{profile.location}</span>
                        </div>
                    </div>

                    <div className="relative overflow-hidden rounded-[1.75rem] border border-stone-200/80 bg-white shadow-sm shadow-stone-900/5 dark:border-zinc-800 dark:bg-zinc-900">
                        <div className="relative aspect-[4/3]">
                            <img
                                src={profile.portrait}
                                alt={`Foto profil ${profile.name}`}
                                width={640}
                                height={640}
                                loading="eager"
                                decoding="async"
                                className="absolute inset-0 size-full object-cover"
                            />
                            <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/10 to-transparent"
                            />
                            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                                <p className="text-[10px] font-semibold tracking-[0.2em] text-white/70 uppercase">
                                    Profil
                                </p>
                                <p className="mt-1 text-base font-semibold tracking-tight">{profile.name}</p>
                            </div>
                        </div>

                        <dl className="grid grid-cols-2 divide-x divide-stone-200 border-t border-stone-200 dark:divide-zinc-800 dark:border-zinc-800">
                            <div className="p-3 text-center">
                                <dt className="text-[10px] font-medium tracking-wide text-stone-500 uppercase dark:text-zinc-500">
                                    Keahlian
                                </dt>
                                <dd className="mt-0.5 text-lg font-semibold tracking-tight">{profile.skills.length}</dd>
                            </div>
                            <div className="p-3 text-center">
                                <dt className="text-[10px] font-medium tracking-wide text-stone-500 uppercase dark:text-zinc-500">
                                    Magang
                                </dt>
                                <dd className="mt-0.5 text-lg font-semibold tracking-tight">Cobden 2026</dd>
                            </div>
                        </dl>
                    </div>
                </header>

                <section aria-labelledby="bio-heading" className="grid gap-6 lg:grid-cols-[0.38fr_0.62fr] lg:gap-10">
                    <div className="space-y-2 self-start border-l-2 border-teal-700/30 pl-4 dark:border-teal-400/30">
                        <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                            Cerita
                        </p>
                        <h2
                            id="bio-heading"
                            className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100"
                        >
                            Cerita Singkat
                        </h2>
                        <p className="max-w-xs text-sm leading-relaxed text-stone-500 dark:text-zinc-500">
                            Sedikit konteks tentang perjalanan belajar dan hal yang sedang saya kerjakan.
                        </p>
                    </div>
                    <div className="space-y-4 text-base leading-relaxed text-stone-700 dark:text-zinc-300">
                        {profile.bio.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                        ))}
                    </div>
                </section>

                <section
                    aria-labelledby="internship-about-heading"
                    className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900/70"
                >
                    <div className="grid sm:grid-cols-[16rem_1fr] sm:items-center sm:gap-6">
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100 sm:m-5 sm:mr-0 sm:rounded-xl dark:bg-zinc-950">
                            <img
                                src={internship.weeks[0]?.image ?? internship.hero_images[0]}
                                alt="Dokumentasi Summer Internship di Cobden Technical School"
                                loading="lazy"
                                decoding="async"
                                className="absolute inset-0 size-full object-cover"
                            />
                        </div>
                        <div className="space-y-4 p-6">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5 font-medium text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                                    {internship.eyebrow}
                                </span>
                                <span className="text-stone-500 dark:text-zinc-400">{internship.period}</span>
                            </div>
                            <div className="space-y-2">
                                <h2
                                    id="internship-about-heading"
                                    className="text-xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100"
                                >
                                    {internship.title} di {internship.school}
                                </h2>
                                <p className="text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                                    {internship.summary}
                                </p>
                            </div>
                            <Link
                                href="/magang"
                                prefetch
                                className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                            >
                                Lihat dokumentasi lengkap
                                <span aria-hidden="true">&rarr;</span>
                            </Link>
                        </div>
                    </div>
                </section>

                <section aria-labelledby="skills-heading" className="space-y-5">
                    <h2 id="skills-heading" className="text-xl font-semibold text-stone-900 dark:text-zinc-100">
                        Keahlian
                    </h2>
                    <SkillList skills={profile.skills} />
                </section>

                <section aria-labelledby="interests-heading" className="space-y-4">
                    <h2 id="interests-heading" className="text-xl font-semibold text-stone-900 dark:text-zinc-100">
                        Fokus Belajar Saat Ini
                    </h2>
                    <ul className="flex flex-wrap gap-2">
                        {profile.interests.map((interest) => (
                            <li
                                key={interest}
                                className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-sm font-medium text-stone-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
                            >
                                {interest}
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="flex flex-col items-start justify-between gap-4 rounded-xl border border-stone-200/80 bg-white p-6 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900/70">
                    <div className="space-y-1">
                        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                            Tertarik berdiskusi atau berkolaborasi?
                        </h2>
                        <p className="text-sm text-stone-600 dark:text-zinc-400">
                            Lihat daftar proyek yang pernah saya kerjakan atau kirim pesan langsung.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <Link
                            href="/proyek"
                            prefetch
                            className="rounded-lg border border-stone-300 px-3.5 py-2 text-sm font-medium text-stone-800 transition hover:border-teal-700/50 hover:text-teal-700 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-teal-400/50 dark:hover:text-teal-400"
                        >
                            Lihat Proyek
                        </Link>
                        <Link
                            href="/kontak"
                            prefetch
                            className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                        >
                            Kirim Pesan
                        </Link>
                    </div>
                </section>
            </div>
        </PortfolioLayout>
    );
}
