import Breadcrumb from '@/Components/public/Breadcrumb';
import GalleryToggle from '@/Components/public/gallery/GalleryToggle';
import { cx } from '@/lib/cx';
import { createGalleryHall, GALLERY_HALL_BG } from '@/lib/galleryHall';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function GalleryHall({
    items,
    heading,
    breadcrumbItems,
    onShowList,
    onOpenItem,
    onUnavailable,
    onReady,
}) {
    const { t } = useTranslation();
    const reducedMotion = usePrefersReducedMotion();
    const containerRef = useRef(null);
    const canvasRef = useRef(null);
    const pillRef = useRef(null);
    const controlsRef = useRef(null);
    const callbacksRef = useRef({ onOpenItem, onUnavailable, onReady });
    const [ready, setReady] = useState(false);

    callbacksRef.current = { onOpenItem, onUnavailable, onReady };

    useEffect(() => {
        const container = containerRef.current;
        const canvasElement = canvasRef.current;

        if (!container || !canvasElement) {
            return undefined;
        }

        let controls;

        try {
            controls = createGalleryHall({
                canvas: canvasElement,
                container,
                items,
                pillElement: pillRef.current,
                reducedMotion,
                onOpen: (item) => callbacksRef.current.onOpenItem?.(item),
                onReady: () => {
                    setReady(true);
                    callbacksRef.current.onReady?.();
                },
                onUnavailable: () => callbacksRef.current.onUnavailable?.(),
            });
        } catch {
            callbacksRef.current.onUnavailable?.();
            return undefined;
        }

        controlsRef.current = controls;

        return () => {
            controlsRef.current = null;
            controls?.destroy();
        };
    }, [items, reducedMotion]);

    return (
        <section
            ref={containerRef}
            data-testid="gallery-hall"
            aria-label={t('gallery.hall.label')}
            className="relative h-[calc(100svh-var(--site-chrome,0px))] min-h-[460px] w-full touch-none select-none overflow-hidden text-[#F7F1E6]"
            style={{ backgroundColor: GALLERY_HALL_BG }}
        >
            <canvas
                ref={canvasRef}
                className="block h-full w-full"
                aria-hidden="true"
            />

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#102846]/55 to-transparent"
            />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-[#102846]/70 to-transparent"
            />

            <div
                aria-hidden="true"
                className={cx(
                    'pointer-events-none absolute inset-0 z-30 transition-opacity duration-[900ms] ease-out motion-reduce:transition-none',
                    ready ? 'opacity-0' : 'opacity-100',
                )}
                style={{ backgroundColor: GALLERY_HALL_BG }}
            />

            {!ready ? (
                <p
                    role="status"
                    className="absolute inset-0 z-40 flex items-center justify-center px-6 text-center font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-white/60"
                >
                    {t('gallery.hall.loading')}
                </p>
            ) : null}

            <div
                className={cx(
                    'pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4 transition-opacity duration-500 sm:flex-nowrap sm:gap-4 sm:p-7',
                    ready ? 'opacity-100' : 'opacity-0',
                )}
            >
                <div className="pointer-events-auto min-w-0">
                    <Breadcrumb tone="inverse" items={breadcrumbItems} />
                    <h1 className="sr-only">{heading}</h1>
                </div>
                <div className="pointer-events-auto shrink-0">
                    <GalleryToggle
                        view="gallery"
                        tone="dark"
                        onChange={(next) => {
                            if (next === 'list') {
                                onShowList?.();
                            }
                        }}
                    />
                </div>
            </div>

            <div
                className={cx(
                    'absolute bottom-4 left-4 z-20 flex gap-2.5 transition-opacity duration-500 sm:bottom-8 sm:left-auto sm:right-8',
                    ready ? 'opacity-100' : 'opacity-0',
                )}
            >
                <button
                    type="button"
                    onClick={() => controlsRef.current?.step(-1)}
                    aria-label={t('gallery.hall.previous')}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-gold-300/70 bg-[#102846]/45 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-[#F7F1E6] hover:text-[#102846] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 sm:size-[52px]"
                >
                    <ArrowLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={() => controlsRef.current?.step(1)}
                    aria-label={t('gallery.hall.next')}
                    className="inline-flex size-11 cursor-pointer items-center justify-center rounded-full border border-gold-300/70 bg-[#102846]/45 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-[#F7F1E6] hover:text-[#102846] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300 sm:size-[52px]"
                >
                    <ArrowRight className="size-5" aria-hidden="true" />
                </button>
            </div>

            <div
                ref={pillRef}
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-20 whitespace-nowrap rounded-full bg-[#F7F1E6] px-3.5 py-2 font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-[#1F1D24] opacity-0 shadow-lg transition-opacity duration-100"
                style={{ transform: 'translate(-50%, -50%)' }}
            >
                {t('gallery.hall.openPill')}
            </div>
        </section>
    );
}
