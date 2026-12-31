import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { useEffect, useState } from 'react';

const GLYPHS = ['.', ':', '·', ',', ';', '_'];

function splitChars(text) {
    if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        return [
            ...new Intl.Segmenter(undefined, {
                granularity: 'grapheme',
            }).segment(text),
        ].map((part) => part.segment);
    }

    return Array.from(text);
}

export default function ScrambleText({
    text,
    className = '',
    delay = 0,
    duration = 1100,
}) {
    const reduced = usePrefersReducedMotion();
    const chars = splitChars(text);
    const [progress, setProgress] = useState(reduced ? 1 : 0);
    const [seeds] = useState(() => chars.map(() => Math.random()));

    useEffect(() => {
        if (reduced) {
            setProgress(1);
            return undefined;
        }

        let frame = 0;
        let start = 0;
        const timeout = window.setTimeout(() => {
            const tick = (now) => {
                if (!start) {
                    start = now;
                }

                const next = Math.min(1, (now - start) / duration);
                setProgress(next);

                if (next < 1) {
                    frame = window.requestAnimationFrame(tick);
                }
            };

            frame = window.requestAnimationFrame(tick);
        }, delay);

        return () => {
            window.clearTimeout(timeout);
            window.cancelAnimationFrame(frame);
        };
    }, [delay, duration, reduced, text]);

    return (
        <span className={className} aria-label={text}>
            {chars.map((char, index) => {
                if (char === ' ') {
                    return <span key={`space-${index}`}> </span>;
                }

                const threshold =
                    0.7 * (index / Math.max(chars.length - 1, 1)) +
                    0.3 * seeds[index];
                const resolved = progress >= threshold || progress >= 1;
                const glyph = resolved
                    ? char
                    : GLYPHS[
                          Math.floor(
                              (progress * 17 + seeds[index] * 10) %
                                  GLYPHS.length,
                          )
                      ];

                return (
                    <span
                        key={`${char}-${index}`}
                        aria-hidden="true"
                        className={resolved ? undefined : 'text-muted'}
                    >
                        {glyph}
                    </span>
                );
            })}
        </span>
    );
}
