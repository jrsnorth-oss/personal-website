/* Beats: a sixteen-step drum machine. A beat packs into its link, so
   #beat-82-... is the whole tune and nothing needs storing anywhere. */
{
  const rows = [
    ['Kick', (b, t) => b.kick(t)], ['Snare', (b, t) => b.hit(t, .3, .2, 1700, 'bandpass')], ['Hat', (b, t) => b.hit(t, .12, .05, 7000, 'highpass')],
    ...[['Low', 33], ['Bass', 40]].map(([n, note]) => [n, (b, t) => b.bass(note + 12, t, .45)]),
    ...[['G', 67], ['A', 69], ['C', 72], ['D', 74], ['E', 76]].map(([n, note]) => [n, (b, t) => b.bell(note, t, .16)]),
  ];
  const START = '82-8120-0808-aaaa-8080-0010-0020-8200-2004-0810-0040';
  let grid = rows.map(() => Array(16).fill(false)), ctx, band, timer, step, next, playing = false, heads = [];
  const cells = rows.map(([name], r) => {
    $('beats-grid').append(el('span', { textContent: name }));
    return grid[r].map((_, s) => {
      const c = el('button', { className: s % 4 ? '' : 'beat' });
      c.dataset.r = r; c.dataset.s = s;
      $('beats-grid').append(c);
      return c;
    });
  });
  const show = (r, s) => { cells[r][s].setAttribute('aria-pressed', grid[r][s]); cells[r][s].setAttribute('aria-label', `${rows[r][0]}, step ${s + 1}`); };
  const showAll = () => grid.forEach((row, r) => row.forEach((_, s) => show(r, s)));
  const speed = () => +$('beats-speed').value;

  // Press one square, then drag to paint more of the same
  let paint = null;
  const mark = node => { const c = node?.closest?.('#beats-grid button'); if (!c) return; const { r, s } = c.dataset; if (grid[r][s] === paint) return; grid[r][s] = paint; show(r, s); };
  $('beats-grid').addEventListener('pointerdown', e => {
    const c = e.target.closest('button'); if (!c || e.button) return;
    paint = !grid[c.dataset.r][c.dataset.s]; mark(c);
    if (paint && !playing) hear(c.dataset.r);
    c.releasePointerCapture?.(e.pointerId);
  });
  $('beats-grid').addEventListener('pointermove', e => { if (paint !== null) mark(document.elementFromPoint(e.clientX, e.clientY)); });
  ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => { paint = null; }));
  $('beats-grid').addEventListener('click', e => { if (e.detail === 0 && e.target.dataset.r) { paint = !grid[e.target.dataset.r][e.target.dataset.s]; mark(e.target); paint = null; } });

  function setup() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const out = new GainNode(ctx, { gain: 1.1 });
    out.connect(ctx.destination);
    band = createBand(ctx, out);
  }
  async function hear(r) { setup(); await ctx.resume(); rows[r][1](band, ctx.currentTime + .02); setTimeout(() => { if (!playing) ctx.suspend(); }, 1800); }

  function schedule() {
    while (next < ctx.currentTime + (document.hidden ? 1.6 : .2)) {
      const at = next + (step % 2 ? 60 / speed() / 4 * .2 : 0);
      rows.forEach(([, hit], r) => { if (grid[r][step]) hit(band, at); });
      heads.push([at, step]);
      step = (step + 1) % 16;
      next += 60 / speed() / 4;
    }
  }
  let lit = -1;
  function light() {
    while (heads.length && heads[0][0] <= ctx.currentTime) {
      const s = heads.shift()[1];
      if (lit >= 0) cells.forEach(row => row[lit].classList.remove('now'));
      cells.forEach(row => row[s].classList.add('now')); lit = s;
    }
    if (playing) requestAnimationFrame(light);
  }
  async function play() {
    if (deck.playing) deck.pause();
    setup(); playing = true; $('beats-play').textContent = 'Stop';
    await ctx.resume();
    if (!playing) return;
    step = 0; next = ctx.currentTime + .08; heads = [];
    schedule(); timer = setInterval(schedule, 50); light();
  }
  function stop() {
    if (!playing) return;
    playing = false; clearInterval(timer); ctx.suspend(); $('beats-play').textContent = 'Play';
    if (lit >= 0) cells.forEach(row => row[lit].classList.remove('now')); lit = -1;
  }
  $('beats-play').onclick = () => playing ? stop() : play();
  $('beats-clear').onclick = () => { grid = grid.map(r => r.map(() => false)); showAll(); };
  $('beats-random').onclick = () => {
    const odds = [s => s === 0 ? 1 : s % 4 ? .12 : .45, s => s % 8 === 4 ? .95 : .05, s => s % 2 ? .15 : .8, s => s === 0 ? .8 : .1, s => s % 4 ? .1 : .2];
    grid = rows.map((_, r) => Array.from({ length: 16 }, (_, s) => Math.random() < (odds[r] ? odds[r](s) : s % 2 ? .04 : .14)));
    showAll();
  };

  const pack = () => 'beat-' + speed() + '-' + grid.map(r => r.reduce((n, on) => n * 2 + on, 0).toString(16).padStart(4, '0')).join('-');
  window.loadBeat = text => {
    const [bpm, ...hex] = text.replace(/^beat-/, '').split('-');
    if (hex.length !== rows.length || !hex.every(h => /^[0-9a-f]{4}$/i.test(h)) || !(bpm >= 50 && bpm <= 160)) return false;
    $('beats-speed').value = bpm;
    grid = hex.map(h => [...parseInt(h, 16).toString(2).padStart(16, '0')].map(b => b === '1'));
    showAll();
    return true;
  };
  $('beats-share').onclick = async () => {
    const link = location.origin + location.pathname + '#' + pack();
    try { await navigator.clipboard.writeText(link); $('beats-status').textContent = 'Copied. Whoever opens it gets this exact beat.'; }
    catch { $('beats-status').textContent = link; }
  };
  loadBeat(START);
  onClose.beats = stop;
  const deckPlay = deck.play;
  deck.play = function () { stop(); return deckPlay.call(this); };   // one thing plays at a time
  setMenus('beats', { File: [['Starter beat', () => loadBeat(START)], close('beats')] });
}
