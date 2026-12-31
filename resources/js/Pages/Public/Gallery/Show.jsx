import Breadcrumb from '@/Components/public/Breadcrumb';
import GalleryPhotoCard from '@/Components/public/gallery/GalleryPhotoCard';
import { GALLERY_SAMPLES } from '@/lib/gallerySamples';
import { localizedHref } from '@/lib/navigation';
import {
    fadeUp,
    motionTransition,
    staggerChildren,
    usePrefersReducedMotion,
} from '@/lib/usePrefersReducedMotion';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function GalleryShow({ id, collection }) {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';
    const reduced = usePrefersReducedMotion();
    const item = GALLERY_SAMPLES.find((photo) => photo.id === id);
    const photos = GALLERY_SAMPLES.filter(
        (photo) => photo.collection === collection,
    );
    const title = item ? t(item.titleKey) : t('nav.gallery');
    const collectionKey =
        collection === 'events' ? 'nav.galleryEvents' : 'nav.galleryVisits';

    return (
        <PublicLayout>
            <Head title={title}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('gallery.metaDescription')}
                />
            </Head>

            <div className="mx-auto w-full max-w-content px-6 py-8 sm:py-10">
                <Breadcrumb
                    items={[
                        {
                            label: t('nav.home'),
                            href: localizedHref(locale, '/'),
                        },
                        {
                            label: t('nav.gallery'),
                            href: localizedHref(locale, '/gallery'),
                        },
                        {
                            label: t(collectionKey),
                            href: localizedHref(
                                locale,
                                `/gallery/${collection}`,
                            ),
                        },
                        { label: title },
                    ]}
                />

                {item ? (
                    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] lg:items-start lg:gap-12">
                        <figure className="overflow-hidden rounded-[16px] bg-gradient-to-b from-gold-300 via-gold-500 to-gold-700 p-[3px] shadow-[0_22px_50px_-30px_rgba(0,51,102,0.6)]">
                            <img
                                src={item.src}
                                alt={title}
                                width={item.width}
                                height={item.height}
                                className="mx-auto max-h-[72vh] w-full rounded-[13px] object-contain"
                            />
                        </figure>

                        <div className="min-w-0">
                            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">
                                {t(collectionKey)}
                            </p>
                            <h1 className="mt-3 font-display text-3xl font-medium leading-tight tracking-tight text-text sm:text-4xl lg:text-5xl">
                                {title}
                            </h1>
                            <span
                                className="mt-5 block h-px w-14 bg-accent"
                                aria-hidden="true"
                            />

                            <dl className="mt-6 space-y-4 text-sm">
                                <div>
                                    <dt className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                                        {t('gallery.detailCollection')}
                                    </dt>
                                    <dd className="mt-1 text-text">
                                        {t(collectionKey)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                                        {t('gallery.detailCredit')}
                                    </dt>
                                    <dd className="mt-1 text-text">
                                        {t(item.creditKey)}
                                    </dd>
                                </div>
                            </dl>

                            <Link
                                href={localizedHref(locale, '/gallery')}
                                className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-text transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                {t('gallery.backToGallery')}
                            </Link>
                        </div>
                    </div>
                ) : null}

                {photos.length > 1 ? (
                    <div className="mt-12 border-t border-border pt-8">
                        <h2 className="font-display text-2xl font-medium tracking-tight text-text">
                            {t('gallery.moreFromCollection')}
                        </h2>
                        <motion.ul
                            className="mt-6 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
                            initial={reduced ? false : 'hidden'}
                            animate="show"
                            variants={staggerChildren}
                        >
                            {photos.map((photo, index) => (
                                <motion.li
                                    key={photo.id}
                                    variants={fadeUp}
                                    transition={motionTransition(reduced, 0.4)}
                                    className="min-w-0"
                                >
                                    <GalleryPhotoCard
                                        item={photo}
                                        title={t(photo.titleKey)}
                                        locale={locale}
                                        index={index}
                                        current={photo.id === id}
                                    />
                                </motion.li>
                            ))}
                        </motion.ul>
                    </div>
                ) : null}
            </div>
        </PublicLayout>
    );
}
