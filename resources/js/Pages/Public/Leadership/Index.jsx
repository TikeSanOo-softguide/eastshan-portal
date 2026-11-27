import Breadcrumb from '@/Components/public/Breadcrumb';
import OrgChart from '@/Components/public/OrgChart';
import Container from '@/Components/ui/Container';
import { localizedHref } from '@/lib/navigation';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

export default function LeadershipIndex({ groups = [] }) {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';

    return (
        <PublicLayout>
            <Head title={t('leadership.metaTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('leadership.metaDescription')}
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
                            label: t('nav.institutions'),
                            href: localizedHref(locale, '/institutions'),
                        },
                        { label: t('nav.leadership') },
                    ]}
                />
                {groups.length > 0 ? (
                    <div className="mt-2">
                        <OrgChart groups={groups} />
                    </div>
                ) : null}
            </Container>
        </PublicLayout>
    );
}
