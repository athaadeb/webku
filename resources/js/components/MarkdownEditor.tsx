import { useRef, useState } from 'react';

import { Markdown } from '@/lib/markdown';

interface MarkdownEditorProps {
    id: string;
    value: string;
    error?: string;
    onChange: (value: string) => void;
}

interface ToolbarAction {
    label: string;
    title: string;
    run: () => void;
}

export function MarkdownEditor({ id, value, error, onChange }: MarkdownEditorProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const [mode, setMode] = useState<'write' | 'preview'>('write');

    function focusRange(start: number, end: number) {
        requestAnimationFrame(() => {
            const textarea = textareaRef.current;

            if (!textarea) {
                return;
            }

            textarea.focus();
            textarea.setSelectionRange(start, end);
        });
    }

    function wrap(before: string, after: string, placeholder: string) {
        const textarea = textareaRef.current;

        if (!textarea) {
            return;
        }

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selected = value.slice(start, end) || placeholder;
        const next = value.slice(0, start) + before + selected + after + value.slice(end);

        onChange(next);
        focusRange(start + before.length, start + before.length + selected.length);
    }

    function prefixLines(prefix: string) {
        const textarea = textareaRef.current;

        if (!textarea) {
            return;
        }

        const start = textarea.selectionStart;
        const lineStart = value.lastIndexOf('\n', start - 1) + 1;
        const next = value.slice(0, lineStart) + prefix + value.slice(lineStart);

        onChange(next);
        focusRange(start + prefix.length, start + prefix.length);
    }

    function insertBlock(before: string, after: string, placeholder: string) {
        const textarea = textareaRef.current;

        if (!textarea) {
            return;
        }

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const selected = value.slice(start, end) || placeholder;
        const next = value.slice(0, start) + before + selected + after + value.slice(end);

        onChange(next);
        focusRange(start + before.length, start + before.length + selected.length);
    }

    const actions: ToolbarAction[] = [
        { label: 'H2', title: 'Judul bagian', run: () => prefixLines('## ') },
        { label: 'B', title: 'Tebal', run: () => wrap('**', '**', 'teks tebal') },
        { label: 'I', title: 'Miring', run: () => wrap('*', '*', 'teks miring') },
        {
            label: 'Link',
            title: 'Tautan',
            run: () => wrap('[', '](https://contoh.com)', 'teks tautan'),
        },
        { label: '• List', title: 'Daftar butir', run: () => prefixLines('- ') },
        { label: '1. List', title: 'Daftar bernomor', run: () => prefixLines('1. ') },
        { label: '❝', title: 'Kutipan', run: () => prefixLines('> ') },
        {
            label: '</>',
            title: 'Blok kode',
            run: () => insertBlock('\n```\n', '\n```\n', 'kode di sini'),
        },
    ];

    const words = value.trim() ? value.trim().split(/\s+/).length : 0;

    return (
        <div className="space-y-1.5">
            <div className="flex flex-wrap items-end justify-between gap-2">
                <label htmlFor={id} className="block text-sm font-medium">
                    Isi tulisan
                </label>
                <span className="text-xs text-stone-500 dark:text-zinc-500">Mendukung Markdown</span>
            </div>

            <div
                className={`overflow-hidden rounded-xl border bg-stone-50 dark:bg-zinc-950 ${
                    error ? 'border-red-500/60 dark:border-red-400/60' : 'border-stone-300 dark:border-zinc-700'
                }`}
            >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-white/70 px-2 py-1.5 dark:border-zinc-800 dark:bg-zinc-900/60">
                    <div className="flex flex-wrap items-center gap-1">
                        {actions.map((action) => (
                            <button
                                key={action.label}
                                type="button"
                                title={action.title}
                                aria-label={action.title}
                                onClick={action.run}
                                disabled={mode === 'preview'}
                                className="inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-xs font-semibold text-stone-600 transition hover:bg-stone-200/70 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            >
                                {action.label}
                            </button>
                        ))}
                    </div>

                    <div
                        role="tablist"
                        aria-label="Mode editor"
                        className="flex items-center gap-0.5 rounded-lg bg-stone-200/60 p-0.5 dark:bg-zinc-800/70"
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'write'}
                            onClick={() => setMode('write')}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                mode === 'write'
                                    ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                    : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                            }`}
                        >
                            Tulis
                        </button>
                        <button
                            type="button"
                            role="tab"
                            aria-selected={mode === 'preview'}
                            onClick={() => setMode('preview')}
                            className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                                mode === 'preview'
                                    ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                    : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                            }`}
                        >
                            Pratinjau
                        </button>
                    </div>
                </div>

                {mode === 'write' ? (
                    <textarea
                        ref={textareaRef}
                        id={id}
                        name={id}
                        value={value}
                        onChange={(event) => onChange(event.target.value)}
                        rows={16}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? `${id}-error` : undefined}
                        placeholder={
                            'Tulis cerita atau catatanmu di sini.\n\nGunakan ## untuk subjudul, **tebal**, - untuk daftar.'
                        }
                        className="block w-full resize-y border-0 bg-transparent px-4 py-3 font-mono text-sm leading-relaxed text-stone-900 placeholder:text-stone-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-600"
                    />
                ) : (
                    <div className="min-h-[24rem] px-4 py-4">
                        {value.trim() ? (
                            <Markdown
                                content={value}
                                className="space-y-4 text-sm leading-relaxed text-stone-800 dark:text-zinc-200"
                            />
                        ) : (
                            <p className="text-sm text-stone-500 dark:text-zinc-500">
                                Pratinjau akan muncul di sini setelah kamu mulai menulis.
                            </p>
                        )}
                    </div>
                )}

                <div className="flex items-center justify-between border-t border-stone-200 px-4 py-2 text-[11px] text-stone-500 dark:border-zinc-800 dark:text-zinc-500">
                    <span>{words} kata</span>
                    <span>{value.length} karakter</span>
                </div>
            </div>

            {error && (
                <p id={`${id}-error`} className="text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}
