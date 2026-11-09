import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button, IconButton } from './button';
import { Checkbox, Switch } from './choice';
import { ConfirmDialog, SuccessDialog } from './dialog';
import { Alert, EmptyState, NetworkError } from './feedback';
import { FormError, FormField, FormLabel } from './form';
import { Input } from './input';
import { MultiSelect } from './select';
import { PageLoading } from './skeleton';
import { Pagination, StatusBadge } from './table';
import { Toast } from './toast';

describe('Button', () => {
    it('runs the click handler', async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(<Button onClick={onClick}>Save</Button>);

        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(onClick).toHaveBeenCalledOnce();
    });

    it('does not run the click handler when disabled', async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(
            <Button disabled onClick={onClick}>
                Save
            </Button>,
        );

        await user.click(screen.getByRole('button', { name: 'Save' }));

        expect(onClick).not.toHaveBeenCalled();
    });

    it('exposes the loading state and blocks interaction', async () => {
        const user = userEvent.setup();
        const onClick = vi.fn();
        render(
            <Button loading onClick={onClick}>
                Save
            </Button>,
        );
        const button = screen.getByRole('button', { name: 'Save' });

        expect(button).toHaveAttribute('aria-busy', 'true');
        expect(button).toBeDisabled();
        await user.click(button);
        expect(onClick).not.toHaveBeenCalled();
    });

    it('requires an accessible name on icon buttons', () => {
        render(
            <IconButton aria-label="Close" onClick={() => undefined}>
                x
            </IconButton>,
        );

        expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });
});

describe('forms', () => {
    it('shows one Laravel validation message and marks the field invalid', () => {
        (globalThis as { __formErrors?: Record<string, string> }).__formErrors =
            { 'name.en': 'The English name is required.' };

        render(
            <FormField name="name.en" required>
                <FormLabel>Name</FormLabel>
                <Input />
                <FormError />
            </FormField>,
        );

        const input = screen.getByLabelText(/Name/);
        expect(input).toBeInvalid();
        expect(input).toHaveAttribute('aria-required', 'true');
        expect(screen.getByRole('alert')).toHaveTextContent(
            'The English name is required.',
        );
        expect(screen.getAllByRole('alert')).toHaveLength(1);
    });

    it('toggles a switch from the keyboard', async () => {
        const user = userEvent.setup();
        const onCheckedChange = vi.fn();
        render(
            <Switch
                checked={false}
                onCheckedChange={onCheckedChange}
                label="Published"
            />,
        );

        const control = screen.getByRole('switch', { name: 'Published' });
        control.focus();
        await user.keyboard('{Enter}');

        expect(onCheckedChange).toHaveBeenCalledWith(true);
    });

    it('toggles a checkbox', async () => {
        const user = userEvent.setup();
        const onChange = vi.fn();
        render(<Checkbox label="Active" onChange={onChange} />);

        await user.click(screen.getByRole('checkbox', { name: 'Active' }));

        expect(onChange).toHaveBeenCalled();
    });

    it('closes multi-select with Escape', async () => {
        const user = userEvent.setup();
        render(
            <MultiSelect
                placeholder="Choose"
                value={[]}
                onChange={() => undefined}
                options={[
                    { value: 'a', label: 'Alpha' },
                    { value: 'b', label: 'Beta' },
                ]}
            />,
        );

        await user.click(screen.getByRole('button', { name: 'Choose' }));
        expect(screen.getByRole('listbox')).toBeInTheDocument();
        await user.keyboard('{Escape}');
        expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    });
});

describe('dialogs and feedback', () => {
    it('confirms and dismisses from the keyboard', async () => {
        const user = userEvent.setup();
        const onConfirm = vi.fn();
        const onClose = vi.fn();
        render(
            <ConfirmDialog
                open
                title="Delete record"
                description="This cannot be undone."
                confirmLabel="Delete"
                cancelLabel="Cancel"
                onConfirm={onConfirm}
                onClose={onClose}
            />,
        );

        expect(screen.getByRole('alertdialog')).toBeInTheDocument();
        await user.click(screen.getByRole('button', { name: 'Delete' }));
        expect(onConfirm).toHaveBeenCalledOnce();
        await user.keyboard('{Escape}');
        expect(onClose).toHaveBeenCalled();
    });

    it('shows a success dialog without a second error message', () => {
        render(
            <SuccessDialog
                open
                title="Saved"
                description="The record was stored."
                confirmLabel="Done"
                onClose={() => undefined}
            />,
        );

        expect(screen.getByRole('alertdialog')).toHaveTextContent('Saved');
        expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('uses one alert for a failed request and one toast for a success notice', async () => {
        const user = userEvent.setup();
        const onRetry = vi.fn();
        const onDismiss = vi.fn();
        render(
            <div>
                <Alert tone="danger" title="Could not save">
                    The server rejected the update.
                </Alert>
                <Toast tone="success" dismissLabel="Dismiss" onDismiss={onDismiss}>
                    Draft stored.
                </Toast>
                <NetworkError
                    title="Offline"
                    message="Check the connection and try again."
                    retryLabel="Retry"
                    onRetry={onRetry}
                />
                <EmptyState title="No records" description="Create the first one." />
            </div>,
        );

        expect(screen.getAllByRole('alert')).toHaveLength(2);
        await user.click(screen.getByRole('button', { name: 'Retry' }));
        await user.click(screen.getByRole('button', { name: 'Dismiss' }));
        expect(onRetry).toHaveBeenCalledOnce();
        expect(onDismiss).toHaveBeenCalledOnce();
        expect(screen.getByText('No records')).toBeInTheDocument();
    });
});

describe('table states', () => {
    it('disables pagination controls and renders a status badge', async () => {
        const user = userEvent.setup();
        const onNext = vi.fn();
        render(
            <div>
                <StatusBadge tone="success">Published</StatusBadge>
                <Pagination
                    status="1–15 of 40"
                    previous={{ label: 'Previous', disabled: true }}
                    next={{ label: 'Next', onClick: onNext }}
                />
                <PageLoading label="Loading records" />
            </div>,
        );

        expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
        await user.click(screen.getByRole('button', { name: 'Next' }));
        expect(onNext).toHaveBeenCalledOnce();
        expect(screen.getByText('Loading records')).toBeInTheDocument();
    });
});
