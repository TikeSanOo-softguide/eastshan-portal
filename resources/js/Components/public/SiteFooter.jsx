import { cx } from '@/lib/cx';
import { isCurrentHref, localizedHref, quickLinks } from '@/lib/navigation';
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion';
import { Link, usePage } from '@inertiajs/react';
import { ArrowUp, Mail, MapPin, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import Container from '@/Components/ui/Container';

const focusClass =
    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

const contactLinkClass =
    'flex min-h-11 items-center gap-3 py-2 transition-colors duration-200 hover:text-white';

function ColumnTitle({ id, children }) {
    return (
        <div>
            <h2
                id={id}
                className="font-display text-base font-semibold tracking-wide text-white"
            >
                {children}
            </h2>
            <span
                className="mt-3 block h-0.5 w-8 rounded-full bg-accent"
                aria-hidden="true"
            />
        </div>
    );
}

export default function SiteFooter() {
    const { t } = useTranslation();
    const page = usePage();
    const reduced = usePrefersReducedMotion();
    const locale = page.props.locale ?? 'my';
    const year = new Date().getFullYear();

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: reduced ? 'auto' : 'smooth',
        });
    };

    return (
        <footer
            data-testid="site-footer"
            className="relative overflow-hidden bg-primary text-white"
        >
            <div
                className="h-1 w-full bg-gradient-to-r from-gold-700 via-accent to-gold-700"
                aria-hidden="true"
            />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(circle at top right, rgb(var(--accent) / 0.14), transparent 48%)',
                }}
                aria-hidden="true"
            />

            <Container className="relative grid gap-x-10 gap-y-12 py-14 md:grid-cols-2 lg:grid-cols-12 lg:py-16">
                <div className="min-w-0 md:col-span-2 lg:col-span-5">
                    <div className="flex items-center gap-4">
                        <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-white/20">
                            <img
                                src="/images/logo.png"
                                alt=""
                                width={1227}
                                height={1282}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-contain"
                            />
                        </span>
                        <div className="min-w-0">
                            <p className="font-display text-xl font-semibold leading-snug text-white sm:text-2xl">
                                {t('common.appName')}
                            </p>
                            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.18em] text-gold-300">
                                {t('footer.tagline')}
                            </p>
                        </div>
                    </div>

                    <h2 className="sr-only">{t('footer.aboutTitle')}</h2>
                    <p className="mt-6 max-w-md text-sm leading-7 text-white/80">
                        {t('footer.aboutBody')}
                    </p>
                </div>

                <nav
                    aria-labelledby="footer-links-title"
                    className="min-w-0 lg:col-span-4"
                >
                    <ColumnTitle id="footer-links-title">
                        {t('footer.quickLinks')}
                    </ColumnTitle>
                    <ul className="mt-4 grid gap-x-6 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                        {quickLinks().map((item) => {
                            const current = isCurrentHref(
                                page.url,
                                locale,
                                item.href,
                            );

                            return (
                                <li key={item.key}>
                                    <Link
                                        href={localizedHref(locale, item.href)}
                                        className={cx(
                                            'group inline-flex min-h-11 items-center gap-2.5 py-2 text-sm leading-6 transition-colors duration-200',
                                            focusClass,
                                            current
                                                ? 'font-medium text-white'
                                                : 'text-white/80 hover:text-white',
                                        )}
                                        aria-current={
                                            current ? 'page' : undefined
                                        }
                                    >
                                        <span
                                            className={cx(
                                                'h-px shrink-0 transition-all duration-200',
                                                current
                                                    ? 'w-5 bg-accent'
                                                    : 'w-3 bg-white/40 group-hover:w-5 group-hover:bg-accent',
                                            )}
                                            aria-hidden="true"
                                        />
                                        {t(item.key)}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="min-w-0 lg:col-span-3">
                    <ColumnTitle id="footer-contact-title">
                        {t('footer.contactTitle')}
                    </ColumnTitle>
                    <address className="mt-4 text-sm not-italic text-white/80">
                        <div className="flex items-start gap-3 py-2">
                            <MapPin
                                className="mt-0.5 size-4 shrink-0 text-gold-300"
                                aria-hidden="true"
                            />
                            <p className="leading-6">{t('footer.address')}</p>
                        </div>
                        <a
                            href="tel:+9510000000"
                            className={cx(contactLinkClass, focusClass)}
                        >
                            <Phone
                                className="size-4 shrink-0 text-gold-300"
                                aria-hidden="true"
                            />
                            <span>{t('footer.phone')}</span>
                        </a>
                        <a
                            href="mailto:contact@example.com"
                            className={cx(contactLinkClass, focusClass)}
                        >
                            <Mail
                                className="size-4 shrink-0 text-gold-300"
                                aria-hidden="true"
                            />
                            <span className="break-all">
                                {t('footer.email')}
                            </span>
                        </a>
                    </address>
                </div>
            </Container>

            <div className="relative border-t border-white/15 bg-navy-950/30">
                <Container className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs leading-6 text-white/75 sm:text-sm">
                        {t('footer.copyright', { year })}
                    </p>
                    <button
                        type="button"
                        onClick={scrollToTop}
                        className={cx(
                            'group inline-flex min-h-11 w-fit items-center gap-2 rounded-md text-xs font-semibold uppercase tracking-[0.14em] text-white/80 transition-colors duration-200 hover:text-white',
                            focusClass,
                        )}
                    >
                        {t('footer.backToTop')}
                        <ArrowUp
                            className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5"
                            aria-hidden="true"
                        />
                    </button>
                </Container>
            </div>
        </footer>
    );
}
