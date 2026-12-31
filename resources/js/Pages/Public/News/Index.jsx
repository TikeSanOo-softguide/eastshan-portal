import Breadcrumb from '@/Components/public/Breadcrumb';
import NewsRoom from '@/Components/public/news/NewsRoom';
import OverlayNewsCard from '@/Components/public/OverlayNewsCard';
import Container from '@/Components/ui/Container';
import { localizedHref } from '@/lib/navigation';
import { NEWS_SAMPLES } from '@/lib/newsSamples';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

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

            <NewsRoom locale={locale} />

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
                                href={localizedHref(locale, `/news/${item.id}`)}
                                className="block h-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                            >
                                <OverlayNewsCard
                                    image={item.image}
                                    date={item.date}
                                    categoryLabel={t(
                                        `news.categories.${item.category}`,
                                    )}
                                    title={t(item.titleKey)}
                                    locale={locale}
                                />
                            </Link>
                        </li>
                    ))}
                </ul>
            </Container>
        </PublicLayout>
    );
}
