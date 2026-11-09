import {
    forwardRef,
    useEffect,
    useId,
    useRef,
    useState,
    type ReactNode,
    type SelectHTMLAttributes,
} from 'react';
import { cn } from './lib';
import { useField } from './form';

export type SelectOption = {
    value: string;
    label: string;
    disabled?: boolean;
};

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
    children: ReactNode;
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    function Select({ className, children, ...props }, ref) {
        const field = useField();

        return (
            <select
                {...props}
                ref={ref}
                className={cn('admin-input mt-1', className)}
                id={props.id ?? field?.id}
                name={props.name ?? field?.name}
                aria-invalid={
                    props['aria-invalid'] ?? (field?.error ? true : undefined)
                }
                aria-describedby={
                    props['aria-describedby'] ?? field?.describedBy
                }
                aria-required={
                    props['aria-required'] ?? (field?.required || undefined)
                }
            >
                {children}
            </select>
        );
    },
);

type MultiSelectProps = {
    options: SelectOption[];
    value: string[];
    onChange: (value: string[]) => void;
    placeholder: string;
    disabled?: boolean;
    id?: string;
};

export function MultiSelect({
    options,
    value,
    onChange,
    placeholder,
    disabled = false,
    id,
}: MultiSelectProps) {
    const field = useField();
    const listId = useId();
    const rootRef = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    const selected = options.filter((option) => value.includes(option.value));
    const summary =
        selected.length > 0
            ? selected.map((option) => option.label).join(', ')
            : placeholder;

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const onPointerDown = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('pointerdown', onPointerDown);

        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [open]);

    const toggle = (optionValue: string) => {
        onChange(
            value.includes(optionValue)
                ? value.filter((item) => item !== optionValue)
                : [...value, optionValue],
        );
    };

    return (
        <div
            ref={rootRef}
            className="relative mt-1"
            onKeyDown={(event) => {
                if (event.key === 'Escape') {
                    setOpen(false);
                }
            }}
        >
            <button
                type="button"
                id={id ?? field?.id}
                className="admin-input flex items-center justify-between gap-2 text-start"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listId}
                aria-invalid={field?.error ? true : undefined}
                aria-describedby={field?.describedBy}
                disabled={disabled}
                onClick={() => setOpen((current) => !current)}
            >
                <span
                    className={cn(
                        'truncate',
                        selected.length === 0 && 'text-muted',
                    )}
                >
                    {summary}
                </span>
            </button>
            {open ? (
                <ul
                    id={listId}
                    role="listbox"
                    aria-multiselectable="true"
                    className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-control border border-border bg-surface p-1 shadow-popover"
                >
                    {options.map((option) => {
                        const checked = value.includes(option.value);

                        return (
                            <li
                                key={option.value}
                                role="option"
                                aria-selected={checked}
                            >
                                <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-control px-2 text-body text-text hover:bg-surface-muted">
                                    <input
                                        type="checkbox"
                                        className="rounded border-border text-primary focus:ring-focus"
                                        checked={checked}
                                        disabled={disabled || option.disabled}
                                        onChange={() => toggle(option.value)}
                                    />
                                    {option.label}
                                </label>
                            </li>
                        );
                    })}
                </ul>
            ) : null}
        </div>
    );
}
