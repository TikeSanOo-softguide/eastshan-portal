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
                    'public-panel group relative flex h-full flex-col overflow-hidden',
                    'transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(10,20,51,0.45)]',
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
                        <span className="text-xs font-medium text-accent">
                            {t(`institutions.types.${item.type}`)}
                        </span>
                        <h2 className="mt-2 font-display text-xl font-normal tracking-tight text-navy-950 transition group-hover:text-navy-800 sm:text-[1.35rem]">
                            {item.name}
                        </h2>
                    </div>
                </div>

                <div className="flex flex-1 flex-col px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
                    {item.address ? (
                        <p className="line-clamp-2 text-sm leading-6 text-muted">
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

            <Container className="py-6 sm:py-8">
                    <Breadcrumb
                        items={[
                            {
                                label: t('nav.home'),
                                href: localizedHref(locale, '/'),
                            },
                            { label: t('nav.institutions') },
                        ]}
                    />

                    <div className="space-y-4">
                        <form
                            className="flex flex-col gap-3 sm:flex-row sm:items-center"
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
                                    className="min-h-11 w-full rounded-control border-0 bg-white pe-3 ps-10 text-sm text-navy-950 shadow-[0_8px_24px_-16px_rgba(10,20,51,0.35)] placeholder:text-navy-500/55 focus:ring-2 focus:ring-accent"
                                />
                            </label>
                            <button
                                type="submit"
                                className="inline-flex min-h-11 items-center justify-center rounded-control bg-navy-900 px-5 text-sm font-medium text-white transition hover:bg-navy-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                {t('institutions.apply')}
                            </button>
                        </form>

                        <div
                            className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                                            'relative inline-flex shrink-0 items-center px-3 py-1.5 text-sm tracking-normal transition-colors',
                                            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                            active
                                                ? 'font-semibold text-accent'
                                                : 'font-medium text-primary/65 hover:text-accent',
                                        )}
                                        aria-pressed={active}
                                    >
                                        {chip.label}
                                        {active ? (
                                            <span
                                                aria-hidden="true"
                                                className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-accent"
                                            />
                                        ) : null}
                                    </button>
                                );
                            })}
                            {hasFilters ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setQ('');
                                        setType('');
                                        applyFilters({ q: '', type: '' });
                                    }}
                                    className="ms-2 shrink-0 text-sm font-medium text-primary/65 underline-offset-4 hover:text-accent hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                >
                                    {t('institutions.clearFilters')}
                                </button>
                            ) : null}
                        </div>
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
        </PublicLayout>
    );
}
