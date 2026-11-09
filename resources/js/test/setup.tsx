import { cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import { createElement, type ReactNode } from 'react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
    cleanup();
    (globalThis as { __formErrors?: Record<string, unknown> }).__formErrors = {};
});

vi.mock('@inertiajs/react', () => ({
    usePage: () => ({
        props: {
            errors:
                (globalThis as { __formErrors?: Record<string, unknown> })
                    .__formErrors ?? {},
        },
    }),
    Link: ({
        children,
        href,
        ...props
    }: {
        children?: ReactNode;
        href: string;
    }) => createElement('a', { href, ...props }, children),
}));
