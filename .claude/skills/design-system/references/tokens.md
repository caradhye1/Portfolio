# Token roles — both systems

Machine-readable source: `design/tokens.json`. This file is the human/agent lookup: role → value → legacy
variable → when to use it. **Use the role name in new code.** In a file that already uses the legacy variable,
keep the legacy variable.

---

## Yonder (`yonder.*`) — Heebo, purple

### Brand / action

| Role | Value | Legacy | Use only for |
|---|---|---|---|
| `brand.primary` | `#7c3aed` | `--p` | primary actions, active nav, focus rings, links, interactive chips |
| `brand.primary-pressed` | `#6d28d9` | `--pd` | button gradient end, pressed state |
| `brand.primary-selected-surface` | `#ede9fe` | `--pl` | active sidebar background, chip on-state |
| `brand.primary-hover-surface` | `#f5f3ff` | `--pp` | hover backgrounds, tonal button, callouts |

One primary-gradient button per screen, maximum.

### Impact — RESERVED

Never for unrelated UI. An analyst must read saturated red as High impact without thinking.

| Role | Value | Legacy | Use |
|---|---|---|---|
| `impact.high` | `#ef4444` | `--red` | High impact badge, flagged strip |
| `impact.high-surface` | `#fee2e2` | `--red-bg` | High impact chip background, `.btn-danger` fill |
| `impact.moderate` | `#d97706` | `--amber` | Moderate impact badge, draft status |
| `impact.moderate-surface` | `#fef3c7` | `--amber-bg` | Moderate chip background |
| `impact.low` | `#2563eb` | `--blue` | Low impact badge |
| `impact.low-surface` | `#dbeafe` | `--blue-bg` | Low chip background |

### Trajectory, faction, status

| Role | Value | Legacy | Use |
|---|---|---|---|
| `trajectory.surface` | `#eaf4fe` | `--traj-bg` | trajectory pill background |
| `trajectory.text` | `#4a90c4` | `--traj-txt` | trajectory pill text and icon |
| `faction.label` | `#b39ddb` | `--faction-c` | **measured 2.40:1 on white — fails AA and the 3:1 allowance.** Used at 11px. Any use is a finding. |
| `status.active` | `#16a34a` | `--green` | active conversation |
| `status.active-surface` | `#dcfce7` | `--green-bg` | active badge background |
| `status.archived` | `#6b7280` | `--g500` | archived conversation |
| `status.draft` | `#d97706` | `--amber` | draft conversation |

### Text

| Role | Value | Legacy | Use |
|---|---|---|---|
| `text.primary` | `#111827` | `--g900` | headings, display, input text |
| `text.strong` | `#1f2937` | `--g800` | card titles |
| `text.label` | `#374151` | `--g700` | form labels |
| `text.body` | `#4b5563` | `--g600` | body copy |
| `text.secondary` | `#6b7280` | `--g500` | supporting copy, tweet text |
| `text.muted` | `#9ca3af` | `--g400` | metadata, hints, micro labels, disabled text |

### Surface / border

| Role | Value | Legacy | Use |
|---|---|---|---|
| `surface.app` | radial gradient (pink→lavender) | `--bg` | **content area only** — nav and sidebar sit on white |
| `surface.raised` | `#ffffff` | — | cards, panels, nav, inputs |
| `surface.sunken` | `#f9fafb` | `--g50` | icon tiles, inset wells |
| `border.default` | `#e5e7eb` | `--g200` | inputs, chips, convo cards |
| `border.subtle` | `#f3f4f6` | `--g100` | dividers, table rows, progress track |
| `border.card` | `rgba(220,200,245,.25)` | — | the purple hairline on narrative cards |

`neutral.50`…`neutral.900` is the raw ramp (1:1 with Tailwind gray). Prefer the roles above; reach for the
ramp only when no role fits, and say so.

### Gradients

`action-primary` `135deg #9f67fa → #6d28d9` · `inauthenticity-bar` `90deg #a78bfa → #7c3aed` ·
`avatar-adversarial` `135deg #f87171 → #dc2626` · `avatar-suspicious` `135deg #fbbf24 → #d97706` ·
`avatar-aligned` `135deg #86efac → #16a34a` · `avatar-neutral` `135deg #93c5fd → #2563eb` ·
`avatar-user` `135deg #a78bfa → #7c3aed`.

App background: `radial-gradient(ellipse at 20% 20%, #fce7f3 0%, #f0e4ff 35%, #e2d4f5 65%, #cdb6ec 100%)`.

Avatars are **never** a flat fill.

### Type

| Role | Size | Weight | Letter-spacing | Line-height |
|---|---|---|---|---|
| `display` | 36px | 900 | -0.6px | 1.1 |
| `heading-1` | 22px | 800 | -0.3px | 1.2 |
| `heading-2` | 16px | 700 | 0 | 1.3 |
| `card-title` | 13.5px | 700 | 0 | 1.35 |
| `body` | 13px | 400 | 0 | 1.7 |
| `label` | 11px | 600 | 0.06em | 1.4, uppercase |
| `micro` | 10px | 700 | 0.08em | 1.3, uppercase |

### Radius · shadow · space · layout · motion

**Radius:** `sm` 7 · `md` 9 · `lg` 10 · `card` 12 (`--card-r`) · `panel` 14 · `pill` 20 · `full` 50%.

**Shadow:** `card-rest` `0 1px 3px rgba(80,0,120,.06), 0 4px 16px rgba(80,0,120,.07)` (`--card-shadow`) ·
`card-hover` `0 4px 8px rgba(80,0,120,.09), 0 8px 28px rgba(80,0,120,.12)` (`--card-shadow-hover`) ·
`action-rest` `0 3px 10px rgba(124,58,237,.3)` · `action-hover` `0 5px 18px rgba(124,58,237,.42)` ·
`focus-ring` `0 0 0 3px rgba(124,58,237,.12)`.

**Space:** 2 · 4 · 6 · 8 · 10 · 12 · 16 · 18 · 20 · 24 · 28 · 32. Reconstructed from usage, not declared.

**Layout:** sidebar 72 · top nav 52 · drawer 320 · card padding `16px 18px` · panel padding `20px 24px` ·
card gap in a stack 12.
*Conflict:* `design-system.html` `:root` also declares `--nav-w: 268px` and `--top-h: 56px` — those are the
documentation site's own chrome, not the product's. See `design/REFERENCE.md`.

**Motion:** `duration-standard` 180ms (`--e`, written `.18s ease`) · `duration-drawer` 260ms ·
`lift` `translateY(-1px)`, always paired with the hover shadow.

### Undeclared values in circulation

These appear in `design-system.html` but are not tokens. Do not introduce them anywhere new without asking:
`#9f67fa` (gradient starts only) · `#fca5a5` (`.btn-danger` border only) · `#dc2626` (flagged strip,
adversarial faction, adversarial avatar gradient) · `#b45309` (suspicious faction text) ·
`#15803d` / `#dc2626` (do/don't check and cross icons in the docs).

---

## Portfolio (`portfolio.*`) — Geist, indigo + yellow

Already role-named; the role *is* the CSS variable.

**Colour:** `--color-bg` #fff · `--color-bg-dark` #111 · `--color-bg-cream` #f5f3ee ·
`--color-bg-cream2` #f0ede6 · `--color-text` #111 · `--color-text-light` #555 · `--color-text-muted` #767676 ·
`--color-border` #e9eaeb · `--color-border-dark` #111 · `--color-accent-blue` #6366F1 ·
`--color-accent-blue-hover` #4F46E5 · `--color-accent-blue-light` rgba(99,102,241,.08) ·
`--color-accent-yellow` #F5C518 · `--color-accent-yellow-light` rgba(245,197,24,.12).

**Font:** `--font-primary` Geist · `--font-mono` SF Mono / Fira Code.

**Type:** `--text-xs` 12 · `sm` 14 · `base` 16 · `md` 18 · `lg` 20 · `xl` 24 · `2xl` 32 · `3xl` 40 ·
`4xl` 56 · `5xl` 72.

**Space:** `--space-1` 4 · `2` 8 · `3` 12 · `4` 16 · `5` 24 · `6` 32 · `7` 48 · `8` 64 · `9` 96 · `10` 128.

**Layout:** `--nav-height` 88 (→64 at ≤768) · `--container-max` 1920 ·
`--container-padding` 208 (→32 at ≤1024, →24 at ≤768).

**Known drift:** `.btn-outline:hover` hardcodes `#FFC934`, close to but not equal to `--color-accent-yellow`.
`.section-title` uses `clamp(28px, 3.5vw, 56px)`, outside the `--text-*` scale. Both are open questions in
`design/REFERENCE.md` — don't copy either pattern into new code.
