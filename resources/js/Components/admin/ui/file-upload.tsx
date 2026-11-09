import { Upload, X } from 'lucide-react';
import { useEffect, useId, useState, type DragEvent } from 'react';
import { useField } from './form';

type FileUploadProps = {
    label: string;
    value?: File | string | null;
    onChange: (file: File | null) => void;
    accept?: string;
    removeLabel: string;
    emptyLabel: string;
    disabled?: boolean;
};

export function FileUpload({
    label,
    value = null,
    onChange,
    accept,
    removeLabel,
    emptyLabel,
    disabled = false,
}: FileUploadProps) {
    const field = useField();
    const generated = useId();
    const inputId = field?.id ?? generated;
    const [preview, setPreview] = useState<string | null>(
        typeof value === 'string' ? value : null,
    );

    useEffect(() => {
        if (!(value instanceof File)) {
            setPreview(typeof value === 'string' ? value : null);

            return undefined;
        }

        if (!value.type.startsWith('image/')) {
            setPreview(null);

            return undefined;
        }

        const url = URL.createObjectURL(value);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [value]);

    const take = (file: File | null) => {
        if (!disabled) {
            onChange(file);
        }
    };

    const onDrop = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        take(event.dataTransfer.files?.[0] ?? null);
    };

    return (
        <div>
            <label htmlFor={inputId} className="admin-label">
                {label}
                {field?.required ? (
                    <span className="ms-0.5 text-danger" aria-hidden="true">
                        *
                    </span>
                ) : null}
            </label>
            <label
                htmlFor={inputId}
                onDragOver={(event) => event.preventDefault()}
                onDrop={onDrop}
                className="mt-1 flex min-h-32 cursor-pointer items-center justify-center rounded-control border border-dashed border-border bg-surface-muted p-4 transition duration-fast ease-standard hover:border-primary/40"
            >
                <input
                    id={inputId}
                    name={field?.name}
                    type="file"
                    accept={accept}
                    disabled={disabled}
                    className="sr-only"
                    aria-invalid={field?.error ? true : undefined}
                    aria-describedby={field?.describedBy}
                    onChange={(event) => take(event.target.files?.[0] ?? null)}
                />
                {preview ? (
                    <img
                        src={preview}
                        alt=""
                        className="max-h-40 rounded-control object-contain"
                    />
                ) : (
                    <span className="flex flex-col items-center gap-2 text-body text-muted">
                        <Upload className="size-6 text-muted" aria-hidden="true" />
                        {value instanceof File ? value.name : emptyLabel}
                    </span>
                )}
            </label>
            {value instanceof File ? (
                <button
                    type="button"
                    onClick={() => take(null)}
                    className="mt-2 inline-flex items-center gap-1 text-helper text-danger"
                >
                    <X className="size-4" aria-hidden="true" />
                    {removeLabel}
                </button>
            ) : null}
        </div>
    );
}
