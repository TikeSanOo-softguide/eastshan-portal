import { adminHref } from '@/lib/navigation';
import { isAdminNavActive } from '@/lib/adminNavigation';
import { Link } from '@inertiajs/react';
import {
    BookOpen,
    Building2,
    ChevronDown,
    Construction,
    FileText,
    Gauge,
    Landmark,
    Newspaper,
    Users,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const icons = {
    dashboard: Gauge,
    institutions: Building2,
    leaders: Users,
    townships: Landmark,
    contentPages: FileText,
    news: Newspaper,
    articles: BookOpen,
    infrastructure: Construction,
    organization: Building2,
    publishing: Newspaper,
};

function itemClass(active) {
    return [
        'flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-body font-medium',
        'transition duration-fast ease-standard',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
        active
            ? 'relative bg-white/10 text-white before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-white'
            : 'text-sidebar-muted hover:bg-white/10 hover:text-white',
    ].join(' ');
}

function NavLeaf({ item, url, labeled, nested = false, onNavigate }) {
    const { t } = useTranslation();
    const href = adminHref(item.href);
    const active = isAdminNavActive(url, item.href);
    const Icon = icons[item.key];
    const label = t(`admin.nav.${item.key}`);

    return (
        <Link
            href={href}
            onClick={onNavigate}
            aria-current={active ? 'page' : undefined}
            title={labeled ? undefined : label}
            className={`${itemClass(active)} ${nested && labeled ? 'ps-11' : ''}`}
        >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {labeled ? <span className="truncate">{label}</span> : null}
        </Link>
    );
}

export default function AdminSidebar({
    groups,
    url,
    labeled,
    onNavigate,
    header,
    footer,
}) {
    const { t } = useTranslation();
    const [manual, setManual] = useState({});

    return (
        <div className="flex h-full flex-col bg-sidebar text-white">
            {header}
            <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label={t('admin.sidebar.navigation')}>
                {groups.map((group) => {
                    const nested = labeled && group.items.length > 1;
                    const containsActive = group.items.some((item) => isAdminNavActive(url, item.href));
                    const open = manual[group.id] ?? true;

                    if (!nested) {
                        return group.items.map((item) => (
                            <NavLeaf key={item.key} item={item} url={url} labeled={labeled} onNavigate={onNavigate} />
                        ));
                    }

                    const GroupIcon = icons[group.id] ?? FileText;

                    return (
                        <div key={group.id} className="space-y-1">
                            <button
                                type="button"
                                aria-expanded={open}
                                onClick={(event) => {
                                    event.stopPropagation();
                                    setManual((current) => ({
                                        ...current,
                                        [group.id]: !open,
                                    }));
                                }}
                                className={`${itemClass(false)} ${containsActive ? 'text-white' : ''}`}
                            >
                                <GroupIcon className="size-5 shrink-0" aria-hidden="true" />
                                <span className="flex-1 truncate text-start">{t(group.labelKey)}</span>
                                <ChevronDown className={`size-4 shrink-0 transition duration-fast ease-standard ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                            </button>
                            {open ? (
                                <div className="space-y-1">
                                    {group.items.map((item) => (
                                        <NavLeaf key={item.key} item={item} url={url} labeled nested onNavigate={onNavigate} />
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    );
                })}
            </nav>
            {footer}
        </div>
    );
}
