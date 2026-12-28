// Sample content shared by the Insights Assistant demos: a made-up brand (Brightfield), its numbers, and the replies
// behind the starter questions, typed questions and past chats, so every control in a demo leads somewhere.
// The numbers agree with each other: sales = units x price, units = households x units per household,
// and units also = distribution x velocity.
const IA_BRAND = 'Brightfield';
const IA_AD_QUESTION = 'What are my underperforming ad groups?';
const IA_AD_GROUPS = [
  { name: 'Brightfield Spring Launch', type: 'TOA', brand: 'Brightfield', start: '01/05/2026', end: '03/29/2026', status: 'Low impressions', why: 'Below expected CTR and limited impression volume' },
  { name: 'Brightfield Snack Bars', type: 'TOA', brand: 'Brightfield', start: '01/12/2026', end: '04/05/2026', status: 'Low conversions', why: 'Under target conversion rate; low post-click activity' },
  { name: 'Brightfield Kids Search', type: 'PLA', brand: 'Brightfield Kids', start: '02/02/2026', end: '04/26/2026', status: 'Low delivery', why: 'Reduced auction win rate resulting in minimal delivery' },
];
const iaStatus = (s) => `<span class="ia-status">${s}</span>`;
const IA_AD_TABLE = `
  <div class="ia-table-wrap" role="region" aria-label="Underperforming ad groups, scrolls sideways" tabindex="0">
    <table class="ia-table">
      <thead><tr><th scope="col">Name</th><th scope="col">Type</th><th scope="col">Campaign Status</th><th scope="col">Brand Name</th><th scope="col">Start Date</th><th scope="col">End Date</th><th scope="col">Status</th></tr></thead>
      <tbody>${IA_AD_GROUPS.map((g) => `<tr><td class="ia-cell-primary">${g.name}</td><td>${g.type}</td><td>${iaStatus('Active')}</td><td>${g.brand}</td><td>${g.start}</td><td>${g.end}</td><td>${iaStatus(g.status)}</td></tr>`).join('')}</tbody>
    </table>
  </div>`;
const iaAdAnswer = (table = false, followUp = true) => `
  <p><strong>There are several ad groups that are currently underperforming based on their delivery, engagement metrics, and pacing relative to plan.</strong></p>
  ${table ? IA_AD_TABLE : ''}
  <p>Underperforming Ad Groups:</p>
  <ul>${IA_AD_GROUPS.map((g) => `<li><strong>${g.name}:</strong> ${g.why}</li>`).join('')}</ul>
  <p>These ad groups are not meeting the performance benchmarks defined for their respective objectives and may require adjustments to targeting, creative assets, bid strategy, or budget allocation.</p>
  ${followUp ? '<p>Indicate which ad group(s) you want to review further, and I can provide diagnostic details or recommend optimization actions.</p>' : ''}`;

const IA_PROMPTS = [
  [`How were sales for the last 13 weeks for ${IA_BRAND}?`,
    `<p><strong>${IA_BRAND} sales were $4.2M over the last 13 weeks, up 6.0% from the 13 weeks before.</strong></p><ul><li><strong>Units:</strong> 1.2M, up 4.0%</li><li><strong>Households:</strong> 310K, up 5.0%</li></ul>`],
  [`What is driving ${IA_BRAND}’s sales performance over the last 13 weeks?`,
    `<p><strong>Most of the growth came from new households.</strong></p><ul><li><strong>Households:</strong> up 5.0%</li><li><strong>Average price:</strong> up 1.9%, to $3.50</li><li><strong>Units per household:</strong> down 1.0%, to 3.9</li></ul>`],
  [`How did ${IA_BRAND} perform vs the commodity in the last 13 weeks?`,
    `<p><strong>${IA_BRAND} grew faster than the commodity over the last 13 weeks.</strong></p><ul><li><strong>${IA_BRAND} sales:</strong> up 6.0%</li><li><strong>Commodity sales:</strong> up 2.5%</li></ul>`],
];

// Past chats: the first question, the title the model wrote, when, and what opens
const IA_CHATS = [
  ['What is a Product Listing Ad?', 'Product Listing Ads: Setup, Feed Requirements & Reporting', '11 hours ago', '<p>A Product Listing Ad shows a single product, with its image, name and price, to people who are searching or browsing for something similar.</p><p>I can also go through setup, feed requirements or reporting.</p>'],
  ['What campaigns require my approval?', 'Reviewing and Approving Pending Campaigns', 'Yesterday', `<p>One campaign is waiting for your approval: <strong>${IA_BRAND} Summer Launch</strong>.</p>`],
  ['What is the Creative Library and how do I use it?', 'Using the Creative Library to Manage and Reuse Assets', 'Last week', '<p>The Creative Library keeps your approved images and videos in one place, so you can reuse them across campaigns.</p>'],
  ['What are the requirements for Video Carousels on the platform?', 'Video Carousel Ad Specs and Upload Troubleshooting', '14 days ago', '<p>I can go through the video specs with you, or help with an upload that isn’t working. Which one do you need?</p>'],
];

function iaWelcome(panel, onPrompt = (p) => panel.onSubmit(p)) {
  panel.welcome({
    greeting: 'I’m here to help you answer questions about your KPIs, business performance, and how to use 84.51° Stratum',
    hint: 'You can ask me things like',
    prompts: IA_PROMPTS.map(([q]) => q),
    onPrompt,
  });
}

// Runs one reply: thinking, then the answer. A New chat in between cancels it.
async function iaThink(panel, answer, ms = 1200) {
  const turn = panel.turn;
  panel.setBusy(true);
  const l = panel.loader(); await iaWait(ms);
  if (panel.turn !== turn) return false;
  l.done(); panel.setBusy(false);
  answer();
  return true;
}

// Default behavior for every panel. A demo can still set its own.
Object.assign(IAPanel.prototype, {
  onSubmit(text) {
    this.closeHistory();
    this.body.querySelector('.ia-welcome')?.remove();
    this.user(text);
    const known = text.trim() === IA_AD_QUESTION ? iaAdAnswer(this.opts.table) : IA_PROMPTS.find(([q]) => q === text.trim())?.[1];
    return iaThink(this, () => {
      const extra = this.opts.replyActions ?? { helpful: true };
      if (known) { this.out(known, extra); return; }
      this.out('<p>This is a demo with sample data, so I can only answer a few questions. Try one of these:</p>');
      const list = iaEl('div', 'ia-prompts');
      IA_PROMPTS.forEach(([q]) => { const b = iaEl('button', 'ia-prompt', iaEsc(q)); b.type = 'button'; b.addEventListener('click', () => { if (!this.busy) this.onSubmit(q); }); list.append(b); });
      this.add(list);
    });
  },
  onHistory() { if (this.stash) this.closeHistory(); else this.openHistory(); },
  openHistory() {
    if (this.busy) return;
    this.stash = [...this.body.childNodes];
    const list = iaEl('ul', 'ia-history');
    list.setAttribute('aria-label', 'Chat history');
    IA_CHATS.forEach(([first, title, when, reply]) => {
      const li = iaEl('li');
      li.innerHTML = `<button type="button"><span class="ia-history__title${this.opts.firstCharacters ? ' ia-history__title--clip' : ''}">${iaEsc(this.opts.firstCharacters ? first : title)}</span><span class="ia-history__when">${when}</span></button>`;
      li.firstChild.addEventListener('click', () => { this.clear(); this.user(first); this.out(reply, { helpful: true }); this.body.scrollTop = 0; this.body.focus({ preventScroll: true }); });
      list.append(li);
    });
    this.body.replaceChildren(list);
    this.body.scrollTop = 0;
    this.panel.querySelector('[data-tool="history"]').setAttribute('aria-pressed', 'true');
  },
  closeHistory() {
    if (!this.stash) return;
    this.body.replaceChildren(...this.stash);
    this.stash = null;
    this.panel.querySelector('[data-tool="history"]').setAttribute('aria-pressed', 'false');
  },
});
