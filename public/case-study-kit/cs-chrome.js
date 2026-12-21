// Case-study chrome: the pieces every case study shares, whichever page renders it (the app's in-app case studies,
// and the hosted HTML pages: Yonder AI, Upwork Browse, Kroger AI). System: Portfolio. Each piece renders in a shadow
// root styled by cs-chrome.css (generated: see scripts/build-case-study-kit.mjs), so it looks the same on every page,
// the Yonder AI page included, and none of its styles reach the page around it.
//
//   <cs-site-header>          the header bar, for hosted pages (the app has src/components/Navbar.jsx)
//   <cs-back slug>            the back arrow above the title
//   <cs-section-nav>          the section navigator, built from the page's [data-nav] elements: a rail of ticks on
//                             the right from 1100px, a bar under the header below that
//   <cs-end-nav slug>         the end of the page: back to the case studies, back to top, next case study
//
// Links work as plain links. Before following one, a piece fires a cancelable `cs-navigate` event
// ({ detail: { kind: 'back' | 'next', slug } }); the app cancels it and moves with its router instead.
(() => {
  if (customElements.get('cs-end-nav')) return;

  const CSS = '/case-study-kit/cs-chrome.css';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Same keys as src/caseStudyNav.js: the homepage lands on the card of the case study read last
  const OPENED_KEY = 'portfolio:opened-case-study';
  const CARD_TOP_KEY = 'portfolio:opened-card-top';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const chevron = (d, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const LEFT = 'M13 4L7 10L13 16', RIGHT = 'M7 4L13 10L7 16', UP = 'M10 15V5M10 5L5 10M10 5L15 10', DOWN = 'M4 7l6 6 6-6';

  function remember(slug) {
    try {
      if (slug) sessionStorage.setItem(OPENED_KEY, slug);
      sessionStorage.removeItem(CARD_TOP_KEY);
    } catch { /* storage blocked: the homepage lands on its case-studies section */ }
  }
  // Plain left clicks only: a modified click opens a tab or window, as the link would anyway
  const plain = (e) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  // true when nothing took the navigation over
  const announce = (host, kind, slug) => host.dispatchEvent(new CustomEvent('cs-navigate', { bubbles: true, composed: true, cancelable: true, detail: { kind, slug } }));

  // Back to the homepage. Straight from the homepage, step back in history, so the browser brings the homepage back
  // as it was left (with its images on screen) and the hero image moves into its card.
  function goBack(host, slug, e) {
    remember(slug);
    if (!announce(host, 'back', slug)) { e.preventDefault(); return; }
    let ref = null;
    try { ref = document.referrer && new URL(document.referrer); } catch { /* no referrer */ }
    if (ref && ref.origin === location.origin && ref.pathname === '/' && history.length > 1) {
      e.preventDefault();
      history.back();
    }
  }

  function shadow(host, html) {
    const root = host.attachShadow({ mode: 'open', delegatesFocus: true });
    // Hidden until the stylesheet has loaded, so nothing flashes unstyled
    root.innerHTML = `<style>:host{visibility:hidden}</style><link rel="stylesheet" href="${CSS}">${html}`;
    return root;
  }
  // The header bar's height on this page, in px
  const token = (host, name) => parseFloat(getComputedStyle(host).getPropertyValue(name)) || 0;
  const navHeight = (host) => token(host, '--nav-height');
  const smooth = () => (reduce.matches ? 'auto' : 'smooth');

  // ── Header bar ─────────────────────────────────────────────────────────────────────────────────────────
  // The same bar as src/components/Navbar.jsx, with its stylesheet. It publishes its height as --cs-site-header on
  // the page, for pages whose own sticky parts sit under it.
  const LINKS = '<a href="/#colleagues" class="navbar-link">Recommendations</a><a href="/#projects" class="navbar-link">Work</a><a href="/publications" class="navbar-link">Publications</a>';
  class SiteHeader extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = shadow(this, `<div class="header-space"></div>
        <nav class="navbar" aria-label="Site">
          <div class="navbar-progress"></div>
          <div class="navbar-inner">
            <a href="/" class="navbar-logo"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" class="navbar-logo-icon" aria-hidden="true"><circle cx="10" cy="10" r="9" stroke="currentColor" stroke-width="1.5" fill="none"/><circle cx="10" cy="10" r="3" fill="currentColor"/></svg><span class="navbar-logo-text">Chin-May</span></a>
            <div class="navbar-links">${LINKS}</div>
            <button type="button" class="navbar-menu-btn" aria-expanded="false" aria-controls="navbar-panel">Menu<svg class="navbar-menu-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 5h12M2 11h12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
          </div>
          <div class="navbar-panel" id="navbar-panel" hidden>${LINKS}</div>
        </nav>`);
      const progress = root.querySelector('.navbar-progress');
      const btn = root.querySelector('.navbar-menu-btn'), panel = root.querySelector('.navbar-panel');
      const icon = btn.querySelector('path');
      const setOpen = (open) => {
        panel.hidden = !open;
        btn.setAttribute('aria-expanded', String(open));
        icon.setAttribute('d', open ? 'M4 4l8 8M12 4l-8 8' : 'M2 5h12M2 11h12');
      };
      btn.addEventListener('click', () => setOpen(panel.hidden));
      panel.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
      addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); btn.focus(); } });
      const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        progress.style.width = `${max > 0 ? Math.min(100, (scrollY / max) * 100) : 0}%`;
      };
      const publish = () => document.documentElement.style.setProperty('--cs-site-header', `${navHeight(this)}px`);
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', publish);
      root.querySelector('link').addEventListener('load', publish);
      onScroll(); publish();
    }
  }

  // ── Back arrow ─────────────────────────────────────────────────────────────────────────────────────────
  class Back extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const root = shadow(this, `<a class="back" href="/#projects" aria-label="Back to case studies">${chevron(LEFT, 24)}</a>`);
      root.querySelector('a').addEventListener('click', (e) => { if (plain(e)) goBack(this, this.getAttribute('slug'), e); });
    }
  }

  // ── Section navigator ──────────────────────────────────────────────────────────────────────────────────
  class SectionNav extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      // The sections may still be arriving (the hosted pages build some of theirs in script)
      const start = () => requestAnimationFrame(() => this.build());
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
      else start();
    }
    disconnectedCallback() { this.stop?.(); }
    build() {
      if (!this.isConnected || this.shadowRoot) return;
      const targets = [...document.querySelectorAll('[data-nav]')];
      if (!targets.length) return;
      const n = String(targets.length).padStart(2, '0');
      const num = (i) => `${String(i + 1).padStart(2, '0')}/${n}`;
      const item = (t, i, html) => `<li><a href="#${esc(t.id)}" data-i="${i}">${html}</a></li>`;
      const root = shadow(this, `
        <nav class="side" aria-label="Sections of this case study"><div class="side__panel">
          <ol>${targets.map((t, i) => item(t, i, `<span class="side__label">${esc(t.dataset.nav)}</span><span class="side__tick" aria-hidden="true"></span>`)).join('')}</ol>
          <div class="side__rail" aria-hidden="true"><div class="side__fill"></div></div>
        </div></nav>
        <nav class="bar" aria-label="Sections of this case study">
          <button type="button" class="bar__btn" aria-expanded="false" aria-controls="bar-list"><span class="bar__count"></span><span class="bar__name"></span>${chevron(DOWN, 16).replace('<svg', '<svg class="bar__chev"')}</button>
          <div class="bar__rail" aria-hidden="true"><div class="bar__fill"></div></div>
          <ol class="bar__list" id="bar-list" hidden>${targets.map((t, i) => item(t, i, `<span class="bar__count">${num(i)}</span><span>${esc(t.dataset.nav)}</span>`)).join('')}</ol>
        </nav>`);
      const bar = root.querySelector('.bar'), btn = root.querySelector('.bar__btn'), list = root.querySelector('.bar__list');
      const sideLinks = [...root.querySelectorAll('.side a')], barLinks = [...list.querySelectorAll('a')];
      const sideFill = root.querySelector('.side__fill'), barFill = root.querySelector('.bar__fill');
      const narrow = matchMedia('(max-width: 1099px)');
      const setOpen = (open) => { list.hidden = !open; btn.setAttribute('aria-expanded', String(open)); update(); };

      // Jumping to a section puts its top just under the header bar (and the section bar, where it shows)
      const jump = (i) => {
        const t = targets[i];
        const offset = navHeight(this) + (narrow.matches ? btn.offsetHeight : 0) + token(this, '--space-3');
        scrollTo({ top: t.getBoundingClientRect().top + scrollY - offset, behavior: smooth() });
        history.replaceState(history.state, '', `#${t.id}`);
      };
      root.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-i]');
        if (!a || !plain(e)) return;
        e.preventDefault();
        if (list.contains(a)) setOpen(false);
        jump(Number(a.dataset.i));
      });
      btn.addEventListener('click', () => setOpen(list.hidden));
      const onKey = (e) => { if (e.key === 'Escape' && !list.hidden) { setOpen(false); btn.focus(); } };
      const onDocClick = (e) => { if (!e.composedPath().includes(this)) setOpen(false); };

      let last = -1;
      function update() {
        const line = innerHeight * 0.35;
        let cur = 0;
        targets.forEach((t, i) => { if (t.getBoundingClientRect().top <= line) cur = i; });
        const max = document.documentElement.scrollHeight - innerHeight;
        const p = max > 0 ? Math.min(1, scrollY / max) : 0;
        sideFill.style.transform = `scaleY(${p})`;
        barFill.style.transform = `scaleX(${p})`;
        // The bar shows once the reader is past the opening screen, or while its list is open
        bar.classList.toggle('is-shown', scrollY > innerHeight * 0.6 || !list.hidden);
        if (cur === last) return;
        last = cur;
        [sideLinks, barLinks].forEach((links) => links.forEach((a, i) => a.setAttribute('aria-current', String(i === cur))));
        btn.querySelector('.bar__count').textContent = num(cur);
        btn.querySelector('.bar__name').textContent = targets[cur].dataset.nav;
        btn.setAttribute('aria-label', `Section ${cur + 1} of ${targets.length}: ${targets[cur].dataset.nav}. Show all sections`);
      }
      const onScroll = () => requestAnimationFrame(update);
      addEventListener('scroll', onScroll, { passive: true });
      addEventListener('resize', onScroll);
      addEventListener('keydown', onKey);
      document.addEventListener('click', onDocClick);
      this.stop = () => {
        removeEventListener('scroll', onScroll);
        removeEventListener('resize', onScroll);
        removeEventListener('keydown', onKey);
        document.removeEventListener('click', onDocClick);
      };
      update();
    }
  }

  // ── End of the page ────────────────────────────────────────────────────────────────────────────────────
  // The next case study follows the homepage order (projects.json); after the last one comes the first.
  let projects = null;
  const loadProjects = () => (projects ??= fetch('/projects.json').then((r) => (r.ok ? r.json() : [])).catch(() => []));

  class EndNav extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const slug = this.getAttribute('slug');
      const root = shadow(this, `<nav class="end" aria-label="Case study navigation">
          <a class="end__link end__back" href="/#projects">${chevron(LEFT)}Back to case studies</a>
          <button type="button" class="end__link end__top">${chevron(UP)}Back to top</button>
          <a class="end__link end__next" href="#" hidden><span class="end__next-text"><span class="end__next-label">Next case study</span><span class="end__next-title"></span></span>${chevron(RIGHT)}</a>
        </nav>`);
      root.querySelector('.end__back').addEventListener('click', (e) => { if (plain(e)) goBack(this, slug, e); });
      root.querySelector('.end__top').addEventListener('click', () => {
        scrollTo({ top: 0, behavior: smooth() });
        // Keyboard and screen-reader users start again at the top too
        document.querySelector('cs-back')?.focus({ preventScroll: true });
      });
      const next = root.querySelector('.end__next');
      loadProjects().then((list) => {
        const i = list.findIndex((p) => p.slug === slug);
        if (i < 0 || list.length < 2) return;
        const to = list[(i + 1) % list.length];
        next.href = `/case-study/${to.slug}`;
        next.querySelector('.end__next-title').textContent = to.title;
        next.hidden = false;
        next.addEventListener('click', (e) => {
          if (!plain(e)) return;
          remember(to.slug);
          if (!announce(this, 'next', to.slug)) e.preventDefault();
        });
      });
    }
  }

  customElements.define('cs-site-header', SiteHeader);
  customElements.define('cs-back', Back);
  customElements.define('cs-section-nav', SectionNav);
  customElements.define('cs-end-nav', EndNav);
})();
