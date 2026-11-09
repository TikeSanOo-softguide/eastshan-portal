# Admin component inventory

The reusable admin UI lives in `resources/js/Components/admin/ui`. Pages still render the previous components. This kit is the source for the next migration, not a second visual language.

Import from the folder, or from `@/Components/admin/ui` when a page is ready to switch.

## Form architecture

Inertia `useForm` stays. It already posts multipart files, `_method`, and nested locale keys such as `name.en`, and it puts Laravel messages on `page.props.errors`. React Hook Form was not added. A second form state would have to be kept in sync with that payload and would be easy to get wrong.

`FormField` reads `props.errors` for its `name`. Pass `error` only to override that message. Field errors render once, through `FormError` (`.admin-error`, `role="alert"`). Do not also raise a toast for the same field message.

Page-level and network failures use `Alert`, `NetworkError`, or `Toast`. A toast is for a transient result that is not attached to a field, such as the existing session flash. `FlashToasts` now renders `Toast`, with the same five-second dismiss and the same `success` / `error` flash keys.

## Buttons

| Component | Use |
| --- | --- |
| `Button` | `variant`: `primary`, `secondary`, `outline`, `ghost`, `destructive`, `link`. `loading` sets `aria-busy` and disables the control. `disabled` blocks clicks. Default `type` is `button`; pass `type="submit"` inside a form. |
| `buttonClass(variant)` | Same classes for an Inertia `Link` that should look like a button. |
| `IconButton` | 44px square. `aria-label` is required. `loading` replaces the icon with a spinner and keeps the accessible name. |

```tsx
<Button type="submit" variant="primary" loading={processing}>Save</Button>
<Button variant="secondary" onClick={onCancel}>Cancel</Button>
<Button variant="destructive">Delete</Button>
<IconButton aria-label={label}><X className="size-4" /></IconButton>
```

## Fields

All of these pick up `id`, `name`, `aria-invalid`, `aria-describedby`, and `aria-required` from the surrounding `FormField`.

| Component | Notes |
| --- | --- |
| `FormField` | `name`, `required`, optional `error`. Provides context. |
| `FormLabel` | Visible label. Required fields get a decorative asterisk. The input itself is `aria-required`. |
| `FormDescription` | Helper text. Class `admin-helper`. |
| `FormError` | The only validation style. |
| `FormMessage` | Non-error status (`neutral` or `success`). Not for validation. |
| `Input` | Text. Spread the native `onChange` from `useForm`. |
| `PasswordInput` | `showLabel` and `hideLabel` are required so the toggle is translated by the caller. |
| `NumberInput` | `type="number"`. |
| `SearchInput` | Search icon is decorative. Give the input a label or `aria-label`. |
| `Textarea` | Multi-line. |
| `Select` | Native select. Options are children. |
| `MultiSelect` | `options`, `value: string[]`, `onChange`. Escape closes the list. Options are checkboxes. |
| `Checkbox` | Pass `label`, or omit it and use `FormLabel`. |
| `RadioGroup` / `Radio` | `name`, `value`, `onChange`. Arrow keys follow the native radio group. |
| `Switch` | `checked`, `onCheckedChange`, optional `label` and `description`. `role="switch"`. |
| `DatePicker` | `mode`: `date` (default), `datetime-local`, or `time`. The value is the browser string Laravel already validates. The calendar UI is the native control. |
| `FileUpload` | `onChange(file \| null)`. A stored string path is shown and is not cleared, matching the current upload rule that omitting the file keeps the stored path. Remove is offered only for a newly chosen `File`. |

```tsx
const { data, setData, errors } = useForm({ title: '', published_at: '' });

<FormField name="title" required>
    <FormLabel>Title</FormLabel>
    <Input value={data.title} onChange={(event) => setData('title', event.target.value)} />
    <FormDescription>Shown on the public page.</FormDescription>
    <FormError />
</FormField>

<FormField name="published_at">
    <FormLabel>Published</FormLabel>
    <DatePicker mode="datetime-local" value={data.published_at} onChange={(event) => setData('published_at', event.target.value)} />
    <FormError />
</FormField>
```

`FormError` without children reads the Inertia bag, including `name.en` and a first string from an array message.

## Feedback

| Component | Role |
| --- | --- |
| `Alert` | Inline page message. `danger` and `warning` use `role="alert"`. `success` and `info` use `role="status"`. |
| `Toast` / `ToastViewport` | Transient notice. Session flash already uses this. |
| `Dialog` | Focus trap, Escape, restore focus, backdrop click. Portaled to `document.body`. |
| `ConfirmDialog` | `tone="danger"`. Cancel is focused first. |
| `SuccessDialog` | One primary action, no cancel. |
| `ErrorDialog` | One destructive action, no cancel. |
| `LoadingState` | Inline spinner and label, `role="status"`. |
| `EmptyState` | Title, description, optional action. |
| `NetworkError` | `role="alert"` plus optional retry button. Do not also toast the same sentence. |

## Cards

`Card` is `admin-panel` (white surface, neutral border, 12px radius, light shadow, 20px padding).

| Component | Contents |
| --- | --- |
| `StatCard` | Label, value, optional icon. Pass `href` to wrap an Inertia link. |
| `ContentCard` | Title, description, action, body. |
| `ChartCard` | Title and a chart passed as `children`. It does not import Recharts. |
| `ProfileCard` | Name, detail, action. |
| `InfoCard` | Short title and body. |

## Data

These components do not call `router`. The current `Components/admin/DataTable.jsx` still owns search, sort, and bulk delete on the live pages.

| Component | Notes |
| --- | --- |
| `DataTable` | Shell. `label` is the accessible name. `loading` sets `aria-busy`. `toolbar` and `footer` are slots. |
| `TableToolbar` | Search and actions row. |
| `TableFilters` | Fieldset. The legend is visually hidden; pass a translated `label`. Put `Select` or `SearchInput` inside. |
| `SearchInput` | Shared with forms. |
| `Table`, `TableHeader`, `TableHeaderCell`, `TableBody`, `TableRow`, `TableCell` | Semantic table. |
| `Pagination` | `previous` and `next` take `label`, `disabled`, and either `onClick` or `href` (Inertia `Link`). |
| `StatusBadge` | `neutral`, `success`, `warning`, `danger`, `info`. |
| `RowActions` | `role="group"` with a translated `label`. |

## Loading

| Component | Use |
| --- | --- |
| `Skeleton` | Single bar. Pulse is disabled under `prefers-reduced-motion`. |
| `CardSkeleton` | Stat-sized placeholder. |
| `TableSkeleton` | Row placeholders. `rows` defaults to 5. |
| `PageLoading` | Title, four cards, and a table skeleton. `label` is read to assistive tech. |

## Icons

Pass Lucide icons from the caller. Sizes stay `size-4`, `size-5`, and `size-6`. Default color is `currentColor` or `text-muted`. Status icons use `text-success`, `text-warning`, `text-danger`, and `text-info`.

## Tests

There was no React test runner. Vitest, jsdom, and Testing Library were added as dev dependencies. PHPUnit is unchanged.

```bash
npm run test:components
npm run typecheck
```

`resources/js/Components/admin/ui/ui.test.tsx` covers loading, disabled, a Laravel field error, success feedback, click and keyboard interaction, and the dialog/multi-select Escape paths.

## Left on the existing pages

`FormField.jsx`, `DataTable.jsx`, `ConfirmDialog.jsx`, `ImageUpload.jsx`, and the page files are still what the admin screens render. `FlashToasts.jsx` is the one runtime switch: it delegates the toast body to `Toast` and keeps its own timer and translation lookup.
