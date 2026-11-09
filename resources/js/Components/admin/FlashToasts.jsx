import { Toast, ToastViewport } from '@/Components/admin/ui/toast';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function FlashToasts({ flash = {} }) {
    const { t, i18n } = useTranslation();
    const [messages, setMessages] = useState([]);

    useEffect(() => {
        const resolve = (value) => {
            if (!value || typeof value !== 'string') {
                return null;
            }

            return i18n.exists(value) ? t(value) : value;
        };

        const next = [
            flash.success && {
                id: `success-${Date.now()}`,
                type: 'success',
                text: resolve(flash.success),
            },
            flash.error && {
                id: `error-${Date.now()}`,
                type: 'error',
                text: resolve(flash.error),
            },
        ].filter((item) => item && item.text);

        setMessages(next);

        if (!next.length) {
            return undefined;
        }

        const timer = window.setTimeout(() => setMessages([]), 5000);

        return () => window.clearTimeout(timer);
    }, [flash.success, flash.error, i18n, t]);

    const dismissLabel = t('admin.flash.dismiss', { defaultValue: 'Dismiss' });

    return (
        <ToastViewport>
            {messages.map((message) => (
                <Toast
                    key={message.id}
                    tone={message.type === 'success' ? 'success' : 'danger'}
                    dismissLabel={dismissLabel}
                    onDismiss={() =>
                        setMessages((items) =>
                            items.filter((item) => item.id !== message.id),
                        )
                    }
                >
                    {message.text}
                </Toast>
            ))}
        </ToastViewport>
    );
}
