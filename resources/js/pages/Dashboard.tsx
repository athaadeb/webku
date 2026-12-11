import { usePage } from '@inertiajs/react';

import { DashboardContent } from '@/components/Dashboard/DashboardContent';
import { PortfolioLayout } from '@/layouts/PortfolioLayout';

interface DashboardUser {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    hacking_level?: number | null;
}

interface DashboardProps {
    user: DashboardUser;
    total_challenges?: number;
}

export default function Dashboard({ user, total_challenges = 0 }: DashboardProps) {
    const { props } = usePage();
    const status = typeof props.status === 'string' ? props.status : null;

    return (
        <PortfolioLayout>
            <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
                <DashboardContent user={user} status={status} totalChallenges={total_challenges} />
            </section>
        </PortfolioLayout>
    );
}
