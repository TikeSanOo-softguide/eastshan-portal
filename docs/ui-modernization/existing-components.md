# Existing component audit

Classification used below:

- **Reusable as-is** — keep the API; visual refresh can be internal.
- **Needs improvement** — right idea, gaps in accessibility, responsiveness, or visual consistency.
- **Needs consolidation** — several implementations of one idea.
- **New component required** — missing primitive that current pages fake inline.

No component was added or deleted in this phase.

## Design systems in the repo

| System | Location | Used by |
| --- | --- | --- |
| Admin classes | `resources/css/app.css` (`.admin-*`) | Admin layout, forms, tables |
| Admin React components | `resources/js/Components/admin/*` | Admin pages only |
| Public primitives | `resources/js/Components/ui/*` | Public pages, not admin |
| Breeze primitives | `resources/js/Components/{PrimaryButton,SecondaryButton,DangerButton,TextInput,InputLabel,InputError,Checkbox,Modal,Dropdown,NavLink,ResponsiveNavLink,ApplicationLogo}.jsx` | Auth, profile, `AuthenticatedLayout` |
| Icons | `lucide-react` on admin and public pages. One inline SVG chevron remains in `AuthenticatedLayout`. | — |

There is no shadcn `components.json` and no Radix UI kit.

## Admin components

| Component | File | Class | Notes |
| --- | --- | --- | --- |
| `AdminLayout` | `Layouts/AdminLayout.jsx` | Needs improvement | Correct permission nav, flash mount, theme, and locale. Mobile drawer inherits desktop `collapsed`. Search is a single hard-coded target. User menu is a hand-rolled popover (no focus trap). Logout is `router.post`. |
| `AdminPageHeader` | `Components/admin/AdminPageHeader.jsx` | Reusable as-is | Title, optional description, optional actions slot. Only the dashboard passes a description. Index pages pass a title only, so the actions slot is unused (create lives in `DataTable`). |
| `DataTable` | `Components/admin/DataTable.jsx` | Needs improvement | Sole table. Search, sort, select-all, bulk delete, prev/next. No column hiding, no page-size control, no row actions menu, no mobile layout. Selection does not survive pagination. Checkbox is a native input, not `Checkbox.jsx`. |
| `FormField` | `Components/admin/FormField.jsx` | Needs improvement | Label + `admin-input` + error. Supports `input`, `textarea`, `select` via `as`. Reads `usePage().props.errors` and an explicit `error`. Good base. No hint text, no required marker, no checkbox/radio/file variant. `useId` is correct. |
| `FormActions` | `Components/admin/FormActions.jsx` | Reusable as-is | Cancel link + submit. Disabled while `processing`. |
| `LocaleTabs` | `Components/admin/LocaleTabs.jsx` | Needs improvement | `en` / `my` / `zh`, default `en` even when the admin locale is `my`. Unmounting the panel hides errors on other locales. No per-tab error dot. |
| `PublishToggle` | `Components/admin/PublishToggle.jsx` | Needs improvement | Custom switch. Focus ring exists. Articles overload it to mean status, news uses it as `is_published`, institutions use it as `is_active`. The label is the only thing that changes. |
| `ImageUpload` | `Components/admin/ImageUpload.jsx` | Needs improvement | Click-to-pick, preview, object URL cleanup. Remove control only appears for a new `File`, not for an existing stored image. No drag-and-drop, no size/type hint beyond the `accept` attribute. Error line matches `FormField`. |
| `RichTextEditor` | `Components/admin/RichTextEditor.jsx` | Needs improvement | TipTap StarterKit. Toolbar is icon-only with no accessible names. `prose` classes have no typography plugin. Parent locale tabs remount it. |
| `ConfirmDialog` | `Components/admin/ConfirmDialog.jsx` | Needs improvement | Alertdialog, Escape, initial focus on cancel, backdrop click closes. Missing focus trap and `aria-describedby`. Title id is a constant. |
| `FlashToasts` | `Components/admin/FlashToasts.jsx` | Needs improvement | Works for the two flash keys. Not a general toast API, so child components cannot toast without a redirect. Fixed position can sit under the sticky header (`top-20`). No progress, no action button. |
| `StatCard` | `Components/admin/StatCard.jsx` | Reusable as-is | Linked metric. Hover border only. |
| `PublishedChart` | `Components/admin/PublishedChart.jsx` | Reusable as-is | Recharts line chart. Colors use CSS variables plus a hard-coded `#52648e` stroke. |
| `ThemeToggle` | `Components/admin/ThemeToggle.jsx` | Reusable as-is | Light / dark / system. Icon-only with `aria-pressed` and labels. |

## Breeze components (second system)

| Component | Class | Used by |
| --- | --- | --- |
| `PrimaryButton` | Needs consolidation | Login, register, forgot, reset, verify, confirm password, profile update forms. Uppercase, `text-xs`, indigo ring, gray-800. |
| `SecondaryButton` | Needs consolidation | Delete-user modal cancel. |
| `DangerButton` | Needs consolidation | Delete-user modal confirm. |
| `TextInput` | Needs consolidation | All auth and profile fields. Gray border, indigo focus. Not `admin-input`. |
| `InputLabel` | Needs consolidation | Auth and profile. |
| `InputError` | Needs consolidation | Auth and profile. No dark-mode color. |
| `Checkbox` | Needs consolidation | Login remember-me only. Data tables do not use it. |
| `Modal` | Needs consolidation | Profile delete confirmation. Headless UI dialog. Admin delete uses `ConfirmDialog` instead. |
| `Dropdown` | Needs improvement | `AuthenticatedLayout` user menu only. Admin user menu reimplemented a dropdown. |
| `NavLink`, `ResponsiveNavLink` | Reusable as-is for Breeze nav | Profile layout only. Indigo active state. |
| `ApplicationLogo` | Reusable as-is | Guest and authenticated layouts. Admin sidebar uses text “ES” / app name, not this logo. |

## Public `ui` primitives (third system)

| Component | Class | Admin use |
| --- | --- | --- |
| `ui/Button` | Needs consolidation | Not used in admin. Variants `primary`, `outline`, `ghost`. Token-based, 44px target. Closest thing to a shared button. |
| `ui/Card` | Needs consolidation | Not used in admin. Similar intent to `.admin-panel` with different radius and padding. |
| `ui/Badge` | Needs consolidation | Not used in admin. Table yes/no pills should become this or an admin status badge. |
| `ui/Container`, `SectionTitle`, `Skeleton` | Reusable as-is on the public site | Leave them. Do not import public layout components into admin. |

## Duplicates and inconsistencies

### Buttons

Three button stacks:

1. `.admin-button-primary|secondary|danger` and `.admin-icon-button`
2. `ui/Button`
3. `PrimaryButton`, `SecondaryButton`, `DangerButton`

Edit links in every index page are a fourth, inline style (`min-h-9`, navy/gold text) that matches none of the three.

### Inputs

- Admin: `FormField` + `.admin-input`
- Auth/profile: `TextInput` + `InputLabel` + `InputError`
- One-off: sidebar/top search and table search are raw `<input class="admin-input">` with a lucide icon.

### Validation display

- `FormField`: block under the control, red, dark-mode aware, wired to `aria-describedby`.
- `ImageUpload` and `RichTextEditor`: same colors, paragraph instead of the field helper, not wired through `FormField`.
- `InputError`: Breeze paragraph, no dark color, no `aria` connection inside the component (callers sometimes set ids).
- Locale tabs conceal errors that belong to an unselected language.
- No client-side messages. Empty required fields wait for the server round trip.

### Cards

- `.admin-panel` (forms, dashboard aside, activity)
- `StatCard` and `PublishedChart` repeat the same border/radius/shadow without the class
- `ui/Card`
- Profile: `bg-white p-4 shadow sm:rounded-lg sm:p-8`

### Modals

- `ConfirmDialog` for bulk delete
- Headless `Modal` for account deletion

No shared dialog primitive. No sheet, drawer component (the admin mobile nav is inlined in `AdminLayout`), or alert component.

### Toasts

- `FlashToasts` for admin redirects only
- Headless `Transition` text for profile saves
- Green status string on login and forgot-password

### Icons

`lucide-react` is already the project icon set (admin and public). The only holdout is the chevron SVG inside `AuthenticatedLayout`. Do not add a second icon package.

### Spacing and type

- Admin page title: `text-2xl font-semibold tracking-tight`
- Breeze page title: `text-xl font-semibold leading-tight text-gray-800`
- Public section titles: `ui/SectionTitle` (display font)
- Admin body: `text-sm`. Table headers: `text-xs uppercase tracking-wide`.
- Page padding: admin `p-4 sm:p-6 lg:p-8`. Breeze `py-12` inside `max-w-7xl`. Public uses `ui/Container` and `max-w-content` (1200px).
- Myanmar line-height is global (`html[lang=my] body *`). Admin density (11px min heights, `text-sm`) gets tall under Myanmar. That is desirable for readability and should be checked, not overridden, when components are restyled.

### Repeated custom CSS

The `@layer components` admin classes are the right place for admin controls. Repeated JSX that should move into components instead of more CSS:

- Yes/no pill markup, copied in all seven index files
- Edit link markup, copied in all seven index files
- `display()` translation picker, copied in all seven index files
- Dashboard panel chrome copied between chart, quick actions, and activity

## Classification summary

### Reusable as-is

`AdminPageHeader`, `FormActions`, `StatCard`, `PublishedChart`, `ThemeToggle`.  
Public `Container`, `SectionTitle`, `Skeleton` stay on the public site.

### Needs improvement

`AdminLayout`, `DataTable`, `FormField`, `LocaleTabs`, `PublishToggle`, `ImageUpload`, `RichTextEditor`, `ConfirmDialog`, `FlashToasts`.

### Needs consolidation

Buttons (admin classes, `ui/Button`, Breeze buttons, inline edit links).  
Inputs (`FormField`, `TextInput`, raw search inputs).  
Errors (`FormField`, upload/editor paragraphs, `InputError`).  
Cards (`.admin-panel`, `StatCard` shell, `ui/Card`, Breeze white cards).  
Dialogs (`ConfirmDialog`, `Modal`).  
Feedback (`FlashToasts`, Headless transitions, inline green status).  
Index-page helpers (badges, dates, translated labels, edit links).

### New components required before a broad visual pass

These do not exist and pages are compensating:

| Need | Why |
| --- | --- |
| `AdminButton` (or adopt `ui/Button` with admin variants) | Stop styling buttons through four different class strings. |
| `AdminBadge` / status pill | Seven copies of the emerald/slate pill. |
| `AdminIndexPage` | One renderer for columns, edit link, bulk delete URL, and collection prop name. |
| `IconButton` with an accessible name | Editor toolbar and icon-only controls invent their own hit area. |
| `Dialog` focus trap | `ConfirmDialog` is close, not complete. Profile can move onto it later. |
| `Toast` API | Only redirect flashes can notify. Optional if every save keeps using flash. |
| `DateTimeField` | Native `datetime-local` is the only date UI. A new picker must stay optional and must post the same string the form request already accepts. |
| `StatsField` | Only if infrastructure stats leave the comma parser. Not required for a skin change. |
| Empty and loading states for tables | `DataTable` has a text empty state and no loading row. |

Do not introduce shadcn by generating a parallel `components/ui` tree on top of the existing `Components/ui` folder. If shadcn primitives are approved later, put them in a new path and map admin components onto them one at a time.
