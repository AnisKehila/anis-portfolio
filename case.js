// Shared by the case-study pages: toast, reveal on scroll, tech logos, palette copy, sideways wheel scroll
(() => {
  const $ = s => document.querySelector(s);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  window.toast = (msg, ms = 1800) => {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(window.toast.t); window.toast.t = setTimeout(() => t.classList.remove('show'), ms);
  };

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => reduced ? el.classList.add('in') : io.observe(el));

  // Same vendored Simple Icons as the home page
  const ICONS = {
    'React': 'react', 'MUI': 'mui', 'Sass': 'sass', 'React Query': 'reactquery', 'React Native': 'react', 'Expo': 'expo', 'Tailwind': 'tailwindcss',
    'TypeScript': 'typescript', 'Node.js': 'nodedotjs', 'Express': 'express', 'Prisma': 'prisma', 'PostgreSQL': 'postgresql', 'Redis': 'redis',
    'Docker': 'docker', 'Figma': 'figma', 'MongoDB': 'mongodb', 'SQLite': 'sqlite', 'MCP': 'modelcontextprotocol', 'OSRM': 'openstreetmap',
    'Bluetooth printing': 'bluetooth', 'Coolify': 'coolify', 'Linux': 'linux', 'Git': 'git',
  };
  document.querySelectorAll('.tags span').forEach(t => {
    const slug = ICONS[t.textContent.trim()];
    if (!slug) return;
    t.classList.add('has-ico');
    t.insertAdjacentHTML('afterbegin', `<img src="assets/icons/${slug}.svg" alt="" width="14" height="14" loading="lazy">`);
  });

  document.querySelectorAll('.sw').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.hex); window.toast(`Copied ${b.dataset.hex}`); }
    catch { window.toast(b.dataset.hex); }
  }));

  // Horizontal rails: mouse wheels scroll them sideways
  document.querySelectorAll('.rail').forEach(r => r.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const max = r.scrollWidth - r.clientWidth;
    if ((e.deltaY > 0 && r.scrollLeft < max - 1) || (e.deltaY < 0 && r.scrollLeft > 0)) { r.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false }));
})();
