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
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

function GalleryTile({ item, index, t, locale, reduced }) {
    return (
        <motion.li
            variants={fadeUp}
            transition={motionTransition(reduced, 0.45)}
            className="min-w-0"
        >
            <Link
                href={localizedHref(
                    locale,
                    `/gallery/${item.collection}/${item.id}`,
                )}
                aria-label={t(item.titleKey)}
                className={cx(
                    'group relative block aspect-[4/3] w-full overflow-hidden rounded-control bg-navy-950',
                    'shadow-[0_12px_30px_-18px_rgba(10,20,51,0.4)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-16px_rgba(10,20,51,0.45)]',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                )}
            >
                <img
                    src={item.src}
                    alt=""
                    width={1000}
                    height={750}
                    loading={index < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-navy-950/55 px-6 text-center opacity-0 transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <span className="font-display text-lg leading-snug tracking-tight text-white sm:text-2xl">
                        {t(item.titleKey)}
                    </span>
                </span>
            </Link>
        </motion.li>
    );
}

export default function GalleryIndex() {
    const { t } = useTranslation();
    const page = usePage();
    const locale = page.props.locale ?? 'my';
    const collection = page.props.collection ?? 'all';
    const reduced = usePrefersReducedMotion();

    const items = useMemo(() => {
        if (collection === 'all') {
            return GALLERY_SAMPLES;
        }

        return GALLERY_SAMPLES.filter((item) => item.collection === collection);
    }, [collection]);

    return (
        <PublicLayout>
            <Head title={t('gallery.metaTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('gallery.metaDescription')}
                />
            </Head>

            <div className="mx-auto w-full max-w-[1560px] px-5 py-6 sm:px-6 sm:py-8">
                <Breadcrumb
                    items={[
                        {
                            label: t('nav.home'),
                            href: localizedHref(locale, '/'),
                        },
                        { label: t('nav.gallery') },
                    ]}
                />

                <motion.ul
                    key={collection}
                    className="grid list-none grid-cols-2 gap-3 sm:gap-5"
                    initial={reduced ? false : 'hidden'}
                    animate="show"
                    variants={staggerChildren}
                >
                    {items.map((item, index) => (
                        <GalleryTile
                            key={item.id}
                            item={item}
                            index={index}
                            t={t}
                            locale={locale}
                            reduced={reduced}
                        />
                    ))}
                </motion.ul>
            </div>
        </PublicLayout>
    );
}
