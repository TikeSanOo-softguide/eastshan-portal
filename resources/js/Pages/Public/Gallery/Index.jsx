import Breadcrumb from '@/Components/public/Breadcrumb';
import Container from '@/Components/ui/Container';
import { cx } from '@/lib/cx';
import {
    GALLERY_COLLECTIONS,
    GALLERY_SAMPLES,
} from '@/lib/gallerySamples';
import { localizedHref } from '@/lib/navigation';
import {
    fadeUp,
    motionTransition,
    staggerChildren,
    usePrefersReducedMotion,
} from '@/lib/usePrefersReducedMotion';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

function GalleryTile({ item, index, t, onOpen, reduced, featured = false }) {
    return (
        <motion.li
            variants={fadeUp}
            transition={motionTransition(reduced, 0.45)}
            className={cx(
                'min-w-0',
                featured && 'sm:col-span-2 sm:row-span-2',
                item.ratio === 'portrait' && !featured && 'sm:row-span-2',
            )}
        >
            <button
                type="button"
                onClick={() => onOpen(index)}
                className={cx(
                    'group relative block h-full w-full overflow-hidden rounded-2xl bg-navy-900 text-left',
                    'ring-1 ring-black/10 shadow-[0_16px_40px_-22px_rgba(10,20,51,0.5)]',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    featured
                        ? 'aspect-[16/10] min-h-[16rem] sm:aspect-auto sm:min-h-[28rem]'
                        : item.ratio === 'portrait'
                          ? 'aspect-[3/4] min-h-[20rem]'
                          : 'aspect-[16/10] min-h-[13rem] sm:min-h-[15rem]',
                )}
            >
                <img
                    src={item.src}
                    alt={t(item.titleKey)}
                    width={featured ? 1600 : 900}
                    height={featured ? 1100 : 700}
                    loading={index < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/15 to-transparent opacity-90 transition duration-300 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="font-display text-lg leading-snug tracking-tight text-white sm:text-xl">
                        {t(item.titleKey)}
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-white/65">
                        {t(item.creditKey)}
                    </p>
                </div>
            </button>
        </motion.li>
    );
}

function Lightbox({ item, onClose, t }) {
    useEffect(() => {
        const onKey = (event) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);

        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [onClose]);

    if (!item) {
        return null;
    }

    return (
        <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-navy-950/88 p-4 backdrop-blur-sm sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            role="dialog"
            aria-modal="true"
            aria-label={t(item.titleKey)}
        >
            <button
                type="button"
                onClick={onClose}
                className="absolute end-4 top-4 inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                aria-label={t('gallery.close')}
            >
                <X className="size-5" aria-hidden="true" />
            </button>

            <motion.figure
                className="relative max-h-[88vh] w-full max-w-5xl overflow-hidden rounded-2xl bg-navy-900 shadow-2xl"
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                onClick={(event) => event.stopPropagation()}
            >
                <img
                    src={item.src}
                    alt={t(item.titleKey)}
                    className="max-h-[72vh] w-full object-contain"
                />
                <figcaption className="border-t border-white/10 bg-navy-950/90 px-5 py-4 text-white">
                    <p className="font-display text-xl tracking-tight">
                        {t(item.titleKey)}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-[0.14em] text-white/60">
                        {t(item.creditKey)}
                    </p>
                </figcaption>
            </motion.figure>
        </motion.div>
    );
}

export default function GalleryIndex() {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';
    const reduced = usePrefersReducedMotion();
    const [collection, setCollection] = useState('all');
    const [activeIndex, setActiveIndex] = useState(null);

    const items = useMemo(() => {
        if (collection === 'all') {
            return GALLERY_SAMPLES;
        }

        return GALLERY_SAMPLES.filter((item) => item.collection === collection);
    }, [collection]);

    const activeItem =
        activeIndex == null ? null : (items[activeIndex] ?? null);

    return (
        <PublicLayout>
            <Head title={t('gallery.metaTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('gallery.metaDescription')}
                />
            </Head>

            <div className="relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[22rem] bg-[radial-gradient(ellipse_at_top,_rgba(184,151,90,0.1),_transparent_55%),linear-gradient(180deg,_rgba(10,20,51,0.04),_transparent_70%)]"
                />

                <Container className="relative py-7 sm:py-10 lg:py-12">
                    <Breadcrumb
                        items={[
                            {
                                label: t('nav.home'),
                                href: localizedHref(locale, '/'),
                            },
                            { label: t('nav.gallery') },
                        ]}
                    />

                    <motion.div
                        className="mt-4 max-w-2xl"
                        initial={reduced ? false : 'hidden'}
                        animate="show"
                        variants={fadeUp}
                        transition={motionTransition(reduced, 0.5)}
                    >
                        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
                            {t('gallery.eyebrow')}
                        </p>
                        <h1 className="mt-3 font-display text-3xl font-normal tracking-tight text-navy-950 md:text-4xl">
                            {t('gallery.title')}
                        </h1>
                        <p className="mt-4 text-base leading-7 text-[#5c5c5c]">
                            {t('gallery.lead')}
                        </p>
                    </motion.div>

                    <div
                        className="mt-8 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        role="group"
                        aria-label={t('gallery.collectionsLabel')}
                    >
                        {GALLERY_COLLECTIONS.map((chip) => {
                            const active = collection === chip.value;

                            return (
                                <button
                                    key={chip.value}
                                    type="button"
                                    onClick={() => {
                                        setCollection(chip.value);
                                        setActiveIndex(null);
                                    }}
                                    className={cx(
                                        'inline-flex shrink-0 items-center rounded-full px-3.5 py-1.5 text-xs font-medium tracking-wide transition',
                                        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                        active
                                            ? 'bg-navy-900 text-white shadow-sm'
                                            : 'bg-white text-navy-800/75 ring-1 ring-navy-100 hover:text-navy-950',
                                    )}
                                    aria-pressed={active}
                                >
                                    {t(chip.labelKey)}
                                </button>
                            );
                        })}
                    </div>

                    <p className="mt-6 text-sm text-navy-700/75">
                        {t('gallery.resultsCount', { count: items.length })}
                    </p>

                    <motion.ul
                        key={collection}
                        className="mt-5 grid list-none grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 lg:auto-rows-[minmax(14rem,auto)]"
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
                                reduced={reduced}
                                featured={index === 0}
                                onOpen={setActiveIndex}
                            />
                        ))}
                    </motion.ul>
                </Container>
            </div>

            <AnimatePresence>
                {activeItem ? (
                    <Lightbox
                        item={activeItem}
                        onClose={() => setActiveIndex(null)}
                        t={t}
                    />
                ) : null}
            </AnimatePresence>
        </PublicLayout>
    );
}
