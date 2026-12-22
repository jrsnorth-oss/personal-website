/* Mines. The first square you open is always safe. */
{
  const levels = { small: [9, 10], big: [12, 24] };
  let level = 'small', n, count, squares, live, over, opened, began, clock, flagMode = false;
  const box = $('mines-grid');
  const around = i => { const x = i % n, y = Math.floor(i / n), out = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n) out.push((y + dy) * n + x + dx); return out; };
  const seconds = () => began ? Math.floor((Date.now() - began) / 1000) : 0;

  function fresh(size = level) {
    level = size; [n, count] = levels[level];
    clearInterval(clock); live = over = false; opened = 0; began = 0;
    squares = Array.from({ length: n * n }, (_, i) => {
      const node = el('button');
      node.dataset.i = i; node.tabIndex = i ? -1 : 0;
      return { node, mine: false, open: false, flag: false, near: 0 };
    });
    box.style.gridTemplateColumns = `repeat(${n}, 1fr)`;
    box.replaceChildren(...squares.map(s => s.node));
    squares.forEach((_, i) => label(i));
    $('mines-left').textContent = count; $('mines-time').textContent = 0;
    const best = store.get('mines-' + level);
    $('mines-status').textContent = best ? `Best time: ${best} seconds` : isPhone() ? 'Hold a square to plant a flag' : 'Right-click to plant a flag';
  }
  function label(i) { const s = squares[i]; s.node.setAttribute('aria-label', `Row ${Math.floor(i / n) + 1}, column ${i % n + 1}, ${s.open ? (s.mine ? 'mine' : s.near || 'clear') : s.flag ? 'flag' : 'closed'}`); }
  function lay(first) {
    const safe = new Set([first, ...around(first)]), spots = squares.map((_, i) => i).filter(i => !safe.has(i));
    for (let k = 0; k < count; k++) squares[spots.splice(Math.floor(Math.random() * spots.length), 1)[0]].mine = true;
    squares.forEach((s, i) => { s.near = around(i).filter(j => squares[j].mine).length; });
    live = true; began = Date.now(); clock = setInterval(() => { $('mines-time').textContent = seconds(); }, 500);
  }
  function open(i) {
    if (over || squares[i].flag) return;
    if (!live) lay(i);
    if (squares[i].open) {       // opening a number whose flags are all planted clears round it
      const near = around(i);
      if (squares[i].near && near.filter(j => squares[j].flag).length === squares[i].near) near.filter(j => !squares[j].open && !squares[j].flag).forEach(j => { if (!over) reveal(j); });
    } else reveal(i);
    if (!over && opened === n * n - count) finish(true);
  }
  function reveal(i) {
    if (squares[i].mine) { squares[i].node.classList.add('boom'); return finish(false); }
    const queue = [i];
    while (queue.length) {
      const j = queue.pop(), s = squares[j];
      if (s.open || s.flag) continue;
      s.open = true; opened++;
      s.node.className = 'open n' + s.near; s.node.textContent = s.near || ''; label(j);
      if (!s.near) queue.push(...around(j));
    }
  }
  function flag(i) {
    const s = squares[i];
    if (over || s.open) return;
    s.flag = !s.flag; s.node.replaceChildren(...(s.flag ? [icon('mines')] : [])); label(i);
    $('mines-left').textContent = count - squares.filter(q => q.flag).length;
  }
  function finish(won) {
    over = true; clearInterval(clock);
    const time = Math.max(1, seconds());
    squares.forEach((s, i) => { if (s.mine) { if (!won) s.open = true; s.node.classList.add(won ? 'found' : 'mine'); label(i); } });
    if (!won) { $('mines-status').textContent = 'You hit a mine. Choose File, New game to try again.'; return; }
    const best = +store.get('mines-' + level) || Infinity;
    if (time < best) store.set('mines-' + level, time);
    $('mines-status').textContent = `Cleared in ${time} second${time === 1 ? '' : 's'}${time < best ? '. New best.' : '.'}`;
  }

  let hold, held = false;
  const which = e => { const b = e.target.closest('button'); return b ? +b.dataset.i : null; };
  box.addEventListener('click', e => { const i = which(e); if (i === null || held) { held = false; return; } flagMode && !squares[i].open ? flag(i) : open(i); });
  box.addEventListener('contextmenu', e => { e.preventDefault(); const i = which(e); if (i !== null && !held) flag(i); });
  box.addEventListener('pointerdown', e => { held = false; const i = which(e); if (i !== null && e.pointerType !== 'mouse') hold = setTimeout(() => { held = true; flag(i); }, 420); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(k => box.addEventListener(k, () => clearTimeout(hold)));
  box.addEventListener('keydown', e => {
    const i = which(e), to = { ArrowUp: i - n, ArrowDown: i + n, ArrowLeft: i % n ? i - 1 : -1, ArrowRight: i % n < n - 1 ? i + 1 : -1 }[e.key];
    if (e.key.toLowerCase() === 'f') flag(i);
    if (to === undefined) return;
    e.preventDefault();
    if (squares[to]) { squares[i].node.tabIndex = -1; squares[to].node.tabIndex = 0; squares[to].node.focus(); }
  });
  $('mines-flag').onclick = () => { flagMode = !flagMode; $('mines-flag').setAttribute('aria-pressed', flagMode); };
  onClose.mines = () => clearInterval(clock);
  setMenus('mines', { File: [['New game', () => fresh()], close('mines')], Size: [['Small, 10 mines', () => fresh('small')], ['Big, 24 mines', () => fresh('big')]] });
  fresh();
}
