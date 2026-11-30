// Wareed case study: a miniature booking flow (shared page behaviour lives in case.js)
(() => {
  const $ = s => document.querySelector(s);

  /* Booking demo. shortcut: fixed demo data, no real availability */
  const SPECS = {
    Cardiology: { doc: 'Dr. Amel Ferhat', clinic: 'Heart Care Clinic' },
    Dentistry: { doc: 'Dr. Yacine Brahimi', clinic: 'Smile Dental' },
    Pediatrics: { doc: 'Dr. Lina Saadi', clinic: 'Little Steps Pediatrics' },
  };
  const SLOTS = ['09:00', '09:30', '10:30', '11:00', '14:00', '15:30'];
  const days = [...Array(4)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d; });
  const state = { spec: 'Cardiology', day: 0, slot: null };

  const specEl = $('#d-spec'), dayEl = $('#d-day'), slotEl = $('#d-slot'), docEl = $('#d-doc'), book = $('#d-book');
  const radio = (label, on, extra = '') => `<button type="button" role="radio" aria-checked="${on}" ${extra}>${label}</button>`;
  // Some slots are "taken", varying by specialty and day so the grid feels alive
  const taken = (i) => (i * 7 + state.day * 3 + state.spec.length) % 5 === 0;

  const render = () => {
    specEl.innerHTML = Object.keys(SPECS).map(s => radio(s, s === state.spec, `data-v="${s}"`)).join('');
    dayEl.innerHTML = days.map((d, i) => radio(`${d.toLocaleDateString('en', { weekday: 'short' })}<small>${d.getDate()} ${d.toLocaleDateString('en', { month: 'short' })}</small>`, i === state.day, `data-v="${i}"`)).join('');
    slotEl.innerHTML = SLOTS.map((t, i) => radio(t, t === state.slot, `data-v="${t}" ${taken(i) ? 'disabled aria-label="' + t + ', taken"' : ''}`)).join('');
    const s = SPECS[state.spec];
    docEl.innerHTML = `<span class="av">${s.doc.split(' ')[1][0]}${s.doc.split(' ')[2][0]}</span><span><b>${s.doc}</b><small>${state.spec} · ${s.clinic}</small></span>`;
    book.disabled = !state.slot;
    book.textContent = state.slot ? `Book ${state.slot}` : 'Pick a time';
  };
  const swapDoc = () => { docEl.classList.remove('swap'); void docEl.offsetWidth; docEl.classList.add('swap'); };

  specEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.spec = b.dataset.v; state.slot = null; render(); swapDoc(); });
  dayEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; state.day = +b.dataset.v; state.slot = null; render(); });
  slotEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; state.slot = b.dataset.v; render(); });

  book.addEventListener('click', () => {
    const s = SPECS[state.spec], d = days[state.day];
    $('#d-sum').textContent = `${s.doc} · ${d.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })} at ${state.slot}`;
    $('#d-ticket').hidden = false;
    window.sfx?.('on');
    $('#d-again').focus({ preventScroll: true });
  });
  $('#d-again').addEventListener('click', () => {
    $('#d-ticket').hidden = true;
    state.slot = null; render();
    book.focus({ preventScroll: true });
  });

  // Arrow keys move between options inside each radio group
  [specEl, dayEl, slotEl].forEach(g => g.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const bs = [...g.querySelectorAll('button:not(:disabled)')], i = bs.indexOf(document.activeElement);
    const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length];
    n?.click(); g.querySelector(`button[data-v="${n?.dataset.v}"]`)?.focus();
  }));

  render();
})();
