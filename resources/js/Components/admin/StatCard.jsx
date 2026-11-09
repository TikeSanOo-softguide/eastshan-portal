import { Link } from '@inertiajs/react';

export default function StatCard({ label, value, href, icon: Icon }) {
    const content = (
        <div className="rounded-card border border-border bg-surface p-5 shadow-card transition duration-fast ease-standard hover:border-primary/30">
            <div className="flex items-center justify-between gap-4">
                <p className="text-label text-muted">{label}</p>
                {Icon ? <Icon className="size-5 text-primary" /> : null}
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-text">{value}</p>
        </div>
    );
    return href ? <Link href={href}>{content}</Link> : content;
}
