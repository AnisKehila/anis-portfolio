// FULLLOYAL offline-first sync simulation (moved here from the home hero)
(() => {
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const card = $('#sync'), list = $('#sync-list'), wire = $('#sync-wire'), q = $('#sync-q');
  const wifi = $('#sync-wifi'), cap = $('#sync-caption');
  const shops = ['Café El Bahia', 'Supérette Amine', 'Boulangerie Nour', 'Hanout Djamel', 'Épicerie Salim', 'Kiosque Yasmine', 'Pâtisserie Lina'];
  let online = true, next = 1046, auto = !reduced, visible = true;
  const queued = [];

  const setStatus = (li, cls, text) => { li.className = cls; li.querySelector('em').textContent = text; };
  const send = (li, delay = 0) => setTimeout(() => {
    setStatus(li, 'syncing', 'syncing');
    const done = () => setStatus(li, 'synced', 'synced ✓');
    if (reduced) return done();
    const p = document.createElement('span');
    p.className = 'packet';
    wire.appendChild(p);
    // Timer, not animationend: paused animations (background tab, power saving) never fire it
    setTimeout(() => { p.remove(); done(); }, 700);
  }, delay);
  const updateQueue = () => { q.textContent = queued.length; q.classList.toggle('show', queued.length > 0); };

  const addOrder = () => {
    const li = document.createElement('li');
    li.innerHTML = `<b>#${next++}</b><span>${shops[Math.floor(Math.random() * shops.length)]}</span><em></em>`;
    list.prepend(li);
    while (list.children.length > 4) list.lastElementChild.remove();
    if (online) { setStatus(li, 'syncing', 'sending'); send(li, 150); }
    else { setStatus(li, 'queued', 'queued'); queued.push(li); updateQueue(); }
  };
  const setOnline = on => {
    online = on;
    card.classList.toggle('offline', !on);
    wifi.setAttribute('aria-pressed', on);
    wifi.querySelector('span').textContent = on ? 'Online' : 'Offline';
    if (!on) { cap.textContent = 'No signal. Still taking orders.'; return; }
    const flushed = queued.splice(0);
    flushed.forEach((li, i) => send(li, i * 220));
    setTimeout(updateQueue, flushed.length * 220);
    cap.textContent = flushed.length ? `Back online. ${flushed.length} synced, zero duplicates.` : 'Offline-first, by default.';
  };

  // Any click hands control to the visitor
  const takeOver = () => { auto = false; };
  wifi.addEventListener('click', () => { takeOver(); setOnline(!online); });
  $('#sync-add').addEventListener('click', () => { takeOver(); addOrder(); });

  for (let i = 0; i < 3; i++) addOrder();
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(card);
  let tick = 0;
  setInterval(() => {
    if (!auto || !visible || document.hidden) return;
    tick++;
    if (tick % 5 === 2) setOnline(false);
    else if (tick % 5 === 0) setOnline(true);
    else addOrder();
  }, 1800);
})();

