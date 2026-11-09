# EASTSHAN Portal — Admin UI audit

Date: 2026-11-09  
Scope: read-only discovery of the existing admin dashboard and the surfaces that share its frontend stack. No source, routes, or dependencies were changed.

The product name in code and copy is EASTSHAN Portal. The admin lives at `/{admin_prefix}/admin`, and `config/locales.php` sets `admin_prefix` to `mongla`. There is no separate CG-NET application in this repository.

## Executive summary

The admin is a Laravel 11 + Inertia 1 + React 18 application written in JavaScript (JSX), styled with Tailwind CSS 3 and a small set of custom admin components. It is not a shadcn/ui project and it is not TypeScript.

What already works and should be treated as the modernization baseline:

- Permission-filtered sidebar (`admin`, `editor`) driven by Spatie permissions shared through Inertia.
- Seven CRUD modules with the same list/search/sort/paginate/bulk-delete contract.
- Multilingual forms (`en`, `my`, `zh`) saved as Spatie translatable JSON.
- Server-side validation through Laravel form requests, surfaced by Inertia `errors`.
- File uploads for logos, photos, and covers via `forceFormData` and `StoresUploadedMedia`.
- Session flash toasts, admin locale switching, and a class-based dark theme that applies only under `/mongla/admin`.

The main UI debt is three parallel design systems living in one Vite app:

1. Admin shell (`admin-*` classes in `resources/css/app.css`, `Components/admin/*`).
2. Public design system (`Components/ui/*`, CSS variables, `navy` / `gold`).
3. Laravel Breeze leftovers (`PrimaryButton`, `TextInput`, `Modal`, `AuthenticatedLayout`, `GuestLayout`) still used by auth and profile.

Index pages are near-copies of each other. Buttons, inputs, errors, cards, and dialogs do not share one component. Profile and auth pages do not use `AdminLayout` and ignore the admin dark theme.

## Architecture

### Backend

| Layer | Location | Role |
| --- | --- | --- |
| HTTP kernel | `bootstrap/app.php` | Web middleware: `SetLocale`, `HandleInertiaRequests`. Inertia error pages for 404 and non-debug 500. |
| Routes | `routes/web.php`, `routes/admin.php`, `routes/auth.php` | Public site, Breeze auth, profile, and admin group. |
| Admin prefix | `config/locales.php` → `mongla` | Mounted as `mongla/admin` with name prefix `admin.` |
| Admin gate | `EnsureAdminAccess` | Requires `view dashboard`. Editors and admins pass. Everyone else gets 403. |
| Admin locale | `SetAdminLocale` | Reads session `admin_locale`, default `my`. Independent of the public locale cookie. |
| Shared props | `HandleInertiaRequests` | `auth.user` (id, name, email, roles, permissions), `flash.success`, `flash.error`, `locale`, `locales`, `seo`. |
| Permissions | `App\Enums\AdminPermission`, Spatie, `RoleSeeder` | `admin` gets every permission. `editor` gets `view dashboard`, `manage news`, `manage articles`. |
| Policies | `app/Policies/*` + `ChecksAdminPermission` | `viewAny` / `create` / `update` / `delete` / `deleteAny` per module. Admin role short-circuits to allow. |
| Lists | `AppliesAdminListQuery`, `FormatsAdminPaginator` | `q`, `sort`, `direction`, 15 per page, `withQueryString()`. Payload shape `{ data, meta, links }`. |
| Writes | `app/Http/Requests/Admin/*` | Form requests. Controllers redirect back to the edit page with `admin.flash.*` translation keys. |
| Uploads | `StoresUploadedMedia` | Public disk `uploads/{directory}`, optional WebP sibling. Omitting the file keeps the stored path. |
| Root view | `resources/views/app.blade.php` | Vite + Ziggy `@routes`. Theme script forces `light` outside `/mongla/admin`. |

Admin route group (`routes/web.php`):

`auth` + `verified` + `SetAdminLocale` + `EnsureAdminAccess`  
prefix `{admin_prefix}/admin`  
name `admin.`

`GET /dashboard` redirects to `/mongla/admin`. `GET /admin/*` redirects to `/mongla/admin/*`. Locale-prefixed `/en|my|zh/admin/*` does the same.

### Frontend

| Piece | Actual state |
| --- | --- |
| Entry | `resources/js/app.jsx`. Inertia `resolvePageComponent` loads `./Pages/**/*.jsx` only. |
| Language | `i18next` + `react-i18next`. Locales: `resources/js/locales/{en,my,zh}.json`. `applyLocale` runs on boot and on Inertia `success`. |
| Theme | `resources/js/lib/theme.js`, `hooks/useTheme.js`. Preference key `eastshan-theme` (`light` / `dark` / `system`). Class `dark` on `<html>` only for admin URLs. |
| Alias | `jsconfig.json` maps `@/*` → `resources/js/*`. Vite does not declare this alias; the project relies on the IDE path and relative imports that already use `@/`. |
| TypeScript | None. No `tsconfig.json`. No `.ts` / `.tsx` pages or components. |
| shadcn/ui | None. No `components.json`, no `components/ui` shadcn primitives, no Radix packages. |
| Tailwind | `tailwind.config.js`, `darkMode: 'class'`, `@tailwindcss/forms`. Tokens in `resources/css/app.css`. |
| Layouts | `AdminLayout` (admin CRUD), `PublicLayout` (site), `GuestLayout` (auth), `AuthenticatedLayout` (profile + unused Breeze dashboard). |
| Page API | Admin pages set `Page.layout = (page) => <AdminLayout>{page}</AdminLayout>` (Inertia persistent layout). |

Ziggy is available (`route()`). Admin links do not use it. They concatenate `adminPrefix` from `resources/js/lib/navigation.js`, which hardcodes `/mongla`. `LanguageSwitcher` posts to the hardcoded path `/mongla/admin/locale`. Those strings must stay aligned with `config('locales.admin_prefix')`.

### Design tokens

Defined on `:root` / `.light` / `.dark` in `resources/css/app.css` and exposed in Tailwind as `bg`, `surface`, `text`, `muted`, `border`, `primary`, `on-primary`, `accent`.

Also present, and used heavily by the admin shell:

- Palette `navy` (`#0a1433` family) and `gold` (`#b8975a` family).
- Fonts: Inter, Playfair Display, Noto Sans Myanmar, Noto Sans SC (Bunny fonts in `app.blade.php`).
- `:lang(my)` raises line-height to 1.75. Admin forms do not otherwise special-case Myanmar or Chinese layout.

Admin-only component classes:

- `.admin-input`, `.admin-label`
- `.admin-button-primary`, `.admin-button-secondary`, `.admin-button-danger`, `.admin-icon-button`
- `.admin-panel`

Public components (`Button`, `Card`, `Badge`, `Container`) use the CSS-variable tokens and are not used inside admin pages.

### What the admin UI does not have

- No shadcn registry, no `cva`, no `tailwind-merge` (public code uses a tiny `cx` helper).
- No React Hook Form, Zod, TanStack Table, Sonner, FullCalendar, date-fns, cmdk, dnd-kit, or react-dropzone.
- No date picker. `published_at` is a native `datetime-local` input.
- No per-row delete button. `DELETE` resource routes exist; the UI only posts `bulk-destroy`.
- No global command palette, notifications center, or drag-and-drop ordering (sort is a numeric `sort_order` field).
- `@tailwindcss/typography` is not installed, but `RichTextEditor` applies `prose` classes. Those classes currently do nothing.

## Layout and navigation

`resources/js/Layouts/AdminLayout.jsx`

- Fixed sidebar, collapsible on `lg+`. Width state is stored in `localStorage` key `eastshan-admin-sidebar`.
- Mobile drawer below `lg`. The same `collapsed` flag hides labels inside the drawer, so a collapsed desktop sidebar also collapses the phone menu.
- Nav items are filtered with `auth.user.permissions`. Active state compares `usePage().url` with `adminHref(href)`.
- Top bar: search (hidden below `md`), `LanguageSwitcher mode="admin"`, `ThemeToggle`, user menu.
- Search always navigates to news if the user has `manage news`, otherwise institutions, with `?q=`. It does not search the module the user is on.
- User menu links to public `/profile` (Breeze `AuthenticatedLayout`) and `POST /logout`.
- `FlashToasts` is mounted once at the layout root and reads shared `flash`.

Sidebar entries, in order:

| Key | Path | Permission |
| --- | --- | --- |
| dashboard | `/admin` | `view dashboard` |
| institutions | `/admin/institutions` | `manage institutions` |
| leaders | `/admin/leaders` | `manage leaders` |
| townships | `/admin/townships` | `manage townships` |
| contentPages | `/admin/content-pages` | `manage content pages` |
| infrastructure | `/admin/infrastructure` | `manage infrastructure` |
| news | `/admin/news` | `manage news` |
| articles | `/admin/articles` | `manage articles` |

`editor` therefore sees Dashboard, News, and Articles only. Quick actions on the dashboard are also permission-filtered and capped at four.

## Forms, tables, dialogs, charts

### Forms

Every admin form uses Inertia `useForm`.

- Institutions, leaders, content pages, and articles submit with `post` + `forceFormData`. Updates send `_method: put` and only attach a file when the value is a `File`. A string path is sent as `null`, and the controller keeps the stored file.
- Townships, infrastructure, and news use `post` / `put` without files.
- Translatable fields are `{ en, my, zh }` objects edited through `LocaleTabs`. Inactive locales stay in React state but unmount, so validation errors on a hidden locale are invisible until that tab is opened.
- `PublishToggle` is a visual checkbox. News maps it to `is_published`, which the controller turns into `published_at` or `null`. Articles map it to `status` `published` or `draft`, which can overwrite `archived` if the toggle is used after the status select.
- Infrastructure `stats` is a comma-separated `key:value` string parsed in the input `onChange`. That parser is part of the current contract.
- Articles include `author_id` in `useForm` but render no author field. Create sends `''`. The request allows `nullable|integer|exists:users,id`, and the controller falls back to the current user only when the key is missing after validation.

There is no client-side schema. All rules live in `app/Http/Requests/Admin/*`.

### Tables

`Components/admin/DataTable.jsx` is the only table.

- Search submits `router.get(endpoint, { ...filters, q, page: 1 })` with `preserveState` and `replace`.
- Sort toggles `sort` + `direction`.
- Row selection is page-local and clears when `rows` change. Bulk delete opens `ConfirmDialog`, then `onBulkDelete(ids)`.
- Pagination is previous/next only, using Laravel's `links.prev` / `links.next` (full URLs that already include the query string).
- Empty state is one translated sentence. No skeleton.
- Cells use `whitespace-nowrap`, so narrow screens scroll horizontally. There is no stacked-card fallback.

Each index page repeats the same `display()` / `renderValue()` helpers for translations, `is_*` pills, and dates. Those pills are raw Tailwind, not `Components/ui/Badge`.

### Dialogs and feedback

- Admin confirm: `ConfirmDialog` (custom overlay, Escape to close, no focus trap, shared `id="confirm-title"`).
- Profile delete: Breeze `Modal` built on `@headlessui/react`.
- Admin toasts: `FlashToasts`, success and error, 5 second auto-dismiss, top-end fixed. Translation keys are resolved with `i18n.exists`.
- Profile save feedback: Headless UI `Transition` (“Saved.”), not toasts.
- Auth status: a green paragraph on the guest card.
- No toast on the public site. No Sonner.

### Charts and dates

- `PublishedChart` is one Recharts `LineChart` of published news + articles for the last 12 months. Data is computed in `DashboardController::publishedPerMonth`.
- Dates in tables and the activity list use `new Date(...).toLocaleDateString(locale)`. There is no `date-fns`.
- No calendar component exists.

## Functional surface that UI work must preserve

Documented in detail in `risks.md`. Short version:

- Prefix `/mongla`, route names `admin.*`, and the Inertia page component names (`Admin/Dashboard`, `Admin/News/Index`, `Admin/News/Form`, and the same pattern for the other modules).
- Permission names and the editor vs admin split.
- List query parameters `q`, `sort`, `direction`, `page`.
- Bulk delete body `{ ids: number[] }` posted to `*/bulk-destroy`.
- Translatable payload keys and file field names (`logo`, `photo`, `cover`).
- Flash keys `admin.flash.created|updated|deleted|bulkDeleted`.
- Admin locale endpoint `POST mongla/admin/locale` with `{ locale }`.
- Profile and auth routes, which are linked from the admin chrome but rendered outside `AdminLayout`.

## Recommended reading order

1. `module-inventory.md` — every page.
2. `existing-components.md` — what to keep, merge, or add.
3. `dependency-audit.md` — what is installed and what the proposed libraries would actually replace.
4. `risks.md` — behavior that a visual refresh can break.
5. `implementation-roadmap.md` — sequence to follow after approval.
