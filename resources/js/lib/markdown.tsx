import { type ReactNode } from 'react';

const INLINE_PATTERN = /(\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`\n]+`|\[[^\]\n]+\]\([^)\n]+\))/g;

function safeHref(raw: string): string | null {
    const value = raw.trim();

    if (value.startsWith('/') || value.startsWith('#')) {
        return value;
    }

    if (/^(https?:\/\/|mailto:)/i.test(value)) {
        return value;
    }

    return null;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
    const nodes: ReactNode[] = [];
    let lastIndex = 0;
    let index = 0;

    for (const match of text.matchAll(INLINE_PATTERN)) {
        const token = match[0];
        const position = match.index ?? 0;

        if (position > lastIndex) {
            nodes.push(text.slice(lastIndex, position));
        }

        const key = `${keyPrefix}-${index++}`;

        if (token.startsWith('**') || token.startsWith('__')) {
            nodes.push(
                <strong key={key} className="font-semibold text-stone-900 dark:text-zinc-100">
                    {renderInline(token.slice(2, -2), key)}
                </strong>,
            );
        } else if (token.startsWith('`')) {
            nodes.push(
                <code
                    key={key}
                    className="rounded-md bg-stone-200/70 px-1.5 py-0.5 font-mono text-[0.9em] text-stone-800 dark:bg-zinc-800 dark:text-zinc-200"
                >
                    {token.slice(1, -1)}
                </code>,
            );
        } else if (token.startsWith('[')) {
            const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);

            if (link) {
                const href = safeHref(link[2]);

                nodes.push(
                    href ? (
                        <a
                            key={key}
                            href={href}
                            target={href.startsWith('http') ? '_blank' : undefined}
                            rel={href.startsWith('http') ? 'noreferrer noopener' : undefined}
                            className="font-medium text-teal-700 underline underline-offset-2 transition hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                        >
                            {renderInline(link[1], key)}
                        </a>
                    ) : (
                        <span key={key}>{link[1]}</span>
                    ),
                );
            }
        } else {
            nodes.push(
                <em key={key} className="italic">
                    {renderInline(token.slice(1, -1), key)}
                </em>,
            );
        }

        lastIndex = position + token.length;
    }

    if (lastIndex < text.length) {
        nodes.push(text.slice(lastIndex));
    }

    return nodes;
}

function isBlockStart(line: string): boolean {
    return (
        /^#{1,4}\s+/.test(line) ||
        line.startsWith('```') ||
        /^>\s?/.test(line) ||
        /^[-*+]\s+/.test(line) ||
        /^\d+\.\s+/.test(line) ||
        /^---+$/.test(line.trim())
    );
}

function renderBlocks(content: string): ReactNode[] {
    const lines = content.replace(/\r\n?/g, '\n').split('\n');
    const blocks: ReactNode[] = [];
    let index = 0;

    while (index < lines.length) {
        const line = lines[index];
        const key = `block-${index}`;

        if (!line.trim()) {
            index += 1;
            continue;
        }

        if (line.startsWith('```')) {
            const language = line.slice(3).trim();
            const code: string[] = [];
            index += 1;

            while (index < lines.length && !lines[index].startsWith('```')) {
                code.push(lines[index]);
                index += 1;
            }

            index += 1;

            blocks.push(
                <pre
                    key={key}
                    className="overflow-x-auto rounded-xl bg-stone-950 p-4 text-sm leading-relaxed text-stone-100 dark:bg-black/60"
                >
                    <code data-language={language || undefined}>{code.join('\n')}</code>
                </pre>,
            );
            continue;
        }

        const heading = /^(#{1,4})\s+(.*)$/.exec(line);

        if (heading) {
            const level = heading[1].length;
            const children = renderInline(heading[2], key);
            const className = 'font-semibold tracking-tight text-stone-900 dark:text-zinc-100 scroll-mt-24';

            if (level === 1) {
                blocks.push(
                    <h1 key={key} className={`${className} text-3xl`}>
                        {children}
                    </h1>,
                );
            } else if (level === 2) {
                blocks.push(
                    <h2 key={key} className={`${className} text-2xl`}>
                        {children}
                    </h2>,
                );
            } else if (level === 3) {
                blocks.push(
                    <h3 key={key} className={`${className} text-xl`}>
                        {children}
                    </h3>,
                );
            } else {
                blocks.push(
                    <h4 key={key} className={`${className} text-lg`}>
                        {children}
                    </h4>,
                );
            }

            index += 1;
            continue;
        }

        if (/^>\s?/.test(line)) {
            const quote: string[] = [];

            while (index < lines.length && /^>\s?/.test(lines[index])) {
                quote.push(lines[index].replace(/^>\s?/, ''));
                index += 1;
            }

            blocks.push(
                <blockquote
                    key={key}
                    className="border-l-4 border-teal-700/40 pl-4 text-stone-600 italic dark:border-teal-400/40 dark:text-zinc-400"
                >
                    {renderInline(quote.join(' '), key)}
                </blockquote>,
            );
            continue;
        }

        if (/^[-*+]\s+/.test(line)) {
            const items: string[] = [];

            while (index < lines.length && /^[-*+]\s+/.test(lines[index])) {
                items.push(lines[index].replace(/^[-*+]\s+/, ''));
                index += 1;
            }

            blocks.push(
                <ul key={key} className="list-disc space-y-1 pl-5">
                    {items.map((item, itemIndex) => (
                        <li key={`${key}-${itemIndex}`}>{renderInline(item, `${key}-${itemIndex}`)}</li>
                    ))}
                </ul>,
            );
            continue;
        }

        if (/^\d+\.\s+/.test(line)) {
            const items: string[] = [];

            while (index < lines.length && /^\d+\.\s+/.test(lines[index])) {
                items.push(lines[index].replace(/^\d+\.\s+/, ''));
                index += 1;
            }

            blocks.push(
                <ol key={key} className="list-decimal space-y-1 pl-5">
                    {items.map((item, itemIndex) => (
                        <li key={`${key}-${itemIndex}`}>{renderInline(item, `${key}-${itemIndex}`)}</li>
                    ))}
                </ol>,
            );
            continue;
        }

        if (/^---+$/.test(line.trim())) {
            blocks.push(<hr key={key} className="border-stone-200 dark:border-zinc-800" />);
            index += 1;
            continue;
        }

        const paragraph: string[] = [];

        while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
            paragraph.push(lines[index].trim());
            index += 1;
        }

        blocks.push(<p key={key}>{renderInline(paragraph.join(' '), key)}</p>);
    }

    return blocks;
}

interface MarkdownProps {
    content: string;
    className?: string;
}

export function Markdown({ content, className }: MarkdownProps) {
    return <div className={className ?? 'space-y-4'}>{renderBlocks(content)}</div>;
}
