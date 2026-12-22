/* Tab, the site cat. She walks along the bottom of the desktop, uses catflaps
   to get onto windows, sits, sleeps and mostly ignores you. */
{
  const canvas = $('cat'), g = canvas.getContext('2d'), says = $('cat-says');
  const ink = { o: '#3b1f5c', b: '#fff3e6', p: '#f0709a', e: '#3b1f5c', s: '#ffc58f' };
  const body = ['oo..........o...o.', 'oso.........oo.oo.', '.oso........obbbbo', '.obo........obebeo', '.oboooooooooobbppo', '.obbssbbssbbbbbbo.', '..obssbbssbbbbbo..', '..obbbbbbbbbbbbo..', '..obbbooooobbbbo..'];
  const poses = {
    walk1: [...body, '..obo.obo..obo.obo', '..obo.obo..obo.obo', '..ooo.ooo..ooo.ooo'],
    walk2: [...body, '...obobo....obobo.', '...obobo....obobo.', '...ooooo....ooooo.'],
    sit: ['......o...o.......', '......oo.oo.......', '......obbbbo......', '......obebeo......', '......obbppo......', '......obbbo.......', '.....ossbbbo......', '.....obbbbbo......', 'oo..ossbbbbo......', 'oso.obbbbbbo......', '.obobbbobobo......', '..oooooooooo......'],
    sleep: ['', '', '', '', '', '....oooooo..o..o..', '..oosbbssboooooo..', '.obssbbssbobbbbo..', '.obbbbbbbbooboobo.', 'obbbbbbbbbobbppbo.', 'oosssobbbbbbbbbo..', '.oooooooooooooo...'],
  };
  const draw = pose => { g.clearRect(0, 0, 54, 36); poses[pose].forEach((row, y) => [...row].forEach((c, x) => { if (ink[c]) { g.fillStyle = ink[c]; g.fillRect(x * 3, y * 3, 3, 3); } })); };
  // Lets other games borrow her
  window.drawCat = (ctx, pose, x, y, size, flip) => poses[pose].forEach((row, j) => [...row].forEach((c, i) => { if (ink[c]) { ctx.fillStyle = ink[c]; ctx.fillRect(x + (flip ? 17 - i : i) * size, y + j * size, size, size); } }));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let x = 420, up = 0, goal = null, mood = 'sit', until = 0, timer = null, tick = 0, quiet, perch = null, plan = null, facing = 1, met = false;

  const desk = () => $('desktop');
  const later = ms => { until = Date.now() + ms; };
  // The window she's on or after, if it's still there with room on top of it
  const ledge = win => win && win.classList.contains('open') && !win.dataset.before && !isPhone() && win.offsetTop > 34 ? win : null;
  const heightOf = win => win ? desk().clientHeight - win.offsetTop - 1 : 0;
  const edges = win => win ? [win.offsetLeft, win.offsetLeft + win.offsetWidth - 54] : [4, desk().clientWidth - 58];
  const clamp = (n, [low, high]) => Math.max(low, Math.min(high, n));

  function show(over = perch) {
    canvas.style.left = x + 'px'; canvas.style.bottom = up + 'px';
    canvas.style.transform = facing < 0 ? 'scaleX(-1)' : '';
    canvas.style.zIndex = says.style.zIndex = over ? (+over.style.zIndex || 10) + 1 : 4;
    // Speech goes above her, or beside her when there's no room
    const tight = desk().clientHeight - up < 72;
    says.style.left = clamp(tight ? x + 60 : x, [4, desk().clientWidth - says.offsetWidth - 4]) + 'px';
    says.style.bottom = up + (tight ? 6 : 42) + 'px';
  }
  const say = (text, ms = 1500) => { says.textContent = text; says.classList.add('on'); show(); clearTimeout(quiet); quiet = setTimeout(() => says.classList.remove('on'), ms); };
  const walkTo = (to, then = null) => { mood = 'walk'; goal = clamp(to, edges(perch)); plan = then; };

  // How she gets about: a pair of catflaps, in through one and out of the other
  const flaps = ['#ff9dbb', '#7df3e1'].map(colour => {
    const node = el('canvas', { className: 'flap', width: 42, height: 51 }), f = node.getContext('2d');
    desk().append(node);
    const px = (col, x, y, w, h) => { f.fillStyle = col; f.fillRect(x * 3, y * 3, w * 3, h * 3); };
    return {
      // x is the middle of the flap, open is how far it's appeared, swing is how far the door's pushed
      set(x, up, z, open, swing) {
        node.style.cssText = `display: ${open > 0 ? 'block' : 'none'}; left: ${x - 21}px; bottom: ${up}px; z-index: ${z}; transform: scale(${open})`;
        f.clearRect(0, 0, 42, 51);
        px('#3b1f5c', 1, 0, 12, 17); px('#3b1f5c', 0, 1, 14, 16);
        px('#e9e3e8', 1, 1, 12, 15); px('#3b1f5c', 2, 2, 10, 14); px(colour, 3, 3, 8, 13); px('#ffffff', 4, 4, 1, 3);
        const tall = Math.round(12 * (1 - swing * .8));
        px('#6b3fa0', 3, 3, 8, tall); px('#b48ad8', 4, 4, 6, Math.max(0, tall - 2));
      },
      hide() { node.style.display = 'none'; },
    };
  });
  const tidy = () => { flaps.forEach(f => f.hide()); canvas.style.clipPath = ''; };

  function travel(win) {        // win is the window she's off to, or null for the floor
    const from = perch, roomy = (at, [low, high]) => at - low < high - at ? 1 : -1;
    const dirIn = roomy(x, edges(from)), doorIn = x - (from ? from.offsetLeft : 0) + 27 + dirIn * 45;
    const span = win ? win.offsetWidth : desk().clientWidth;
    const doorOut = 60 + Math.random() * (span - 120), dirOut = doorOut < span / 2 ? 1 : -1;
    const left = w => w ? w.offsetLeft : 0, z = w => w ? (+w.style.zIndex || 10) + 1 : 3;
    let time = 0, last = performance.now();
    mood = 'busy'; goal = plan = null; says.classList.remove('on');
    const START = 260, WALK = 950, GAP = 160, ALL = START + WALK * 2 + GAP;
    const step = now => {
      if (mood !== 'busy') return;
      time += Math.min(50, now - last); last = now;
      const going = time < START + WALK;
      if (going ? from && !ledge(from) : win && !ledge(win)) { tidy(); if (!going) { perch = null; } return fall(); }
      const walked = going ? Math.max(0, time - START) / WALK : Math.max(0, Math.min(1, (time - START - WALK - GAP) / WALK));
      const dir = going ? dirIn : dirOut, here = going ? from : win, door = left(here) + (going ? doorIn : doorOut);
      // Her nose starts 18px short of the first door. Her tail ends 18px clear of the second
      const nose = going ? -18 + walked * 74 : walked * 74;
      facing = dir; up = heightOf(here);
      x = dir > 0 ? door + nose - 54 : door - nose;
      canvas.style.clipPath = going ? `inset(0 ${Math.max(0, Math.min(54, nose))}px 0 0)` : `inset(0 0 0 ${Math.max(0, Math.min(54, 54 - nose))}px)`;
      const push = Math.max(0, Math.min(1, nose / 12)) * Math.max(0, Math.min(1, (74 - nose) / 14));
      const grow = Math.min(1, time / START);
      flaps[0].set(left(from) + doorIn, heightOf(from), z(from), going ? grow : Math.max(0, 1 - (time - START - WALK) / 180), going ? push : 0);
      flaps[1].set(left(win) + doorOut, heightOf(win), z(win), time > ALL ? Math.max(0, 1 - (time - ALL) / 180) : grow, going ? 0 : push);
      draw(time > START && Math.floor(time / 130) % 2 ? 'walk1' : 'walk2'); show(here); canvas.style.zIndex = z(here) + 1;
      if (time < ALL + 180) return requestAnimationFrame(step);
      tidy(); perch = win; if (win) win.dataset.catX = win.offsetLeft;
      mood = 'sit'; later(4000 + Math.random() * 8000);
    };
    requestAnimationFrame(step);
  }
  // Off the edge with a little hop, or straight down if the window was closed under her
  function fall(dir = 0, then = null) {
    const win = perch, from = up, x0 = x, start = performance.now();
    perch = null; goal = plan = null; mood = 'busy'; tidy(); says.classList.remove('on');
    if (dir) facing = dir;
    const step = now => {
      if (mood !== 'busy') return;
      const t = (now - start) / 1000;
      up = Math.max(0, from + (dir ? 260 * t : 0) - 1500 * t * t);
      x = clamp(x0 + dir * 130 * t, edges(null));
      draw('walk2'); show(dir ? win : null);
      if (up > 0) return requestAnimationFrame(step);
      mood = 'sit'; later(3000); draw('sit'); show(); if (then) then(); else if (!dir) say('!');
    };
    requestAnimationFrame(step);
  }
  function jumpOff() {
    const [left, right] = edges(perch), dir = (x - left < right - x && left > 60) || right > desk().clientWidth - 120 ? -1 : 1;
    walkTo(dir < 0 ? left : right, () => fall(dir));
  }
  function choose() {
    const r = Math.random(), win = ledge(activeId && $('win-' + activeId));
    if (r < .24 && win && !perch) return travel(win);
    if (r < .24 && perch) return r < .06 ? travel(null) : jumpOff();
    if (r < .56) { const [left, right] = edges(perch); walkTo(left + Math.random() * (right - left)); }
    else if (r < .85) { mood = 'sit'; later(4000 + Math.random() * 7000); }
    else { mood = 'sleep'; later(12000 + Math.random() * 18000); say('z z z', 3500); }
  }
  function live() {
    if (document.hidden || mood === 'busy') return;
    tick++;
    if (perch) {
      if (!ledge(perch)) return fall();
      if (perch.dataset.catX) { const moved = perch.offsetLeft - perch.dataset.catX; x += moved; if (goal !== null) goal += moved; }
      perch.dataset.catX = perch.offsetLeft;
    }
    up = heightOf(perch); x = clamp(x, edges(perch));
    if (mood === 'walk') {
      goal = clamp(goal, edges(perch));
      const gap = goal - x;
      if (Math.abs(gap) > 1) facing = Math.sign(gap);
      x += Math.sign(gap) * Math.min(6, Math.abs(gap));
      draw(tick % 4 < 2 ? 'walk1' : 'walk2');
      if (Math.abs(goal - x) < 1) { const next = plan; goal = plan = null; mood = 'sit'; later(2500); next?.(); }
    } else { draw(mood); if (Date.now() > until) choose(); }
    if (mood !== 'busy') show();
  }
  // Too many clicks in a row and she bolts for the far side of the screen
  function bolt() {
    if (perch) { const [left, right] = edges(perch); return fall(x - left < right - x ? -1 : 1, bolt); }
    const to = x < desk().clientWidth / 2 ? edges(null)[1] : edges(null)[0];
    let last = performance.now();
    mood = 'busy'; goal = plan = null; facing = Math.sign(to - x) || 1; say('!', 900);
    const step = now => {
      if (mood !== 'busy') return;
      const gap = to - x, move = Math.min(50, now - last) * .62; last = now;
      x += Math.sign(gap) * Math.min(Math.abs(gap), move);
      draw(Math.floor(now / 70) % 2 ? 'walk1' : 'walk2'); show();
      if (Math.abs(to - x) > 1) return requestAnimationFrame(step);
      mood = 'sit'; facing = -facing; later(9000); draw('sit'); show();
    };
    requestAnimationFrame(step);
  }
  let clicks = [];
  canvas.onclick = () => {
    clicks = [...clicks.filter(t => Date.now() - t < 2500), Date.now()];
    if (clicks.length >= 5 && mood !== 'busy' && !calm) { clicks = []; return bolt(); }
    if (!met) { met = true; say("Hi, I'm Tab", 2600); }
    else if (mood !== 'sleep') say(['mrrp', 'mew', '♥', 'prrrr', '...'][Math.floor(Math.random() * 5)]);
    else say('?');
    if (mood === 'busy') return;
    mood = 'sit'; goal = plan = null; later(4000);
    draw('sit');
  };
  // Calling her works about as well as it does on any cat
  window.callTab = () => { const win = ledge(activeId && $('win-' + activeId)); if (win && !perch && !calm && mood !== 'busy' && Math.random() < .6) travel(win); };
  window.setCat = on => {
    clearInterval(timer); timer = null;
    canvas.title = 'Tab'; canvas.classList.toggle('on', on); says.classList.remove('on');
    $('cat-toggle').checked = on; store.set('cat', on ? 1 : 0);
    if (!on) return;
    tidy(); perch = goal = plan = null; up = 0; mood = 'sit'; later(4000); x = clamp(x, edges(null)); draw('sit'); show();
    if (!calm) timer = setInterval(live, 130);
  };
  $('cat-toggle').onchange = e => setCat(e.target.checked);
  setCat(store.get('cat') !== '0');
}
