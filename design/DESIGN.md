# Design Contract

**Owner:** Chinmay · **Last reviewed:** 2026-10-25 · **Token source of truth:** `design/tokens.json`

Rules here are binding. Observations that are *not yet* rules live in [REFERENCE.md](REFERENCE.md).
If this file and the code disagree, this file wins — and the disagreement is a bug to report, not to silently fix.

---

## 0. Two systems. Pick one, never mix.

| | **Portfolio** | **Yonder** |
|---|---|---|
| Styles | this website — `src/**` | client-work prototypes and case-study artifacts |
| Implemented in | `src/index.css` `:root` | `design-system.html` `:root` |
| Typeface | Geist | Heebo |
| Brand colour | indigo `#6366F1` + yellow `#F5C518` | purple `#7c3aed` |
| Token namespace | `portfolio.*` in `design/tokens.json` | `yonder.*` in `design/tokens.json` |
| Applies to | `src/components/`, `src/pages/`, `src/admin/` | `*.html` prototypes at the repo root, `prototypes/**` |

**Rule:** a single file uses exactly one system. Never import Heebo into the portfolio, never use
`--color-accent-blue` in a Yonder prototype. If you are unsure which system a file belongs to, **ask** —
the two palettes are visually close enough that the mistake survives review.

---

## 1. Yonder — colour by role

Use the role name from `design/tokens.json`. When editing a file that already uses the abbreviated legacy
variables (`--p`, `--g500`), keep them — they are recorded under `$extensions.legacyVar`. Do not introduce
new abbreviated names.

### Brand / action
| Role | Value | Use only for |
|---|---|---|
| `brand.primary` | `#7c3aed` | primary actions, active nav, focus rings, links, interactive chips |
| `brand.primary-pressed` | `#6d28d9` | button gradient end, pressed state |
| `brand.primary-selected-surface` | `#ede9fe` | active sidebar background, chip on-state |
| `brand.primary-hover-surface` | `#f5f3ff` | hover backgrounds, tonal button, callouts |

**Rule:** one primary-gradient button per screen, maximum. A second one means the hierarchy is wrong — flag it.

### Impact — the reserved system
`impact.high` (red) · `impact.moderate` (amber) · `impact.low` (blue), each with a `-surface` variant.

**Rule — the most important one in this file:** red, amber and blue are reserved for narrative impact level.
Never use them for unrelated UI. A destructive action uses `.btn-danger` (red *on a red surface*, bordered),
not the saturated impact red. An analyst who sees saturated red anywhere must be able to read it as
High impact without thinking.

### Status, trajectory, faction
- `status.active` / `.archived` / `.draft` + surfaces — conversation state badges only.
- `trajectory.surface` + `trajectory.text` — the trajectory pill only.
- `faction.label` `#b39ddb` — **measured 2.40:1 on white. Fails AA, and fails the 3:1 large-text allowance
  too.** It is currently used at 11px in `.nc-fac`. Treat any use as a finding and never as the only carrier
  of meaning. See §6.

### Text, surface, border
`text.primary` (#111827 headings) · `text.strong` (#1f2937 card titles) · `text.label` (#374151 form labels) ·
`text.body` (#4b5563) · `text.secondary` (#6b7280) · `text.muted` (#9ca3af metadata, hints, disabled).

`surface.app` is the radial gradient — **content area only.** Sidebar and top nav sit on white.
`surface.raised` #fff for cards, panels, inputs. `surface.sunken` #f9fafb for icon tiles and wells.

`border.default` #e5e7eb (inputs, chips) · `border.subtle` #f3f4f6 (dividers, rows) ·
`border.card` rgba(220,200,245,.25) — the purple hairline on narrative cards.

Prefer these roles over the raw `neutral.*` ramp. Reach for the ramp only when no role fits, and say so.

---

## 2. Yonder — type scale

Seven roles. Each is a fixed size / weight / letter-spacing / line-height quadruple. **Never mix them ad-hoc.**

| Role | Size | Weight | Letter-spacing | Line-height |
|---|---|---|---|---|
| `display` | 36px | 900 | -0.6px | 1.1 |
| `heading-1` | 22px | 800 | -0.3px | 1.2 |
| `heading-2` | 16px | 700 | 0 | 1.3 |
| `card-title` | 13.5px | 700 | 0 | 1.35 |
| `body` | 13px | 400 | 0 | 1.7 |
| `label` | 11px | 600 | 0.06em | 1.4, uppercase |
| `micro` | 10px | 700 | 0.08em | 1.3, uppercase |

**Rules:**
- `display` appears once per screen, at most.
- Any section with heading + body + metadata uses **three distinct roles**. Same size for all three is a defect —
  it destroys scanability, which is the whole job of these screens.
- Heebo only. No fallback stack that changes metrics. Weights 300–900 available.

---

## 3. Yonder — radius, shadow, spacing, layout

**Radius** — scales with component size, nothing off this scale:
`sm 7px` small button · `md 9px` input/button · `lg 10px` nav icon/convo card · `card 12px` all cards ·
`panel 14px` panel/modal · `pill 20px` badge/chip · `full 50%` avatar.

**Shadow** — purple undertone `rgba(80,0,120,…)`, never gray. Three levels:
`card-rest` · `card-hover` (always with `translateY(-1px)`) · `action-rest` / `action-hover` for the primary
button glow · `focus-ring` `0 0 0 3px rgba(124,58,237,.12)` on inputs.

**Spacing** — 2 · 4 · 6 · 8 · 10 · 12 · 16 · 18 · 20 · 24 · 28 · 32 px. No value between these steps.
This scale was derived from usage, not declared — see REFERENCE.md before treating it as settled.

**Layout** — sidebar 72px · top nav 52px · drawer 320px · card padding `16px 18px` ·
panel padding `20px 24px` · card gap in a stack 12px.

---

## 4. Yonder — component anatomy and states

Every component below is defined in `design-system.html`. Reuse its class; extending is fine, a lookalike is a defect.

### Button — `.btn`
Base: inline-flex, gap 6px, radius 9px, padding `9px 18px`, 13px/700, `transition: all var(--e)`.

| Variant | Class | Fill | Notes |
|---|---|---|---|
| Primary | `.btn-p` | `gradient.action-primary` + `shadow.action-rest` | hover: `shadow.action-hover` + `translateY(-1px)`. One per screen. |
| Outline | `.btn-o` | white, 1.5px `brand.primary-selected-surface` border | hover: `brand.primary-hover-surface` background |
| Tonal | `.btn-tonal` | `brand.primary-hover-surface`, no border | hover: `brand.primary-selected-surface` |
| Danger | `.btn-danger` | `impact.high-surface` + red text + `#fca5a5` border | destructive actions. **Not** saturated impact red. |
| Disabled | `.btn-d` | `neutral.100` + `neutral.400` text | `cursor: not-allowed`. Always pair with a reason. |

Sizes: default, and `.btn-sm` (padding `6px 12px`, 11px, radius 7px). `.btn-full` for full width.

### Badges and pills
- `.imp` + `.imp-h` / `.imp-m` / `.imp-l` — impact. Saturated fill, white text, radius 20px, 11px/700.
- `.traj` — trajectory pill, `trajectory.surface` + `trajectory.text`.
- `.sbadge` + `.s-act` / `.s-arc` / `.s-dft` — conversation status, tinted surface + matching text.
- `.faction-type` + `.ft-adv` / `.ft-susp` / `.ft-aln` / `.ft-neut` — 10px/700, uppercase, `letter-spacing .04em`.

### Chip — `.chip`
1.5px `border.default`, white, `neutral.600` text, radius 20px, 12px/600.
hover → border and text go `brand.primary`. `.on` → filled `brand.primary`, white text.
Impact-scoped variants `.chip-hi.on` / `.chip-md.on` / `.chip-lo.on` fill with the matching impact colour.

### Narrative card — `.nc`
Anatomy: `.nc-top` (title + badges) → `.nc-badges` → `.nc-factions` → `.nc-tweet` (bottom-bordered) →
`.nc-foot` (inauthenticity label + bar).
White, `radius.card`, padding `16px 18px`, `shadow.card-rest`, 1px `border.card`.
hover → `shadow.card-hover` + `translateY(-1px)`.
`.nc-flagged` is an absolutely positioned left strip — requires `position: relative` on the card.

**Rule:** do not nest a `.nc` inside a `.nc`.

### Faction avatar — `.fav`
38×38, `radius.lg`, white 12px/800 initials, one of the four avatar gradients. Never a flat fill.

### Form group — `.fg`
`label` 12px/700 `text.label` → control → `.fg-hint` 11px `text.muted` or `.fg-err` 11px red.
Controls: 1.5px `border.default`, radius 9px, padding `9px 13px`, 13px.
**Focus is mandatory:** `border-color: brand.primary` + `shadow.focus-ring`. `.error` / `.success` swap the border.
`textarea` is `resize: vertical`, min-height 72px.

### Nav
Sidebar item `.sbn-item`: 34px `radius.lg` icon well, 9.5px/600 label, `text.muted` → `brand.primary` when `.on`,
with `brand.primary-selected-surface` filling the icon well.

---

## 5. Motion

- Standard transition `180ms ease` on colour, background, border, box-shadow, transform. One value, everywhere.
- Hover lift is `translateY(-1px)` on cards and primary buttons, **always paired** with the hover shadow.
- Drawers slide from the right: `translateX(100%)` → `0`, 260ms ease.
- Never animate `width`, `height`, `top` or `left`. Use `transform`.
- **Required:** honour `prefers-reduced-motion: reduce` by collapsing durations to `0.01ms`, not by removing
  the state change. *Not currently implemented anywhere in this repo — see REFERENCE.md.*

---

## 6. Accessibility bar — non-negotiable

- Text contrast ≥ 4.5:1. Large text (≥24px, or ≥18.66px bold) and UI borders ≥ 3:1. (WCAG 2.1 AA.)

  **The ratios printed in `design-system.html` are wrong.** Measured with
  `node scripts/check-contrast.mjs`, 10 of 17 shipped pairs fail at the size they are actually used.
  Measured values, not the documented ones, are authoritative:

  | Pair | Measured | Doc claims | At | Verdict |
  |---|---|---|---|---|
  | `brand.primary` on white | **5.70** | 6.2 | 13px | pass |
  | `text.body` on white | 7.56 | — | 13px | pass |
  | `text.secondary` on white | 4.83 | — | 12px | pass |
  | white on `impact.low` | 5.17 | — | 11px bold | pass |
  | white on `impact.high` | **3.76** | 4.6 | 11px bold | **fail** |
  | white on `impact.moderate` | 3.19 | — | 11px bold | **fail** |
  | `impact.high` on its surface (`.btn-danger`) | 3.08 | — | 13px bold | **fail** |
  | `impact.moderate` on its surface (`.s-dft`) | 2.86 | — | 11px bold | **fail** |
  | `status.active` on its surface (`.s-act`) | 3.00 | — | 11px bold | **fail** |
  | `trajectory.text` on its surface | 3.10 | — | 11px bold | **fail** |
  | `status.archived` on its surface (`.s-arc`) | 4.39 | — | 11px bold | **fail** |
  | `text.muted` on white | **2.54** | — | 10px | **fail** |
  | `faction.label` on white | **2.40** | 2.9 | 11px | **fail** |
  | portfolio `action.primary` on white | 4.47 | — | 16px | **fail** (marginal) |
  | portfolio `text.muted` on white | 4.54 | — | 12px | pass (was 3.54 at `#888888`; `#767676` since 2026-12-19) |

  **Binding rule until these are resolved:** do not reproduce a failing pair in new work. Where the system
  gives you no compliant alternative — the badge set is the main case — say so and ask rather than shipping it
  silently. The 11px badges are the biggest single problem: every one of them is small text by WCAG's
  definition, so the 3:1 allowance does not apply.
- `faction.label` `#b39ddb` is 2.40:1 on white. It needs ≥18.66px bold to reach even the 3:1 allowance,
  and it is currently used at 11px. Treat any use of it as a finding.
- Focus is always visible. `outline: none` without a replacement indicator is a defect.
  The replacement is `shadow.focus-ring` plus a border colour change.
- Every interactive element reachable and operable by keyboard, in visual order.
- Status is never carried by colour alone — pair it with text or an icon. The impact badges already do;
  keep it that way.
- Touch targets ≥ 44×44 px at mobile widths. Note `.btn-sm` at `6px 12px` is below this — it is desktop-only.
- Every form control has a programmatically associated `label`.
- Semantic elements: `button` for actions, `a` for navigation, real `label`/`input` pairs, `table` for tabular
  data. No `div` with a click handler.

---

## 7. Decision log

Append-only. Claude may add rows marked `PROPOSED`; only a human promotes them to approved.

| Date | Owner | Status | Decision | Reason |
|---|---|---|---|---|
| 2026-10-25 | Chinmay | approved | Red/amber/blue reserved exclusively for narrative impact | Analysts rely on colour memory to scan cards; reuse breaks it |
| 2026-10-25 | Chinmay | approved | `faction.label` is restricted | Fails AA on white — measured 2.40:1, not the 2.9:1 the docs claim |
| 2026-10-25 | Chinmay | approved | One typeface per system: Geist for the portfolio, Heebo for Yonder | The two systems must stay visually separable |
| 2026-10-25 | Claude | **PROPOSED** | Yonder spacing scale is 2/4/6/8/10/12/16/18/20/24/28/32 | Derived from observed usage in `design-system.html`; never declared as tokens |
| 2026-10-25 | Claude | **PROPOSED** | Resolve the sidebar/top-nav dimension conflict in favour of 72px/52px | `:root` says `--nav-w:268px; --top-h:56px`, the spec table says 72px/52px — see REFERENCE.md |
| 2026-11-10 | Claude | **PROPOSED** | Badge text is white **or** `text.primary`, whichever passes on that fill — not "always white". Fixes `.imp-h` (4.71) and `.imp-m` (5.57) with **no fill changes** | At amber's hue, any fill dark enough for white 11px text reads brown. See [proposals/2026-11-contrast-fixes.md](proposals/2026-11-contrast-fixes.md) §1 |
| 2026-11-10 | Claude | **PROPOSED** | Snap every failing tinted-surface badge text to the Tailwind `-700` shade; surfaces unchanged | The system already claims a Tailwind mapping and already uses amber-700 for `.ft-susp` — the only tag that passes. Proposal §2 |
| 2026-11-10 | Claude | **PROPOSED** | Retire `text.muted` `#9ca3af` as a *text* role → use `text.secondary`; keep it for disabled (WCAG 1.4.3 exempt) and decorative use only | No third compliant gray text tier on white exists. Proposal §3 |
| 2026-11-10 | Claude | **PROPOSED** | Retire `faction.label` `#b39ddb` as a *text* role → use `text.secondary` | 2.40:1, and any compliant version collides with brand purple. Faction identity already rides on the avatar gradient and `.faction-type`. Proposal §3 |
| 2026-12-19 | Claude | **PROPOSED** | Portfolio highlight color is yellow `#F5C518`, used only as a mark (underline, highlight band), never as text or a sole state signal. Indigo `#6366F1` is retired as the portfolio brand color | The live site uses no indigo anywhere; yellow is what visitors see. Yellow on white is 1.63:1, so selection must also be carried by text color — applied to the case-study tabs |
| 2026-12-19 | Claude | **PROPOSED** | Portfolio `text.muted` changes from `#888888` (3.54:1) to `#767676` (4.54:1) | Brings the last failing portfolio gray text pair over AA with the smallest visible change |
| 2026-12-19 | Claude | **PROPOSED** | Portfolio radius scale: `--radius-sm` 8, `--radius-md` 12, `--radius-pill` 160 | The site used 8/12/14/20/160 with no tokens; 14 and 20 snapped onto the scale |
| 2026-11-15 | Claude | **PROPOSED** | Recognise a third system, **Yonder AI 2.0**, scoped to `public/yonder-ai/**` only. Source of truth is `public/yonder-ai/yonder-ds.css`; docs in `public/yonder-ai/design-system.html`. It does not replace Yonder v1 and is not mirrored in `design/tokens.json` | Chinmay asked (2026-11-14) for a new system derived from the case-study screens for a separate case study with a live prototype. §0 and CLAUDE.md still say "two systems" until this is approved |
| 2026-11-10 | Claude | **PROPOSED** | Portfolio: `action.primary` → indigo-600 `#4F46E5` (6.29), hover → indigo-700 `#4338CA`; `text.muted` → `#767676` (4.54) | `#6366F1` fails by 0.03; promoting the ladder one step beats a cosmetic 4.52 fix. Proposal §4 |
| 2026-12-01 | Claude | **PROPOSED** | Recognise **Meridian (84.51° theme)** as the system for the Kroger AI case-study demos, scoped to `public/kroger-ai/demos/**` only. Source of truth: `Meridian Design System.fig` (variables, styles, Chatbot page), declared in `public/kroger-ai/demos/ia.css`. Geist stands in for Limitless Sans. Two roles swap to compliant Meridian tokens: placeholder/AI Disclaimer text → Ink/Darker (Ink/Dark is 3.38:1), field/chip borders → Ink/Dark (Edge/Primary is 1.47:1); selected chip fill → Brand/Lightest (brand on Surface/Light is 4.28:1); tertiary button hover text → Brand/Dark (Meridian's Brand/Primary on Brand/Lighter is 3.58:1); table status dot → Ink/Dark | Chinmay asked (2026-12-01) for live demos that look like the real product. Each demo is its own file embedded by iframe, so no file mixes systems |
| 2026-12-01 | Claude | **PROPOSED** | Shared **case-study kit** in `public/case-study-kit/` (`cs-kit.css`, `cs-kit.js`, build-copied `portfolio.css`) for the hosted case-study pages; its `--cs-*` radius, duration and width tokens remain PROPOSED until promoted into `src/index.css` | Upwork and Kroger share one layout; CLAUDE.md says import, never reimplement a lookalike |
| 2026-12-09 | Claude | **PROPOSED** | Adopt §8 (UX heuristics) as review guidance for both systems; individual heuristics become binding only when promoted here | Chinmay asked (2026-12-09) to add the *50 Design Cheat Codes* takeaways to this file. They are interaction guidance from another team's mobile marketplace, not token rules, so they start as guidance |

---

## 8. UX heuristics — guidance

**Status: guidance, not binding** (see the 2026-12-09 decision-log row). It applies to both systems because
it covers flow and interaction, not visual tokens. Where a heuristic conflicts with §0–§6, §0–§6 win.

**Source:** Urban Company Design, *50 Design Cheat Codes* (lessons from their app redesign). The numbers in brackets refer to
tips in the ebook. The evidence comes from a mobile two-sided marketplace, so check it fits before citing it in a case study.

### Remove friction
- Fewer, clearer options beat a dense grid. A compact grid speeds decisions and helps people remember it [1].
- Skip onboarding carousels. Users arrive with intent, so get them to the core screen fast [2].
- Login should take under 5 seconds. Auto-fill what the device already knows, and offer only the sign-in methods you need [3].
- Strip acknowledgements, upsells and interstitials out of the critical path [27].
- Never make the user wait on the system. Run uploads and other slow work in the background [48], and use available data
  (location, history) to remove steps entirely [43].
- No dead ends. Every exit point offers a way to resume the task [25].

### Make the hero action obvious
- Each step has one clearly dominant action. Tapping the most prominent CTA should be right nine times out of ten [18].
- Put key CTAs within thumb reach on mobile [6]. Small layout changes decide what gets scanned first [5].
- Important things get important space. Give a high-value feature its own step instead of a cute inline slot [12, 20].
- Prioritising one thing means demoting others. Rank by what's urgent, such as expiry [39].
- Make subtle signifiers louder when an action is mandatory [37].

### Lower cognitive load
- Do the maths for the user: show savings, totals and what qualifies for an offer [11, 17].
- Remember preferences (address, last choice, preferred provider) [21].
- When the system picks something for the user, say so clearly [4].
- Show only the options that make sense in context, so choosing is instant [16].
- Put the information each decision needs at the moment of decision, with the most relevant first [26, 42].
- Break complex information into guides people can digest [33].

### Trust and transparency
- No surprises. State fees, penalties and conditions before commitment, even when it feels unnecessary [7, 9].
- Social proof, especially local social proof (ratings and bookings nearby), builds trust fastest [8].
- Users are anxious. Show status at every step of long processes (service, refund, ticket) [22], and make sure that
  status is exactly right, because one wrong detail breaks trust [23].
- Give users control over consequential steps, such as approving a quote before work starts [28].

### Educate in context
- People only read what helps the task in front of them. Generic education gets ignored [13].
- Keep showing what the product offers. Returning users don't know the full catalogue either [14].
- Use video only at the right moment in the journey, not as standalone content [19].
- Teach through real use: first-run guidance [40], a sandbox to practise real flows [38], and empty states that
  teach or advise [44].
- Make feedback actionable: turn ratings into specific guidance on how to improve [49].

### Patterns and mental models
- Carousels lose most users after one swipe. Never put must-discover content in one [10].
- Vertical scrolling is the natural mobile gesture. Stack sections and add a jump-to menu [35].
- Similar-looking patterns create similar expectations. Flows that do different things must look different [30].
- Use tabs only for related, same-level, distinct content, never for items of equal importance that all need seeing [46].
- Borrow patterns users already know (stories, messaging apps, offline habits) [34, 45, 50].
- Add deliberate friction where a mistake is costly, such as swipe-to-confirm instead of a confirm dialog [47].
- Elements that appear after a short delay draw more attention. Their 2s-delayed feedback widget did better than one
  shown on load [36]. Respect §5 reduced-motion rules when doing this.
- Loss aversion works when backed by specifics, for example showing what was missed over the last 7 days [41].

### Inclusion, local context and system health
- Design copy and illustrations for every gender [15].
- Fit local norms and geographies, such as pets or key handover [24].
- Give requests outside the catalogue a path in [32].
- Reuse central capabilities instead of building one-off flows. Entropy is a maintenance cost [31].
- Design for the platform's long-term goals as well as each conversion, such as fair treatment of providers [29].
