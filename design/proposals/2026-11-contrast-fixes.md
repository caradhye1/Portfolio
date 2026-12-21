# PROPOSED — Contrast fixes for the 11 failing pairs

**Status:** proposal, nothing applied · **Raised:** 2026-11-10 · **Needs:** your sign-off
**Evidence:** `node scripts/check-contrast.mjs` · **Rendered comparison:** [contrast-before-after.html](contrast-before-after.html)

`design/tokens.json` is unchanged. So is `design-system.html`. This file is the argument; you decide.

---

## The headline

**Almost nothing needs a new colour invented for it.** Two findings drove that:

1. **The impact badges can be fixed with zero colour changes** — flip the *text* from white to ink
   (`text.primary` `#111827`) on red and amber. White stays on blue, which already passes.
2. **Every tinted-surface badge passes at the Tailwind `-700` shade.** `design-system.html` already states
   its grays "map to Tailwind gray-50 through gray-900 for developer familiarity", and already uses
   `#b45309` (amber-700) and `#15803d` (green-700) in places. Snapping the failing text colours to `-700`
   keeps that promise instead of introducing one-off hexes.

Only three roles genuinely need a value change, and two of them are in the portfolio, not Yonder.

---

## 1. Impact badges — recommended: flip the text, change no fills

The impact set is the system's loudest and most important signal. DESIGN.md calls it "the most critical
semantic system in the UI". Darkening the fills to carry white 11px text would turn amber into ochre —
at `#d97706`'s hue, *any* value dark enough for white small text reads brown. That is physics, not taste.

Flipping the text instead keeps every brand colour exactly as it is:

| Badge | Fill (unchanged) | Text now | Ratio | Text proposed | Ratio |
|---|---|---|---|---|---|
| `.imp-h` High | `#ef4444` | white | **3.76 fail** | `text.primary` `#111827` | **4.71 pass** |
| `.imp-m` Moderate | `#d97706` | white | **3.19 fail** | `text.primary` `#111827` | **5.57 pass** |
| `.imp-l` Low | `#2563eb` | white | 5.17 pass | *keep white* | 5.17 pass |

**New rule to add to DESIGN.md §4:** badge text is white or `text.primary`, whichever passes on that fill.
Not "always white".

**The cost:** the three badges no longer share one text colour — two ink, one white. Judge it in the
rendered comparison. My read is that it's a smaller loss than a brown "Moderate", and the fill colour is
what the eye reads at a glance anyway.

**If you reject the mixed text**, Option B below is the consistent alternative.

### Option B — impact adopts the tinted-surface pattern

Every badge in the system then looks alike: pale surface, dark text. The surfaces are already tokens.

| Badge | Surface | Text | Ratio |
|---|---|---|---|
| High | `impact.high-surface` `#fee2e2` | red-700 `#b91c1c` | 5.30 |
| Moderate | `impact.moderate-surface` `#fef3c7` | amber-700 `#b45309` | 4.51 |
| Low | `impact.low-surface` `#dbeafe` | blue-700 `#1d4ed8` | 5.49 |

**Trade-off:** one pattern for the whole system, but the impact badges stop shouting. You lose the
saturated fill that lets an analyst spot High impact without reading. I'd keep the shout.

---

## 2. Status and faction tags — snap text to Tailwind `-700`

Surfaces all unchanged. Text darkens one step on the ramp.

| Class | Surface | Text now | Ratio | Proposed | Ratio |
|---|---|---|---|---|---|
| `.s-act` Active | `#dcfce7` | green-600 `#16a34a` | 3.00 | green-700 `#15803d` | **4.57** |
| `.s-dft` Draft | `#fef3c7` | amber-600 `#d97706` | 2.86 | amber-700 `#b45309` | **4.51** |
| `.s-arc` Archived | `#f3f4f6` | gray-500 `#6b7280` | 4.39 | gray-600 `#4b5563` | **6.87** |
| `.btn-danger` | `#fee2e2` | red-500 `#ef4444` | 3.08 | red-700 `#b91c1c` | **5.30** |
| `.traj` Trajectory | `#eaf4fe` | `#4a90c4` | 3.10 | sky-700 `#0369a1` | **5.33** |
| `.ft-adv` Adversarial | `#fee2e2` | `#dc2626` | 3.95 | red-700 `#b91c1c` | **5.30** |
| `.ft-aln` Aligned | `#dcfce7` | `#16a34a` | 3.00 | green-700 `#15803d` | **4.57** |
| `.ft-neut` Neutral | `#f3f4f6` | `#6b7280` | 4.39 | gray-600 `#4b5563` | **6.87** |
| `.ft-susp` Suspicious | `#fef3c7` | `#b45309` | 4.51 | *already passes* | 4.51 |

`.ft-susp` is the tell: it is the only faction tag that already passes, and it is the only one already on a
`-700` shade. The system was half-right.

**`.s-dft` and `.ft-susp` both become amber-700 — and `.traj` moves to sky-700 rather than keeping its
one-off `#4a90c4`.** That retires an undeclared colour, which REFERENCE.md already flags.

---

## 3. The two roles that genuinely have to change

### `text.muted` `#9ca3af` — 2.54:1. Unfixable as a third tier.

There is no third compliant gray text tier on white. gray-400 is 2.54 (fails), gray-500 is 4.83, gray-600
is 7.56. Anything compliant and lighter than gray-500 is within 0.3 of gray-500 and visually identical to it.

**Proposal:** retire `text.muted` as a *text* role. Metadata, `.fg-hint` and `.micro` labels use
`text.secondary` gray-500 `#6b7280` (4.83). Keep `#9ca3af` only where WCAG does not apply to it:

- **disabled** controls — 1.4.3 exempts inactive components, so `.btn-d` text can stay `#9ca3af`
- decorative strokes and dividers that carry no meaning

Note `#9ca3af` on white is 2.54, so it fails even the 3:1 UI-component threshold — it cannot be a
meaningful border or icon colour either.

**What you lose:** the colour step between body and metadata. **Why that is fine:** DESIGN.md §2 already
says hierarchy comes from using three distinct type roles. Metadata is 10–11px uppercase with letter-spacing
against 13px regular body — size, weight and case already separate them. Colour was doing redundant work.

### `faction.label` `#b39ddb` — 2.40:1. Unfixable at 11px.

To reach 4.5 it has to become `#8664c6` or darker, at which point it reads as brand purple and the faction
label starts looking interactive.

**Proposal:** faction label text becomes `text.secondary` gray-500 `#6b7280` (4.83). Faction identity is
already carried by the avatar gradient and the `.faction-type` tag — two non-colour-dependent signals. Retire
`#b39ddb` as a text colour; it can stay as a decorative tint (it is close to the existing `border.card`
`rgba(220,200,245,.25)` hairline).

**Rejected alternatives:** violet-700 `#6d28d9` (7.10) collides with `brand.primary-pressed`;
purple-700 `#7e22ce` (6.98) adds a new hue to a system that has one purple.

---

## 4. Portfolio — two small changes

| Role | Now | Ratio | Proposed | Ratio |
|---|---|---|---|---|
| `action.primary` | `#6366F1` | **4.47 fail by 0.03** | indigo-600 `#4F46E5` | **6.29** |
| `action.primary-hover` | `#4F46E5` | — | indigo-700 `#4338CA` | 7.90 |
| `text.muted` | `#888888` | **3.54 fail** | `#767676` | **4.54** |

`action.primary` fails by three hundredths, so a minimum-move fix (`#6265F1`, 4.52) would clear AA with no
margin and no visible change — fragile and not worth it. Promoting the ladder one step is cleaner: the
current hover value becomes the base, and hover moves to indigo-700. The palette shifts slightly deeper and
keeps its character.

`#767676` is the conventional WCAG-safe neutral gray and fits the portfolio's pure-gray ramp
(`#111` / `#555` / `#888`) better than Tailwind's blue-tinted `#6b7280`. At 4.54 the margin is thin;
use `#6b7280` (4.83) instead if you would rather have the headroom than the neutral hue.

While changing these, `.btn-outline:hover`'s hardcoded `#FFC934` should become a declared token — it is
REFERENCE.md open question 3.

---

## 5. What this costs in edits

**`design/tokens.json`** — six value changes, two retirements, one addition:

```
yonder.color.status.active          #16a34a → #15803d
yonder.color.status.draft           #d97706 → #b45309   (badge text only; impact.moderate fill unchanged)
yonder.color.status.archived        #6b7280 → #4b5563
yonder.color.trajectory.text        #4a90c4 → #0369a1
yonder.color.faction.label          RETIRE as text → use text.secondary
yonder.color.text.muted             RETIRE as text → use text.secondary; keep for disabled + decorative
portfolio.color.action.primary      #6366F1 → #4F46E5
portfolio.color.action.primary-hover #4F46E5 → #4338CA
portfolio.color.text.muted          #888888 → #767676
+ yonder.color.impact.high-text      #111827   (new — the badge-text rule)
+ yonder.color.impact.moderate-text  #111827   (new)
+ yonder.color.impact.low-text       #ffffff   (new, documents the existing behaviour)
```

**`design/DESIGN.md`** — §4 gains the badge-text rule; §6's table is regenerated; three decision-log rows
move from `PROPOSED` to approved.

**`design-system.html`** — the Color → Guidelines accessibility callout must be corrected regardless of
whether you take any of this. It currently presents white-on-red as compliant at 4.6:1 when it measures 3.76.
That page is what a client or reviewer reads.

**`scripts/check-contrast.mjs`** — update the pair list, then `node scripts/check-contrast.mjs --strict`
should exit 0.

**Nothing in `src/**` changes** beyond the three portfolio token values.

---

## 6. Open

- Option A (flip badge text) or Option B (tinted surfaces) for impact?
- `#767676` or `#6b7280` for portfolio `text.muted`?
- Is retiring `#b39ddb` and `#9ca3af` as text colours acceptable, or do you want documented exceptions
  instead? A documented exception is a legitimate answer — it is a portfolio piece, not a shipped product
  under audit. But it should be a decision, not an accident.
