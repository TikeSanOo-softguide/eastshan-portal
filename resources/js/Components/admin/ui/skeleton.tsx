import type { HTMLAttributes } from 'react';
import { cn } from './lib';

export function Skeleton({
    className,
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                'animate-pulse rounded-control bg-muted/15 motion-reduce:animate-none',
                className,
            )}
            {...props}
        />
    );
}

export function CardSkeleton() {
    return (
        <div className="admin-panel space-y-3" aria-hidden="true">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-8 w-16" />
        </div>
    );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
    return (
        <div className="space-y-3 p-4" aria-hidden="true">
            {Array.from({ length: rows }, (_, index) => (
                <Skeleton key={index} className="h-10 w-full" />
            ))}
        </div>
    );
}

export function PageLoading({ label }: { label: string }) {
    return (
        <div aria-busy="true" className="space-y-6">
            <span className="sr-only">{label}</span>
            <Skeleton className="h-8 w-48" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
                <CardSkeleton />
            </div>
            <TableSkeleton />
        </div>
    );
}
