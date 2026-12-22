/* =============================================================
   The pet. It lives in one browser, in real time, so it gets
   hungry while the tab is shut. It can't die. If it's ignored for
   long enough it goes on holiday and sends a postcard.
   ============================================================= */
{
  const HOUR = 3600000, DAY = 24 * HOUR;
  const canvas = $('pet-screen'), g = canvas.getContext('2d');
  const coats = ['#d3b0ea', '#ffb0c5', '#a9ecdd', '#ffcf9e'];
  let pet = null, act = null, frame = 0, timer = null, game = null, line = '';

  try { pet = JSON.parse(store.get('pet')); } catch { /* start again with a new egg */ }
  const valid = p => p && typeof p.born === 'number' && ['food', 'fun', 'energy', 'care', 'mess', 'seen'].every(k => Number.isFinite(p[k]));
  const newEgg = () => ({ name: '', born: Date.now(), hatched: 0, warmth: 0, food: 70, fun: 70, energy: 90, care: 70, mess: 0, asleep: false, away: false, low: 0, coat: Math.floor(Math.random() * coats.length), seen: Date.now() });
  if (!valid(pet)) pet = newEgg();
  const save = () => store.set('pet', JSON.stringify(pet));
  const clamp = n => Math.max(0, Math.min(100, n));
  const age = () => pet.hatched ? Date.now() - pet.hatched : 0;
  const stage = () => !pet.hatched ? 'egg' : age() < HOUR ? 'baby' : age() < DAY ? 'kid' : 'grown';
  const type = () => pet.care > 66 ? 'fancy' : pet.care > 38 ? 'round' : 'scruffy';
  const called = () => pet.name || 'It';

  // Live through whatever time has passed, ten minutes at a go
  function catchUp() {
    const step = 10 * 60000;
    let gap = Math.min(Date.now() - pet.seen, 7 * DAY);
    if (gap < 0) { pet.seen = Date.now(); return; }
    if (!pet.hatched || pet.away) { pet.seen = Date.now(); return; }
    while (gap > 0) {
      const h = Math.min(gap, step) / HOUR; gap -= step;
      pet.food = clamp(pet.food - (pet.asleep ? 3 : 7) * h);
      pet.fun = clamp(pet.fun - (pet.asleep ? 1 : 6) * h);
      pet.energy = clamp(pet.energy + (pet.asleep ? 22 : -5) * h);
      if (!pet.asleep && pet.food > 5 && pet.mess < 3 && Math.random() < .16 * h) pet.mess++;
      if (pet.energy < 8) pet.asleep = true;
      if (pet.asleep && pet.energy > 96) pet.asleep = false;
      const mood = (pet.food + pet.fun + pet.energy) / 3 - pet.mess * 12;
      pet.care = clamp(pet.care + (mood - pet.care) * .03 * h);
      pet.low = pet.food < 3 && pet.fun < 3 ? pet.low + h : 0;
      if (pet.low > 12) { pet.away = true; pet.asleep = false; break; }
    }
    pet.seen = Date.now();
  }
  const wants = () => pet.away ? null : !pet.hatched ? null : pet.asleep ? null : pet.mess > 1 ? 'mess' : pet.food < 30 ? 'food' : pet.fun < 30 ? 'fun' : pet.energy < 20 ? 'energy' : null;


  /* ---------- drawing, on an 80 x 60 screen ---------- */

  const INK = '#3b1f5c';
  const px = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  function oval(c, cx, cy, rx, ry) { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2)); px(c, cx - w, cy + y, w * 2, 1); } }
  function creature(cx, floor, dark) {
    const s = stage(), t = type(), coat = coats[pet.coat], hop = act === 'happy' ? [0, -4, -6, -3][frame % 4] : !pet.asleep && frame % 6 < 3 ? -1 : 0;
    const [rx, ry] = s === 'baby' ? [8, 6] : s === 'kid' ? [10, 9] : t === 'round' ? [15, 11] : [12, 12];
    const cy = floor - ry - (s === 'baby' ? 1 : 3) + hop, sad = !pet.asleep && (pet.food < 30 || pet.fun < 30 || pet.mess > 1);
    if (s !== 'baby') { px(INK, cx - 7, cy + ry - 1, 5, 5); px(INK, cx + 2, cy + ry - 1, 5, 5); px(coat, cx - 6, cy + ry - 1, 3, 4); px(coat, cx + 3, cy + ry - 1, 3, 4); }
    if (s === 'kid' || (s === 'grown' && t === 'fancy')) [[-5, -1], [4, 1]].forEach(([x, d]) => { px(INK, cx + x, cy - ry - 5, 1, 6); px('#f0709a', cx + x + (d < 0 ? -1 : 0), cy - ry - 7, 2, 2); });
    if (s === 'grown' && t === 'round') [-1, 1].forEach(d => { oval(INK, cx + d * 9, cy - ry + 1, 4, 4); oval(coat, cx + d * 9, cy - ry + 1, 2, 2); });
    oval(INK, cx, cy, rx + 1, ry + 1); oval(coat, cx, cy, rx, ry); oval('#ffffff66', cx, cy + Math.round(ry / 2), Math.round(rx / 2), Math.round(ry / 3));
    if (s === 'grown' && t === 'scruffy') for (let i = -4; i <= 4; i++) px(INK, cx + i * 2, cy - ry - 3 - (i * i * 7 % 4), 1, 5);
    if (s === 'grown' && t === 'fancy') { px('#f0709a', cx - 5, cy + ry - 3, 4, 3); px('#f0709a', cx + 1, cy + ry - 3, 4, 3); px(INK, cx - 1, cy + ry - 2, 2, 2); }
    const look = game?.facing ? game.facing * 3 : 0, ey = cy - 2, gap = s === 'baby' ? 3 : 4;
    if (pet.asleep || frame % 23 === 0) { px(INK, cx - gap - 2, ey + 1, 3, 1); px(INK, cx + gap - 1, ey + 1, 3, 1); }
    else { px(INK, cx - gap - 1 + look, ey - 1, 2, 3); px(INK, cx + gap - 1 + look, ey - 1, 2, 3); }
    px('#f0709a', cx - gap - 3 + look, ey + 3, 2, 1); px('#f0709a', cx + gap + 1 + look, ey + 3, 2, 1);
    if (act === 'eat') px(INK, cx - 1, ey + 3, 2, frame % 2 ? 3 : 1);
    else if (sad) { px(INK, cx - 1, ey + 4, 2, 1); px(INK, cx - 2, ey + 5); px(INK, cx + 1, ey + 5); }
    else { px(INK, cx - 2 + look, ey + 3); px(INK, cx + 1 + look, ey + 3); px(INK, cx - 1 + look, ey + 4, 2, 1); }
    if (pet.asleep) { g.fillStyle = '#7df3e1'; g.font = '8px monospace'; g.fillText('z', cx + rx + 3, cy - ry + 2 - frame % 8); if (frame % 8 > 3) g.fillText('Z', cx + rx + 8, cy - ry - 4); }
  }
  function draw() {
    frame++;
    const dark = pet.asleep && pet.hatched && !pet.away;
    px(dark ? '#2a1445' : '#c6fbf3', 0, 0, 80, 60); px(dark ? '#3b1f5c' : '#a5e9de', 0, 47, 80, 13);
    if (pet.away) {
      px('#fffdfa', 14, 12, 52, 34); px('#7fd8e8', 17, 15, 46, 18); px('#ffe0a0', 17, 31, 46, 12); oval('#ffb347', 53, 21, 4, 4);
      px(INK, 27, 22, 2, 14); [[-7, 0], [-5, -2], [2, -2], [4, 0]].forEach(([x, y]) => px('#2f9a86', 27 + x, 22 + y, 5, 2));
      const c = coats[pet.coat]; oval(INK, 42, 34, 6, 5); oval(c, 42, 34, 5, 4); px(INK, 38, 32, 3, 2); px(INK, 43, 32, 3, 2); px(INK, 40, 32, 4, 1);
      return;
    }
    if (!pet.hatched) {
      const shake = act === 'happy' ? (frame % 2 ? 2 : -2) : frame % 20 < 2 ? 1 : 0;
      oval(INK, 40 + shake, 34, 11, 14); oval('#fffdfa', 40 + shake, 34, 10, 13);
      [[-5, -4], [3, -7], [5, 3], [-3, 6], [0, -1]].forEach(([x, y]) => px(coats[pet.coat], 39 + x + shake, 33 + y, 3, 3));
      if (pet.warmth > 4) [[0, 0], [2, 2], [4, 0], [6, 2], [-2, 2], [-4, 0]].forEach(([x, y]) => px(INK, 39 + x + shake, 29 + y, 2, 1));
      return;
    }
    const cx = 40 + (game || act || pet.asleep ? 0 : Math.round(Math.sin(frame / 14) * 9));
    creature(cx, 50, dark);
    for (let i = 0; i < pet.mess; i++) { const x = 8 + i * 9; px(INK, x, 52, 8, 3); px(INK, x + 1, 50, 6, 2); px(INK, x + 3, 48, 2, 2); px('#c08a6a', x + 1, 52, 6, 2); px('#c08a6a', x + 2, 50, 4, 2); }
    if (act === 'eat') { const n = 6 - Math.min(5, eaten); px(INK, 59, 42, n + 2, 8); px('#f0709a', 60, 43, n, 6); }
    if (act === 'wash') for (let i = 0; i < 8; i++) oval(i % 2 ? '#ffffff' : '#7fd8e8', 5 + (i * 11 + frame * 4) % 76, 50 - (i * 7) % 10, 2, 2);
    if (act === 'happy') [[-20, -20], [18, -24], [22, -8]].forEach(([x, y], i) => { if ((frame + i) % 3) { px('#f0709a', 40 + x, 40 + y, 2, 2); px('#f0709a', 43 + x, 40 + y, 2, 2); px('#f0709a', 40 + x, 41 + y, 5, 2); px('#f0709a', 41 + x, 43 + y, 3, 1); px('#f0709a', 42 + x, 44 + y); } });
  }


  /* ---------- looking after it ---------- */

  let eaten = 0, acting;
  function perform(what, ms, then) {
    act = what; eaten = 0; clearTimeout(acting);
    const chew = what === 'eat' && setInterval(() => eaten++, 260);
    acting = setTimeout(() => { act = null; clearInterval(chew); then?.(); refresh(); }, ms);
    refresh();
  }
  const say = text => { line = text; $('pet-says').textContent = text; };
  const act_ = {
    warm() {
      pet.warmth++;
      perform('happy', 500);
      if (pet.warmth < 8) return say(['It wobbled.', 'Something moved in there.', 'Warmer.', 'Definitely alive.', 'A crack!', 'A bigger crack!', 'Nearly...'][pet.warmth - 1]);
      Object.assign(pet, { hatched: Date.now(), seen: Date.now() }); say('Hello, you. What shall we call it?');
    },
    feed() { if (pet.food > 92) return say(`${called()} is full. It looked at the food, then at you.`); perform('eat', 1500, () => { pet.food = clamp(pet.food + 28); say(`${called()} ate the lot.`); }); say('Munch.'); },
    clean() { if (!pet.mess) return say('Spotless already.'); perform('wash', 1300, () => { pet.mess = 0; pet.fun = clamp(pet.fun + 4); say('Much better.'); }); say('Scrub scrub.'); },
    sleep() { if (pet.energy > 90) return say(`${called()} isn't tired.`); pet.asleep = true; say(`${called()} is asleep.`); },
    wake() { pet.asleep = false; if (pet.energy < 40) { pet.fun = clamp(pet.fun - 8); say(`${called()} is up, and not happy about it.`); } else say(`${called()} is up.`); },
    pat() { pet.fun = clamp(pet.fun + 5); perform('happy', 1000); say([`${called()} liked that.`, 'Happy noises.', `${called()} leaned into it.`][Math.floor(Math.random() * 3)]); },
    play() { if (pet.energy < 12) return say(`${called()} is too tired to play.`); game = { round: 1, wins: 0, facing: 0 }; say('Which way will it look? Round 1 of 3.'); },
    call() { Object.assign(pet, { away: false, low: 0, food: 45, fun: 55, energy: 80, mess: 0, seen: Date.now() }); perform('happy', 1400); say(`${called()} came home with a tan. All forgiven.`); },
  };
  function guess(way) {
    if (game.facing) return;
    game.facing = Math.random() < .5 ? -1 : 1;
    const right = game.facing === way; if (right) game.wins++;
    say(right ? 'You got it.' : 'Wrong way.');
    refresh();
    setTimeout(() => {
      if (!game) return;
      game.facing = 0;
      if (++game.round > 3) {
        pet.fun = clamp(pet.fun + 12 + game.wins * 8); pet.energy = clamp(pet.energy - 6); pet.food = clamp(pet.food - 3);
        const w = game.wins; game = null; perform('happy', 1200); say(`${w} out of 3. ${called()} ${w > 1 ? 'is impressed' : 'had fun anyway'}.`);
      } else say(`Which way will it look? Round ${game.round} of 3.`);
      refresh();
    }, 1000);
  }

  function refresh() {
    const naming = pet.hatched && !pet.name;
    $('pet-name-form').hidden = !naming;
    const show = !pet.hatched ? [['Warm it up', act_.warm]] : naming ? [] : pet.away ? [['Ask it to come home', act_.call]]
      : game ? [['Left', () => guess(-1)], ['Right', () => guess(1)]]
      : pet.asleep ? [['Wake it', act_.wake]]
      : [['Feed', act_.feed], ['Play', act_.play], ['Clean', act_.clean], ['Pat', act_.pat], ['Sleep', act_.sleep]];
    // Redraw buttons only when they change, so keyboard focus stays put
    const key = show.map(s => s[0]).join();
    if ($('pet-buttons').dataset.key !== key) {
      $('pet-buttons').dataset.key = key;
      $('pet-buttons').replaceChildren(...show.map(([label, go], i) => { const b = el('button', { className: 'btn' + (show.length === 1 || !i ? ' btn-main' : ''), textContent: label }); b.onclick = () => { if (act && label !== 'Warm it up') return; catchUp(); go(); save(); refresh(); }; return b; }));
    }
    $('pet-meters').hidden = !pet.hatched || pet.away || naming;
    if (!$('pet-meters').children.length) ['food', 'fun', 'energy'].forEach(k => $('pet-meters').append(el('span', { textContent: k[0].toUpperCase() + k.slice(1) }), el('meter', { id: 'pet-' + k, max: 100, low: 30, optimum: 100 })));
    ['food', 'fun', 'energy'].forEach(k => { $('pet-' + k).value = pet[k]; $('pet-' + k).setAttribute('aria-label', k); });
    const days = Math.floor(age() / DAY), hours = Math.floor(age() / HOUR), kind = { baby: 'a baby', kid: 'a kid', grown: { fancy: 'grown up, and rather elegant', round: 'grown up, and nicely round', scruffy: 'grown up, and a bit scruffy' }[type()] }[stage()];
    $('pet-status').textContent = !pet.hatched ? 'An egg. It needs warming up' : pet.away ? 'On holiday' : `${pet.name ? pet.name + ' is ' : 'It is '}${kind}. ${days ? plural(days, 'day') : hours ? plural(hours, 'hour') : 'Brand new'}${days || hours ? ' old' : ''}`;
    $('icon-pet').classList.toggle('needs', !!wants());
  }
  function greet() {
    if (!pet.hatched) return say('You found an egg.');
    if (!pet.name) return say('Hello, you. What shall we call it?');
    if (pet.away) return say(`A postcard. "Got bored, gone to the seaside. ${pet.name}"`);
    if (pet.asleep) return say(`${pet.name} is asleep.`);
    say({ mess: 'Somebody has made a mess.', food: `${pet.name} is hungry.`, fun: `${pet.name} is bored.`, energy: `${pet.name} can barely stand up.` }[wants()] || `${pet.name} is pleased to see you.`);
  }
  const names = ['Biscuit', 'Modem', 'Gary', 'Pickle', 'Floppy', 'Susan', 'Crumpet', 'Pixel', 'Big Dave', 'Noodle', 'Scart', 'Margaret', 'Bleep', 'Turnip', 'Ctrl', 'Mr Buttons', 'Gravy', 'Dongle', 'Keith', 'Marzipan', 'Teletext', 'Beans', 'Colin', 'Spud', 'Minidisc', 'Dumpling', 'Lady Toast', 'Wobble', 'Cathode', 'Nigel', 'Trifle', 'Zip', 'Barbara', 'Sprocket', 'Custard', 'Clive'];
  $('pet-random').onclick = () => { const rest = names.filter(n => n !== $('pet-name').value); $('pet-name').value = rest[Math.floor(Math.random() * rest.length)]; };
  $('pet-name-form').onsubmit = e => { e.preventDefault(); const n = $('pet-name').value.trim(); if (!n) return; pet.name = n; save(); perform('happy', 1500); say(`${n} it is.`); };
  canvas.onclick = () => { if (act || game || pet.away) return; if (!pet.hatched) act_.warm(); else if (pet.name && !pet.asleep) act_.pat(); save(); refresh(); };

  window.petReport = () => { catchUp(); return !pet.hatched ? 'an egg. it needs warming up.' : pet.away ? 'on holiday. see postcard.' : `${pet.name || 'unnamed'}: food ${Math.round(pet.food)}, fun ${Math.round(pet.fun)}, energy ${Math.round(pet.energy)}${pet.mess ? ', and there is a mess' : ''}`; };
  onOpen.pet = () => { if (timer) return; catchUp(); save(); greet(); refresh(); draw(); timer = setInterval(draw, 220); };
  onClose.pet = () => { clearInterval(timer); timer = null; game = null; catchUp(); save(); refresh(); };
  setInterval(() => { const was = pet.asleep, went = pet.away; catchUp(); save(); refresh(); if (timer && (was !== pet.asleep || went !== pet.away)) greet(); }, 20000);

  let sure = false;
  setMenus('pet', { File: [['Start again with a new egg', () => { if (!sure) { sure = true; setTimeout(() => { sure = false; }, 8000); return say(pet.name ? `Say goodbye to ${pet.name}? Pick it again if you mean it.` : 'Pick it again if you mean it.'); } sure = false; pet = newEgg(); game = null; save(); greet(); refresh(); }], close('pet')] });
  catchUp(); save(); refresh();
}
