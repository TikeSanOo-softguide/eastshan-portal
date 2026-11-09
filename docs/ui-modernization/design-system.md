# Eastshan admin design system

Phase 1 tokens for the admin at `/mongla/admin`. Public pages keep the existing `:root` palette (`navy`, `gold`, and the original surface tokens). Do not point public components at `admin-*` classes.

Source files:

- `resources/css/admin-tokens.css` — raw CSS variables
- `tailwind.config.js` — Tailwind names for those variables
- `resources/css/app.css` — admin component classes
- `resources/js/lib/theme.js` and `resources/views/app.blade.php` — when the admin palette is active

## Color

Values are stored as `R G B` channels so Tailwind can add opacity (`bg-primary/30`).

### Light (`html.admin-theme`)

| Token | Hex | Tailwind |
| --- | --- | --- |
| Primary | `#173236` | `bg-primary`, `text-primary`, `border-primary` |
| Primary hover | `#21474C` | `hover:bg-primary-hover` |
| Text on primary | `#FFFFFF` | `text-on-primary` |
| Page background | `#F5F7F8` | `bg-bg` |
| Card | `#FFFFFF` | `bg-surface` |
| Secondary surface | `#F8FAFA` | `bg-surface-muted` |
| Border | `#E5E9E9` | `border-border` |
| Primary text | `#172525` | `text-text` |
| Secondary text | `#687777` | `text-muted` |
| Success | `#16A36A` | `text-success`, `bg-success` |
| Warning | `#E99A27` | `text-warning` |
| Danger | `#DC4545` | `text-danger`, `bg-danger` |
| Danger hover | `#C33B3B` | `hover:bg-danger-hover` |
| Info | `#3978D5` | `text-info` |
| Focus | `#173236` | `outline-focus`, `ring-focus` |
| Sidebar | `#173236` | `bg-sidebar` |
| Sidebar icon/label | `#BAC9C9` | `text-sidebar-muted` |

### Dark (`html.admin-theme.dark`)

Same names, tuned so text and buttons stay readable on dark surfaces. The sidebar stays in the `#173236` family (`#0A1213`) instead of the old navy palette.

| Token | Hex |
| --- | --- |
| Page background | `#0E1718` |
| Card | `#172122` |
| Secondary surface | `#1E2A2C` |
| Border | `#2C3C3E` |
| Primary text | `#F4F7F7` |
| Secondary text | `#9FB0B0` |
| Primary button | `#2A6A72` |
| Primary hover | `#348088` |
| Focus | `#7EB8BE` |
| Sidebar | `#0A1213` |
| Success | `#3CBB84` |
| Warning | `#E8A84A` |
| Danger | `#E56B6B` |
| Info | `#6B9BE0` |

Status colors also exist on `:root` at the light hex values, so a utility used before the admin class resolves still has a color. They do not replace `--primary` on the public site.

## Typography

Latin UI text uses Inter. Myanmar and Chinese keep the existing locale fonts (`Noto Sans Myanmar`, `Noto Sans SC`) from `app.css`. Do not force Inter onto `lang=my` or `lang=zh`.

| Role | Size | Line height | Class | Weight |
| --- | --- | --- | --- | --- |
| Page title | 24px | 32px | `text-heading-1` | `font-semibold` |
| Section title | 16px | 24px | `text-heading-2` | `font-semibold` |
| Body | 14px | 22px | `text-body` | normal |
| Label | 14px | 20px | `text-label` | `font-medium` |
| Table cell | 14px | 20px | `text-table` | normal |
| Table header, caption | 12px | 16px | `text-caption` | header is `font-semibold uppercase tracking-wide` |
| Helper and error | 12px | 18px | `text-helper` | normal |

Metric numbers on stat cards stay `text-3xl font-semibold`. That is the only display size in the admin.

## Spacing

The Tailwind 4px scale is unchanged, so public layouts do not shift. Use these steps in admin work:

| Step | Pixels | Typical use |
| --- | --- | --- |
| 1 | 4 | Icon gap, tight stacks |
| 2 | 8 | Inline control gaps |
| 3 | 12 | Input padding, compact stacks |
| 4 | 16 | Page padding on small screens, table cells |
| 5 | 20 | Card padding (`.admin-panel`) |
| 6 | 24 | Section gap, page padding from `sm` |
| 8 | 32 | Page padding from `lg`, large section gap |

Control height stays 44px (`min-h-11`).

## Radius

| Token | Value | Class |
| --- | --- | --- |
| Control | 8px | `rounded-control` |
| Card | 12px | `rounded-card` |
| Pill | full | `rounded-pill` |

## Shadow

| Token | Use |
| --- | --- |
| `shadow-card` | Cards, tables, stat tiles. One soft layer, no colored glow. |
| `shadow-popover` | Menus and toasts. |
| `shadow-overlay` | Confirm dialog. |

Flat sections (the page itself, the sticky header) use a border and no shadow.

## Breakpoints

Tailwind defaults. Do not add or rename them.

| Name | Min width | Admin use today |
| --- | --- | --- |
| default | 0 | Single column, table scrolls |
| `sm` | 640px | Form grids, page padding |
| `md` | 768px | Top-bar search |
| `lg` | 1024px | Fixed sidebar |
| `xl` | 1280px | Dashboard chart beside quick actions |
| `2xl` | 1536px | Unused by the admin |

## Focus, hover, disabled

- Keyboard focus: 2px `outline-focus`, 2px offset. Inputs use a `focus` border and ring.
- Hover: primary buttons move to `primary-hover`. Secondary buttons and rows move to `surface-muted`. Danger buttons move to `danger-hover`.
- Disabled: `opacity-60` and `cursor-not-allowed`. Do not change the label to a fake success state.
- Pressed navigation in the sidebar: `bg-white/15` on the sidebar color, white text.
- Native checkboxes and datetime fields use `accent-color` from the admin theme (`#173236` in light, `#7EB8BE` in dark).

## Motion

| Token | Value | Class |
| --- | --- | --- |
| Fast | 120ms | `duration-fast` |
| Base | 200ms | `duration-base` |
| Slow | 320ms | `duration-slow` |
| Standard ease | `cubic-bezier(0.2, 0, 0, 1)` | `ease-standard` |

Use fast for hover and toggles. Use base for the sidebar width. Do not add bounce, overshoot, or page-transition libraries. Respect `prefers-reduced-motion` on the public site; admin transitions are opacity and color only, short enough that a further reduction is optional.

## Light and dark

Unchanged product rules:

- Preference key remains `eastshan-theme` (`light`, `dark`, `system`).
- `applyThemeClass` still forces `light` off `/mongla/admin`, and now also removes `admin-theme`.
- On admin URLs the root element gets `admin-theme` plus `light` or `dark`.
- The inline script in `app.blade.php` sets `admin-theme` before paint so the first admin frame is not the public navy palette.
- Public `:root` / `.light` colors are not replaced.

## Icons

`lucide-react` only. Do not add another icon package.

| Size | Pixels | Class | Use |
| --- | --- | --- | --- |
| sm | 16 | `size-4` | Inside buttons, table actions, toasts |
| md | 20 | `size-5` | Sidebar, stat cards, section headings |
| lg | 24 | `size-6` | Empty upload target |

| State | Color |
| --- | --- |
| Default | `text-muted` or `currentColor` when the parent already sets color |
| Sidebar default | `text-sidebar-muted` |
| Active / on brand | `text-white` or `text-on-primary` |
| Emphasis | `text-primary` |
| Disabled | parent `disabled:opacity-60` |
| Success | `text-success` |
| Warning | `text-warning` |
| Danger | `text-danger` |
| Info | `text-info` |

Stroke stays at Lucide’s default 2px. Do not fill icons.

## Cards

Every admin card uses the same surface:

- Background `bg-surface` (`#FFFFFF` in light)
- Border `border-border`
- Radius `rounded-card` (12px)
- Padding 20px (`p-5`)
- Shadow `shadow-card`
- No gradient, no tinted card background, no gold or navy border

Shared class: `.admin-panel`. Tables and stat cards use the same border, radius, and shadow even when they are not `.admin-panel`.

## What this phase did not do

- No new routes, form fields, or API payloads.
- Auth, profile, and the public site still use their existing components.
- Index pages still duplicate their column setup. They only share badge and row-action classes.
- `@tailwindcss/typography` is still not installed. The editor `prose` classes remain inactive.
