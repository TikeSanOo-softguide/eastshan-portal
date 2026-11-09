# Admin component styling guidelines

Use these classes in the admin. Do not restyle a control with one-off `navy`, `gold`, `emerald`, `slate`, or `red-*` utilities. Public components (`Components/ui/*`, Breeze buttons, `GuestLayout`) are out of scope until a later phase.

## Buttons

| Intent | Class |
| --- | --- |
| Primary action (save, create) | `admin-button-primary` |
| Secondary (cancel) | `admin-button-secondary` |
| Destructive (bulk delete) | `admin-button-danger` |
| Icon-only in the header or pager | `admin-icon-button` plus an `aria-label` |
| Row edit link | `admin-row-action` |

Put a 16px Lucide icon before the label. Do not invent a fourth color. Disabled submit buttons stay the same class and use the `disabled` attribute (`FormActions` already does this).

## Fields

Wrap text, textarea, and select in `FormField`. It applies `admin-input`, `admin-label`, and `admin-error`.

- Placeholder color is `text-muted`.
- Do not set a custom border color on the input.
- Helper copy, when added, uses `admin-helper`.
- Errors use `admin-error` (danger color, 12px). `FormField` still reads Inertia `errors`.

`ImageUpload` and `RichTextEditor` use the same label, radius, focus ring, and error class. File submission rules are unchanged: only a `File` is posted.

## Cards and tables

- Form shells and dashboard sections: `admin-panel`.
- Data table container: `rounded-card border border-border bg-surface shadow-card`.
- Header cells: `text-caption font-semibold uppercase tracking-wide text-muted`.
- Body cells: `text-table text-text`.
- Yes/no values: `admin-badge admin-badge-success` or `admin-badge admin-badge-neutral`.

Do not give a card a colored background to show status. Put status in a badge or in text (`text-success`, `text-warning`, `text-danger`).

## Navigation chrome

- Sidebar surface: `bg-sidebar`. Default item: `text-sidebar-muted`. Active item: `bg-white/15 text-white`.
- Header: `bg-surface` with `border-border`. No shadow.
- Popovers: `rounded-control border border-border bg-surface shadow-popover`.
- Logout is `text-danger` and `hover:bg-danger/10`. It stays a POST.

## Feedback

- Success toast: `border-success/40`, icon `text-success`.
- Error toast: `border-danger/40`, icon `text-danger`.
- Confirm dialog: scrim `bg-sidebar/70`, panel `rounded-card bg-surface shadow-overlay`.
- Chart series stroke: `rgb(var(--info))`. Axes already use `--muted` and `--border`.

## Interaction

Every new hover or color change uses `transition duration-fast ease-standard`. Sidebar width uses `duration-base ease-standard`.

Focusable controls need `focus-visible:outline-focus` (the admin button and input classes already include it). Do not remove the outline.

## Icons

Import from `lucide-react`. Sizes are `size-4`, `size-5`, or `size-6` only. Color comes from the parent or from `text-muted`, `text-primary`, `text-sidebar-muted`, or a status token. See `design-system.md`.

## Do not

- Change `useForm` keys, `adminHref()`, or permission checks while applying these classes.
- Add gradients, glassmorphism, or a second shadow on the same card.
- Override `:root` primary, accent, or navy to “match the admin.” Those belong to the public site.
- Build a parallel shadcn folder in this phase.
