// Sound effects, synthesized with Web Audio (no files). Toggle lives in the header.
(() => {
  const btn = document.getElementById('sound-btn');
  let on = true, ctx, noise;
  try { on = localStorage.getItem('sound') !== 'off'; } catch {}

  const ac = () => {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  };
  const env = (t, peak, dur) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(ctx.destination);
    return g;
  };
  const tone = (f1, f2, dur, peak = 0.08, type = 'sine', at = 0) => {
    const t = ctx.currentTime + at, o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    o.connect(env(t, peak, dur)); o.start(t); o.stop(t + dur + 0.02);
  };
  const hiss = (freq, q, dur, peak, at = 0, sweepTo) => {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noise; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
    s.connect(f); f.connect(env(t, peak, dur));
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  };

  const SOUNDS = {
    tick: () => tone(1500, 1100, 0.04, 0.05),
    pop: () => tone(520, 980, 0.09, 0.06),
    open: () => { hiss(400, 1.2, 0.32, 0.12, 0, 2400); tone(330, 660, 0.18, 0.04, 'triangle', 0.05); },
    close: () => { hiss(2200, 1.2, 0.26, 0.1, 0, 400); tone(600, 300, 0.14, 0.035, 'triangle'); },
    slide: () => tone(900, 900, 0.025, 0.025, 'square'),
    on: () => { tone(660, 660, 0.08, 0.06); tone(990, 990, 0.12, 0.06, 'sine', 0.08); },
    // Dot-matrix receipt: 9 line feeds over ~0.9 s (matches the receipt's steps(9) animation)
    print: () => {
      for (let line = 0; line < 9; line++) {
        const base = line * 0.1;
        for (let dot = 0; dot < 6; dot++) hiss(3200 + Math.random() * 900, 6, 0.012, 0.09, base + dot * 0.011);
        tone(120, 90, 0.03, 0.05, 'square', base + 0.075); // paper feed thunk
      }
      hiss(1800, 0.8, 0.12, 0.06, 0.95); // tear
    },
  };

  window.sfx = name => {
    if (!on || !SOUNDS[name]) return;
    // Browsers block audio before the first gesture; skip instead of queueing
    if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try { ac(); SOUNDS[name](); } catch {}
  };

  const render = () => {
    btn.setAttribute('aria-pressed', on);
    btn.setAttribute('aria-label', on ? 'Mute sound effects' : 'Turn on sound effects');
    btn.classList.toggle('muted', !on);
  };
  btn.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch {}
    render();
    window.sfx('on');
  });
  render();

  // Generic tick for buttons and links; elements with their own sound opt out with data-sfx
  document.addEventListener('click', e => {
    const el = e.target.closest('button, a, [role="button"]');
    if (!el || el === btn) return;
    window.sfx(el.dataset.sfx || 'tick');
  });
  // Detent ticks on sliders
  document.querySelectorAll('input[type="range"]').forEach(r => {
    let last = -1;
    r.addEventListener('input', () => {
      const step = Math.round((r.value - r.min) / (r.max - r.min) * 10);
      if (step !== last) { last = step; window.sfx('slide'); }
    });
  });
})();
