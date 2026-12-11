import { router, usePage } from '@inertiajs/react';
import { useEffect, useSyncExternalStore } from 'react';

import { applyTheme, currentTheme, isTheme, storedTheme, storeTheme, THEMES, type Theme } from '@/lib/theme';

const LABELS: Record<Theme, string> = {
    clean: 'Bersih',
    dark: 'Gelap',
    acid: 'Asam',
};

function subscribe(callback: () => void): () => void {
    window.addEventListener('theme-change', callback);

    return () => window.removeEventListener('theme-change', callback);
}

function getSnapshot(): Theme {
    return currentTheme();
}

function getServerSnapshot(): Theme {
    return 'clean';
}

export function ThemeToggle() {
    const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
    const { props } = usePage<{
        auth?: { user?: { theme?: string } | null };
        nav?: { default_theme?: string };
    }>();
    const serverTheme = props.auth?.user?.theme;
    const defaultTheme = props.nav?.default_theme;

    useEffect(() => {
        if (!isTheme(serverTheme) || serverTheme === currentTheme()) {
            return;
        }

        applyTheme(serverTheme);
        storeTheme(serverTheme);
        window.dispatchEvent(new Event('theme-change'));
    }, [serverTheme]);

    useEffect(() => {
        if (storedTheme() || !isTheme(defaultTheme) || defaultTheme === currentTheme()) {
            return;
        }

        applyTheme(defaultTheme);
        window.dispatchEvent(new Event('theme-change'));
    }, [defaultTheme]);

    function cycle() {
        const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
        const authenticated = Boolean(props.auth?.user);

        applyTheme(next);
        storeTheme(next);
        window.dispatchEvent(new Event('theme-change'));

        if (authenticated) {
            router.patch('/dasbor/tema', { theme: next }, { preserveScroll: true, preserveState: true });
        }
    }

    const label = LABELS[theme];
    const upcoming = LABELS[THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length]];

    return (
        <button
            type="button"
            onClick={cycle}
            aria-label={`Tema ${label}. Ganti ke tema ${upcoming}.`}
            title={`Tema ${label} — klik untuk ${upcoming}`}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
        >
            {theme === 'dark' ? (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="size-4"
                >
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
            ) : theme === 'acid' ? (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="size-4"
                >
                    <path d="M13 2 4.5 13.5H11l-1 8.5L19.5 10H13l0-8Z" />
                </svg>
            ) : (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="size-4"
                >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
            )}
        </button>
    );
}
