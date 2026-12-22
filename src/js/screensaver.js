/* Screensavers. One starts after three quiet minutes. */
{
  const canvas = $('screensaver'), g = canvas.getContext('2d'), WAIT = 180000;
  const colours = ['#7df3e1', '#ff9dbb', '#d3b0ea', '#ffd9a0', '#ffffff'];
  let frame, idle, on = false, W, H;

  // Each one sets itself up and returns a function that draws a frame
  const savers = {
    name: ['Bouncing name', () => {
      let x = 40, y = 60, dx = 1, dy = 1, c = 0, corners = 0;
      const size = Math.min(96, W / 7);
      return dt => {
        g.fillStyle = '#14081f'; g.fillRect(0, 0, W, H);
        g.font = `${size}px Jersey, sans-serif`; g.textBaseline = 'top'; g.textAlign = 'left';
        const w = g.measureText(site.title).width, h = size * .8, v = dt * .13;
        x += dx * v; y += dy * v;
        const hitX = x < 0 || x + w > W, hitY = y < 0 || y + h > H;
        if (hitX) { dx = x < 0 ? 1 : -1; x = Math.max(0, Math.min(x, W - w)); }
        if (hitY) { dy = y < 0 ? 1 : -1; y = Math.max(0, Math.min(y, H - h)); }
        if (hitX || hitY) c = (c + 1) % colours.length;
        if (hitX && hitY) corners++;
        g.fillStyle = colours[c]; g.fillText(site.title, x, y);
        if (corners) { g.font = '20px VT, monospace'; g.fillText('corners: ' + corners, 16, H - 32); }
      };
    }],
    stars: ['Starfield', () => {
      const stars = Array.from({ length: 520 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), c: colours[Math.floor(Math.random() * 5)] }));
      return dt => {
        g.fillStyle = 'rgba(20,8,31,.45)'; g.fillRect(0, 0, W, H);
        stars.forEach(s => {
          s.z -= dt * .00022;
          if (s.z <= .02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
          const r = 7 * (1 - s.z) ** 1.5 + 1.2;
          g.fillStyle = s.c; g.fillRect(W / 2 + s.x / s.z * W / 2, H / 2 + s.y / s.z * H / 2, r, r);
        });
      };
    }],
    tab: ['Tab, lots of her', () => {
      const cats = Array.from({ length: 16 }, (_, i) => ({ x: Math.random() * W, y: (i + .5) / 16 * H, v: (.05 + Math.random() * .11) * (i % 2 ? 1 : -1), size: 3 + i % 3, t: Math.random() * 9 }));
      return dt => {
        g.fillStyle = '#14081f'; g.fillRect(0, 0, W, H);
        cats.forEach(c => {
          c.x += c.v * dt; c.t += dt * Math.abs(c.v) / 22; const w = 18 * c.size;
          if (c.x > W + 20) c.x = -w - 20; if (c.x < -w - 20) c.x = W + 20;
          drawCat(g, Math.floor(c.t) % 2 ? 'walk1' : 'walk2', Math.round(c.x), Math.round(c.y - 6 * c.size), c.size, c.v < 0);
        });
      };
    }],
    pipes: ['Plumbing', () => {
      const cell = 28; let pipes = [], used, steps, since = 0;
      const ways = [[1, 0], [0, 1], [-1, 0], [0, -1]];
      const reset = () => { g.fillStyle = '#14081f'; g.fillRect(0, 0, W, H); used = new Set(); steps = 0; pipes = [0, 1, 2, 3].map(spawn); };
      const spawn = k => ({ x: Math.floor(Math.random() * W / cell), y: Math.floor(Math.random() * H / cell), d: Math.floor(Math.random() * 4), c: colours[k % 5] });
      const free = (x, y) => x >= 0 && y >= 0 && x < W / cell && y < H / cell && !used.has(x + ',' + y);
      reset();
      return dt => {
        since += dt; if (since < 45) return; since = 0;
        if (++steps > W * H / cell / cell / 5) reset();
        g.lineCap = 'round';
        pipes.forEach((p, k) => {
          let options = [p.d, (p.d + 1) % 4, (p.d + 3) % 4].filter(d => free(p.x + ways[d][0], p.y + ways[d][1]));
          if (!options.length) { pipes[k] = spawn(k + Math.floor(Math.random() * 5)); return; }
          const d = options.includes(p.d) && Math.random() < .78 ? p.d : options[Math.floor(Math.random() * options.length)];
          const from = [p.x * cell + 14, p.y * cell + 14]; p.x += ways[d][0]; p.y += ways[d][1]; p.d = d; used.add(p.x + ',' + p.y);
          const to = [p.x * cell + 14, p.y * cell + 14];
          // Colour goes back over the last stretch too, which hides the join
          const stroke = (c, w, off, path) => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); path.forEach(([a, b], n) => g[n ? 'lineTo' : 'moveTo'](a + off, b + off)); g.stroke(); };
          const path = [p.last || from, from, to];
          stroke('#3b1f5c', 16, 0, [from, to]); stroke(p.c, 11, 0, path); stroke('#ffffff', 2.5, -2.5, path);
          p.last = from;
        });
      };
    }],
  };

  window.startSaver = () => {
    const pick = savers[$('saver-pick').value] || savers.name;
    if (on) return;
    on = true; W = canvas.width = innerWidth; H = canvas.height = innerHeight;
    canvas.classList.add('on');
    const draw = pick[1](); let last = performance.now();
    const loop = t => { draw(Math.min(50, t - last)); last = t; frame = requestAnimationFrame(loop); };
    frame = requestAnimationFrame(loop);
    moved = null;
  };
  let moved = null;
  function wake(e) {
    if (on) {
      if (e.type === 'pointermove') { moved ??= [e.clientX, e.clientY]; if (Math.hypot(e.clientX - moved[0], e.clientY - moved[1]) < 12) return; }
      on = false; cancelAnimationFrame(frame); canvas.classList.remove('on');
      if (e.type !== 'pointermove') { e.stopPropagation(); e.preventDefault(); }
    }
    clearTimeout(idle);
    idle = setTimeout(() => { if ($('saver-pick').value !== 'off' && !document.hidden && !matchMedia('(prefers-reduced-motion: reduce)').matches) startSaver(); }, WAIT);
  }
  ['pointermove', 'pointerdown', 'keydown', 'wheel'].forEach(n => addEventListener(n, wake, { capture: true, passive: false }));
  $('saver-pick').append(...Object.entries(savers).map(([id, [label]]) => el('option', { value: id, textContent: label })), el('option', { value: 'off', textContent: 'Off' }));
  $('saver-pick').value = store.get('saver') || 'name';
  $('saver-pick').onchange = e => store.set('saver', e.target.value);
  $('saver-try').onclick = () => setTimeout(startSaver, 150);
  wake({ type: 'start' });
}
