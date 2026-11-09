import { adminHref } from '@/lib/navigation';

/**
 * Each leaf carries the Spatie permission that already gates its route.
 * Groups are shown only when the signed-in user has at least one child.
 */
export const adminNavigation = [
    {
        id: 'overview',
        items: [
            {
                key: 'dashboard',
                href: '/admin',
                permission: 'view dashboard',
            },
        ],
    },
    {
        id: 'organization',
        labelKey: 'admin.nav.organization',
        items: [
            {
                key: 'institutions',
                href: '/admin/institutions',
                permission: 'manage institutions',
            },
            {
                key: 'leaders',
                href: '/admin/leaders',
                permission: 'manage leaders',
            },
            {
                key: 'townships',
                href: '/admin/townships',
                permission: 'manage townships',
            },
        ],
    },
    {
        id: 'publishing',
        labelKey: 'admin.nav.publishing',
        items: [
            {
                key: 'contentPages',
                href: '/admin/content-pages',
                permission: 'manage content pages',
            },
            {
                key: 'news',
                href: '/admin/news',
                permission: 'manage news',
            },
            {
                key: 'articles',
                href: '/admin/articles',
                permission: 'manage articles',
            },
        ],
    },
    {
        id: 'operations',
        items: [
            {
                key: 'infrastructure',
                href: '/admin/infrastructure',
                permission: 'manage infrastructure',
            },
        ],
    },
];

const sectionKeys = {
    institutions: 'institutions',
    leaders: 'leaders',
    townships: 'townships',
    'content-pages': 'contentPages',
    infrastructure: 'infrastructure',
    news: 'news',
    articles: 'articles',
};

export function visibleAdminNavigation(permissions = []) {
    const granted = new Set(permissions);

    return adminNavigation
        .map((group) => ({
            ...group,
            items: group.items.filter((item) => granted.has(item.permission)),
        }))
        .filter((group) => group.items.length > 0);
}

export function isAdminNavActive(url, href) {
    const path = url.split('?')[0];
    const target = adminHref(href);

    if (href === '/admin') {
        return path === target;
    }

    return path === target || path.startsWith(`${target}/`);
}

export function adminSearchHref(permissions = []) {
    const target = permissions.includes('manage news')
        ? '/admin/news'
        : '/admin/institutions';

    return adminHref(target);
}

export function adminBreadcrumbModel(url) {
    const path = (url.split('?')[0] || '/').replace(/\/$/, '') || '/';
    const base = adminHref('/admin');
    const crumbs = [{ key: 'dashboard', href: base }];

    if (path !== base && !path.startsWith(`${base}/`)) {
        return crumbs;
    }

    const rest = path.slice(base.length).replace(/^\//, '');

    if (!rest) {
        return crumbs;
    }

    const [section, id, action] = rest.split('/');
    const key = sectionKeys[section];

    if (!key) {
        return crumbs;
    }

    crumbs.push({
        key,
        href: adminHref(`/admin/${section}`),
    });

    if (id === 'create') {
        crumbs.push({ key: 'create' });
    } else if (action === 'edit') {
        crumbs.push({ key: 'edit' });
    }

    return crumbs;
}
