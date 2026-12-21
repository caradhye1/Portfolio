import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import './ImageZoom.css';

// Tap-to-enlarge for case-study images on phones, where a desktop screenshot shrinks too far to read.
// On phones, every image inside containerRef becomes a button that opens it full screen; tapping the enlarged
// image switches between fit-to-screen and its full size, which pans by scrolling (pinch zoom works too).
// Wider screens are left exactly as they were. Keep PHONE in step with the phone breakpoint in CaseStudy.css.
const PHONE = '(max-width: 768px)';
const subscribe = (cb) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
};
const isPhone = () => window.matchMedia(PHONE).matches;

// Images that already do something (links, buttons, the Figma preview), and the hero, which moves in from the
// homepage card, are left alone
const SKIP = 'a img, button img, .cs-intro-right img, .cs-figma img';

export default function ImageZoom({ containerRef, watch, disabled = false }) {
  const phone = useSyncExternalStore(subscribe, isPhone, () => false);
  const dialogRef = useRef(null);
  const openerRef = useRef(null);
  const [shown, setShown] = useState(null);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const root = containerRef.current;
    if (!root || !phone || disabled) return undefined;
    const imgs = [...root.querySelectorAll('img')].filter((img) => !img.matches(SKIP));
    imgs.forEach((img) => {
      img.classList.add('cs-zoomable');
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', img.alt ? `Enlarge image: ${img.alt}` : 'Enlarge image');
    });
    const open = (img) => {
      openerRef.current = img;
      setZoomed(false);
      setShown({ src: img.currentSrc || img.src, alt: img.alt, width: img.naturalWidth });
    };
    const onClick = (e) => {
      const img = e.target.closest?.('img.cs-zoomable');
      if (img) open(img);
    };
    const onKey = (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('img.cs-zoomable')) {
        e.preventDefault();
        open(e.target);
      }
    };
    root.addEventListener('click', onClick);
    root.addEventListener('keydown', onKey);
    return () => {
      root.removeEventListener('click', onClick);
      root.removeEventListener('keydown', onKey);
      imgs.forEach((img) => {
        img.classList.remove('cs-zoomable');
        img.removeAttribute('tabindex');
        img.removeAttribute('role');
        img.removeAttribute('aria-label');
      });
    };
  }, [containerRef, phone, disabled, watch]);

  // A modal dialog traps focus and closes on Escape; closing hands focus back to the image that opened it
  useEffect(() => {
    if (shown && !dialogRef.current.open) dialogRef.current.showModal();
  }, [shown]);

  if (!shown) return null;

  return (
    <dialog
      ref={dialogRef}
      className="cs-zoom"
      aria-label={shown.alt || 'Enlarged image'}
      onClose={() => {
        setShown(null);
        openerRef.current?.focus({ preventScroll: true });
      }}
    >
      <div className="cs-zoom__bar">
        <span className="cs-zoom__hint" aria-live="polite">
          {zoomed ? 'Full size. Scroll to look around' : 'Tap the image to see it full size'}
        </span>
        <button type="button" className="cs-zoom__close" onClick={() => dialogRef.current.close()} aria-label="Close">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="cs-zoom__view">
        <button
          type="button"
          className={`cs-zoom__img${zoomed ? ' is-zoomed' : ''}`}
          onClick={() => setZoomed((z) => !z)}
          aria-pressed={zoomed}
          aria-label={zoomed ? 'Fit the image to the screen' : 'Show the image full size'}
          // The image's own pixel width, so full size means the screenshot as it was made
          style={{ '--zoom-w': `${shown.width}px` }}
        >
          <img src={shown.src} alt={shown.alt} />
        </button>
      </div>
    </dialog>
  );
}
