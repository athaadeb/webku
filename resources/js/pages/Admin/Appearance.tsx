import { useForm } from '@inertiajs/react';
import { type FormEvent } from 'react';

import { AdminLayout } from '@/layouts/AdminLayout';

interface AppearanceProps {
    theme: string;
}

const THEME_OPTIONS = [
    {
        value: 'clean',
        label: 'Bersih',
        description: 'Latar terang dengan aksen teal yang tenang. Cocok untuk pembaca umum.',
        swatch: 'bg-stone-50 border-stone-200',
    },
    {
        value: 'dark',
        label: 'Gelap',
        description: 'Latar gelap dengan aksen teal terang. Nyaman untuk membaca malam hari.',
        swatch: 'bg-zinc-950 border-zinc-700',
    },
    {
        value: 'acid',
        label: 'Asam',
        description: 'Latar hampir hitam dengan teks hijau neon. Tampilan berani dan kontras tinggi.',
        swatch: 'bg-[#080a00] border-[#d4ff4f]',
    },
];

export default function Appearance({ theme }: AppearanceProps) {
    const { data, setData, put, processing, errors } = useForm({ theme });

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        put('/admin/tampilan');
    }

    return (
        <AdminLayout
            title="Tampilan"
            description="Pilih tema default yang dipakai pengunjung saat pertama kali membuka situs."
        >
            <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6 rounded-2xl border border-stone-200/80 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900"
            >
                <fieldset className="space-y-3">
                    <legend className="text-sm font-medium">Tema default</legend>
                    <div className="grid gap-3 sm:grid-cols-3">
                        {THEME_OPTIONS.map((option) => {
                            const active = data.theme === option.value;

                            return (
                                <label
                                    key={option.value}
                                    className={`flex cursor-pointer flex-col gap-3 rounded-xl border p-4 transition ${
                                        active
                                            ? 'border-teal-600 bg-teal-50/60 dark:border-teal-400 dark:bg-teal-400/10'
                                            : 'border-stone-200 hover:border-teal-600/40 dark:border-zinc-700 dark:hover:border-teal-400/40'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="theme"
                                        value={option.value}
                                        checked={active}
                                        onChange={() => setData('theme', option.value)}
                                        className="sr-only"
                                    />
                                    <span className={`h-14 rounded-lg border ${option.swatch}`} aria-hidden="true" />
                                    <span className="space-y-1">
                                        <span className="block text-sm font-semibold">{option.label}</span>
                                        <span className="block text-xs leading-relaxed text-stone-500 dark:text-zinc-400">
                                            {option.description}
                                        </span>
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                    {errors.theme && (
                        <p className="text-xs font-medium text-red-600 dark:text-red-400">{errors.theme}</p>
                    )}
                </fieldset>

                <p className="text-xs leading-relaxed text-stone-500 dark:text-zinc-500">
                    Pengunjung yang pernah memilih tema sendiri tetap memakai pilihan mereka. Tema ini hanya menjadi
                    default ketika belum ada pilihan tersimpan.
                </p>

                <div className="flex items-center justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="inline-flex items-center justify-center rounded-lg bg-teal-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan tema'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
