// Case-study kit: helpers shared by the hosted case-study pages. Classic script: its top-level
// declarations are visible to the page script that follows it.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const el = (tag, props = {}, html = '') => Object.assign(document.createElement(tag), props, html ? { innerHTML: html } : {});
const press = (list, i) => list.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
const noteHTML = (i, title, text) => `<span class="cs-note__num">${i + 1}</span><span>${title ? `<strong>${esc(title)}</strong>` : ''}${text.split('\n').map(esc).join('<br><br>')}</span>`;
const SVG = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

function toggle(group, items, onSelect, start = 0) {
  const buttons = items.map((it, i) => {
    const b = el('button', { type: 'button', textContent: it.label });
    b.addEventListener('click', () => { press(buttons, i); onSelect(it, i); });
    group.append(b);
    return b;
  });
  press(buttons, start); onSelect(items[start], start);
  return buttons;
}
function show(id, it) {
  Object.assign(document.getElementById(`${id}-img`), { src: it.image, width: it.width, height: it.height, alt: it.alt });
  document.getElementById(`${id}-cap`).textContent = it.cap;
}

// Breadcrumbs above each section, using the navigator's names
function csCrumbs(label) {
  document.querySelectorAll('section[data-nav]').forEach((s) => {
    s.prepend(el('p', { className: 'cs-crumb' }, `<span>${esc(label)}</span><span>${esc(s.dataset.nav)}</span>`));
  });
}

// Pinned notes beside a design (an image or an embedded demo), joined by leader lines
const live = new Map();
function pinNotes(row, data, empty = '') {
  const shot = row.querySelector('.cs-shot'), list = row.querySelector('.cs-anno'), img = shot.querySelector(':scope > img, :scope > iframe');
  shot.querySelectorAll('.cs-marker--edge').forEach((m) => m.remove());
  list.innerHTML = '';
  const svg = document.createElementNS(SVG, 'svg'); svg.classList.add('cs-leaders'); svg.setAttribute('aria-hidden', 'true');
  list.append(svg);
  if (!data.length && empty) list.append(el('li', { className: 'cs-anno__empty' }, esc(empty)));
  const items = data.map(([y, text], i) => {
    const li = el('li', { className: 'cs-note' }, noteHTML(i, '', text));
    const mk = el('span', { className: 'cs-marker cs-marker--edge', textContent: i + 1 });
    mk.setAttribute('aria-hidden', 'true'); mk.style.top = `${y * 100}%`;
    shot.append(mk); list.append(li);
    const g = document.createElementNS(SVG, 'g'); svg.append(g);
    const on = (v) => { li.classList.toggle('is-on', v); mk.classList.toggle('is-on', v); g.classList.toggle('is-on', v); };
    li.addEventListener('mouseenter', () => on(true)); li.addEventListener('mouseleave', () => on(false));
    return { y, li, g };
  });
  live.set(row, { img, list, svg, items });
  layout();
}
// Phones stack the notes under the design as a plain list (cs-kit.css), so nothing is pinned there
const stacked = matchMedia('(max-width: 767px)');
function layout() {
  live.forEach(({ img, list, svg, items }) => {
    if (stacked.matches) { list.style.minHeight = ''; items.forEach(({ li }) => { li.style.top = ''; }); return; }
    if (!img.offsetHeight) return;
    const top0 = list.getBoundingClientRect().top;
    const imgTop = img.getBoundingClientRect().top - top0, h = img.offsetHeight;
    const gutter = svg.getBoundingClientRect().width;
    let floor = 0;
    items.forEach(({ y, li, g }) => {
      const anchor = imgTop + y * h;
      const top = Math.max(anchor - 14, floor);
      li.style.top = `${top}px`;
      floor = top + li.offsetHeight + 8;
      const ny = top + 22;
      g.innerHTML = `<path d="M0 ${anchor} L${gutter * 0.5} ${anchor} L${gutter * 0.85} ${ny} L${gutter} ${ny}"/><circle cx="0" cy="${anchor}" r="4"/>`;
    });
    const minH = Math.max(floor, imgTop + h);
    list.style.minHeight = `${minH}px`; svg.setAttribute('height', minH);
  });
}

addEventListener('load', layout);
addEventListener('resize', layout);

// Section navigator: call once the page has built its sections
function csScrollNav() {
  const navTargets = [...document.querySelectorAll('[data-nav]')];
  const navList = document.getElementById('scrollnav'), fill = document.getElementById('scrollfill');
  const navLinks = navTargets.map((t) => {
    const a = el('a', { href: `#${t.id}` }, `<span class="cs-scrollnav__label">${esc(t.dataset.nav)}</span><span class="cs-scrollnav__tick" aria-hidden="true"></span>`);
    a.addEventListener('click', (e) => { e.preventDefault(); t.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' }); history.replaceState(null, '', `#${t.id}`); });
    const li = el('li'); li.append(a); navList.append(li);
    return a;
  });
  function onScroll() {
    const line = innerHeight * 0.35;
    let cur = 0;
    navTargets.forEach((t, i) => { if (t.getBoundingClientRect().top <= line) cur = i; });
    navLinks.forEach((a, i) => a.setAttribute('aria-current', String(i === cur)));
    const max = document.documentElement.scrollHeight - innerHeight;
    fill.style.transform = `scaleY(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  }
  const bar = csSectionBar(navTargets);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function onScrollBar() { bar.update(navLinks.findIndex((a) => a.getAttribute('aria-current') === 'true')); }
  addEventListener('scroll', onScrollBar, { passive: true });
  onScrollBar();
}

// Section bar for narrower screens (cs-kit.css hides it from 1100px, where the side navigator shows)
function csSectionBar(targets) {
  const n = String(targets.length).padStart(2, '0');
  const num = (i) => `${String(i + 1).padStart(2, '0')}/${n}`;
  const nav = el('nav', { className: 'cs-secbar' });
  nav.setAttribute('aria-label', 'Sections of this case study');
  const btn = el('button', { type: 'button', className: 'cs-secbar__btn' }, '<span class="cs-secbar__count"></span><span class="cs-secbar__name"></span><svg class="cs-secbar__chev" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
  const list = el('ol', { className: 'cs-secbar__list', id: 'secbar-list', hidden: true });
  btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', list.id);
  const rail = el('div', { className: 'cs-secbar__rail' }, '<div class="cs-secbar__fill"></div>');
  rail.setAttribute('aria-hidden', 'true');
  const fill = rail.firstChild;
  const setOpen = (open) => { list.hidden = !open; btn.setAttribute('aria-expanded', String(open)); };
  const links = targets.map((t, i) => {
    const a = el('a', { href: `#${t.id}` }, `<span class="cs-secbar__count">${num(i)}</span><span>${esc(t.dataset.nav)}</span>`);
    a.addEventListener('click', (e) => {
      e.preventDefault(); setOpen(false);
      t.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'start' });
      history.replaceState(null, '', `#${t.id}`);
    });
    const li = el('li'); li.append(a); list.append(li);
    return a;
  });
  btn.addEventListener('click', () => setOpen(list.hidden));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) { setOpen(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setOpen(false); });
  nav.append(btn, rail, list);
  document.body.append(nav);
  let last = -1;
  return {
    update(cur) {
      // Shown once the reader is past the opening screen, or whenever the list is open
      nav.classList.toggle('is-shown', scrollY > innerHeight * 0.6 || !list.hidden);
      const max = document.documentElement.scrollHeight - innerHeight;
      fill.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      if (cur === last || cur < 0) return;
      last = cur;
      btn.querySelector('.cs-secbar__count').textContent = num(cur);
      btn.querySelector('.cs-secbar__name').textContent = targets[cur].dataset.nav;
      btn.setAttribute('aria-label', `Section ${cur + 1} of ${targets.length}: ${targets[cur].dataset.nav}. Show all sections`);
      links.forEach((a, i) => a.setAttribute('aria-current', String(i === cur)));
    },
  };
}

// Larger-screen notice: cs-kit.css shows it below 1100px. Closing it isn't stored, so every reload shows it again.
// Same copy as SCREEN_NOTICE in src/components/ScreenNotice.jsx.
(function csScreenNote() {
  const note = el('div', { className: 'cs-screen-note' }, '<p>These case studies are best viewed on screens above 1100 width, like a laptop.</p><button type="button" aria-label="Dismiss"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>');
  note.setAttribute('role', 'status');
  note.querySelector('button').addEventListener('click', () => { note.hidden = true; });
  document.body.prepend(note);
})();

// Going back to the homepage, the browser moves the hero image back into its card (see the end of cs-kit.css).
// Anywhere else, the page just loads.
addEventListener('pageswap', (e) => {
  const to = e.activation?.entry?.url;
  if (e.viewTransition && (!to || new URL(to).pathname !== '/')) e.viewTransition.skipTransition();
});
