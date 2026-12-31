import LiveLightbox from '@/Components/public/live/LiveLightbox';
import LiveVideoTile from '@/Components/public/live/LiveVideoTile';
import ScrambleText from '@/Components/public/live/ScrambleText';
import Container from '@/Components/ui/Container';
import { cx } from '@/lib/cx';
import { LIVE_NOW, LIVE_VIDEOS, youtubeEmbed } from '@/lib/liveBroadcast';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

const ENTER_EASE = [0.16, 1, 0.3, 1];

function columnCount() {
    if (typeof window === 'undefined') {
        return 3;
    }

    if (window.innerWidth <= 640) {
        return 1;
    }

    if (window.innerWidth <= 1024) {
        return 2;
    }

    return 3;
}

function formatDate(iso, locale) {
    const tag = locale === 'zh' ? 'zh-Hans' : locale === 'my' ? 'my-MM' : 'en';

    return new Intl.DateTimeFormat(tag, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(new Date(`${iso}T00:00:00`));
}

function FrameMarks() {
    const corner =
        'pointer-events-none absolute size-7 border-gold-300 sm:size-8';

    return (
        <>
            <span
                className={`${corner} start-3 top-3 border-s-2 border-t-2 sm:start-4 sm:top-4`}
            />
            <span
                className={`${corner} end-3 top-3 border-e-2 border-t-2 sm:end-4 sm:top-4`}
            />
            <span
                className={`${corner} bottom-3 start-3 border-b-2 border-s-2 sm:bottom-4 sm:start-4`}
            />
            <span
                className={`${corner} bottom-3 end-3 border-b-2 border-e-2 sm:bottom-4 sm:end-4`}
            />
            <span className="pointer-events-none absolute inset-3 border border-gold-500/35 sm:inset-4" />
        </>
    );
}

function LiveStage({ t }) {
    if (!LIVE_NOW) {
        return (
            <section
                aria-label={t('liveBroadcast.comingSoon')}
                className="overflow-hidden rounded-[14px] bg-navy-950 shadow-[0_22px_50px_-30px_rgba(0,51,102,0.6)] ring-1 ring-gold-500/45"
            >
                <div className="relative flex aspect-video max-h-[70vh] min-h-[22rem] w-full flex-col items-center justify-center overflow-hidden px-6 py-10 text-center sm:min-h-[28rem]">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(196,165,108,0.28),transparent_58%)]" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-800/30 via-transparent to-navy-950" />
                    <FrameMarks />
                    <div className="relative flex max-w-md flex-col items-center gap-4">
                        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-navy-950/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-gold-200">
                            <span
                                className="relative flex size-2"
                                aria-hidden="true"
                            >
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-300 opacity-70 motion-reduce:animate-none" />
                                <span className="relative size-2 rounded-full bg-gold-300" />
                            </span>
                            {t('liveBroadcast.eyebrow')}
                        </span>
                        <img
                            src="/images/logo.png"
                            alt=""
                            className="h-14 w-auto drop-shadow-[0_8px_24px_rgba(0,0,0,0.45)] sm:h-16"
                        />
                        <h2 className="font-display text-3xl font-medium tracking-tight text-white">
                            {t('liveBroadcast.comingSoon')}
                        </h2>
                        <span
                            className="h-px w-16 bg-gold-400"
                            aria-hidden="true"
                        />
                        <p className="text-sm leading-6 text-white/80">
                            {t('liveBroadcast.comingSoonBody')}
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section
            aria-label={t('liveBroadcast.liveTitle')}
            className="overflow-hidden rounded-[14px] bg-navy-950 shadow-[0_22px_50px_-30px_rgba(0,51,102,0.6)] ring-1 ring-gold-500/45"
        >
            <div className="relative aspect-video max-h-[70vh] w-full bg-navy-950">
                <iframe
                    src={youtubeEmbed(LIVE_NOW)}
                    title={t('liveBroadcast.liveTitle')}
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                />
                <FrameMarks />
                <span className="absolute start-5 top-5 z-10 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-navy-950">
                    <span
                        className="size-2 rounded-full bg-danger"
                        aria-hidden="true"
                    />
                    {t('liveBroadcast.onAir')}
                </span>
            </div>
        </section>
    );
}

export default function LiveBroadcastIndex() {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';
    const reduced = usePrefersReducedMotion();
    const [activeId, setActiveId] = useState(null);
    const [previewId, setPreviewId] = useState(null);
    const [canHover, setCanHover] = useState(false);
    const [bubble, setBubble] = useState({
        visible: false,
        x: 0,
        y: 0,
    });

    const videos = useMemo(() => LIVE_VIDEOS, []);
    const activeVideo = videos.find((video) => video.id === activeId) ?? null;
    const columns = columnCount();

    const categoryLabel = useCallback(
        (video) => t(`liveBroadcast.categories.${video.category}`),
        [t],
    );

    useEffect(() => {
        const media = window.matchMedia(
            '(hover: hover) and (pointer: fine) and (min-width: 1025px)',
        );
        const update = () => setCanHover(media.matches);

        update();
        media.addEventListener('change', update);

        return () => media.removeEventListener('change', update);
    }, []);

    const openVideo = useCallback((video) => {
        setPreviewId(null);
        setBubble((current) => ({ ...current, visible: false }));
        setActiveId(video.id);
    }, []);

    const closeVideo = useCallback(() => {
        setActiveId(null);
    }, []);

    const moveBubble = useCallback((event) => {
        setBubble({
            visible: true,
            x: event.clientX,
            y: event.clientY,
        });
    }, []);

    return (
        <PublicLayout>
            <Head title={t('liveBroadcast.metaTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('liveBroadcast.metaDescription')}
                />
            </Head>

            <Container className="py-6 sm:py-8">
                <h1 className="sr-only">{t('liveBroadcast.title')}</h1>

                <motion.div
                    initial={reduced ? false : { opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                        duration: reduced ? 0 : 0.9,
                        delay: reduced ? 0 : 0.12,
                        ease: ENTER_EASE,
                    }}
                >
                    <LiveStage t={t} />
                </motion.div>

                <section className="mt-12" aria-labelledby="live-archive-title">
                    <motion.div
                        className="mb-8 text-center"
                        initial={reduced ? false : { opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: reduced ? 0 : 0.3,
                            delay: reduced ? 0 : 0.28,
                            ease: ENTER_EASE,
                        }}
                    >
                        <h2
                            id="live-archive-title"
                            className="font-display text-2xl font-medium tracking-tight text-text sm:text-3xl"
                        >
                            <ScrambleText
                                text={t('liveBroadcast.archiveTitle')}
                                delay={reduced ? 0 : 280}
                            />
                        </h2>
                        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted">
                            {t('liveBroadcast.archiveLead')}
                        </p>
                    </motion.div>

                    <ul className="grid list-none grid-cols-1 gap-x-2 gap-y-10 min-[641px]:grid-cols-2 min-[1025px]:grid-cols-3">
                        {videos.map((video, index) => {
                            const column = index % columns;
                            const row = Math.floor(index / columns);
                            const delay = reduced
                                ? 0
                                : 0.35 + column * 0.08 + row * 0.06;

                            return (
                                <motion.li
                                    key={video.id}
                                    initial={
                                        reduced ? false : { opacity: 0, y: 60 }
                                    }
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        opacity: {
                                            duration: reduced ? 0 : 0.9,
                                            delay,
                                            ease: 'easeOut',
                                        },
                                        y: {
                                            duration: reduced ? 0 : 1.2,
                                            delay,
                                            ease: ENTER_EASE,
                                        },
                                    }}
                                    className="min-w-0"
                                >
                                    <div
                                        onMouseMove={
                                            canHover ? moveBubble : undefined
                                        }
                                        onMouseLeave={() =>
                                            setBubble((current) => ({
                                                ...current,
                                                visible: false,
                                            }))
                                        }
                                    >
                                        <LiveVideoTile
                                            video={video}
                                            index={index}
                                            title={video.title}
                                            categoryLabel={categoryLabel(video)}
                                            dateLabel={formatDate(
                                                video.date,
                                                locale,
                                            )}
                                            previewing={
                                                !reduced &&
                                                !activeId &&
                                                previewId === video.id
                                            }
                                            onOpen={openVideo}
                                            onPreviewStart={() => {
                                                if (canHover && !reduced) {
                                                    setPreviewId(video.id);
                                                }
                                            }}
                                            onPreviewEnd={() => {
                                                if (canHover) {
                                                    setPreviewId(null);
                                                }
                                            }}
                                        />
                                    </div>
                                </motion.li>
                            );
                        })}
                    </ul>
                </section>
            </Container>

            <div
                aria-hidden="true"
                className={cx(
                    'pointer-events-none fixed z-40 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[rgba(237,237,235,0.94)] font-display text-base italic text-navy-950 shadow-lg transition duration-300',
                    bubble.visible && canHover && !activeId
                        ? 'scale-100 opacity-100'
                        : 'scale-75 opacity-0',
                )}
                style={{ left: bubble.x, top: bubble.y }}
            >
                {t('liveBroadcast.view')}
            </div>

            {activeVideo ? (
                <LiveLightbox
                    video={activeVideo}
                    title={activeVideo.title}
                    categoryLabel={categoryLabel(activeVideo)}
                    dateLabel={formatDate(activeVideo.date, locale)}
                    closeLabel={t('liveBroadcast.close')}
                    onClose={closeVideo}
                />
            ) : null}
        </PublicLayout>
    );
}
