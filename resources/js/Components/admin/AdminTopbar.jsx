import ThemeToggle from '@/Components/admin/ThemeToggle';
import LanguageSwitcher from '@/Components/public/LanguageSwitcher';
import { adminBreadcrumbModel } from '@/lib/adminNavigation';
import { localizedHref } from '@/lib/navigation';
import { Link, router } from '@inertiajs/react';
import { Bell, ChevronRight, ExternalLink, LogOut, Menu, Search, UserCircle } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

function crumbLabel(t, key) {
    if (key === 'create' || key === 'edit') {
        return t(`admin.crumb.${key}`);
    }

    return t(`admin.nav.${key}`);
}

function BreadcrumbTrail({ crumbs }) {
    const { t } = useTranslation();

    return (
        <nav aria-label={t('common.breadcrumb')} className="min-w-0">
            <ol className="flex min-w-0 flex-wrap items-center gap-1 text-caption text-muted">
                {crumbs.map((crumb, index) => {
                    const last = index === crumbs.length - 1;
                    const label = crumbLabel(t, crumb.key);

                    return (
                        <li key={`${crumb.key}-${index}`} className="inline-flex min-w-0 items-center gap-1">
                            {index > 0 ? <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" /> : null}
                            {last || !crumb.href ? (
                                <span className="text-text" aria-current={last ? 'page' : undefined}>{label}</span>
                            ) : (
                                <Link href={crumb.href} className="rounded-control hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">{label}</Link>
                            )}
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

function SearchForm({ search, onSearchChange, onSearch, className = '' }) {
    const { t } = useTranslation();

    return (
        <form onSubmit={onSearch} className={`relative min-w-0 ${className}`}>
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input value={search} onChange={(event) => onSearchChange(event.target.value)} className="admin-input ps-9" placeholder={t('admin.topbar.search')} aria-label={t('admin.topbar.search')} />
        </form>
    );
}

function MenuPanel({ labelledBy, children }) {
    return (
        <div
            role="menu"
            aria-labelledby={labelledBy}
            className="absolute end-0 z-40 mt-2 w-72 rounded-control border border-border bg-surface p-2 text-text shadow-popover"
        >
            {children}
        </div>
    );
}

export default function AdminTopbar({
    url,
    auth,
    locale,
    search,
    onSearchChange,
    onSearch,
    onOpenSidebar,
}) {
    const { t } = useTranslation();
    const crumbs = adminBreadcrumbModel(url);
    const [menu, setMenu] = useState(null);
    const rootRef = useRef(null);
    const noticeId = useId();
    const accountId = useId();
    const roles = auth.user?.roles ?? [];

    useEffect(() => {
        if (!menu) {
            return undefined;
        }

        const onPointerDown = (event) => {
            if (!rootRef.current?.contains(event.target)) {
                setMenu(null);
            }
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMenu(null);
            }
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [menu]);

    return (
        <header ref={rootRef} className="sticky top-0 z-30 border-b border-border bg-surface/95 px-4 py-3 backdrop-blur sm:px-6">
            <div className="flex items-center gap-2">
                <button type="button" onClick={onOpenSidebar} className="admin-icon-button lg:hidden" aria-label={t('nav.openMenu')}>
                    <Menu className="size-5" />
                </button>
                <div className="hidden min-w-0 flex-1 lg:block">
                    <BreadcrumbTrail crumbs={crumbs} />
                </div>
                <SearchForm search={search} onSearchChange={onSearchChange} onSearch={onSearch} className="hidden max-w-sm flex-1 md:block" />
                <div className="ms-auto flex items-center gap-2">
                    <LanguageSwitcher mode="admin" />
                    <ThemeToggle />
                    <div className="relative">
                        <button id={noticeId} type="button" className="admin-icon-button" aria-expanded={menu === 'notices'} aria-haspopup="menu" aria-label={t('admin.topbar.notifications')} onClick={() => setMenu((current) => current === 'notices' ? null : 'notices')}>
                            <Bell className="size-5" />
                        </button>
                        {menu === 'notices' ? (
                            <MenuPanel labelledBy={noticeId}>
                                <p className="px-3 py-2 text-label font-medium text-text">{t('admin.notifications.title')}</p>
                                <p className="px-3 pb-3 text-body text-muted">{t('admin.notifications.empty')}</p>
                            </MenuPanel>
                        ) : null}
                    </div>
                    <div className="relative">
                        <button id={accountId} type="button" className="admin-icon-button" aria-expanded={menu === 'account'} aria-haspopup="menu" aria-label={t('admin.topbar.userMenu')} onClick={() => setMenu((current) => current === 'account' ? null : 'account')}>
                            <UserCircle className="size-5" />
                        </button>
                        {menu === 'account' ? (
                            <MenuPanel labelledBy={accountId}>
                                <div className="border-b border-border px-3 py-2" role="presentation">
                                    <p className="truncate text-body font-medium text-text">{auth.user?.name}</p>
                                    <p className="truncate text-caption text-muted">{auth.user?.email}</p>
                                    {roles.length ? <p className="mt-1 truncate text-caption text-muted">{roles.join(', ')}</p> : null}
                                </div>
                                <Link role="menuitem" href={localizedHref(locale, '/profile')} className="mt-1 flex min-h-11 items-center gap-2 rounded-control px-3 text-body text-text hover:bg-surface-muted">
                                    <UserCircle className="size-4" aria-hidden="true" />
                                    {t('nav.profile')}
                                </Link>
                                <Link role="menuitem" href={localizedHref(locale, '/')} className="flex min-h-11 items-center gap-2 rounded-control px-3 text-body text-text hover:bg-surface-muted">
                                    <ExternalLink className="size-4" aria-hidden="true" />
                                    {t('nav.home')}
                                </Link>
                                <button role="menuitem" type="button" onClick={() => router.post(localizedHref(locale, '/logout'))} className="flex min-h-11 w-full items-center gap-2 rounded-control px-3 text-body text-danger hover:bg-danger/10">
                                    <LogOut className="size-4" aria-hidden="true" />
                                    {t('nav.logout')}
                                </button>
                            </MenuPanel>
                        ) : null}
                    </div>
                </div>
            </div>
            <div className="mt-3 lg:hidden">
                <BreadcrumbTrail crumbs={crumbs} />
            </div>
            <SearchForm search={search} onSearchChange={onSearchChange} onSearch={onSearch} className="mt-3 md:hidden" />
        </header>
    );
}
