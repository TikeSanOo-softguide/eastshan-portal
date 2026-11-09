import { describe, expect, it } from 'vitest';
import { adminHref } from './navigation';
import {
    adminBreadcrumbModel,
    adminNavigation,
    adminSearchHref,
    isAdminNavActive,
    visibleAdminNavigation,
} from './adminNavigation';

const adminPermissions = adminNavigation.flatMap((group) => group.items.map((item) => item.permission));
const editorPermissions = ['view dashboard', 'manage news', 'manage articles'];

describe('admin navigation', () => {
    it('keeps every existing destination behind its permission', () => {
        const visible = visibleAdminNavigation(adminPermissions).flatMap((group) => group.items);

        expect(visible.map((item) => item.href)).toEqual([
            '/admin',
            '/admin/institutions',
            '/admin/leaders',
            '/admin/townships',
            '/admin/content-pages',
            '/admin/news',
            '/admin/articles',
            '/admin/infrastructure',
        ]);
        expect(new Set(visible.map((item) => item.permission)).size).toBe(visible.length);
    });

    it('shows an editor only the modules that permission grants', () => {
        const groups = visibleAdminNavigation(editorPermissions);

        expect(groups.map((group) => group.id)).toEqual(['overview', 'publishing']);
        expect(groups[1].items.map((item) => item.href)).toEqual([
            '/admin/news',
            '/admin/articles',
        ]);
    });

    it('hides a group when none of its permissions are granted', () => {
        expect(visibleAdminNavigation([])).toEqual([]);
        expect(visibleAdminNavigation(['manage townships']).map((group) => group.id)).toEqual(['organization']);
    });

    it('marks the dashboard only on its own path and sections on nested paths', () => {
        const dashboard = adminHref('/admin');
        const news = adminHref('/admin/news');

        expect(isAdminNavActive(dashboard, '/admin')).toBe(true);
        expect(isAdminNavActive(`${news}?q=port`, '/admin')).toBe(false);
        expect(isAdminNavActive(`${news}/4/edit`, '/admin/news')).toBe(true);
        expect(isAdminNavActive(`${adminHref('/admin/newsletter')}`, '/admin/news')).toBe(false);
    });

    it('builds breadcrumbs for every section, including create and edit', () => {
        for (const item of adminNavigation.flatMap((group) => group.items)) {
            const section = item.href.replace('/admin', '').replace(/^\//, '');
            const index = adminBreadcrumbModel(adminHref(item.href));

            expect(index[0]).toMatchObject({ key: 'dashboard', href: adminHref('/admin') });

            if (!section) {
                expect(index).toHaveLength(1);
                continue;
            }

            expect(index[1]).toMatchObject({
                key: item.key,
                href: adminHref(item.href),
            });
            expect(adminBreadcrumbModel(adminHref(`${item.href}/create`)).at(-1).key).toBe('create');
            expect(adminBreadcrumbModel(adminHref(`${item.href}/9/edit`)).at(-1).key).toBe('edit');
        }
    });

    it('keeps header search on news when that permission exists', () => {
        expect(adminSearchHref(['manage news', 'manage institutions'])).toBe(adminHref('/admin/news'));
        expect(adminSearchHref(['manage institutions'])).toBe(adminHref('/admin/institutions'));
    });
});
