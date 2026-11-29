import Breadcrumb from '@/Components/public/Breadcrumb';
import Container from '@/Components/ui/Container';
import { formatDate } from '@/lib/formatDate';
import { localizedHref } from '@/lib/navigation';
import { NEWS_SAMPLES } from '@/lib/newsSamples';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

export default function NewsShow({ id }) {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';
    const item = NEWS_SAMPLES.find((entry) => entry.id === Number(id));
    const title = item ? t(item.titleKey) : t('news.title');
    const excerpt = item ? t(item.excerptKey) : '';

    return (
        <PublicLayout>
            <Head title={title}>
                <meta
                    head-key="description"
                    name="description"
                    content={excerpt || t('news.metaDescription')}
                />
            </Head>

            <Container className="py-6 sm:py-8">
                <Breadcrumb
                    items={[
                        {
                            label: t('nav.home'),
                            href: localizedHref(locale, '/'),
                        },
                        {
                            label: t('nav.dailyNews'),
                            href: localizedHref(locale, '/news'),
                        },
                        { label: title },
                    ]}
                />

                <article className="mx-auto max-w-3xl">
                    <h1 className="font-display text-3xl font-medium tracking-tight text-navy-950 sm:text-4xl">
                        {title}
                    </h1>
                    {item ? (
                        <p className="mt-3 text-sm font-medium text-navy-800">
                            <time dateTime={item.date}>{formatDate(item.date, locale)}</time>
                            <span className="mx-1.5" aria-hidden="true">
                                ·
                            </span>
                            <span>{t(`news.categories.${item.category}`)}</span>
                        </p>
                    ) : null}
                    <span className="mt-4 block h-px w-14 bg-accent" aria-hidden="true" />
                    {item ? (
                        <img
                            src={item.image}
                            alt=""
                            width={1200}
                            height={600}
                            className="mt-6 aspect-[2/1] w-full object-cover"
                        />
                    ) : null}
                    {excerpt ? (
                        <p className="mt-6 text-base leading-7 text-text">{excerpt}</p>
                    ) : null}
                </article>
            </Container>
        </PublicLayout>
    );
}
