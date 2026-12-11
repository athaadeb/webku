import type { Skill } from '@/types/portfolio';

interface SkillListProps {
    skills: Skill[];
    compact?: boolean;
}

export function SkillList({ skills, compact = false }: SkillListProps) {
    return (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((skill, index) => (
                <li
                    key={skill.name}
                    className="group relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-5 transition hover:-translate-y-0.5 hover:border-teal-700/40 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-teal-400/40"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-12 -right-10 size-28 rounded-full bg-teal-400/10 blur-2xl transition group-hover:bg-teal-400/20"
                    />

                    <div className="relative flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-stone-600 dark:text-zinc-400">
                            {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="rounded-full bg-teal-700/10 px-2.5 py-0.5 text-[11px] font-medium text-teal-800 dark:bg-teal-400/15 dark:text-teal-300">
                            {skill.category}
                        </span>
                    </div>

                    <h3 className="relative mt-6 text-lg font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
                        {skill.name}
                    </h3>
                    {!compact && (
                        <p className="relative mt-2 text-sm leading-relaxed text-stone-600 dark:text-zinc-400">
                            {skill.description}
                        </p>
                    )}
                </li>
            ))}
        </ul>
    );
}
