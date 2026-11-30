// "Ask me": a guide inside the island. Not a language model: keyword rules that only answer
// from what is published on this page, so it is instant, works offline and makes zero requests.
(() => {
  const island = document.getElementById('island');
  const log = document.getElementById('chat-log'), sugg = document.getElementById('chat-sugg');
  const form = document.getElementById('chat-form'), input = document.getElementById('chat-in');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const jump = (id, after) => () => {
    close();
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    if (after) setTimeout(after, reduced ? 0 : 700);
  };
  const openCard = i => jump('work', () => document.querySelectorAll('.case')[i]?.click());
  const mail = { label: 'Email Anis', fn: () => { location.href = 'mailto:aniskehila22@gmail.com'; } };

  // First matching rule wins, so specific topics come before broad ones
  const RULES = [
    [/^\s*(hi|hey|hello|yo|salam|slm|bonjour|salut)\b/, "Hi. Ask me about Anis's projects, his stack, how he works, or whether he's free for a project."],
    [/are you (an? )?(ai|bot|real|gpt|human)|chatgpt|language model|network request|zero request|how do you work|what are you|who are you/,
      "I'm not a language model. I'm a few hundred lines of keyword rules living in this page, so I answer instantly, work offline and send zero network requests. A bit like FULLLOYAL's field app: no signal, still working."],
    [/fullloyal|full loyal|\berp\b|\bsfa\b|sales force|distribution|\bsic\b|current job|now working|work now/,
      "FULLLOYAL is an ERP and sales force automation ecosystem for distribution companies: six apps on one backend, from the warehouse to the rep in the field. Anis leads the build at SIC Entreprise since 2024: React + MUI back office, Node / Express and MongoDB, an offline-first Expo + SQLite field app, OSRM routing and an MCP adapter.", { label: 'Read the FULLLOYAL case study', fn: () => { location.href = 'fullloyal.html'; } }],
    [/offline|sync|sqlite|no signal|no internet|local.first/,
      "Offline-first is his default. In FULLLOYAL, reps keep taking orders with no signal; orders queue on the phone and sync when the network returns. The FULLLOYAL case study has a live simulation: turn the wifi off and add orders.", { label: 'Try the simulation', fn: () => { location.href = 'fullloyal.html#offline'; } }],
    [/ubins|university|boumerdes|umbb|20 ?%|quota|registration|intern/,
      "UBINS is the University of Boumerdes platform for the 20% master's quota: the seats kept for graduates from other universities or earlier years. As a web intern in 2022, Anis helped move that registration from paper to the web, with frontend work and SEO on a live site.", { label: 'Open the UBINS story', fn: openCard(1) }],
    [/wareed|doctor|health|patient|appointment|clinic/,
      "Wareed was his final-year university project (2023): a platform connecting patients with clinics and doctors, on web and mobile. Patients find a clinic by specialty, availability and location and book online; clinics manage appointments and patient data from a dashboard instead of paper. In a team of four, Anis built the web frontend in React, Material UI, Sass and React Query.", { label: 'Read the Wareed case study', fn: () => { location.href = 'wareed.html'; } }],
    [/catering|foodtrucker|food truck|australia|figma|\bseo\b|landing/,
      "Caterings Hub (now foodtrucker.com.au) is a catering marketplace in Australia. Anis was the frontend developer in 2024: he turned high-fidelity Figma designs into fast, SEO-friendly Next.js pages that hold up on every screen.", { label: 'Open the Caterings story', fn: openCard(3) }],
    [/printer|bluetooth|thermal|receipt/,
      "Field reps print receipts on Bluetooth thermal printers, and the open-source React Native library was unreliable. Anis fixed it and published the fix. The little printer next to his name is a nod to that. Click it.", { label: 'Show the archive', fn: jump('work', () => document.querySelector('.archive')?.scrollIntoView({ behavior: 'smooth', block: 'center' })) }],
    [/open.?source|\boss\b|contribut|pull request|\bpr\b|paper.?dates|calendar|github/,
      "Two open-source fixes stand out: Bluetooth reliability in a React Native thermal printer library, and a merged PR to react-native-paper-dates that keeps months mounted during fast Android scrolls, so the calendar never shows blank space. The rest is on his GitHub.", { label: 'Open his GitHub', fn: () => window.open('https://github.com/AnisKehila', '_blank', 'noopener') }],
    [/\bai\b|\bmcp\b|agent|copilot|claude|llm/,
      "His fifth belief: engineer with AI. He builds agents, MCP servers and copilots, and follows one rule: the more that's at stake, the more a person decides. There's a seesaw you can play with in Beliefs.", { label: 'Show the AI seesaw', fn: jump('beliefs', () => document.getElementById('st-ai')?.scrollIntoView({ behavior: 'smooth', block: 'center' })) }],
    [/belie|value|principle|how (does )?he (work|think)|philosoph|approach/,
      "Five beliefs: 1. If it's slow, it's broken. 2. Data done right, once. 3. Understand the business first. 4. Secure by default. 5. Engineer with AI. Each one has a small drawing you can play with.", { label: 'Show the beliefs', fn: jump('beliefs') }],
    [/slow|fast|speed|perform/,
      "If it's slow, it's broken. People use his apps all day, so a second of waiting costs a lot. Belief 01 lets you replay a list loading at different speeds.", { label: 'Try it', fn: jump('beliefs') }],
    [/stack|tech|tool|language|framework|react|node|typescript|mongo|postgres|docker|next/,
      "Frontend: TypeScript, React, Next.js, TanStack, Tailwind, MUI. Mobile: React Native, Expo, SQLite, offline sync, Bluetooth printing. Backend: Node.js, Express, NestJS. Data: MongoDB, PostgreSQL, MySQL, Redis, Prisma, Drizzle. Ops: Docker, Linux, Coolify, Git. Boring tools, on purpose. They hold up.", { label: 'Show the toolbox', fn: jump('toolbox') }],
    [/degree|study|studied|education|master|bachelor|school|diploma/,
      "He holds an M.Sc. in Information Technology from the University of Boumerdes (2023 to 2025), focused on system design and advanced backend engineering, after a B.Sc. in Computer Science there (2020 to 2023).", { label: 'Show the path', fn: jump('path') }],
    [/experience|career|path|years|background|cv|resume|history/,
      "The path: web intern at the University of Boumerdes (2022), full-stack developer with the Litidea student agency (2023), frontend developer for Caterings Hub, remote (2024), and full-stack lead on FULLLOYAL at SIC Entreprise (2024 to now).", { label: 'Show the path', fn: jump('path') }],
    [/where|based|located|country|city|remote|relocat/,
      "He's in Algeria, working hybrid from Jijel for SIC Entreprise, and he has worked remote with a team in Australia."],
    [/hire|availab|freelance|contract|project|job|work (with|together)|collab|price|rate|cost|salary|budget/,
      "Yes, he's open to new projects and roles. Got a messy workflow that deserves a real app? Email him and he'll reply. For pricing, tell him about the project.", mail],
    [/contact|email|mail|reach|talk|linkedin|phone|call/,
      "The quickest way is email: aniskehila22@gmail.com. He's also on LinkedIn and GitHub. The links are in the header.", mail],
    [/thank|thanks|merci|cool|nice|great|awesome/, "Anytime. Anything else you'd like to know?"],
  ];
  const FALLBACK = ["I only know what's on this page, and I didn't catch that one. Try asking about FULLLOYAL, his stack, his beliefs, or whether he's available.", mail];
  // Every chip must hit a rule above, never the fallback (asserted below)
  const STARTERS = ['Who are you?', 'What is FULLLOYAL?', 'Offline sync', 'UBINS & the 20%', 'Wareed', 'Caterings Hub', 'The printer', 'Open source', 'AI & MCP', 'How does he think?', "What's his stack?", 'Education', 'Career path', 'Where is he based?', 'Is he available?', 'Contact'];

  const answer = q => {
    const s = ' ' + q.toLowerCase() + ' ';
    const hit = RULES.find(([re]) => re.test(s));
    return hit ? hit.slice(1) : FALLBACK;
  };

  const add = (who, text) => {
    const li = document.createElement('li');
    li.className = who;
    li.textContent = text;
    log.append(li);
    log.scrollTop = log.scrollHeight;
    return li;
  };

  let busy = false;
  const ask = async q => {
    q = q.trim();
    if (!q || busy) return;
    busy = true;
    add('me', q);
    const [text, go] = answer(q);
    const li = add('bot typing', '');
    await new Promise(r => setTimeout(r, reduced ? 0 : 450));
    li.classList.remove('typing');
    window.sfx?.('pop');
    if (reduced) li.textContent = text;
    else for (let i = 0; i < text.length; i += 3) {
      li.textContent = text.slice(0, i + 3);
      log.scrollTop = log.scrollHeight;
      await new Promise(r => setTimeout(r, 12));
    }
    if (go) {
      const b = document.createElement('button');
      b.className = 'chat-go'; b.type = 'button'; b.textContent = go.label + ' →';
      b.addEventListener('click', go.fn);
      li.append(b);
    }
    log.scrollTop = log.scrollHeight;
    busy = false;
  };

  STARTERS.forEach(t => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = t;
    b.addEventListener('click', () => ask(t));
    sugg.append(b);
  });
  STARTERS.forEach(t => console.assert(answer(t) !== FALLBACK, 'chip falls through: ' + t));
  // Mouse wheels scroll the chip row sideways
  sugg.addEventListener('wheel', e => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sugg.scrollLeft += e.deltaY; e.preventDefault(); }
  }, { passive: false });
  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); input.value = ''; });

  const open = () => {
    island.classList.remove('talk', 'end');
    island.classList.add('chat');
    if (!log.children.length) add('bot', "Hi, I'm Anis's guide. Ask me anything about his work. I live in this page, so no data leaves your browser.");
    setTimeout(() => input.focus({ preventScroll: true }), 300);
  };
  function close() { island.classList.remove('chat'); }
  document.getElementById('island-ask').addEventListener('click', () => island.classList.contains('chat') ? close() : open());
  document.getElementById('island-close').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && island.classList.contains('chat')) close(); });
})();
