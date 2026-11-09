# Dependency audit

Inspected `package.json`, `package-lock.json`, and `composer.json`. Nothing was installed or removed.

Frontend package manager: npm. Lockfile versions below are the installed versions, which are newer than some of the semver ranges in `package.json`.

## npm dependencies (runtime)

| Package | Range | Installed | Used by | Verdict |
| --- | --- | --- | --- | --- |
| `@tiptap/pm` | ^3.31.4 | (with TipTap 3.31) | `RichTextEditor` via TipTap | Keep. Peer of the editor. |
| `@tiptap/react` | ^3.31.4 | 3.31.4 | `Components/admin/RichTextEditor.jsx` | Keep. |
| `@tiptap/starter-kit` | ^3.32.0 | 3.32 line | `RichTextEditor` | Keep. Range is slightly ahead of `@tiptap/react`'s range; both resolve to v3. Align ranges later, do not mix v2 and v3. |
| `dompurify` | ^3.4.17 | 3.4.17 | `resources/js/lib/sanitizeHtml.js` (public HTML) | Keep. Public rich text. Not used by the admin editor. |
| `framer-motion` | ^14.1.0 | 14.1.0 | Public layout, home, gallery, institutions, org chart. Not used in admin. | Keep for the public site. Do not add `motion` as a second animation package. |
| `i18next` | ^26.4.4 | 26.4.4 | `lib/i18n.js` | Keep. |
| `lucide-react` | ^1.55.0 | 1.55.0 | Admin and public icons | Keep. Already the icon system. |
| `react-i18next` | ^17.0.16 | (lock, matches i18next 26) | All translated pages | Keep. |
| `recharts` | ^3.10.1 | 3.10.1 | `PublishedChart` only | Keep. Vite splits it into `admin-charts`. |

## npm devDependencies

| Package | Range | Installed | Used | Verdict |
| --- | --- | --- | --- | --- |
| `@headlessui/react` | ^2.0.0 | 2.2.10 | `Modal`, `Dropdown`, profile “saved” transitions | Keep while profile and Breeze nav remain. Not used by admin CRUD. |
| `@inertiajs/react` | ^1.0.0 | 1.3.0 | App entry, every page | Keep. Inertia 2 is a separate upgrade, not part of a skin change. |
| `@tailwindcss/forms` | ^0.5.3 | 0.5.x | `tailwind.config.js` plugins | Keep. It restyles native checkboxes, selects, and datetime inputs. New fields must be checked against it. |
| `@vitejs/plugin-react` | ^4.2.0 | 4.x | `vite.config.js` | Keep. |
| `autoprefixer` | ^10.4.12 | 10.x | PostCSS | Keep. |
| `axios` | ^1.7.4 | 1.7+ | `resources/js/bootstrap.js` sets `window.axios` only | Scaffolding. No feature calls it. Do not remove during UI work; Breeze and future XHR helpers expect it. |
| `concurrently` | ^9.0.1 | 9.x | `composer dev` runs `npx concurrently` | Keep. |
| `laravel-vite-plugin` | ^1.2.0 | 1.x | Vite + Inertia page helper | Keep. |
| `postcss` | ^8.4.31 | 8.x | Tailwind pipeline | Keep. |
| `prettier` | ^3.9.10 | 3.9+ | Configured (`.prettierrc.json`). No format script in `package.json`. | Keep. Not a UI runtime. |
| `react` / `react-dom` | ^18.2.0 | 18.3.1 | App | Keep. React 19 is out of scope. |
| `tailwindcss` | ^3.2.1 | 3.4.19 | All styling | Keep on v3. Tailwind v4 is a config rewrite, not a prerequisite for this refresh. |
| `vite` | ^6.0.11 | 6.4.4 | Bundler. Manual chunks for Recharts and TipTap. | Keep. |

## Not installed (evaluated, do not add in phase 0)

| Library | Suitability for this codebase |
| --- | --- |
| `lucide-react` | Already installed and used. No action. |
| `motion` / `motion/react` | `framer-motion` 14 is already the animation library, and only the public site imports it. Adding `motion` would duplicate it. Admin does not need page transitions for a dashboard refresh. |
| FullCalendar | No calendar UI and no event resource. News and articles store a single `published_at`. A calendar would be a new product feature, not a replacement. Skip. |
| Recharts | Already installed. One line chart. Sufficient. Do not add a second chart library. |
| TanStack Table | `DataTable` is a thin Inertia list (server sort, server search, 15 rows). TanStack Table helps when sorting, filtering, and column state move to the client. That would fight `AppliesAdminListQuery`. Skip unless a later phase deliberately makes tables client-driven. |
| React Hook Form | Forms are Inertia `useForm` objects posted to Laravel. RHF would sit beside that and can drop `_method`, file objects, and nested `name.en` keys if wired carelessly. The win (client schemas) is real but the migration risk is high. Do not adopt in the visual phase. |
| Zod | No TypeScript and no client parser. Zod without RHF only helps if a specific field (infrastructure `stats`, article status) needs a shared parser. Optional later, not a foundation. |
| Sonner | `FlashToasts` already renders the only two flash channels. Sonner is justified only if non-redirect feedback becomes a requirement. Replacing `FlashToasts` with Sonner is a behavior change (stacking, duration, screen-reader live region) and needs a regression pass. Prefer extending `FlashToasts` first. |
| `date-fns` | Dates are formatted with `toLocaleDateString(locale)` and submitted with `datetime-local`. `date-fns` is useful if a custom picker is approved. It is not required to restyle the native input. Locale-aware formatting already comes from the `Intl` via `locale` (`en`, `my`, `zh`). |
| `cmdk` | No command palette. The top-bar search is a single-module `q` query. `cmdk` would be a new feature. Skip for the skin. |
| `@dnd-kit` | Order is a numeric `sort_order` field. Drag-and-drop would need a new endpoint. Skip. |
| `react-dropzone` | `ImageUpload` is one file, click to select, `accept` images. Dropzone adds drag-and-drop and rejection messages. Reasonable later, and only inside `ImageUpload`, so callers stay on `onChange(file \| null)`. Not required to reskin the control. |

## PHP packages that the UI depends on

| Package | Role for the UI |
| --- | --- |
| `laravel/framework` ^11.31 | Routing, validation, pagination, storage |
| `inertiajs/inertia-laravel` ^1 | Page responses and shared props. Stay on the v1 protocol that `@inertiajs/react` 1.3 speaks. |
| `spatie/laravel-permission` ^6 | Roles and permissions rendered in the sidebar |
| `spatie/laravel-translatable` ^6 | `{en,my,zh}` fields |
| `tightenco/ziggy` ^2 | `route()` for Breeze layouts. Admin links do not use Ziggy today. |
| `laravel/sanctum` ^4 | Installed. Admin UI uses session auth, not Sanctum tokens. |
| `stevebauman/purify` ^6 | Server HTML cleaning for rich text. The editor must keep sending HTML, not Markdown, unless the purifier config is updated in a later, separate change. |
| `laravel/breeze` ^2 (dev) | Source of auth/profile components. Already published into the repo. |

## Duplicates

- Animation: one library (`framer-motion`). Do not add `motion`.
- Charts: one library (`recharts`).
- Icons: one library (`lucide-react`) plus one inline SVG.
- Dialogs: Headless UI and a custom dialog. That is a component duplicate, not a package duplicate.
- HTTP: Inertia for navigation and `axios` on `window` unused by features.

## Unused or idle

- `axios`: imported only to set defaults in `bootstrap.js`.
- `Pages/Dashboard.jsx`: no route renders it.
- `AuthenticatedLayout` dashboard nav item: `/dashboard` redirects to admin.
- Public `ui/Button`, `ui/Card`, `ui/Badge`: unused by admin, used or available for the public site. Not unused packages.

## Outdated relative to a greenfield stack (do not upgrade in this phase)

These are current enough for the app that exists. Upgrading them is a separate project:

- React 18 while 19 is current
- Inertia Laravel/React 1 while Inertia 2 exists
- Tailwind 3.4 while Tailwind 4 exists
- No TypeScript

`package.json` ranges such as `tailwindcss: ^3.2.1` and `vite: ^6.0.11` are loose but the lockfile is on 3.4.19 and 6.4.4. Do not refresh the lockfile as part of UI work.

## Missing libraries that would actually help (only after approval)

None are required to modernize the admin skin.

Optional, in order of usefulness:

1. `@tailwindcss/typography` — makes the existing `prose` classes in `RichTextEditor` do something. Small, local, no API change.
2. Nothing else until a phase explicitly needs a date picker, toasts outside redirects, or drag-and-drop upload.

Explicitly not missing: shadcn, TanStack Table, RHF, Zod, FullCalendar, cmdk, dnd-kit, date-fns, Sonner, motion. Each would add a second way to do something the app already does.
