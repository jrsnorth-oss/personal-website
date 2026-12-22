/* Tab, the site cat. She walks along the bottom of the desktop, climbs on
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
  let x = 420, goal = null, mood = 'sit', until = 0, timer = null, tick = 0, quiet, perch = null, met = false;

  const desk = () => $('desktop');
  // The window she's on, if it's still there with room on top of it
  const ledge = win => win && win.classList.contains('open') && !win.dataset.before && !isPhone() && win.offsetTop > 34 ? win : null;
  function place() {
    const win = ledge(perch);
    if (perch && !win) { perch = null; if (mood !== 'walk') { mood = 'sit'; until = Date.now() + 2500; } goal = null; say('!'); }
    const [left, right] = win ? [win.offsetLeft, win.offsetLeft + win.offsetWidth - 54] : [4, desk().clientWidth - 58];
    x = Math.max(left, Math.min(right, x));
    const up = win ? desk().clientHeight - win.offsetTop - 1 : 0;
    canvas.style.left = says.style.left = x + 'px';
    canvas.style.bottom = up + 'px'; says.style.bottom = up + 42 + 'px';
    canvas.style.zIndex = says.style.zIndex = win ? win.style.zIndex || 10 : 4;
    canvas.style.transform = goal !== null && goal < x ? 'scaleX(-1)' : '';
  }
  const say = (text, ms = 1500) => { says.textContent = text; says.classList.add('on'); clearTimeout(quiet); quiet = setTimeout(() => says.classList.remove('on'), ms); };
  function hop(win) {
    perch = win; goal = null; mood = 'sit'; until = Date.now() + 5000 + Math.random() * 9000;
    if (win) x = win.offsetLeft + 40 + Math.random() * Math.max(0, win.offsetWidth - 160);
  }
  function choose() {
    const r = Math.random(), win = ledge(activeId && $('win-' + activeId));
    if (r < .22 && win && win !== perch) return hop(win);
    if (r < .3 && perch) return hop(null);
    if (r < .58) { mood = 'walk'; const from = perch ? perch.offsetLeft : 10, room = (perch ? perch.offsetWidth : desk().clientWidth) - 60; goal = from + Math.random() * room; }
    else if (r < .85) { mood = 'sit'; until = Date.now() + 4000 + Math.random() * 7000; }
    else { mood = 'sleep'; until = Date.now() + 12000 + Math.random() * 18000; say('z z z', 3500); }
  }
  function live() {
    if (document.hidden) return;
    tick++;
    if (mood === 'walk' && goal !== null) {
      x += Math.sign(goal - x) * 5;
      draw(tick % 4 < 2 ? 'walk1' : 'walk2'); place();
      if (goal === null || Math.abs(goal - x) < 6 || x <= 4) { mood = 'sit'; until = Date.now() + 2500; }
    } else { if (mood === 'walk') mood = 'sit'; draw(mood); place(); if (Date.now() > until) choose(); }
  }
  canvas.onclick = () => {
    if (!met) { met = true; say('Tab', 2200); }
    else if (mood !== 'sleep') say(['mrrp', 'mew', '♥', 'prrrr', '...'][Math.floor(Math.random() * 5)]);
    else say('?');
    if (mood === 'sleep') { mood = 'sit'; until = Date.now() + 5000; }
    draw('sit');
  };
  // Calling her works about as well as it does on any cat
  window.callTab = () => { const win = ledge(activeId && $('win-' + activeId)); if (win && Math.random() < .6) { hop(win); draw('sit'); place(); } };
  window.setCat = on => {
    clearInterval(timer); timer = null;
    canvas.title = 'Tab'; canvas.classList.toggle('on', on); says.classList.remove('on');
    $('cat-toggle').checked = on; store.set('cat', on ? 1 : 0);
    if (!on) return;
    perch = null; goal = null; until = Date.now() + 4000; mood = 'sit'; draw('sit'); place();
    if (!calm) timer = setInterval(live, 130);
  };
  $('cat-toggle').onchange = e => setCat(e.target.checked);
  setCat(store.get('cat') !== '0');
}
