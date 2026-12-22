/* Tab, the site cat. She walks along the bottom of the desktop, jumps up on
   windows, sits, sleeps and mostly ignores you. */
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

  // Jump in an arc to a spot on a window, or on the floor. The window may move while she's in the air
  function leap(win, spot) {
    const from = [x, up], to = () => [win ? win.offsetLeft + spot : clamp(spot, edges(null)), heightOf(win)];
    const rise = Math.abs(to()[1] - up), length = 380 + Math.min(420, rise * .7), start = performance.now();
    mood = 'leap'; goal = plan = null; perch = null; facing = to()[0] < x ? -1 : 1;
    const step = now => {
      if (mood !== 'leap') return;
      const t = Math.min(1, (now - start) / length), [tx, ty] = to();
      x = from[0] + (tx - from[0]) * t;
      up = from[1] + (ty - from[1]) * t + 4 * t * (1 - t) * (40 + rise * .16);
      draw(t < .85 ? 'walk2' : 'walk1'); show(win);
      if (t < 1) return requestAnimationFrame(step);
      perch = ledge(win); mood = 'sit'; later(4000 + Math.random() * 8000);
    };
    requestAnimationFrame(step);
  }
  function climb(win) {         // walk up beside it, then jump
    const [left, right] = edges(win), near = Math.abs(x - left) < Math.abs(x - right);
    const runUp = near ? left - 70 : right + 70, spot = near ? 24 : win.offsetWidth - 78;
    walkTo(runUp, () => ledge(win) ? leap(win, spot) : null);
  }
  function getDown() {
    const [left, right] = edges(perch), near = x - left < right - x;
    walkTo(near ? left : right, () => leap(null, near ? left - 70 : right + 70));
  }
  function fall() {             // the window went away
    perch = null; goal = plan = null; mood = 'leap'; says.classList.remove('on');
    const from = up, start = performance.now();
    const step = now => {
      if (mood !== 'leap') return;
      up = Math.max(0, from - ((now - start) / 1000) ** 2 * 1500);
      draw('walk2'); show();
      if (up > 0) return requestAnimationFrame(step);
      mood = 'sit'; later(3000); draw('sit'); say('!');
    };
    requestAnimationFrame(step);
  }
  function choose() {
    const r = Math.random(), win = ledge(activeId && $('win-' + activeId));
    if (r < .24 && win && !perch) return climb(win);
    if (r < .24 && perch) return getDown();
    if (r < .56) { const [left, right] = edges(perch); walkTo(left + Math.random() * (right - left)); }
    else if (r < .85) { mood = 'sit'; later(4000 + Math.random() * 7000); }
    else { mood = 'sleep'; later(12000 + Math.random() * 18000); say('z z z', 3500); }
  }
  function live() {
    if (document.hidden || mood === 'leap') return;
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
    if (mood !== 'leap') show();
  }
  canvas.onclick = () => {
    if (!met) { met = true; say("Hi, I'm Tab", 2600); }
    else if (mood !== 'sleep') say(['mrrp', 'mew', '♥', 'prrrr', '...'][Math.floor(Math.random() * 5)]);
    else say('?');
    if (mood === 'leap') return;
    mood = 'sit'; goal = plan = null; later(4000);
    draw('sit');
  };
  // Calling her works about as well as it does on any cat
  window.callTab = () => { const win = ledge(activeId && $('win-' + activeId)); if (win && !perch && !calm && mood !== 'leap' && Math.random() < .6) climb(win); };
  window.setCat = on => {
    clearInterval(timer); timer = null;
    canvas.title = 'Tab'; canvas.classList.toggle('on', on); says.classList.remove('on');
    $('cat-toggle').checked = on; store.set('cat', on ? 1 : 0);
    if (!on) return;
    perch = goal = plan = null; up = 0; mood = 'sit'; later(4000); x = clamp(x, edges(null)); draw('sit'); show();
    if (!calm) timer = setInterval(live, 130);
  };
  $('cat-toggle').onchange = e => setCat(e.target.checked);
  setCat(store.get('cat') !== '0');
}
