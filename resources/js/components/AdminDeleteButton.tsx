import { router } from '@inertiajs/react';
import { useState } from 'react';

interface DeleteButtonProps {
    url: string;
    itemLabel: string;
    label?: string;
}

export function DeleteButton({ url, itemLabel, label = 'Hapus' }: DeleteButtonProps) {
    const [confirming, setConfirming] = useState(false);
    const [processing, setProcessing] = useState(false);

    function destroy() {
        router.delete(url, {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => {
                setProcessing(false);
                setConfirming(false);
            },
        });
    }

    if (!confirming) {
        return (
            <button
                type="button"
                onClick={() => setConfirming(true)}
                className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:border-red-500/40 hover:text-red-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-red-400/40 dark:hover:text-red-400"
            >
                {label}
            </button>
        );
    }

    return (
        <span className="inline-flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-stone-600 dark:text-zinc-400">Hapus {itemLabel}?</span>
            <button
                type="button"
                onClick={destroy}
                disabled={processing}
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-red-500 dark:text-white dark:hover:bg-red-400"
            >
                {processing ? 'Menghapus...' : 'Ya, hapus'}
            </button>
            <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={processing}
                className="inline-flex items-center justify-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
                Batal
            </button>
        </span>
    );
}
