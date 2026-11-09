import {
    useEffect,
    useId,
    useRef,
    type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Button } from './button';

const focusableSelector =
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function useDialogLifecycle(open: boolean, onClose: () => void) {
    const panelRef = useRef<HTMLDivElement>(null);
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    useEffect(() => {
        if (!open) {
            return undefined;
        }

        const previouslyFocused =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        const panel = panelRef.current;

        const focusable = () =>
            panel
                ? [...panel.querySelectorAll<HTMLElement>(focusableSelector)].filter(
                      (element) => !element.hasAttribute('disabled'),
                  )
                : [];

        (
            panel?.querySelector<HTMLElement>('[data-dialog-initial]') ??
            focusable()[0]
        )?.focus();

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onCloseRef.current();

                return;
            }

            if (event.key !== 'Tab') {
                return;
            }

            const items = focusable();

            if (items.length === 0) {
                return;
            }

            const first = items[0];
            const last = items[items.length - 1];
            const active = document.activeElement;

            if (event.shiftKey && active === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && active === last) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            previouslyFocused?.focus();
        };
    }, [open]);

    return panelRef;
}

export type DialogProps = {
    open: boolean;
    title: string;
    description?: ReactNode;
    tone?: 'default' | 'success' | 'danger';
    confirmLabel: string;
    cancelLabel?: string;
    hideCancel?: boolean;
    busy?: boolean;
    onConfirm?: () => void;
    onClose: () => void;
    children?: ReactNode;
};

export function Dialog({
    open,
    title,
    description,
    tone = 'default',
    confirmLabel,
    cancelLabel,
    hideCancel = false,
    busy = false,
    onConfirm,
    onClose,
    children,
}: DialogProps) {
    const titleId = useId();
    const descriptionId = useId();
    const panelRef = useDialogLifecycle(open, onClose);

    if (!open) {
        return null;
    }

    const confirm = onConfirm ?? onClose;

    return createPortal(
        <div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-sidebar/70 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                ref={panelRef}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={description ? descriptionId : undefined}
                className="w-full max-w-md rounded-card border border-border bg-surface p-6 shadow-overlay"
            >
                <h2 id={titleId} className="text-heading-2 font-semibold text-text">
                    {title}
                </h2>
                {description ? (
                    <div id={descriptionId} className="mt-2 text-body text-muted">
                        {description}
                    </div>
                ) : null}
                {children ? <div className="mt-4">{children}</div> : null}
                <div className="mt-6 flex justify-end gap-3">
                    {hideCancel ? null : (
                        <Button
                            variant="secondary"
                            data-dialog-initial={hideCancel ? undefined : true}
                            onClick={onClose}
                        >
                            {cancelLabel}
                        </Button>
                    )}
                    <Button
                        variant={tone === 'danger' ? 'destructive' : 'primary'}
                        data-dialog-initial={hideCancel ? true : undefined}
                        loading={busy}
                        onClick={confirm}
                    >
                        {confirmLabel}
                    </Button>
                </div>
            </div>
        </div>,
        document.body,
    );
}

export function ConfirmDialog(props: DialogProps) {
    return <Dialog tone="danger" {...props} />;
}

export function SuccessDialog(
    props: Omit<DialogProps, 'tone' | 'hideCancel'>,
) {
    return <Dialog tone="success" hideCancel {...props} />;
}

export function ErrorDialog(props: Omit<DialogProps, 'tone' | 'hideCancel'>) {
    return <Dialog tone="danger" hideCancel {...props} />;
}
