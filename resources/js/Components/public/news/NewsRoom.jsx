import { cx } from '@/lib/cx';
import { formatDate } from '@/lib/formatDate';
import { localizedHref } from '@/lib/navigation';
import { NEWS_SAMPLES } from '@/lib/newsSamples';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { Link } from '@inertiajs/react';
import {
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import { useTranslation } from 'react-i18next';

const SPEED = 0.8;
const FRAME_MS = 1000 / 60;
const DECAY = 0.95;
const MIN_VELOCITY = 0.1;
const DRAG_THRESHOLD = 6;

function curveSlides(viewport, track) {
    if (!viewport || !track) {
        return;
    }

    const view = viewport.getBoundingClientRect();
    const mid = view.left + view.width / 2;
    const spread = Math.max(view.width * 0.52, 280);

    track.querySelectorAll('[data-room-slide]').forEach((slide) => {
        const face = slide.firstElementChild;

        if (!(face instanceof HTMLElement)) {
            return;
        }

        const rect = slide.getBoundingClientRect();
        const dx = (rect.left + rect.width / 2 - mid) / spread;
        const t = Math.max(-1.4, Math.min(1.4, dx));
        const rotate = t * -46;
        const depth = (1 - Math.min(Math.abs(t), 1)) * 86 - Math.abs(t) * 28;
        const lift = Math.abs(t) * 10;

        face.style.transform = `translate3d(0, ${lift}px, ${depth}px) rotateY(${rotate}deg)`;
    });
}

function useMarqueePhysics(viewportRef, trackRef, reduced, onMove) {
    const offsetRef = useRef(0);
    const velocityRef = useRef(0);
    const halfWidthRef = useRef(0);
    const draggingRef = useRef(false);
    const dragRef = useRef({
        pointerId: null,
        captured: false,
        startX: 0,
        startOffset: 0,
        lastX: 0,
        lastTime: 0,
    });
    const suppressClickRef = useRef(false);
    const [dragging, setDragging] = useState(false);
    const [inView, setInView] = useState(true);
    const [pageVisible, setPageVisible] = useState(
        () => typeof document === 'undefined' || !document.hidden,
    );

    const applyOffset = useCallback(
        (next) => {
            offsetRef.current = next;

            if (trackRef.current) {
                trackRef.current.style.transform = `translate3d(${next}px, 0, 0)`;
            }

            onMove?.();
        },
        [onMove, trackRef],
    );

    const wrapOffset = useCallback((value) => {
        const half = halfWidthRef.current;

        if (half <= 0) {
            return value;
        }

        let next = value;

        while (next <= -half) {
            next += half;
        }

        while (next > 0) {
            next -= half;
        }

        return next;
    }, []);

    useLayoutEffect(() => {
        if (reduced) {
            return undefined;
        }

        const track = trackRef.current;

        if (!track) {
            return undefined;
        }

        const measure = () => {
            const half = track.scrollWidth / 2;

            if (half <= 0) {
                return;
            }

            halfWidthRef.current = half;
            applyOffset(wrapOffset(offsetRef.current));
        };

        measure();

        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', measure);

            return () => window.removeEventListener('resize', measure);
        }

        const observer = new ResizeObserver(measure);
        observer.observe(track);

        return () => observer.disconnect();
    }, [applyOffset, reduced, trackRef, wrapOffset]);

    useEffect(() => {
        const node = viewportRef.current;

        if (reduced || !node || typeof IntersectionObserver === 'undefined') {
            setInView(true);

            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                setInView(entries.some((entry) => entry.isIntersecting));
            },
            { threshold: 0.01 },
        );

        observer.observe(node);

        return () => observer.disconnect();
    }, [reduced, viewportRef]);

    useEffect(() => {
        const updateVisibility = () => setPageVisible(!document.hidden);

        updateVisibility();
        document.addEventListener('visibilitychange', updateVisibility);

        return () =>
            document.removeEventListener('visibilitychange', updateVisibility);
    }, []);

    useEffect(() => {
        if (reduced || !inView || !pageVisible) {
            return undefined;
        }

        let frameId = 0;
        let previousTime = performance.now();

        const tick = (now) => {
            const track = trackRef.current;

            if (!track) {
                frameId = requestAnimationFrame(tick);

                return;
            }

            if (!draggingRef.current) {
                const delta = Math.min(Math.max(now - previousTime, 0), 64);
                const frameFactor = delta / FRAME_MS;
                const velocity = velocityRef.current;
                let next = offsetRef.current;

                if (Math.abs(velocity) > MIN_VELOCITY) {
                    next += velocity * frameFactor;
                    velocityRef.current =
                        velocity * Math.pow(DECAY, frameFactor);
                } else {
                    velocityRef.current = 0;
                    next -= SPEED * frameFactor;
                }

                applyOffset(wrapOffset(next));
            }

            previousTime = now;
            frameId = requestAnimationFrame(tick);
        };

        previousTime = performance.now();
        frameId = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frameId);
    }, [applyOffset, inView, pageVisible, reduced, trackRef, wrapOffset]);

    const handlePointerDown = (event) => {
        if (reduced) {
            return;
        }

        if (event.pointerType === 'mouse' && event.button !== 0) {
            return;
        }

        draggingRef.current = true;
        suppressClickRef.current = false;
        velocityRef.current = 0;
        dragRef.current = {
            pointerId: event.pointerId,
            captured: false,
            startX: event.clientX,
            startOffset: offsetRef.current,
            lastX: event.clientX,
            lastTime: performance.now(),
        };

        setDragging(true);
    };

    const handlePointerMove = (event) => {
        if (!draggingRef.current) {
            return;
        }

        const now = performance.now();
        const drag = dragRef.current;
        const dx = event.clientX - drag.startX;

        if (Math.abs(dx) > DRAG_THRESHOLD) {
            suppressClickRef.current = true;
        }

        if (
            !drag.captured &&
            suppressClickRef.current &&
            drag.pointerId === event.pointerId
        ) {
            drag.captured = true;

            try {
                event.currentTarget.setPointerCapture(event.pointerId);
            } catch {
                // Pointer capture is best-effort for older browsers.
            }
        }

        const step = event.clientX - drag.lastX;
        const elapsed = Math.max(now - drag.lastTime, 1);

        velocityRef.current = (step / elapsed) * FRAME_MS;
        drag.lastX = event.clientX;
        drag.lastTime = now;

        applyOffset(wrapOffset(drag.startOffset + dx));
    };

    const finishDrag = (event) => {
        if (!draggingRef.current) {
            return;
        }

        const drag = dragRef.current;

        draggingRef.current = false;
        drag.captured = false;
        setDragging(false);

        try {
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
            }
        } catch {
            // Ignore capture release failures.
        }
    };

    const handleClickCapture = (event) => {
        if (!suppressClickRef.current) {
            return;
        }

        suppressClickRef.current = false;
        event.preventDefault();
        event.stopPropagation();
    };

    return {
        dragging,
        handleClickCapture,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp: finishDrag,
    };
}

function RoomBackdrop() {
    return (
        <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
        >
            <div className="absolute inset-0 bg-[#F6F1E8]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_32%,rgba(255,255,255,0.55),transparent_64%)]" />
            <div
                className="absolute inset-0 opacity-40"
                style={{
                    backgroundImage:
                        'repeating-linear-gradient(90deg, transparent 0, transparent calc(12.5% - 1px), rgb(var(--accent) / 0.18) calc(12.5% - 1px), rgb(var(--accent) / 0.18) 12.5%)',
                    maskImage:
                        'linear-gradient(90deg, transparent, black 16%, black 84%, transparent)',
                    WebkitMaskImage:
                        'linear-gradient(90deg, transparent, black 16%, black 84%, transparent)',
                }}
            />
            <div className="absolute inset-x-0 top-[72%] h-px bg-gradient-to-r from-transparent via-accent/35 to-transparent" />
            <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#F6F1E8] to-transparent sm:w-28" />
            <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#F6F1E8] to-transparent sm:w-28" />
            <div className="absolute inset-x-0 top-0 h-20 sm:h-28">
                <svg
                    viewBox="0 0 1440 100"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                >
                    <path
                        fill="rgb(var(--primary))"
                        d="M0 0H1440V42C1440 42 1200 86 720 86C240 86 0 42 0 42V0Z"
                    />
                    <path
                        fill="none"
                        stroke="rgb(var(--accent) / 0.55)"
                        strokeWidth="1.5"
                        d="M0 42C0 42 240 86 720 86C1200 86 1440 42 1440 42"
                    />
                </svg>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-24 sm:h-32">
                <svg
                    viewBox="0 0 1440 120"
                    preserveAspectRatio="none"
                    className="h-full w-full"
                >
                    <path
                        fill="rgb(var(--primary))"
                        d="M0 120H1440V74C1440 74 1200 34 720 34C240 34 0 74 0 74V120Z"
                    />
                    <path
                        fill="none"
                        stroke="rgb(var(--accent) / 0.5)"
                        strokeWidth="1.5"
                        d="M0 74C0 74 240 34 720 34C1200 34 1440 74 1440 74"
                    />
                </svg>
            </div>
            <div className="absolute bottom-0 left-1/2 h-40 w-[70%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(184,151,90,0.16),transparent_72%)]" />
        </div>
    );
}

function SlideCard({
    item,
    locale,
    width,
    height,
    loading = 'eager',
    hidden = false,
}) {
    const { t } = useTranslation();
    const title = t(item.titleKey);
    const category = t(`news.categories.${item.category}`);

    return (
        <li
            data-room-slide
            aria-hidden={hidden || undefined}
            className="shrink-0 [transform-style:preserve-3d]"
            style={{ width, height }}
        >
            <Link
                href={localizedHref(locale, `/news/${item.id}`)}
                aria-label={hidden ? undefined : `${category} · ${title}`}
                tabIndex={hidden ? -1 : undefined}
                draggable={false}
                className="group relative flex h-full w-full cursor-[inherit] flex-col justify-end overflow-hidden rounded-[14px] bg-[#E7DCCB] shadow-[0_24px_50px_-28px_rgba(70,52,28,0.45)] transition-transform duration-150 ease-out [transform-style:preserve-3d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <img
                    src={item.image}
                    alt=""
                    width={1000}
                    height={640}
                    loading={loading}
                    decoding="async"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover transition duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1A140C]/88 via-[#1A140C]/28 to-transparent" />
                <div className="relative p-4 sm:p-5">
                    <p className="text-sm font-medium text-gold-200">
                        <time dateTime={item.date}>
                            {formatDate(item.date, locale)}
                        </time>
                        <span className="mx-1.5" aria-hidden="true">
                            ·
                        </span>
                        <span>{category}</span>
                    </p>
                    <h3 className="mt-2 line-clamp-2 font-display text-lg font-medium leading-snug text-white sm:text-xl">
                        {title}
                    </h3>
                </div>
            </Link>
        </li>
    );
}

function SlideGroup({ locale, width, height, hidden = false }) {
    return (
        <ul
            aria-hidden={hidden || undefined}
            className="flex shrink-0 items-center gap-3 pr-3 [transform-style:preserve-3d] sm:gap-4 sm:pr-4"
        >
            {NEWS_SAMPLES.map((item) => (
                <SlideCard
                    key={`${hidden ? 'clone' : 'original'}-${item.id}`}
                    item={item}
                    locale={locale}
                    width={width}
                    height={height}
                    loading={hidden ? 'lazy' : 'eager'}
                    hidden={hidden}
                />
            ))}
        </ul>
    );
}

function ImageMarquee({ locale, width, height }) {
    const { t } = useTranslation();
    const reduced = usePrefersReducedMotion();
    const viewportRef = useRef(null);
    const trackRef = useRef(null);
    const paintCurve = useCallback(() => {
        if (!reduced) {
            curveSlides(viewportRef.current, trackRef.current);
        }
    }, [reduced]);
    const {
        dragging,
        handleClickCapture,
        handlePointerDown,
        handlePointerMove,
        handlePointerUp,
    } = useMarqueePhysics(viewportRef, trackRef, reduced, paintCurve);

    useLayoutEffect(() => {
        paintCurve();
    }, [height, paintCurve, width]);

    const edges = (
        <>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#F6F1E8] to-transparent sm:w-24"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#F6F1E8] to-transparent sm:w-24"
            />
        </>
    );

    if (reduced) {
        return (
            <div
                data-testid="news-marquee"
                data-reduced="true"
                className="relative overflow-hidden py-5 sm:py-7"
            >
                <div
                    role="region"
                    aria-label={t('news.room.stripLabel')}
                    tabIndex={0}
                    className="overflow-x-auto px-4 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-gold-300 sm:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    <SlideGroup
                        locale={locale}
                        width={width}
                        height={height}
                    />
                </div>
                {edges}
            </div>
        );
    }

    return (
        <div
            data-testid="news-marquee"
            data-dragging={dragging ? 'true' : 'false'}
            className="relative overflow-hidden py-4 sm:py-6"
        >
            <div
                ref={viewportRef}
                role="region"
                aria-label={t('news.room.stripLabel')}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onLostPointerCapture={handlePointerUp}
                onClickCapture={handleClickCapture}
                onDragStart={(event) => event.preventDefault()}
                style={{
                    touchAction: 'pan-y',
                    perspective: '1400px',
                    perspectiveOrigin: '50% 46%',
                }}
                className={cx(
                    'relative overflow-hidden py-4',
                    dragging ? 'cursor-grabbing' : 'cursor-grab',
                )}
            >
                <div
                    ref={trackRef}
                    data-testid="news-marquee-track"
                    className="flex w-max select-none will-change-transform [transform-style:preserve-3d]"
                >
                    <SlideGroup
                        locale={locale}
                        width={width}
                        height={height}
                    />
                    <SlideGroup
                        locale={locale}
                        width={width}
                        height={height}
                        hidden
                    />
                </div>
                {edges}
            </div>
        </div>
    );
}

function useRoomSlideSize(roomRef) {
    const [size, setSize] = useState({ width: 560, height: 320 });

    useLayoutEffect(() => {
        const measure = () => {
            const room = roomRef.current;
            const card = document.querySelector('[data-news-card]');

            if (!room || !(card instanceof HTMLElement)) {
                return;
            }

            const ratio = card.offsetWidth / Math.max(card.offsetHeight, 1);
            const roomHeight = room.clientHeight;
            let height = Math.round(
                Math.min(roomHeight * 0.48, roomHeight - 200),
            );
            let width = Math.round(height * Math.max(ratio, 1.35));
            const maxWidth = Math.round(window.innerWidth * 0.34);

            if (width > maxWidth) {
                width = maxWidth;
                height = Math.round(width / Math.max(ratio, 1.35));
            }

            if (width <= height) {
                width = height + 48;
            }

            if (width < 1 || height < 1) {
                return;
            }

            setSize((current) =>
                current.width === width && current.height === height
                    ? current
                    : { width, height },
            );
        };

        measure();

        const card = document.querySelector('[data-news-card]');
        const observer =
            typeof ResizeObserver === 'undefined'
                ? null
                : new ResizeObserver(measure);

        if (observer && roomRef.current) {
            observer.observe(roomRef.current);
        }

        if (observer && card) {
            observer.observe(card);
        }

        window.addEventListener('resize', measure);

        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [roomRef]);

    return size;
}

export default function NewsRoom({ locale = 'my' }) {
    const { t } = useTranslation();
    const titleId = useId();
    const roomRef = useRef(null);
    const cardSize = useRoomSlideSize(roomRef);

    return (
        <section
            ref={roomRef}
            data-testid="news-room"
            aria-labelledby={titleId}
            className="relative isolate flex h-[calc(100svh-var(--site-chrome,0px))] min-h-[460px] flex-col justify-center overflow-hidden bg-[#F6F1E8] text-navy-950"
        >
            <RoomBackdrop />

            <h1 id={titleId} className="sr-only">
                {t('news.title')}
            </h1>

            <div className="relative z-10">
                <ImageMarquee
                    locale={locale}
                    width={cardSize.width}
                    height={cardSize.height}
                />
                <p
                    className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-accent sm:text-xs"
                    style={{
                        transform: 'perspective(640px) rotateX(16deg)',
                        textShadow:
                            '0 1px 0 #f6e7c4, 0 2px 0 #8a6d3b, 0 8px 16px rgba(90, 64, 24, 0.38)',
                    }}
                >
                    {t('news.room.hint')}
                </p>
            </div>
        </section>
    );
}
