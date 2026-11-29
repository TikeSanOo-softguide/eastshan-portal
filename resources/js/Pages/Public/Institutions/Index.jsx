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
import {
    ArrowUpRight,
    Briefcase,
    Building2,
    Landmark,
    MapPin,
    Network,
    Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

const TYPE_META = {
    special_region: Landmark,
    department: Network,
    office: Briefcase,
};

function typeIcon(value) {
    return TYPE_META[value] ?? Building2;
}

function InstitutionCard({ item, locale, t, index, reduced }) {
    const TypeIcon = typeIcon(item.type);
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
                    'group relative flex h-full flex-col overflow-hidden rounded-control bg-white',
                    'shadow-[0_10px_28px_-20px_rgba(10,20,51,0.35)] ring-1 ring-navy-100',
                    'transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-18px_rgba(10,20,51,0.28)]',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                    'motion-reduce:transition-none motion-reduce:hover:translate-y-0',
                )}
            >
                <div className="flex flex-1 flex-col px-5 pb-5 pt-5 sm:px-6">
                    <div className="flex items-start gap-4">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-navy-900 ring-1 ring-navy-100">
                            <TypeIcon className="size-6" aria-hidden="true" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold tracking-wide text-navy-500">
                                {t(`institutions.types.${item.type}`)}
                            </p>
                            <h2 className="mt-1 line-clamp-2 font-display text-xl font-normal tracking-tight text-navy-950 transition group-hover:text-navy-800 sm:text-[1.35rem]">
                                {item.name}
                            </h2>
                        </div>
                    </div>

                    <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-navy-700/80">
                        <MapPin
                            className="mt-1 size-4 shrink-0 text-navy-400"
                            aria-hidden="true"
                        />
                        <span className="line-clamp-2">
                            {item.address || t('institutions.noAddress')}
                        </span>
                    </p>

                    <div className="mt-5 flex items-center gap-3 border-t border-navy-100 pt-4">
                        <span className="inline-flex items-center gap-1.5 text-xs text-navy-700">
                            <Users
                                className="size-3.5 text-navy-500"
                                aria-hidden="true"
                            />
                            {t('institutions.leadersCount', { count: leaders })}
                        </span>
                        <span
                            className="h-3 w-px bg-navy-200"
                            aria-hidden="true"
                        />
                        <span className="inline-flex items-center gap-1.5 text-xs text-navy-700">
                            <Building2
                                className="size-3.5 text-navy-500"
                                aria-hidden="true"
                            />
                            {t('institutions.unitsCount', { count: units })}
                        </span>
                        <span className="ms-auto flex size-8 items-center justify-center rounded-full bg-white text-navy-900 ring-1 ring-navy-200 transition group-hover:bg-navy-950 group-hover:text-white group-hover:ring-navy-950">
                            <span className="sr-only">
                                {t('institutions.viewProfile')}
                            </span>
                            <ArrowUpRight
                                className="size-4"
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
    const [type, setType] = useState(filters.type ?? '');
    const [loading, setLoading] = useState(false);
    const items = institutions?.data ?? [];

    const hasFilters = Boolean(filters.type ?? '');

    useEffect(() => {
        setType(filters.type ?? '');
    }, [filters.type]);

    useEffect(() => {
        const offStart = router.on('start', () => setLoading(true));
        const offFinish = router.on('finish', () => setLoading(false));

        return () => {
            offStart();
            offFinish();
        };
    }, []);

    const applyFilters = (nextType = '') => {
        router.get(
            localizedHref(locale, '/institutions'),
            nextType ? { type: nextType } : {},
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

                    <div
                        className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                                        applyFilters(chip.value);
                                    }}
                                    className={cx(
                                        'inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-sm transition',
                                        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                        active
                                            ? 'border-navy-950 bg-navy-950 font-semibold text-white shadow-[0_10px_22px_-14px_rgba(10,20,51,0.85)]'
                                            : 'border-gold-200 bg-white font-medium text-navy-900 hover:border-gold-400 hover:bg-gold-50',
                                    )}
                                    aria-pressed={active}
                                >
                                    {chip.label}
                                </button>
                            );
                        })}
                        {hasFilters ? (
                            <button
                                type="button"
                                onClick={() => {
                                    setType('');
                                    applyFilters('');
                                }}
                                className="inline-flex shrink-0 items-center rounded-full border border-navy-200 bg-navy-50 px-3.5 py-1.5 text-sm font-medium text-navy-800 transition hover:border-navy-300 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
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
        </PublicLayout>
    );
}
