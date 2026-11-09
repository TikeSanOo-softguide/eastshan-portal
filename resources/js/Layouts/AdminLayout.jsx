import AdminSidebar from '@/Components/admin/AdminSidebar';
import AdminTopbar from '@/Components/admin/AdminTopbar';
import FlashToasts from '@/Components/admin/FlashToasts';
import { adminSearchHref, visibleAdminNavigation } from '@/lib/adminNavigation';
import { adminHref } from '@/lib/navigation';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

const SIDEBAR_KEY = 'eastshan-admin-sidebar';

export default function AdminLayout({ children }) {
    const { t } = useTranslation();
    const { props, url } = usePage();
    const { auth = {}, flash = {}, locale = 'en' } = props;
    const permissions = auth.user?.permissions ?? [];
    const groups = useMemo(() => visibleAdminNavigation(permissions), [permissions]);
    const [collapsed, setCollapsed] = useState(() => localStorage.getItem(SIDEBAR_KEY) === 'collapsed');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [search, setSearch] = useState('');

    useEffect(() => setMobileOpen(false), [url]);
    useEffect(() => {
        const media = window.matchMedia('(min-width: 1024px)');
        const close = () => {
            if (media.matches) {
                setMobileOpen(false);
            }
        };
        media.addEventListener('change', close);

        return () => media.removeEventListener('change', close);
    }, []);

    const toggleCollapsed = () => {
        setCollapsed((current) => {
            localStorage.setItem(SIDEBAR_KEY, current ? 'expanded' : 'collapsed');

            return !current;
        });
    };

    const submitSearch = (event) => {
        event.preventDefault();
        router.get(adminSearchHref(permissions), { q: search });
    };

    const brand = (labeled) => (
        <div className="flex min-h-16 items-center gap-3 border-b border-white/10 px-4">
            <Link href={adminHref('/admin')} className="min-w-0 flex-1 truncate text-body font-semibold text-white">
                {labeled ? t('common.appName') : 'ES'}
            </Link>
            <button type="button" onClick={() => setMobileOpen(false)} className="inline-flex size-11 items-center justify-center rounded-control text-sidebar-muted hover:text-white lg:hidden" aria-label={t('nav.closeMenu')}>
                <X className="size-5" />
            </button>
        </div>
    );

    const collapseControl = (
        <button type="button" onClick={toggleCollapsed} className="hidden min-h-12 items-center justify-center border-t border-white/10 text-sidebar-muted transition duration-fast ease-standard hover:bg-white/10 hover:text-white lg:flex" aria-label={t('admin.sidebar.toggle')}>
            <ChevronLeft className={`size-5 transition duration-fast ease-standard rtl:-scale-x-100 ${collapsed ? 'rotate-180' : ''}`} />
        </button>
    );

    return (
        <div className="admin-shell min-h-screen bg-bg text-text">
            <aside className={`fixed inset-y-0 start-0 z-50 hidden transition-[width] duration-base ease-standard lg:block ${collapsed ? 'w-20' : 'w-64'}`}>
                <AdminSidebar groups={groups} url={url} labeled={!collapsed} header={brand(!collapsed)} footer={collapseControl} />
            </aside>
            {mobileOpen ? (
                <>
                    <button type="button" className="fixed inset-0 z-40 bg-sidebar/60 lg:hidden" onClick={() => setMobileOpen(false)} aria-label={t('nav.closeMenu')} />
                    <aside className="fixed inset-y-0 start-0 z-50 w-72 lg:hidden">
                        <AdminSidebar groups={groups} url={url} labeled onNavigate={() => setMobileOpen(false)} header={brand(true)} />
                    </aside>
                </>
            ) : null}
            <div className={`transition-[margin] duration-base ease-standard ${collapsed ? 'lg:ms-20' : 'lg:ms-64'}`}>
                <AdminTopbar url={url} auth={auth} locale={locale} search={search} onSearchChange={setSearch} onSearch={submitSearch} onOpenSidebar={() => setMobileOpen(true)} />
                <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                    {children}
                </main>
            </div>
            <FlashToasts flash={flash} />
        </div>
    );
}
