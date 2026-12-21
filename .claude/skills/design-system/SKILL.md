---
name: design-system
description: Build or change UI in this repo using the correct design system. Use when creating or editing a screen, component, prototype, wireframe or mockup, when implementing a Figma frame, when asked for UI or "make this look right", and whenever touching src/components/, src/pages/, src/index.css, or any standalone .html prototype. Covers the two systems here (Portfolio/Geist and Yonder/Heebo), their token roles and component APIs, and enforces reuse over reinvention.
---

# Design system

Values: `design/tokens.json`. Rules: `design/DESIGN.md`. Evidence and open questions: `design/REFERENCE.md`.

## First, pick a system — and say which

| | **Portfolio** (`portfolio.*`) | **Yonder** (`yonder.*`) |
|---|---|---|
| Applies to | `src/**` | root `*.html` prototypes, `prototypes/**` |
| Typeface | Geist | Heebo |
| Brand | indigo `#6366F1`, yellow `#F5C518` | purple `#7c3aed` |
| Lives in | `src/index.css` `:root` | `design-system.html` `:root` |

One file, one system. The palettes are close enough that mixing them survives review. Unsure → ask.

## Non-negotiables

1. **Reuse before you create.** Search `src/components/` (portfolio) or `design-system.html` (Yonder) first.
   Extend what exists. A visual duplicate of an existing component is a defect.
2. **Tokens only.** No literal colour, spacing, radius, shadow, font-size or duration in UI code.
3. **Missing token or component → stop and ask.** Never invent a value to keep moving; naming the gap is the
   useful output. Check `design/REFERENCE.md` first — if it's in the conflicts or open-questions list, it is
   unanswered, not settled, and you still ask.
4. **Red / amber / blue are reserved** for Yonder narrative impact (High / Moderate / Low). A destructive
   action is `.btn-danger`, never saturated impact red.
5. **One screen or section at a time.** Never generate a whole flow in one pass.
6. **Every interactive element** ships `hover`, `focus-visible`, `active`, `disabled`. Focus is never removed —
   the replacement is a border colour change plus `shadow.focus-ring`.
7. **Role names over legacy names.** Use the role from `design/tokens.json`. When editing a file that already
   uses the abbreviated legacy vars (`--p`, `--g500`, `--card-r`), keep them — they are mapped under
   `$extensions.legacyVar`. Never introduce a new abbreviated name.
8. **Real copy.** `[COPY TBD]` when unknown. Never lorem ipsum.

## Lookups — read these when you need them

- Token roles, both systems, with legacy-variable mapping → [references/tokens.md](references/tokens.md)
- Yonder component classes, anatomy, variants and states → [references/components.md](references/components.md)
- The binding rules, the a11y bar, the decision log → `design/DESIGN.md`
- What is observed-but-not-approved, and the known conflicts → `design/REFERENCE.md`
- Full rendered Yonder reference → `design-system.html` (16 pages; grep for `PAGE: <NAME>`)

There is **no `design/examples/` manifest yet**, so there is no approved reference screen to compare against.
When proportion or density matters, say that you have no approved baseline rather than inventing one.

## Workflow for any UI task

1. Read the brief if one exists (`prototypes/<slug>/requirements.md`, or `agent-monday-requirements.md` for
   that project). If there is none, ask for: screens, data volumes, every state, and what is out of scope.
2. Read `design/DESIGN.md`. Pick the system. State your pick.
3. Before writing code, list: the components you will reuse (by file path or class), the token you will use
   for every visual decision, and anything with no match. Report the no-match list first.
4. Build the one screen or section asked for.
5. Render it. Screenshot at 1440 / 768 / 390. Check for overflow, missing states, and type-scale drift.
6. Grep your own diff for literal hex, `rgb(`, off-scale `px`, `font-family`, `box-shadow`, `border-radius`.
   Fix every hit.
7. Report: system used · components reused · tokens used · intentional exceptions and why · what you had to ask.

## Yonder quick reference

**Type — seven roles, each a fixed quadruple, never mixed ad-hoc:**
`display` 36/900/-0.6px/1.1 · `heading-1` 22/800/-0.3px/1.2 · `heading-2` 16/700/0/1.3 ·
`card-title` 13.5/700/0/1.35 · `body` 13/400/0/1.7 · `label` 11/600/.06em/1.4 uppercase ·
`micro` 10/700/.08em/1.3 uppercase.

A section with heading + body + metadata uses three distinct roles. Same size for all three is a defect.

**Radius:** 7 small btn · 9 input/btn · 10 nav icon/convo card · 12 card · 14 panel/modal · 20 pill · 50% avatar.

**Shadow:** purple undertone `rgba(80,0,120,…)`, never gray. `card-rest` · `card-hover` (with
`translateY(-1px)`) · `action-rest` / `action-hover` for the primary button glow ·
`focus-ring` `0 0 0 3px rgba(124,58,237,.12)`.

**Spacing:** 2 · 4 · 6 · 8 · 10 · 12 · 16 · 18 · 20 · 24 · 28 · 32. Nothing between.
This scale is reconstructed from usage, not declared — treat an exact-value question as open.

**Layout:** sidebar 72 · top nav 52 · drawer 320 · card padding `16px 18px` · panel padding `20px 24px` ·
card gap in a stack 12.

**Motion:** `180ms ease` on colour, background, border, box-shadow, transform. Hover lift `translateY(-1px)`
always paired with the hover shadow. Drawers `translateX(100%)` → `0` at 260ms.

## Accessibility — enforce, don't assume

- Text ≥ 4.5:1; large text (≥24px, or ≥18.66px bold) and UI borders ≥ 3:1.
- **The ratios printed in `design-system.html` are wrong — do not quote them.** Measured values are in
  `design/DESIGN.md` §6; regenerate with `node scripts/check-contrast.mjs`.
  10 of 17 shipped pairs fail at the size they are used. Measured: `brand.primary` on white 5.70 (pass) ·
  `text.body` 7.56 (pass) · `text.secondary` 4.83 (pass) · white on `impact.low` 5.17 (pass) ·
  white on `impact.high` 3.76 (**fail**) · white on `impact.moderate` 3.19 (**fail**) ·
  `.btn-danger` 3.08 (**fail**) · `.s-dft` 2.86 (**fail**) · `.s-act` 3.00 (**fail**) · `.traj` 3.10 (**fail**) ·
  `.s-arc` 4.39 (**fail**) · `text.muted` 2.54 (**fail**) · `faction.label` 2.40 (**fail**).
- **Do not reproduce a failing pair in new work.** The 10–11px badges are small text, so the 3:1 allowance
  does not apply to any of them. Where the system offers no compliant alternative, say so and ask.
- Status never carried by colour alone.
- Touch targets ≥ 44×44 at mobile widths. `.btn-sm` (~24px tall) is desktop-only.
- Semantic elements: `button` for actions, `a` for navigation, real `label`/`input` pairs, `table` for tabular
  data. No `div` with a click handler.
- `prefers-reduced-motion` is **not implemented anywhere in this repo** — add it when you touch motion, and
  collapse durations to `0.01ms` rather than removing the state change.

## Never do these

- Mix the two systems in one file.
- Restyle a component with an inline style or a one-off class instead of using its variant.
- Add a dependency, icon set or typeface.
- Remove a focus indicator.
- Use a gray shadow in Yonder.
- Animate `width`, `height`, `top` or `left`.
- Nest a narrative card (`.nc`) inside another.
- Promote an observation into `design/DESIGN.md`. Propose it in the decision log as `PROPOSED`.
- Hardcode site copy into JSX — it belongs in `server/data/*.json`.
