import { cx } from '@/lib/cx';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { useEffect, useMemo, useRef, useState } from 'react';

const segmenters = new Map();

function rawTokens(text, locale) {
    if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
        try {
            const key = locale || 'en';
            if (!segmenters.has(key)) {
                segmenters.set(
                    key,
                    new Intl.Segmenter(key, { granularity: 'word' }),
                );
            }

            return [...segmenters.get(key).segment(text)].map(
                ({ segment, isWordLike }) => ({
                    text: segment,
                    word: Boolean(isWordLike),
                }),
            );
        } catch {
            // Fall back to whitespace tokenisation below.
        }
    }

    return text
        .split(/(\s+)/)
        .filter(Boolean)
        .map((part) => ({ text: part, word: !/^\s+$/.test(part) }));
}

/**
 * Punctuation is grouped with its neighbouring word so commas and full stops
 * rise with the sentence instead of hanging on screen before the words land.
 */
export function tokenizeText(text, locale) {
    const tokens = [];
    let prefix = '';

    for (const part of rawTokens(text, locale)) {
        const previous = tokens[tokens.length - 1];

        if (part.word) {
            tokens.push({ text: prefix + part.text, word: true });
            prefix = '';
        } else if (/^\s+$/.test(part.text)) {
            if (prefix) {
                if (previous && previous.word) {
                    previous.text += prefix;
                } else {
                    tokens.push({ text: prefix, word: false });
                }
                prefix = '';
            }
            tokens.push(part);
        } else if (previous && previous.word) {
            previous.text += part.text;
        } else {
            prefix += part.text;
        }
    }

    if (prefix) {
        const previous = tokens[tokens.length - 1];
        if (previous && previous.word) {
            previous.text += prefix;
        } else {
            tokens.push({ text: prefix, word: false });
        }
    }

    return tokens;
}

function useInViewOnce(ref, enabled) {
    const [inView, setInView] = useState(!enabled);

    useEffect(() => {
        if (!enabled) {
            setInView(true);
            return undefined;
        }

        const node = ref.current;
        if (!node) {
            return undefined;
        }

        if (typeof IntersectionObserver === 'undefined') {
            setInView(true);
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    setInView(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.2 },
        );

        observer.observe(node);

        return () => observer.disconnect();
    }, [enabled, ref]);

    return inView;
}

/**
 * Word-by-word text reveal. Words are segmented per locale (so Burmese and
 * Chinese break naturally), then rise and sharpen into place with a stagger.
 * `playOnView` waits until the text enters the viewport; remount with a new
 * `key` to replay on locale or slide changes. Reduced motion renders the
 * text statically.
 */
export default function AnimatedWords({
    as: Tag = 'span',
    text,
    locale,
    className,
    stagger = 55,
    delay = 0,
    playOnView = true,
    ...props
}) {
    const reduced = usePrefersReducedMotion();
    const ref = useRef(null);
    const tokens = useMemo(() => tokenizeText(text, locale), [locale, text]);
    const inView = useInViewOnce(ref, playOnView && !reduced);
    const playState = reduced ? 'off' : inView ? 'on' : 'pending';

    let wordIndex = 0;

    return (
        <Tag
            ref={ref}
            className={cx('leaders-animated', className)}
            data-play={playState}
            {...props}
        >
            {tokens.map((token, index) => {
                if (!token.word) {
                    return <span key={`space-${index}`}>{token.text}</span>;
                }

                const currentIndex = wordIndex;
                wordIndex += 1;

                return (
                    <span
                        key={`word-${index}`}
                        className="leaders-word"
                        style={{
                            '--leaders-word-delay': `${delay + currentIndex * stagger}ms`,
                        }}
                    >
                        {token.text}
                    </span>
                );
            })}
        </Tag>
    );
}
