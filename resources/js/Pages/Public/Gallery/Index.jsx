import Breadcrumb from '@/Components/public/Breadcrumb';
import GalleryHall from '@/Components/public/gallery/GalleryHall';
import GalleryPhotoCard from '@/Components/public/gallery/GalleryPhotoCard';
import GalleryToggle from '@/Components/public/gallery/GalleryToggle';
import { GALLERY_SAMPLES } from '@/lib/gallerySamples';
import { localizedHref } from '@/lib/navigation';
import {
    fadeUp,
    motionTransition,
    staggerChildren,
    usePrefersReducedMotion,
} from '@/lib/usePrefersReducedMotion';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function GalleryIndex() {
    const { t } = useTranslation();
    const page = usePage();
    const locale = page.props.locale ?? 'my';
    const collection = page.props.collection ?? 'all';
    const reduced = usePrefersReducedMotion();
    const [view, setView] = useState('gallery');
    const [fallback, setFallback] = useState(false);

    const items = useMemo(() => {
        if (collection === 'all') {
            return GALLERY_SAMPLES;
        }

        return GALLERY_SAMPLES.filter((item) => item.collection === collection);
    }, [collection]);

    const heading =
        collection === 'events'
            ? t('nav.galleryEvents')
            : collection === 'visits'
              ? t('nav.galleryVisits')
              : t('gallery.hall.headingAll');

    const hallItems = useMemo(
        () =>
            items.map((item) => ({
                ...item,
                title: t(item.titleKey),
                credit: t(item.creditKey),
                href: localizedHref(
                    locale,
                    `/gallery/${item.collection}/${item.id}`,
                ),
            })),
        [items, locale, t],
    );

    const breadcrumbItems = useMemo(
        () => [
            {
                label: t('nav.home'),
                href: localizedHref(locale, '/'),
            },
            { label: t('nav.gallery') },
        ],
        [locale, t],
    );

    const openItem = useCallback((item) => {
        if (item?.href) {
            router.visit(item.href);
        }
    }, []);

    const showList = useCallback(() => {
        setView('list');
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, []);

    const showGallery = useCallback(() => {
        setView('gallery');
        window.scrollTo({ top: 0, behavior: 'auto' });
    }, []);

    const handleUnavailable = useCallback(() => {
        setFallback(true);
        setView('list');
    }, []);

    const handleReady = useCallback(() => {
        setFallback(false);
    }, []);

    return (
        <PublicLayout>
            <Head title={t('gallery.metaTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('gallery.metaDescription')}
                />
            </Head>

            {view === 'gallery' ? (
                <GalleryHall
                    items={hallItems}
                    heading={heading}
                    breadcrumbItems={breadcrumbItems}
                    onOpenItem={openItem}
                    onShowList={showList}
                    onUnavailable={handleUnavailable}
                    onReady={handleReady}
                />
            ) : (
                <div className="bg-bg">
                    <div className="mx-auto w-full max-w-[1560px] px-5 py-6 sm:px-6 sm:py-8">
                        <Breadcrumb items={breadcrumbItems} />

                        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-end">
                            <div>
                                <h1 className="font-display text-3xl font-medium tracking-tight text-text sm:text-4xl">
                                    {heading}
                                </h1>
                                <span
                                    className="mt-4 block h-px w-14 bg-accent"
                                    aria-hidden="true"
                                />
                            </div>

                            <GalleryToggle
                                view="list"
                                tone="light"
                                onChange={(next) => {
                                    if (next === 'gallery') {
                                        showGallery();
                                    }
                                }}
                            />
                        </div>

                        {fallback ? (
                            <p
                                role="status"
                                className="mb-5 rounded-control border border-border bg-surface px-4 py-3 text-sm text-muted"
                            >
                                {t('gallery.hall.fallback')}
                            </p>
                        ) : null}

                        <motion.ul
                            key={collection}
                            className="grid list-none grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:gap-6"
                            initial={reduced ? false : 'hidden'}
                            animate="show"
                            variants={staggerChildren}
                        >
                            {items.map((item, index) => (
                                <motion.li
                                    key={item.id}
                                    variants={fadeUp}
                                    transition={motionTransition(reduced, 0.45)}
                                    className="min-w-0"
                                >
                                    <GalleryPhotoCard
                                        item={item}
                                        title={t(item.titleKey)}
                                        locale={locale}
                                        index={index}
                                    />
                                </motion.li>
                            ))}
                        </motion.ul>
                    </div>
                </div>
            )}
        </PublicLayout>
    );
}
