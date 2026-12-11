import { type ReactNode } from 'react';

import { SparklesIcon } from '@/components/nav/NavIcons';

interface WelcomeBadgeProps {
    children: ReactNode;
}

export function WelcomeBadge({ children }: WelcomeBadgeProps) {
    return (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-teal-700/25 bg-teal-700/10 px-3 py-1 text-xs font-semibold tracking-wide text-teal-800 dark:border-teal-400/30 dark:bg-teal-400/15 dark:text-teal-300">
            <SparklesIcon className="size-3.5 text-teal-700 dark:text-teal-400" />
            <span>{children}</span>
        </div>
    );
}
