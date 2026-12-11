import { Link } from '@inertiajs/react';
import { type ReactNode } from 'react';

import { ArrowRightIcon, BriefcaseIcon, SparklesIcon, UserIcon } from '@/components/nav/NavIcons';

interface ActionCardItem {
    title: string;
    description: string;
    href: string;
    icon: ReactNode;
    iconColor: string;
}

function ActionCard({ title, description, href, icon, iconColor }: ActionCardItem) {
    return (
        <Link
            href={href}
            className="group flex flex-col rounded-2xl border border-stone-200/90 bg-stone-50/60 p-5 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:bg-white hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950/60 dark:hover:border-teal-400/40 dark:hover:bg-zinc-950"
        >
            <div className="mb-3 flex items-center gap-3">
                <div className={`rounded-xl p-2.5 text-white transition group-hover:scale-105 ${iconColor}`}>
                    {icon}
                </div>
                <h3 className="text-base font-semibold text-stone-900 dark:text-zinc-100">{title}</h3>
            </div>
            <p className="flex-1 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">{description}</p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 dark:text-teal-400">
                <span>Buka halaman</span>
                <ArrowRightIcon className="size-3.5 transition group-hover:translate-x-0.5" />
            </div>
        </Link>
    );
}

const ACTIONS: ActionCardItem[] = [
    {
        title: 'Artikel Terbaru',
        description: 'Baca tulisan dan catatan belajar terbaru di blog.',
        href: '/blog',
        icon: <SparklesIcon className="size-5" />,
        iconColor: 'bg-gradient-to-br from-amber-500 to-amber-600',
    },
    {
        title: 'Proyek Pilihan',
        description: 'Jelajahi proyek presentasi, desain, dan pemrograman.',
        href: '/proyek',
        icon: <BriefcaseIcon className="size-5" />,
        iconColor: 'bg-gradient-to-br from-teal-600 to-teal-700',
    },
    {
        title: 'Kirim Pesan',
        description: 'Hubungi langsung untuk diskusi atau kolaborasi.',
        href: '/kontak',
        icon: <UserIcon className="size-5" />,
        iconColor: 'bg-gradient-to-br from-indigo-600 to-indigo-700',
    },
];

export function ActionCards() {
    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {ACTIONS.map((action) => (
                <ActionCard key={action.href} {...action} />
            ))}
        </div>
    );
}
