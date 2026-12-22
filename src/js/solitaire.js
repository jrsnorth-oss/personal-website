/* Solitaire. Drag cards, double-click (or tap) to send one where it can go. */
{
  const board = $('solitaire-board'), suits = ['♠', '♥', '♣', '♦'], names = ['spades', 'hearts', 'clubs', 'diamonds'], ranks = ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K'];
  const red = c => c.s % 2 === 1, key = c => c.s * 13 + c.r;
  // stock, waste, four suit piles and seven columns
  let piles, past = [], take = store.get('solitaire-take') === '3' ? 3 : 1, moves = 0, party = null, cw = 70, ch = 98, gap = 12;
  const STOCK = 0, WASTE = 1, HOME = [2, 3, 4, 5], COLS = [6, 7, 8, 9, 10, 11, 12];

  const cards = Array.from({ length: 52 }, (_, i) => {
    const s = Math.floor(i / 13), r = i % 13;
    const node = el('button', { className: 'playing-card' + (s % 2 ? ' red' : '') }, el('b', { textContent: ranks[r] }), el('i', { textContent: suits[s] + '\uFE0E' }), el('em', { textContent: suits[s] + '\uFE0E' }));
    node.dataset.k = i;
    return node;
  });
  const slots = Array.from({ length: 13 }, (_, p) => { const n = el('button', { className: 'slot', tabIndex: p ? -1 : 0 }); n.dataset.p = p; n.setAttribute('aria-label', p ? 'Empty space' : 'Turn the pile over'); return n; });
  board.append(...slots, ...cards);

  const freeze = () => JSON.stringify(piles.map(p => p.map(c => key(c) * 2 + c.up)));
  const thaw = text => JSON.parse(text).map(p => p.map(n => ({ s: Math.floor((n >> 1) / 13), r: (n >> 1) % 13, up: n % 2 })));
  const remember = () => { past.push(freeze()); if (past.length > 300) past.shift(); moves++; };
  function sound(text) {        // is this a saved game with all 52 cards in it?
    try { const p = thaw(text), all = p.flat().map(key); return p.length === 13 && new Set(all).size === 52 && all.length === 52 && all.every(k => k >= 0 && k < 52) ? p : null; } catch { return null; }
  }
  function deal() {
    cancelAnimationFrame(party); party = null; past = []; moves = 0;
    const deck = Array.from({ length: 52 }, (_, i) => ({ s: Math.floor(i / 13), r: i % 13, up: 0 }));
    for (let i = 51; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
    piles = Array.from({ length: 13 }, () => []);
    COLS.forEach((p, i) => { piles[p] = deck.splice(0, i + 1); piles[p].at(-1).up = 1; });
    piles[STOCK] = deck;
    layout();
  }

  const fits = (c, p, count) => {
    const top = piles[p].at(-1);
    if (HOME.includes(p)) return count === 1 && (top ? top.s === c.s && top.r === c.r - 1 : c.r === 0);
    return COLS.includes(p) && (top ? top.up && red(top) !== red(c) && top.r === c.r + 1 : c.r === 12);
  };
  const find = k => { for (let p = 0; p < 13; p++) { const i = piles[p].findIndex(c => key(c) === k); if (i >= 0) return [p, i]; } };
  function move(from, i, to) {
    remember();
    piles[to].push(...piles[from].splice(i));
    const top = piles[from].at(-1);
    if (COLS.includes(from) && top) top.up = 1;
    layout(); finish();
  }
  function turn() {
    if (!piles[STOCK].length && !piles[WASTE].length) return;
    remember();
    if (piles[STOCK].length) piles[STOCK].splice(-take).reverse().forEach(c => { c.up = 1; piles[WASTE].push(c); });
    else { piles[STOCK] = piles[WASTE].reverse(); piles[STOCK].forEach(c => { c.up = 0; }); piles[WASTE] = []; }
    layout();
  }
  function send(p, i) {         // the best place for this card, if there is one
    const c = piles[p][i], count = piles[p].length - i;
    const to = [...(HOME.includes(p) ? [] : HOME), ...COLS].find(q => q !== p && fits(c, q, count) && !(c.r === 12 && i === 0 && COLS.includes(p) && COLS.includes(q)));
    if (to === undefined) return false;
    move(p, i, to); return true;
  }
  const movable = (p, i) => piles[p][i].up && p !== STOCK && (COLS.includes(p) || i === piles[p].length - 1);
  function undo() { if (!past.length || party) return; piles = thaw(past.pop()); moves++; layout(); }

  function finish() {
    if (HOME.every(p => piles[p].length === 13)) return celebrate();
    // Once everything's face up the rest is a formality
    if (!piles[STOCK].length && !piles[WASTE].length && COLS.every(p => piles[p].every(c => c.up))) {
      const p = COLS.find(q => piles[q].length && HOME.some(h => fits(piles[q].at(-1), h, 1)));
      if (p !== undefined) setTimeout(() => { const c = piles[p].at(-1), h = c && HOME.find(q => fits(c, q, 1)); if (h) move(p, piles[p].length - 1, h); }, 90);
    }
  }
  function celebrate() {
    $('solitaire-status').textContent = `Done, in ${plural(moves, 'move')}.`;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const loose = [...HOME].flatMap(p => piles[p].map(c => ({ n: cards[key(c)], p, r: c.r }))).sort((a, b) => b.r - a.r).map((o, i) => ({ ...o, x: spot(o.p)[0], y: spot(o.p)[1], vx: (Math.random() - .5) * 9 || 3, vy: -Math.random() * 7, wait: i * 7 }));
    loose.forEach((o, i) => { o.n.classList.add('held'); o.n.style.zIndex = 200 + i; });
    let f = 0;
    const go = () => {
      f++;
      const w = board.clientWidth, h = board.clientHeight; let live = 0;
      loose.forEach(o => { if (f < o.wait) { live++; return; } if (o.x < -cw - 20 || o.x > w + 20) return; live++; o.vy += .45; o.x += o.vx; o.y += o.vy; if (o.y > h - ch) { o.y = h - ch; o.vy *= -.8; } o.n.style.transform = `translate(${o.x}px, ${o.y}px)`; });
      party = live ? requestAnimationFrame(go) : null;
    };
    party = requestAnimationFrame(go);
  }

  const spot = p => p === STOCK ? [gap, gap] : p === WASTE ? [gap * 2 + cw, gap] : HOME.includes(p) ? [gap + (p + 1) * (cw + gap), gap] : [gap + (p - 6) * (cw + gap), gap * 2.2 + ch];
  function where(p, i) {
    let [x, y] = spot(p);
    if (p === WASTE && take === 3) x += Math.max(0, i - Math.max(0, piles[p].length - 3)) * cw * .26;
    if (COLS.includes(p)) {
      const down = piles[p].filter(c => !c.up).length, room = board.parentElement.clientHeight - y - ch - 8;
      const full = down * ch * .13 + (piles[p].length - down) * ch * .29, k = Math.min(1, room / Math.max(1, full));
      for (let j = 0; j < i; j++) y += ch * (piles[p][j].up ? .29 : .13) * Math.max(.55, k);
    }
    return [x, y];
  }
  function layout() {
    const w = board.parentElement.clientWidth;
    if (!w) return;
    gap = w < 460 ? 4 : 12; cw = Math.min(104, Math.floor((w - gap * 8) / 7)); ch = Math.round(cw * 1.38);
    board.style.setProperty('--cw', cw + 'px');
    let low = 0;
    slots.forEach((n, p) => { const [x, y] = spot(p); Object.assign(n.style, { left: x + 'px', top: y + 'px', width: cw + 'px', height: ch + 'px' }); n.textContent = p === STOCK ? '↻' : HOME.includes(p) ? 'A' : ''; n.style.font = `400 ${cw * .5}px var(--title)`; n.style.visibility = p === WASTE ? 'hidden' : ''; });
    piles.forEach((pile, p) => pile.forEach((c, i) => {
      const n = cards[key(c)], [x, y] = where(p, i);
      n.className = 'playing-card' + (red(c) ? ' red' : '') + (c.up ? '' : ' down');
      Object.assign(n.style, { width: cw + 'px', height: ch + 'px', transform: `translate(${x}px, ${y}px)`, zIndex: 10 + i });
      const top = i === pile.length - 1;
      n.tabIndex = movable(p, i) || (p === STOCK && top) ? 0 : -1;
      n.setAttribute('aria-label', p === STOCK ? 'Turn over a card' : c.up ? `${['Ace', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'Jack', 'Queen', 'King'][c.r]} of ${names[c.s]}` : 'Face down');
      low = Math.max(low, y + ch + 8);
    }));
    board.style.height = Math.max(low, board.parentElement.clientHeight) + 'px';
    store.set('solitaire', freeze());
    $('solitaire-status').textContent = moves ? plural(moves, 'move') : isPhone() ? 'Tap a card to move it, or drag' : 'Drag cards, or double-click to send them home';
  }

  let held = null, lastTap = [0, null];
  board.addEventListener('pointerdown', e => {
    if (e.button || party || held) return;
    const n = e.target.closest('.playing-card');
    if (!n) return;
    const [p, i] = find(+n.dataset.k);
    held = { p, i, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, go: movable(p, i), type: e.pointerType };
    if (held.go) { held.set = piles[p].slice(i).map((c, j) => ({ n: cards[key(c)], at: where(p, i + j) })); }
    board.setPointerCapture(e.pointerId);
  });
  board.addEventListener('pointermove', e => {
    if (!held || held.id !== e.pointerId || !held.go) return;
    const dx = e.clientX - held.x, dy = e.clientY - held.y;
    if (!held.moved && Math.hypot(dx, dy) < 6) return;
    held.moved = true;
    held.set.forEach(({ n, at }, j) => { n.classList.add('held'); n.style.zIndex = 500 + j; n.style.transform = `translate(${at[0] + dx}px, ${at[1] + dy}px)`; });
  });
  function drop(e) {
    if (!held || held.id !== e.pointerId) return;
    const h = held; held = null;
    if (e.type === 'pointercancel') return layout();
    if (!h.moved) {
      if (h.p === STOCK) return turn();
      if (!h.go) return;
      const twice = lastTap[1] === key(piles[h.p][h.i]) && Date.now() - lastTap[0] < 450;
      lastTap = [Date.now(), key(piles[h.p][h.i])];
      if (h.type !== 'mouse' || twice) { lastTap = [0, null]; send(h.p, h.i); }
      return;
    }
    const x = h.set[0].at[0] + e.clientX - h.x, y = h.set[0].at[1] + e.clientY - h.y, c = piles[h.p][h.i];
    const best = [...HOME, ...COLS].filter(p => p !== h.p && fits(c, p, h.set.length)).map(p => { const [tx, ty] = where(p, Math.max(0, piles[p].length - 1)); return [p, Math.abs(tx - x), Math.abs(ty - y)]; }).filter(([, a, b]) => a < cw * .8 && b < ch * .9).sort((a, b) => a[1] - b[1])[0];
    best ? move(h.p, h.i, best[0]) : layout();
  }
  board.addEventListener('pointerup', drop); board.addEventListener('pointercancel', drop);
  board.addEventListener('click', e => {
    if (party) return;
    const slot = e.target.closest('.slot'), n = e.target.closest('.playing-card');
    if (slot && +slot.dataset.p === STOCK) return turn();
    if (n && e.detail === 0) { const [p, i] = find(+n.dataset.k); if (p === STOCK) turn(); else if (movable(p, i)) send(p, i); }   // keyboard
  });
  document.addEventListener('keydown', e => { if (activeId === 'solitaire' && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); } });
  new ResizeObserver(() => { if (!party && !held) layout(); }).observe(board.parentElement);

  const rule = n => () => { take = n; store.set('solitaire-take', n); deal(); };
  setMenus('solitaire', { Game: [['New deal', deal], ['Undo', undo], close('solitaire')], Rules: [['Turn one card', rule(1)], ['Turn three cards', rule(3)]] });
  onClose.solitaire = () => { if (party) deal(); };
  piles = sound(store.get('solitaire'));
  if (!piles || HOME.every(p => piles[p].length === 13)) deal();
}
