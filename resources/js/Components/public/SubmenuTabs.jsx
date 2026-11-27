import { cx } from '@/lib/cx';
import {
    activeBranch,
    isCurrentHref,
    localizedHref,
} from '@/lib/navigation';
import { Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

export default function SubmenuTabs({ scrolled = false }) {
    const { t } = useTranslation();
    const page = usePage();
    const locale = page.props.locale ?? 'my';
    const section = activeBranch(page.url, locale);

    if (!section?.children?.length) {
        return null;
    }

    return (
        <nav
            data-testid="submenu-tabs"
            data-scrolled={scrolled ? 'true' : 'false'}
            aria-label={t(section.key)}
            className={cx(
                'transition-colors duration-300',
                scrolled
                    ? 'bg-primary text-white'
                    : 'bg-[color-mix(in_srgb,rgb(var(--primary))_4%,white)]',
            )}
        >
            <ul className="mx-auto flex w-full max-w-content items-center gap-3 overflow-x-auto px-4 py-3 sm:justify-center sm:gap-5 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {section.children.map((child) => {
                    const current = isCurrentHref(page.url, locale, child.href, {
                        exact: Boolean(child.exact),
                    });

                    return (
                        <li key={child.key} className="shrink-0">
                            <Link
                                href={localizedHref(locale, child.href)}
                                className={cx(
                                    'relative inline-flex items-center whitespace-nowrap px-3.5 py-1.5 text-[15px] font-medium uppercase tracking-[0.1em] transition-colors duration-300',
                                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
                                    current
                                        ? scrolled
                                            ? 'text-white'
                                            : 'text-accent'
                                        : scrolled
                                          ? 'text-white/65 hover:text-white'
                                          : 'text-primary/65 hover:text-accent',
                                )}
                                aria-current={current ? 'page' : undefined}
                            >
                                {t(child.key)}
                                {current ? (
                                    <span
                                        aria-hidden="true"
                                        className={cx(
                                            'absolute inset-x-3 bottom-0 h-0.5 rounded-full',
                                            scrolled ? 'bg-white' : 'bg-accent',
                                        )}
                                    />
                                ) : null}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
