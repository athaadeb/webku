import { useSyncExternalStore } from 'react';

function applyThemeToDocument(dark: boolean): void {
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
}

function subscribe(callback: () => void): () => void {
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const handleMediaChange = () => {
        try {
            if (!localStorage.getItem('theme')) {
                applyThemeToDocument(media.matches);
                callback();
            }
        } catch {
            applyThemeToDocument(media.matches);
            callback();
        }
    };

    const handleCustomChange = () => callback();

    media.addEventListener('change', handleMediaChange);
    window.addEventListener('theme-change', handleCustomChange);

    return () => {
        media.removeEventListener('change', handleMediaChange);
        window.removeEventListener('theme-change', handleCustomChange);
    };
}

function getSnapshot(): boolean {
    return document.documentElement.classList.contains('dark');
}

function getServerSnapshot(): boolean {
    return false;
}

export function ThemeToggle() {
    const isDark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    function toggle() {
        const next = !isDark;
        applyThemeToDocument(next);
        try {
            localStorage.setItem('theme', next ? 'dark' : 'light');
        } catch {
            // Ignore storage errors in restricted browsing modes.
        }
        window.dispatchEvent(new Event('theme-change'));
    }

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-700 transition hover:border-teal-700/40 hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:text-teal-400"
        >
            {isDark ? (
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
            ) : (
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
            )}
        </button>
    );
}
