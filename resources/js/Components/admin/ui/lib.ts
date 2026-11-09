export type ErrorBag = Record<string, unknown>;

export function cn(
    ...parts: Array<string | false | null | undefined>
): string {
    return parts.filter(Boolean).join(' ');
}

function messageOf(value: unknown): string | undefined {
    if (typeof value === 'string' && value !== '') {
        return value;
    }

    if (Array.isArray(value)) {
        return messageOf(value[0]);
    }

    return undefined;
}

/** Reads a Laravel / Inertia error for `name` or `name.en`. */
export function readError(
    errors: ErrorBag | undefined,
    name?: string,
): string | undefined {
    if (!errors || !name) {
        return undefined;
    }

    const direct = messageOf(errors[name]);

    if (direct) {
        return direct;
    }

    const nested = name.split('.').reduce<unknown>((value, key) => {
        if (value && typeof value === 'object' && key in value) {
            return (value as ErrorBag)[key];
        }

        return undefined;
    }, errors);

    return messageOf(nested);
}
