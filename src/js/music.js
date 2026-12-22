/* =============================================================
   Tape Deck. Generated tracks are played live with the Web Audio
   API: electric piano chords, a soft bass, drums, tape wobble,
   crackle, and a tune it makes up as it goes.
   ============================================================= */

const midi = n => 440 * 2 ** ((n - 69) / 12);

// Builds the instruments and effects. Works on any audio context.
function createBand(ctx, out) {
  const bus = new GainNode(ctx, { gain: 0.8 });
  const wobble = new DelayNode(ctx, { delayTime: 0.012, maxDelayTime: 0.05 });   // tape wow
  const wow = new OscillatorNode(ctx, { frequency: 0.55 });
  const wowDepth = new GainNode(ctx, { gain: 0.0016 });
  const warm = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 3600, Q: 0.4 });
  const squash = new DynamicsCompressorNode(ctx, { threshold: -20, ratio: 4, attack: 0.01, release: 0.25 });
  const end = new GainNode(ctx, { gain: 1 });
  bus.connect(wobble).connect(warm).connect(squash).connect(end).connect(out);
  wow.connect(wowDepth).connect(wobble.delayTime);
  wow.start();

  // A room, made from a burst of fading noise
  const len = Math.floor(ctx.sampleRate * 2.6);
  const room = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = room.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
  const reverb = new ConvolverNode(ctx, { buffer: room });
  const wet = new GainNode(ctx, { gain: 0.35 });
  reverb.connect(wet).connect(bus);

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  noise.getChannelData(0).forEach((_, i, d) => { d[i] = Math.random() * 2 - 1; });

  const crackle = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
  crackle.getChannelData(0).forEach((_, i, d) => { d[i] = (Math.random() * 2 - 1) * 0.006 + (Math.random() < 0.00015 ? (Math.random() - 0.5) * 0.35 : 0); });
  const dust = new AudioBufferSourceNode(ctx, { buffer: crackle, loop: true });
  dust.connect(new GainNode(ctx, { gain: 0.45 })).connect(warm);
  dust.start();

  function env(t, peak, attack, length) {
    const g = new GainNode(ctx, { gain: 0 });
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    return g;
  }
  function tone(type, freq, t, length, dest, detune = 0) {
    const o = new OscillatorNode(ctx, { type, frequency: freq, detune });
    o.connect(dest); o.start(t); o.stop(t + length + 0.05);
    return o;
  }
  return {
    end,
    keys(note, t, length, vel) {          // electric piano: one sine bending another
      const g = env(t, vel, 0.012, length), f = midi(note);
      const carrier = tone('sine', f, t, length, g);
      const mod = env(t, f * 1.4, 0.004, length * 0.5);
      tone('sine', f * 2, t, length, mod); mod.connect(carrier.frequency);
      g.connect(bus); g.connect(reverb);
    },
    pad(note, t, length) {
      const g = new GainNode(ctx, { gain: 0 });
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.022, t + length * 0.35); g.gain.linearRampToValueAtTime(0, t + length * 1.15);
      const lp = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 900 });
      tone('sawtooth', midi(note), t, length * 1.15, lp, -9); tone('sawtooth', midi(note), t, length * 1.15, lp, 9);
      lp.connect(g); g.connect(bus); g.connect(reverb);
    },
    bass(note, t, length) { const g = env(t, 0.3, 0.02, length); tone('sine', midi(note), t, length, g); g.connect(bus); },
    bell(note, t, vel) {
      const g = env(t, vel, 0.01, 1.8);
      tone('triangle', midi(note), t, 1.8, g);
      g.connect(bus); g.connect(reverb);
    },
    kick(t) { const g = env(t, 0.6, 0.003, 0.32); const o = tone('sine', 110, t, 0.32, g); o.frequency.exponentialRampToValueAtTime(42, t + 0.12); g.connect(bus); },
    hit(t, vel, length, freq, type) {
      const s = new AudioBufferSourceNode(ctx, { buffer: noise }), f = new BiquadFilterNode(ctx, { type, frequency: freq, Q: 0.7 }), g = env(t, vel, 0.001, length);
      s.connect(f).connect(g).connect(bus); if (length > 0.1) g.connect(reverb);
      s.start(t, Math.random() * 0.5, length + 0.05);
    },
  };
}

// Plays one sixteenth-note of a song at time t
function playStep(band, song, step, t, tune) {
  const beat = 60 / song.bpm, sixteenth = beat / 4;
  const bar = Math.floor(step / 16), pos = step % 16;
  const chord = song.chords[bar % song.chords.length];
  const swing = pos % 4 === 2 ? sixteenth * 0.35 : 0;
  const settled = bar >= 4, ending = bar >= song.bars - 2;
  t += swing;

  if (pos === 0) {
    chord.forEach((n, i) => { band.keys(n, t + i * 0.022, beat * 3.6, 0.075); if (bar >= 2) band.pad(n, t, beat * 4); });
    band.bass(chord[0] > 47 ? chord[0] - 12 : chord[0], t, beat * 2.2);
  }
  if (pos === 10 && !ending) {
    chord.slice(1).forEach(n => band.keys(n, t, beat * 1.4, 0.04));
    if (song.drums) band.bass(chord[0] > 47 ? chord[0] - 12 : chord[0], t, beat);
  }
  if (song.drums && settled && !ending) {
    if (pos === 0 || pos === 7 || (pos === 10 && bar % 2)) band.kick(t);
    if (pos === 4 || pos === 12) band.hit(t, 0.2, 0.2, 1700, 'bandpass');
    if (pos % 2 === 0) band.hit(t, pos % 4 ? 0.05 : 0.09, 0.05, 7000, 'highpass');
  }
  // The tune wanders up and down the chord, and mostly lands on the beat
  if (bar >= 2 && !ending && pos % 2 === 0 && Math.random() < (pos % 4 ? 0.13 : 0.3)) {
    tune.at = Math.max(0, Math.min(chord.length * 2 - 1, tune.at + Math.floor(Math.random() * 5) - 2));
    band.bell(chord[tune.at % chord.length] + 12 + 12 * Math.floor(tune.at / chord.length), t, 0.07 + Math.random() * 0.05);
  }
}

const songLength = s => s.src ? (s.length || 0) : s.bars * 4 * 60 / s.bpm;
const clockTime = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

const deck = {
  ctx: null, index: 0, playing: false, band: null, step: 0, nextAt: 0, startedAt: 0, audio: null,

  setup() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.volume = new GainNode(this.ctx, { gain: 0 });
    this.analyser = new AnalyserNode(this.ctx, { fftSize: 256, smoothingTimeConstant: 0.82 });
    this.volume.connect(this.analyser).connect(this.ctx.destination);
    this.setVolume($('music-vol').value);
    setInterval(() => this.schedule(), 60);
  },
  get song() { return tracks[this.index]; },
  get position() {
    if (this.song.src) return this.audio ? this.audio.currentTime : 0;
    return this.band ? Math.min(songLength(this.song), Math.max(0, this.ctx.currentTime - this.startedAt)) : 0;
  },

  load(from = 0) {                        // from: 0 to 1
    this.eject();
    const s = this.song;
    if (s.src) {
      if (!s.el) { s.el = new Audio(s.src); s.el.onloadedmetadata = () => { s.length = s.el.duration; drawTracks(); }; s.el.onended = () => this.go(1); this.ctx.createMediaElementSource(s.el).connect(this.volume); }
      this.audio = s.el;
      this.audio.currentTime = from * songLength(s);
      this.audio.play().catch(() => { $('music-note').textContent = "Couldn't play that file"; this.pause(); });
    } else {
      this.band = createBand(this.ctx, this.volume);
      this.tune = { at: 3 };
      this.step = Math.round(from * s.bars * 16);
      this.nextAt = this.ctx.currentTime + 0.08;
      this.startedAt = this.nextAt - this.step * 15 / s.bpm;
    }
  },
  eject() {
    if (this.band) { const old = this.band.end, t = this.ctx.currentTime; old.gain.setTargetAtTime(0, t, 0.05); setTimeout(() => old.disconnect(), 500); this.band = null; }
    if (this.audio) { this.audio.pause(); this.audio = null; }
  },
  schedule() {
    if (!this.playing || !this.band || this.ctx.state !== 'running') return;
    const s = this.song, ahead = document.hidden ? 1.6 : 0.25;   // browsers slow timers down in background tabs
    while (this.nextAt < this.ctx.currentTime + ahead) {
      if (this.step >= s.bars * 16) { if (this.ctx.currentTime > this.nextAt - 0.05) this.go(1); return; }
      playStep(this.band, s, this.step++, Math.max(this.nextAt, this.ctx.currentTime), this.tune);
      this.nextAt += 15 / s.bpm;
    }
  },
  async play() {
    this.setup();
    this.playing = true;
    drawTracks();
    await this.ctx.resume();
    if (!this.playing) return;
    if (this.audio) this.audio.play(); else if (!this.band) this.load();
    requestAnimationFrame(drawDeck);
  },
  pause() { this.playing = false; this.audio?.pause(); this.ctx?.suspend(); drawTracks(); },
  toggle() { this.playing ? this.pause() : this.play(); },
  go(by) { this.pick((this.index + by + tracks.length) % tracks.length); },
  pick(i) { this.index = i; if (this.ctx) this.eject(); this.play(); },
  seek(frac) { if (this.playing) this.load(frac); },
  setVolume(v) { store.set('volume', v); if (this.volume) this.volume.gain.setTargetAtTime((v / 100) ** 2 * 1.5, this.ctx.currentTime, 0.03); },
};

function drawTracks() {
  $('tracklist').replaceChildren(...tracks.map((t, i) => {
    const row = el('button', { className: 'row' }, t.title, el('small', { textContent: songLength(t) ? clockTime(songLength(t)) : '' }));
    row.setAttribute('aria-current', i === deck.index);
    row.onclick = () => deck.pick(i);
    return row;
  }));
  $('music-track').textContent = deck.song.title;
  $('music-status').textContent = deck.playing ? 'playing' : deck.ctx ? 'paused' : 'stopped';
  $('music-play').textContent = deck.playing ? 'Pause' : 'Play';
  $('music-note').textContent = deck.song.src ? deck.song.artist : 'Played live by your browser. Never the same twice.';
}

let seeking = false;
function drawDeck() {
  const canvas = $('music-viz'), g = canvas.getContext('2d'), bars = 32;
  const data = new Uint8Array(128);
  if (deck.playing) deck.analyser.getByteFrequencyData(data);
  g.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < bars; i++) {
    const v = data[Math.floor(1 + (i / bars) ** 1.7 * 60)] / 255, blocks = Math.round(v * 11);
    for (let b = 0; b < Math.max(1, blocks); b++) { g.fillStyle = b > 7 ? '#ff9dbb' : b > 4 ? '#d3b0ea' : '#7df3e1'; g.fillRect(i * 11.75 + 1, 66 - b * 6, 9.5, 4); }
  }
  [...$('tray-music').children].forEach((bar, i) => { bar.style.transform = `scaleY(${deck.playing ? 0.18 + data[2 + i * 6] / 330 : 0.18})`; });
  const total = songLength(deck.song);
  $('music-time').textContent = clockTime(deck.position) + ' / ' + clockTime(total);
  if (!seeking) $('music-seek').value = total ? deck.position / total * 1000 : 0;
  if (deck.playing) requestAnimationFrame(drawDeck);
}

$('music-play').onclick = () => deck.toggle();
$('music-prev').onclick = () => deck.go(-1);
$('music-next').onclick = () => deck.go(1);
$('music-seek').oninput = () => { seeking = true; };
$('music-seek').onchange = e => { seeking = false; deck.seek(e.target.value / 1000); };
$('music-vol').value = store.get('volume') ?? 70;
$('music-vol').oninput = e => deck.setVolume(e.target.value);
$('tray-music').onclick = () => openApp('music');
onClose.music = () => { if (deck.playing) deck.pause(); };   // minimise it to keep listening
setMenus('music', { File: [close('music')], Play: [['Play / pause', () => deck.toggle()], ['Next track', () => deck.go(1)], ['Previous track', () => deck.go(-1)]] });
drawTracks();
drawDeck();
