import { cx } from '@/lib/cx';
import {
    branchIsCurrent,
    localizedHref,
    navigation,
} from '@/lib/navigation';
import { Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

function itemClass(active, inverse) {
    return cx(
        'inline-flex min-h-10 shrink-0 items-center whitespace-nowrap px-3.5 text-[15px] font-medium uppercase tracking-[0.1em] transition-colors duration-200',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        inverse
            ? 'text-white'
            : active
              ? 'text-accent group-hover/header:text-white'
              : 'text-primary/70 hover:text-accent group-hover/header:text-white group-hover/header:hover:text-white',
    );
}

export default function DesktopNav({ className = '', tone = 'default' }) {
    const { t } = useTranslation();
    const page = usePage();
    const locale = page.props.locale ?? 'my';
    const inverse = tone === 'inverse';

    return (
        <nav
            aria-label={t('nav.primaryLabel')}
            className={cx(
                'mx-auto hidden w-full max-w-content self-stretch overflow-x-auto [scrollbar-width:none] lg:flex lg:items-center [&::-webkit-scrollbar]:hidden',
                className,
            )}
        >
            <ul className="flex w-full flex-nowrap items-center justify-center gap-x-[clamp(0.75rem,calc((100%-69.5rem)/6),3.25rem)] px-2 pb-3 pt-0.5">
                {navigation.map((item) => {
                    const current = branchIsCurrent(page.url, locale, item);

                    return (
                        <li key={item.key}>
                            <Link
                                href={localizedHref(locale, item.href)}
                                className={itemClass(current, inverse)}
                                aria-current={current ? 'page' : undefined}
                            >
                                {t(item.key)}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
