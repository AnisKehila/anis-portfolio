// Dot-matrix "AK" in the hero card
const GLYPH = [
  '..#....#..#',
  '.#.#...#.#.',
  '#...#..##..',
  '#####..#.#.',
  '#...#..#..#',
  '#...#..#..#',
];
const cols = GLYPH[0].length;
const matrix = document.getElementById('matrix');
const pad = 1;
matrix.style.gridTemplateColumns = `repeat(${cols + pad * 2}, 14px)`;
const dots = [];
for (let r = -pad; r < GLYPH.length + pad; r++) {
  for (let c = -pad; c < cols + pad; c++) {
    const i = document.createElement('i');
    if (GLYPH[r]?.[c] === '#') { i.className = 'on'; dots.push(i); }
    matrix.appendChild(i);
  }
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Pulse a few letter dots blue, like packets syncing
if (!reduced) {
  setInterval(() => {
    dots.forEach(d => d.classList.remove('hot'));
    for (let k = 0; k < 4; k++) dots[Math.floor(Math.random() * dots.length)].classList.add('hot');
  }, 900);
}

// Header: border on scroll, eyes follow cursor, pill shows current section
const header = document.querySelector('.header');
addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 8), { passive: true });
const eyes = document.querySelector('.pill .eyes');
addEventListener('pointermove', e => eyes.style.setProperty('--px', `${2 + Math.round((e.clientX / innerWidth) * 5)}px`), { passive: true });

const label = document.getElementById('pill-label');
const navLinks = document.querySelectorAll('.nav a');
const spy = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    label.textContent = e.target.dataset.label;
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${e.target.id}`));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('section[data-label]').forEach(s => spy.observe(s));

// Reveal on scroll
const reveal = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); } });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => reveal.observe(el));

document.getElementById('year').textContent = new Date().getFullYear();
