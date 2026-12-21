---
name: design-review
description: Audit a screen, prototype or component in this repo against the design system and its brief before sign-off. Use when asked to review, audit, critique or QA a design, to check design-system or token compliance, to check accessibility, contrast or responsive behaviour, to verify a prototype matches the spec, or before handoff. Produces a severity-ranked findings table with evidence, not fixes.
---

# Design review

A separate pass from building. The agent that produced a screen is the worst judge of it — it will declare
success on a broken page. **Report findings; do not fix anything unless asked.**

A finding with no evidence — a screenshot, a grep hit, a measured ratio, a line number — does not go in the
report. "Looks off" is not a finding.

## 0. Scope

Establish, and state in the report:
- the target (file, route, diff, or prototype folder)
- **which design system applies** — Portfolio (`src/**`, Geist, indigo) or Yonder (root `*.html`,
  `prototypes/**`, Heebo, purple). Mixing them is a critical finding on its own.
- the brief — `prototypes/<slug>/requirements.md`, or `agent-monday-requirements.md` for that project.
  **No brief is itself finding #1**, because §7 and §8 below have nothing to check against without one.
- the baseline. There is **no `design/examples/` manifest in this repo yet**, so there is no approved
  reference screen. Say that rather than inventing a baseline.

## 1. Context loading

Confirm `design/DESIGN.md` was actually in context for the work under review (`/context` → Memory files, or
the session transcript). If you cannot confirm it, raise every other finding by one severity level.

## 2. Token compliance

Grep the target for literal values:

```
hex: #[0-9a-fA-F]{3,8}
functions: rgb( rgba( hsl( oklch(
off-scale px, font-family, font-size, font-weight, box-shadow, border-radius, transition duration
```

Check each hit against `design/tokens.json` and `.claude/skills/design-system/references/tokens.md`.

Report as: `file:line | current value | expected role | severity`.

- Any literal **colour** → **critical**.
- Any off-scale spacing, radius, shadow or type value → **major**.
- A legacy abbreviated variable (`--p`, `--g500`) in a file that already uses them → **not a finding.**
  A *newly introduced* abbreviated name → **major**.
- A value from the undeclared list (`#9f67fa`, `#fca5a5`, `#dc2626`, `#b45309`) used outside the gradient or
  variant it belongs to → **major**.

## 3. Reserved-colour violations (Yonder only)

Red, amber and blue are reserved for narrative impact. Flag as **critical**:
- saturated `impact.*` used for a non-impact action (delete, save, submit)
- a destructive button that isn't `.btn-danger`
- impact colour used decoratively

## 4. Component reuse

- List every component or class defined in the target. For each, search `src/components/` (Portfolio) or
  `design-system.html` (Yonder) for something within one variant of it. A match is **critical** — a lookalike
  was built instead of reusing.
- List every inline style or one-off class applied to a design-system component to change its appearance.
  Each is **major**.
- Flag any component invented for something the system explicitly lacks (modal, toast, table, dropdown,
  tooltip, pagination, loading/skeleton/empty state) **without the gap having been raised** — **major**,
  because that decision belongs to the designer.
- Portfolio: site copy hardcoded into JSX instead of `server/data/*.json` → **major**.

## 5. Responsive behaviour

Screenshot at **1440, 768, 390**. Check:
- horizontal page scroll at any width → **critical**
- text or controls overflowing their container
- touch targets under 44×44 at 390 (note: `.btn-sm` is ~24px and is desktop-only by rule)
- layout that shrinks instead of reflowing
- the longest realistic string from the brief's data section breaking a row
- Yonder specifically: the system declares **no breakpoints at all** and every dimension is desktop-first.
  If the target is a Yonder prototype, state what the intended mobile story is, or that it's unanswered.

## 6. Accessibility — WCAG 2.1 AA

- **Contrast:** report measured ratios, never the ones printed in `design-system.html` — those are overstated
  and one presents a failing pair as compliant. Run `node scripts/check-contrast.mjs` for the shipped pairs,
  and measure anything new yourself. Text ≥ 4.5:1; large text (≥24px, or ≥18.66px bold) and UI borders ≥ 3:1.
  Already known failing (do not re-report as new, but **do** flag any *new* use):
  white on `impact.high` 3.76 · white on `impact.moderate` 3.19 · `.btn-danger` 3.08 · `.s-dft` 2.86 ·
  `.s-act` 3.00 · `.traj` 3.10 · `.s-arc` 4.39 · `text.muted` 2.54 · `faction.label` 2.40 ·
  portfolio `action.primary` 4.47. (Portfolio `text.muted` now passes at 4.54 with `#767676`.)
  The 10–11px badges are **small text** — the 3:1 allowance does not apply. Any *newly introduced* failing
  pair is **critical**.
- **Focus:** every interactive element has a visible indicator. In Yonder the legal pattern is
  `outline: none` **plus** `border-color: brand.primary` and `shadow.focus-ring` — `outline: none` alone is
  **critical**.
- **Semantics:** `button` for actions, `a` for navigation, associated `label`/`input` pairs, heading levels
  not skipped, `table` markup for tabular data, no `div` with a click handler.
- **Keyboard:** tab order matches visual order; modals trap and restore focus and close on `Esc`.
- **Colour alone:** status must carry text or an icon too.
- **Motion:** `prefers-reduced-motion` is not implemented anywhere in this repo. If the target adds hover
  transforms or transitions without it → **major**.

## 7. States

Check every state the brief lists actually renders: empty, loading, error, partial/stale, at-capacity,
no-permission, success. A missing state is **major**. A state showing placeholder or lorem copy is **major**.

Remember the system has **no** loading, skeleton or empty state for any component — so a missing one is a
system gap to raise, not necessarily the builder's error. Say which it is.

## 8. Product correctness

Walk the primary job from the brief as the user. Can they complete it? A screen can satisfy every rule above
and still solve the wrong problem — this is the check that catches it, and it is the one worth most.

## 9. Type hierarchy

Yonder-specific and easy to miss: any section with heading + body + metadata must use **three distinct type
roles**. Same size across all three is **major** — it destroys scanability, which is the job of these screens.

## Output format

```
## Scope
System: <Portfolio | Yonder> · Target: <…> · Brief: <path | NONE> · Baseline: <path | none exists>

## Findings
| # | Severity | Area | File:line | Finding | Evidence | Expected |

## Intentional exceptions
<deviations that look deliberate, with the stated reason — for a human to approve or reject>

## System gaps surfaced
<things the design system doesn't cover that this work needed — candidates for design/REFERENCE.md>

## Not verified
<what you could not check, and why>

## Verdict
<ship | ship with the listed fixes | do not ship>
```

**Severity:** `critical` breaks the system, accessibility, or the user's job · `major` visible drift or a
missing state · `minor` polish.

Never claim a check passed that you did not run. **"Not verified" is a valid and useful answer.**
