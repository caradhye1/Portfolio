// The thread inside a narrative card: main post, key replies, source and show more.
// Shared by the case study, prototype and design system pages.
// Post text and times come from the original 2021 cards. Handles are sample names, and the last two
// replies in the plastic cups thread are sample text.
window.PostThread = (() => {
  const LOGOS = {
    Twitter: 'M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z',
    Reddit: 'M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z',
  };
  const THREADS = {
    tigray: { platform: 'Twitter', posts: [
      { by: '@user2093', at: 'Apr 5, 2021 at 1:28 AM', text: 'We ask @McDonalds to take a stance against the #TigrayGenocide, as well as the massacres happening across the country, incl. in Oromia, Benishangul Gumuz and more. #BoycottEthiopianCoffee – remain committed to your goals in ethical sourcing.' },
      { by: '@user5718', at: 'Apr 5, 2021 at 4:06 AM', text: 'Reminder that @HornAnarchists week of action against @McDonalds to stop #TigrayGenocide runs through May 7. Solidarity' }] },
    cups: { platform: 'Reddit', posts: [
      { by: 'u/user4417', at: 'Apr 5, 2021 at 2:39 AM', text: 'Welcome eco-friendlies! Today we have everyone’s favorite unnatural company McDonalds using more than 4 MILLION plastic cups a year! Did you know climate change is a real thing! Find out what else is swept underneath the rug!' },
      { by: 'u/user8052', at: 'Apr 5, 2021 at 4:57 AM', text: 'McDonalds taking away plastic straws but still using plastic cups and lids' },
      { by: 'u/user3361', at: 'Apr 5, 2021 at 5:20 AM', text: 'That’s what gets me. The straw was the smallest piece of plastic on the tray.' },
      { by: 'u/user7940', at: 'Apr 5, 2021 at 6:12 AM', text: 'So bring back the straws or get rid of the cups. Pick one!' }] },
    pronouns: { platform: 'Reddit', posts: [
      { by: 'u/user1286', at: 'Apr 5, 2021 at 2:39 AM', text: 'McDonalds wanting staff to show their pronouns on a badge for Pride Month (ENGLAND) So my housemate just told me that to ‘support’ Pride Month McDonalds employees are supposed to be having their pronouns on a separate badge next to their name.' },
      { by: 'u/user6605', at: 'Apr 5, 2021 at 4:57 AM', text: 'They seem to be really pushy with trying to get staff to wear the badge, personally I think its wrong and also really dodgy that a business is trying to get its staff to openly share their personal lives with the public.' }] },
    masks: { platform: 'Twitter', posts: [
      { by: '@user3874', at: 'Apr 5, 2021 at 1:28 AM', text: '@McDonalds please end your requirement to wear masks in Palm Beach County as the government mandate has been lifted. Your customers can still wear them if they want; however, end your mandate, just like the government has. Thank you.' },
      { by: '@user9152', at: 'Apr 5, 2021 at 4:06 AM', text: 'Good to be home after an extraordinary state convention for the @lp_florida. Our work to bring freedom to each individual is in a better place this morning. NEVER have we had a convention run so smoothly with such little conflict.' }] },
  };
  const open = new Set(); // posts the reader has expanded; survives a re-render
  const icon = (n, c = '') => `<svg class="icon ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const label = (on) => `<span>${on ? 'Show less' : 'Show more'}</span>${icon(on ? 'chevron-up' : 'chevron-down', 'icon--sm')}`;

  function html(id) {
    const t = THREADS[id]; if (!t) return '';
    const last = t.posts.length - 1;
    return `<div class="source">${t.posts.map((p, i) => {
      const key = `post-${id}-${i}`, on = open.has(key);
      return `<article class="source__post ${i < last ? 'has-next' : ''}" aria-label="${i ? `Reply to ${t.posts[i - 1].by}` : 'Main post'}">
        <span class="source__node">${i ? '<span class="source__dot"></span>' : `<svg class="source__logo" viewBox="0 0 24 24" role="img" aria-label="${t.platform}"><path d="${LOGOS[t.platform]}"/></svg>`}</span>
        <div class="source__content">
          <div class="source__by"><ul class="thread__meta"><li><strong>${p.by}</strong></li><li>${p.at}</li></ul>
            <button class="link source__original" type="button" data-original="${t.platform}" aria-label="View original post by ${p.by} on ${t.platform}">View original${icon('external')}</button></div>
          <p class="text-body source__text ${on ? '' : 'is-clamped'}" id="${key}">${p.text}</p>
          <button class="link source__toggle" type="button" data-more="${key}" aria-expanded="${on}" aria-controls="${key}" ${on ? '' : 'hidden'}>${label(on)}</button>
        </div></article>`;
    }).join('')}</div>`;
  }
  // Show more only appears when a post is cut off at the current width
  function measure() {
    document.querySelectorAll('[data-more][aria-expanded="false"]').forEach((b) => {
      const p = document.getElementById(b.dataset.more);
      if (p.offsetParent) b.hidden = p.scrollHeight <= p.clientHeight + 1;
    });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-more], [data-original]'); if (!b) return;
    if (b.dataset.original) { window.toast?.(`In the full product, this opens the post on ${b.dataset.original}`); return; }
    const key = b.dataset.more, on = !open.has(key);
    if (on) open.add(key); else open.delete(key);
    document.getElementById(key).classList.toggle('is-clamped', !on);
    b.setAttribute('aria-expanded', on);
    b.innerHTML = label(on);
  });
  document.fonts?.ready.then(measure);
  window.addEventListener('resize', measure);
  return { html, measure, platform: (id) => THREADS[id]?.platform };
})();
