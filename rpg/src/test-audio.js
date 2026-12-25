// Run: node test-audio.js   Drives audio.js against a strict stub AudioContext.
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = fs.readFileSync(path.join(__dirname, 'audio.js'), 'utf8') + '\nglobalThis.AUDIO = AUDIO;';
const MUSIC = 'title village woods marsh cave snow citadel battle boss ending indoor boss_thornmother boss_cinderwyrm boss_drownedbell boss_stagmaw boss_king boss_hollow vigil vigil_fight longnight tobin_theme tobin_gone'.split(' ');
const HOT = 'boss_thornmother boss_cinderwyrm boss_drownedbell boss_stagmaw boss_king boss_hollow'.split(' ');
const SFX = 'sel talk open step hit crit hurt heal fire root mirror guard miss coin plant water harvest door level win lose quest spark roar surge heart crack snuff'.split(' ');

function load(withAudio = true) {
  const env = { log: [], started: [], gains: [], sources: new Set(), links: 0, ticks: [], ctx: null };
  const ok = (v, what) => assert(Number.isFinite(v), `${what} is ${v}`);
  class Param {
    constructor() { this._v = 0; }
    get value() { return this._v; }
    set value(v) { ok(v, 'param value'); this._v = v; }
    at(kind, v, t) { ok(v, kind); ok(t, kind + ' time'); assert(t >= 0); env.log.push([kind, v, t - env.ctx.currentTime]); }
    setValueAtTime(v, t) {
      if (v === 0) assert.strictEqual(this._v, 0, 'an envelope that is not silent before its note clicks');
      if (this.isPitch && this.first === undefined) this.first = v;
      this.at('set', v, t);
    }
    linearRampToValueAtTime(v, t) { this.at('lin', v, t); }
    exponentialRampToValueAtTime(v, t) { assert(v > 0, 'exponential ramp to ' + v); this.at('exp', v, t); }
    setTargetAtTime(v, t, c) { this.at('target', v, t); ok(c, 'constant'); this._v = v; }
    cancelScheduledValues(t) { ok(t, 'cancel'); }
  }
  class Node {
    constructor(params = []) { this.out = new Set(); for (const p of params) this[p] = new Param(); }
    connect(n) { assert(n instanceof Node || n instanceof Param, 'bad connect'); if (!this.out.has(n)) env.links++; this.out.add(n); return n; }
    disconnect(n) {
      if (!n) { env.links -= this.out.size; this.out.clear(); return; }
      assert(this.out.delete(n), 'disconnect of an unconnected node'); env.links--;
    }
  }
  class Source extends Node {
    setPeriodicWave(w) { assert(w); }
    start(t = 0) { ok(t, 'start'); assert(!this.started); assert(t === 0 || t >= env.ctx.currentTime, 'starts in the past'); this.started = true; this.startAt = t; env.sources.add(this); env.started.push([t, this.frequency ? this.frequency.first ?? this.frequency._v : 0]); }
    stop(t = 0) { ok(t, 'stop'); assert(this.started); if (t) assert(t > this.startAt); this.stopAt = t; if (!t) env.sources.delete(this); }
  }
  class AudioContext {
    constructor() { env.ctx = this; this.currentTime = 0; this.state = 'suspended'; this.sampleRate = 8000; this.destination = new Node(); }
    resume() { this.state = 'running'; return Promise.resolve(); }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    createGain() { const g = new Node(['gain']); g.gain._v = 1; env.gains.push(g); return g; }
    createStereoPanner() { return new Node(['pan']); }
    createOscillator() { const o = new Source(['frequency', 'detune']); o.frequency.isPitch = true; return o; }
    createBufferSource() { return new Source(); }
    createBiquadFilter() { return new Node(['frequency', 'Q']); }
    createDelay() { return new Node(['delayTime']); }
    createDynamicsCompressor() { return new Node(['threshold', 'ratio']); }
    createPeriodicWave(re, im) { [...re, ...im].forEach(v => ok(v, 'wave')); return {}; }
    createBuffer(c, n) { const d = new Float32Array(n); return { getChannelData: () => d }; }
  }
  const doc = { hidden: false, addEventListener: (_, f) => { doc.fire = f; } };
  const box = { document: doc, setInterval: f => env.ticks.push(f) };
  if (withAudio) box.AudioContext = AudioContext;
  vm.runInNewContext(SRC, box);
  env.advance = secs => {
    assert.strictEqual(env.ctx.state, 'running');
    for (const end = env.ctx.currentTime + secs; env.ctx.currentTime < end;) {
      env.ctx.currentTime += .05;
      for (const s of [...env.sources]) if (s.stopAt && s.stopAt <= env.ctx.currentTime) { env.sources.delete(s); if (s.onended) s.onended(); }
      env.ticks.forEach(f => f());
    }
  };
  return Object.assign(env, { A: box.AUDIO, doc });
}

// scores: complete, every voice fills every bar, all values finite
{
  const { A } = load();
  assert.deepStrictEqual(Object.keys(A._tracks).sort(), [...MUSIC].sort());
  assert.deepStrictEqual([...A.tracks].sort(), [...MUSIC].sort());
  assert.deepStrictEqual(MUSIC.filter(n => A._tracks[n].hot), HOT);
  for (const name of MUSIC) {
   const secs = (A._tracks[name].steps - A._tracks[name].loop) * A._tracks[name].step;
   assert(secs >= 55 && secs <= 125, `${name} loops after ${secs} s`);
   for (const t of [A._tracks[name], A._tracks[name].hot]) if (t) {
    const n = t.steps / t.bar;
    assert(n >= 16, name + ' is under 16 bars');
    assert.strictEqual(t.melBars, n, `${name}: melody has ${t.melBars} bars, chords ${n}`);
    assert(t.melFits, name + ': a section and its melody differ in length');
    assert(t.loop % t.bar === 0 && t.loop < t.steps && t.events[t.loopI].s >= t.loop && (!t.loopI || t.events[t.loopI - 1].s < t.loop), name + ' loop start');
    for (const [voice, lens] of Object.entries(t.barLens)) {
      assert.strictEqual(lens.length, n);
      lens.forEach((len, b) => assert(Math.abs(len - t.bar) < 1e-9, `${name}/${voice} bar ${b + 1}: ${len} steps, want ${t.bar}`));
    }
    assert(Number.isFinite(t.step) && t.step > 0);
    for (const e of t.events) {
      assert(e.s >= 0 && e.s < t.steps);
      if (!e.k) { for (const f of e.f) assert(Number.isFinite(f) && f > 40 && f < 2100, `${name} step ${e.s}: ${f} Hz`); assert(e.f.length && e.d > 0 && e.v > 0 && e.v < .3); }
    }
   }
  }
  // Tobin's tune stops a step short in his own theme, never gets there in tobin_gone, and lands at last in the final fight and the ending
  const lead = (name, bar) => A._tracks[name].events.filter(e => e.lead && Math.floor(e.s / 8) === bar - 1).map(e => Math.round(69 + 12 * Math.log2(e.f[0] / 440)));
  assert.deepStrictEqual([lead('tobin_theme', 10), lead('tobin_gone', 8), lead('tobin_gone', 20), lead('boss_hollow', 40), lead('ending', 24)].map(String), ['75', '', '', '84', '79']);
}

// safe before unlock, and with no AudioContext at all
for (const audio of [true, false]) {
  const { A } = load(audio);
  A.volume(.3, 2); A.intensity(1); A.intensity(0); A.music('title'); A.sfx('sel'); A.music(null); A.setMute(true); assert.strictEqual(A.muted, true); A.setMute(false); assert.strictEqual(A.muted, false);
  if (!audio) { A.unlock(); A.music('village'); SFX.forEach(A.sfx); A.setMute(true); }
}

// every track plays through its loop seam, then releases every node
for (const name of MUSIC) {
  const env = load(), { A } = env;
  A.unlock();
  const links = env.links, t = A._tracks[name];
  A.music(name);
  env.advance(t.steps * t.step + 2);
  assert(env.log.length > 500, name + ' scheduled too little');
  const e = t.events[t.loopI], due = .08 + (t.steps + e.s - t.loop) * t.step;
  assert(env.started.some(([at]) => Math.abs(at - due) < .002), name + ' leaves a gap where it loops');
  assert(env.sources.size > 1 && env.sources.size < 60, `${name}: ${env.sources.size} live sources`);
  A.music(null);
  env.advance(2);
  assert.strictEqual(env.sources.size, 0, name + ' leaks sources');
  assert.strictEqual(env.links, links, name + ' leaks connections');
}

// half health: the second form comes in on a bar line, whole; tracks without one do not notice
for (const name of MUSIC) {
  const run = n => { const env = load(); env.A.unlock(); env.A.music(name); env.advance(5); env.A.intensity(n); env.advance(8); return env; };
  const env = run(1), { hot, bar, step } = env.A._tracks[name];
  if (!hot) { assert.deepStrictEqual(env.started, run(0).started, name + ' changes with intensity'); continue; }
  const from = [...Array(40).keys()].map(b => .08 + b * bar * step).find(b => b > 5.29), first = hot.events.filter(e => e.f && e.s < bar);
  for (const e of first) assert(env.started.some(([at, f]) => Math.abs(at - from - e.s * hot.step) < .002 && Math.abs(f / e.f[0] - 1) < .001 || at > 13), `${name}: hot step ${e.s} is missing`);
  env.A.intensity(0); env.advance(4); env.A.music(null); env.advance(2);
  assert.strictEqual(env.sources.size, 0, name + ' leaks after a change');
}

// a short interruption does not send a theme back to its beginning
{
  const env = load(), { A } = env;
  A.unlock(); A.music('boss_hollow'); env.advance(40); A.music(null); env.advance(4);
  env.started.length = 0; A.music('boss_hollow');
  const t = A._tracks.boss_hollow, s = Math.floor(41.5 / (t.bar * t.step)) * t.bar, next = t.events.find(e => e.f && e.s >= s + t.bar), e = t.events.find(e => e.f && e.s >= s); // it fades for 1.2 s and is written .3 s ahead
  assert(env.started.some(([, f]) => [e, next].some(x => Math.abs(f - x.f[0]) < .1)), 'the theme did not carry on where it stopped');
}

// volume: before and after unlock, clamped, and nothing to do with mute
{
  const env = load(), { A } = env, near = (a, b) => Math.abs(a - b) < 1e-9, has = v => env.gains.some(g => near(g.gain._v, v));
  A.volume(.5, .25); A.setMute(true); A.unlock();
  assert(has(.4) && has(.2), 'volume set before unlock');
  const music = env.gains.find(g => near(g.gain._v, .4)), sfx = env.gains.find(g => near(g.gain._v, .2) && g.out.size > 1);
  A.volume(1, 0); assert(near(music.gain._v, .8) && near(sfx.gain._v, 0)); assert.strictEqual(A.muted, true);
  A.setMute(false); assert(near(music.gain._v, .8) && near(sfx.gain._v, 0));
  A.volume(7, -1); assert(near(music.gain._v, .8) && near(sfx.gain._v, 0));
  A.volume(undefined, .5); A.volume(NaN); assert(near(music.gain._v, .8) && near(sfx.gain._v, .4));
}

// every sfx schedules, is distinct, and cleans up
{
  const env = load(), { A } = env, seen = new Map();
  A.unlock();
  const links = env.links;
  for (const name of SFX) {
    env.log.length = 0;
    A.sfx(name);
    assert(env.log.length, name + ' is silent');
    const sig = JSON.stringify(env.log.map(e => e.map(v => typeof v === 'number' ? +v.toFixed(3) : v)));
    assert(!seen.has(sig), `${name} equals ${seen.get(sig)}`);
    seen.set(sig, name);
    env.advance(3);
    assert.strictEqual(env.links, links, name + ' leaks');
  }
  A.sfx('nope'); A.music('nope');
}

// requested before unlock, repeat is a no-op, rapid switching, hide/show, stall
{
  const env = load(), { A } = env;
  A.music('village'); A.unlock(); A.unlock();
  assert.strictEqual(env.ticks.length, 1);
  env.advance(1);
  const before = env.log.length;
  assert(before, 'music asked for before unlock must start');
  A.music('village');
  assert.strictEqual(env.log.length, before, 'repeat must do nothing');
  for (let i = 0; i < 20; i++) { A.music(i % 2 ? 'village' : 'battle'); env.advance(.1); }
  env.advance(3);
  assert(env.sources.size < 40, 'rapid switching piles up');
  env.doc.hidden = true; env.doc.fire();
  assert.strictEqual(env.ctx.state, 'suspended');
  A.unlock(); assert.strictEqual(env.ctx.state, 'suspended');
  const frozen = env.log.length;
  for (let i = 0; i < 50; i++) { env.ticks[0](); A.sfx('coin'); }
  assert(env.log.length - frozen < 60, 'sounds pile up while hidden');
  env.doc.hidden = false; env.doc.fire();
  assert.strictEqual(env.ctx.state, 'running');
  env.log.length = 0; env.advance(1); assert(env.log.length, 'music continues after show');
  env.log.length = 0; env.ctx.currentTime += 20; env.ticks[0]();
  assert(env.log.length < 200, 'stall causes a burst');
}
console.log(`audio ok: ${MUSIC.length} tracks, ${SFX.length} sfx`);
