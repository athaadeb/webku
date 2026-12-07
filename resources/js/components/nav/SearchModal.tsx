import { router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { ArrowRightIcon, SearchIcon } from '@/components/nav/NavIcons';
import { type NavSearchItem } from '@/components/nav/types';

interface SearchModalProps {
    open: boolean;
    items: NavSearchItem[];
    onClose: () => void;
}

export function SearchModal({ open, items, onClose }: SearchModalProps) {
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    const results = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) {
            return items.slice(0, 8);
        }

        return items
            .filter(
                (item) =>
                    item.title.toLowerCase().includes(q) ||
                    item.subtitle.toLowerCase().includes(q) ||
                    item.group.toLowerCase().includes(q),
            )
            .slice(0, 10);
    }, [items, query]);

    useEffect(() => {
        if (!open) {
            setQuery('');
            setActiveIndex(0);
            return;
        }

        const timer = window.setTimeout(() => {
            inputRef.current?.focus();
        }, 20);

        return () => window.clearTimeout(timer);
    }, [open]);

    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    if (!open) {
        return null;
    }

    function navigateTo(href: string) {
        onClose();
        router.visit(href);
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (event.key === 'Escape') {
            event.preventDefault();
            onClose();
            return;
        }

        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
            return;
        }

        if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((prev) => (results.length === 0 ? 0 : (prev - 1 + results.length) % results.length));
            return;
        }

        if (event.key === 'Enter' && results[activeIndex]) {
            event.preventDefault();
            navigateTo(results[activeIndex].href);
        }
    }

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Pencarian cepat"
            onKeyDown={handleKeyDown}
            className="fixed inset-0 z-50 flex items-start justify-center bg-stone-950/50 px-4 pt-20 backdrop-blur-sm dark:bg-black/70"
            onClick={onClose}
        >
            <div
                onClick={(event) => event.stopPropagation()}
                className="w-full max-w-xl overflow-hidden rounded-3xl border border-stone-200/80 bg-white/95 shadow-2xl shadow-stone-900/20 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/95"
            >
                <div className="flex items-center gap-3 border-b border-stone-200/80 px-4 py-3.5 dark:border-zinc-800">
                    <SearchIcon className="size-4 shrink-0 text-stone-400 dark:text-zinc-500" />
                    <input
                        ref={inputRef}
                        type="search"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder="Cari halaman, proyek, atau artikel..."
                        className="w-full bg-transparent text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-stone-200 px-2 py-0.5 text-[11px] font-medium text-stone-500 hover:bg-stone-100 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800"
                    >
                        Esc
                    </button>
                </div>

                <div className="max-h-80 overflow-y-auto p-2">
                    {results.length > 0 ? (
                        <ul className="space-y-1">
                            {results.map((item, index) => {
                                const selected = index === activeIndex;
                                return (
                                    <li key={`${item.href}-${item.title}`}>
                                        <button
                                            type="button"
                                            onClick={() => navigateTo(item.href)}
                                            onMouseEnter={() => setActiveIndex(index)}
                                            className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition ${
                                                selected
                                                    ? 'bg-teal-50 text-teal-900 dark:bg-teal-950/50 dark:text-teal-200'
                                                    : 'text-stone-700 hover:bg-stone-100 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
                                            }`}
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold">{item.title}</p>
                                                <p className="truncate text-xs text-stone-500 dark:text-zinc-400">
                                                    {item.group} · {item.subtitle}
                                                </p>
                                            </div>
                                            <ArrowRightIcon className="size-3.5 shrink-0 text-stone-400" />
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="px-4 py-8 text-center text-sm text-stone-500 dark:text-zinc-400">
                            Tidak ada hasil untuk &ldquo;{query}&rdquo;.
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
