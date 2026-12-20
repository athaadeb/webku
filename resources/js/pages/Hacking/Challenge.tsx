import { Link, useForm, usePage } from '@inertiajs/react';
import { type FormEvent, useEffect, useState } from 'react';

import { PortfolioLayout } from '@/layouts/PortfolioLayout';

type UiMode = 'terminal' | 'code' | 'decoder' | 'inspector' | 'web_browser' | 'web_login' | 'web_sqli' | 'web_api';

interface ChallengeDetail {
    id: number;
    level: number;
    title: string;
    description: string;
    difficulty: string;
    tags: string[];
    target_score: number;
    time_limit: number;
    ui_mode: UiMode;
    starter_code: string | null;
    artifact: string | null;
    sample_output: string;
    lab_url: string | null;
}

interface HackingChallengeProps {
    challenge: ChallengeDetail;
    is_completed: boolean;
    next_challenge: number | null;
}

function tryBase64Decode(value: string): string {
    try {
        return atob(value.trim());
    } catch {
        return '(Input bukan Base64 valid)';
    }
}

function tryRot13(value: string): string {
    return value.replace(/[a-zA-Z]/g, (char) => {
        const base = char <= 'Z' ? 65 : 97;
        return String.fromCharCode(((char.charCodeAt(0) - base + 13) % 26) + base);
    });
}

function tryHexDecode(value: string): string {
    const cleaned = value.trim().split(/\s+/).filter(Boolean);
    if (cleaned.length === 0) {
        return '';
    }
    try {
        return cleaned.map((hex) => String.fromCharCode(parseInt(hex, 16))).join('');
    } catch {
        return '(Input bukan hex valid)';
    }
}

export default function HackingChallengePage({ challenge, is_completed, next_challenge }: HackingChallengeProps) {
    const { flash } = usePage();
    const status = typeof flash.status === 'string' ? flash.status : null;

    const [elapsed, setElapsed] = useState(0);
    const [mistakes, setMistakes] = useState(0);
    const [history, setHistory] = useState<{ cmd: string; output: string; ok: boolean }[]>([]);

    // Interactive workbench states
    const [scratchInput, setScratchInput] = useState('');
    const [scratchOutput, setScratchOutput] = useState('');
    const [logFilter, setLogFilter] = useState('');
    const [browserPath, setBrowserPath] = useState('/robots.txt');
    const [showSource, setShowSource] = useState(false);
    const [apiUserId, setApiUserId] = useState('102');

    const { data, setData, post, processing, errors, transform } = useForm({
        answer: '',
    });

    useEffect(() => {
        setElapsed(0);
        setMistakes(0);
        setHistory([]);
        setScratchInput('');
        setScratchOutput('');
        setLogFilter('');
        setBrowserPath('/robots.txt');
        setShowSource(false);
        setApiUserId('102');
        setData('answer', challenge.ui_mode === 'code' && challenge.level !== 39 ? (challenge.starter_code ?? '') : '');
    }, [challenge.id, challenge.ui_mode, challenge.level, challenge.starter_code, setData]);

    useEffect(() => {
        const timer = window.setInterval(() => {
            setElapsed((prev) => prev + 1);
        }, 1000);
        return () => window.clearInterval(timer);
    }, [challenge.id]);

    function submitAnswer(rawValue: string) {
        const submitted = rawValue.trim();
        if (!submitted) {
            return;
        }

        if (challenge.ui_mode === 'terminal') {
            if (submitted === 'clear') {
                setHistory([]);
                setData('answer', '');
                return;
            }
            if (submitted === 'help') {
                setHistory((prev) => [
                    ...prev,
                    {
                        cmd: 'help',
                        output: 'Perintah lokal: help, clear. Ketik perintah solusi untuk diuji.',
                        ok: true,
                    },
                ]);
                setData('answer', '');
                return;
            }
        }

        transform((formData) => ({
            ...formData,
            time_spent: elapsed,
            mistakes,
        }));

        post(`/hacking/challenge/${challenge.id}/submit`, {
            preserveScroll: true,
            onSuccess: () => {
                setHistory((prev) => [...prev, { cmd: submitted, output: challenge.sample_output, ok: true }]);
                if (challenge.ui_mode === 'terminal') {
                    setData('answer', '');
                }
            },
            onError: () => {
                setMistakes((prev) => prev + 1);
                setHistory((prev) => [
                    ...prev,
                    { cmd: submitted, output: 'Perintah atau jawaban belum tepat.', ok: false },
                ]);
            },
        });
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        submitAnswer(data.answer);
    }

    const filteredArtifactLines = (challenge.artifact ?? '')
        .split('\n')
        .filter((line) => !logFilter.trim() || line.toLowerCase().includes(logFilter.toLowerCase()));

    const browserResponse =
        browserPath.trim() === '/robots.txt'
            ? 'User-agent: *\nDisallow: /internal-vault-99'
            : browserPath.trim() === '/internal-vault-99'
              ? '{\n  "status": "restricted",\n  "access_code": "vault_key_2026"\n}'
              : '404 Not Found';

    const apiResponse =
        apiUserId.trim() === '1'
            ? '{\n  "id": 1,\n  "username": "admin",\n  "role": "administrator",\n  "secret": "admin_secret_404"\n}'
            : `{\n  "id": ${Number(apiUserId) || 102},\n  "username": "member",\n  "role": "user",\n  "secret": null\n}`;

    return (
        <PortfolioLayout>
            <section className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6 sm:py-14">
                <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-between gap-3">
                    <Link
                        href="/hacking"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition hover:text-teal-700 dark:text-zinc-400 dark:hover:text-teal-400"
                    >
                        <span aria-hidden="true">&larr;</span>
                        <span>Semua Tantangan</span>
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-stone-600 dark:text-zinc-400">
                        <span>Waktu: {elapsed}d</span>
                        <span>·</span>
                        <span>Target: {challenge.target_score} pts</span>
                        {is_completed && next_challenge && (
                            <Link
                                href={`/hacking/challenge/${next_challenge}`}
                                className="inline-flex items-center rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                            >
                                Level Berikutnya &rarr;
                            </Link>
                        )}
                    </div>
                </nav>

                {status && (
                    <div
                        role="status"
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-700/30 bg-teal-700/10 px-4 py-3 text-sm font-medium text-teal-900 dark:border-teal-400/30 dark:bg-teal-400/15 dark:text-teal-200"
                    >
                        <span>&#10003; {status}</span>
                        {next_challenge && (
                            <Link
                                href={`/hacking/challenge/${next_challenge}`}
                                className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                            >
                                Level Berikutnya &rarr;
                            </Link>
                        )}
                    </div>
                )}

                <header className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-teal-700/10 px-3 py-1 font-mono text-xs font-semibold text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                                LEVEL {String(challenge.level).padStart(2, '0')}
                            </span>
                            <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700 dark:bg-zinc-800 dark:text-zinc-300">
                                {challenge.difficulty}
                            </span>
                            {is_completed && (
                                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                                    Sudah Selesai
                                </span>
                            )}
                        </div>

                        {is_completed && next_challenge && (
                            <Link
                                href={`/hacking/challenge/${next_challenge}`}
                                className="inline-flex items-center rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                            >
                                Level Berikutnya &rarr;
                            </Link>
                        )}
                    </div>

                    <h1 className="mt-4 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-zinc-100">
                        {challenge.title}
                    </h1>
                    <p className="mt-2 text-base leading-relaxed text-stone-700 dark:text-zinc-300">
                        {challenge.description}
                    </p>
                </header>

                {/* MODE 1: TERMINAL */}
                {challenge.ui_mode === 'terminal' && (
                    <div className="space-y-4">
                        {challenge.artifact && (
                            <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                                <div className="border-b border-stone-200/80 bg-stone-50/70 px-5 py-2.5 text-xs font-semibold tracking-wider text-teal-700 uppercase dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-teal-400">
                                    Output Sistem
                                </div>
                                <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-stone-800 dark:text-zinc-200">
                                    {challenge.artifact}
                                </pre>
                            </div>
                        )}

                        <div className="overflow-hidden rounded-3xl border border-stone-800 bg-zinc-950 text-zinc-100 shadow-lg">
                            <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/90 px-4 py-2.5 text-xs text-zinc-400">
                                <span className="font-mono">player@sandbox:~/level-{challenge.level}</span>
                                <span>bash</span>
                            </div>

                            <div className="space-y-3 p-5 font-mono text-sm">
                                {history.map((entry, idx) => (
                                    <div key={idx} className="space-y-1">
                                        <p className="text-teal-400">
                                            player@sandbox:~$ <span className="text-zinc-100">{entry.cmd}</span>
                                        </p>
                                        <p className={entry.ok ? 'text-emerald-300' : 'text-red-400'}>{entry.output}</p>
                                    </div>
                                ))}

                                <form onSubmit={handleSubmit} className="space-y-3 pt-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <label htmlFor="answer" className="shrink-0 text-teal-400">
                                            player@sandbox:~$
                                        </label>
                                        <input
                                            id="answer"
                                            name="answer"
                                            type="text"
                                            autoFocus
                                            autoComplete="off"
                                            spellCheck={false}
                                            value={data.answer}
                                            onChange={(event) => setData('answer', event.target.value)}
                                            placeholder="ketik perintah bash..."
                                            className="min-w-0 flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-teal-400 focus:outline-none"
                                        />
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-lg bg-teal-500 px-4 py-2 font-sans text-xs font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:opacity-60"
                                        >
                                            {processing ? 'Menjalankan...' : 'Jalankan'}
                                        </button>
                                    </div>
                                    {errors.answer && (
                                        <p className="font-sans text-xs font-medium text-red-400">{errors.answer}</p>
                                    )}
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* MODE 2: CODE EDITOR */}
                {challenge.ui_mode === 'code' && (
                    <div className="space-y-4">
                        {challenge.level === 39 && challenge.starter_code && (
                            <div className="overflow-hidden rounded-2xl border border-stone-800 bg-zinc-950 text-zinc-100">
                                <div className="border-b border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-semibold text-teal-400">
                                    main.rs (Read-only)
                                </div>
                                <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-zinc-200">
                                    {challenge.starter_code}
                                </pre>
                            </div>
                        )}

                        <form
                            onSubmit={handleSubmit}
                            className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            {challenge.level === 39 ? (
                                <div className="space-y-3">
                                    <label htmlFor="answer" className="block text-sm font-medium">
                                        Masukkan angka PIN yang tepat
                                    </label>
                                    <div className="flex flex-wrap gap-3">
                                        <input
                                            id="answer"
                                            name="answer"
                                            type="text"
                                            value={data.answer}
                                            onChange={(event) => setData('answer', event.target.value)}
                                            placeholder="Contoh: 42"
                                            className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                        />
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                                        >
                                            {processing ? 'Menguji...' : 'Uji PIN'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <label htmlFor="answer" className="text-sm font-semibold">
                                            Editor Script (Bash)
                                        </label>
                                        <span className="rounded bg-stone-100 px-2 py-0.5 font-mono text-xs text-stone-600 dark:bg-zinc-800 dark:text-zinc-300">
                                            script.sh
                                        </span>
                                    </div>
                                    <textarea
                                        id="answer"
                                        name="answer"
                                        rows={8}
                                        spellCheck={false}
                                        value={data.answer}
                                        onChange={(event) => setData('answer', event.target.value)}
                                        className="w-full rounded-xl border border-stone-300 bg-zinc-950 p-4 font-mono text-sm leading-relaxed text-zinc-100 focus:border-teal-500 focus:outline-none dark:border-zinc-700"
                                    />
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                                        >
                                            {processing ? 'Menjalankan...' : 'Jalankan & Uji Kode'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {errors.answer && (
                                <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">
                                    {errors.answer}
                                </p>
                            )}
                        </form>
                    </div>
                )}

                {/* MODE 3: CRYPTO / DECODER WORKBENCH */}
                {challenge.ui_mode === 'decoder' && (
                    <div className="space-y-4">
                        {challenge.artifact && (
                            <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                                <div className="border-b border-stone-200/80 bg-stone-50/70 px-5 py-3 text-xs font-semibold tracking-wider text-teal-700 uppercase dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-teal-400">
                                    Data Terenkripsi / Payload
                                </div>
                                <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-stone-800 dark:text-zinc-200">
                                    {challenge.artifact}
                                </pre>
                            </div>
                        )}

                        <div className="rounded-2xl border border-stone-200/80 bg-white p-5 space-y-3 dark:border-zinc-800 dark:bg-zinc-900">
                            <p className="text-xs font-semibold tracking-wider text-stone-600 uppercase dark:text-zinc-400">
                                Alat Bantu Dekode (Scratchpad)
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <input
                                    type="text"
                                    value={scratchInput}
                                    onChange={(event) => setScratchInput(event.target.value)}
                                    placeholder="Tempel teks Base64 / Hex / ROT13 di sini..."
                                    className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                <button
                                    type="button"
                                    onClick={() => setScratchOutput(tryBase64Decode(scratchInput))}
                                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium hover:border-teal-700/40 dark:border-zinc-700 dark:bg-zinc-950"
                                >
                                    Base64
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setScratchOutput(tryHexDecode(scratchInput))}
                                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium hover:border-teal-700/40 dark:border-zinc-700 dark:bg-zinc-950"
                                >
                                    Hex
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setScratchOutput(tryRot13(scratchInput))}
                                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium hover:border-teal-700/40 dark:border-zinc-700 dark:bg-zinc-950"
                                >
                                    ROT13
                                </button>
                            </div>
                            {scratchOutput && (
                                <p className="rounded-xl bg-stone-100 px-3.5 py-2 font-mono text-xs text-stone-900 dark:bg-zinc-950 dark:text-teal-300">
                                    Hasil: {scratchOutput}
                                </p>
                            )}
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <label htmlFor="answer" className="mb-2 block text-sm font-medium">
                                Jawaban Hasil Dekode
                            </label>
                            <div className="flex flex-wrap gap-3">
                                <input
                                    id="answer"
                                    name="answer"
                                    type="text"
                                    value={data.answer}
                                    onChange={(event) => setData('answer', event.target.value)}
                                    placeholder="Masukkan kata kunci hasil dekode..."
                                    className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                                >
                                    {processing ? 'Memeriksa...' : 'Kirim Jawaban'}
                                </button>
                            </div>
                            {errors.answer && (
                                <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                                    {errors.answer}
                                </p>
                            )}
                        </form>
                    </div>
                )}

                {/* MODE 4: FORENSICS / LOG INSPECTOR */}
                {challenge.ui_mode === 'inspector' && (
                    <div className="space-y-4">
                        <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 bg-stone-50/70 px-5 py-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                                <span className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
                                    Evidence / Log Inspector
                                </span>
                                <input
                                    type="search"
                                    value={logFilter}
                                    onChange={(event) => setLogFilter(event.target.value)}
                                    placeholder="Filter baris log..."
                                    className="rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                                />
                            </div>
                            <pre className="max-h-72 overflow-auto p-5 font-mono text-xs leading-relaxed text-stone-800 dark:text-zinc-200">
                                {filteredArtifactLines.length > 0
                                    ? filteredArtifactLines.join('\n')
                                    : '(Tidak ada baris yang cocok)'}
                            </pre>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <label htmlFor="answer" className="mb-2 block text-sm font-medium">
                                Temuan dari Artefak
                            </label>
                            <div className="flex flex-wrap gap-3">
                                <input
                                    id="answer"
                                    name="answer"
                                    type="text"
                                    value={data.answer}
                                    onChange={(event) => setData('answer', event.target.value)}
                                    placeholder="Masukkan nilai/IP/path yang ditemukan..."
                                    className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                                >
                                    {processing ? 'Memeriksa...' : 'Verifikasi Temuan'}
                                </button>
                            </div>
                            {errors.answer && (
                                <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                                    {errors.answer}
                                </p>
                            )}
                        </form>
                    </div>
                )}

                {challenge.lab_url && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-700/25 bg-teal-700/5 px-5 py-4 dark:border-teal-400/20 dark:bg-teal-400/10">
                        <div>
                            <p className="text-sm font-semibold text-stone-900 dark:text-zinc-100">
                                Lab interaktif (tab baru)
                            </p>
                            <p className="text-xs text-stone-600 dark:text-zinc-400">
                                Buka target simulasi di tab baru agar bisa inspect source / coba payload seperti
                                challenge beneran. Tidak ada file yang disimpan di server.
                            </p>
                        </div>
                        <a
                            href={challenge.lab_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                        >
                            Buka Lab &#8599;
                        </a>
                    </div>
                )}
                {/* MODE 5A: MINI BROWSER (Level 31) */}
                {challenge.ui_mode === 'web_browser' && (
                    <div className="space-y-4">
                        <p className="text-xs text-stone-600 dark:text-zinc-400">
                            Simulasi inline di bawah ini sama dengan lab. Gunakan tombol &quot;Buka Lab&quot; di atas
                            kalau mau pengalaman tab baru / View Source.
                        </p>
                        <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200/80 bg-stone-100 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-950">
                                <span className="text-xs font-medium text-stone-500 dark:text-zinc-400">
                                    https://lab.local
                                </span>
                                <input
                                    type="text"
                                    value={browserPath}
                                    onChange={(event) => setBrowserPath(event.target.value)}
                                    className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-1 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900"
                                />
                            </div>
                            <pre className="p-5 font-mono text-xs leading-relaxed text-stone-800 dark:text-zinc-200">
                                {browserResponse}
                            </pre>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <label htmlFor="answer" className="mb-2 block text-sm font-medium">
                                Kode Akses yang Ditemukan
                            </label>
                            <div className="flex flex-wrap gap-3">
                                <input
                                    id="answer"
                                    name="answer"
                                    type="text"
                                    value={data.answer}
                                    onChange={(event) => setData('answer', event.target.value)}
                                    placeholder="Masukkan access_code..."
                                    className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                                >
                                    {processing ? 'Memeriksa...' : 'Kirim'}
                                </button>
                            </div>
                            {errors.answer && (
                                <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                                    {errors.answer}
                                </p>
                            )}
                        </form>
                    </div>
                )}

                {/* MODE 5B: HTML LOGIN PASSWORD (Level 32) */}
                {challenge.ui_mode === 'web_login' && (
                    <div className="space-y-4">
                        <p className="text-xs text-stone-600 dark:text-zinc-400">
                            Simulasi inline di bawah ini sama dengan lab. Gunakan tombol &quot;Buka Lab&quot; di atas
                            untuk versi tab baru (bisa View Page Source).
                        </p>
                        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/80 pb-4 dark:border-zinc-800">
                                <div>
                                    <h2 className="text-base font-semibold">Admin Portal Login</h2>
                                    <p className="text-xs text-stone-600 dark:text-zinc-400">
                                        Masukkan password admin yang tersembunyi di source code halaman ini.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowSource((prev) => !prev)}
                                    className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:border-teal-700/40 dark:border-zinc-700 dark:bg-zinc-950 dark:text-teal-400"
                                >
                                    {showSource ? 'Tutup Source Code' : 'Inspect Source HTML/JS'}
                                </button>
                            </div>

                            {showSource && challenge.artifact && (
                                <pre className="mt-4 overflow-x-auto rounded-xl bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-200">
                                    {challenge.artifact}
                                </pre>
                            )}

                            <form onSubmit={handleSubmit} className="mt-5 max-w-sm space-y-3">
                                <div className="space-y-1">
                                    <label htmlFor="answer" className="block text-xs font-medium">
                                        Password Admin
                                    </label>
                                    <input
                                        id="answer"
                                        name="answer"
                                        type="password"
                                        value={data.answer}
                                        onChange={(event) => setData('answer', event.target.value)}
                                        placeholder="Masukkan password..."
                                        className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                    />
                                </div>
                                {errors.answer && (
                                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                        {errors.answer}
                                    </p>
                                )}
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                                >
                                    {processing ? 'Memeriksa...' : 'Masuk Portal'}
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* MODE 5C: SQL INJECTION LAB (Level 33) */}
                {challenge.ui_mode === 'web_sqli' && (
                    <div className="space-y-4">
                        <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm space-y-4 dark:border-zinc-800 dark:bg-zinc-900">
                            <div>
                                <p className="mb-1.5 text-xs font-semibold text-stone-600 dark:text-zinc-400">
                                    Live SQL Query Preview
                                </p>
                                <pre className="overflow-x-auto rounded-xl bg-zinc-950 p-4 font-mono text-xs text-emerald-300">
                                    {`SELECT id, username, role FROM users WHERE username = '${data.answer}' AND active = 1;`}
                                </pre>
                            </div>

                            <form onSubmit={handleSubmit} className="max-w-md space-y-3">
                                <label htmlFor="answer" className="block text-xs font-medium">
                                    Username / Payload SQL
                                </label>
                                <div className="flex flex-wrap gap-3">
                                    <input
                                        id="answer"
                                        name="answer"
                                        type="text"
                                        value={data.answer}
                                        onChange={(event) => setData('answer', event.target.value)}
                                        placeholder="Masukkan payload SQL..."
                                        className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                    />
                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                                    >
                                        {processing ? 'Menguji...' : 'Login'}
                                    </button>
                                </div>
                                {errors.answer && (
                                    <p className="text-xs font-medium text-red-600 dark:text-red-400">
                                        {errors.answer}
                                    </p>
                                )}
                            </form>
                        </div>
                    </div>
                )}

                {/* MODE 5D: IDOR API EXPLORER (Level 34) */}
                {challenge.ui_mode === 'web_api' && (
                    <div className="space-y-4">
                        <p className="text-xs text-stone-600 dark:text-zinc-400">
                            Simulasi inline di bawah ini sama dengan lab. Gunakan tombol &quot;Buka Lab&quot; di atas
                            untuk versi tab baru.
                        </p>
                        <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                            <div className="flex flex-wrap items-center gap-2 border-b border-stone-200/80 bg-stone-100 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-950">
                                <span className="rounded bg-teal-700/15 px-2 py-0.5 font-mono text-xs font-semibold text-teal-800 dark:text-teal-300">
                                    GET
                                </span>
                                <span className="font-mono text-xs text-stone-600 dark:text-zinc-400">
                                    /api/profile?user_id=
                                </span>
                                <input
                                    type="text"
                                    value={apiUserId}
                                    onChange={(event) => setApiUserId(event.target.value)}
                                    className="w-20 rounded-lg border border-stone-300 bg-white px-2.5 py-1 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-900"
                                />
                            </div>
                            <pre className="p-5 font-mono text-xs leading-relaxed text-stone-800 dark:text-zinc-200">
                                {apiResponse}
                            </pre>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="rounded-2xl border border-stone-200/80 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900"
                        >
                            <label htmlFor="answer" className="mb-2 block text-sm font-medium">
                                Secret Admin dari Respons API
                            </label>
                            <div className="flex flex-wrap gap-3">
                                <input
                                    id="answer"
                                    name="answer"
                                    type="text"
                                    value={data.answer}
                                    onChange={(event) => setData('answer', event.target.value)}
                                    placeholder="Masukkan nilai secret..."
                                    className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                                />
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                                >
                                    {processing ? 'Memeriksa...' : 'Kirim'}
                                </button>
                            </div>
                            {errors.answer && (
                                <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                                    {errors.answer}
                                </p>
                            )}
                        </form>
                    </div>
                )}
            </section>
        </PortfolioLayout>
    );
}
