import { useEffect, useMemo, useRef, useState } from 'react';

import type { InternshipGalleryItem } from '@/types/internship';

interface InternshipGalleryProps {
    items: InternshipGalleryItem[];
}

export function InternshipGallery({ items }: InternshipGalleryProps) {
    const chapters = useMemo(() => ['Semua', ...Array.from(new Set(items.map((item) => item.chapter)))], [items]);
    const [chapter, setChapter] = useState('Semua');
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const closeButtonRef = useRef<HTMLButtonElement>(null);

    const filtered = useMemo(
        () => (chapter === 'Semua' ? items : items.filter((item) => item.chapter === chapter)),
        [chapter, items],
    );

    const active = activeIndex === null ? null : (filtered[activeIndex] ?? null);

    useEffect(() => {
        if (activeIndex === null) {
            return;
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setActiveIndex(null);
            }

            if (event.key === 'ArrowRight') {
                setActiveIndex((index) => (index === null ? index : (index + 1) % filtered.length));
            }

            if (event.key === 'ArrowLeft') {
                setActiveIndex((index) => (index === null ? index : (index - 1 + filtered.length) % filtered.length));
            }
        }

        window.addEventListener('keydown', handleKeyDown);

        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeIndex, filtered.length]);

    useEffect(() => {
        if (activeIndex === null) {
            return;
        }

        closeButtonRef.current?.focus();

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [activeIndex]);

    function chooseChapter(next: string) {
        setChapter(next);
        setActiveIndex(null);
    }

    function showPrevious() {
        setActiveIndex((index) => (index === null ? index : (index - 1 + filtered.length) % filtered.length));
    }

    function showNext() {
        setActiveIndex((index) => (index === null ? index : (index + 1) % filtered.length));
    }

    return (
        <div className="space-y-5">
            <div role="group" aria-label="Filter galeri" className="flex flex-wrap gap-2">
                {chapters.map((option) => {
                    const isActive = chapter === option;

                    return (
                        <button
                            key={option}
                            type="button"
                            aria-pressed={isActive}
                            onClick={() => chooseChapter(option)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                                isActive
                                    ? 'bg-teal-700 text-white dark:bg-teal-400 dark:text-zinc-950'
                                    : 'border border-stone-200 bg-white text-stone-700 hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400'
                            }`}
                        >
                            {option}
                        </button>
                    );
                })}
            </div>

            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {filtered.map((item, index) => (
                    <li key={item.src}>
                        <button
                            type="button"
                            onClick={() => setActiveIndex(index)}
                            className="group relative block aspect-[4/5] w-full overflow-hidden rounded-xl border border-stone-200/80 bg-stone-100 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <img
                                src={item.src}
                                alt={item.alt}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                            />
                            <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-stone-950/85 via-stone-950/35 to-transparent p-3 text-left">
                                <span className="block text-[11px] font-medium text-stone-200">{item.chapter}</span>
                                <span className="mt-0.5 block text-xs font-semibold text-white">{item.date}</span>
                            </span>
                            <span className="sr-only">Buka foto: {item.alt}</span>
                        </button>
                    </li>
                ))}
            </ul>

            {active && activeIndex !== null && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={active.alt}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/90 p-4 backdrop-blur-sm"
                    onClick={() => setActiveIndex(null)}
                >
                    <div className="relative w-full max-w-5xl" onClick={(event) => event.stopPropagation()}>
                        <button
                            ref={closeButtonRef}
                            type="button"
                            onClick={() => setActiveIndex(null)}
                            aria-label="Tutup galeri"
                            className="absolute -top-11 right-0 inline-flex size-9 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/10"
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.75"
                                className="size-4"
                            >
                                <path d="M18 6 6 18M6 6l12 12" />
                            </svg>
                        </button>

                        <img
                            src={active.src}
                            alt={active.alt}
                            className="mx-auto max-h-[76vh] w-auto max-w-full rounded-xl object-contain"
                        />

                        <div className="mt-4 flex flex-col gap-3 text-sm text-stone-300 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-medium text-white">{active.caption}</p>
                                <p className="text-xs text-stone-400">
                                    {active.chapter} &middot; {active.date}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={showPrevious}
                                    aria-label="Foto sebelumnya"
                                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/10"
                                >
                                    <span aria-hidden="true">&larr;</span>
                                </button>
                                <span className="min-w-14 text-center text-xs text-stone-400">
                                    {activeIndex + 1} / {filtered.length}
                                </span>
                                <button
                                    type="button"
                                    onClick={showNext}
                                    aria-label="Foto berikutnya"
                                    className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 text-white transition hover:bg-white/10"
                                >
                                    <span aria-hidden="true">&rarr;</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
