import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from './button';
import { cn } from './lib';

const tones = {
    info: { icon: Info, border: 'border-info/40', iconClass: 'text-info' },
    success: {
        icon: CheckCircle2,
        border: 'border-success/40',
        iconClass: 'text-success',
    },
    warning: {
        icon: AlertTriangle,
        border: 'border-warning/40',
        iconClass: 'text-warning',
    },
    danger: {
        icon: AlertCircle,
        border: 'border-danger/40',
        iconClass: 'text-danger',
    },
} as const;

export type FeedbackTone = keyof typeof tones;

export function Alert({
    tone,
    title,
    children,
}: {
    tone: FeedbackTone;
    title?: string;
    children: ReactNode;
}) {
    const item = tones[tone];
    const Icon = item.icon;

    return (
        <div
            role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
            className={cn(
                'flex items-start gap-3 rounded-control border bg-surface p-4 shadow-card',
                item.border,
            )}
        >
            <Icon className={cn('mt-0.5 size-5 shrink-0', item.iconClass)} aria-hidden="true" />
            <div className="min-w-0">
                {title ? (
                    <p className="text-label font-medium text-text">{title}</p>
                ) : null}
                <div className="text-body text-text">{children}</div>
            </div>
        </div>
    );
}

export function EmptyState({
    title,
    description,
    action,
}: {
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center px-6 py-12 text-center">
            <h2 className="text-heading-2 font-semibold text-text">{title}</h2>
            {description ? (
                <p className="mt-1 max-w-md text-body text-muted">{description}</p>
            ) : null}
            {action ? <div className="mt-4">{action}</div> : null}
        </div>
    );
}

export function NetworkError({
    title,
    message,
    retryLabel,
    onRetry,
}: {
    title: string;
    message: string;
    retryLabel?: string;
    onRetry?: () => void;
}) {
    return (
        <div role="alert" className="admin-panel flex flex-col items-start gap-3">
            <AlertCircle className="size-5 text-danger" aria-hidden="true" />
            <div>
                <h2 className="text-heading-2 font-semibold text-text">{title}</h2>
                <p className="mt-1 text-body text-muted">{message}</p>
            </div>
            {onRetry && retryLabel ? (
                <Button variant="secondary" onClick={onRetry}>
                    {retryLabel}
                </Button>
            ) : null}
        </div>
    );
}

export function LoadingState({ label }: { label: string }) {
    return (
        <div role="status" className="flex items-center gap-2 text-body text-muted">
            <span className="size-4 animate-spin rounded-full border-2 border-border border-t-primary motion-reduce:animate-none" />
            {label}
        </div>
    );
}
