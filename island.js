// Dynamic island: names the current section, says a line on every section change,
// and opens a wide panel near the bottom of the page.
(() => {
  const island = document.getElementById('island');
  const label = document.getElementById('pill-label');
  const msg = document.getElementById('island-msg');
  const q = document.getElementById('island-q');
  const actions = document.getElementById('island-actions');
  const navLinks = document.querySelectorAll('.nav a');
  const sections = [...document.querySelectorAll('section[data-label]')];

  const LINES = {
    Intro:   { down: "Hi, I'm the pill. I'll narrate as you scroll or ask me anything.", up: 'Back at the start. Try clicking my name.' },
    Work:    { down: 'Four systems, all running in production.', up: 'Back to the work. Hover a card, it tilts.' },
    Path:    { down: 'From university intern to leading an ERP.', up: 'Rewinding the path.' },
    Toolbox: { down: 'Boring tools, on purpose. They hold up.', up: 'Tools again. Same ones, still boring.' },
    Beliefs: { down: 'Each drawing here is live. Play with them.', up: 'Missed one? Try the AI seesaw in 05.' },
    Contact: { down: 'Last stop. The email button copies, too.', up: 'Still here? Say hi.' },
  };
  const FACTS = [
    'This page has no framework. Plain HTML, CSS and a little JS.',
    'The printer up top is real: I fixed a Bluetooth printer library so field reps can print receipts.',
    'The badge in the hero swings. Drag it, then click to flip it.',
    'The dotted underline under my name? Click it. There are other sides.',
    'Press the grid icon next to the logo to see the 12-column layout.',
  ];

  let current = -1, talkTimer, endShown = false, factIdx = 0, hovering = false;

  const say = text => {
    if (island.classList.contains('end') || island.classList.contains('chat')) return;
    msg.textContent = text;
    island.classList.add('talk');
    window.sfx?.('pop');
    clearTimeout(talkTimer);
    talkTimer = setTimeout(() => { if (!hovering) island.classList.remove('talk'); }, 3400);
  };

  const enter = i => {
    if (i === current) return;
    const down = i > current;
    const name = sections[i].dataset.label;
    label.textContent = name;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${sections[i].id}`));
    // First section on load only greets once the loader is out of the way
    const line = LINES[name]?.[current === -1 || down ? 'down' : 'up'];
    current = i;
    if (line) setTimeout(() => say(line), document.getElementById('loader').classList.contains('done') ? 0 : 1400);
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) enter(sections.indexOf(e.target)); });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));

  /* Hover peek: the island opens while the pointer rests on it, with this section's line */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    island.addEventListener('pointerenter', () => {
      hovering = true;
      if (island.classList.contains('end') || island.classList.contains('chat')) return;
      clearTimeout(talkTimer);
      if (!island.classList.contains('talk')) {
        const name = sections[current]?.dataset.label;
        msg.textContent = (LINES[name]?.down || 'Ask me anything.') + ' Or click ✦ Ask to chat.';
        island.classList.add('talk');
      }
    });
    island.addEventListener('pointerleave', () => {
      hovering = false;
      clearTimeout(talkTimer);
      talkTimer = setTimeout(() => island.classList.remove('talk'), 350);
    });
  }

  /* End panel */
  const openEnd = () => {
    if (island.classList.contains('chat')) return; // don't interrupt a conversation
    endShown = true;
    clearTimeout(talkTimer);
    island.classList.remove('talk');
    island.classList.add('end');
    window.sfx?.('open');
  };
  const closeEnd = () => island.classList.remove('end');
  addEventListener('scroll', () => {
    if (endShown) return;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 140) openEnd();
  }, { passive: true });

  document.getElementById('island-close').addEventListener('click', closeEnd);
  addEventListener('keydown', e => { if (e.key === 'Escape') closeEnd(); });

  actions.addEventListener('click', e => {
    const b = e.target.closest('button[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'yes') {
      q.textContent = "Glad it clicked. Let's build something that feels this clear.";
      actions.innerHTML = '<a class="ia-light" href="mailto:aniskehila22@gmail.com">Email me</a><button data-a="fact" class="ia-dark">Surprise me</button>';
    } else if (a === 'no') {
      q.textContent = "Fair. Tell me what felt off and I'll fix it.";
      actions.innerHTML = '<a class="ia-blue" href="mailto:aniskehila22@gmail.com?subject=Portfolio%20feedback">Send feedback</a><button data-a="fact" class="ia-dark">Surprise me</button>';
    } else {
      q.textContent = FACTS[factIdx++ % FACTS.length];
      b.textContent = 'Another one';
    }
  });
})();
