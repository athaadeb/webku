import { Link, useForm } from '@inertiajs/react';
import { type FormEvent, type ReactNode } from 'react';

import { AdminLayout } from '@/layouts/AdminLayout';
import type { Profile, Skill } from '@/types/portfolio';

interface HomepageProps {
    profile: Profile;
}

interface FieldProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    hint?: string;
    placeholder?: string;
    onChange: (value: string) => void;
}

function Field({ id, label, value, error, hint, placeholder, onChange }: FieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <input
                id={id}
                name={id}
                type="text"
                value={value}
                placeholder={placeholder}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            {hint && !error && <p className="text-xs text-stone-500 dark:text-zinc-500">{hint}</p>}
            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

interface TextAreaProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    hint?: string;
    rows?: number;
    onChange: (value: string) => void;
}

function TextArea({ id, label, value, error, hint, rows = 4, onChange }: TextAreaProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <textarea
                id={id}
                name={id}
                rows={rows}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            />
            {hint && !error && <p className="text-xs text-stone-500 dark:text-zinc-500">{hint}</p>}
            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

function SectionCard({
    eyebrow,
    title,
    description,
    children,
}: {
    eyebrow: string;
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <section className="rounded-3xl border border-stone-200/80 bg-white p-6 sm:p-7 dark:border-zinc-800 dark:bg-zinc-900">
            <div className="mb-5 space-y-1">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                    {eyebrow}
                </p>
                <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
                <p className="text-sm text-stone-600 dark:text-zinc-400">{description}</p>
            </div>
            {children}
        </section>
    );
}

function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-stone-300 px-3.5 py-2 text-sm font-medium text-stone-600 transition hover:border-teal-700/50 hover:text-teal-700 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-teal-400/50 dark:hover:text-teal-400"
        >
            <span aria-hidden="true">+</span>
            {children}
        </button>
    );
}

export default function Homepage({ profile }: HomepageProps) {
    const { data, setData, put, processing, errors } = useForm({
        name: profile.name,
        role: profile.role,
        location: profile.location,
        tagline: profile.tagline,
        summary: profile.summary,
        portrait: profile.portrait,
        bio: profile.bio ?? [],
        interests: profile.interests ?? [],
        skills: profile.skills ?? [],
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put('/admin/beranda');
    }

    function updateSkill(index: number, key: keyof Skill, value: string) {
        setData(
            'skills',
            data.skills.map((skill, skillIndex) => (skillIndex === index ? { ...skill, [key]: value } : skill)),
        );
    }

    function updateBio(index: number, value: string) {
        setData(
            'bio',
            data.bio.map((paragraph, paragraphIndex) => (paragraphIndex === index ? value : paragraph)),
        );
    }

    function updateInterest(index: number, value: string) {
        setData(
            'interests',
            data.interests.map((interest, interestIndex) => (interestIndex === index ? value : interest)),
        );
    }

    function removeBio(index: number) {
        setData(
            'bio',
            data.bio.filter((_, itemIndex) => itemIndex !== index),
        );
    }

    function removeInterest(index: number) {
        setData(
            'interests',
            data.interests.filter((_, itemIndex) => itemIndex !== index),
        );
    }

    function removeSkill(index: number) {
        setData(
            'skills',
            data.skills.filter((_, itemIndex) => itemIndex !== index),
        );
    }

    return (
        <AdminLayout
            title="Kelola Beranda"
            description="Ubah profil, cerita, minat, dan keahlian yang tampil di homepage."
            actions={
                <Link
                    href="/"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
                >
                    Lihat beranda
                    <span aria-hidden="true">&#8599;</span>
                </Link>
            }
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <SectionCard
                    eyebrow="Identitas"
                    title="Profil utama"
                    description="Nama, peran, dan foto yang muncul paling atas di homepage."
                >
                    <div className="grid gap-5 lg:grid-cols-[1fr_220px]">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                id="name"
                                label="Nama lengkap"
                                value={data.name}
                                error={errors.name}
                                onChange={(value) => setData('name', value)}
                            />
                            <Field
                                id="role"
                                label="Peran"
                                value={data.role}
                                error={errors.role}
                                onChange={(value) => setData('role', value)}
                            />
                            <Field
                                id="location"
                                label="Lokasi"
                                value={data.location}
                                error={errors.location}
                                onChange={(value) => setData('location', value)}
                            />
                            <Field
                                id="portrait"
                                label="Path foto profil"
                                value={data.portrait}
                                error={errors.portrait}
                                hint="Contoh: /images/profile-cobden.webp"
                                onChange={(value) => setData('portrait', value)}
                            />
                        </div>

                        <div className="mx-auto w-full max-w-[220px] space-y-2 lg:mx-0">
                            <p className="text-sm font-medium">Pratinjau foto</p>
                            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-stone-100 dark:border-zinc-800 dark:bg-zinc-950">
                                {data.portrait ? (
                                    <img
                                        src={data.portrait}
                                        alt="Pratinjau foto profil"
                                        className="aspect-square w-full object-cover"
                                    />
                                ) : (
                                    <div className="flex aspect-square items-center justify-center p-4 text-center text-xs text-stone-500 dark:text-zinc-500">
                                        Path foto belum diisi
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 space-y-5">
                        <Field
                            id="tagline"
                            label="Tagline"
                            value={data.tagline}
                            error={errors.tagline}
                            hint="Satu kalimat singkat yang tampil di bawah nama."
                            onChange={(value) => setData('tagline', value)}
                        />
                        <TextArea
                            id="summary"
                            label="Ringkasan"
                            value={data.summary}
                            error={errors.summary}
                            rows={4}
                            hint="Dipakai di halaman Tentang dan deskripsi situs."
                            onChange={(value) => setData('summary', value)}
                        />
                    </div>
                </SectionCard>

                <SectionCard
                    eyebrow="Cerita"
                    title="Paragraf bio"
                    description="Setiap paragraf tampil berurutan di halaman Tentang."
                >
                    <div className="space-y-4">
                        {data.bio.map((paragraph, index) => (
                            <div key={index} className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                    <label htmlFor={`bio-${index}`} className="text-sm font-medium">
                                        Paragraf {index + 1}
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => removeBio(index)}
                                        className="text-xs font-medium text-red-600 transition hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                    >
                                        Hapus
                                    </button>
                                </div>
                                <textarea
                                    id={`bio-${index}`}
                                    name={`bio-${index}`}
                                    rows={3}
                                    value={paragraph}
                                    onChange={(event) => updateBio(index, event.target.value)}
                                    aria-invalid={Boolean(errors[`bio.${index}`])}
                                    className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm leading-relaxed text-stone-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                />
                                {errors[`bio.${index}`] && (
                                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                        {errors[`bio.${index}`]}
                                    </p>
                                )}
                            </div>
                        ))}

                        <AddButton onClick={() => setData('bio', [...data.bio, ''])}>Tambah paragraf</AddButton>
                    </div>
                </SectionCard>

                <SectionCard
                    eyebrow="Fokus"
                    title="Minat yang sedang dipelajari"
                    description="Tampil sebagai chip di homepage dan halaman Tentang."
                >
                    <div className="space-y-3">
                        {data.interests.map((interest, index) => (
                            <div key={index} className="flex items-start gap-2">
                                <div className="flex-1 space-y-1">
                                    <input
                                        type="text"
                                        value={interest}
                                        aria-label={`Minat ${index + 1}`}
                                        onChange={(event) => updateInterest(index, event.target.value)}
                                        aria-invalid={Boolean(errors[`interests.${index}`])}
                                        className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
                                    />
                                    {errors[`interests.${index}`] && (
                                        <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                            {errors[`interests.${index}`]}
                                        </p>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeInterest(index)}
                                    aria-label={`Hapus minat ${index + 1}`}
                                    className="mt-1 inline-flex size-9 items-center justify-center rounded-xl border border-stone-200 text-stone-500 transition hover:border-red-500/40 hover:text-red-600 dark:border-zinc-800 dark:text-zinc-400 dark:hover:border-red-400/40 dark:hover:text-red-400"
                                >
                                    &times;
                                </button>
                            </div>
                        ))}

                        <AddButton onClick={() => setData('interests', [...data.interests, ''])}>
                            Tambah minat
                        </AddButton>
                    </div>
                </SectionCard>

                <SectionCard
                    eyebrow="Keahlian"
                    title="Kartu keahlian"
                    description="Muncul sebagai bento keahlian di homepage dan daftar lengkap di halaman Tentang."
                >
                    <div className="space-y-4">
                        {data.skills.map((skill, index) => (
                            <div
                                key={index}
                                className="rounded-2xl border border-stone-200 bg-stone-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-950/50"
                            >
                                <div className="mb-3 flex items-center justify-between gap-2">
                                    <p className="text-sm font-semibold">Keahlian {index + 1}</p>
                                    <button
                                        type="button"
                                        onClick={() => removeSkill(index)}
                                        className="text-xs font-medium text-red-600 transition hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                                    >
                                        Hapus
                                    </button>
                                </div>

                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="space-y-1">
                                        <label
                                            htmlFor={`skill-name-${index}`}
                                            className="block text-xs font-medium text-stone-600 dark:text-zinc-400"
                                        >
                                            Nama
                                        </label>
                                        <input
                                            id={`skill-name-${index}`}
                                            type="text"
                                            value={skill.name}
                                            onChange={(event) => updateSkill(index, 'name', event.target.value)}
                                            aria-invalid={Boolean(errors[`skills.${index}.name`])}
                                            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                        />
                                        {errors[`skills.${index}.name`] && (
                                            <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                                {errors[`skills.${index}.name`]}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-1">
                                        <label
                                            htmlFor={`skill-category-${index}`}
                                            className="block text-xs font-medium text-stone-600 dark:text-zinc-400"
                                        >
                                            Kategori
                                        </label>
                                        <input
                                            id={`skill-category-${index}`}
                                            type="text"
                                            value={skill.category}
                                            onChange={(event) => updateSkill(index, 'category', event.target.value)}
                                            aria-invalid={Boolean(errors[`skills.${index}.category`])}
                                            className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                        />
                                        {errors[`skills.${index}.category`] && (
                                            <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                                {errors[`skills.${index}.category`]}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="mt-3 space-y-1">
                                    <label
                                        htmlFor={`skill-description-${index}`}
                                        className="block text-xs font-medium text-stone-600 dark:text-zinc-400"
                                    >
                                        Deskripsi
                                    </label>
                                    <textarea
                                        id={`skill-description-${index}`}
                                        rows={2}
                                        value={skill.description}
                                        onChange={(event) => updateSkill(index, 'description', event.target.value)}
                                        aria-invalid={Boolean(errors[`skills.${index}.description`])}
                                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                                    />
                                    {errors[`skills.${index}.description`] && (
                                        <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                            {errors[`skills.${index}.description`]}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}

                        <AddButton
                            onClick={() =>
                                setData('skills', [...data.skills, { name: '', category: '', description: '' }])
                            }
                        >
                            Tambah keahlian
                        </AddButton>
                    </div>
                </SectionCard>

                <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white/95 p-3 shadow-lg shadow-stone-900/5 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95">
                    <p className="px-2 text-xs text-stone-500 dark:text-zinc-400">
                        Perubahan langsung tampil di homepage setelah disimpan.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            href="/admin"
                            className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan perubahan'}
                        </button>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
