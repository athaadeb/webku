export interface SocialPlatformOption {
    value: string;
    label: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformOption[] = [
    { value: 'instagram', label: 'Instagram' },
    { value: 'x', label: 'X / Twitter' },
    { value: 'github', label: 'GitHub' },
    { value: 'linkedin', label: 'LinkedIn' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'facebook', label: 'Facebook' },
    { value: 'email', label: 'Email' },
    { value: 'website', label: 'Website' },
    { value: 'other', label: 'Lainnya' },
];

export function platformLabel(value: string): string {
    return SOCIAL_PLATFORMS.find((platform) => platform.value === value)?.label ?? value;
}

export function platformBadgeClass(value: string): string {
    switch (value) {
        case 'instagram':
            return 'bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-400 text-white';
        case 'x':
        case 'github':
        case 'tiktok':
            return 'bg-stone-900 text-white dark:bg-zinc-100 dark:text-zinc-950';
        case 'linkedin':
            return 'bg-sky-700 text-white';
        case 'youtube':
            return 'bg-red-600 text-white';
        case 'facebook':
            return 'bg-blue-600 text-white';
        case 'email':
            return 'bg-teal-700 text-white dark:bg-teal-400 dark:text-zinc-950';
        default:
            return 'bg-stone-200 text-stone-800 dark:bg-zinc-800 dark:text-zinc-200';
    }
}

export function displayUrl(url: string): string {
    return url
        .replace(/^mailto:/, '')
        .replace(/^https?:\/\//, '')
        .replace(/\/$/, '');
}
