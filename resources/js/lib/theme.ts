export const THEMES = ['clean', 'dark', 'acid'] as const;

export type Theme = (typeof THEMES)[number];

const STORAGE_KEY = 'theme';

export function isTheme(value: unknown): value is Theme {
    return typeof value === 'string' && (THEMES as readonly string[]).includes(value);
}

export function applyTheme(theme: Theme): void {
    const root = document.documentElement;

    root.dataset.theme = theme;
    root.classList.toggle('dark', theme !== 'clean');
    root.style.colorScheme = theme === 'clean' ? 'light' : 'dark';
}

export function storedTheme(): Theme | null {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        return isTheme(saved) ? saved : null;
    } catch {
        return null;
    }
}

export function storeTheme(theme: Theme): void {
    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Ignore storage errors in restricted browsing modes.
    }
}

export function currentTheme(): Theme {
    const value = document.documentElement.dataset.theme;

    return isTheme(value) ? value : 'clean';
}
