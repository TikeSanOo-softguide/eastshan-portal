/**
 * Public menu. Every `href` must exist as a key in config/public_pages.php.
 */
export const navigation = [
    {
        key: 'nav.newsLiterature',
        href: '/news',
        children: [
            { key: 'nav.dailyNews', href: '/news', quick: true },
            { key: 'nav.knowledge', href: '/articles/knowledge' },
            { key: 'nav.literary', href: '/articles/literary' },
            { key: 'nav.newsArticles', href: '/articles/news' },
        ],
    },
    {
        key: 'nav.liveBroadcast',
        href: '/live-broadcast',
    },
    {
        key: 'nav.institutions',
        href: '/institutions',
        quick: true,
        children: [
            { key: 'nav.institutionList', href: '/institutions', exact: true },
            { key: 'nav.leadership', href: '/leadership' },
        ],
    },
    {
        key: 'nav.gallery',
        href: '/gallery',
        children: [
            { key: 'nav.galleryAll', href: '/gallery', exact: true },
            { key: 'nav.galleryEvents', href: '/gallery/events' },
            { key: 'nav.galleryVisits', href: '/gallery/visits' },
        ],
    },
    {
        key: 'nav.about',
        href: '/about/history',
        children: [
            { key: 'nav.history', href: '/about/history', quick: true },
            { key: 'nav.socioEconomy', href: '/about/socio-economy' },
            { key: 'nav.religion', href: '/about/religion' },
            { key: 'nav.customs', href: '/about/customs' },
            { key: 'nav.heritage', href: '/heritage', quick: true },
        ],
    },
    {
        key: 'nav.infrastructure',
        href: '/infrastructure/education',
        children: [
            { key: 'nav.education', href: '/infrastructure/education' },
            { key: 'nav.health', href: '/infrastructure/health' },
            { key: 'nav.electricity', href: '/infrastructure/electricity' },
            {
                key: 'nav.roadsBridges',
                href: '/infrastructure/roads-bridges',
            },
        ],
    },
    {
        key: 'nav.contact',
        href: '/contact',
        quick: true,
    },
];

export const searchHref = '/search';

export const adminPrefix = '/mongla';

/** Public URLs stay locale-free; language is session/cookie based. */
export function localizedHref(locale, href) {
    return href.startsWith('/') ? href : `/${href}`;
}

export function adminHref(href) {
    return `${adminPrefix}${href}`;
}

export function currentPath(url) {
    const path = url.split('?')[0];

    return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
}

export function isCurrentHref(url, locale, href, { exact = false } = {}) {
    const path = currentPath(url);
    const target = localizedHref(locale, href);

    if (exact) {
        return path === target;
    }

    return path === target || path.startsWith(`${target}/`);
}

export function activeBranch(url, locale, items = navigation) {
    return (
        items.find(
            (item) => item.children && branchIsCurrent(url, locale, item),
        ) ?? null
    );
}

export function branchIsCurrent(url, locale, item) {
    if (item.href && isCurrentHref(url, locale, item.href)) {
        return true;
    }

    return (item.children ?? []).some((child) =>
        isCurrentHref(url, locale, child.href, { exact: Boolean(child.exact) }),
    );
}

export function quickLinks(items = navigation) {
    return items.flatMap((item) => {
        const own = item.quick && item.href ? [item] : [];

        return own.concat(quickLinks(item.children ?? []));
    });
}
