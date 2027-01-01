/**
 * Every sound effect on the site, made on the spot from noise and sine waves. No audio files.
 * Browsers stay silent until the visitor taps, clicks or presses a key, so effects before that are simply skipped.
 */
type Shape = { f: number; to?: number; q?: number; type?: BiquadFilterType; g: number; d: number; a?: number; at?: number; pan?: number; wet?: number; flap?: number };
type Kit = { ctx: BaseAudioContext; noise(s: Shape): void; tone(s: Shape & { wave?: OscillatorType }): void };
const R = Math.random, r = (a: number, b: number) => a + R() * (b - a);

export function kit(ctx: BaseAudioContext, out: AudioNode): Kit {
  const n = ctx.sampleRate * 2, buf = ctx.createBuffer(1, n, ctx.sampleRate), b = buf.getChannelData(0); for (let i = 0; i < n; i++) b[i] = R() * 2 - 1;
  // a stone room, for the big moments
  const len = ctx.sampleRate * 1.7 | 0, ir = ctx.createBuffer(2, len, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (R() * 2 - 1) * (1 - i / len) ** 3.2; }
  const room = ctx.createConvolver(); room.buffer = ir; const ret = ctx.createGain(); ret.gain.value = .5; room.connect(ret).connect(out);
  const voice = (src: AudioScheduledSourceNode, s: Shape, t: number) => {
    const g = ctx.createGain(), p = ctx.createStereoPanner(), a = s.a ?? .004; p.pan.value = s.pan ?? 0;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(s.g, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + s.d);
    let end: AudioNode = g;
    if (s.flap) { const m = ctx.createGain(), o = ctx.createOscillator(), k = ctx.createGain(); m.gain.value = .5; k.gain.value = .5; o.frequency.value = s.flap; o.connect(k).connect(m.gain); o.start(t); o.stop(t + a + s.d + .05); g.connect(m); end = m; }
    end.connect(p).connect(out); if (s.wet) { const w = ctx.createGain(); w.gain.value = s.wet; p.connect(w).connect(room); }
    src.stop(t + a + s.d + .05); return g;
  };
  return {
    ctx,
    noise(s) { const t = ctx.currentTime + (s.at ?? 0), x = ctx.createBufferSource(), f = ctx.createBiquadFilter(); x.buffer = buf; x.loop = true; f.type = s.type ?? 'bandpass'; f.Q.value = s.q ?? 1; f.frequency.setValueAtTime(s.f, t); if (s.to) f.frequency.exponentialRampToValueAtTime(s.to, t + (s.a ?? 0) + s.d); x.start(t, R() * 1.5); x.connect(f).connect(voice(x, s, t)); },
    tone(s) { const t = ctx.currentTime + (s.at ?? 0), o = ctx.createOscillator(); o.type = s.wave ?? 'sine'; o.frequency.setValueAtTime(s.f, t); if (s.to) o.frequency.exponentialRampToValueAtTime(s.to, t + (s.a ?? 0) + s.d); o.start(t); o.connect(voice(o, s, t)); },
  };
}

/** One entry per sound. v is how big the moment is, 0..1. */
export const FX = {
  thunder(k: Kit, v: number) { k.noise({ type: 'highpass', f: 1800, g: .5 * v, d: .07, wet: .8 }); k.noise({ type: 'lowpass', f: 2600, to: 110, g: .8 * v, d: .5, wet: .7 }); k.noise({ type: 'lowpass', f: 190, to: 55, g: 1.1 * v, a: .05, d: 2.1, wet: .3 }); k.tone({ f: 74, to: 27, g: .75 * v, d: 1.1 }); },
  slam(k: Kit, v: number) { k.tone({ f: 120, to: 32, g: .9 * v, d: .55, wet: .3 }); k.noise({ type: 'lowpass', f: 1400, to: 120, g: .5 * v, d: .22, wet: .7 }); },
  bats(k: Kit, v: number) { const n = 3 + v * 9 | 0; for (let i = 0; i < n; i++) { const at = R() * (.15 + v * .7); k.noise({ f: r(700, 2300), to: r(500, 1300), q: 1.4, g: .17, a: .03, d: r(.25, .8), flap: r(11, 21), pan: r(-.9, .9), at, wet: .25 }); if (R() < .5) { const f = r(4200, 7200); k.tone({ f, to: f * r(.6, .8), g: .02, d: .05, at: at + r(0, .3), pan: r(-.9, .9), wet: .6 }); } } },
  swarm(k: Kit) { for (let i = 0; i < 9; i++) k.noise({ f: r(400, 900), to: r(1400, 2600), q: 1.2, g: .13, a: .6, d: .45, flap: r(12, 22), pan: r(-1, 1), at: R() * .2, wet: .3 }); },
  sleeve(k: Kit) { k.noise({ f: 260, to: 1500, q: .7, g: .42, a: .5, d: .22, pan: -.25 }); k.noise({ f: 1300, to: 210, q: .7, g: .36, a: .06, d: .6, at: .68, pan: .25 }); },
  snap(k: Kit, v: number) { k.noise({ type: 'highpass', f: 2400, g: .4 * v, d: .018, wet: .25 }); k.tone({ f: 1750, to: 900, g: .2 * v, d: .03, wave: 'triangle' }); k.tone({ f: 240, to: 130, g: .3 * v, d: .05 }); },
  tear(k: Kit) { for (let i = 0; i < 6; i++) FX.snap({ ...k, noise: s => k.noise({ ...s, at: i * .035 }), tone: s => k.tone({ ...s, at: i * .035 }) }, .9); k.noise({ f: 500, to: 2600, q: .8, g: .5, a: .1, d: .5, at: .2, wet: .3 }); },
  match(k: Kit) { k.noise({ type: 'highpass', f: 2600, to: 5200, g: .16, a: .02, d: .16 }); k.noise({ f: 900, to: 420, q: .6, g: .4, a: .07, d: .6, at: .13, wet: .2 }); },
  blow(k: Kit) { k.noise({ f: 1500, to: 480, q: .6, g: .5, a: .13, d: .55, wet: .2 }); k.noise({ type: 'highpass', f: 4200, g: .03, a: .1, d: .9, at: .4 }); },
  crackle(k: Kit) { k.noise({ f: r(1400, 4800), q: 3, g: r(.02, .1), d: r(.006, .02), pan: r(-.5, .5) }); },
  flip(k: Kit) { k.noise({ f: 2100, to: 3700, q: .8, g: .16, a: .025, d: .09 }); k.noise({ type: 'lowpass', f: 480, g: .22, d: .05, at: .1 }); },
  tick(k: Kit, v: number) { k.noise({ f: 1700 + v * 900, q: 2.2, g: .2, d: .022 }); k.tone({ f: 300 + v * 160, to: 210, g: .07, d: .04, wave: 'triangle' }); },
  needle(k: Kit) { k.tone({ f: 95, to: 52, g: .4, d: .12 }); k.noise({ type: 'lowpass', f: 900, g: .25, d: .04 }); for (let i = 0; i < 7; i++) k.noise({ f: r(1800, 5200), q: 3, g: r(.04, .12), d: .01, at: .05 + R() * .5 }); },
  panels(k: Kit, v: number) { for (let i = 0; i < 8; i++) k.noise({ f: v ? 320 + i * 45 : 1100 - i * 60, to: v ? 1200 : 300, q: 1, g: .15, a: .05, d: .22, at: i * (v ? .045 : .03), pan: -.8 + i * .23 }); k.tone({ f: v ? 62 : 88, to: v ? 88 : 44, g: .28, a: .03, d: .4 }); },
  note(k: Kit, v: number) { const f = [147, 165, 196, 220, 262, 294, 330, 392][Math.round(v * 7)]; k.tone({ f, g: .15, d: .5, wave: 'triangle', wet: .4, pan: v * 1.4 - .7 }); k.noise({ f: 2600, q: 1.5, g: .05, d: .02 }); },
  point(k: Kit) { k.noise({ type: 'highpass', f: 1500, g: .3, d: .022, wet: .4 }); k.tone({ f: 620, to: 140, g: .2, d: .09, wave: 'triangle' }); },
  rattle(k: Kit) { for (let i = 0; i < 5; i++) { k.tone({ f: r(1900, 2700), g: .1, d: .035, at: i * .075 + R() * .02, wave: 'triangle', pan: i % 2 ? .3 : -.3 }); k.noise({ f: 3200, q: 2, g: .1, d: .015, at: i * .075 }); } },
  flash(k: Kit) { k.noise({ type: 'highpass', f: 900, g: .5, d: .045, wet: .5 }); k.tone({ f: 170, to: 60, g: .35, d: .09 }); k.tone({ f: 2400, to: 9200, g: .012, a: .25, d: 1.2, at: .15 }); },
  lens(k: Kit, v: number) { k.noise({ f: 2800, q: 2, g: .22, d: .02 }); k.noise({ f: 3600, q: 2, g: .2, d: .018, at: .09 }); k.tone({ f: v ? 110 : 55, to: v ? 41 : 110, g: .4, a: .25, d: .8, at: .2, wet: .4 }); },
  roar(k: Kit, v: number) { for (const [f, g] of [[430, .5], [820, .5], [1500, .3], [2600, .13]]) k.noise({ f, to: f * 1.25, q: .8, g: g * (.35 + v * .65), a: .12 + v * .3, d: .9 + v * 1.3, pan: r(-.5, .5), flap: r(5, 9), wet: .5 }); for (let i = 0; i < 2 + v * 5; i++) { const f = r(950, 2100); k.tone({ f, to: f * r(1.15, 1.5), g: .018, a: .08, d: r(.15, .4), at: r(.05, .8), pan: r(-1, 1), wet: .9 }); } },
  phones(k: Kit, v: number) { for (let i = 0; i < 16; i++) k.noise({ f: r(3200, 6400), q: 5, g: r(.04, .12), d: .012, at: i * .05 + R() * .04, pan: v ? -.9 + i * .12 : r(-.9, .9), wet: .4 }); },
} satisfies Record<string, (k: Kit, v: number) => void>;
export type Name = keyof typeof FX;
/** Levels, set by measuring each effect so the small ones sit under the big ones instead of vanishing. */
const TRIM: Partial<Record<Name, number>> = { thunder: .85, bats: 3.6, swarm: 3.2, sleeve: 1.9, match: 2.4, blow: 1.3, crackle: 4, flip: 2.8, note: 5, panels: 2.4, tick: 1.8, rattle: 2.6, needle: 1.2, point: 1.3, lens: 1.1, roar: 3.2, phones: 6 };
export function strike(k: Kit, name: Name, v = 1) { const t = TRIM[name] ?? 1; (FX[name] as (k: Kit, v: number) => void)({ ctx: k.ctx, noise: s => k.noise({ ...s, g: s.g * t }), tone: s => k.tone({ ...s, g: s.g * t }) }, v); }

/* ---------- the live mixer ---------- */
const KEY = 'egertton-sound', GAP: Partial<Record<Name, number>> = { bats: 260, tick: 55, point: 110, thunder: 500, flip: 90, crackle: 20, roar: 320 };
let ctx: AudioContext | null = null, k: Kit | null = null, master: GainNode, fx: GainNode, wind: GainNode, dust: GainNode, crowd: GainNode, straw: GainNode, can: GainNode;
let want = true, music = false, place = ''; const last: Partial<Record<Name, number>> = {}, ears: ((on: boolean) => void)[] = [];
try { want = localStorage.getItem(KEY) !== 'off'; } catch { /* private mode: sound starts on */ }
export const audible = () => want && ctx?.state === 'running';
const tell = () => ears.forEach(f => f(audible()));
const ease = (g: GainNode, v: number, s = .3) => ctx && g.gain.setTargetAtTime(v, ctx.currentTime, s);

function build() {
  if (ctx) return; try { ctx = new AudioContext({ latencyHint: 'interactive' }); } catch { return; }
  master = ctx.createGain(); master.gain.value = want ? .8 : 0; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 12; lim.attack.value = .002; lim.release.value = .16; master.connect(lim).connect(ctx.destination);
  fx = ctx.createGain(); fx.connect(master); k = kit(ctx, fx);
  // things that run on: wind, the hush of the room, straw, the spray can
  const n = ctx.sampleRate * 4, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1;
  const bed = (type: BiquadFilterType, f: number, q: number, lfo?: [rate: number, depth: number]) => { const s = ctx!.createBufferSource(), b = ctx!.createBiquadFilter(), g = ctx!.createGain(); s.buffer = buf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(fx); s.start(0, R() * 3); if (lfo) { const o = ctx!.createOscillator(), m = ctx!.createGain(); o.frequency.value = lfo[0]; m.gain.value = lfo[1]; o.connect(m).connect(b.frequency); o.start(); } return g; };
  wind = bed('bandpass', 360, 1.6, [.13, 190]); dust = bed('lowpass', 130, .5); straw = bed('bandpass', 2900, .6, [7, 700]); can = bed('bandpass', 5200, .7); crowd = bed('bandpass', 640, .7, [.21, 190]); mix(); ctx.onstatechange = tell;
}
/** Set the room for the scene and step back when a song is on. */
function mix() { if (!ctx) return; const q = music ? 0 : 1; ease(wind, q * (place === 'welcome' ? .1 : place === 'masquerade' ? .06 : 0), .8); ease(dust, q * (['welcome', 'sound', 'ten', 'wall'].includes(place) ? .16 : .05), .8); ease(crowd, place === 'shows' ? (music ? .1 : .17) : 0, .7); ease(fx, music ? .5 : 1, .4); }

export const sfx = {
  play(name: Name, v = 1) { if (!audible() || !k || document.hidden) return; const t = performance.now(); if (t - (last[name] ?? -1e9) < (GAP[name] ?? 70)) return; last[name] = t; strike(k, name, v); },
  place(id: string) { if (id !== place) { place = id; mix(); } },
  duck(on: boolean) { if (on !== music) { music = on; mix(); } },
  straw(v: number) { if (audible()) ease(straw, Math.min(.2, v), .07); },
  spray(on: boolean) { if (ctx) ease(can, on && audible() ? .26 : 0, on ? .012 : .03); },
  on(f: (on: boolean) => void) { ears.push(f); f(audible()); },
  async wake() { build(); if (ctx && !document.hidden) await ctx.resume().catch(() => {}); tell(); },
  async set(on: boolean) { want = on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* not remembered */ } if (on) await sfx.wake(); if (ctx) ease(master, on ? .8 : 0, .05); tell(); },
};
/** Hear the site from the first touch. Some browsers allow it straight away, so ask once up front. */
export function listen(button: HTMLElement, here: () => string) {
  const first = (e: Event) => { if (!want || (e.target as Element)?.closest?.('#sound-toggle')) return; sfx.wake().then(() => { if (audible()) ['pointerdown', 'pointerup', 'keydown'].forEach(n => removeEventListener(n, first, true)); if (audible() && here() === 'welcome') { sfx.play('thunder', .4); sfx.play('bats', .5); } }); };
  ['pointerdown', 'pointerup', 'keydown'].forEach(n => addEventListener(n, first, true));
  button.onclick = () => { const on = !audible(); sfx.set(on).then(() => on && sfx.play('snap')); };
  sfx.on(on => { button.ariaPressed = on + ''; button.ariaLabel = on ? 'Turn sound effects off' : 'Turn sound effects on'; });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) { if (!music) ctx.suspend(); } else if (want) ctx.resume(); });
  setInterval(() => sfx.place(here()), 350);
  if (want && (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive) sfx.wake();
}
