import { usePage } from '@inertiajs/react';
import {
    createContext,
    useContext,
    useEffect,
    useId,
    useState,
    type ReactNode,
} from 'react';
import { readError, type ErrorBag } from './lib';

type FieldContextValue = {
    id: string;
    name?: string;
    required: boolean;
    error?: string;
    errorId: string;
    descriptionId: string;
    describedBy?: string;
    setDescribed: (value: boolean) => void;
};

const FieldContext = createContext<FieldContextValue | null>(null);

export function useField(): FieldContextValue | null {
    return useContext(FieldContext);
}

function useFieldContext(): FieldContextValue {
    const field = useContext(FieldContext);

    if (!field) {
        throw new Error('Form controls must be rendered inside FormField.');
    }

    return field;
}

type FormFieldProps = {
    name?: string;
    required?: boolean;
    error?: string;
    className?: string;
    children: ReactNode;
};

export function FormField({
    name,
    required = false,
    error,
    className,
    children,
}: FormFieldProps) {
    const id = useId();
    const page = usePage();
    const errors = (page.props as { errors?: ErrorBag }).errors;
    const message = error ?? readError(errors, name);
    const [described, setDescribed] = useState(false);
    const errorId = `${id}-error`;
    const descriptionId = `${id}-description`;
    const describedBy =
        [described ? descriptionId : null, message ? errorId : null]
            .filter(Boolean)
            .join(' ') || undefined;

    return (
        <FieldContext.Provider
            value={{
                id,
                name,
                required,
                error: message,
                errorId,
                descriptionId,
                describedBy,
                setDescribed,
            }}
        >
            <div className={className}>{children}</div>
        </FieldContext.Provider>
    );
}

export function FormLabel({ children }: { children: ReactNode }) {
    const field = useFieldContext();

    return (
        <label htmlFor={field.id} className="admin-label">
            {children}
            {field.required ? (
                <span className="ms-0.5 text-danger" aria-hidden="true">
                    *
                </span>
            ) : null}
        </label>
    );
}

export function FormDescription({ children }: { children: ReactNode }) {
    const field = useFieldContext();
    const setDescribed = field.setDescribed;

    useEffect(() => {
        setDescribed(true);

        return () => setDescribed(false);
    }, [setDescribed]);

    return (
        <p id={field.descriptionId} className="admin-helper">
            {children}
        </p>
    );
}

export function FormError({ children }: { children?: ReactNode }) {
    const field = useFieldContext();
    const message = children ?? field.error;

    if (!message) {
        return null;
    }

    return (
        <p id={field.errorId} className="admin-error" role="alert">
            {message}
        </p>
    );
}

/** Non-error status under a field. Validation errors belong in FormError. */
export function FormMessage({
    tone = 'neutral',
    children,
}: {
    tone?: 'neutral' | 'success';
    children: ReactNode;
}) {
    return (
        <p
            className={
                tone === 'success'
                    ? 'mt-1 block text-helper text-success'
                    : 'admin-helper'
            }
            role="status"
        >
            {children}
        </p>
    );
}
