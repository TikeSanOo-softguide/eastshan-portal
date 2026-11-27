import Breadcrumb from '@/Components/public/Breadcrumb';
import Container from '@/Components/ui/Container';
import { localizedHref } from '@/lib/navigation';
import { NEWS_SAMPLES } from '@/lib/newsSamples';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

function NewsCard({ item, t }) {
    return (
        <article className="public-panel group flex h-full flex-col overflow-hidden transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(10,20,51,0.45)]">
            <div className="relative aspect-[2/1] overflow-hidden bg-navy-50">
                <img
                    src={item.image}
                    alt=""
                    width={800}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                />
            </div>

            <div className="flex flex-1 flex-col gap-2 px-4 py-3 sm:px-5 sm:py-4">
                <h3 className="font-display text-lg font-normal tracking-tight text-navy-950 transition group-hover:text-navy-900 sm:text-xl">
                    {t(item.titleKey)}
                </h3>
                <div className="relative">
                    <p className="line-clamp-3 text-sm leading-6 text-muted">
                        {t(item.excerptKey)}
                    </p>
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 flex h-6 items-center justify-end">
                        <span
                            aria-hidden="true"
                            className="h-full w-8 shrink-0 bg-gradient-to-r from-transparent to-white"
                        />
                        <span className="whitespace-nowrap bg-white text-sm leading-6">
                            <span className="text-muted">.. </span>
                            <span className="font-medium text-accent">
                                {t('news.readMore')}
                            </span>
                        </span>
                    </span>
                </div>
            </div>
        </article>
    );
}

export default function NewsIndex() {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';

    return (
        <PublicLayout>
            <Head title={t('news.metaTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('news.metaDescription')}
                />
            </Head>

            <Container className="py-6 sm:py-8">
                <Breadcrumb
                    items={[
                        {
                            label: t('nav.home'),
                            href: localizedHref(locale, '/'),
                        },
                        { label: t('nav.newsLiterature') },
                        { label: t('nav.dailyNews') },
                    ]}
                />

                <ul className="grid list-none grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-7">
                    {NEWS_SAMPLES.map((item) => (
                        <li key={item.id} className="min-w-0">
                            <Link
                                href={localizedHref(locale, '/news')}
                                className="block h-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                <NewsCard item={item} t={t} />
                            </Link>
                        </li>
                    ))}
                </ul>
            </Container>
        </PublicLayout>
    );
}
