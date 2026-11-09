import { Eye, EyeOff, Search } from 'lucide-react';
import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { cn } from './lib';
import { useField } from './form';

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
    { className, id, name, ...props },
    ref,
) {
    const field = useField();

    return (
        <input
            {...props}
            ref={ref}
            className={cn('admin-input mt-1', className)}
            id={id ?? field?.id}
            name={name ?? field?.name}
            aria-invalid={props['aria-invalid'] ?? (field?.error ? true : undefined)}
            aria-describedby={props['aria-describedby'] ?? field?.describedBy}
            aria-required={props['aria-required'] ?? (field?.required || undefined)}
        />
    );
});

export type PasswordInputProps = Omit<InputProps, 'type'> & {
    showLabel: string;
    hideLabel: string;
};

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
    function PasswordInput({ showLabel, hideLabel, className, ...props }, ref) {
        const [visible, setVisible] = useState(false);

        return (
            <div className="relative mt-1">
                <Input
                    ref={ref}
                    type={visible ? 'text' : 'password'}
                    className={cn('mt-0 pe-12', className)}
                    {...props}
                />
                <button
                    type="button"
                    className="absolute end-1 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-control text-muted hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                    aria-pressed={visible}
                    aria-label={visible ? hideLabel : showLabel}
                    onClick={() => setVisible((current) => !current)}
                >
                    {visible ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                        <Eye className="size-4" aria-hidden="true" />
                    )}
                </button>
            </div>
        );
    },
);

export const NumberInput = forwardRef<
    HTMLInputElement,
    Omit<InputProps, 'type'>
>(function NumberInput(props, ref) {
    return <Input ref={ref} type="number" inputMode="decimal" {...props} />;
});

export const SearchInput = forwardRef<
    HTMLInputElement,
    Omit<InputProps, 'type'>
>(function SearchInput({ className, ...props }, ref) {
    return (
        <div className="relative mt-1 min-w-0">
            <Search
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
            />
            <Input
                ref={ref}
                type="search"
                className={cn('mt-0 ps-9', className)}
                {...props}
            />
        </div>
    );
});

export const Textarea = forwardRef<
    HTMLTextAreaElement,
    InputHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
    const field = useField();

    return (
        <textarea
            ref={ref}
            {...props}
            className={cn('admin-input mt-1 min-h-32 resize-y', className)}
            id={props.id ?? field?.id}
            name={props.name ?? field?.name}
            aria-invalid={props['aria-invalid'] ?? (field?.error ? true : undefined)}
            aria-describedby={props['aria-describedby'] ?? field?.describedBy}
            aria-required={props['aria-required'] ?? (field?.required || undefined)}
        />
    );
});
