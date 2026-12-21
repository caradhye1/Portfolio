import { useState, useSyncExternalStore } from 'react';
import './ScreenNotice.css';

// Below 1100px wide, a notice at the top of each case study says it reads best on a larger screen. Closing it
// lasts until the page reloads: nothing is stored, so every refresh shows it again.
// The hosted case studies show the same notice from cs-kit.js (Upwork, Kroger) and their own page (Yonder).
const NARROW = '(max-width: 1099px)';
const subscribe = (cb) => {
  const m = window.matchMedia(NARROW);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};
const isNarrow = () => window.matchMedia(NARROW).matches;

export const SCREEN_NOTICE = 'These case studies are best viewed on screens above 1100 width, like a laptop.';

export default function ScreenNotice() {
  const narrow = useSyncExternalStore(subscribe, isNarrow, () => false);
  const [closed, setClosed] = useState(false);
  if (!narrow || closed) return null;
  return (
    <div className="screen-notice" role="status">
      <p className="screen-notice__text">{SCREEN_NOTICE}</p>
      <button type="button" className="screen-notice__close" onClick={() => setClosed(true)} aria-label="Dismiss">
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
