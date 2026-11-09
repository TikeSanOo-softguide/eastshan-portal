import { Loader2 } from 'lucide-react';
import {
    forwardRef,
    type ButtonHTMLAttributes,
    type ReactNode,
} from 'react';
import { cn } from './lib';

const base =
    'inline-flex min-h-11 items-center justify-center gap-2 rounded-control px-4 text-body font-semibold transition duration-fast ease-standard focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
    primary: 'bg-primary text-on-primary hover:bg-primary-hover',
    secondary:
        'border border-border bg-surface text-text hover:bg-surface-muted',
    outline:
        'border border-border bg-transparent text-text hover:bg-surface-muted',
    ghost: 'bg-transparent text-text hover:bg-surface-muted',
    destructive: 'bg-danger text-white hover:bg-danger-hover',
    link: 'bg-transparent px-2 text-primary underline-offset-4 hover:underline',
} as const;

export type ButtonVariant = keyof typeof variants;

export function buttonClass(
    variant: ButtonVariant = 'primary',
    className?: string,
): string {
    return cn(base, variants[variant], className);
}

export function Spinner({ className }: { className?: string }) {
    return (
        <Loader2
            className={cn(
                'size-4 animate-spin motion-reduce:animate-none',
                className,
            )}
            aria-hidden="true"
        />
    );
}

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: ButtonVariant;
    loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    function Button(
        {
            variant = 'primary',
            loading = false,
            disabled,
            className,
            type = 'button',
            children,
            ...props
        },
        ref,
    ) {
        return (
            <button
                ref={ref}
                type={type}
                className={buttonClass(variant, className)}
                disabled={disabled || loading}
                aria-busy={loading || undefined}
                {...props}
            >
                {loading ? <Spinner /> : null}
                {children}
            </button>
        );
    },
);

const iconVariants = {
    primary: 'border-transparent bg-primary text-on-primary hover:bg-primary-hover',
    secondary: 'border-border bg-surface text-muted hover:bg-surface-muted hover:text-text',
    outline: 'border-border bg-transparent text-muted hover:bg-surface-muted hover:text-text',
    ghost: 'border-transparent bg-transparent text-muted hover:bg-surface-muted hover:text-text',
    destructive: 'border-transparent bg-danger text-white hover:bg-danger-hover',
} as const;

export type IconButtonProps = Omit<ButtonProps, 'variant' | 'children'> & {
    'aria-label': string;
    variant?: keyof typeof iconVariants;
    children?: ReactNode;
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
    function IconButton(
        {
            variant = 'secondary',
            loading = false,
            disabled,
            className,
            type = 'button',
            children,
            ...props
        },
        ref,
    ) {
        return (
            <button
                ref={ref}
                type={type}
                className={cn(
                    'inline-flex size-11 items-center justify-center rounded-control border transition duration-fast ease-standard focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60',
                    iconVariants[variant],
                    className,
                )}
                disabled={disabled || loading}
                aria-busy={loading || undefined}
                {...props}
            >
                {loading ? <Spinner /> : children}
            </button>
        );
    },
);
