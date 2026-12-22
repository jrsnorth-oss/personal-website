/* Snake. Walls wrap, tails don't forgive. */
{
  const canvas = $('snake-canvas'), g = canvas.getContext('2d'), size = 18, cols = canvas.width / size, rows = canvas.height / size;
  const ways = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
  let body, dir, queue, food, score, timer = null, best = +store.get('snake') || 0;
  $('snake-hi').textContent = best;

  const dropFood = () => { do food = [Math.floor(Math.random() * cols), Math.floor(Math.random() * rows)]; while (body.some(s => s[0] === food[0] && s[1] === food[1])); };
  function draw() {
    g.fillStyle = '#2a1445'; g.fillRect(0, 0, canvas.width, canvas.height);
    body.forEach(([x, y], i) => { g.fillStyle = i ? '#7df3e1' : '#ffffff'; g.fillRect(x * size + 1, y * size + 1, size - 2, size - 2); });
    g.fillStyle = '#ff7fa8'; g.fillRect(food[0] * size + 3, food[1] * size + 3, size - 6, size - 6);
  }
  // Turns queue up, so two quick presses both count and you can't reverse into yourself
  function turn(way) {
    const last = queue.at(-1) || dir;
    const sameLine = (way[0] === 0) === (last[0] === 0);
    if (!sameLine && queue.length < 2) queue.push(way);
  }
  function tick() {
    dir = queue.shift() || dir;
    const head = [(body[0][0] + dir[0] + cols) % cols, (body[0][1] + dir[1] + rows) % rows];
    const ate = head[0] === food[0] && head[1] === food[1];
    if (!ate) body.pop();
    if (body.some(s => s[0] === head[0] && s[1] === head[1])) return over();
    body.unshift(head);
    if (ate) { $('snake-score').textContent = ++score; dropFood(); }
    draw();
    timer = setTimeout(tick, Math.max(65, 120 - score * 1.5));
  }
  function start() {
    clearTimeout(timer);
    body = [[8, 7], [7, 7], [6, 7]]; dir = ways.d; queue = []; score = 0; dropFood();
    $('snake-score').textContent = 0; $('snake-start').style.visibility = 'hidden';
    document.activeElement?.blur();
    draw(); timer = setTimeout(tick, 300);
  }
  function stop(label) { clearTimeout(timer); timer = null; $('snake-start').textContent = label; $('snake-start').style.visibility = ''; }
  function over() {
    if (score > best) { best = score; store.set('snake', best); $('snake-hi').textContent = best; }
    g.fillStyle = 'rgba(20,8,31,.8)'; g.fillRect(0, 95, canvas.width, 80);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '38px Jersey, sans-serif'; g.fillText('game over', canvas.width / 2, 144);
    stop('Play again');
  }
  $('snake-start').onclick = start;
  document.addEventListener('keydown', e => {
    if (activeId !== 'snake' || !timer) return;
    const way = ways[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (way) { e.preventDefault(); turn(way); }
  });
  let from = null;
  canvas.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (!from || !timer) return;
    const dx = e.clientX - from[0], dy = e.clientY - from[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? ways.d : ways.a) : (dy > 0 ? ways.s : ways.w));
    from = [e.clientX, e.clientY];
  });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { from = null; }));
  onClose.snake = () => stop('Start');
  setMenus('snake', { File: [['New game', start], close('snake')] });
  g.fillStyle = '#2a1445'; g.fillRect(0, 0, canvas.width, canvas.height);
}
