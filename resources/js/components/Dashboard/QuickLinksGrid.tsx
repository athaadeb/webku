import { Link } from '@inertiajs/react';
import { type ReactNode } from 'react';

import {
    ArrowRightIcon,
    BriefcaseIcon,
    ClockIcon,
    FolderIcon,
    SparklesIcon,
    TagIcon,
    UserIcon,
} from '@/components/nav/NavIcons';

interface QuickLinkItem {
    name: string;
    icon: ReactNode;
    href: string;
}

const LINKS: QuickLinkItem[] = [
    { name: 'Beranda', icon: <SparklesIcon className="size-4" />, href: '/' },
    { name: 'Blog', icon: <TagIcon className="size-4" />, href: '/blog' },
    { name: 'Proyek', icon: <FolderIcon className="size-4" />, href: '/proyek' },
    { name: 'Tentang', icon: <UserIcon className="size-4" />, href: '/tentang' },
    { name: 'Magang', icon: <BriefcaseIcon className="size-4" />, href: '/magang' },
    { name: 'Kontak', icon: <ClockIcon className="size-4" />, href: '/kontak' },
];

export function QuickLinksGrid() {
    return (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {LINKS.map((link) => (
                <Link
                    key={link.href}
                    href={link.href}
                    className="group flex items-center justify-between rounded-xl border border-stone-200/90 bg-stone-50/70 px-3.5 py-2.5 text-sm font-medium text-stone-700 transition hover:border-teal-700/40 hover:bg-white hover:text-teal-700 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300 dark:hover:border-teal-400/40 dark:hover:bg-zinc-950 dark:hover:text-teal-400"
                >
                    <span className="flex items-center gap-2">
                        <span className="text-stone-500 transition group-hover:text-teal-700 dark:text-zinc-400 dark:group-hover:text-teal-400">
                            {link.icon}
                        </span>
                        <span>{link.name}</span>
                    </span>
                    <ArrowRightIcon className="size-3.5 opacity-60 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
                </Link>
            ))}
        </div>
    );
}
