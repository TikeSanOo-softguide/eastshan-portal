import Breadcrumb from '@/Components/public/Breadcrumb';
import Container from '@/Components/ui/Container';
import { LIVE_VIDEOS, youtubeEmbed, youtubePoster } from '@/lib/liveBroadcast';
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

function Player({ title, videoId, date, locale }) {
    const [playing, setPlaying] = useState(false);

    return (
        <article className="public-panel group min-w-0 overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(10,20,51,0.45)]">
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
                        className="relative block h-full w-full text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                        <img
                            src={youtubePoster(videoId)}
                            alt=""
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                        />
                        <span className="absolute start-3 top-3 inline-flex size-9 items-center justify-center rounded-full bg-white/95 shadow-sm">
                            <img
                                src="/images/logo.png"
                                alt=""
                                className="h-6 w-auto"
                            />
                        </span>
                        <span className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-white/95 text-navy-950 shadow-md transition duration-300 group-hover:scale-105">
                            <Play className="ms-0.5 size-6 fill-current" aria-hidden="true" />
                        </span>
                    </button>
                )}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-gradient-to-t from-navy-950/90 via-navy-950/40 to-transparent px-4 pb-3.5 pt-12 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    <p className="text-sm font-medium leading-5 text-white">
                        {title}
                    </p>
                </div>
            </div>
            <div className="flex items-center px-3 py-3">
                <time
                    dateTime={date}
                    className="text-sm font-medium tracking-tight text-navy-800"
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

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                    {LIVE_VIDEOS.map((video, index) => (
                        <Player
                            key={`${video.id}-${index}`}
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
