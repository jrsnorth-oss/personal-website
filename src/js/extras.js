/* =============================================================
   Easter eggs, and what happens when the page first loads.
   ============================================================= */

function triggerBSOD() { $('bsod').classList.add('on'); }
['bsod', 'secrets'].forEach(id => $(id).addEventListener('click', () => $(id).classList.remove('on')));

const konami = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
let konamiAt = 0;
document.addEventListener('keydown', e => {
  if ($('bsod').classList.contains('on')) { $('bsod').classList.remove('on'); return; }
  if ($('secrets').classList.contains('on')) { if (e.key === 'Escape') $('secrets').classList.remove('on'); return; }
  konamiAt = e.key === konami[konamiAt] ? konamiAt + 1 : e.key === konami[0] ? 1 : 0;
  if (konamiAt === konami.length) { konamiAt = 0; $('secrets').classList.add('on'); }
});


/* ---------- melissa ---------- */

const melissaPopups = [
  ['Disk Error', 'melissa is writing to your hard disk.', 8, 8],
  ['System Error', 'The application "firewall" has unexpectedly quit.', 52, 6],
  ['Network Alert', 'Sending your files to 194.666.0.1\nthe mainframe.', 22, 25],
  ['Security Alert', 'Your IP address has been triangulated.\nAuthorities have been notified.', 58, 22],
  ['Password Alert', 'Password retrieved in 0.003 seconds.\nPassword was: password', 8, 48],
  ['Spreading', 'Forwarding to all contacts.', 48, 45],
  ['System Error', 'The application "desktop" has performed\nan illegal operation.', 18, 65],
  ['Critical Error', 'Core memory dumped.\nDump location: unknown.', 62, 60],
  ['Upload Complete', '247 files uploaded successfully.\nYou had 247 files.', 35, 72],
  ['Hack Complete', 'You have been hacked by\n>>>>>MELISSA<<<<<\n1999 was an inside job.', 70, 38],
  ['Disk Error', 'Hard disk is now full.\nContents: melissa.', 5, 30],
  ['Breach', 'Encryption bypassed.\nAll passwords now: password', 72, 70],
];
const rebootLines = [
  `Welcome to ${site.os}.`,
  'Checking disk... errors found... ignoring them',
  'Loading extensions... 47 of 47...',
  'Restoring files melissa definitely did not delete',
  'Asking Tab if she saw anything... no comment',
  'Pretending none of this happened...',
  '\nStarting desktop...',
];
const browserName = () => {
  const ua = navigator.userAgent;
  return [['Firefox', 'Firefox'], ['Edg', 'Edge'], ['OPR', 'Opera'], ['Chrome', 'Chrome'], ['Safari', 'Safari']].find(([key]) => ua.includes(key))?.[1] || 'your browser';
};
const wait = ms => new Promise(done => setTimeout(done, ms));
let melissaLoose = false;

async function triggerMelissa() {
  if (melissaLoose) return;
  melissaLoose = true;
  const [popups, crash, reboot] = ['melissa-popups', 'melissa-crash', 'melissa-reboot'].map($);
  popups.replaceChildren(); popups.classList.add('on');
  for (const [title, msg, x, y] of melissaPopups) {
    const box = el('div', { className: 'popup' }, el('b', { textContent: title }), el('p', { textContent: msg }));
    box.style.left = isPhone() ? x / 3 + '%' : x + '%'; box.style.top = y + '%';
    popups.append(box);
    await wait(250);
  }
  await wait(1000);
  popups.classList.remove('on');
  $('melissa-browser').textContent = browserName();
  crash.classList.add('on');
  await wait(3000);
  crash.classList.remove('on');
  reboot.textContent = ''; reboot.classList.add('on');
  for (const line of rebootLines) { reboot.textContent += line + '\n'; await wait(650); }
  await wait(800);
  reboot.classList.remove('on');
  melissaLoose = false;
}


/* ---------- first load ---------- */

// jrsnorth.com/#paint opens Paint, and so on
function openFromLink() { const id = location.hash.slice(1); if (id.startsWith('beat-')) { load('music', 'beats').then(() => loadBeat(id) && openApp('beats')); return true; } return Object.hasOwn(apps, id) && !apps[id].run && openApp(id); }
window.addEventListener('hashchange', openFromLink);

// The bits that run by themselves can wait until the page has settled
window.addEventListener('load', () => setTimeout(() => {
  load('cat', 'screensaver', ...store.get('pet') ? ['pet'] : []).catch(() => {});
}, 400));

(async function start() {
  const linked = openFromLink();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!linked && !calm && !isPhone() && !store.get('booted')) {          // boot screen, first visit only, not on phones
    const boot = $('boot');
    boot.classList.add('on');
    await Promise.race([wait(1100), new Promise(done => boot.addEventListener('click', done, { once: true }))]);
    boot.classList.remove('on');
  }
  if (!linked && !isPhone()) openApp('bio');
  if (!store.get('booted')) {
    store.set('booted', 1);
    await wait(2500);
    await load('music').catch(() => {});   // ready before the click, because Safari won't start sound late
    if (loading.music && !deck.playing && !(isPhone() && activeId)) toast('Tape Deck', 'There is music on this computer. Want some?', [['Play it', () => { openApp('music'); deck.play(); }], ['Not now', () => {}]]);
  }
})();
