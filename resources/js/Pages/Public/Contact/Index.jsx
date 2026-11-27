import Breadcrumb from '@/Components/public/Breadcrumb';
import Container from '@/Components/ui/Container';
import { localizedHref } from '@/lib/navigation';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, useForm, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

const fields = [
    ['name', 'text', 'contact.name'],
    ['email', 'email', 'contact.email'],
];

const inputClass =
    'mt-2 min-h-11 w-full rounded-control border border-navy-100 bg-white px-3 text-sm text-text focus:border-accent focus:ring-accent';

export default function ContactIndex() {
    const { t } = useTranslation();
    const locale = usePage().props.locale ?? 'my';
    const sent = usePage().props.flash?.success === 'contact.sent';
    const form = useForm({
        name: '',
        email: '',
        message: '',
    });
    const phone = t('footer.phone');
    const email = t('footer.email');
    const details = [
        {
            label: t('contact.addressLabel'),
            value: t('contact.address'),
        },
        {
            label: t('contact.phoneLabel'),
            value: phone,
            href: `tel:${phone.replace(/\s/g, '')}`,
        },
        {
            label: t('contact.email'),
            value: email,
            href: `mailto:${email}`,
        },
    ];

    const submit = (event) => {
        event.preventDefault();
        form.post(localizedHref(locale, '/contact'), {
            preserveScroll: true,
            onSuccess: () => form.reset(),
        });
    };

    return (
        <PublicLayout>
            <Head title={t('contact.metaTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={t('contact.metaDescription')}
                />
            </Head>
            <Container className="py-6 sm:py-8">
                <Breadcrumb
                    items={[
                        {
                            label: t('nav.home'),
                            href: localizedHref(locale, '/'),
                        },
                        { label: t('nav.contact') },
                    ]}
                />

                <ul className="grid gap-4 sm:grid-cols-3">
                    {details.map((item) => (
                        <li
                            key={item.label}
                            className="public-panel px-5 py-5"
                        >
                            <p className="text-xs font-medium text-accent">
                                {item.label}
                            </p>
                            {item.href ? (
                                <a
                                    href={item.href}
                                    className="mt-2 block text-sm font-medium leading-6 text-text"
                                >
                                    {item.value}
                                </a>
                            ) : (
                                <p className="mt-2 text-sm font-medium leading-6 text-text">
                                    {item.value}
                                </p>
                            )}
                        </li>
                    ))}
                </ul>

                <form
                    className="public-panel mt-6 p-5 sm:p-8"
                    onSubmit={submit}
                >
                    {sent ? (
                        <p
                            role="status"
                            className="mb-5 rounded-control bg-navy-50 px-4 py-3 text-sm text-text"
                        >
                            {t('contact.sent')}
                        </p>
                    ) : null}
                    <div className="grid gap-4 sm:grid-cols-2">
                        {fields.map(([name, type, label]) => (
                            <label key={name} className="block text-sm">
                                <span className="font-medium text-text">
                                    {t(label)}
                                </span>
                                <input
                                    type={type}
                                    name={name}
                                    value={form.data[name]}
                                    onChange={(event) =>
                                        form.setData(name, event.target.value)
                                    }
                                    className={inputClass}
                                    required
                                />
                                {form.errors[name] ? (
                                    <span className="mt-1 block text-sm text-red-700">
                                        {form.errors[name]}
                                    </span>
                                ) : null}
                            </label>
                        ))}
                    </div>
                    <label className="mt-4 block text-sm">
                        <span className="font-medium text-text">
                            {t('contact.message')}
                        </span>
                        <textarea
                            name="message"
                            rows={6}
                            value={form.data.message}
                            onChange={(event) =>
                                form.setData('message', event.target.value)
                            }
                            className={inputClass}
                            required
                        />
                        {form.errors.message ? (
                            <span className="mt-1 block text-sm text-red-700">
                                {form.errors.message}
                            </span>
                        ) : null}
                    </label>
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="mt-5 inline-flex min-h-11 items-center rounded-control bg-primary px-5 text-sm font-medium text-on-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60"
                    >
                        {t('contact.submit')}
                    </button>
                </form>
            </Container>
        </PublicLayout>
    );
}
