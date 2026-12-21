#!/usr/bin/env node
// Measures WCAG 2.1 contrast for the colour pairs this design system actually ships.
// Run: node scripts/check-contrast.mjs   (add --strict to exit 1 on any AA failure)
//
// Why this exists: design-system.html states contrast ratios that do not match the
// colours it ships. Measured values live in design/REFERENCE.md; this script regenerates them.

const srgb = (h) => {
  const hex = h.replace('#', '');
  return [0, 2, 4]
    .map((i) => parseInt(hex.substr(i, 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
};
const luminance = (h) => {
  const [r, g, b] = srgb(h);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};

// [foreground, background, where it appears, smallest size it is used at in px, bold?]
const PAIRS = [
  ['#7c3aed', '#ffffff', 'yonder brand.primary on white — links, active nav', 13, false],
  ['#4b5563', '#ffffff', 'yonder text.body on white', 13, false],
  ['#6b7280', '#ffffff', 'yonder text.secondary on white — .nc-tweet', 12, false],
  ['#9ca3af', '#ffffff', 'yonder text.muted on white — metadata, hints, .fg-hint', 10, false],
  ['#b39ddb', '#ffffff', 'yonder faction.label on white — .nc-fac', 11, false],
  ['#ffffff', '#ef4444', 'white on impact.high — .imp-h badge', 11, true],
  ['#ffffff', '#d97706', 'white on impact.moderate — .imp-m badge', 11, true],
  ['#ffffff', '#2563eb', 'white on impact.low — .imp-l badge', 11, true],
  ['#ef4444', '#fee2e2', 'impact.high on its surface — .btn-danger label', 13, true],
  ['#d97706', '#fef3c7', 'impact.moderate on its surface — .s-dft badge', 11, true],
  ['#16a34a', '#dcfce7', 'status.active on its surface — .s-act badge', 11, true],
  ['#4a90c4', '#eaf4fe', 'trajectory.text on its surface — .traj pill', 11, true],
  ['#6b7280', '#f3f4f6', 'status.archived on its surface — .s-arc badge', 11, true],
  ['#6366f1', '#ffffff', 'portfolio action.primary on white', 16, false],
  ['#555555', '#ffffff', 'portfolio text.secondary on white', 16, false],
  ['#767676', '#ffffff', 'portfolio text.muted on white', 12, false],
  ['#111111', '#ffffff', 'portfolio text.primary on white', 16, false],
];

// WCAG 2.1: "large" is >=18pt (24px), or >=14pt (18.66px) bold.
const isLarge = (px, bold) => px >= 24 || (bold && px >= 18.66);
const required = (px, bold) => (isLarge(px, bold) ? 3.0 : 4.5);

let failures = 0;
console.log('ratio  required  verdict          where');
console.log('-'.repeat(96));
for (const [fg, bg, where, px, bold] of PAIRS) {
  const r = ratio(fg, bg);
  const need = required(px, bold);
  const ok = r >= need;
  if (!ok) failures++;
  const verdict = ok ? 'PASS' : r >= 3 ? 'FAIL (large only)' : 'FAIL';
  console.log(
    `${r.toFixed(2).padStart(5)}  ${need.toFixed(1).padStart(8)}  ${verdict.padEnd(16)} ${where} @ ${px}px${bold ? ' bold' : ''}`
  );
}

console.log('-'.repeat(96));
console.log(`${PAIRS.length - failures}/${PAIRS.length} pass at the size they are actually used.`);
if (failures) {
  console.log(`${failures} failing pair(s). See design/REFERENCE.md "Measured contrast".`);
  if (process.argv.includes('--strict')) process.exit(1);
}
