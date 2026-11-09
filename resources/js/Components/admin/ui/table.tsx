import { Link } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from './lib';

export function DataTable({
    label,
    loading = false,
    toolbar,
    footer,
    children,
}: {
    label: string;
    loading?: boolean;
    toolbar?: ReactNode;
    footer?: ReactNode;
    children: ReactNode;
}) {
    return (
        <section
            aria-label={label}
            aria-busy={loading || undefined}
            className="overflow-hidden rounded-card border border-border bg-surface shadow-card"
        >
            {toolbar}
            <div className="overflow-x-auto">{children}</div>
            {footer}
        </section>
    );
}

export function TableToolbar({ children }: { children: ReactNode }) {
    return (
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
            {children}
        </div>
    );
}

export function TableFilters({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="sr-only">{label}</legend>
            {children}
        </fieldset>
    );
}

export function Table({ children }: { children: ReactNode }) {
    return <table className="min-w-full divide-y divide-border">{children}</table>;
}

export function TableHeader({ children }: { children: ReactNode }) {
    return (
        <thead className="bg-surface-muted">
            <tr>{children}</tr>
        </thead>
    );
}

export function TableHeaderCell({
    className,
    ...props
}: ThHTMLAttributes<HTMLTableCellElement>) {
    return (
        <th
            className={cn(
                'whitespace-nowrap px-4 py-3 text-start text-caption font-semibold uppercase tracking-wide text-muted',
                className,
            )}
            {...props}
        />
    );
}

export function TableBody({ children }: { children: ReactNode }) {
    return <tbody className="divide-y divide-border">{children}</tbody>;
}

export function TableRow({ children }: { children: ReactNode }) {
    return <tr className="hover:bg-surface-muted/70">{children}</tr>;
}

export function TableCell({
    className,
    ...props
}: TdHTMLAttributes<HTMLTableCellElement>) {
    return (
        <td
            className={cn(
                'whitespace-nowrap px-4 py-3 text-table text-text',
                className,
            )}
            {...props}
        />
    );
}

export function StatusBadge({
    tone = 'neutral',
    children,
}: {
    tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info';
    children: ReactNode;
}) {
    const toneClass = {
        neutral: 'admin-badge-neutral',
        success: 'admin-badge-success',
        warning: 'bg-warning/15 text-warning',
        danger: 'bg-danger/10 text-danger',
        info: 'bg-info/10 text-info',
    }[tone];

    return <span className={cn('admin-badge', toneClass)}>{children}</span>;
}

export function RowActions({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <div role="group" aria-label={label} className="flex items-center gap-1">
            {children}
        </div>
    );
}

type PageControl = {
    label: string;
    disabled?: boolean;
    href?: string;
    onClick?: () => void;
};

function PageControlButton({
    control,
    direction,
}: {
    control: PageControl;
    direction: 'previous' | 'next';
}) {
    const content =
        direction === 'previous' ? (
            <ChevronLeft className="size-4" aria-hidden="true" />
        ) : (
            <ChevronRight className="size-4" aria-hidden="true" />
        );

    if (control.href && !control.disabled) {
        return (
            <Link href={control.href} className="admin-icon-button" aria-label={control.label}>
                {content}
            </Link>
        );
    }

    return (
        <button
            type="button"
            className="admin-icon-button"
            aria-label={control.label}
            disabled={control.disabled}
            onClick={control.onClick}
        >
            {content}
        </button>
    );
}

export function Pagination({
    status,
    previous,
    next,
}: {
    status: ReactNode;
    previous: PageControl;
    next: PageControl;
}) {
    return (
        <div className="flex items-center justify-between gap-4 border-t border-border px-4 py-3 text-caption text-muted">
            <span>{status}</span>
            <div className="flex gap-2">
                <PageControlButton control={previous} direction="previous" />
                <PageControlButton control={next} direction="next" />
            </div>
        </div>
    );
}
