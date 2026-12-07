import { Link } from '@inertiajs/react';
import { type ReactNode } from 'react';

import { ArrowRightIcon } from '@/components/nav/NavIcons';

export function NavSectionHeading({ icon, label }: { icon: ReactNode; label: string }) {
    return (
        <div className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-stone-400 uppercase dark:text-zinc-500">
            <span className="text-stone-400 dark:text-zinc-500">{icon}</span>
            <span>{label}</span>
        </div>
    );
}

export function NavListItem({
    href,
    icon,
    label,
    onNavigate,
}: {
    href: string;
    icon: ReactNode;
    label: string;
    onNavigate?: () => void;
}) {
    return (
        <Link
            href={href}
            onClick={onNavigate}
            className="group flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100/90 hover:text-stone-950 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:text-zinc-300 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100 dark:focus-visible:ring-teal-400"
        >
            <span className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-stone-500 transition group-hover:bg-teal-50 group-hover:text-teal-700 dark:bg-zinc-800 dark:text-zinc-400 dark:group-hover:bg-teal-500/15 dark:group-hover:text-teal-300">
                    {icon}
                </span>
                <span className="truncate">{label}</span>
            </span>
            <ArrowRightIcon className="size-3.5 shrink-0 text-stone-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-teal-700 motion-reduce:transition-none dark:text-zinc-500 dark:group-hover:text-teal-400" />
        </Link>
    );
}

export function NavPreviewCard({
    href,
    badge,
    title,
    subtitle,
    meta,
    onNavigate,
    compact = false,
}: {
    href: string;
    badge: string;
    title: string;
    subtitle: string;
    meta: string;
    onNavigate?: () => void;
    compact?: boolean;
}) {
    return (
        <Link
            href={href}
            onClick={onNavigate}
            className={`group flex items-start gap-3 rounded-2xl border border-transparent p-2.5 transition hover:border-stone-200/80 hover:bg-stone-50/90 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:hover:border-zinc-700/80 dark:hover:bg-zinc-800/60 dark:focus-visible:ring-teal-400 ${
                compact
                    ? 'w-64 shrink-0 snap-start border-stone-200/70 bg-stone-50/60 dark:border-zinc-800 dark:bg-zinc-900/60'
                    : ''
            }`}
        >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-50 to-stone-100 text-xs font-semibold text-teal-800 ring-1 ring-stone-200/70 dark:from-teal-950/70 dark:to-zinc-800 dark:text-teal-300 dark:ring-zinc-700/70">
                {badge}
            </div>
            <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-stone-900 transition group-hover:text-teal-700 dark:text-zinc-100 dark:group-hover:text-teal-300">
                    {title}
                </p>
                <p className="mt-0.5 line-clamp-1 text-xs text-stone-500 dark:text-zinc-400">{subtitle}</p>
                <p className="mt-1 truncate text-[11px] font-medium text-teal-700 dark:text-teal-400">{meta}</p>
            </div>
        </Link>
    );
}

export function NavPillCta({ href, label, onNavigate }: { href: string; label: string; onNavigate?: () => void }) {
    return (
        <Link
            href={href}
            onClick={onNavigate}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white dark:focus-visible:ring-teal-400"
        >
            <span>{label}</span>
        </Link>
    );
}
