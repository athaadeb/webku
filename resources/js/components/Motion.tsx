import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from 'react';

function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined') {
        return true;
    }

    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface RevealProps {
    children: ReactNode;
    className?: string;
    delayMs?: number;
}

export function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [hidden, setHidden] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element || prefersReducedMotion()) {
            return;
        }

        const rect = element.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.92) {
            return;
        }

        setHidden(true);

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        setHidden(false);
                        observer.disconnect();
                    }
                }
            },
            { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, []);

    return (
        <div
            ref={ref}
            style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
            className={`transition-all duration-700 ease-out motion-reduce:transition-none ${
                hidden ? 'translate-y-5 opacity-0' : 'translate-y-0 opacity-100'
            } ${className}`}
        >
            {children}
        </div>
    );
}

interface SpotlightCardProps {
    children: ReactNode;
    className?: string;
    glowColor?: string;
}

export function SpotlightCard({
    children,
    className = '',
    glowColor = 'rgba(20, 184, 166, 0.14)',
}: SpotlightCardProps) {
    const cardRef = useRef<HTMLDivElement>(null);

    function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
        const element = cardRef.current;
        if (!element || prefersReducedMotion()) {
            return;
        }

        const rect = element.getBoundingClientRect();
        element.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
        element.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    }

    return (
        <div ref={cardRef} onPointerMove={handlePointerMove} className={`group/spot relative ${className}`}>
            <div
                aria-hidden="true"
                style={{
                    background: `radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${glowColor}, transparent 70%)`,
                }}
                className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100 motion-reduce:hidden"
            />
            {children}
        </div>
    );
}

interface CountUpProps {
    value: number;
    durationMs?: number;
}

export function CountUp({ value, durationMs = 650 }: CountUpProps) {
    const [display, setDisplay] = useState(value);

    useEffect(() => {
        if (value <= 0 || prefersReducedMotion()) {
            setDisplay(value);
            return;
        }

        let frameId = 0;
        const start = performance.now();

        const tick = (now: number) => {
            const progress = Math.min((now - start) / durationMs, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplay(Math.round(eased * value));

            if (progress < 1) {
                frameId = requestAnimationFrame(tick);
            }
        };

        frameId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frameId);
    }, [value, durationMs]);

    return <>{display}</>;
}
