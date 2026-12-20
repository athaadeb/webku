import { Link } from '@inertiajs/react';
import { Fragment } from 'react';

import { InternshipSpotlight } from '@/components/InternshipSpotlight';
import { CountUp, Reveal, SpotlightCard } from '@/components/Motion';
import { PostCard } from '@/components/PostCard';
import { ProjectCard } from '@/components/ProjectCard';
import { SectionHeader } from '@/components/SectionHeader';
import { SkillList } from '@/components/SkillList';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';
import type { Internship } from '@/types/internship';
import type { Post, Profile, Project } from '@/types/portfolio';

interface HomeProps {
    profile: Profile;
    internship: Internship;
    featuredProjects: Project[];
    recentPosts: Post[];
}

export default function Home({ profile, internship, featuredProjects, recentPosts }: HomeProps) {
    const [firstName, ...restName] = profile.name.split(' ');
    const lastName = restName.join(' ');
    const internshipDays = internship.stats[0]?.value ?? '20';
    const internshipLabel = internship.stats[0]?.label ?? 'Hari';

    return (
        <PortfolioLayout>
            <div className="space-y-14 sm:space-y-20">
                <section aria-labelledby="hero-heading" className="relative">
                    <div className="grid gap-4 lg:grid-cols-[1.45fr_0.55fr]">
                        <SpotlightCard className="relative overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white p-6 sm:p-9 dark:border-zinc-800 dark:bg-zinc-900">
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-teal-400/20 blur-3xl"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -bottom-24 -left-12 size-64 rounded-full bg-amber-300/25 blur-3xl"
                            />

                            <div className="relative flex h-full min-h-[22rem] flex-col justify-between gap-7">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300">
                                        <span
                                            aria-hidden="true"
                                            className="size-2 animate-pulse rounded-full bg-teal-600 dark:bg-teal-400"
                                        />
                                        Terbuka untuk kolaborasi
                                    </span>
                                    <span className="text-xs font-medium text-stone-600 dark:text-zinc-300">
                                        {profile.role} &middot; {profile.location}
                                    </span>
                                </div>

                                <div className="space-y-5">
                                    <h1
                                        id="hero-heading"
                                        className="text-5xl leading-[0.95] font-semibold tracking-tighter text-stone-900 sm:text-6xl lg:text-7xl dark:text-zinc-100"
                                    >
                                        <span className="block">{firstName}</span>
                                        {lastName && (
                                            <span className="block font-serif font-normal text-teal-700 italic dark:text-teal-400">
                                                {lastName}
                                            </span>
                                        )}
                                    </h1>
                                    <p className="max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg dark:text-zinc-400">
                                        {profile.tagline}
                                    </p>
                                </div>

                                <div className="space-y-5">
                                    <ul className="flex flex-wrap gap-2" aria-label="Fokus belajar">
                                        {profile.interests.slice(0, 4).map((interest) => (
                                            <li
                                                key={interest}
                                                className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700 dark:bg-zinc-800 dark:text-zinc-300"
                                            >
                                                {interest}
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="flex flex-wrap items-center gap-3">
                                        <Link
                                            href="/proyek"
                                            prefetch
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                                        >
                                            Lihat proyek
                                            <span aria-hidden="true">&rarr;</span>
                                        </Link>
                                        <Link
                                            href="/kontak"
                                            prefetch
                                            className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 transition hover:border-teal-700/50 hover:text-teal-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-teal-400/50 dark:hover:text-teal-400"
                                        >
                                            Hubungi saya
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </SpotlightCard>

                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                            <div className="relative min-h-[19rem] overflow-hidden rounded-[2rem] border border-stone-200/80 bg-stone-900 dark:border-zinc-800 sm:min-h-[21rem]">
                                <img
                                    src={profile.portrait}
                                    alt={`Foto profil ${profile.name}`}
                                    width={640}
                                    height={640}
                                    loading="eager"
                                    decoding="async"
                                    fetchPriority="high"
                                    className="absolute inset-0 size-full object-cover"
                                />
                                <div
                                    aria-hidden="true"
                                    className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/10 to-transparent"
                                />
                                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                                    <p className="text-[11px] font-semibold tracking-[0.2em] text-white/70 uppercase">
                                        Portofolio personal
                                    </p>
                                    <p className="mt-1 text-lg font-semibold tracking-tight">{profile.name}</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="flex flex-col justify-between rounded-[1.5rem] bg-teal-700 p-5 text-white transition-transform duration-300 hover:-translate-y-0.5 dark:bg-teal-500 dark:text-zinc-950">
                                    <p className="text-xs font-semibold tracking-[0.15em] text-teal-50 uppercase dark:text-zinc-950">
                                        Keahlian
                                    </p>
                                    <p className="mt-6 text-4xl font-semibold tracking-tight">
                                        <CountUp value={profile.skills.length} />
                                    </p>
                                    <p className="mt-1 text-xs text-teal-50 dark:text-zinc-950">sedang diasah</p>
                                </div>
                                <div className="flex flex-col justify-between rounded-[1.5rem] bg-amber-300 p-5 text-stone-950 transition-transform duration-300 hover:-translate-y-0.5">
                                    <p className="text-xs font-semibold tracking-[0.15em] text-stone-900 uppercase">
                                        Magang
                                    </p>
                                    <p className="mt-6 text-4xl font-semibold tracking-tight">
                                        {Number.isFinite(Number(internshipDays)) ? (
                                            <CountUp value={Number(internshipDays)} />
                                        ) : (
                                            internshipDays
                                        )}
                                    </p>
                                    <p className="mt-1 text-xs text-stone-900">{internshipLabel} di Cobden</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                <section
                    aria-label="Fokus belajar saat ini"
                    className="rounded-2xl border border-stone-200/80 bg-white px-5 py-3.5 dark:border-zinc-800 dark:bg-zinc-900"
                >
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                        <span className="text-[11px] font-semibold tracking-[0.2em] text-stone-600 uppercase dark:text-zinc-400">
                            Sedang dipelajari
                        </span>
                        {profile.interests.map((interest, index) => (
                            <Fragment key={interest}>
                                {index > 0 && (
                                    <span aria-hidden="true" className="text-stone-300 dark:text-zinc-700">
                                        &#10022;
                                    </span>
                                )}
                                <span className="text-sm font-medium text-stone-700 dark:text-zinc-300">
                                    {interest}
                                </span>
                            </Fragment>
                        ))}
                    </div>
                </section>

                <div className="relative space-y-14 sm:space-y-20 lg:pl-8">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-2 bottom-2 left-2 hidden w-px bg-gradient-to-b from-teal-500/60 via-stone-300/80 to-teal-500/40 lg:block dark:via-zinc-800"
                    />

                    <Reveal>
                        <div className="relative">
                            <span
                                aria-hidden="true"
                                className="absolute top-6 -left-[29px] hidden size-2.5 rounded-full border-2 border-stone-50 bg-teal-600 shadow-[0_0_0_4px_rgba(20,184,166,0.15)] lg:block dark:border-zinc-950 dark:bg-teal-400"
                            />
                            <InternshipSpotlight internship={internship} />
                        </div>
                    </Reveal>

                    <Reveal delayMs={60}>
                        <section aria-label="Keahlian utama" className="relative space-y-6">
                            <span
                                aria-hidden="true"
                                className="absolute top-2 -left-[29px] hidden size-2.5 rounded-full border-2 border-stone-50 bg-teal-600 shadow-[0_0_0_4px_rgba(20,184,166,0.15)] lg:block dark:border-zinc-950 dark:bg-teal-400"
                            />
                            <SectionHeader
                                eyebrow="Kemampuan"
                                title="Skill stack yang terus tumbuh"
                                actionHref="/tentang"
                                actionLabel="Profil lengkap"
                            />
                            <SkillList skills={profile.skills} compact />
                        </section>
                    </Reveal>

                    <Reveal delayMs={60}>
                        <section aria-label="Proyek pilihan" className="relative space-y-6">
                            <span
                                aria-hidden="true"
                                className="absolute top-2 -left-[29px] hidden size-2.5 rounded-full border-2 border-stone-50 bg-teal-600 shadow-[0_0_0_4px_rgba(20,184,166,0.15)] lg:block dark:border-zinc-950 dark:bg-teal-400"
                            />
                            <SectionHeader
                                eyebrow="Portofolio"
                                title="Proyek pilihan"
                                actionHref="/proyek"
                                actionLabel="Semua proyek"
                            />
                            {featuredProjects.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {featuredProjects.map((project) => (
                                        <ProjectCard key={project.id} project={project} />
                                    ))}
                                </div>
                            ) : (
                                <p className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                                    Belum ada proyek pilihan yang ditampilkan.
                                </p>
                            )}
                        </section>
                    </Reveal>

                    <Reveal delayMs={60}>
                        <section aria-label="Artikel terbaru" className="relative space-y-6">
                            <span
                                aria-hidden="true"
                                className="absolute top-2 -left-[29px] hidden size-2.5 rounded-full border-2 border-stone-50 bg-teal-600 shadow-[0_0_0_4px_rgba(20,184,166,0.15)] lg:block dark:border-zinc-950 dark:bg-teal-400"
                            />
                            <SectionHeader
                                eyebrow="Blog"
                                title="Catatan belajar terbaru"
                                actionHref="/blog"
                                actionLabel="Semua tulisan"
                            />
                            {recentPosts.length > 0 ? (
                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    {recentPosts.map((post) => (
                                        <PostCard key={post.id} post={post} />
                                    ))}
                                </div>
                            ) : (
                                <p className="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                                    Belum ada artikel yang diterbitkan.
                                </p>
                            )}
                        </section>
                    </Reveal>

                    <Reveal delayMs={60}>
                        <SpotlightCard
                            glowColor="rgba(255, 255, 255, 0.14)"
                            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-teal-700 via-teal-800 to-emerald-900 p-7 text-white sm:p-10"
                        >
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full border border-white/15"
                            />
                            <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -bottom-24 left-16 size-64 rounded-full bg-white/10 blur-3xl"
                            />

                            <div className="relative grid gap-6 sm:grid-cols-[1.5fr_auto] sm:items-end">
                                <div>
                                    <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-100 uppercase">
                                        Kolaborasi
                                    </p>
                                    <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
                                        Punya ide atau proyek bareng?{' '}
                                        <span className="font-serif font-normal italic">Ayo ngobrol.</span>
                                    </h2>
                                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-teal-50">
                                        Saya terbuka untuk tugas kelompok, presentasi, desain materi, atau sekadar
                                        bertukar ide belajar.
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href="/kontak"
                                        prefetch
                                        className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-stone-900 transition hover:bg-stone-100"
                                    >
                                        Kirim pesan
                                    </Link>
                                    <Link
                                        href="/magang"
                                        prefetch
                                        className="inline-flex items-center justify-center rounded-xl border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
                                    >
                                        Lihat magang
                                    </Link>
                                </div>
                            </div>
                        </SpotlightCard>
                    </Reveal>
                </div>
            </div>
        </PortfolioLayout>
    );
}
