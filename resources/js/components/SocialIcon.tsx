interface SocialIconProps {
    platform: string;
    className?: string;
}

function Glyph({ platform }: { platform: string }) {
    switch (platform) {
        case 'instagram':
            return (
                <>
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </>
            );
        case 'x':
            return <path d="M4 4l16 16M20 4L4 20" />;
        case 'linkedin':
            return (
                <>
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <path d="M8 11v6M8 8v.01M12 17v-3.5a2.5 2.5 0 0 1 5 0V17" />
                </>
            );
        case 'youtube':
            return (
                <>
                    <rect x="2.5" y="6" width="19" height="12" rx="4" />
                    <path d="M10 9.5 15 12l-5 2.5z" fill="currentColor" stroke="none" />
                </>
            );
        case 'tiktok':
            return (
                <>
                    <path d="M14 4v10a4 4 0 1 1-3-3.87" />
                    <path d="M14 4c.5 2.5 2.2 4.2 4.5 4.5" />
                </>
            );
        case 'facebook':
            return (
                <path d="M14 21v-7h3l.5-3H14V9.2c0-.9.3-1.5 1.6-1.5H18V5.1C17.6 5 16.5 5 15.3 5 12.9 5 11 6.4 11 9v2H8v3h3v7" />
            );
        case 'email':
            return (
                <>
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                </>
            );
        case 'website':
            return (
                <>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18" />
                </>
            );
        case 'other':
        default:
            return (
                <>
                    <path d="M10 13a5 5 0 0 0 7.07 0l1.41-1.41a5 5 0 0 0-7.07-7.07L10 5.93" />
                    <path d="M14 11a5 5 0 0 0-7.07 0L5.5 12.4a5 5 0 0 0 7.07 7.07L14 18.07" />
                </>
            );
    }
}

function GithubIcon({ className }: { className?: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
            <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
    );
}

export function SocialIcon({ platform, className = 'size-5' }: SocialIconProps) {
    if (platform === 'github') {
        return <GithubIcon className={className} />;
    }

    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            <Glyph platform={platform} />
        </svg>
    );
}
