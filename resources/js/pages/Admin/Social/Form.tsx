import { Link, useForm } from '@inertiajs/react';
import { type FormEvent, type ReactNode } from 'react';

import { SocialLinkCard } from '@/components/SocialLinkCard';
import { AdminLayout } from '@/layouts/AdminLayout';
import { platformLabel, SOCIAL_PLATFORMS } from '@/lib/social';
import type { SocialLink } from '@/types/portfolio';

interface SocialFormProps {
    link?: SocialLink | null;
}

interface FieldProps {
    id: string;
    label: string;
    value: string;
    error?: string;
    hint?: string;
    placeholder?: string;
    type?: 'text' | 'number';
    onChange: (value: string) => void;
}

function Field({ id, label, value, error, hint, placeholder, type = 'text', onChange }: FieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <input
                id={id}
                name={id}
                type={type}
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

function SelectField({
    id,
    label,
    value,
    error,
    children,
    onChange,
}: {
    id: string;
    label: string;
    value: string;
    error?: string;
    children: ReactNode;
    onChange: (value: string) => void;
}) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium">
                {label}
            </label>
            <select
                id={id}
                name={id}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
                {children}
            </select>
            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}

export default function SocialForm({ link }: SocialFormProps) {
    const { data, setData, post, put, processing, errors } = useForm({
        platform: link?.platform ?? 'instagram',
        label: link?.label ?? 'Instagram',
        url: link?.url ?? '',
        handle: link?.handle ?? '',
        sort_order: link?.sort_order ?? 0,
    });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (link) {
            put(`/admin/sosial/${link.id}`);
        } else {
            post('/admin/sosial');
        }
    }

    function changePlatform(value: string) {
        const previousLabel = platformLabel(data.platform);
        const nextLabel = !data.label || data.label === previousLabel ? platformLabel(value) : data.label;

        setData({ ...data, platform: value, label: nextLabel });
    }

    return (
        <AdminLayout
            title={link ? 'Ubah Tautan Sosial' : 'Tambah Tautan Sosial'}
            description={
                link
                    ? 'Perbarui platform, alamat, dan urutan tampil.'
                    : 'Tambahkan kanal sosial baru ke halaman kontak.'
            }
        >
            <form onSubmit={handleSubmit} noValidate className="grid gap-5 xl:grid-cols-[1fr_300px] xl:items-start">
                <div className="space-y-5 rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="grid gap-5 sm:grid-cols-2">
                        <SelectField
                            id="platform"
                            label="Platform"
                            value={data.platform}
                            error={errors.platform}
                            onChange={changePlatform}
                        >
                            {SOCIAL_PLATFORMS.map((platform) => (
                                <option key={platform.value} value={platform.value}>
                                    {platform.label}
                                </option>
                            ))}
                        </SelectField>

                        <Field
                            id="label"
                            label="Label tampilan"
                            value={data.label}
                            error={errors.label}
                            hint="Nama yang muncul di kartu kontak."
                            onChange={(value) => setData('label', value)}
                        />

                        <Field
                            id="handle"
                            label="Handle / username (opsional)"
                            value={data.handle}
                            error={errors.handle}
                            hint="Contoh: @athaadeb atau nama@email.com."
                            onChange={(value) => setData('handle', value)}
                        />

                        <Field
                            id="sort_order"
                            label="Urutan tampil"
                            type="number"
                            value={String(data.sort_order)}
                            error={errors.sort_order}
                            hint="Angka kecil tampil lebih dulu."
                            onChange={(value) => setData('sort_order', Number(value))}
                        />
                    </div>

                    <Field
                        id="url"
                        label="URL / alamat"
                        value={data.url}
                        error={errors.url}
                        placeholder="@athaadeb atau https://instagram.com/athaadeb"
                        hint="Bisa isi URL lengkap, @username, atau alamat email. Sistem akan merapikan otomatis."
                        onChange={(value) => setData('url', value)}
                    />

                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-stone-100 pt-4 dark:border-zinc-800">
                        <Link
                            href="/admin/sosial"
                            className="inline-flex items-center justify-center rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
                        >
                            Batal
                        </Link>
                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex items-center justify-center rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan tautan'}
                        </button>
                    </div>
                </div>

                <aside className="space-y-4 rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                    <div>
                        <p className="text-[11px] font-semibold tracking-[0.2em] text-teal-700 uppercase dark:text-teal-400">
                            Pratinjau
                        </p>
                        <p className="mt-1 text-xs text-stone-500 dark:text-zinc-500">
                            Tampil seperti ini di halaman kontak.
                        </p>
                    </div>

                    <SocialLinkCard
                        asLink={false}
                        platform={data.platform}
                        label={data.label || platformLabel(data.platform)}
                        url={data.url}
                        handle={data.handle || null}
                    />

                    <div className="rounded-xl bg-stone-50 p-3 text-xs leading-relaxed text-stone-600 dark:bg-zinc-950/60 dark:text-zinc-400">
                        <p className="font-semibold text-stone-700 dark:text-zinc-300">Tips</p>
                        <ul className="mt-1.5 list-disc space-y-1 pl-4">
                            <li>Instagram/X/GitHub bisa diisi `@username`.</li>
                            <li>Email bisa diisi alamat email langsung.</li>
                            <li>Website bisa diisi domain tanpa `https://`.</li>
                        </ul>
                    </div>
                </aside>
            </form>
        </AdminLayout>
    );
}
