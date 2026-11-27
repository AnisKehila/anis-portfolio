const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const hero = $('.hero');

/* ---------- Loader ---------- */
(() => {
  const loader = $('#loader'), fill = $('#loader-fill'), pct = $('#loader-pct');
  let seen = false;
  try { seen = sessionStorage.getItem('booted') === '1'; } catch {}
  const finish = () => {
    if (loader.classList.contains('done')) return;
    loader.classList.add('done');
    hero.classList.add('ready');
    try { sessionStorage.setItem('booted', '1'); } catch {}
  };
  if (reduced || seen) { loader.style.display = 'none'; hero.classList.add('ready'); return; }
  loader.addEventListener('click', finish);
  const start = performance.now(), dur = 1300;
  const tick = now => {
    const p = Math.min(1, (now - start) / dur);
    const v = Math.round((1 - Math.pow(1 - p, 3)) * 100);
    fill.style.width = v + '%'; pct.textContent = v;
    if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 250);
  };
  requestAnimationFrame(tick);
  setTimeout(finish, 2500); // never trap the visitor if rAF is paused (background tab, headless)
})();

/* ---------- Toast ---------- */
const toast = (msg) => {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1800);
};

/* ---------- Header: border, eyes, section pill, scroll ring ---------- */
const header = $('.header');
const ring = $('#ring');
const RING = 56.55;
const onScroll = () => {
  header.classList.toggle('scrolled', scrollY > 8);
  const max = document.documentElement.scrollHeight - innerHeight;
  ring.style.strokeDashoffset = RING * (1 - (max > 0 ? scrollY / max : 0));
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const pillEyes = $('.pill .eyes');
const coords = $('#coords');
addEventListener('pointermove', e => {
  pillEyes.style.setProperty('--px', `${2 + Math.round((e.clientX / innerWidth) * 5)}px`);
  coords.innerHTML = `x ${Math.round(e.clientX)} &nbsp; y ${Math.round(e.clientY + scrollY)}`;
}, { passive: true });

const label = $('#pill-label');
const navLinks = $$('.nav a');
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting || label.textContent === e.target.dataset.label) return;
    label.classList.add('swap');
    setTimeout(() => { label.textContent = e.target.dataset.label; label.classList.remove('swap'); }, 180);
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
$$('section[data-label]').forEach(s => spy.observe(s));

/* ---------- Grid overlay ---------- */
$('#grid-btn').addEventListener('click', e => {
  const on = $('#grid-overlay').classList.toggle('on');
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.querySelector('.tip').textContent = on ? 'Hide the grid' : 'Show the grid';
});
$$('.grid-overlay i').forEach((i, n) => i.style.transitionDelay = `${n * 35}ms`);

/* ---------- Colour chip ---------- */
$('#color-chip').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('#F8F9FA'); toast('Copied #F8F9FA to clipboard'); }
  catch { toast('#F8F9FA, the page surface'); }
});

$('#copy-mail').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('aniskehila22@gmail.com'); toast('Email copied'); }
  catch { location.href = 'mailto:aniskehila22@gmail.com'; }
});

/* ---------- Name: click to see other sides ---------- */
(() => {
  const el = $('#name');
  const sides = ['Anis Kehila', 'ERP builder', 'offline-first nerd', 'bug exterminator'];
  let i = 0, busy = false;
  const render = (text, cls) => {
    el.innerHTML = '';
    [...text].forEach((c, n) => {
      const s = document.createElement('span');
      s.className = 'ch ' + (cls || '');
      s.textContent = c;
      s.style.animationDelay = `${n * 28}ms`;
      el.appendChild(s);
    });
  };
  render(sides[0]);
  el.addEventListener('click', () => {
    if (busy) return;
    i = (i + 1) % sides.length;
    const next = sides[i];
    el.setAttribute('aria-label', i ? `Anis Kehila, ${next}. Click again.` : 'Anis Kehila. Click to see other sides.');
    if (reduced) { el.classList.toggle('side', i > 0); render(next); return; }
    busy = true;
    el.querySelectorAll('.ch').forEach(s => s.classList.add('out'));
    setTimeout(() => {
      el.classList.toggle('side', i > 0);
      render(next, 'in');
      busy = false;
    }, 380 + el.childElementCount * 28);
  });
})();

/* ---------- Live size label on the selection frame ---------- */
const frame = $('#frame'), dim = $('#dim');
new ResizeObserver(() => { dim.textContent = `${frame.offsetWidth} × ${frame.offsetHeight}`; }).observe(frame);

/* ---------- Printer mascot ---------- */
(() => {
  const p = $('#printer'), r = $('#receipt');
  const lines = ['1x idea', '1x schema', '1x API', '1x app', '0x bugs*'];
  p.addEventListener('click', () => {
    if (p.classList.contains('printing')) return;
    const t = new Date().toTimeString().slice(0, 5);
    const pick = lines.sort(() => Math.random() - .5).slice(0, 2).join('\n');
    r.textContent = `ANIS & CO\n${t}\n--------\n${pick}\n--------\nTOTAL: ∞\nthanks!`;
    p.classList.add('printing');
    toast('Printing… (I actually fixed a Bluetooth printer lib)');
    setTimeout(() => p.classList.remove('printing'), 3600);
  });
})();

/* ---------- Offline-first sync demo ---------- */
(() => {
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
  wifi.addEventListener('click', () => { auto = false; setOnline(!online); });
  $('#sync-add').addEventListener('click', () => { auto = false; addOrder(); });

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

/* ---------- Hero background: drifting streaks that reach for the cursor ---------- */
(() => {
  const cv = $('#bg'), ctx = cv.getContext('2d');
  let w, h, dpr, parts = [], mouse = { x: -999, y: -999 }, running = false;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = cv.offsetWidth; h = cv.offsetHeight;
    cv.width = w * dpr; cv.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(60, (w * h) / 22000));
    parts = Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2, s = .15 + Math.random() * .35;
      return { x: Math.random() * w, y: Math.random() * h, vx: Math.cos(a) * s, vy: Math.sin(a) * s, len: 20 + Math.random() * 60 };
    });
  };
  const draw = () => {
    ctx.clearRect(0, 0, w, h);
    for (const p of parts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < -80) p.x = w + 80; if (p.x > w + 80) p.x = -80;
      if (p.y < -80) p.y = h + 80; if (p.y > h + 80) p.y = -80;
      const sp = Math.hypot(p.vx, p.vy);
      ctx.strokeStyle = 'rgba(11,87,208,.10)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - (p.vx / sp) * p.len, p.y - (p.vy / sp) * p.len); ctx.stroke();
      ctx.fillStyle = 'rgba(31,31,31,.18)'; ctx.fillRect(p.x - .75, p.y - .75, 1.5, 1.5);
      const d = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (d < 160) {
        ctx.strokeStyle = `rgba(11,87,208,${(1 - d / 160) * .35})`;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
    }
    if (running) requestAnimationFrame(draw);
  };
  resize();
  addEventListener('resize', resize);
  hero.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); mouse = { x: e.clientX - b.left, y: e.clientY - b.top }; });
  hero.addEventListener('pointerleave', () => { mouse = { x: -999, y: -999 }; });
  if (reduced) { draw(); return; }
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !running) { running = true; requestAnimationFrame(draw); }
    else if (!e.isIntersecting) running = false;
  }).observe(hero);
})();

/* ---------- Magnetic buttons ---------- */
if (finePointer && !reduced) {
  $$('.magnetic').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
    });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
}

/* ---------- Section headings: split into words ---------- */
$$('.sec-head h2').forEach(h => {
  let d = 0;
  const wrap = node => {
    const w = document.createElement('span'), inner = document.createElement('span');
    w.className = 'w'; inner.style.setProperty('--d', d++);
    inner.appendChild(node); w.appendChild(inner);
    return w;
  };
  [...h.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        frag.appendChild(/^\s+$/.test(t) ? document.createTextNode(t) : wrap(document.createTextNode(t)));
      });
      h.replaceChild(frag, n);
    } else {
      const ph = document.createComment('');
      h.replaceChild(ph, n);
      h.replaceChild(wrap(n), ph);
    }
  });
});

/* ---------- Case cards: tilt + spotlight, scramble the big number ---------- */
if (finePointer && !reduced) {
  $$('.case').forEach(c => {
    c.addEventListener('pointermove', e => {
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', `${x * 100}%`); c.style.setProperty('--my', `${y * 100}%`);
      c.style.transform = `rotateX(${(.5 - y) * 6}deg) rotateY(${(x - .5) * 8}deg) translateY(-6px)`;
    });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });
}
const scramble = el => {
  const final = el.textContent, chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  const start = performance.now(), dur = 900;
  const step = now => {
    const p = Math.min(1, (now - start) / dur);
    el.textContent = [...final].map((ch, i) =>
      /[A-Za-z0-9]/.test(ch) && i / final.length > p ? chars[Math.floor(Math.random() * chars.length)] : ch
    ).join('');
    if (p < 1) requestAnimationFrame(step); else el.textContent = final;
  };
  requestAnimationFrame(step);
};

/* ---------- Reveal on scroll ---------- */
const reveal = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    if (!reduced) e.target.querySelectorAll('.big').forEach(scramble);
    reveal.unobserve(e.target);
  });
}, { threshold: 0.12 });
$$('.reveal').forEach(el => reveal.observe(el));

$('#year').textContent = new Date().getFullYear();
