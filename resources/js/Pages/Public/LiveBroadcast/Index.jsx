import Breadcrumb from '@/Components/public/Breadcrumb';
import Container from '@/Components/ui/Container';
import { LIVE_NOW, LIVE_VIDEOS, youtubeEmbed, youtubePoster } from '@/lib/liveBroadcast';
import { localizedHref } from '@/lib/navigation';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, usePage } from '@inertiajs/react';
import { Play } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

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
            <span className={`${corner} start-3 top-3 border-s-2 border-t-2 sm:start-4 sm:top-4`} />
            <span className={`${corner} end-3 top-3 border-e-2 border-t-2 sm:end-4 sm:top-4`} />
            <span className={`${corner} bottom-3 start-3 border-b-2 border-s-2 sm:bottom-4 sm:start-4`} />
            <span className={`${corner} bottom-3 end-3 border-b-2 border-e-2 sm:bottom-4 sm:end-4`} />
            <span className="pointer-events-none absolute inset-3 border border-gold-500/35 sm:inset-4" />
        </>
    );
}

function LiveStage({ t }) {
    if (!LIVE_NOW) {
        return (
            <section
                aria-label={t('liveBroadcast.comingSoon')}
                className="public-panel h-full overflow-hidden lg:!rounded-e-none"
            >
                <div className="relative flex h-full min-h-[20rem] w-full flex-col items-center justify-center overflow-hidden bg-navy-950 px-6 py-8 text-center lg:min-h-0">
                    <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(196,165,108,0.28),transparent_58%)]" />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-800/30 via-transparent to-navy-950" />
                    <FrameMarks />
                    <div className="relative flex max-w-md flex-col items-center gap-4">
                        <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-navy-950/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-gold-200">
                            <span className="relative flex size-2" aria-hidden="true">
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
                        <span className="h-px w-16 bg-gold-400" aria-hidden="true" />
                        <p className="text-sm leading-6 text-white/80">
                            {t('liveBroadcast.comingSoonBody')}
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section aria-label={t('liveBroadcast.liveTitle')} className="public-panel h-full overflow-hidden lg:!rounded-e-none">
            <div className="relative h-full min-h-[20rem] w-full bg-navy-950 lg:min-h-0">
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
                    <span className="size-2 rounded-full bg-danger" aria-hidden="true" />
                    {t('liveBroadcast.onAir')}
                </span>
            </div>
        </section>
    );
}

function Player({ title, videoId, date, locale }) {
    const [playing, setPlaying] = useState(false);

    return (
        <article className="public-panel group flex h-full min-w-0 flex-col overflow-hidden">
            <div className="relative aspect-video overflow-hidden bg-navy-950">
                {playing ? (
                    <iframe
                        src={youtubeEmbed(videoId)}
                        title={title}
                        className="h-full w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        allowFullScreen
                        referrerPolicy="strict-origin-when-cross-origin"
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => setPlaying(true)}
                        aria-label={title}
                        className="relative block h-full w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <img
                            src={youtubePoster(videoId)}
                            alt=""
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                        <span className="absolute inset-0 bg-navy-950/0 transition duration-300 group-hover:bg-navy-950/15" />
                        <span className="absolute inset-0 m-auto flex size-12 items-center justify-center rounded-full border border-white/90 bg-white/95 text-navy-950 shadow-[0_8px_20px_-10px_rgba(10,20,51,0.85)] ring-4 ring-white/35 transition duration-300 group-hover:scale-105 group-hover:border-gold-300 group-hover:ring-gold-300/50 sm:size-14">
                            <Play
                                className="ms-0.5 size-5 fill-current sm:size-6"
                                aria-hidden="true"
                            />
                        </span>
                    </button>
                )}
            </div>
            <div className="flex items-center gap-2.5 border-t border-gold-200/80 px-3.5 py-3">
                <span
                    className="h-3.5 w-px shrink-0 bg-gold-400"
                    aria-hidden="true"
                />
                <time
                    dateTime={date}
                    className="text-sm font-medium tracking-tight text-navy-950"
                >
                    {formatDate(date, locale)}
                </time>
            </div>
        </article>
    );
}

export default function LiveBroadcastIndex() {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';
    const sideVideos = LIVE_VIDEOS.slice(0, 4);
    const frameVideos = LIVE_VIDEOS.slice(4, 8);
    const edgeClass =
        'lg:min-w-0 lg:w-[calc(100%+1.5rem+max(0px,(100vw-1440px)/2))]';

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
                <Breadcrumb
                    items={[
                        {
                            label: t('nav.home'),
                            href: localizedHref(locale, '/'),
                        },
                        { label: t('nav.liveBroadcast') },
                    ]}
                />

                <div
                    className={`grid grid-cols-2 items-stretch gap-5 sm:gap-6 lg:grid-cols-4 ${edgeClass}`}
                >
                    <div className="order-2 col-span-2 grid grid-cols-2 gap-5 sm:gap-6 lg:order-none">
                        {sideVideos.map((video, index) => (
                            <Player
                                key={`${video.id}-side-${index}`}
                                title={t('liveBroadcast.videoTitle')}
                                videoId={video.id}
                                date={video.date}
                                locale={locale}
                            />
                        ))}
                    </div>
                    <div className="relative order-1 col-span-2 h-full min-h-[20rem] lg:order-none lg:min-h-0">
                        <div className="h-full lg:absolute lg:inset-0">
                            <LiveStage t={t} />
                        </div>
                    </div>
                </div>

                <div
                    className={`mt-5 grid grid-cols-2 gap-5 sm:mt-6 sm:gap-6 lg:grid-cols-4 lg:[&>article:last-child]:!rounded-e-none ${edgeClass}`}
                >
                    {frameVideos.map((video, index) => (
                        <Player
                            key={`${video.id}-frame-${index}`}
                            title={t('liveBroadcast.videoTitle')}
                            videoId={video.id}
                            date={video.date}
                            locale={locale}
                        />
                    ))}
                </div>
            </Container>
        </PublicLayout>
    );
}
