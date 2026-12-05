import { Link } from '@inertiajs/react';

interface SectionHeaderProps {
    eyebrow?: string;
    title: string;
    actionHref?: string;
    actionLabel?: string;
}

export function SectionHeader({ eyebrow, title, actionHref, actionLabel }: SectionHeaderProps) {
    return (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1">
                {eyebrow && (
                    <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase dark:text-teal-400">
                        {eyebrow}
                    </p>
                )}
                <h2 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl dark:text-zinc-100">
                    {title}
                </h2>
            </div>

            {actionHref && actionLabel && (
                <Link
                    href={actionHref}
                    prefetch
                    className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                >
                    <span>{actionLabel}</span>
                    <span aria-hidden="true">&rarr;</span>
                </Link>
            )}
        </div>
    );
}
