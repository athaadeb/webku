import { type PointerEvent, useEffect, useRef, useState } from 'react';

type GameMode = 'catch' | 'aim';
type GameStatus = 'idle' | 'playing' | 'paused' | 'over';

interface FallingItem {
    id: number;
    x: number;
    y: number;
    speed: number;
    kind: 'star' | 'gem' | 'bomb';
}

interface AimTarget {
    id: number;
    x: number;
    y: number;
    size: number;
    bonus: boolean;
}

const STORAGE_KEY_CATCH = 'game_best_catch';
const STORAGE_KEY_AIM = 'game_best_aim';
const AIM_DURATION_SECONDS = 30;

export function PointerReflexGame() {
    const [mode, setMode] = useState<GameMode>('catch');
    const [status, setStatus] = useState<GameStatus>('idle');
    const [score, setScore] = useState(0);
    const [bestCatch, setBestCatch] = useState(0);
    const [bestAim, setBestAim] = useState(0);

    // Catch mode state
    const [items, setItems] = useState<FallingItem[]>([]);
    const [lives, setLives] = useState(3);

    // Aim mode state
    const [timeLeft, setTimeLeft] = useState(AIM_DURATION_SECONDS);
    const [combo, setCombo] = useState(0);
    const [target, setTarget] = useState<AimTarget>({ id: 1, x: 50, y: 50, size: 52, bonus: false });

    const arenaRef = useRef<HTMLDivElement>(null);
    const paddleRef = useRef<HTMLDivElement>(null);
    const arenaMetricsRef = useRef({ left: 0, width: 600, height: 320 });
    const paddleXRef = useRef(50);
    const itemsRef = useRef<FallingItem[]>([]);
    const nextIdRef = useRef(1);
    const scoreRef = useRef(0);
    const livesRef = useRef(3);
    const spawnTickRef = useRef(0);

    function syncArenaMetrics() {
        const rect = arenaRef.current?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
            arenaMetricsRef.current = { left: rect.left, width: rect.width, height: rect.height };
        }
    }

    function applyPaddleTransform(percent: number) {
        if (!paddleRef.current) {
            return;
        }
        const { width } = arenaMetricsRef.current;
        const xPx = (percent / 100) * width;
        paddleRef.current.style.transform = `translate3d(${xPx}px, 0, 0) translateX(-50%)`;
    }

    useEffect(() => {
        const arena = arenaRef.current;
        if (!arena) {
            return;
        }

        syncArenaMetrics();
        applyPaddleTransform(paddleXRef.current);

        const observer = new ResizeObserver(() => {
            syncArenaMetrics();
            applyPaddleTransform(paddleXRef.current);
        });
        observer.observe(arena);

        window.addEventListener('resize', syncArenaMetrics);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', syncArenaMetrics);
        };
    }, []);

    useEffect(() => {
        try {
            const savedCatch = Number(localStorage.getItem(STORAGE_KEY_CATCH) ?? 0);
            const savedAim = Number(localStorage.getItem(STORAGE_KEY_AIM) ?? 0);
            if (Number.isFinite(savedCatch) && savedCatch > 0) {
                setBestCatch(savedCatch);
            }
            if (Number.isFinite(savedAim) && savedAim > 0) {
                setBestAim(savedAim);
            }
        } catch {
            // Ignore storage restrictions
        }
    }, []);

    function saveBest(currentMode: GameMode, value: number) {
        if (currentMode === 'catch') {
            setBestCatch((prev) => {
                const next = Math.max(prev, value);
                try {
                    localStorage.setItem(STORAGE_KEY_CATCH, String(next));
                } catch {
                    // Ignore storage restrictions
                }
                return next;
            });
        } else {
            setBestAim((prev) => {
                const next = Math.max(prev, value);
                try {
                    localStorage.setItem(STORAGE_KEY_AIM, String(next));
                } catch {
                    // Ignore storage restrictions
                }
                return next;
            });
        }
    }

    function spawnAimTarget(): AimTarget {
        nextIdRef.current += 1;
        const bonus = Math.random() < 0.22;
        return {
            id: nextIdRef.current,
            x: 12 + Math.random() * 76,
            y: 16 + Math.random() * 68,
            size: bonus ? 40 : 54,
            bonus,
        };
    }

    function startGame(targetMode: GameMode = mode) {
        syncArenaMetrics();
        scoreRef.current = 0;
        livesRef.current = 3;
        spawnTickRef.current = 0;
        itemsRef.current = [];
        paddleXRef.current = 50;
        setScore(0);
        setLives(3);
        setCombo(0);
        setTimeLeft(AIM_DURATION_SECONDS);
        setItems([]);
        if (targetMode === 'aim') {
            setTarget(spawnAimTarget());
        }
        setStatus('playing');
        requestAnimationFrame(() => {
            syncArenaMetrics();
            applyPaddleTransform(paddleXRef.current);
        });
    }

    function switchMode(nextMode: GameMode) {
        itemsRef.current = [];
        setMode(nextMode);
        setStatus('idle');
        setScore(0);
        setLives(3);
        setCombo(0);
        setTimeLeft(AIM_DURATION_SECONDS);
        setItems([]);
    }

    // Catch mode animation loop
    useEffect(() => {
        if (mode !== 'catch' || status !== 'playing') {
            return;
        }

        syncArenaMetrics();
        applyPaddleTransform(paddleXRef.current);

        let frameId = 0;
        let lastTime = performance.now();

        const loop = (now: number) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;
            spawnTickRef.current += dt;

            const next: FallingItem[] = [];
            const paddleLeft = paddleXRef.current - 11;
            const paddleRight = paddleXRef.current + 11;
            let scoreDelta = 0;
            let livesDelta = 0;

            for (const item of itemsRef.current) {
                const updatedY = item.y + item.speed * dt;
                const hitPaddle = updatedY >= 83 && updatedY <= 93 && item.x >= paddleLeft && item.x <= paddleRight;

                if (hitPaddle) {
                    if (item.kind === 'bomb') {
                        livesDelta += 1;
                    } else {
                        scoreDelta += item.kind === 'gem' ? 25 : 10;
                    }
                    continue;
                }

                if (updatedY < 102) {
                    next.push({ ...item, y: updatedY });
                }
            }

            if (spawnTickRef.current >= 0.48) {
                spawnTickRef.current = 0;
                nextIdRef.current += 1;
                const roll = Math.random();
                const kind: FallingItem['kind'] = roll < 0.2 ? 'bomb' : roll < 0.38 ? 'gem' : 'star';
                const speedBoost = Math.min(scoreRef.current * 0.06, 28);
                next.push({
                    id: nextIdRef.current,
                    x: 8 + Math.random() * 84,
                    y: -6,
                    speed: (kind === 'gem' ? 44 : 34) + Math.random() * 14 + speedBoost,
                    kind,
                });
            }

            itemsRef.current = next;
            setItems(next);

            if (scoreDelta > 0) {
                scoreRef.current += scoreDelta;
                setScore(scoreRef.current);
            }

            if (livesDelta > 0) {
                livesRef.current = Math.max(0, livesRef.current - livesDelta);
                setLives(livesRef.current);
            }

            if (livesRef.current <= 0) {
                saveBest('catch', scoreRef.current);
                setStatus('over');
                return;
            }

            frameId = requestAnimationFrame(loop);
        };

        frameId = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frameId);
    }, [mode, status]);

    // Aim mode countdown timer
    useEffect(() => {
        if (mode !== 'aim' || status !== 'playing') {
            return;
        }

        const timer = window.setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    saveBest('aim', scoreRef.current);
                    setStatus('over');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => window.clearInterval(timer);
    }, [mode, status]);

    function handleArenaPointerMove(event: PointerEvent<HTMLDivElement>) {
        if (mode !== 'catch' || status !== 'playing') {
            return;
        }

        const { left, width } = arenaMetricsRef.current;
        if (width <= 0) {
            return;
        }

        const percent = ((event.clientX - left) / width) * 100;
        const clamped = Math.max(10, Math.min(90, percent));
        paddleXRef.current = clamped;
        applyPaddleTransform(clamped);
    }

    function handleArenaMiss() {
        if (mode !== 'aim' || status !== 'playing') {
            return;
        }
        setCombo(0);
    }

    function handleTargetHit(event: PointerEvent<HTMLButtonElement>) {
        event.stopPropagation();
        if (mode !== 'aim' || status !== 'playing') {
            return;
        }

        const nextCombo = combo + 1;
        const multiplier = nextCombo >= 8 ? 3 : nextCombo >= 4 ? 2 : 1;
        const points = (target.bonus ? 20 : 10) * multiplier;

        scoreRef.current += points;
        setScore(scoreRef.current);
        setCombo(nextCombo);
        setTarget(spawnAimTarget());
    }

    const bestScore = mode === 'catch' ? bestCatch : bestAim;

    return (
        <section
            aria-label="Mini Game Pointer"
            className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white dark:border-zinc-800 dark:bg-zinc-900"
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200/80 bg-stone-50/70 px-5 py-4 dark:border-zinc-800 dark:bg-zinc-950/60">
                <div>
                    <p className="text-[11px] font-semibold tracking-[0.18em] text-teal-700 uppercase dark:text-teal-400">
                        Mini Game Interaktif
                    </p>
                    <h2 className="mt-0.5 text-base font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                        Mainkan Langsung dengan Mouse atau Touchpad
                    </h2>
                </div>

                <div
                    role="tablist"
                    aria-label="Mode permainan"
                    className="flex items-center gap-1 rounded-xl bg-stone-200/70 p-1 dark:bg-zinc-800"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'catch'}
                        onClick={() => switchMode('catch')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            mode === 'catch'
                                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        Tangkap Bintang
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === 'aim'}
                        onClick={() => switchMode('aim')}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            mode === 'aim'
                                ? 'bg-white text-stone-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100'
                                : 'text-stone-600 hover:text-stone-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                        }`}
                    >
                        Bidik Target
                    </button>
                </div>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-stone-100 px-3 py-1.5 font-semibold text-stone-800 dark:bg-zinc-800 dark:text-zinc-200">
                            Skor: {score}
                        </span>
                        <span className="rounded-lg bg-teal-700/10 px-3 py-1.5 font-semibold text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                            Rekor: {bestScore}
                        </span>
                        {mode === 'catch' ? (
                            <span className="rounded-lg bg-amber-500/15 px-3 py-1.5 font-semibold text-amber-900 dark:text-amber-300">
                                Nyawa: {'♥'.repeat(Math.max(0, lives))}
                                {'♡'.repeat(Math.max(0, 3 - lives))}
                            </span>
                        ) : (
                            <>
                                <span className="rounded-lg bg-amber-500/15 px-3 py-1.5 font-semibold text-amber-900 dark:text-amber-300">
                                    Waktu: {timeLeft}d
                                </span>
                                <span className="rounded-lg bg-stone-100 px-3 py-1.5 font-semibold text-stone-700 dark:bg-zinc-800 dark:text-zinc-300">
                                    Combo: {combo}x
                                </span>
                            </>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {status === 'playing' && (
                            <button
                                type="button"
                                onClick={() => setStatus('paused')}
                                className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-medium text-stone-700 transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Jeda
                            </button>
                        )}
                        {status === 'paused' && (
                            <button
                                type="button"
                                onClick={() => setStatus('playing')}
                                className="rounded-lg bg-teal-700 px-3 py-1.5 font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                            >
                                Lanjut
                            </button>
                        )}
                        {status !== 'idle' && (
                            <button
                                type="button"
                                onClick={() => startGame(mode)}
                                className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-medium text-stone-700 transition hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Ulangi
                            </button>
                        )}
                    </div>
                </div>

                <div
                    ref={arenaRef}
                    onPointerEnter={syncArenaMetrics}
                    onPointerMove={handleArenaPointerMove}
                    onPointerDown={handleArenaMiss}
                    className="relative h-80 w-full touch-none select-none overflow-hidden rounded-2xl border border-stone-200 bg-gradient-to-b from-stone-50 to-stone-100 dark:border-zinc-800 dark:from-zinc-950 dark:to-zinc-900"
                >
                    {status === 'idle' && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/80 p-6 text-center backdrop-blur-xs dark:bg-zinc-950/80">
                            <p className="text-base font-semibold text-stone-900 dark:text-zinc-100">
                                {mode === 'catch' ? 'Mode Tangkap Bintang' : 'Mode Bidik Target'}
                            </p>
                            <p className="max-w-md text-xs leading-relaxed text-stone-600 dark:text-zinc-400">
                                {mode === 'catch'
                                    ? 'Geser mouse atau jari di touchpad untuk menggerakkan penangkap. Ambil ★ (+10) & ◆ (+25), hindari ● merah.'
                                    : 'Klik target secepat mungkin selama 30 detik. Klik beruntun tanpa meleset menaikkan multiplier combo hingga 3x!'}
                            </p>
                            <button
                                type="button"
                                onClick={() => startGame(mode)}
                                className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                            >
                                Mulai Bermain
                            </button>
                        </div>
                    )}

                    {status === 'paused' && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/75 p-6 text-center backdrop-blur-xs dark:bg-zinc-950/75">
                            <p className="text-lg font-semibold text-stone-900 dark:text-zinc-100">Permainan Dijeda</p>
                            <button
                                type="button"
                                onClick={() => setStatus('playing')}
                                className="rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950"
                            >
                                Lanjutkan
                            </button>
                        </div>
                    )}

                    {status === 'over' && (
                        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-white/85 p-6 text-center backdrop-blur-xs dark:bg-zinc-950/85">
                            <p className="text-xs font-semibold tracking-[0.18em] text-teal-700 uppercase dark:text-teal-400">
                                Permainan Selesai
                            </p>
                            <p className="text-3xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                                Skor Akhir: {score}
                            </p>
                            <p className="text-xs text-stone-600 dark:text-zinc-400">Rekor terbaik: {bestScore}</p>
                            <button
                                type="button"
                                onClick={() => startGame(mode)}
                                className="mt-1 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 dark:bg-teal-400 dark:text-zinc-950 dark:hover:bg-teal-300"
                            >
                                Main Lagi
                            </button>
                        </div>
                    )}

                    {mode === 'catch' && status === 'playing' && (
                        <>
                            {items.map((item) => {
                                const { width, height } = arenaMetricsRef.current;
                                const xPx = (item.x / 100) * width;
                                const yPx = (item.y / 100) * height;
                                return (
                                    <span
                                        key={item.id}
                                        style={{
                                            transform: `translate3d(${xPx}px, ${yPx}px, 0) translate(-50%, -50%)`,
                                        }}
                                        className={`pointer-events-none absolute top-0 left-0 text-lg leading-none font-bold will-change-transform ${
                                            item.kind === 'bomb'
                                                ? 'text-red-600 dark:text-red-400'
                                                : item.kind === 'gem'
                                                  ? 'text-teal-600 dark:text-teal-300'
                                                  : 'text-amber-500 dark:text-amber-300'
                                        }`}
                                    >
                                        {item.kind === 'bomb' ? '●' : item.kind === 'gem' ? '◆' : '★'}
                                    </span>
                                );
                            })}

                            <div
                                ref={paddleRef}
                                style={{
                                    transform: `translate3d(${(paddleXRef.current / 100) * arenaMetricsRef.current.width}px, 0, 0) translateX(-50%)`,
                                }}
                                className="pointer-events-none absolute bottom-4 left-0 h-3.5 w-24 rounded-full bg-teal-700 shadow-sm will-change-transform dark:bg-teal-400"
                            />
                        </>
                    )}

                    {mode === 'aim' && status === 'playing' && (
                        <button
                            type="button"
                            onPointerDown={handleTargetHit}
                            aria-label="Target"
                            style={{
                                left: `${target.x}%`,
                                top: `${target.y}%`,
                                width: `${target.size}px`,
                                height: `${target.size}px`,
                            }}
                            className={`absolute flex -translate-x-1/2 -translate-y-1/2 cursor-crosshair items-center justify-center rounded-full border-2 font-bold shadow-md transition-transform active:scale-90 ${
                                target.bonus
                                    ? 'border-amber-200 bg-amber-400 text-stone-950'
                                    : 'border-teal-200 bg-teal-700 text-white dark:border-teal-900 dark:bg-teal-400 dark:text-zinc-950'
                            }`}
                        >
                            {target.bonus ? '+20' : '+10'}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
}
