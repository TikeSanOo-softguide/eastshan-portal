import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from './lib';
import type { FeedbackTone } from './feedback';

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

export function ToastViewport({ children }: { children: ReactNode }) {
    return (
        <div
            className="fixed end-4 top-20 z-[60] flex w-[min(24rem,calc(100%-2rem))] flex-col gap-2"
            aria-live="polite"
        >
            {children}
        </div>
    );
}

export function Toast({
    tone,
    children,
    onDismiss,
    dismissLabel,
}: {
    tone: FeedbackTone;
    children: ReactNode;
    onDismiss?: () => void;
    dismissLabel: string;
}) {
    const item = tones[tone];
    const Icon = item.icon;

    return (
        <div
            className={cn(
                'flex items-start gap-3 rounded-control border bg-surface p-4 shadow-popover',
                item.border,
            )}
        >
            <Icon className={cn('mt-0.5 size-5 shrink-0', item.iconClass)} aria-hidden="true" />
            <p className="min-w-0 flex-1 text-body text-text">{children}</p>
            {onDismiss ? (
                <button
                    type="button"
                    onClick={onDismiss}
                    className="text-muted hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    aria-label={dismissLabel}
                >
                    <X className="size-4" aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
}
