import Breadcrumb from '@/Components/public/Breadcrumb';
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

function NewsCard({ item, t }) {
    return (
        <article className="public-panel group flex h-full flex-col overflow-hidden transition duration-300 ease-out hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-22px_rgba(10,20,51,0.45)]">
            <div className="relative aspect-[16/10] overflow-hidden bg-navy-50">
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
                <p className="line-clamp-3 text-sm leading-6 text-muted">
                    {t(item.excerptKey)}
                </p>
            </div>
        </article>
    );
}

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
