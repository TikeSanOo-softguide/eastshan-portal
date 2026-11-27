import Breadcrumb from '@/Components/public/Breadcrumb';
import { cx } from '@/lib/cx';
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

    return (
        <PublicLayout>
            <Head title={title}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('gallery.metaDescription')}
                />
            </Head>

            <div className="mx-auto w-full max-w-content px-6 pt-6">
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
                            label: t(
                                collection === 'events'
                                    ? 'nav.galleryEvents'
                                    : 'nav.galleryVisits',
                            ),
                            href: localizedHref(locale, `/gallery/${collection}`),
                        },
                        { label: title },
                    ]}
                />
            </div>

            <header className="bg-primary text-white">
                <div className="mx-auto max-w-4xl px-6 py-12 text-center sm:py-16">
                    <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/70">
                        {t('nav.gallery')}
                    </p>
                    <h1 className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                        {title}
                    </h1>
                </div>
            </header>

            <div className="mx-auto w-full max-w-content px-6 py-8 sm:py-10">
                <motion.ul
                    className="grid list-none grid-cols-2 gap-3 md:grid-cols-3 md:gap-4"
                    initial={reduced ? false : 'hidden'}
                    animate="show"
                    variants={staggerChildren}
                >
                    {photos.map((photo) => {
                        const current = photo.id === id;

                        return (
                            <motion.li
                                key={photo.id}
                                variants={fadeUp}
                                transition={motionTransition(reduced, 0.4)}
                                className="min-w-0"
                            >
                                <Link
                                    href={localizedHref(
                                        locale,
                                        `/gallery/${photo.collection}/${photo.id}`,
                                    )}
                                    aria-current={current ? 'page' : undefined}
                                    aria-label={t(photo.titleKey)}
                                    className={cx(
                                        'group block aspect-[4/3] overflow-hidden rounded-control bg-navy-950',
                                        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                        current &&
                                            'ring-2 ring-accent ring-offset-2',
                                    )}
                                >
                                    <img
                                        src={photo.src}
                                        alt=""
                                        width={640}
                                        height={480}
                                        className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                                    />
                                </Link>
                            </motion.li>
                        );
                    })}
                </motion.ul>
            </div>
        </PublicLayout>
    );
}
