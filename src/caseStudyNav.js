// Opening a case study from its homepage card, and landing back on that card.
//
// The card image and the case study's hero image share a view-transition-name, so the browser moves one into the
// other as the case study opens and back again on the way out. In-app case studies use React Router's view
// transitions (same document); hosted ones are real page loads (cross-document, opted in with @view-transition in
// Projects.css, public/case-study-kit/cs-kit.css and the Yonder AI page).

// Case studies that are standalone HTML pages rather than routes of this app. In production, vercel.json rewrites
// /case-study/<slug> to the file; vite dev has no rewrite, so the file is opened directly.
export const EXTERNAL_CASE_STUDIES = {
  'yonder-ai': '/yonder-ai/case-study-hosted.html',
  'upwork-browse': '/upwork-browse/case-study.html',
  'kroger-ai': '/kroger-ai/case-study.html',
};

export const coverTransitionName = (slug) => `cover-${slug}`;

export const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

const OPENED_KEY = 'portfolio:opened-case-study';
const CARD_TOP_KEY = 'portfolio:opened-card-top';

// cardTop: where the card sat in the window when it was clicked. Coming back puts it there again, which is also
// where the browser's own Back-button scroll restoration puts it, so the two never pull against each other.
export function openCaseStudy(slug, navigate, cardTop) {
  try {
    sessionStorage.setItem(OPENED_KEY, slug);
    sessionStorage.setItem(CARD_TOP_KEY, String(Math.round(cardTop ?? NaN)));
  } catch { /* storage blocked: coming back lands on the section */ }
  if (EXTERNAL_CASE_STUDIES[slug]) {
    // A real page load from this page. Going through an empty app route first would lose the card image.
    window.location.assign(import.meta.env.DEV ? EXTERNAL_CASE_STUDIES[slug] : `/case-study/${slug}`);
  } else {
    // React Router also runs the transition in reverse when the visitor goes back
    navigate(`/case-study/${slug}`, { viewTransition: !prefersReducedMotion() });
  }
}

// The route the app showed before the current one, kept by the layout so the homepage can tell how it was reached
let currentPath = null;
export function trackPath(pathname) { currentPath = pathname; }

// The case study whose card this homepage render should land on, if the visitor is coming back from it:
// in the app, from its route; after a full page load (the Back button, or a hosted case study's back link),
// from the one they opened last. Returns { slug, top } (top: where the card sat in the window, or null) or null.
// Only reads; forgetReturn() clears it once the card is in place.
export function returningCaseStudy() {
  let slug = null;
  let rawTop = null;
  try {
    slug = sessionStorage.getItem(OPENED_KEY);
    rawTop = sessionStorage.getItem(CARD_TOP_KEY);
  } catch { return null; }
  if (!slug) return null;
  const top = rawTop === null ? NaN : Number(rawTop);
  const result = { slug, top: Number.isFinite(top) ? top : null };
  if (currentPath === null) {
    const type = performance.getEntriesByType?.('navigation')[0]?.type;
    return type === 'back_forward' || window.location.hash === '#projects' ? result : null;
  }
  return currentPath === `/case-study/${slug}` ? result : null;
}

export function forgetReturn() {
  try {
    sessionStorage.removeItem(OPENED_KEY);
    sessionStorage.removeItem(CARD_TOP_KEY);
  } catch { /* nothing stored */ }
}

// The Back button can bring the homepage back from the browser's back/forward cache, exactly as it was left: the
// card is already in place and the app does not render again, so forget the case study here instead
window.addEventListener('pageshow', (e) => { if (e.persisted) forgetReturn(); });

// Scroll so the card's top sits at `top` in the window, if it fits there whole; otherwise center it
export function placeCard(el, top) {
  const r = el.getBoundingClientRect();
  const fits = top !== null && top >= 0 && top + r.height <= window.innerHeight;
  window.scrollBy({ top: fits ? r.top - top : r.top + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
}

// Keep an element in view while the page settles (content above it loads late), until the visitor scrolls.
// place(el) does the scrolling; by default the element's top goes to the top of the window.
export function keepInView(getEl, place = (el) => el.scrollIntoView({ behavior: 'instant', block: 'start' })) {
  const go = () => { const el = getEl(); if (el) place(el); };
  const ro = new ResizeObserver(go);
  const stop = () => {
    ro.disconnect();
    clearTimeout(timer);
    ['wheel', 'touchstart', 'keydown'].forEach((t) => window.removeEventListener(t, stop));
  };
  ro.observe(document.body);
  ['wheel', 'touchstart', 'keydown'].forEach((t) => window.addEventListener(t, stop, { passive: true }));
  const timer = setTimeout(stop, 4000);
  go();
  return stop;
}
