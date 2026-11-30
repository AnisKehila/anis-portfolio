// Hero badge: live local time, drag to swing on its lanyard (damped spring), click to flip
(() => {
  const swing = document.getElementById('badge-swing'), card = document.getElementById('badge-card');
  const timeEl = document.getElementById('b-time');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Local time in Algeria */
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Algiers', hour: '2-digit', minute: '2-digit' });
  const tick = () => { timeEl.textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);

  /* Flip */
  const flip = () => {
    const on = !card.classList.contains('flipped');
    card.classList.toggle('flipped', on);
    card.setAttribute('aria-pressed', on);
    window.sfx?.('pop');
  };
  card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });

  /* Swing physics: angle in degrees, pivot at the top of the strap */
  let angle = 0, vel = 0, dragging = false, moved = 0, last = performance.now(), raf = 0, visible = true;
  let start = null, grab = 0, from = 0;
  // Angle of the pointer around the pivot; positive when it's left of the pivot (CSS rotate is clockwise)
  const pointerAngle = e => { const p = pivot(); return -Math.atan2(e.clientX - p.x, Math.max(20, e.clientY - p.y)) * 180 / Math.PI; };
  const set = a => swing.style.setProperty('--rot', `${a.toFixed(2)}deg`);
  const pivot = () => { const r = swing.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top }; };

  const loop = now => {
    const dt = Math.min(0.032, (now - last) / 1000); last = now;
    if (!dragging) {
      vel += (-38 * angle - 2.2 * vel) * dt; // spring back toward hanging straight
      angle += vel * dt;
      // A faint idle sway so it feels like it's hanging
      const idle = reduced ? 0 : Math.sin(now / 1400) * 1.2;
      set(angle + idle);
    }
    raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
  };
  const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); }).observe(swing);
  document.addEventListener('visibilitychange', run);

  card.addEventListener('pointerdown', e => {
    dragging = true; moved = 0; start = { x: e.clientX, y: e.clientY };
    grab = pointerAngle(e); from = angle;
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', e => {
    if (!dragging) return;
    moved = Math.max(moved, Math.hypot(e.clientX - start.x, e.clientY - start.y));
    if (moved < 5 || reduced) return;
    const target = Math.max(-55, Math.min(55, from + pointerAngle(e) - grab));
    vel = (target - angle) * 30; // fling speed carries into the release
    angle = target; set(angle);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    if (moved < 5) flip();
    else window.sfx?.('tick');
    run();
  };
  card.addEventListener('pointerup', release);
  card.addEventListener('pointercancel', release);

  // A little nudge once it scrolls into view, so people notice it moves
  if (!reduced) setTimeout(() => { vel = 60; run(); }, 1600);
})();
