# Design Reference — evidence

**Nothing in this file is binding.** Binding rules live in [DESIGN.md](DESIGN.md).
This file records what was *observed*, with its source, so that sampling never gets promoted into law by accident.

Compiled 2026-10-25 by reading `design-system.html` (2,221 lines) and `src/index.css`.

---

## Sources

| File | Status | What it is | Date |
|---|---|---|---|
| `design-system.html` | **approved** | The Yonder design system documentation site — 16 pages: Overview, Color, Typography, Spacing & Elevation, Gradients & Motion, Buttons, Badges & Pills, Chips, Narrative Cards, Faction Avatars, Tabs, Navigation, Form Controls, Charts, Icons, Brand | current |
| `src/index.css` | **approved** | The portfolio's own token layer and base styles | current |
| `yonder-mcdonalds-daily-digest.html` | *uncommitted, unreviewed* | Yonder prototype — likely the best real-use example of the system | 2026-10 |
| `cpg-retail-sales-dashboard.html` | *uncommitted, unreviewed* | prototype | 2026-10 |
| `agent-monday-wireframes.html` | *uncommitted, unreviewed* | wireframes, with a brief in `agent-monday-requirements.md` | 2026-03 recovered 2026-10-17 |
| `titan-clone/` | *unreviewed* | not inspected | — |

**No `design/examples/` manifest exists yet.** Nothing has been promoted to an approved reference screen.
Until one is, "compare against the nearest approved example" has nothing to compare against — this is the
biggest remaining gap in the setup.

---

## Observed — not yet approved as rules

### Yonder spacing
- Values used, in frequency order: `8px`, `12px`, `16px`, `10px`, `6px`, `4px`, `18px`, `24px`, `2px`, `20px`,
  `28px`, `32px`. There is **no declared spacing token** anywhere in `design-system.html` — every value is
  inline. The scale in DESIGN.md §3 is my reconstruction, not your decision.
- Card padding is consistently `16px 18px`; panel padding `20px 24px`; card gap in a stack `12px`.
- Gaps inside components cluster at `6px` (badge rows, button internals) and `8-10px` (card sections).

### Yonder type
- The spec table and the live examples agree on all seven roles — unusually clean.
- `13.5px` card title is a deliberate half-pixel; it appears in both the spec table and `.nc-title`.
- `letter-spacing` is only ever negative on display/heading-1, and only ever positive on label/micro.

### Yonder colour
- The purple ramp is 4 steps (`--p`, `--pd`, `--pl`, `--pp`) and every one has a distinct documented job.
  This is the strongest part of the system.
- The gray ramp maps 1:1 to Tailwind gray-50…900, stated explicitly as being "for developer familiarity".
- `#9f67fa` appears **only** inside gradients (primary button, logo mark) and is not a declared token.
- `#fca5a5` appears only as the `.btn-danger` border and is not a declared token.
- `#dc2626` appears in `.nc-flagged`, `.ft-adv` and the adversarial avatar gradient — a second, darker red
  that is not in the token block.

### Portfolio
- Tokens are already role-named and well-structured — `--color-text-light`, `--space-N`, `--text-N`.
  This system needs far less work than Yonder's.
- `--container-padding` drops 208px → 32px → 24px across 1024 and 768. That is a very large desktop gutter;
  it implies a 1920px design width.
- `.section-title` uses `clamp(28px, 3.5vw, 56px)`, which sits outside the `--text-*` scale.

---

## Measured contrast — the documented ratios are wrong

Measured 2026-10-25 with `node scripts/check-contrast.mjs` (WCAG 2.1 relative luminance), judged at the size
each pair is actually used at. **6 of 17 pass. 11 fail.** Re-measured 2026-12-20 after portfolio
`text.muted` moved to `#767676`: **7 of 17 pass. 10 fail.**

`design-system.html` states three ratios in its Color → Guidelines callout. All three are overstated:

| Pair | Doc claims | Measured | Difference |
|---|---|---|---|
| `--p` `#7c3aed` on white | 6.2:1 | **5.70:1** | overstated, still passes |
| white on `--red` `#ef4444` | 4.6:1 | **3.76:1** | overstated, and it **fails** — the callout presents it as a pass |
| `--faction-c` `#b39ddb` on white | 2.9:1 | **2.40:1** | overstated; worse than documented |

The full measured list is in `design/DESIGN.md` §6. The pattern: **every tinted-surface badge fails.**

- `.imp-h` white on red — 3.76 at 11px bold
- `.imp-m` white on amber — 3.19 at 11px bold
- `.s-dft` amber on amber-bg — 2.86
- `.s-act` green on green-bg — 3.00
- `.s-arc` gray on gray-bg — 4.39
- `.traj` trajectory text on trajectory bg — 3.10
- `.btn-danger` red on red-bg — 3.08
- only `.imp-l` (white on blue, 5.17) passes

These are all 10–11px, so they are **small text** under WCAG and need 4.5:1 — the 3:1 large-text allowance
does not apply to any of them.

Two more, outside the badge set:
- `text.muted` `#9ca3af` on white is **2.54:1**, and it carries metadata, `.fg-hint` and `.micro` labels.
- Portfolio `--color-accent-blue` `#6366F1` on white is **4.47:1** — fails by 0.03. `--color-text-muted`
  was `#888888` at 3.54:1; since 2026-12-19 it is `#767676` at **4.54:1** and passes.

**Not a design judgement, a measurement.** What to do about it is your call: darken the text colours, darken
the surfaces, or accept documented exceptions. Until then, DESIGN.md §6 forbids reproducing a failing pair in
new work.

---

## Conflicts found — these need your decision

1. **Sidebar and top-nav dimensions contradict each other.**
   `design-system.html` `:root` declares `--nav-w: 268px; --top-h: 56px`, but the Spacing & Elevation spec
   table states *Sidebar width 72px* and *Top nav height 52px*, and references a `--sb-w: 72px` token.
   **Most likely explanation:** 268/56 is the chrome of the *documentation site itself*, while 72/52 is the
   chrome of the *Yonder product*. If so, the documentation site's own layout values should not be in the
   same `:root` as the product's tokens.

2. **`--sb-w` is documented but does not exist.** The spec table lists it; the `:root` block has no such
   variable.

3. **`#FFC934` is hardcoded in `src/index.css`** (`.btn-outline:hover`) with no token. It is close to but not
   equal to `--color-accent-yellow` `#F5C518`. Intentional hover shade, or drift?

4. **Motion**: the Gradients & Motion page says "18ms standard" in a heading while the body and the token both
   say `.18s` / 180ms. Typo in the docs.

5. **The accessibility callout in the Color page is inaccurate** — see "Measured contrast" above. It presents
   white-on-red as compliant when it measures 3.76:1. Worth correcting in `design-system.html` itself, since
   that page is the artifact a client or reviewer reads.

6. **`prefers-reduced-motion` is not implemented** in either system, though both rely on hover transforms.

---

## Components that exist in Yonder but have no documented empty / loading / error state

Every one of these is a gap a prototype will have to invent its way around:

- Narrative card — no empty state for "no narratives today"
- Charts page — no documented no-data state
- Form controls — `.error` and `.success` border states exist, but no documented *loading* or *disabled* input
- Buttons — no loading/spinner state anywhere in the system
- Tabs, Navigation — no documented disabled state

---

## Open questions — answer these before they get guessed

1. Is the Yonder spacing scale really 2/4/6/8/10/12/16/18/20/24/28/32, or should it be tightened to a
   4px-based scale with 6px and 18px treated as exceptions?
2. Sidebar/top-nav: 72/52 (product) or 268/56 (docs site)? Should they live in separate `:root` blocks?
3. Is there an approved screen that should become the first entry in `design/examples/`?
   `yonder-mcdonalds-daily-digest.html` looks like the candidate.
4. Should `#9f67fa`, `#fca5a5` and `#dc2626` become declared tokens, or stay inline inside the gradients and
   variants that use them?
5. Does a button need a loading state? Nothing in the system has one, and most real flows want one.
6. What is the Yonder mobile story? Every dimension in the system is desktop-first and no breakpoints are
   declared. Do these prototypes need to work at 390px at all?
7. Is `.btn-sm` (`6px 12px`, ~24px tall) acceptable given the 44px touch-target rule, or is it desktop-only?
8. Is the portfolio's 208px container padding deliberate, or inherited from a 1920px mock?
9. **How do you want the 10 failing contrast pairs resolved?** Darken the text colours, darken the surfaces,
   raise the badge type size, or record documented exceptions. The badge set is the decision that matters —
   seven of eight pills fail, and they are the most-used components in the system.
10. Should `design-system.html`'s own accessibility callout be corrected? It is client-facing, and it currently
    states a failing pair as compliant.
