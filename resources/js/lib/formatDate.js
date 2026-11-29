export function formatDate(iso, locale) {
    if (!iso) {
        return '';
    }

    try {
        const tag = locale === 'zh' ? 'zh-CN' : locale === 'my' ? 'my-MM' : locale;

        return new Intl.DateTimeFormat(tag, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        }).format(new Date(iso));
    } catch {
        return iso.slice(0, 10);
    }
}
