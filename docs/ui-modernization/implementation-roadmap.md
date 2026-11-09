# Implementation roadmap

Status: proposal only. Phase 0 is this audit. Do not start implementation until the sequence below is approved.

Goal: one admin visual system, same routes, same payloads, same permissions. Public pages stay on `PublicLayout` and are not redesigned here.

## Principles

- Change presentation components before changing page files.
- One module (News) is the pilot. Copy the result to the other six CRUD modules only after News list, create, edit, validation, upload-free submit, publish toggle, and bulk delete still work.
- Do not add TanStack Table, React Hook Form, Zod, Sonner, FullCalendar, cmdk, dnd-kit, motion, or react-dropzone in the visual phases.
- Do not upgrade Inertia, React, Tailwind, or TipTap major versions.
- Do not rename Inertia page paths or PHP route names.
- Keep `adminHref()` and the admin language switcher on the `/mongla` prefix until a dedicated task reads `admin_prefix` from a shared prop. That task is optional and separate because it touches navigation for every module.

## Phase 1 — Admin primitives (no page redesign)

Build on the classes that already exist in `resources/css/app.css`.

1. `AdminButton` wrapping `.admin-button-primary|secondary|danger` and `.admin-icon-button`, with `type`, `disabled`, and an accessible name for icon-only use.
2. `AdminBadge` for the yes/no and published pills now copied in every index.
3. `FormField` improvements that do not change its `name` / `error` contract: optional hint, required marker, same error node for textarea and select.
4. Leave `ui/Button` and Breeze buttons in place. Auth and the public site are not migrated in this phase.
5. Optional and safe: add `@tailwindcss/typography` so `RichTextEditor` `prose` classes take effect. That is the only dependency this roadmap wants, and only if the editor preview looks unfinished without it.

Exit check: Story-free manual pass on one form and one table using the new primitives beside the old class names. No controller edits.

## Phase 2 — Shell

`AdminLayout` only.

- Keep permission filtering, `adminHref`, flash mount, theme toggle, and `LanguageSwitcher mode="admin"`.
- Stop applying the desktop collapsed flag to the mobile drawer.
- Show a search field on small screens or document that table search is the mobile search. Do not change the search target rule (news if permitted, else institutions) in this phase.
- Replace the user popover styling with the same panel/button primitives. Logout remains `router.post` to `/logout`.
- Profile link stays `/profile`.

Exit check: editor account sees only Dashboard, News, Articles. Admin sees all eight links. Collapse, reload, and mobile drawer all show labels. Dark, light, and system still follow `eastshan-theme`. Locale cycle still posts to `/mongla/admin/locale`.

## Phase 3 — Data table and index consolidation

1. Improve `DataTable` visually (toolbar, row hover, empty state, sticky header if it does not break horizontal scroll). Keep `router.get` parameters and the `{ ids }` bulk-delete callback.
2. Extract the duplicated index helpers (translated label, boolean badge, date, edit link) so the seven index files become column definitions plus a collection prop.
3. Pilot on News. Then Institutions, Leaders, Townships, Content pages, Infrastructure, Articles.

Exit check for each module:

- Search `q` survives sort and pagination.
- Sort keys still match the controller whitelist.
- Bulk delete confirms, posts `ids`, and shows `admin.flash.bulkDeleted`.
- Edit link still goes to `/{id}/edit`.
- Editor cannot open institution URLs from the UI (direct URL still 403 from the policy).

Do not switch the table to client-side pagination.

## Phase 4 — Forms

Order:

1. Townships (no file, no rich text, no toggle).
2. Infrastructure (preserve the `stats` parser exactly; only restyle the input).
3. News (`datetime-local` + `is_published`).
4. Leaders and Institutions (file upload).
5. Articles and content pages (TipTap + file + publish).

For every form:

- Keep `useForm` field names, `LocaleTabs` locales, and `FormActions` destinations.
- File modules stay `post` + `forceFormData` + `_method` on update.
- Non-file modules stay `put` / `post`.
- Existing images stay in place when the user does not pick a new file.
- Server errors for `field.locale` still render.

Article status toggle and hidden `author_id` stay as they are. Call them out in the PR rather than changing them.

Exit check: create, update, failed validation (including a non-active locale), and cancel for the pilot, then for each module.

## Phase 5 — Dashboard, dialog, toasts

- Restyle `StatCard`, `PublishedChart`, quick actions, and activity with the panel primitive. Same props from `DashboardController`.
- `ConfirmDialog`: add a focus trap and a described-by id without changing `onConfirm` / `onClose`.
- `FlashToasts`: keep the 5 second dismiss, the two flash keys, and i18n key resolution. Position so the toast is not covered by the sticky header.

No new chart series. No command palette.

## Phase 6 — Auth and profile alignment (separate approval)

These pages are outside the admin shell and use Breeze components.

- Restyle `GuestLayout`, login, forgot password, reset, verify, confirm, and register with admin field/button primitives.
- Restyle profile cards. The delete flow can keep Headless `Modal` or move to `ConfirmDialog`, but the password confirmation and `DELETE /profile` must stay.
- Decide whether profile should adopt `AdminLayout` and the dark theme. Default recommendation: restyle in place, keep `AuthenticatedLayout`, so public-auth URLs do not gain the admin sidebar.
- Leave `Pages/Dashboard.jsx` unused, or delete it only in a PR that confirms no `Inertia::render('Dashboard')` remains (there is none today).

## Phase 7 — Hardening

- Run `php artisan test` (especially `AdminAccessTest`, `ProfileTest`, locale tests, auth tests).
- Manual matrix: admin and editor, `en` / `my` / `zh`, light and dark, desktop and a 390px viewport.
- Modules to click through: dashboard, one list, one create, one failed validation, one upload edit, one bulk delete, locale switch, logout, profile password update.
- Public home, news, and contact spot-check to confirm tokens and `LanguageSwitcher` public mode still work.

## Explicitly later, not part of the skin

- Reading `admin_prefix` from Inertia shared props instead of hardcoding `/mongla`.
- Per-row delete (routes already exist).
- Removing a stored image.
- Replacing infrastructure stats text with structured inputs.
- Article `archived` vs the publish toggle.
- Author picker.
- Client-side validation.
- Tailwind 4, Inertia 2, React 19, TypeScript, shadcn migration.
- Drag-and-drop ordering, calendar, command palette.

## Suggested PR split

| PR | Contents |
| --- | --- |
| 1 | Primitives only (`AdminButton`, `AdminBadge`, `FormField` hints) |
| 2 | `AdminLayout` responsive and visual |
| 3 | `DataTable` + News index |
| 4 | Remaining indexes |
| 5 | Simple forms (townships, infrastructure, news) |
| 6 | Upload and rich-text forms |
| 7 | Dashboard, dialog, toasts |
| 8 | Auth and profile, only if phase 6 is approved |

Each PR should be revertable without a migration or a route change.
