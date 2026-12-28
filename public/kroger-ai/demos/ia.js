// Insights Assistant demo panel: Meridian Chatbot anatomy (Header, Body, Text Input, AI Disclaimer, Trigger)
// with a scripted conversation. Each demo page builds one panel and scripts it.
const IA_REDUCE = matchMedia('(prefers-reduced-motion: reduce)');
const iaWait = (ms) => new Promise((r) => setTimeout(r, IA_REDUCE.matches ? Math.min(ms, 150) : ms));
const iaEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const iaEl = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

class IAPanel {
  constructor(root, opts = {}) {
    this.opts = { title: 'Insights Assistant', badge: '', placeholder: 'Ask me something...', disclaimer: 'This chatbot uses AI to generate recommendations intended to support user decision-making. While the system is designed to provide helpful and relevant guidance, responses may occasionally be inaccurate, incomplete, or not fully tailored to the specific context. Recommendations should be reviewed and validated by a human before being used for any important business or operational decision.', trigger: true, open: true, expandable: true, adaptive: false, ...opts };
    const o = this.opts;
    this.stage = iaEl('div', 'ia-stage');
    this.panel = iaEl('section', 'ia-panel');
    this.panel.id = `ia-panel-${Math.random().toString(36).slice(2, 8)}`;
    this.panel.setAttribute('aria-label', o.title);
    this.panel.innerHTML = `
      <header class="ia-header">
        <h1 class="ia-title">${iaIcon('sparkle-outline')}<span>${iaEsc(o.title)}</span>${o.badge ? `<span class="ia-badge">${iaEsc(o.badge)}</span>` : ''}</h1>
        <div class="ia-tools">
          ${[['history', 'Chat history', 'chat-history'], ['new', 'New chat', 'new-chat'], ...(o.expandable ? [['expand', 'Expand', 'expand']] : []), ['minimize', 'Minimize', 'subtract']]
            .map(([k, label, icon], i, all) => `<span class="ia-has-tip ia-tool"><button type="button" class="ia-ib ia-ib--xs ia-ib--tertiary" data-tool="${k}" aria-label="${label}"${k === 'expand' ? ' aria-pressed="false"' : ''}>${iaIcon(icon)}</button><span class="ia-tip ia-tip--below${i === all.length - 1 ? ' ia-tip--end' : ''}" aria-hidden="true">${label}</span></span>`).join('')}
        </div>
      </header>
      <div class="ia-body" role="log" aria-live="polite" tabindex="0" aria-label="Conversation"></div>
      <form class="ia-input">
        <div class="ia-field${o.adaptive ? ' ia-field--adaptive' : ''}">
          <label class="ia-sr" for="${this.panel.id}-q">Message ${iaEsc(o.title)}</label>
          <textarea class="ia-textarea" id="${this.panel.id}-q" rows="1" placeholder="${iaEsc(o.placeholder)}"></textarea>
          <div class="ia-field__row"><button type="submit" class="ia-send" aria-label="Send" disabled>${iaIcon('arrow-short-up')}</button></div>
        </div>
        <span class="ia-disclaimer ia-has-tip"><span>AI Disclaimer</span>
          <button type="button" class="ia-ib ia-ib--xs ia-ib--supportive" aria-label="About the AI Disclaimer" aria-describedby="${this.panel.id}-tip">${iaIcon('info-outline')}</button>
          <span class="ia-tip" role="tooltip" id="${this.panel.id}-tip">${iaEsc(o.disclaimer)}</span>
        </span>
      </form>`;
    this.stage.append(this.panel);
    this.body = this.panel.querySelector('.ia-body');
    this.form = this.panel.querySelector('.ia-input');
    this.textarea = this.panel.querySelector('.ia-textarea');
    this.send = this.panel.querySelector('.ia-send');
    this.textarea.addEventListener('input', () => { this.send.disabled = !this.textarea.value.trim(); this.fit(); });
    this.textarea.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.form.requestSubmit(); } });
    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = this.textarea.value.trim();
      if (!text || this.busy) return;
      this.textarea.value = ''; this.send.disabled = true; this.fit();
      this.onSubmit?.(text);
    });
    this.panel.querySelector('[data-tool="new"]').addEventListener('click', () => this.onNew?.());
    this.panel.querySelector('[data-tool="history"]').addEventListener('click', () => this.onHistory?.());
    this.panel.querySelector('[data-tool="minimize"]').addEventListener('click', () => this.setOpen(false));
    const ex = this.panel.querySelector('[data-tool="expand"]');
    ex?.addEventListener('click', () => {
      const on = ex.getAttribute('aria-pressed') !== 'true';
      ex.setAttribute('aria-pressed', String(on)); ex.setAttribute('aria-label', on ? 'Collapse' : 'Expand');
      ex.innerHTML = iaIcon(on ? 'collapse' : 'expand');
      ex.nextElementSibling.textContent = on ? 'Collapse' : 'Expand';
      this.stage.classList.toggle('is-expanded', on);
      this.onExpand?.(on);
    });
    if (o.trigger) {
      this.trigger = iaEl('button', 'ia-trigger');
      this.trigger.type = 'button';
      this.trigger.setAttribute('aria-controls', this.panel.id);
      this.trigger.addEventListener('click', () => this.setOpen(this.panel.hidden));
      this.stage.append(this.trigger);
    }
    // Reply actions: copy confirms with "Copied!", the thumbs are a pressed pair
    this.body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const act = b.dataset.act;
      if (act === 'copy') {
        const text = b.closest('.ia-msg-out')?.querySelector('.ia-msg-text')?.innerText.trim() ?? '';
        navigator.clipboard?.writeText(text).catch(() => {});
        const tip = b.nextElementSibling;
        b.setAttribute('aria-label', 'Copied!'); tip.textContent = 'Copied!'; tip.classList.add('is-on');
        this.announce('Copied!');
        clearTimeout(b._t);
        b._t = setTimeout(() => { b.setAttribute('aria-label', 'Copy'); tip.textContent = 'Copy'; tip.classList.remove('is-on'); }, 1500);
        this.onAction?.(act, b);
        return;
      }
      const pair = [...b.closest('.ia-actions, .ia-helpful').querySelectorAll('[data-act="like"], [data-act="dislike"]')];
      const on = b.getAttribute('aria-pressed') !== 'true';
      pair.forEach((x) => { x.setAttribute('aria-pressed', 'false'); x.innerHTML = iaIcon(x.dataset.act); });
      if (on) { b.setAttribute('aria-pressed', 'true'); b.innerHTML = iaIcon(`${act}-filled`); }
      this.onAction?.(act, b, on);
    });
    root.append(this.stage);
    this.setOpen(o.open, false);
  }
  setOpen(open, focus = true) {
    this.panel.hidden = !open;
    if (this.trigger) {
      this.trigger.setAttribute('aria-expanded', String(open));
      this.trigger.innerHTML = `${iaIcon(open ? 'close' : 'sparkle-alt')}<span class="ia-trigger__label">${iaEsc(this.opts.title)}</span>`;
      this.trigger.setAttribute('aria-label', `${open ? 'Close' : 'Open'} ${this.opts.title}`);
      if (focus && !open) this.trigger.focus();
    }
    if (focus && open) this.textarea.focus({ preventScroll: true });
  }
  // Only the adaptive input grows with its text; the standard field keeps Meridian's fixed height
  fit() { if (!this.opts.adaptive) return; this.textarea.style.height = 'auto'; this.textarea.style.height = `${this.textarea.scrollHeight}px`; }
  scroll() { this.body.scrollTo({ top: this.body.scrollHeight, behavior: IA_REDUCE.matches ? 'auto' : 'smooth' }); }
  add(node) { this.body.append(node); this.scroll(); return node; }
  clear() {
    this.turn = (this.turn ?? 0) + 1; // cancels a reply that is still on its way
    this.stash = null;
    this.panel.querySelector('[data-tool="history"]').setAttribute('aria-pressed', 'false');
    this.body.innerHTML = '';
    this.setBusy(false);
  }
  setBusy(on) { this.busy = on; this.textarea.disabled = on; this.panel.querySelector('.ia-field').classList.toggle('is-disabled', on); }
  welcome({ greeting, hint, prompts = [], onPrompt }) {
    const w = iaEl('div', 'ia-welcome', `<p class="ia-greeting">${iaEsc(greeting)}</p>${hint ? `<p class="ia-hint">${iaEsc(hint)}</p>` : ''}`);
    const list = iaEl('div', 'ia-prompts');
    prompts.forEach((p) => {
      const b = iaEl('button', 'ia-prompt', iaEsc(p)); b.type = 'button';
      b.addEventListener('click', () => onPrompt?.(p, b));
      list.append(b);
    });
    w.append(list);
    return this.add(w);
  }
  user(text) { return this.add(iaEl('p', 'ia-msg-user', iaEsc(text))); }
  steps(text) { return this.add(iaEl('p', 'ia-steps', `${iaIcon('checkmark')}<span>${iaEsc(text)}</span>${iaIcon('chevron-right')}`)); }
  loader(label = 'Thinking...') {
    const l = this.add(iaEl('p', 'ia-loader', `<span class="ia-spinner" aria-hidden="true"></span><span>${iaEsc(label)}</span>`));
    return { done: () => l.remove() };
  }
  // html is trusted demo copy written in the page, never user input
  out(html, { actions = false, helpful = false } = {}) {
    const m = iaEl('div', 'ia-msg-out');
    m.append(iaEl('div', 'ia-msg-text', html));
    if (helpful) m.append(iaEl('p', 'ia-helpful', `<span>Was this answer helpful?</span>${this.actionButtons(['like', 'dislike'])}`));
    if (actions) m.append(iaEl('div', 'ia-actions', this.actionButtons(['copy', 'like', 'dislike'])));
    return this.add(m);
  }
  actionButtons(list) {
    const label = { copy: 'Copy', like: 'Good response', dislike: 'Bad response' };
    return list.map((k) => `<span class="ia-has-tip ia-tool"><button type="button" class="ia-ib ia-ib--xs ia-ib--supportive" data-act="${k}" aria-label="${label[k]}">${iaIcon(k === 'copy' ? 'duplicate' : k)}</button><span class="ia-tip" aria-hidden="true">${label[k]}</span></span>`).join('');
  }
  announce(text) {
    if (!this.live) { this.live = iaEl('p', 'ia-sr'); this.live.setAttribute('role', 'status'); this.stage.append(this.live); }
    this.live.textContent = ''; requestAnimationFrame(() => { this.live.textContent = text; });
  }
  choices(list, onPick) {
    const wrap = iaEl('div', 'ia-choices'); wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', 'Choose one');
    list.forEach((c) => {
      const b = iaEl('button', 'ia-choice', iaEsc(c)); b.type = 'button';
      b.addEventListener('click', () => {
        if (wrap.classList.contains('is-picked')) return;
        b.classList.add('is-picked'); wrap.classList.add('is-picked');
        const others = [...wrap.querySelectorAll('.ia-choice')].filter((x) => x !== b);
        others.forEach((x) => { x.disabled = true; });
        // Fade the other choices, then take them out so the pick sits right under the question
        iaWait(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ia-duration')) || 0)
          .then(() => others.forEach((x) => { x.hidden = true; }));
        onPick?.(c, b, wrap);
      });
      wrap.append(b);
    });
    return this.add(wrap);
  }
}
