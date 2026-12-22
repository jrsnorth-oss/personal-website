/* Bricks, and ping against the cat. */

// Runs step(seconds) while the window is open, and pauses when it isn't in front
function arcade(id, canvas, { step, draw, press }) {
  const keys = new Set(); let last = 0, running = false;
  const input = { x: null, y: null, keys };
  const point = e => { const r = canvas.getBoundingClientRect(), k = Math.min(r.width / canvas.width, r.height / canvas.height); input.x = (e.clientX - r.left - (r.width - canvas.width * k) / 2) / k; input.y = (e.clientY - r.top - (r.height - canvas.height * k) / 2) / k; };
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('pointerdown', e => { point(e); canvas.setPointerCapture(e.pointerId); press(); });
  document.addEventListener('keydown', e => {
    if (activeId !== id || e.target.matches?.('input, textarea, select')) return;
    if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault();
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat && !e.target.closest?.('.menubar, .titlebar, .taskbar, #icons')) press();
    if (e.key.startsWith('Arrow')) { keys.add(e.key); input.x = input.y = null; }
  });
  document.addEventListener('keyup', e => keys.delete(e.key));
  addEventListener('blur', () => keys.clear());
  const loop = now => {
    if (!running) return;
    const dt = Math.min(.04, (now - last) / 1000); last = now;
    if (activeId === id && !document.hidden) step(dt, input);
    draw(); requestAnimationFrame(loop);
  };
  onOpen[id] = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(loop); } if (!isPhone()) document.activeElement?.blur(); };
  onClose[id] = () => { running = false; keys.clear(); };
}


/* ---------- bricks ---------- */
{
  const canvas = $('bricks-canvas'), g = canvas.getContext('2d'), W = 480, H = 380, BW = 38, BH = 15, TOP = 34;
  const paint = { y: '#ffd98a', o: '#ffb38a', p: '#ff9dbb', l: '#d3b0ea', c: '#7df3e1', w: '#ffffff' };
  const levels = [
    ['yyyyyyyyyyyy', 'oooooooooooo', 'pppppppppppp', 'llllllllllll', 'cccccccccccc'],
    ['..ppp..ppp..', '.pppppppppp.', '.pwwppppppp.', '.pppppppppp.', '..pppppppp..', '...pppppp...', '....pppp....', '.....pp.....'],
    ['.o........o.', '.oo......oo.', '.oooooooooo.', '.occoooocco.', '.occoooocco.', '.ooooppoooo.', '..oooooooo..'],
    ['l.c.l.c.l.c.', '.p.y.p.y.p.y', 'c.l.c.l.c.l.', '.y.p.y.p.y.p', 'l.c.l.c.l.c.', '.wwwwwwwwww.'],
  ];
  let bricks, balls, drops, bat, wide, score, lives, level, mode = 'ready', best = +store.get('bricks') || 0;
  const show = () => { $('bricks-score').textContent = score; $('bricks-lives').textContent = lives; $('bricks-level').textContent = level + 1; $('bricks-best').textContent = best; };
  const pace = () => 235 + Math.min(level, 8) * 22;
  function serve() { balls = [{ x: bat, y: H - 32, vx: 0, vy: 0, stuck: true }]; drops = []; wide = 0; }
  function build() { bricks = []; levels[level % levels.length].forEach((row, y) => [...row].forEach((c, x) => { if (paint[c]) bricks.push({ x: 12 + x * BW, y: TOP + y * (BH + 3), c: paint[c], hits: c === 'w' ? 2 : 1 }); })); serve(); }
  function fresh() { bat = W / 2; score = 0; lives = 3; level = 0; mode = 'ready'; build(); show(); }
  const batWidth = () => wide > 0 ? 112 : 74;

  function hitBrick(b) {
    if (--b.hits) return;
    bricks.splice(bricks.indexOf(b), 1); score += 10; show();
    if (Math.random() < .13) drops.push({ x: b.x + BW / 2, y: b.y, kind: Math.random() < .5 ? 'wide' : 'more' });
  }
  function move(ball, dt) {
    const steps = Math.ceil(Math.hypot(ball.vx, ball.vy) * dt / 4);
    for (let i = 0; i < steps; i++) {
      ball.x += ball.vx * dt / steps;
      let b = bricks.find(k => ball.x > k.x - 5 && ball.x < k.x + BW + 3 && ball.y > k.y - 5 && ball.y < k.y + BH + 5);
      if (b) { ball.x -= ball.vx * dt / steps; ball.vx *= -1; hitBrick(b); }
      ball.y += ball.vy * dt / steps;
      b = bricks.find(k => ball.x > k.x - 5 && ball.x < k.x + BW + 3 && ball.y > k.y - 5 && ball.y < k.y + BH + 5);
      if (b) { ball.y -= ball.vy * dt / steps; ball.vy *= -1; hitBrick(b); }
      if (ball.x < 6) { ball.x = 6; ball.vx = Math.abs(ball.vx); }
      if (ball.x > W - 6) { ball.x = W - 6; ball.vx = -Math.abs(ball.vx); }
      if (ball.y < 6) { ball.y = 6; ball.vy = Math.abs(ball.vy); }
      const half = batWidth() / 2 + 5;
      if (ball.vy > 0 && ball.y > H - 27 && ball.y < H - 13 && Math.abs(ball.x - bat) < half) {
        const a = (ball.x - bat) / half * 1.05, v = Math.min(430, Math.hypot(ball.vx, ball.vy) * 1.012);   // where it lands decides where it goes
        ball.vx = Math.sin(a) * v; ball.vy = -Math.cos(a) * v; ball.y = H - 27;
      }
    }
  }
  arcade('bricks', canvas, {
    press() {
      if (mode === 'over') return fresh();
      if (mode === 'clear') { level++; mode = 'ready'; build(); return show(); }
      balls.filter(b => b.stuck).forEach(b => { b.stuck = false; const a = Math.random() * .8 - .4; b.vx = Math.sin(a) * pace(); b.vy = -Math.cos(a) * pace(); });
      mode = 'play';
    },
    step(dt, { x, keys }) {
      const dir = keys.has('ArrowRight') - keys.has('ArrowLeft'), half = batWidth() / 2;
      if (dir) bat += dir * 420 * dt; else if (x !== null) bat = x;
      bat = Math.max(half, Math.min(W - half, bat));
      balls.forEach(b => { if (b.stuck) b.x = bat; });
      if (mode !== 'play') return;
      wide -= dt;
      balls.forEach(b => move(b, dt));
      balls = balls.filter(b => b.y < H + 10);
      drops.forEach(d => { d.y += 105 * dt; if (d.y > H - 26 && d.y < H - 8 && Math.abs(d.x - bat) < half + 8) { d.y = 1e4; score += 5; if (d.kind === 'wide') wide = 14; else if (balls.length) balls.push(...[-.6, .6].map(a => ({ x: balls[0].x, y: balls[0].y, vx: Math.sin(a) * pace(), vy: -Math.cos(a) * pace() }))); show(); } });
      drops = drops.filter(d => d.y < H + 10);
      if (!bricks.length) { mode = 'clear'; serve(); }
      else if (!balls.length) { lives--; mode = lives ? 'ready' : 'over'; serve(); }
      if (score > best) { best = score; store.set('bricks', best); }
      show();
    },
    draw() {
      g.fillStyle = '#2a1445'; g.fillRect(0, 0, W, H);
      bricks.forEach(b => { g.fillStyle = b.hits > 1 ? '#a396ab' : b.c; g.fillRect(b.x + 1, b.y, BW - 2, BH); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(b.x + 1, b.y, BW - 2, 2); g.fillStyle = 'rgba(42,20,69,.25)'; g.fillRect(b.x + 1, b.y + BH - 2, BW - 2, 2); });
      drops.forEach(d => { g.fillStyle = d.kind === 'wide' ? '#7df3e1' : '#ff9dbb'; g.fillRect(d.x - 13, d.y - 7, 26, 14); g.fillStyle = '#2a1445'; g.font = '14px Jersey, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(d.kind === 'wide' ? 'wide' : '+2', d.x, d.y); });
      const w = batWidth(); g.fillStyle = '#d3b0ea'; g.fillRect(bat - w / 2, H - 22, w, 9); g.fillStyle = '#ff9dbb'; g.fillRect(bat - w / 2, H - 22, 9, 9); g.fillRect(bat + w / 2 - 9, H - 22, 9, 9);
      balls.forEach(b => { g.fillStyle = '#fff'; g.beginPath(); g.arc(b.x, b.y, 5.5, 0, 7); g.fill(); });
      const text = { ready: ['Click to launch'], clear: ['Level ' + (level + 1) + ' cleared', 'Click for the next one'], over: ['Game over', score + ' points. Click to go again'] }[mode];
      if (text) { g.textAlign = 'center'; g.textBaseline = 'middle'; text.forEach((t, i) => { g.fillStyle = i ? '#d3b0ea' : '#fff'; g.font = (i ? 20 : 34) + 'px Jersey, sans-serif'; g.fillText(isPhone() ? t.replace('Click', 'Tap') : t, W / 2, 250 + i * 32); }); }
    },
  });
  fresh();
  setMenus('bricks', { File: [['New game', fresh], close('bricks')] });
}


/* ---------- ping ---------- */
{
  const canvas = $('ping-canvas'), g = canvas.getContext('2d'), W = 480, H = 310, PH = 58, WIN = 7;
  let you, cat, me, her, ball, mode = 'ready', bored = 0, nextBored = 5, aim = 0, rally = 0, t = 0, line = '', lineFor = 0;
  const say = (text, s = 1.6) => { line = text; lineFor = s; };
  const show = () => { $('ping-you').textContent = you; $('ping-cat').textContent = cat; };
  function serve(dir) { ball = { x: W / 2, y: H / 2, vx: dir * 215, vy: (Math.random() - .5) * 190 }; rally = 0; aim = 0; }
  function fresh() { you = cat = 0; me = her = H / 2; mode = 'ready'; bored = 0; nextBored = 5; serve(1); ball.vx = 0; show(); line = ''; }
  function point(mine) {
    mine ? you++ : cat++; show();
    if (you === WIN || cat === WIN) { mode = 'over'; say(mine ? 'She meant to do that.' : 'She is unbearable now.', 99); return; }
    say(mine ? ['hmph', '...', 'she was not looking'][you % 3] : ['mrrp!', 'prrrr', 'mew'][cat % 3]);
    serve(mine ? 1 : -1);
  }
  arcade('ping', canvas, {
    press() { if (mode === 'over') fresh(); if (mode === 'ready') { mode = 'play'; serve(Math.random() < .5 ? 1 : -1); } },
    step(dt, { y, keys }) {
      t += dt; lineFor -= dt;
      const dir = keys.has('ArrowDown') - keys.has('ArrowUp'), hold = v => Math.max(PH / 2, Math.min(H - PH / 2, v));
      if (dir) me += dir * 340 * dt; else if (y !== null) me = y;
      me = hold(me);
      if (mode !== 'play') return;
      // The cat's good at this. She just has other things on her mind
      nextBored -= dt; bored -= dt;
      if (nextBored < 0) { bored = .7 + Math.random() * .7; nextBored = 4 + Math.random() * 6; say(['*licks paw*', '*sees a bird*', '*forgets*'][Math.floor(Math.random() * 3)], bored); }
      if (bored <= 0) { const goal = ball.vx > 0 ? ball.y + aim : H / 2, gap = goal - her; her += Math.sign(gap) * Math.min(Math.abs(gap), (185 + rally * 5) * dt); }
      her = hold(her);
      for (let i = 0; i < 4; i++) {
        ball.x += ball.vx * dt / 4; ball.y += ball.vy * dt / 4;
        if (ball.y < 6) { ball.y = 6; ball.vy = Math.abs(ball.vy); }
        if (ball.y > H - 6) { ball.y = H - 6; ball.vy = -Math.abs(ball.vy); }
        const bounce = (paddle, dir) => { const off = (ball.y - paddle) / (PH / 2 + 6); rally++; const v = Math.min(470, 225 + rally * 13); ball.vx = dir * v; ball.vy = off * v * .85; aim = (Math.random() - .5) * PH * .9; };
        if (ball.vx < 0 && ball.x < 28 && ball.x > 12 && Math.abs(ball.y - me) < PH / 2 + 6) { ball.x = 28; bounce(me, 1); }
        if (ball.vx > 0 && ball.x > W - 74 && ball.x < W - 58 && Math.abs(ball.y - her) < PH / 2 + 6) { ball.x = W - 74; bounce(her, -1); }
        if (ball.x < -10) return point(false);
        if (ball.x > W + 10) return point(true);
      }
    },
    draw() {
      g.fillStyle = '#2a1445'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#5d4875'; for (let y = 8; y < H; y += 22) g.fillRect(W / 2 - 23, y, 3, 12);
      g.fillStyle = '#7df3e1'; g.fillRect(14, me - PH / 2, 8, PH);
      g.fillStyle = '#ff9dbb'; g.fillRect(W - 68, her - PH / 2, 8, PH);
      drawCat(g, bored > 0 ? 'sit' : Math.abs(ball.vx) && Math.floor(t * 6) % 2 && mode === 'play' ? 'walk1' : 'walk2', W - 57, Math.max(2, Math.min(H - 38, her - 18)), 3, bored <= 0);
      if (mode === 'play') { g.fillStyle = '#fff'; g.fillRect(ball.x - 5, ball.y - 5, 10, 10); }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (lineFor > 0 && mode === 'play') { g.font = '20px VT, monospace'; g.fillStyle = '#d3b0ea'; g.fillText(line, W - 110, her > 60 ? her - 44 : her + 48); }
      if (mode !== 'play') { const click = isPhone() ? 'Tap' : 'Click'; g.font = '34px Jersey, sans-serif'; g.fillStyle = '#fff'; g.fillText(mode === 'over' ? (you > cat ? 'You beat the cat' : 'The cat wins') : 'You against the cat', W / 2 - 20, 130); g.font = '20px Jersey, sans-serif'; g.fillStyle = '#d3b0ea'; g.fillText(mode === 'over' ? `${line} ${click} to go again` : `${click} to start`, W / 2 - 20, 162); }
    },
  });
  fresh();
  setMenus('ping', { File: [['New game', fresh], close('ping')] });
}
