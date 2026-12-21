<!-- This file is a ROUTER, not a manual. It loads into every session, so every line costs context and
     dilutes the rest. Target: under 200 lines. Detail belongs in design/, .claude/rules/ or .claude/skills/.
     HTML comments are stripped before Claude sees them — free notes for humans. -->

# Chinmay Portfolio

A personal UX portfolio site. React 19 + Vite frontend, Express backend for an inline admin editor
(JWT auth, Cloudinary uploads). Deployed on Vercel. It also hosts standalone HTML prototypes and case-study
artifacts from client work.

## Commands

- `npm run dev` — frontend on http://localhost:5174
- `npm run dev:server` — Express API
- `npm run dev:full` — both at once
- `npm run lint` — ESLint
- `npm run build` — production build (copies `server/data/*.json` into `public/` first)

## Layout

- `src/components/` — page sections (Hero, CaseStudy, Projects, Recommendations…), each a `.jsx` + `.css` pair
- `src/pages/` — routed pages · `src/admin/` — inline editing, auth, image upload
- `src/index.css` — the portfolio's token layer (`:root`) and base styles
- `server/` — Express API; `server/data/*.json` is the content store
- `design/` — design system of record: `DESIGN.md` (rules), `REFERENCE.md` (evidence), `tokens.json` (values)
- Root `*.html` — standalone prototypes and case-study artifacts, served statically
- `claude-ux-playbook/` — process docs and templates. Not application code.

## Two design systems — never mix them

| | **Portfolio** | **Yonder** |
|---|---|---|
| Applies to | `src/**` | root `*.html` prototypes, `prototypes/**` |
| Typeface | Geist | Heebo |
| Brand | indigo `#6366F1` + yellow `#F5C518` | purple `#7c3aed` |
| Tokens | `portfolio.*` in `design/tokens.json`, live in `src/index.css` | `yonder.*` in `design/tokens.json`, documented in `design-system.html` |

A single file uses exactly one system. The two palettes are close enough that mixing them survives review —
if you are unsure which system a file belongs to, ask.

## Interface work — do this before creating or changing any UI

1. Read `design/DESIGN.md`, then `design/REFERENCE.md`.
2. Decide which of the two systems applies, and say which one you picked.
3. Reuse existing components and tokens before adding new ones. Import them — never reimplement a lookalike.
4. If a token or component for what you need does not exist, or the sources conflict,
   **stop and ask. Do not invent a value.** `design/REFERENCE.md` lists the known conflicts and open questions
   already — check there first, and if the answer is in that list, it is unanswered, not settled.
5. Before saying you are finished: render it, screenshot at 1440 / 768 / 390, compare against the rules,
   and list every intentional exception you made.

<!-- Deliberately NOT @-importing DESIGN.md: imports load eagerly and cost the same as pasting the file in.
     Routing is cheaper and works. -->

## Hard rules

- No hardcoded colour, spacing, radius, shadow, font-size or duration in UI files. Tokens only.
- Red, amber and blue are **reserved** for Yonder narrative impact (High / Moderate / Low). Never use them
  for unrelated actions — a destructive button is `.btn-danger`, not saturated impact red.
- Contrast: never quote the ratios printed in `design-system.html` — they are overstated and one presents a
  failing pair as compliant. Measured values are in `design/DESIGN.md` §6; regenerate with
  `node scripts/check-contrast.mjs`. 10 of 17 shipped pairs fail; don't reproduce a failing pair in new work.
- One typeface per system. No fallback stacks that change metrics.
- Every interactive element gets `:hover`, `:focus-visible`, `:active` and `:disabled`.
  Focus indicators are never removed; the replacement is a border colour change plus the focus-ring shadow.
- Real copy, never lorem ipsum. If you don't know the copy, write `[COPY TBD]` and flag it.
- Build one screen or section at a time. Do not generate a whole flow in one pass.
- Never animate `width`, `height`, `top` or `left` — use `transform`.

## Banned patterns

- Generic purple gradient heroes (the Yonder purple is a *brand* colour, not a decoration)
- Centred hero + three equal feature cards
- Emoji used as icons
- Inter, Roboto, system-ui, or any typeface that isn't Geist (portfolio) or Heebo (Yonder)
- Shadows outside the defined scale, and gray shadows anywhere in Yonder — they carry a purple undertone
- Same type size for heading, body and metadata in one section — it destroys scanability

## Content and data

- Site content lives in `server/data/*.json`, not in components. Don't hardcode copy into JSX.
- `prebuild` copies those JSON files into `public/` — if you add a content file, add it to that list in
  `package.json` too.
- Secrets go in `.env`, never in code or committed.

## Scope boundaries

- **Always fine:** reading files, screenshots, running the dev server, lint, formatting.
- **Ask first:** adding a dependency, editing `design/tokens.json`, changing `src/index.css` `:root`,
  touching `server/data/*.json`, editing anything under `design/examples/`.
- **Never without me saying so:** committing, pushing, deploying. Changing an approved rule in
  `design/DESIGN.md` — you may propose one by adding a row to its decision log marked `PROPOSED`.
