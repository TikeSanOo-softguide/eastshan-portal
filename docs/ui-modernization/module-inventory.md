# Module and page inventory

Every Inertia page under `resources/js/Pages` is listed. Admin routes are mounted at `/mongla/admin` (`config/locales.php`). Paths below are the suffix after that prefix unless noted.

Shared admin layout: `resources/js/Layouts/AdminLayout.jsx`.  
Shared admin list contract: `DataTable` + `router.get` filters + `router.post(.../bulk-destroy)`.  
Shared admin form contract: `useForm` + `LocaleTabs` + Laravel `errors`.

## Admin

### Dashboard

| | |
| --- | --- |
| Page | Dashboard |
| File | `resources/js/Pages/Admin/Dashboard.jsx` |
| Route | `GET /mongla/admin` → `DashboardController` → `Admin/Dashboard` |
| Layout | `AdminLayout` |
| Components | `AdminPageHeader`, `StatCard`, `PublishedChart`, `Link` quick actions, activity list, lucide icons |
| Data | `stats`, `chart`, `activity`, `quickActions`. Controller also sends `meta` (township, page, and infrastructure counts). The page never reads `meta`. |
| Visual | Stat grid is consistent. Chart, quick actions, and activity each draw their own panel instead of one card primitive. Activity dates depend on the browser locale. |
| Responsive | Stats go 1 → 2 → 4 columns. Chart + quick actions stack below `xl`. Chart height is fixed at `h-80`, which is tight on short phones. |
| Functional dependencies | `view dashboard`. Stat and activity links pass through `adminHref`. Quick actions are permission-filtered server-side. Chart series is news + articles, not per-module. |
| Refactor | Use the stat and panel primitives once they exist. Surface or drop `meta`. Do not change the stat keys or hrefs the controller emits. |

### Institutions

| | |
| --- | --- |
| Pages | Index, Create, Edit |
| Files | `Pages/Admin/Institutions/Index.jsx`, `Form.jsx` |
| Routes | resource `admin.institutions` except `show`, plus `POST institutions/bulk-destroy` |
| Layout | `AdminLayout` |
| Index components | `AdminPageHeader`, `DataTable` |
| Columns | name, type, parent, is_active, updated_at, edit |
| Form components | `LocaleTabs`, `FormField` (name, description textarea), slug, type, parent, sort_order, address, phone, email, `ImageUpload` (`logo`), `PublishToggle` bound to `is_active`, `FormActions` |
| Visual | Index matches the other six lists, including the copy-pasted yes/no pill. Form is a single `admin-panel`, max-w-4xl. |
| Responsive | Table scrolls. Form grid is 1 col then 2 at `sm`. |
| Functional dependencies | Permission `manage institutions`. Create/update `POST` with `forceFormData`. Update sends `_method=put`. Logo file is omitted unless the user picks a new `File`. Options: `types`, `parents`. |
| Refactor | Extract the shared index renderer. Keep field names and the file-null behavior. |

### Leaders

| | |
| --- | --- |
| Pages | Index, Create, Edit |
| Files | `Pages/Admin/Leaders/Index.jsx`, `Form.jsx` |
| Routes | resource `admin.leaders` except `show`, plus `POST leaders/bulk-destroy` |
| Layout | `AdminLayout` |
| Columns | name, position, institution, updated_at, edit |
| Form | Locale tabs: name, position, bio. Then institution select, sort_order, `ImageUpload` (`photo`). No publish toggle. |
| Visual | Same list shell. Form max-w-4xl. |
| Responsive | Same table scroll and 2-column form grid. |
| Functional dependencies | `manage leaders`. `forceFormData`. Photo field name `photo`. Options: `institutions`. |
| Refactor | Same index extraction. Do not add a publish flag the API does not accept. |

### Townships

| | |
| --- | --- |
| Pages | Index, Create, Edit |
| Files | `Pages/Admin/Townships/Index.jsx`, `Form.jsx` |
| Routes | resource `admin.townships` except `show`, plus `POST townships/bulk-destroy` |
| Layout | `AdminLayout` |
| Columns | name, slug, population, updated_at, edit |
| Form | Locale tabs: name only. Then slug, population, area_km2, lat, lng, sort_order. No file, no toggle. Submit uses `post` / `put` (not FormData). |
| Visual | Same list shell. Numeric fields are plain `admin-input` with `type="number"`. |
| Responsive | Same as other lists. Six fields wrap in two columns. |
| Functional dependencies | `manage townships`. JSON body, not multipart. |
| Refactor | Low visual risk. Keep numeric step and empty-string handling; Laravel casts these. |

### Content pages

| | |
| --- | --- |
| Pages | Index, Create, Edit |
| Files | `Pages/Admin/ContentPages/Index.jsx`, `Form.jsx` |
| Routes | resource `admin.content-pages` except `show`, plus `POST content-pages/bulk-destroy` |
| Layout | `AdminLayout` |
| Columns | title, section, slug, is_published, updated_at, edit |
| Form | Locale tabs: title + `RichTextEditor` for `body.{locale}`. Section, slug, sort_order. `ImageUpload` (`cover`). `PublishToggle` → `is_published`. Form max-w-5xl. `forceFormData`. |
| Visual | Editor toolbar buttons are smaller and square compared with `admin-button-*`. `prose` classes are inactive without the typography plugin. |
| Responsive | Toolbar wraps. Editor min-height 14rem. Three-column meta row stacks under `sm`. |
| Functional dependencies | `manage content pages`. Body is HTML per locale. Options: `sections`. Cover same null-unless-File rule. |
| Refactor | Highest care of the content forms. Locale tab switches remount the TipTap instance via `value`. Preserve HTML and the cover field name. |

### Infrastructure

| | |
| --- | --- |
| Pages | Index, Create, Edit |
| Files | `Pages/Admin/Infrastructure/Index.jsx`, `Form.jsx` |
| Routes | resource `admin.infrastructure` parameter `infrastructure_item`, except `show`, plus `POST infrastructure/bulk-destroy` |
| Layout | `AdminLayout` |
| Columns | name, category, township, status, year, edit |
| Form | Locale tabs: name. Then township, category, status, year, sort_order, and a single text field that parses `stats` as `key:value` pairs separated by commas. `post` / `put`, no file. |
| Visual | The stats field looks like a normal input but is a custom serializer. Easy to break with a redesigned input that trims or blocks colons. |
| Responsive | Same list and 2-column grid. |
| Functional dependencies | `manage infrastructure`. Options: `townships`, `categories`, `statuses`. Stats object shape is backend-defined. |
| Refactor | Replace the stats string later only with an editor that still submits the same object. Not a first-pass visual swap. |

### News

| | |
| --- | --- |
| Pages | Index, Create, Edit |
| Files | `Pages/Admin/News/Index.jsx`, `Form.jsx` |
| Routes | resource `admin.news` parameter `news_item`, except `show`, plus `POST news/bulk-destroy` |
| Layout | `AdminLayout` |
| Columns | title, category, source_name, is_published, published_at, edit |
| Form | Locale tabs: title, excerpt textarea. Category, source_name, source_url, `published_at` (`datetime-local`). `PublishToggle` → `is_published`. `post` / `put`. |
| Visual | Same list shell. Datetime input inherits `.admin-input` plus browser chrome, which differs from text fields. |
| Responsive | `datetime-local` overflows on very narrow screens inside the 2-column grid. |
| Functional dependencies | `manage news`. Controller sets `published_at` to null when `is_published` is false, even if a datetime is filled. Options: news categories `{ id, name }`. Top-bar search deep-links here when the user can manage news. |
| Refactor | Keep both controls. A date picker must still submit a value Laravel's `date` rule accepts. |

### Articles

| | |
| --- | --- |
| Pages | Index, Create, Edit |
| Files | `Pages/Admin/Articles/Index.jsx`, `Form.jsx` |
| Routes | resource `admin.articles` except `show`, plus `POST articles/bulk-destroy` |
| Layout | `AdminLayout` |
| Columns | title, category, status, author, published_at, edit |
| Form | Locale tabs: title + `RichTextEditor` body. Category, status, slug, published_at. `ImageUpload` (`cover`). `PublishToggle` writes `status` to `published` or `draft` and can clobber `archived`. `author_id` is in form state and is not shown. `forceFormData`. |
| Visual | Status exists twice (select and toggle) with different affordances. Editor same issues as content pages. |
| Responsive | Same as content pages. |
| Functional dependencies | `manage articles`. Status enum is `draft`, `published`, `archived`. Cover field `cover`. Author fallback lives in `ArticleController::payload`. |
| Refactor | Do not remove the status select when restyling the toggle. Decide explicitly whether the toggle may set `archived`. |

### Admin locale (no page)

| | |
| --- | --- |
| Route | `POST /mongla/admin/locale` → `AdminLocaleController` |
| UI | `LanguageSwitcher` with `mode="admin"` in `AdminLayout` |
| Contract | Body `{ locale: en\|my\|zh }`. Session key `admin_locale`. Redirects back. Does not change the public locale cookie. |

## Auth (not in the admin sidebar)

All use `GuestLayout` except where noted. Styling is Breeze gray/white, not `admin-*` or the public token buttons. They are on the way into the admin and must keep working.

| Page | File | Route | Components | Notes |
| --- | --- | --- | --- | --- |
| Login | `Pages/Auth/Login.jsx` | `GET/POST /login` (login throttled 5/min) | `InputLabel`, `TextInput`, `InputError`, `Checkbox`, `PrimaryButton` | Remember me. Link to forgot password and register. |
| Register | `Pages/Auth/Register.jsx` | `GET/POST /register` | same Breeze fields | Open registration still routed. |
| Forgot password | `Pages/Auth/ForgotPassword.jsx` | `GET/POST /forgot-password` | `TextInput`, `InputError`, `PrimaryButton` | No `InputLabel` on the email field (label is missing; placeholder/accessibility gap). |
| Reset password | `Pages/Auth/ResetPassword.jsx` | `GET /reset-password/{token}`, `POST /reset-password` | Breeze fields | Token is a prop. |
| Verify email | `Pages/Auth/VerifyEmail.jsx` | `GET /verify-email`, `POST /email/verification-notification` | `PrimaryButton` | Resend link. Admin routes require `verified`. |
| Confirm password | `Pages/Auth/ConfirmPassword.jsx` | `GET/POST /confirm-password` | Breeze fields | |

Visual: guest card is `max-w-md`, white, no dark mode. Language switcher in the guest header cycles the public locale, not `admin_locale`.

Responsive: card is full width with page padding. Fine on mobile. Logo and indigo focus rings do not match admin navy/gold.

Refactor: restyle with the admin field and button primitives only after auth posts (`/login`, `/register`, `/forgot-password`, `/reset-password`, `/logout`) are proven unchanged.

## Profile and legacy dashboard

| Page | File | Route | Layout | Notes |
| --- | --- | --- | --- | --- |
| Profile | `Pages/Profile/Edit.jsx` | `GET /profile`, `PATCH /profile`, `DELETE /profile` | `AuthenticatedLayout` | Linked from the admin user menu. Three stacked white cards. |
| Update profile | `Pages/Profile/Partials/UpdateProfileInformationForm.jsx` | PATCH | — | Breeze inputs. Headless UI `Transition` for “saved”. |
| Update password | `Pages/Profile/Partials/UpdatePasswordForm.jsx` | `PUT /password` | — | Same pattern. |
| Delete user | `Pages/Profile/Partials/DeleteUserForm.jsx` | DELETE `/profile` | — | `DangerButton` + Headless `Modal` + password confirm. |
| Breeze dashboard | `Pages/Dashboard.jsx` | none. `GET /dashboard` redirects to admin | `AuthenticatedLayout` | Dead page. Still bundled because Inertia globs every page. Do not point the admin dashboard at this file. |

Profile is light-only (`bg-gray-100`, `bg-white`) even when the admin theme is dark. Nav still offers a Dashboard link to `/dashboard`, which immediately redirects.

## Errors

| Page | File | When |
| --- | --- | --- |
| HTTP error | `Pages/Errors/Http.jsx` | Inertia 404, and 500 when `app.debug` is false (`bootstrap/app.php`) |

Not inside `AdminLayout`. A 403 from `EnsureAdminAccess` is Laravel's default response, not this page.

## Public site (out of admin scope, same bundle)

These pages must not be restyled as part of the admin pass. They share Tailwind tokens, `LanguageSwitcher`, lucide, and framer-motion. A reckless global CSS or token change will hit them.

Layout for all of the following is `PublicLayout` unless noted.

| Page | File | Route |
| --- | --- | --- |
| Home | `Pages/Public/Home.jsx` | `GET /` |
| Institutions index | `Pages/Public/Institutions/Index.jsx` | `GET /institutions` |
| Institution | `Pages/Public/Institutions/Show.jsx` | `GET /institutions/{slug}` |
| Leadership | `Pages/Public/Leadership/Index.jsx` | `GET /leadership` |
| About section | `Pages/Public/About/Show.jsx` | `GET /about/{history\|socio-economy\|religion\|customs}` and `GET /heritage` |
| Infrastructure | `Pages/Public/Infrastructure/Index.jsx` | `GET /infrastructure` and `GET /infrastructure/{category}` |
| News | `Pages/Public/News/Index.jsx` | `GET /news` |
| Gallery | `Pages/Public/Gallery/Index.jsx` | `GET /gallery` |
| Articles index | `Pages/Public/Articles/Index.jsx` | `GET /articles`, `GET /articles/{knowledge\|literary\|news}` |
| Article | `Pages/Public/Articles/Show.jsx` | `GET /articles/{category}/{slug}` |
| Search | `Pages/Public/Search/Index.jsx` | `GET /search` |
| Contact | `Pages/Public/Contact/Index.jsx` | `GET/POST /contact` (POST throttled 5/min) |
| Section stub | `Pages/Public/Section.jsx` | Any `config/public_pages.php` path that does not have a dedicated controller. Current config keys all have dedicated routes, so this page is the fallback if a new stub is added. |
| Style guide | `Pages/Public/StyleGuide.jsx` | `GET /style-guide` in `local` only |

Public components used across those pages (not admin): `DesktopNav`, `MobileNav`, `SubmenuTabs`, `TopMarquee`, `SiteFooter`, `PageHero`, `Breadcrumb`, `SearchControl`, `LanguageSwitcher`, `ArticleCard`, `NewsDigestItem`, `Pagination`, `RichText`, `EmptyState`, `ListSkeleton`, `InstitutionTree`, `OrgChart`, `ShareButtons`, `AvailableLocalesNotice`, home sections (`HeroSection`, `FeaturedGrid`, `FeaturedCard`, `LatestNewsGrid`, `LatestFeeds`, `LeadershipCarousel`, `OurLeaders`, `StatsStrip`, `AboutShanState`, `ConnectedToSR4`, `FadeIn`), and `ui/Button`, `ui/Card`, `ui/Badge`, `ui/Container`, `ui/SectionTitle`, `ui/Skeleton`.

## Cross-page inconsistencies

- Seven admin index files duplicate the same helpers and the same edit-link classes.
- Admin buttons are CSS classes. Public buttons are `ui/Button`. Auth buttons are `PrimaryButton` / `SecondaryButton` / `DangerButton`.
- Admin errors are `text-sm text-red-600 dark:text-red-400`. Breeze `InputError` is `text-sm text-red-600` with no dark variant.
- Admin cards are `.admin-panel` or one-off borders. Public cards are `ui/Card`. Profile cards are `bg-white shadow`.
- Status pills inside tables are hand-rolled. `ui/Badge` exists and is unused here.
- `datetime-local` and the TipTap toolbar do not match `.admin-input` / `.admin-button-*`.
- Sidebar collapse state leaks into the mobile drawer.
- Top-bar search is hidden below the `md` breakpoint, while table search remains.
- Profile, auth, and the unused Breeze dashboard do not use admin tokens or dark mode.
- `RichTextEditor` `prose` styles are not backed by a plugin.
- Infrastructure stats and the article status toggle are behaviors hiding inside ordinary-looking controls.
