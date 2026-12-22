/* Paint. Can save a picture, or hang it on the desktop. */
{
  const canvas = $('paint-canvas'), g = canvas.getContext('2d', { willReadFrequently: true });
  const W = canvas.width, H = canvas.height;
  const colours = ['#1a1a1a', '#ffffff', '#3b1f5c', '#6b3fa0', '#c9a0dc', '#f0709a', '#ffb0c5', '#e0453a', '#ff9f5a', '#ffd166', '#6fd6b4', '#2f9a86', '#4fc3cf', '#2d62c8', '#a9705a', '#a396ab'];
  const tools = {
    pencil: ['Pencil', 'M4 20l1-5L16 4l4 4L9 19z'], brush: ['Brush', 'M20 3L10 13M9 12q-4 0-4 4 0 3-3 4 9 2 10-5z'],
    spray: ['Spray', 'M7 9h8v12H7zM9 9V5h4v4M17 4h.1M20 3h.1M20 6h.1M17 7h.1'], eraser: ['Eraser', 'M3 16L14 5l6 6-9 9H7zM8 11l6 6'],
    fill: ['Fill', 'M4 12l8-8 8 8-8 8zM4 12h16M21 15q2 4 0 5t-1-2z'], line: ['Line', 'M4 20L20 4'],
    box: ['Box', 'M4 6h16v12H4z'], oval: ['Oval', 'M12 6c5 0 8 3 8 6s-3 6-8 6-8-3-8-6 3-6 8-6z'],
  };
  let tool = 'brush', colour = '#6b3fa0', undo = [], redo = [], stroke = null;
  g.lineCap = g.lineJoin = 'round';
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);

  const snap = () => g.getImageData(0, 0, W, H);
  const remember = () => { undo.push(snap()); if (undo.length > 12) undo.shift(); redo = []; };
  const step = (from, to) => { if (from.length) { to.push(snap()); g.putImageData(from.pop(), 0, 0); } };
  const press = (box, value) => [...box.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.v === value));

  Object.entries(tools).forEach(([id, [label, path]]) => {
    const btn = el('button', { title: label, innerHTML: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>` });
    btn.dataset.v = id; btn.setAttribute('aria-label', label);
    btn.onclick = () => { tool = id; press($('paint-tools'), id); };
    $('paint-tools').append(btn);
  });
  colours.forEach(c => {
    const btn = el('button'); btn.style.background = c; btn.dataset.v = c; btn.setAttribute('aria-label', 'Colour ' + c);
    btn.onclick = () => { colour = c; press($('paint-swatches'), c); };
    $('paint-swatches').append(btn);
  });
  press($('paint-tools'), tool); press($('paint-swatches'), colour);

  const point = e => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; };

  function flood({ x, y }) {
    const img = snap(), px = new Uint32Array(img.data.buffer), n = parseInt(colour.slice(1), 16);
    const paint = (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0;
    const start = Math.floor(y) * W + Math.floor(x), old = px[start], r0 = old & 255, g0 = old >> 8 & 255, b0 = old >> 16 & 255;
    // Close matches count too, so there's no pale fringe round soft edges
    const match = i => { const p = px[i]; return p !== paint && Math.abs((p & 255) - r0) + Math.abs((p >> 8 & 255) - g0) + Math.abs((p >> 16 & 255) - b0) < 90; };
    if (!match(start)) return;
    const stack = [start];
    while (stack.length) {
      let i = stack.pop();
      if (!match(i)) continue;
      const row = i - i % W;
      while (i > row && match(i - 1)) i--;
      for (; i < row + W && match(i); i++) { px[i] = paint; if (i >= W) stack.push(i - W); if (i < W * (H - 1)) stack.push(i + W); }
    }
    g.putImageData(img, 0, 0);
  }
  function draw(p) {
    const size = +$('paint-size').value, from = stroke.last, { x: ax, y: ay } = stroke.start;
    g.strokeStyle = g.fillStyle = tool === 'eraser' ? '#ffffff' : colour;
    g.lineWidth = tool === 'pencil' ? 2 : size;
    if (tool === 'spray') {
      for (let i = 0; i < 28; i++) { const a = Math.random() * 6.283, r = Math.random() * (size + 10) * 1.3; g.fillRect(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 2, 2); }
      return;
    }
    if ('line box oval'.includes(tool)) g.putImageData(stroke.before, 0, 0);
    g.beginPath();
    if (tool === 'line') { g.moveTo(ax, ay); g.lineTo(p.x, p.y); }
    else if (tool === 'box') g.rect(ax, ay, p.x - ax, p.y - ay);
    else if (tool === 'oval') g.ellipse((ax + p.x) / 2, (ay + p.y) / 2, Math.abs(p.x - ax) / 2, Math.abs(p.y - ay) / 2, 0, 0, 6.2832);
    else { g.moveTo(from.x, from.y); g.lineTo(p.x, p.y); }
    g.stroke();
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button || stroke) return;
    const p = point(e);
    remember();
    if (tool === 'fill') return flood(p);
    canvas.setPointerCapture(e.pointerId);
    stroke = { id: e.pointerId, start: p, last: p, before: undo.at(-1) };
    draw(p);
  });
  canvas.addEventListener('pointermove', e => {
    if (stroke?.id !== e.pointerId) return;
    (e.getCoalescedEvents?.() || []).concat(e).forEach(ev => { const p = point(ev); draw(p); stroke.last = p; });
  });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { stroke = null; }));

  const undoOne = () => step(undo, redo), redoOne = () => step(redo, undo);
  document.addEventListener('keydown', e => {
    if (activeId !== 'paint' || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== 'z') return;
    e.preventDefault(); e.shiftKey ? redoOne() : undoOne();
  });
  setMenus('paint', {
    File: [
      ['New', () => { remember(); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }],
      ['Save picture', () => el('a', { href: canvas.toDataURL('image/png'), download: 'untitled-masterpiece.png' }).click()],
      ['Use as wallpaper', () => {
        const url = canvas.toDataURL('image/png');
        wallpapers.painting = { label: 'My painting', css: `url("${url}") center / cover` };
        const saved = store.set('painting', url);
        setWallpaper('painting');
        $('paint-status').textContent = saved ? 'Hung on the desktop' : "Hung on the desktop, but only until you close the tab";
      }],
      close('paint'),
    ],
    Edit: [['Undo', undoOne], ['Redo', redoOne]],
  });
}
