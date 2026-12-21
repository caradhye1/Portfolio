# Component reference

**Yonder** components are CSS classes defined in `design-system.html`. Copy the class and its structure —
do not re-derive the styling. **Portfolio** components are React in `src/components/`; read the component
before reusing it.

Full rendered reference: open `design-system.html`, or grep it for `PAGE: BUTTONS`, `PAGE: CHIPS` etc.

---

## Yonder

### Button — `.btn`

Base: `inline-flex`, `gap 6px`, `radius 9px`, `padding 9px 18px`, 13px/700, `transition: all var(--e)`,
`border: none`, `cursor: pointer`.

| Variant | Class | Fill | Hover |
|---|---|---|---|
| Primary | `.btn-p` | `gradient.action-primary` + `shadow.action-rest`, white text | `shadow.action-hover` + `translateY(-1px)` |
| Outline | `.btn-o` | white, `brand.primary` text, 1.5px `brand.primary-selected-surface` border | `brand.primary-hover-surface` background |
| Tonal | `.btn-tonal` | `brand.primary-hover-surface`, `brand.primary` text, no border | `brand.primary-selected-surface` |
| Danger | `.btn-danger` | `impact.high-surface`, `impact.high` text, 1.5px `#fca5a5` border | — |
| Disabled | `.btn-d` | `neutral.100`, `neutral.400` text, `cursor: not-allowed` | none |

Modifiers: `.btn-sm` (`padding 6px 12px`, 11px, `radius 7px`) · `.btn-full` (100% width, centred).

- One `.btn-p` per screen, maximum.
- `.btn-d` always pairs with a reason the user can read — a tooltip or adjacent text.
- `.btn-sm` is ~24px tall, below the 44px touch target. Desktop only.
- **No loading state exists in the system.** If a flow needs one, say so and ask.
- Destructive → `.btn-danger`. Never a saturated `impact.high` fill.

### Impact badge — `.imp`

`inline-flex`, `gap 4px`, `padding 3px 10px`, `radius 20px`, 11px/700, white text.
`.imp-h` red · `.imp-m` amber · `.imp-l` blue.

Always carries a text label ("High Impact") — colour alone is not sufficient.

### Trajectory pill — `.traj`

`padding 3px 10px`, `radius 20px`, 11px/700, `trajectory.surface` background, `trajectory.text` text and icon.

### Status badge — `.sbadge`

`padding 3px 10px`, `radius 20px`, 11px/700.
`.s-act` green on `status.active-surface` · `.s-arc` `neutral.500` on `neutral.100` ·
`.s-dft` amber on `impact.moderate-surface`.

### Faction type tag — `.faction-type`

10px/700, uppercase, `letter-spacing .04em`, `padding 2px 8px`, `radius 20px`.
`.ft-adv` `#dc2626` on `#fee2e2` · `.ft-susp` `#b45309` on amber surface ·
`.ft-aln` green on green surface · `.ft-neut` `neutral.500` on `neutral.100`.

### Chip — `.chip`

1.5px `border.default`, white, `neutral.600` text, `radius 20px`, `padding 5px 13px`, 12px/600, pointer.
hover → border and text become `brand.primary`.
`.on` → filled `brand.primary`, white text.
Impact-scoped on-states: `.chip-hi.on` red · `.chip-md.on` amber · `.chip-lo.on` blue.

### Narrative card — `.nc`

```
.nc  (position: relative if flagged)
├── .nc-flagged         absolute left strip, red, 10px/700, radius 0 10px 10px 0
├── .nc-top             title + trailing badge, space-between, gap 8, mb 8
│   └── .nc-title       card-title role, text.strong, line-height 1.35
├── .nc-badges          impact + trajectory pills, gap 6, wrap, mb 9
├── .nc-factions        .nc-fac labels (11px/600, faction.label), gap 6, wrap, mb 9
├── .nc-tweet           12px, text.secondary, lh 1.55, pb 10, border-bottom border.subtle
└── .nc-foot            pt 10, gap 10
    ├── .nc-ina-lbl     10px/600 text.muted
    └── .nc-ina-bar     4px track, border.subtle, radius 2
        └── .nc-ina-fill  gradient.inauthenticity-bar
```

White, `radius.card`, `padding 16px 18px`, `shadow.card-rest`, 1px `border.card`.
hover → `shadow.card-hover` + `translateY(-1px)`.

- Do not nest `.nc` inside `.nc`.
- `.nc-flagged` needs `position: relative` on the card or it escapes.
- **No empty state exists** for "no narratives". Ask before inventing one.

### Faction avatar — `.fav`

38×38, `radius.lg` (10px), white 12px/800 initials, `flex-shrink: 0`.
`.fav-adv` / `.fav-susp` / `.fav-aln` / `.fav-neut` apply the four avatar gradients. Never a flat fill.

### Form group — `.fg`

```
.fg  (column, gap 5, mb 14)
├── label       12px/700, text.label
├── input | select | textarea
└── .fg-hint 11px text.muted   |   .fg-err 11px impact.high
```

Controls: 1.5px `border.default`, `radius 9px`, `padding 9px 13px`, 13px, `text.primary`, white,
`outline: none`, transition on border-colour and box-shadow.

**Focus is mandatory and already defined:** `border-color: brand.primary` + `shadow.focus-ring`.
`outline: none` here is only legal because that replacement exists — never strip one without the other.

`.error` → red border · `.success` → green border · `textarea` → `resize: vertical`, `min-height 72px`.

**No loading or read-only input state exists.** Ask before inventing one.

### Sidebar nav item — `.sbn-item`

Column, `align-items: center`, `gap 3`, `padding 7px 0`, full width, no border, transparent background.
`.sbn-ico` 34×34 `radius.lg` well, 18px stroke-2 icon. `.sbn-lbl` 9.5px/600, `letter-spacing .02em`.
Default `text.muted`; `.on` → `brand.primary` text with `brand.primary-selected-surface` filling the well.
Container `.sbn-demo-wrap` is 72px wide (`layout.sidebar-width`), white, `radius 14px`, `shadow.card-rest`.

### Convo card — `.convo-card`

Row, `gap 12`, `padding 14px 16px`, white, `radius.lg`, 1.5px `border.default`.
hover → `border.card`-ish purple border + `shadow.card-rest`.
`.convo-ic` 36×36 `radius 9px`, `brand.primary-hover-surface` background, `brand.primary` icon.
`.convo-title` 13px/700 `text.strong` · `.convo-meta` 11px `text.muted`.

### Callout — `.callout`

`brand.primary-hover-surface` background, 3px left border `brand.primary`,
`radius 0 10px 10px 0`, `padding 12px 16px`, 13px `text.label`, lh 1.6. `strong` inside goes `brand.primary`.

### State pills — `.state-pill`

Documentation-only device for showing interaction states:
`.enabled` · `.hovered` · `.focused` (with a 0.2-alpha focus ring) · `.pressed` · `.disabled` (opacity .4).
Use these when documenting a component, not in product UI.

### Utilities

`.flex` (row, centre, gap 10, wrap) · `.flex-col` (column, gap 10) ·
`.mt4/8/12/16/24` · `.mb8/16/24` · `.divider` (1px `border.subtle`, `margin 28px 0`) ·
`.label` (11px/700 uppercase `.06em` `text.muted`, mb 8).

---

## Yonder components that do NOT exist

Say so and ask rather than building one:

- Modal / dialog — `radius.panel` 14px is specified for one, but no component is defined
- Toast or notification
- Table component (the docs use a bare `.spec-table` for documentation only)
- Dropdown / select menu beyond a native `select`
- Date picker
- Pagination
- Tooltip
- Any loading, skeleton or empty state, for any component

---

## Portfolio — `src/components/`

Each is a `.jsx` + `.css` pair. Page sections, not primitives:

`Advisors` · `Brands` · `CareerTransition` · `CaseStudy` · `Contact` · `CtaBanner` · `CV` · `Doodles` ·
`Footer` · `Hero` · `HighStakes` · `HowWeAddValue` · `HumanAdvice` · `Navbar` · `OurThinking` ·
`Photography` · `PortraitSvg` · `Pricing` · `Projects` · `Recommendations` · `Research` ·
`TacticalGuidance` · `TrustedBy`

`src/admin/` holds the inline editor: `AdminBar` · `AdminLogin` · `AdminContext` · `EditableText` ·
`EditableImage` · `useAdminContent` · `adminApi`.

**Rules here:**
- Copy and content come from `server/data/*.json` via the admin layer — never hardcode site copy into JSX.
- Editable regions use `EditableText` / `EditableImage`; don't bypass them with raw markup.
- There is no shared primitive layer (no `Button`, no `Card`). If you need one in more than two places,
  propose adding it rather than copying styles a third time.
- A new content JSON file must also be added to the `prebuild` list in `package.json`.
