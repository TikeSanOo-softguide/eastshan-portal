# Risks and behavior that must not change

This is the safety list for a later UI pass. Breaking any item changes a workflow, a permission, or stored content even if the screen looks better.

## Routing and navigation

- Admin URL prefix is `/mongla` (`config/locales.php` `admin_prefix`). JavaScript hardcodes the same prefix in `adminHref()` and in `LanguageSwitcher` (`/mongla/admin/locale`). A visual refactor that “cleans up” those strings without reading the config will 404.
- Inertia component names are the contract with controllers, for example `Admin/News/Index` and `Admin/News/Form`. Renaming files breaks `Inertia::render`.
- Resource routes omit `show`. Do not add a show page that the controller does not render.
- Infrastructure parameter is `infrastructure_item`. News parameter is `news_item`. Generated URLs and form actions must keep using the id (`/mongla/admin/news/{id}`), not a slug.
- `GET /dashboard` and `GET /admin/*` are redirects. `Pages/Dashboard.jsx` is unused. Do not wire the sidebar to that page.
- Logout is `POST /logout` from the admin user menu and from `AuthenticatedLayout`. It must stay a POST with the Inertia/Laravel CSRF header.
- Profile is `GET /profile` on `AuthenticatedLayout`, linked from the admin menu. Moving it into `AdminLayout` is a product change: dark theme, nav, and the delete modal all shift. Do that only as an explicit step.
- Guest auth routes stay public and throttled (`login` and `forgot-password` / `reset` as defined in `routes/auth.php`).
- 404 (and production 500) render `Errors/Http`. 403 from `EnsureAdminAccess` does not. Do not assume every failure hits `FlashToasts`.

## Auth, roles, permissions

Shared on every Inertia response:

```text
auth.user.{id,name,email,roles,permissions}
```

Permission strings (Spatie, exact text):

- `view dashboard`
- `manage institutions`
- `manage leaders`
- `manage townships`
- `manage content pages`
- `manage infrastructure`
- `manage news`
- `manage articles`

`editor` receives only `view dashboard`, `manage news`, `manage articles` (`AdminPermission::forEditor`). The sidebar hides other links. The server still authorizes every action. Hiding a link is not the security boundary. Do not render create/edit actions for a module the user cannot access, and do not remove the server checks.

Admin role short-circuits policies in `ChecksAdminPermission`. Dashboard stats change shape for non-admins (news/articles instead of institutions/leaders). The dashboard must keep reading `stats[]` from the server rather than hard-coding four cards.

`verified` middleware wraps the admin group. An unverified user never reaches `AdminLayout`.

## List, filter, pagination

`AppliesAdminListQuery` + `FormatsAdminPaginator`:

- Query keys: `q`, `sort`, `direction` (`asc` or anything else treated as `desc`), `page`.
- Paginator: 15 per page, `withQueryString()`, so prev/next URLs include the current search and sort.
- Response: `{ data, meta: { current_page, last_page, per_page, total, from, to }, links: { first, last, prev, next } }`.
- `DataTable` merges `meta` and `links` into `pagination`. Renaming `prev` / `next` / `from` / `to` / `total` breaks the footer.
- Search and sort call `router.get` with `preserveState: true` and `replace: true`. Bulk delete calls `router.post(url, { ids }, { preserveScroll: true })`.
- Sortable keys are per controller (for example news: `title`, `published_at`, `updated_at`). The column `key` must stay one of those names. A prettier column id that does not match the whitelist is silently ignored and the default sort returns.
- Selection is client-only. Ids posted to `bulk-destroy` must be the numeric primary keys already on each row (`row.id`).
- There is no per-row delete in the UI. `destroy` routes exist and tests or future links may call them. Do not remove those routes while restyling, and do not add a single-delete button that skips `ConfirmDialog` and the policy.

## Form posts

| Module | Create | Update | Content type | File field | Special fields |
| --- | --- | --- | --- | --- | --- |
| Institutions | POST | POST + `_method=put` | multipart | `logo` | `name`, `description` objects; `is_active` boolean; `parent_id` |
| Leaders | POST | POST + `_method=put` | multipart | `photo` | `name`, `position`, `bio`; `institution_id` |
| Townships | POST | PUT | urlencoded | — | `name` object; numbers may be empty strings |
| Content pages | POST | POST + `_method=put` | multipart | `cover` | `title`, `body` HTML; `is_published`; `section`; `slug` |
| Infrastructure | POST | PUT | urlencoded | — | `name` object; `stats` object built from `key:value` text |
| News | POST | PUT | urlencoded | — | `title`, `excerpt`; `is_published`; `published_at`; `category_id` |
| Articles | POST | POST + `_method=put` | multipart | `cover` | `title`, `body` HTML; `status`; `published_at`; `category`; `slug`; `author_id` |

Rules that are easy to break while swapping components:

- When the existing image is a string URL/path, the form sends `null` for that file and the controller keeps the stored path (`StoresUploadedMedia`). A new upload widget that always appends the preview URL as a string will wipe or fail validation.
- The remove button only clears a newly chosen `File`. Users cannot clear a stored image from the current UI. Adding a “remove existing” control requires a backend flag that does not exist today. Do not invent one silently.
- Accepted types in the widget: jpeg, png, webp, gif. Request rules also cap size (articles cover `max:4096` kilobytes). The widget does not pre-check size.
- Translatable keys are `en`, `my`, `zh`. Validation errors arrive as `name.en`, `body.my`, and so on. `FormField` looks up both dotted names and nested objects. A field that drops the `name` prop will not show the server error.
- `LocaleTabs` default to English. Data for the other two locales must remain in `useForm` state while their inputs are unmounted.
- News: `is_published` false forces `published_at` to null on the server.
- Articles: status enum is `draft`, `published`, `archived`. The toggle only writes `published` or `draft`. Restyling it as a pure “published” switch keeps that bug. Fixing it is a behavior change and needs its own decision.
- Articles: `author_id` is submitted from hidden form state (`''` on create). Do not drop it and do not start sending the logged-in user’s id from the client unless the request rules are reviewed. The controller already assigns the current user when the validated value is absent.
- Infrastructure `stats` parsing (`comma` + `key:value`) is the entire editor. A text input that trims on blur or blocks `:` will save `{}`.
- Rich text is HTML cleaned by `stevebauman/purify` on the server. Do not switch the editor to Markdown.
- Successful creates and updates redirect to the edit route with flash `admin.flash.created` or `admin.flash.updated`. Deletes redirect to the index with `admin.flash.deleted` or `admin.flash.bulkDeleted`. `FlashToasts` translates those keys. Replacing the redirect with a client-only success state will skip the toast and the edit-page reload that brings back canonical server data.
- Slugs are required and unique on the modules that have them (`alpha_dash` on articles). The UI does not auto-slug. Do not add auto-slug unless product asks; it changes what gets stored.

## Locale and theme

- Public locale: session + `locale` cookie, switched via `GET /locale/{locale}`.
- Admin locale: session `admin_locale` only, switched via `POST /mongla/admin/locale`. Default `my`.
- `LanguageSwitcher` in the admin must keep `mode="admin"`. The public mode would send the user through `/locale/...` and can drop them out of the admin prefix.
- Dark class is applied only when the path matches `/mongla/admin`. `app.blade.php` forces `light` on every other path, including profile and auth. Token changes are fine. Removing that guard will dark-theme the public site whenever an admin preference is `dark`.
- Theme storage key is `eastshan-theme`. Sidebar key is `eastshan-admin-sidebar`. Renaming them resets every user’s preference.

## i18n

Copy lives in `resources/js/locales/{en,my,zh}.json` under `admin.*`, `common.*`, and `nav.*`. Flash messages from the server are translation keys, not English sentences. A toast redesign must keep calling `i18n.exists` before printing the flash string.

Myanmar (`lang=my`) sets a taller line-height on all descendants. Components that assume 16px line boxes will clip.

## Uploads and public files

Stored under `storage` disk `public`, directory `uploads/{institutions|leaders|articles|...}` (controllers pass the directory). A WebP sibling may be written. Replacing the upload component must still submit a real `File` under the existing field name.

## Charts and dashboard data

`chart[]` items are `{ month, label, total }` for 12 months. `PublishedChart` plots `label` and `total`. `activity[]` items are `{ type, title, href, at }` with hrefs like `/admin/news/{id}/edit` that the page passes through `adminHref`. `quickActions[]` are `{ label, href }` already filtered.

`meta` is unused. Wiring it up is safe. Removing it from the controller is a backend change and out of scope for a skin.

## Public site coupling

Admin and public share `resources/css/app.css`, Tailwind theme, and lucide. Editing `.admin-*` is contained. Editing `:root` tokens, `navy`, `gold`, or base `html` styles changes the public site. `framer-motion` is public-only; deleting it while “cleaning admin dependencies” breaks the homepage.

## Test surface

Feature tests cover auth, profile, locale, and public pages (`tests/Feature`). Admin UI has less direct coverage than the public site. A refactor of shared helpers (`navigation.js`, `app.css`, `LanguageSwitcher`, `HandleInertiaRequests`) can fail `LocaleTest`, `LocaleSeparationTest`, `ProfileTest`, and `AdminAccessTest` without any admin screenshot looking wrong.

`AdminAccessTest` is the permission regression to run after any nav or route-link change.

## Known sharp edges (do not “fix” inside a visual PR unless called out)

- Mobile sidebar hides labels when the desktop sidebar is collapsed.
- Top search ignores the current module.
- Hidden locale tabs hide validation errors.
- Article publish toggle can clear `archived`.
- `author_id` is posted as an empty string on create.
- TipTap `prose` classes do nothing.
- `ConfirmDialog` has no focus trap.
- Index pages can drift because they are copied seven times.
- Profile is a different visual system reached from the admin chrome.
- `Pages/Dashboard.jsx` is dead code still in the bundle.
