/* =============================================================
   The desktop: icons, windows, menus, taskbar, wallpaper.
   Content lives in content.js. Each app has its own file.
   ============================================================= */

const $ = id => document.getElementById(id);
const isPhone = () => window.matchMedia('(max-width: 700px)').matches;

// Remembers small preferences. Fails quietly in private browsing.
const store = {
  get(key) { try { return localStorage.getItem('jonix-' + key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem('jonix-' + key, value); return true; } catch { return false; } },
};

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  svg.setAttribute('class', 'ico');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', '#i-' + name);
  svg.append(use);
  return svg;
}


/* -------------------------------------------------------------
   Apps. To add one: make src/_includes/window-NAME.html, include
   it in index.html, add a symbol to icons.svg and a line here.
   `needs` lists its scripts. They're only fetched when somebody
   opens the app, so a new app costs nothing until it's used.
   `desktop` gives it an icon, `game` puts it in the games folder.
   Everything else is in the Start menu, unless it's `hidden`.
   ------------------------------------------------------------- */

const apps = {
  bio:        { label: 'about',      desktop: true },
  projects:   { label: 'projects',   desktop: true },
  blog:       { label: 'blog',       desktop: true },
  links:      { label: 'links',      desktop: true },
  contact:    { label: 'contact',    desktop: true },
  guestbook:  { label: 'guestbook',  desktop: true },
  music:      { label: 'tape deck',  desktop: true, needs: ['music'] },
  beats:      { label: 'beats',      desktop: true, needs: ['music', 'beats'] },
  paint:      { label: 'paint',      desktop: true, needs: ['paint'] },
  games:      { label: 'games',      desktop: true },
  terminal:   { label: 'terminal',   desktop: true, needs: ['cat', 'screensaver', 'music', 'terminal'] },
  melissa:    { label: 'melissa',    desktop: true, hidden: true, run: () => triggerMelissa() },
  bin:        { label: 'bin',        desktop: true },
  today:      { label: 'today',      needs: ['today'] },
  appearance: { label: 'appearance', needs: ['cat', 'screensaver'] },
  solitaire:  { label: 'solitaire',  game: true, needs: ['solitaire'] },
  mines:      { label: 'mines',      game: true, needs: ['mines'] },
  snake:      { label: 'snake',      game: true, needs: ['snake'] },
  bricks:     { label: 'bricks',     game: true, needs: ['cat', 'arcade'] },
  ping:       { label: 'ping',       game: true, needs: ['cat', 'arcade'] },
  pet:        { label: 'pet',        game: true, needs: ['pet'] },
  construction: { label: 'under construction', hidden: true },
};
const onOpen = {}, onClose = {};   // apps can hook in here

// Fetches scripts in order, once each
const loading = {};
function load(...files) {
  return files.reduce((ready, file) => ready.then(() => loading[file] ??= new Promise((done, fail) => {
    document.head.append(el('script', { src: 'js/' + file + '.js', onload: done, onerror: () => { delete loading[file]; fail(new Error(file)); } }));
  })), Promise.resolve());
}


/* -------------------------------------------------------------
   Windows
   ------------------------------------------------------------- */

let topZ = 10;
let activeId = null;

function openApp(id) {
  const app = apps[id];
  if (!app) return false;
  $('toast').hidden = true;
  if (app.run) { app.run(); return true; }
  const win = $('win-' + id);
  if (!win.classList.contains('open')) {
    win.classList.add('open', 'opening');
    setTimeout(() => win.classList.remove('opening'), 200);
    clearOfIcons(win);
    keepOnScreen(win);
  }
  win.classList.remove('shaded');
  if (!$('task-' + id)) addTask(id);
  focusWindow(id);
  load(...app.needs || []).then(
    () => { if (win.classList.contains('open')) onOpen[id]?.(); },
    () => toast('Sorry', `${app.label} didn't load. Please try again.`));
  return true;
}

function closeWindow(id) {
  $('win-' + id).classList.remove('open');
  $('task-' + id)?.remove();
  if (onClose[id]) onClose[id]();
  focusNext();
}

function minimiseWindow(id) {
  $('win-' + id).classList.remove('open');
  focusNext();
}

function maximiseWindow(id) {
  const win = $('win-' + id);
  win.classList.remove('shaded');
  if (win.dataset.before) {
    win.style.cssText = win.dataset.before;
    win.style.zIndex = topZ;
    delete win.dataset.before;
  } else {
    win.dataset.before = win.style.cssText;
    Object.assign(win.style, { left: 0, top: 0, width: '100%', height: '100%' });
  }
}

function focusWindow(id) {
  document.querySelectorAll('.window.active, .task.active').forEach(n => n.classList.remove('active'));
  activeId = id;
  if (!id) return;
  $('win-' + id).style.zIndex = ++topZ;
  $('win-' + id).classList.add('active');
  $('task-' + id)?.classList.add('active');
}

function focusNext() {
  const open = [...document.querySelectorAll('.window.open')].sort((a, b) => b.style.zIndex - a.style.zIndex);
  focusWindow(open.length ? open[0].id.slice(4) : null);
}

// First time a window opens, start it to the right of the icon columns
function clearOfIcons(win) {
  if (win.dataset.placed || isPhone()) return;
  win.dataset.placed = 1;
  const edge = Math.max(...[...document.querySelectorAll('.icon:not(#icon-bin)')].map(i => i.getBoundingClientRect().right));
  const extra = edge + 24 - 300;
  if (extra > 0) win.style.left = win.offsetLeft + extra + 'px';
}

function keepOnScreen(win) {
  const desk = $('desktop');
  const w = Math.min(win.offsetWidth, desk.clientWidth - 16);
  const h = Math.min(win.offsetHeight, desk.clientHeight - 16);
  if (isPhone() || win.dataset.before) return;
  win.style.width = w + 'px';
  win.style.height = h + 'px';
  win.style.left = Math.max(8, Math.min(win.offsetLeft, desk.clientWidth - w - 8)) + 'px';
  win.style.top = Math.max(8, Math.min(win.offsetTop, desk.clientHeight - h - 8)) + 'px';
}

function addTask(id) {
  const btn = el('button', { className: 'task', id: 'task-' + id, title: apps[id].label }, icon(id), el('span', { textContent: apps[id].label }));
  btn.setAttribute('aria-label', apps[id].label);
  btn.onclick = () => {
    const open = $('win-' + id).classList.contains('open');
    if (open && activeId === id) minimiseWindow(id); else openApp(id);
  };
  $('taskbar-buttons').append(btn);
}

document.querySelectorAll('.window').forEach(win => {
  const id = win.id.slice(4);
  const bar = win.querySelector('.titlebar');
  const actions = { close: closeWindow, minimise: minimiseWindow, maximise: maximiseWindow };

  win.addEventListener('pointerdown', () => { if (activeId !== id) focusWindow(id); });
  bar.addEventListener('click', e => {
    const btn = e.target.closest('[data-do]');
    if (btn) actions[btn.dataset.do](id);
  });
  // Double-click a title bar to roll the window up, as on a Mac of the time
  bar.addEventListener('dblclick', e => { if (!e.target.closest('button') && !isPhone()) win.classList.toggle('shaded'); });

  dragFrom(bar, win, (start, dx, dy) => {
    const desk = $('desktop');
    win.style.left = Math.max(80 - start.w, Math.min(start.x + dx, desk.clientWidth - 80)) + 'px';
    win.style.top = Math.max(0, Math.min(start.y + dy, desk.clientHeight - 30)) + 'px';
  });
  dragFrom(win.querySelector('.resize-handle'), win, (start, dx, dy) => {
    win.style.width = Math.max(260, start.w + dx) + 'px';
    win.style.height = Math.max(160, start.h + dy) + 'px';
  });
});

function dragFrom(handle, win, move) {
  handle.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button') || isPhone() || win.dataset.before) return;
    const start = { x: win.offsetLeft, y: win.offsetTop, w: win.offsetWidth, h: win.offsetHeight };
    const onMove = ev => move(start, ev.clientX - e.clientX, ev.clientY - e.clientY);
    const stop = () => { handle.removeEventListener('pointermove', onMove); };
    handle.setPointerCapture(e.pointerId);
    handle.addEventListener('pointermove', onMove);
    handle.addEventListener('pointerup', stop, { once: true });
    handle.addEventListener('pointercancel', stop, { once: true });
  });
}


/* -------------------------------------------------------------
   Icons: double-click with a mouse, tap on a phone, Enter on a keyboard
   ------------------------------------------------------------- */

function desktopIcon(id) {
  const btn = el('button', { className: 'icon', id: 'icon-' + id }, icon(id), el('span', { textContent: apps[id].label }));
  let touched = false;
  const select = on => { document.querySelectorAll('.icon.selected').forEach(i => i.classList.remove('selected')); if (on) btn.classList.add('selected'); };
  btn.onpointerdown = e => { touched = e.pointerType !== 'mouse'; };
  btn.onclick = e => { select(true); if (touched || e.detail === 0) { select(false); openApp(id); } };
  btn.ondblclick = () => { if (!touched) { select(false); openApp(id); } };
  return btn;
}
Object.keys(apps).filter(id => apps[id].desktop).forEach(id => $('icons').append(desktopIcon(id)));


/* -------------------------------------------------------------
   Start menu and window menus
   ------------------------------------------------------------- */

function toggleStart(open = !$('start-menu').classList.contains('open')) {
  $('start-menu').classList.toggle('open', open);
  $('start-btn').setAttribute('aria-expanded', open);
}
$('start-btn').onclick = () => toggleStart();

function startItem(iconName, label, action) {
  const btn = el('button', {}, icon(iconName), label);
  btn.onclick = () => { toggleStart(false); action(); };
  $('start-items').append(btn);
}
Object.keys(apps).filter(id => !apps[id].hidden && !apps[id].game).forEach(id => startItem(id, apps[id].label, () => openApp(id)));
$('start-items').append(el('hr'));
startItem('computer', 'shut down...', () => setTimeout(triggerBSOD, 300));

// menus.APP = { File: [['Label', action], ...], ... }
function setMenus(id, menus) {
  const bar = $('win-' + id).querySelector('.menubar');
  bar.replaceChildren(...Object.entries(menus).map(([name, items]) => {
    const list = el('ul');
    items.forEach(([label, action]) => {
      const btn = el('button', { textContent: label });
      btn.onclick = () => { closeMenus(); action(); };
      list.append(el('li', {}, btn));
    });
    const top = el('button', { textContent: name });
    top.setAttribute('aria-haspopup', 'true');
    const menu = el('div', { className: 'menu' }, top, list);
    top.onclick = () => { const was = menu.classList.contains('open'); closeMenus(); menu.classList.toggle('open', !was); };
    // Once one menu is open, sliding along the bar opens the others
    menu.onpointerenter = e => { if (e.pointerType === 'mouse' && bar.querySelector('.open') && !menu.classList.contains('open')) { closeMenus(); menu.classList.add('open'); } };
    return menu;
  }));
}
function closeMenus() { document.querySelectorAll('.menu.open').forEach(m => m.classList.remove('open')); }

document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.menu')) closeMenus();
  if (!e.target.closest('#start-menu, #start-btn')) toggleStart(false);
  if (!e.target.closest('.icon')) document.querySelectorAll('.icon.selected').forEach(i => i.classList.remove('selected'));
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenus(); toggleStart(false); } });


/* -------------------------------------------------------------
   Fill the windows from content.js
   ------------------------------------------------------------- */

const paragraphs = text => text.trim().split(/\n\s*\n/).map(p => el('p', { textContent: p }));
const plural = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
const outside = (props, ...kids) => el('a', { target: '_blank', rel: 'noopener', ...props }, ...kids);
const close = id => ['Close', () => closeWindow(id)];

$('bio-text').append(...paragraphs(bioText));
setMenus('bio', { File: [['Say hello', () => openApp('contact')], close('bio')] });

projects.forEach(p => {
  const kids = [icon(p.icon), el('b', { textContent: p.title }), el('span', { textContent: p.description }), el('small', { textContent: p.status })];
  const card = p.url ? outside({ href: p.url, className: 'project' }, ...kids) : el('button', { className: 'project' }, ...kids);
  if (p.opens) card.onclick = () => openApp(p.opens);
  $('projects-list').append(card);
});
$('projects-status').textContent = plural(projects.length, 'project');
setMenus('projects', { File: [close('projects')] });

links.forEach(l => $('links-list').append(outside({ href: l.url, className: 'row' }, icon('links'), l.label)));
$('links-status').textContent = plural(links.length, 'link');
setMenus('links', { File: [['Contact', () => openApp('contact')], close('links')] });

const posts = blogPosts.filter(p => !p.draft);
const longDate = d => new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

function showPosts() {
  $('blog-view').className = 'window-content list';
  $('blog-view').replaceChildren(...posts.map(p => {
    const row = el('button', { className: 'row' }, icon('blog'), p.title, el('small', { textContent: longDate(p.date) }));
    row.onclick = () => showPost(p);
    return row;
  }));
  $('blog-status').textContent = plural(posts.length, 'post');
}
function showPost(p) {
  $('blog-view').className = 'window-content paper';
  $('blog-view').replaceChildren(el('h3', { textContent: p.title }), el('p', { className: 'date', textContent: longDate(p.date) }), ...paragraphs(p.body));
  $('blog-view').scrollTop = 0;
  $('blog-status').replaceChildren(el('a', { href: '/blog/' + p.slug + '/', textContent: 'Link to this post' }));
}
showPosts();
setMenus('blog', { File: [['All posts', showPosts], close('blog')] });

if (guestbook.length) {
  $('guestbook-list').append(...guestbook.map(g => el('div', { className: 'entry' }, el('b', { textContent: g.name }), el('small', { textContent: longDate(g.date) }), el('p', { textContent: g.message }))));
} else $('guestbook-list').append(el('p', { className: 'empty' }, el('img', { src: 'img/tab-sit.svg', alt: '' }), "No messages yet."));

const games = Object.keys(apps).filter(id => apps[id].game);
games.forEach(id => { const row = el('button', { className: 'row', id: 'game-' + id }, icon(id), apps[id].label); row.onclick = () => openApp(id); $('games-list').append(row); });
$('games-status').textContent = plural(games.length, 'game');
setMenus('games', { File: [close('games')] });

const binItem = (iconName, label, action) => { const row = el('button', { className: 'row' }, icon(iconName), label); row.onclick = action; $('bin-list').append(row); };
binItem('construction', 'under_construction.gif', () => openApp('construction'));
binItem('computer', 'windows_95_theme.tar.gz', () => triggerBSOD());
setMenus('bin', { File: [['Empty bin', () => toast('Bin', "The bin can't be emptied while the cat's asleep in it.")], close('bin')] });


/* -------------------------------------------------------------
   Contact form
   ------------------------------------------------------------- */

// Contact and guestbook both arrive by email, through Formspree
async function sendForm(e, status, thanks) {
  e.preventDefault();
  const form = e.target, send = form.querySelector('[type=submit]');
  send.disabled = true;
  status.textContent = 'Sending...';
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(res.status);
    form.reset();
    status.textContent = thanks;
  } catch {
    status.textContent = "That didn't send. Please try again.";
  }
  send.disabled = false;
}
$('contact-form').onsubmit = e => sendForm(e, $('contact-status'), 'Thanks for getting in touch!');
$('guestbook-form').onsubmit = e => sendForm(e, $('guestbook-status'), "Thanks! Your message will appear once I've approved it.");
setMenus('guestbook', { File: [close('guestbook')] });
setMenus('contact', { File: [['Send', () => $('contact-form').requestSubmit()], close('contact')] });


/* -------------------------------------------------------------
   Wallpaper and title bar colours
   ------------------------------------------------------------- */

// A sun setting over a perspective grid, in whichever colours it's given
function horizon(c, uid) {
  let grid = '';
  for (let i = -16; i <= 16; i++) grid += `<path d="M${960 + i * 26} 590L${960 + i * 230} 900"/>`;
  for (let i = 0; i < 11; i++) { const y = 590 + 310 * (i / 10) ** 2.1; grid += `<path d="M0 ${y}H1600"/>`; }
  let bands = '';
  for (let i = 0; i < 7; i++) bands += `<rect x="700" y="${410 + i * 27}" width="520" height="${3 + i * 2.6}" fill="#000"/>`;
  const stars = c.stars ? Array.from({ length: 90 }, (_, i) => `<rect x="${(i * 397) % 1600}" y="${(i * i * 53) % 480}" width="${1 + i % 3}" height="${1 + i % 3}" fill="#fff" opacity="${.3 + (i % 5) / 8}"/>`).join('') : '';
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c.cloud}"><rect x="0" y="24" width="220" height="12"/><rect x="28" y="12" width="150" height="12"/><rect x="60" y="0" width="70" height="12"/><rect x="-40" y="36" width="190" height="12"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="${uid}s" x2="0" y2="1"><stop stop-color="${c.sky[0]}"/><stop offset=".6" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/></linearGradient>
      <linearGradient id="${uid}o" x2="0" y2="1"><stop stop-color="${c.sun[0]}"/><stop offset="1" stop-color="${c.sun[1]}"/></linearGradient>
      <linearGradient id="${uid}g" x2="0" y2="1"><stop stop-color="${c.ground[0]}"/><stop offset="1" stop-color="${c.ground[1]}"/></linearGradient>
      <mask id="${uid}m"><rect width="1600" height="900" fill="#fff"/>${bands}</mask>
    </defs>
    <rect width="1600" height="592" fill="url(#${uid}s)"/>${stars}
    <circle cx="960" cy="400" r="215" fill="url(#${uid}o)" mask="url(#${uid}m)"/>
    ${cloud(1230, 190, 1.1)}${cloud(470, 280, .9)}${cloud(1330, 400, .7)}
    <path d="M0 592V520l90-46 70 40 110-84 120 96 90-40 130 78 150 28zM1600 592V500l-80-52-90 66-100-34-120 70-160 42z" fill="${c.hills}"/>
    <rect y="590" width="1600" height="310" fill="url(#${uid}g)"/>
    <g stroke="${c.line}" stroke-width="2" fill="none">${grid}</g>
  </svg>`;
}
function confetti(uid) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><defs><pattern id="${uid}p" width="180" height="180" patternUnits="userSpaceOnUse">
    <rect width="180" height="180" fill="#bfeee6"/><g fill="none" stroke-width="7" stroke-linecap="square"><path d="M14 40l14-14 14 14 14-14 14 14" stroke="#f0709a"/><path d="M120 128l14-14 14 14 14-14" stroke="#6b3fa0"/></g>
    <circle cx="136" cy="44" r="17" fill="#ffd9a0"/><path d="M34 112h38l-19 34z" fill="#c9a0dc"/><path d="M92 82l9 9-9 9-9-9zM12 164h12v12H12zM166 84h9v9h-9z" fill="#3b1f5c"/></pattern></defs><rect width="100%" height="100%" fill="url(#${uid}p)"/></svg>`;
}
const day = { sky: ['#b9a2e3', '#f1b9d6', '#ffdccb'], sun: ['#fff0b8', '#ff83ab'], ground: ['#a27fd6', '#e6a9d0'], hills: '#9c7bcd', line: '#ffe6f2', cloud: '#fff4f8' };
const sea = { sky: ['#7fc9dc', '#bfe9e4', '#fff1d6'], sun: ['#fffbe0', '#ffb59a'], ground: ['#4fb3c4', '#9fe0d8'], hills: '#6fa9cf', line: '#e8fffb', cloud: '#ffffff' };
const sand = { sky: ['#f0709a', '#ffa98a', '#ffe0a0'], sun: ['#fff6c8', '#ff8f6b'], ground: ['#c4577f', '#f3a07f'], hills: '#8a3f7c', line: '#ffd9b8', cloud: '#ffd3c4' };
const night = { sky: ['#170b33', '#4a1f78', '#c4498f'], sun: ['#ffe08a', '#ff4f93'], ground: ['#2a1152', '#16082e'], hills: '#1d0d3d', line: '#5fe3e0', cloud: '#8a4aa8', stars: true };

const wallpapers = {
  dusk:     { label: 'Dusk', svg: uid => horizon(day, uid) },
  seaside:  { label: 'Seaside', svg: uid => horizon(sea, uid) },
  midnight: { label: 'Midnight', svg: uid => horizon(night, uid) },
  desert:   { label: 'Desert', svg: uid => horizon(sand, uid) },
  confetti: { label: 'Confetti', svg: confetti },
  lavender: { label: 'Lavender', css: 'radial-gradient(ellipse at 30% 40%, #c9a0dc66, transparent 60%), radial-gradient(ellipse at 75% 70%, #ff8fab55, transparent 55%), #d8c8e0' },
  peach:    { label: 'Peach', css: '#ffc4a3' },
  teal:     { label: 'Teal', css: '#3d9a9b' },
  plum:     { label: 'Plum', css: '#4b2a6e' },
};
if (site.wallpaper) wallpapers.custom = { label: 'Original', css: `url("img/${site.wallpaper}") center / cover` };
if (store.get('painting')) wallpapers.painting = { label: 'My painting', css: `url("${store.get('painting')}") center / cover` };

function paintWallpaper(node, id, uid) {
  const w = wallpapers[id];
  node.style.background = w.css || '';
  node.innerHTML = w.svg ? w.svg(uid) : '';
}
function setWallpaper(id) {
  if (!wallpapers[id]) return false;
  paintWallpaper($('wallpaper'), id, 'wp');
  drawAppearance(id);
  keepLook({ paper: id });
  return true;
}
function drawAppearance(current) {
  $('wallpaper-list').replaceChildren(...Object.keys(wallpapers).map(id => {
    const thumb = el('i');
    paintWallpaper(thumb, id, 'th-' + id);
    const btn = el('button', {}, thumb, wallpapers[id].label);
    btn.setAttribute('aria-pressed', id === current);
    btn.onclick = () => setWallpaper(id);
    return btn;
  }));
}
const accents = { rose: ['#d3b0ea', '#ffb0c5'], mint: ['#a9ecdd', '#d8c2f5'], sunset: ['#ffcf9e', '#ff9fb8'], platinum: ['#dcd5dc', '#dcd5dc'] };
function setAccent(name) {
  document.documentElement.dataset.accent = name;
  keepLook({ accent: name });
  $('accent-list').replaceChildren(...Object.entries(accents).map(([key, [a, b]]) => {
    const bar = el('i'); bar.style.background = `linear-gradient(90deg, ${a}, ${b})`;
    const btn = el('button', {}, bar, key[0].toUpperCase() + key.slice(1));
    btn.setAttribute('aria-pressed', key === name);
    btn.onclick = () => setAccent(key);
    return btn;
  }));
}
function setCrt(on) { document.body.classList.toggle('crt', on); $('crt-toggle').checked = on; store.set('crt', on ? 1 : 0); }
$('crt-toggle').onchange = e => setCrt(e.target.checked);
setMenus('appearance', { File: [['Match the time of day', matchTime], ['Random', shuffleLook], close('appearance')] });

// The look follows the visitor's clock. Each part of the day has a few wallpapers and
// takes them in turn, a day at a time, so it stays put until the next part of the day.
const dayParts = [
  { name: 'morning',   from: 6,  accent: 'mint',     papers: ['seaside', 'peach'] },
  { name: 'afternoon', from: 12, accent: 'rose',     papers: ['confetti', 'lavender', 'teal'] },
  { name: 'evening',   from: 17, accent: 'sunset',   papers: ['dusk', 'desert'] },
  { name: 'night',     from: 21, accent: 'platinum', papers: ['midnight', 'plum'] },
];
if (wallpapers.custom) dayParts.forEach(part => part.papers.push('custom'));

function lookNow(now = new Date()) {
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() - 6); // the small hours belong to last night
  const day = Math.floor(Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) / 864e5);
  const part = dayParts.filter(p => p.from <= t.getHours() + 6).pop();
  return { key: `${day}-${part.name}`, paper: part.papers[day % part.papers.length], accent: part.accent };
}

// Anything picked by hand is kept until the next part of the day
let look = {};
function keepLook(change) { Object.assign(look, change); store.set('look', JSON.stringify(look)); }
function matchTime() { look = lookNow(); setWallpaper(look.paper); setAccent(look.accent); }
function shuffleLook() {
  const pick = (list, last) => { const rest = list.filter(x => x !== last); return rest[Math.floor(Math.random() * rest.length)]; };
  setWallpaper(pick(Object.keys(wallpapers), look.paper));
  setAccent(pick(Object.keys(accents), look.accent));
}
function startLook() {
  let saved = {};
  try { saved = JSON.parse(store.get('look')) || {}; } catch { /* nothing saved, or the old format */ }
  if (saved.key !== lookNow().key || !wallpapers[saved.paper] || !accents[saved.accent]) return matchTime();
  look = saved; setWallpaper(look.paper); setAccent(look.accent);
}
startLook();
setCrt(store.get('crt') !== '0');


/* -------------------------------------------------------------
   Clock and notifications
   ------------------------------------------------------------- */

$('clock').onclick = $('tray-today').onclick = () => openApp('today');
$('tray-music').onclick = () => openApp('music');
function tickClock() { $('clock').textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); if (look.key !== lookNow().key) matchTime(); }
tickClock();
setInterval(tickClock, 5000);

let toastTimer;
function toast(title, text, buttons = [['OK', () => {}]]) {
  clearTimeout(toastTimer);
  $('toast').replaceChildren(el('b', { textContent: title }), text, el('div', {}, ...buttons.map(([label, action], i) => {
    const btn = el('button', { className: 'btn' + (i ? '' : ' btn-main'), textContent: label });
    btn.onclick = () => { $('toast').hidden = true; action(); };
    return btn;
  })));
  $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 14000);
}

window.addEventListener('resize', () => document.querySelectorAll('.window.open').forEach(keepOnScreen));
