// FULLLOYAL case study: a miniature order with commercial rules, then a printed receipt
(() => {
  const $ = s => document.querySelector(s);

  /* Client logos marquee: duplicate the set once so the loop is seamless */
  const track = $('.track');
  track.insertAdjacentHTML('beforeend', track.innerHTML.replace(/<img /g, '<img aria-hidden="true" '));

  /* Order demo. shortcut: three hard-coded products and rules, the real engine lives in the API */
  const PRODUCTS = [
    { id: 'orange', name: 'Orange 2L', price: 240 },
    { id: 'apple', name: 'Apple 1L', price: 125 },
    { id: 'mango', name: 'Mango 33cl', price: 90 },
  ];
  const QUOTA = 6;
  const qty = { orange: 0, apple: 0, mango: 0 };

  // Returns the priced line and any rule outcome for one product
  const price = p => {
    const q = qty[p.id];
    if (p.id === 'orange') { const free = Math.floor(q / 4); return { total: q * p.price, badge: free ? `+${free} free (buy 4 get 1)` : '' }; }
    if (p.id === 'apple') { const packs = Math.floor(q / 3); return { total: packs * 300 + (q % 3) * p.price, badge: packs ? `${packs} × pack 3 for 300 DZD` : '' }; }
    if (q > QUOTA) return { total: q * p.price, badge: `Quota: max ${QUOTA}`, err: true };
    return { total: q * p.price, badge: '' };
  };
  const fmt = n => n.toLocaleString('fr-FR', { minimumFractionDigits: 2 }).replace(/ /g, ' ');

  const lines = $('#o-lines'), alert = $('#o-alert'), ok = $('#o-ok'), totalEl = $('#o-total');
  lines.innerHTML = PRODUCTS.map(p => `
    <li class="line" data-id="${p.id}">
      <b>${p.name}</b>
      <span class="qty"><button type="button" data-d="-1" aria-label="One less ${p.name}">−</button><output aria-label="${p.name} quantity">0</output><button type="button" data-d="1" aria-label="One more ${p.name}">+</button></span>
      <small>${p.price} DZD / unit</small>
      <span class="slot"></span>
    </li>`).join('');

  let lastBadges = {};
  const render = () => {
    let total = 0, err = null;
    PRODUCTS.forEach(p => {
      const li = lines.querySelector(`[data-id="${p.id}"]`), r = price(p);
      total += r.total;
      li.querySelector('output').textContent = qty[p.id];
      li.classList.toggle('bad', !!r.err);
      // Only re-create the badge when it changes, so its pop animation means "a rule just applied"
      if (lastBadges[p.id] !== r.badge) {
        li.querySelector('.slot').innerHTML = r.badge ? `<span class="badge${r.err ? ' err' : ''}">${r.badge}</span>` : '';
        if (r.badge && !r.err) window.sfx?.('pop');
        lastBadges[p.id] = r.badge;
      }
      if (r.err) err = `Order blocked: max ${QUOTA} ${p.name} per client today, ${qty[p.id]} requested.`;
    });
    totalEl.textContent = `${fmt(total)} DZD`;
    alert.hidden = !err;
    if (err) alert.textContent = err;
    ok.disabled = !total || !!err;
    ok.textContent = err ? 'Order blocked' : total ? `Validate & print · ${fmt(total)} DZD` : 'Add products';
    return total;
  };

  lines.addEventListener('click', e => {
    const b = e.target.closest('button[data-d]');
    if (!b) return;
    const id = b.closest('.line').dataset.id;
    qty[id] = Math.max(0, Math.min(12, qty[id] + +b.dataset.d));
    render();
  });

  const pad = (l, r, w = 28) => l + ' '.repeat(Math.max(1, w - l.length - r.length)) + r;
  ok.addEventListener('click', () => {
    const total = render(), now = new Date();
    const rows = PRODUCTS.filter(p => qty[p.id]).flatMap(p => {
      const r = price(p), out = [pad(`${p.name} x${qty[p.id]}`, fmt(r.total))];
      if (r.badge) out.push(`  ${r.badge}`);
      return out;
    });
    $('#o-paper').textContent = [
      '  FULLLOYAL DISTRIBUTION',
      `BL-${now.getFullYear()}-0${1400 + now.getMinutes()}`,
      now.toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }),
      'Client: Supérette Nour',
      '-'.repeat(28), ...rows, '-'.repeat(28),
      pad('TOTAL', `${fmt(total)} DZD`),
      '', '  Merci pour votre visite',
    ].join('\n');
    $('#o-receipt').hidden = false;
    window.sfx?.('print');
    $('#o-again').focus({ preventScroll: true });
  });
  $('#o-again').addEventListener('click', () => {
    $('#o-receipt').hidden = true;
    PRODUCTS.forEach(p => { qty[p.id] = 0; });
    lastBadges = {};
    render();
    ok.focus({ preventScroll: true });
  });

  render();
  // Self-check of the rules engine
  qty.orange = 8; qty.apple = 4; qty.mango = 7;
  console.assert(price(PRODUCTS[0]).badge === '+2 free (buy 4 get 1)' && price(PRODUCTS[1]).total === 425 && price(PRODUCTS[2]).err, 'order rules');
  qty.orange = qty.apple = qty.mango = 0;
})();
