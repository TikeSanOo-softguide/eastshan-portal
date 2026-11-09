import {
    createContext,
    useContext,
    useId,
    type InputHTMLAttributes,
    type ReactNode,
} from 'react';
import { cn } from './lib';
import { useField } from './form';

type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
    label?: ReactNode;
};

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
    const field = useField();
    const generated = useId();
    const inputId = id ?? field?.id ?? generated;
    const input = (
        <input
            {...props}
            id={inputId}
            type="checkbox"
            className={cn(
                'rounded border-border text-primary focus:ring-focus',
                className,
            )}
            aria-invalid={props['aria-invalid'] ?? (field?.error ? true : undefined)}
            aria-describedby={props['aria-describedby'] ?? field?.describedBy}
        />
    );

    if (label == null) {
        return input;
    }

    return (
        <label
            htmlFor={inputId}
            className="mt-1 flex min-h-11 items-center gap-3 text-body text-text"
        >
            {input}
            <span>{label}</span>
        </label>
    );
}

type RadioContextValue = {
    name: string;
    value?: string;
    onChange: (value: string) => void;
};

const RadioContext = createContext<RadioContextValue | null>(null);

export function RadioGroup({
    name,
    value,
    onChange,
    label,
    children,
}: RadioContextValue & { label: string; children: ReactNode }) {
    return (
        <RadioContext.Provider value={{ name, value, onChange }}>
            <fieldset>
                <legend className="admin-label mb-2">{label}</legend>
                <div role="radiogroup" aria-label={label} className="grid gap-1">
                    {children}
                </div>
            </fieldset>
        </RadioContext.Provider>
    );
}

export function Radio({
    value,
    label,
    disabled = false,
}: {
    value: string;
    label: ReactNode;
    disabled?: boolean;
}) {
    const group = useContext(RadioContext);

    if (!group) {
        throw new Error('Radio must be rendered inside RadioGroup.');
    }

    return (
        <label className="flex min-h-11 items-center gap-3 text-body text-text">
            <input
                type="radio"
                name={group.name}
                value={value}
                checked={group.value === value}
                disabled={disabled}
                onChange={() => group.onChange(value)}
                className="border-border text-primary focus:ring-focus"
            />
            <span>{label}</span>
        </label>
    );
}

export function Switch({
    checked,
    onCheckedChange,
    label,
    description,
    disabled = false,
}: {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    label?: ReactNode;
    description?: ReactNode;
    disabled?: boolean;
}) {
    const field = useField();
    const generated = useId();

    return (
        <button
            id={field?.id ?? generated}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-invalid={field?.error ? true : undefined}
            aria-describedby={field?.describedBy}
            disabled={disabled}
            onClick={() => onCheckedChange(!checked)}
            className="mt-1 flex w-full min-h-11 items-center justify-between gap-4 rounded-control border border-border bg-surface-muted p-4 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60"
        >
            {label ? (
                <span>
                    <span className="block text-label font-medium text-text">
                        {label}
                    </span>
                    {description ? (
                        <span className="block text-caption text-muted">
                            {description}
                        </span>
                    ) : null}
                </span>
            ) : null}
            <span
                className={cn(
                    'relative h-6 w-11 shrink-0 rounded-full transition duration-fast ease-standard after:absolute after:start-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:transition after:duration-fast after:ease-standard',
                    checked
                        ? 'bg-primary after:translate-x-5 rtl:after:-translate-x-5'
                        : 'bg-muted/30',
                )}
            />
        </button>
    );
}
