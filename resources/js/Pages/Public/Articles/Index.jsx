import Breadcrumb from '@/Components/public/Breadcrumb';
import OverlayNewsCard from '@/Components/public/OverlayNewsCard';
import Container from '@/Components/ui/Container';
import { localizedHref } from '@/lib/navigation';
import { NEWS_SAMPLES } from '@/lib/newsSamples';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

const CATEGORY_NAV_KEY = {
    knowledge: 'nav.knowledge',
    literary: 'nav.literary',
    news: 'nav.newsArticles',
};

export default function ArticlesIndex({ category = 'knowledge' }) {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';
    const sectionKey = CATEGORY_NAV_KEY[category] ?? 'nav.knowledge';

    return (
        <PublicLayout>
            <Head title={t(sectionKey)}>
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
                        { label: t(sectionKey) },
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
                                        `articles.categories.${category}`,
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
