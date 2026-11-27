import { cx } from '@/lib/cx';
import { router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

/** Display order; Myanmar is default and first in the cycle. */
const LOCALE_ORDER = ['my', 'en', 'zh'];

const META = {
    my: {
        labelKey: 'common.language.my',
    },
    en: {
        labelKey: 'common.language.en',
    },
    zh: {
        labelKey: 'common.language.zh',
    },
};

function starPoints(outer, inner) {
    const points = [];

    for (let index = 0; index < 10; index += 1) {
        const radius = index % 2 === 0 ? outer : inner;
        const angle = -Math.PI / 2 + (index * Math.PI) / 5;
        points.push(
            `${(Math.cos(angle) * radius).toFixed(2)},${(Math.sin(angle) * radius).toFixed(2)}`,
        );
    }

    return points.join(' ');
}

function Flag({ locale }) {
    if (locale === 'en') {
        return (
            <svg viewBox="0 0 60 30" className="h-full w-full" aria-hidden="true">
                <rect width="60" height="30" fill="#012169" />
                <path d="M0 0 L60 30 M60 0 L0 30" stroke="#fff" strokeWidth="6" />
                <path d="M0 0 L60 30 M60 0 L0 30" stroke="#C8102E" strokeWidth="3" />
                <path d="M30 0 V30 M0 15 H60" stroke="#fff" strokeWidth="10" />
                <path d="M30 0 V30 M0 15 H60" stroke="#C8102E" strokeWidth="6" />
            </svg>
        );
    }

    if (locale === 'zh') {
        return (
            <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
                <rect width="30" height="20" fill="#DE2910" />
                <polygon points={starPoints(4.2, 1.6)} fill="#FFDE00" transform="translate(6.2 6.4)" />
                <polygon points={starPoints(1.45, 0.55)} fill="#FFDE00" transform="translate(12.2 2.6) rotate(24)" />
                <polygon points={starPoints(1.45, 0.55)} fill="#FFDE00" transform="translate(14.4 5.2) rotate(-12)" />
                <polygon points={starPoints(1.45, 0.55)} fill="#FFDE00" transform="translate(14.4 8.4) rotate(12)" />
                <polygon points={starPoints(1.45, 0.55)} fill="#FFDE00" transform="translate(12.2 11) rotate(-24)" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 30 20" className="h-full w-full" aria-hidden="true">
            <rect width="30" height="6.67" fill="#FECB00" />
            <rect y="6.67" width="30" height="6.66" fill="#34B233" />
            <rect y="13.33" width="30" height="6.67" fill="#EA2839" />
            <polygon points={starPoints(5.1, 2)} fill="#fff" transform="translate(15 10)" />
        </svg>
    );
}

function currentBarePath() {
    const url = new URL(window.location.href);
    const bare = url.pathname.replace(/^\/(en|my|zh)(?=\/|$)/, '') || '/';
    const path = bare.startsWith('/') ? bare : `/${bare}`;

    return `${path}${url.search}`;
}

function nextLocale(current, locales) {
    const order = LOCALE_ORDER.filter((code) => locales.includes(code));
    const list = order.length > 0 ? order : locales;
    const index = list.indexOf(current);
    const from = index >= 0 ? index : 0;

    return list[(from + 1) % list.length];
}

export default function LanguageSwitcher({ tone = 'default', mode = 'public' }) {
    const { t } = useTranslation();
    const { locale, locales = LOCALE_ORDER } = usePage().props;
    const [pending, setPending] = useState(false);

    const current = META[locale] ?? META.my;
    const upcoming = nextLocale(locale, locales);
    const upcomingMeta = META[upcoming] ?? META.en;
    const onNavy = tone === 'inverse';

    const cycle = () => {
        if (pending || !upcoming || upcoming === locale) {
            return;
        }

        setPending(true);

        if (mode === 'admin') {
            router.post(
                '/mongla/admin/locale',
                { locale: upcoming },
                {
                    preserveScroll: true,
                    onFinish: () => setPending(false),
                },
            );

            return;
        }

        const to = currentBarePath();
        router.visit(`/locale/${upcoming}?to=${encodeURIComponent(to)}`, {
            preserveScroll: true,
            onFinish: () => setPending(false),
        });
    };

    return (
        <button
            type="button"
            className={cx(
                'inline-flex h-9 items-center justify-center rounded-md px-1',
                'transition-colors duration-200',
                'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                onNavy ? 'hover:bg-white/10' : 'hover:bg-text/5',
                pending && 'pointer-events-none opacity-70',
            )}
            aria-label={`${t('common.language.label')}: ${t(current.labelKey)}. ${t('common.language.next', { lang: t(upcomingMeta.labelKey) })}`}
            title={`${t(current.labelKey)} → ${t(upcomingMeta.labelKey)}`}
            disabled={pending}
            onClick={cycle}
        >
            <span className="inline-flex h-5 w-7 overflow-hidden rounded-[2px]">
                <Flag locale={locale} />
            </span>
        </button>
    );
}
