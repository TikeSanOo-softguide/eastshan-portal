import { Link } from '@inertiajs/react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './lib';

export function Card({
    className,
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    return <div className={cn('admin-panel', className)} {...props} />;
}

export function StatCard({
    label,
    value,
    icon,
    href,
}: {
    label: string;
    value: ReactNode;
    icon?: ReactNode;
    href?: string;
}) {
    const body = (
        <div className="rounded-card border border-border bg-surface p-5 shadow-card transition duration-fast ease-standard hover:border-primary/30">
            <div className="flex items-center justify-between gap-4">
                <p className="text-label text-muted">{label}</p>
                {icon ? <span className="text-primary">{icon}</span> : null}
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-text">
                {value}
            </p>
        </div>
    );

    if (!href) {
        return body;
    }

    return (
        <Link
            href={href}
            className="block rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
            {body}
        </Link>
    );
}

export function ContentCard({
    title,
    description,
    action,
    children,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
    children?: ReactNode;
}) {
    return (
        <section className="admin-panel">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-heading-2 font-semibold text-text">{title}</h2>
                    {description ? (
                        <p className="mt-1 text-body text-muted">{description}</p>
                    ) : null}
                </div>
                {action}
            </div>
            {children ? <div className="mt-4">{children}</div> : null}
        </section>
    );
}

export function ChartCard({
    title,
    action,
    children,
}: {
    title: string;
    action?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section className="admin-panel">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-heading-2 font-semibold text-text">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

export function ProfileCard({
    name,
    detail,
    action,
}: {
    name: string;
    detail?: ReactNode;
    action?: ReactNode;
}) {
    return (
        <section className="admin-panel flex items-center justify-between gap-4">
            <div className="min-w-0">
                <h2 className="truncate text-heading-2 font-semibold text-text">
                    {name}
                </h2>
                {detail ? (
                    <div className="mt-1 truncate text-body text-muted">{detail}</div>
                ) : null}
            </div>
            {action}
        </section>
    );
}

export function InfoCard({
    title,
    children,
}: {
    title: string;
    children: ReactNode;
}) {
    return (
        <section className="admin-panel">
            <h2 className="text-label font-medium text-muted">{title}</h2>
            <div className="mt-2 text-body text-text">{children}</div>
        </section>
    );
}
