import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

import { ArrowRightIcon, UserIcon } from '@/components/nav/NavIcons';
import { type AuthUser } from '@/components/nav/types';

export function AccountMenu({ user }: { user: AuthUser | null }) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) {
            return;
        }

        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        }

        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [open]);

    function handleLogout() {
        setOpen(false);
        router.post('/keluar');
    }

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-haspopup="menu"
                aria-label={user ? `Akun ${user.name}` : 'Menu akun'}
                className={`inline-flex size-9 items-center justify-center rounded-xl border transition focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:focus-visible:ring-teal-400 ${
                    open
                        ? 'border-teal-600/50 bg-white text-teal-700 shadow-sm dark:border-teal-400/50 dark:bg-zinc-900 dark:text-teal-300'
                        : 'border-stone-200/80 bg-white/80 text-stone-700 hover:border-stone-300 hover:bg-white hover:text-stone-950 dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-zinc-100'
                }`}
            >
                <UserIcon className="size-4" />
            </button>

            {open && (
                <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2.5 w-56 origin-top-right rounded-2xl border border-stone-200/80 bg-white/95 p-2 shadow-xl shadow-stone-900/10 backdrop-blur-xl transition duration-150 motion-reduce:transition-none dark:border-zinc-800 dark:bg-zinc-900/95 dark:shadow-black/40"
                >
                    {user ? (
                        <>
                            <div className="border-b border-stone-200/70 px-3 py-2 dark:border-zinc-800">
                                <p className="truncate text-sm font-semibold text-stone-900 dark:text-zinc-100">
                                    {user.name}
                                </p>
                                <p className="truncate text-xs text-stone-500 dark:text-zinc-400">{user.email}</p>
                            </div>
                            <div className="mt-1 space-y-0.5">
                                <Link
                                    href="/dasbor"
                                    role="menuitem"
                                    onClick={() => setOpen(false)}
                                    className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                                >
                                    <span>Dasbor</span>
                                    <ArrowRightIcon className="size-3.5 text-stone-400" />
                                </Link>
                                {user.is_admin && (
                                    <Link
                                        href="/admin"
                                        role="menuitem"
                                        onClick={() => setOpen(false)}
                                        className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-teal-700 transition hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/40"
                                    >
                                        <span>Panel Admin</span>
                                        <ArrowRightIcon className="size-3.5" />
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    role="menuitem"
                                    onClick={handleLogout}
                                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
                                >
                                    <span>Keluar</span>
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="space-y-0.5">
                            <Link
                                href="/masuk"
                                role="menuitem"
                                onClick={() => setOpen(false)}
                                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 hover:text-stone-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                            >
                                <span>Masuk</span>
                                <ArrowRightIcon className="size-3.5 text-stone-400" />
                            </Link>
                            <Link
                                href="/daftar"
                                role="menuitem"
                                onClick={() => setOpen(false)}
                                className="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-teal-700 transition hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/40"
                            >
                                <span>Daftar Akun</span>
                                <ArrowRightIcon className="size-3.5" />
                            </Link>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
