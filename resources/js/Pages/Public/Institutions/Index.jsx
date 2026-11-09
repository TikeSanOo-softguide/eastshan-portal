import Breadcrumb from '@/Components/public/Breadcrumb';
import EmptyState from '@/Components/public/EmptyState';
import ListSkeleton from '@/Components/public/ListSkeleton';
import Pagination from '@/Components/public/Pagination';
import Container from '@/Components/ui/Container';
import { cx } from '@/lib/cx';
import { localizedHref } from '@/lib/navigation';
import {
    fadeUp,
    motionTransition,
    staggerChildren,
    usePrefersReducedMotion,
} from '@/lib/usePrefersReducedMotion';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Building2, Search, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

function InstitutionCard({ item, locale, t, index, reduced }) {
    const leaders = item.leaders_count ?? 0;
    const units = item.children_count ?? 0;

    return (
        <motion.li
            variants={fadeUp}
            transition={motionTransition(reduced, 0.45)}
            custom={index}
            className="min-w-0"
        >
            <Link
                href={localizedHref(locale, `/institutions/${item.slug}`)}
                className={cx(
                    'group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white',
                    'ring-1 ring-navy-100/80 shadow-[0_12px_32px_-20px_rgba(10,20,51,0.35)]',
                    'transition duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_20px_40px_-22px_rgba(10,20,51,0.4)] hover:ring-navy-200',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    'motion-reduce:transition-none motion-reduce:hover:translate-y-0',
                )}
            >
                <div className="flex items-start gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
                    <div
                        className={cx(
                            'flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl',
                            'bg-navy-50 ring-1 ring-navy-100',
                        )}
                    >
                        {item.logo ? (
                            <img
                                src={item.logo}
                                alt=""
                                width={112}
                                height={112}
                                loading="lazy"
                                decoding="async"
                                className="size-full object-cover"
                            />
                        ) : (
                            <Building2
                                className="size-6 text-navy-700/70"
                                aria-hidden="true"
                            />
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <span className="inline-flex rounded-full bg-navy-50 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-navy-700 ring-1 ring-navy-100">
                            {t(`institutions.types.${item.type}`)}
                        </span>
                        <h2 className="mt-2 font-display text-xl font-normal tracking-tight text-navy-950 transition group-hover:text-navy-800 sm:text-[1.35rem]">
                            {item.name}
                        </h2>
                    </div>
                </div>

                <div className="flex flex-1 flex-col px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                    {item.address ? (
                        <p className="line-clamp-2 text-sm leading-6 text-[#6b6b6b]">
                            {item.address}
                        </p>
                    ) : (
                        <p className="text-sm leading-6 text-muted/80">
                            {t('institutions.noAddress')}
                        </p>
                    )}

                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-navy-50 pt-4">
                        <span className="inline-flex items-center gap-1.5 text-xs text-navy-700/80">
                            <Users className="size-3.5" aria-hidden="true" />
                            {t('institutions.leadersCount', { count: leaders })}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-xs text-navy-700/80">
                            <Building2 className="size-3.5" aria-hidden="true" />
                            {t('institutions.unitsCount', { count: units })}
                        </span>
                        <span className="ms-auto inline-flex items-center gap-1 text-xs font-medium text-navy-900 opacity-70 transition group-hover:opacity-100">
                            {t('institutions.viewProfile')}
                            <ArrowUpRight
                                className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                aria-hidden="true"
                            />
                        </span>
                    </div>
                </div>
            </Link>
        </motion.li>
    );
}

export default function InstitutionsIndex({
    institutions,
    filters = {},
    types = [],
}) {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';
    const reduced = usePrefersReducedMotion();
    const [q, setQ] = useState(filters.q ?? '');
    const [type, setType] = useState(filters.type ?? '');
    const [loading, setLoading] = useState(false);
    const items = institutions?.data ?? [];
    const total = institutions?.meta?.total ?? items.length;

    const hasFilters = Boolean((filters.q ?? '') || (filters.type ?? ''));

    useEffect(() => {
        setQ(filters.q ?? '');
        setType(filters.type ?? '');
    }, [filters.q, filters.type]);

    useEffect(() => {
        const offStart = router.on('start', () => setLoading(true));
        const offFinish = router.on('finish', () => setLoading(false));

        return () => {
            offStart();
            offFinish();
        };
    }, []);

    const applyFilters = (next = {}) => {
        router.get(
            localizedHref(locale, '/institutions'),
            {
                q: next.q ?? q,
                type: Object.prototype.hasOwnProperty.call(next, 'type')
                    ? next.type
                    : type,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const typeChips = useMemo(
        () => [
            { value: '', label: t('institutions.allTypes') },
            ...types.map((item) => ({
                value: item.value,
                label: t(item.label_key),
            })),
        ],
        [t, types],
    );

    return (
        <PublicLayout>
            <Head title={t('institutions.metaTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('institutions.metaDescription')}
                />
            </Head>

            <div className="relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[22rem] bg-[radial-gradient(ellipse_at_top,_rgba(184,151,90,0.1),_transparent_55%),linear-gradient(180deg,_rgba(10,20,51,0.035),_transparent_72%)]"
                />

                <Container className="relative py-7 sm:py-10 lg:py-12">
                    <Breadcrumb
                        items={[
                            {
                                label: t('nav.home'),
                                href: localizedHref(locale, '/'),
                            },
                            { label: t('nav.institutions') },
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
                            {t('institutions.eyebrow')}
                        </p>
                        <h1 className="mt-3 font-display text-3xl font-normal tracking-tight text-navy-950 md:text-4xl">
                            {t('institutions.title')}
                        </h1>
                        <p className="mt-4 text-base leading-7 text-[#5c5c5c]">
                            {t('institutions.lead')}
                        </p>
                    </motion.div>

                    <motion.div
                        className="mt-8 space-y-4"
                        initial={reduced ? false : 'hidden'}
                        animate="show"
                        variants={fadeUp}
                        transition={motionTransition(reduced, 0.55)}
                    >
                        <form
                            className="flex flex-col gap-3 rounded-2xl bg-white/90 p-3 shadow-[0_10px_30px_-18px_rgba(10,20,51,0.28)] ring-1 ring-navy-100/80 sm:flex-row sm:items-center sm:p-2 sm:pl-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                applyFilters();
                            }}
                        >
                            <label className="relative min-w-0 flex-1">
                                <span className="sr-only">
                                    {t('institutions.searchLabel')}
                                </span>
                                <Search
                                    className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-navy-500/70"
                                    aria-hidden="true"
                                />
                                <input
                                    type="search"
                                    value={q}
                                    onChange={(event) =>
                                        setQ(event.target.value)
                                    }
                                    placeholder={t('institutions.searchLabel')}
                                    className="min-h-11 w-full border-0 bg-transparent pe-3 ps-10 text-sm text-navy-950 placeholder:text-navy-500/55 focus:ring-0"
                                />
                            </label>
                            <button
                                type="submit"
                                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-navy-900 px-5 text-sm font-medium text-white transition hover:bg-navy-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                {t('institutions.apply')}
                            </button>
                        </form>

                        <div
                            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                            role="group"
                            aria-label={t('institutions.typeLabel')}
                        >
                            {typeChips.map((chip) => {
                                const active = type === chip.value;

                                return (
                                    <button
                                        key={chip.value || 'all'}
                                        type="button"
                                        onClick={() => {
                                            setType(chip.value);
                                            applyFilters({ type: chip.value });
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
                                        {chip.label}
                                    </button>
                                );
                            })}
                        </div>
                    </motion.div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-navy-700/75">
                            {t('institutions.resultsCount', { count: total })}
                        </p>
                        {hasFilters ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setQ('');
                                    setType('');
                                    applyFilters({ q: '', type: '' });
                                }}
                                className="text-sm font-medium text-navy-900 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                {t('institutions.clearFilters')}
                            </button>
                        ) : null}
                    </div>

                    <div className="mt-5" aria-busy={loading}>
                        {loading ? <ListSkeleton count={6} /> : null}

                        {!loading && items.length === 0 ? (
                            <EmptyState
                                title={t('institutions.emptyTitle')}
                                description={t('institutions.emptyBody')}
                            />
                        ) : null}

                        {!loading && items.length > 0 ? (
                            <motion.ul
                                className="grid list-none grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
                                initial={reduced ? false : 'hidden'}
                                animate="show"
                                variants={staggerChildren}
                            >
                                {items.map((item, index) => (
                                    <InstitutionCard
                                        key={item.id}
                                        item={item}
                                        locale={locale}
                                        t={t}
                                        index={index}
                                        reduced={reduced}
                                    />
                                ))}
                            </motion.ul>
                        ) : null}

                        <Pagination
                            meta={institutions?.meta}
                            links={institutions?.links}
                        />
                    </div>
                </Container>
            </div>
        </PublicLayout>
    );
}
