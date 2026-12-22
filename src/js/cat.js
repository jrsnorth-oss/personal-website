/* The cat. She walks along the bottom of the desktop, sits, sleeps and ignores you. */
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
  let x = 420, goal = null, mood = 'sit', until = 0, timer = null, tick = 0, quiet;

  const place = () => { canvas.style.left = x + 'px'; canvas.style.transform = goal !== null && goal < x ? 'scaleX(-1)' : ''; says.style.left = x + 14 + 'px'; };
  const say = (text, ms = 1500) => { says.textContent = text; says.classList.add('on'); clearTimeout(quiet); quiet = setTimeout(() => says.classList.remove('on'), ms); };
  function choose() {
    const r = Math.random(), room = $('desktop').clientWidth - 60;
    if (r < .5) { mood = 'walk'; goal = 10 + Math.random() * room; }
    else if (r < .8) { mood = 'sit'; until = Date.now() + 4000 + Math.random() * 7000; }
    else { mood = 'sleep'; until = Date.now() + 12000 + Math.random() * 18000; say('z z z', 3500); }
  }
  function live() {
    if (document.hidden) return;
    tick++;
    if (mood === 'walk') {
      const dir = Math.sign(goal - x); x += dir * 5;
      draw(tick % 4 < 2 ? 'walk1' : 'walk2'); place();
      if (Math.abs(goal - x) < 6) { mood = 'sit'; until = Date.now() + 2500; }
    } else { draw(mood); if (Date.now() > until) choose(); }
  }
  canvas.onclick = () => {
    if (mood === 'sleep') { mood = 'sit'; until = Date.now() + 5000; say('?'); }
    else say(['mrrp', 'mew', '♥', 'prrrr', '...'][Math.floor(Math.random() * 5)]);
    draw('sit');
  };
  window.setCat = on => {
    clearInterval(timer); timer = null;
    canvas.classList.toggle('on', on); says.classList.remove('on');
    $('cat-toggle').checked = on; store.set('cat', on ? 1 : 0);
    if (!on) return;
    x = Math.min(x, $('desktop').clientWidth - 70); draw('sit'); place(); until = Date.now() + 4000; mood = 'sit';
    if (!calm) timer = setInterval(live, 130);
  };
  $('cat-toggle').onchange = e => setCat(e.target.checked);
  setCat(store.get('cat') !== '0');
}
