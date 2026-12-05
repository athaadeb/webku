import { SocialIcon } from '@/components/SocialIcon';
import { displayUrl, platformBadgeClass } from '@/lib/social';

interface SocialLinkCardProps {
    platform: string;
    label: string;
    url: string;
    handle?: string | null;
    asLink?: boolean;
}

export function SocialLinkCard({ platform, label, url, handle, asLink = true }: SocialLinkCardProps) {
    const external = !url.startsWith('mailto:');
    const className =
        'group flex items-center gap-3 rounded-xl border border-stone-200/80 bg-white p-3 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400/40';

    const content = (
        <>
            <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${platformBadgeClass(platform)}`}
            >
                <SocialIcon platform={platform} className="size-5" />
            </span>

            <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-stone-900 dark:text-zinc-100">{label}</span>
                <span className="mt-0.5 block truncate text-xs text-stone-500 dark:text-zinc-400">
                    {handle || (url && url !== '#' ? displayUrl(url) : 'URL belum diisi')}
                </span>
            </span>

            <span
                aria-hidden="true"
                className="text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700 dark:text-zinc-500 dark:group-hover:text-teal-400"
            >
                &#8599;
            </span>
        </>
    );

    if (!asLink) {
        return <div className={className}>{content}</div>;
    }

    return (
        <a
            href={url}
            target={external ? '_blank' : undefined}
            rel={external ? 'noreferrer noopener' : undefined}
            className={className}
        >
            {content}
        </a>
    );
}
