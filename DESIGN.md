# InternStack design system

Light theme, modelled on the DocuHealth-V2 structure. Tokens and text roles live in
`app/globals.css`; components never use hex values or ad-hoc font sizes.

## Folders

```
app/
  components/ui/        Primitives: button, input, textarea, select, field, badge, card,
                        dialog, sheet, dropdown-menu, tabs, spinner, misc (Skeleton, Progress,
                        Avatar, Separator). Low level, no app knowledge.
  components/           App-level shared blocks: data-table, stat-card (StatCard, StatGrid),
                        status-pill (StatusPill / StatusBadge), empty-state, modal,
                        action-dialogs (ConfirmModal, SuccessModal, FailureModal),
                        page-header (PageHeader, Toolbar), logo.
  components/dashboard/ The dashboard shell: sidebar, header, search.
  features/landing/     Marketing pages: motion helpers (Reveal, RevealGroup, RevealItem,
                        CountUp, LandingMotion), primitives (Container, Eyebrow, Highlight,
                        SectionHeading, liftOnHover), navbar, hero, sections, footer.
  features/auth/        Auth layout and pieces shared by the auth pages.
  lib/utils.ts          `cn()` — clsx + tailwind-merge that knows the `type-*` roles.
```

Imports use the `@/app/...` alias, never `../../`.

## Colors (Tailwind classes)

| Use                    | Class                                                        |
| ---------------------- | ------------------------------------------------------------ |
| Page background        | `bg-background` (= `bg-surface`, warm off-white)             |
| Cards, popovers        | `bg-card` + `border border-line` + `shadow-card`             |
| Inset panel, table head| `bg-surface-2` / `bg-surface`                                |
| Headings               | `text-fg-heading` (applied to h1–h6 automatically)           |
| Body text              | `text-fg-body`                                               |
| Captions, meta         | `text-fg-caption`                                            |
| Borders / dividers     | `border-line`, `bg-divider`                                  |
| Brand (navy)           | `bg-brand`, `hover:bg-brand-hover`, tint `bg-brand-50`/`-100`|
| Accent (amber)         | `bg-amber`, `text-amber-700` on `bg-amber-50`                |
| Status                 | `{success,warning,error,info,purple}-{100,500,700}`          |

Status: `-100` = tint background, `-500` = main/icon, `-700` = text on the tint.
Navy is the primary action color; amber is for highlights, the hero mark and one accent CTA.

## Text roles

Use exactly one `type-*` class per piece of text plus a color class. Don't mix
`text-sm font-bold leading-*`.

| Class                | Use                                   |
| -------------------- | ------------------------------------- |
| `type-hero`          | Landing hero (regular weight; `<strong>` for bold words) |
| `type-display`       | Big headline on inner pages           |
| `type-numeral`       | The big cut-off numbers in “Why us”   |
| `type-section`       | Marketing section heading             |
| `type-h1`            | Dashboard page title                  |
| `type-h2`            | Auth page title, big card title       |
| `type-h3`            | Card / dialog title                   |
| `type-h4`            | Small block title                     |
| `type-title`         | Marketing card title                  |
| `type-stat` / `-lg`  | Numbers                               |
| `type-lead`          | Paragraph under a heading             |
| `type-body`          | Default body                          |
| `type-body-sm`       | Most dashboard text                   |
| `type-body-sm-medium` / `-semibold` | Emphasised small text  |
| `type-button`        | Button labels (Button sets it)        |
| `type-caption` / `-medium` | Meta, hints, badges             |
| `type-label`         | Uppercase eyebrow / column head       |

## Components

- `Button` — variants `default` (navy), `accent` (amber), `outline`, `secondary`, `ghost`,
  `destructive`, `destructive-soft`, `link`; sizes `sm`, `default`, `lg`, `icon`, `icon-sm`;
  `loading` shows a spinner; `asChild` wraps a `Link`.
- Forms: `<Field label hint error required htmlFor>` around `Input` (`icon`, `trailing`),
  `Textarea`, `Select` (native; `options`, `placeholder`).
- `Card` (+ `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`);
  `interactive` lifts on hover.
- `Badge tone=...` and `StatusPill status=...` for API statuses.
- `Modal` for forms/details (title, description, `footer` for buttons); `ConfirmModal`,
  `SuccessModal`, `FailureModal` for single-purpose dialogs.
- `DataTable` — table on desktop, cards on phones; `toolbar` slot; pagination.
- `PageHeader` (eyebrow, title, description, actions) at the top of every dashboard page.
- `StatGrid` + `StatCard` for headline numbers; `EmptyState`; `Skeleton`; `Progress`; `Avatar`.
- `Tabs` — segmented control with a sliding indicator (`tabs`, `activeTab`, `onChange`).

## Motion

- Section tops use `SectionIntro` (plain label with a short rule, heading, paragraph) — not pill eyebrows.
- Marketing: wrap content in `Reveal` / `RevealGroup` + `RevealItem` (scroll-triggered,
  once, respects reduced motion). `immediate` for above-the-fold content.
- Dashboards: keep it quiet — `PageHeader` and `StatCard` fade in; lists use skeletons;
  hover lifts on clickable cards. Use the `ease = [0.22, 1, 0.36, 1]` curve.

## Layout

- Marketing content width: `Container` (max-w-7xl, 16/24/32px gutters).
- Dashboard pages: `<div className="flex flex-col gap-6">` with `PageHeader` first.
- Radius is sharp (`--radius: 0.5rem`): controls `rounded-xl` (11px), cards `rounded-2xl` (14px). Avoid `rounded-3xl` and `rounded-[2rem]`; pills (`rounded-full`) are for buttons and the navbar only.
- Shadows are light: prefer a `border-line` hairline; `shadow-card` is barely there, `shadow-lift` for floating cards, `shadow-pop` for dialogs only.
- No gradients, blurred colour washes or glow. Pop comes from flat blocks of amber/navy, line-art SVG (corner arcs, grid lines, hand-drawn underline/arrow) and real UI mock-ups.
- Every page must work at 375px wide with no horizontal scroll.
