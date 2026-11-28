// Interactive drawings for the four beliefs
(() => {
  const $ = s => document.querySelector(s);

  /* 01 Speed: replay a list load at the chosen latency */
  {
    const input = $('#speed-in'), out = $('#speed-out'), verdict = $('#speed-verdict'), list = $('#speed-list');
    const rows = [...list.children];
    let timers = [];
    const verdictFor = ms => ms <= 100 ? ['Feels instant', ''] : ms <= 1000 ? ['Noticeable', 'meh'] : ['Broken. People leave.', 'bad'];
    const play = () => {
      const ms = +input.value;
      timers.forEach(clearTimeout); timers = [];
      list.classList.add('loading');
      rows.forEach(r => r.classList.remove('done'));
      rows.forEach((r, i) => timers.push(setTimeout(() => r.classList.add('done'), ms + i * 60)));
      timers.push(setTimeout(() => list.classList.remove('loading'), ms + rows.length * 60));
    };
    const show = () => {
      const ms = +input.value, [txt, cls] = verdictFor(ms);
      out.textContent = ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`;
      verdict.textContent = txt; verdict.className = 'verdict ' + cls;
    };
    input.addEventListener('input', show);
    input.addEventListener('change', play);
    show();
    // Replay once when the stage first scrolls into view
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { play(); o.disconnect(); } }, { threshold: .5 }).observe(list);
  }

  /* 02 Schema: draggable tables, relation lines follow */
  {
    const stage = $('#st-schema');
    const tbl = id => stage.querySelector(`.tbl[data-id="${id}"]`);
    const links = [['ln-a', 'orders', 'clients'], ['ln-b', 'lines', 'orders'], ['ln-c', 'lines', 'products']];
    const draw = () => {
      const s = stage.getBoundingClientRect();
      for (const [pid, a, b] of links) {
        const ra = tbl(a).getBoundingClientRect(), rb = tbl(b).getBoundingClientRect();
        const ax = ra.left + ra.width / 2 - s.left, ay = ra.top + ra.height / 2 - s.top;
        const bx = rb.left + rb.width / 2 - s.left, by = rb.top + rb.height / 2 - s.top;
        const mx = (ax + bx) / 2;
        $('#' + pid).setAttribute('d', `M${ax},${ay} C${mx},${ay} ${mx},${by} ${bx},${by}`);
      }
    };
    stage.querySelectorAll('.tbl').forEach(t => {
      t.addEventListener('pointerdown', e => {
        e.preventDefault();
        t.setPointerCapture(e.pointerId);
        t.classList.add('drag');
        const s = stage.getBoundingClientRect(), r = t.getBoundingClientRect();
        const dx = e.clientX - r.left, dy = e.clientY - r.top;
        const move = ev => {
          const x = Math.max(0, Math.min(s.width - r.width, ev.clientX - s.left - dx));
          const y = Math.max(0, Math.min(s.height - r.height, ev.clientY - s.top - dy));
          t.style.left = `${x}px`; t.style.top = `${y}px`;
          draw();
        };
        const up = () => { t.classList.remove('drag'); t.removeEventListener('pointermove', move); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up); };
        t.addEventListener('pointermove', move);
        t.addEventListener('pointerup', up);
        t.addEventListener('pointercancel', up);
      });
    });
    new ResizeObserver(draw).observe(stage);
    // The .tbl scale transition shifts boxes briefly; redraw once it settles
    stage.addEventListener('transitionend', draw);
  }

  /* 03 Lens: reveal what was meant under what was asked */
  {
    const stage = $('#st-lens'), meant = stage.querySelector('.meant'), lens = stage.querySelector('.lens');
    const place = (cx, cy) => {
      const s = stage.getBoundingClientRect(), m = meant.getBoundingClientRect();
      lens.style.setProperty('--px', `${cx - s.left}px`); lens.style.setProperty('--py', `${cy - s.top}px`);
      meant.style.setProperty('--lx', `${cx - m.left}px`); meant.style.setProperty('--ly', `${cy - m.top}px`);
    };
    const park = () => {
      const s = stage.getBoundingClientRect();
      stage.classList.remove('on');
      place(s.left + s.width * .78, s.top + s.height * .72);
    };
    // On touch the lens floats above the finger so the finger doesn't cover the text
    const at = e => { stage.classList.add('on'); place(e.clientX, e.clientY - (e.pointerType === 'mouse' ? 0 : 80)); };
    stage.addEventListener('pointermove', at);
    stage.addEventListener('pointerdown', at);
    stage.addEventListener('pointerleave', park);
    new ResizeObserver(park).observe(stage);

    // Click: flip the note over to another request and what was really behind it
    const PAIRS = [
      ['Add an export-to-Excel button.', 'Accounting re-types every invoice by hand.'],
      ['Make the app work offline.', 'Reps lose orders in villages with no signal.'],
      ['We need a dashboard.', "The manager can't see which rep is behind until month end."],
      ['Add a deposit field to the booking.', 'Dresses come back damaged and nobody can prove who pays.'],
      ['Let patients cancel online.', 'Doctors lose half a day to no-shows.'],
      ['Add more filters to the stock page.', "The warehouse can't spot what's about to expire."],
    ];
    const notes = stage.querySelector('.notes'), asked = stage.querySelector('.asked strong'), meantTxt = meant.querySelector('strong');
    const count = $('#lens-count');
    let i = 0, busy = false;
    const swap = () => {
      i = (i + 1) % PAIRS.length;
      [asked.textContent, meantTxt.textContent] = PAIRS[i];
      count.textContent = `${i + 1} / ${PAIRS.length}`;
    };
    const next = async () => {
      if (busy) return;
      window.sfx?.('pop');
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return swap();
      busy = true;
      const opt = { duration: 220, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' };
      await notes.animate([{ transform: 'none', opacity: 1 }, { transform: 'perspective(600px) rotateX(85deg) translateY(-6px)', opacity: .3 }], opt).finished;
      swap();
      const back = notes.animate([{ transform: 'perspective(600px) rotateX(-85deg) translateY(6px)', opacity: .3 }, { transform: 'none', opacity: 1 }], { ...opt, duration: 320, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
      await back.finished;
      notes.getAnimations().forEach(a => a.cancel());
      busy = false;
    };
    stage.addEventListener('click', next);
    stage.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } });
  }

  /* 05 AI seesaw: stakes decide who holds the controls */
  {
    const stage = $('#st-ai'), input = $('#ai-stake'), scn = $('#ai-scn'), rule = $('#ai-rule');
    const LEVELS = [
      [25, 'Tagging product photos', 'AI acts. You can undo it.'],
      [50, 'Drafting a reply to a client', 'AI drafts. You hit send.'],
      [75, 'Suggesting a restock quantity', 'AI suggests. You approve.'],
      [101, 'Posting a payment to an invoice', 'You decide. AI lays out the facts.'],
    ];
    const update = () => {
      const v = +input.value, t = v / 100;
      stage.style.setProperty('--tilt', `${(-12 + t * 24).toFixed(1)}deg`);
      stage.style.setProperty('--ai-s', (1.15 - t * 0.3).toFixed(2));
      stage.style.setProperty('--you-s', (0.85 + t * 0.3).toFixed(2));
      const [, s, r] = LEVELS.find(([max]) => v < max);
      scn.textContent = s; rule.textContent = r;
    };
    input.addEventListener('input', update);
    update();
  }

  /* 04 Roles: each role sees only what its job needs */
  {
    const stage = $('#st-roles'), badge = $('#role-badge');
    const buttons = stage.querySelectorAll('.seg button'), fields = stage.querySelectorAll('.record p');
    const labels = { admin: 'admin', manager: 'manager', rep: 'sales rep' };
    const set = role => {
      buttons.forEach(b => b.setAttribute('aria-checked', b.dataset.role === role));
      badge.textContent = labels[role];
      fields.forEach(p => {
        const locked = !p.dataset.roles.split(' ').includes(role);
        p.classList.toggle('locked', locked);
        p.querySelector('b').setAttribute('aria-label', locked ? 'Hidden for this role' : p.querySelector('b').textContent);
      });
    };
    buttons.forEach(b => b.addEventListener('click', () => set(b.dataset.role)));
    stage.querySelector('.seg').addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const arr = [...buttons], i = arr.findIndex(b => b.getAttribute('aria-checked') === 'true');
      const next = arr[(i + (e.key === 'ArrowRight' ? 1 : arr.length - 1)) % arr.length];
      next.focus(); set(next.dataset.role);
    });
    set('admin');
  }
})();
