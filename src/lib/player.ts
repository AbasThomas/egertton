/** One audio element for the whole site. Plays Apple's public 30-second previews. */
import { album, party, type Track } from '../data';
import { songSleeve } from './sleeve';
import { $, gsap } from './util';

type Fn = (s: { track: Track | null; playing: boolean; p: number; error: string }) => void;
const audio = new Audio(); audio.preload = 'none'; audio.crossOrigin = 'anonymous';

/** What the music is doing right now, read live from the sound itself. All values 0..1. */
export const pulse = { bass: 0, level: 0, hit: 0, bands: new Float32Array(16) };
let ctx: AudioContext | null = null, an: AnalyserNode | null = null, avg = 0; const bins = new Uint8Array(512);
function hear() {
  if (!ctx) try { ctx = new AudioContext(); an = ctx.createAnalyser(); an.fftSize = 1024; an.smoothingTimeConstant = .72; ctx.createMediaElementSource(audio).connect(an); an.connect(ctx.destination); } catch { ctx = null; an = null; }
  ctx?.resume();
}
gsap.ticker.add(() => {
  if (an && !audio.paused) {
    an.getByteFrequencyData(bins); let b = 0, l = 0; for (let i = 1; i < 5; i++) b += bins[i]; b /= 4 * 255;
    for (let k = 0; k < 16; k++) { const a = Math.floor(2 * Math.pow(1.36, k)), z = Math.max(a + 1, Math.floor(2 * Math.pow(1.36, k + 1))); let s = 0; for (let i = a; i < z && i < 512; i++) s += bins[i]; const v = s / (z - a) / 255; pulse.bands[k] += (v - pulse.bands[k]) * .4; l += v; }
    avg += (b - avg) * .035; if (b > avg * 1.13 && b > .34 && pulse.hit < .45) pulse.hit = 1; pulse.bass += (b - pulse.bass) * .5; pulse.level += (l / 16 - pulse.level) * .3;
  } else { pulse.bass *= .9; pulse.level *= .9; pulse.bands.forEach((v, i) => (pulse.bands[i] = v * .88)); }
  pulse.hit *= .9;
});
const fns: Fn[] = []; let track: Track | null = null, error = '', retried = false, raf = 0;
const tell = () => fns.forEach(f => f({ track, playing: !audio.paused, p: audio.duration ? audio.currentTime / audio.duration : 0, error }));
const loop = () => { tell(); raf = audio.paused ? 0 : requestAnimationFrame(loop); };

async function fail() {
  const t = track; if (!t) return;
  if (!retried) { // preview addresses change from time to time: ask Apple for the current one
    retried = true;
    try {
      const r = await fetch(`https://itunes.apple.com/lookup?id=${t.id}`), j = await r.json(), u = j.results?.[0]?.previewUrl;
      if (u && track === t) { audio.src = u; await audio.play(); return; }
    } catch { /* fall through to the message */ }
  }
  if (track === t) { error = 'The preview did not load here. Open the full song on Apple Music.'; tell(); }
}
audio.addEventListener('error', fail);
audio.addEventListener('play', () => { if (!raf) loop(); });
audio.addEventListener('pause', tell);
audio.addEventListener('ended', () => player.next());

export const player = {
  on(f: Fn) { fns.push(f); f({ track, playing: false, p: 0, error }); },
  toggle(t: Track) { if (track === t && !error) { hear(), audio.paused ? audio.play().catch(() => {}) : audio.pause(); } else player.play(t); },
  play(t: Track) { hear(); track = t; error = ''; retried = false; audio.src = t.preview; tell(); audio.play().catch(e => { if (e.name !== 'AbortError' && e.name !== 'NotSupportedError') { error = 'Your browser blocked the sound. Press play again.'; tell(); } }); },
  pause() { audio.pause(); },
  seek(p: number) { if (audio.duration) audio.currentTime = p * audio.duration; },
  /** The sound as a line, straight from the speaker feed. */
  wave(out: Uint8Array<ArrayBuffer>) { if (!an || audio.paused) return false; an.getByteTimeDomainData(out); return true; },
  /** The next song on the same record. Previews run on by themselves. */
  next() { const t = track ?? album[0], l = party.some(x => x.id === t.id) ? party : album, i = l.findIndex(x => x.id === t.id); player.play(l[(i + 1) % l.length]); },
  get track() { return track; }, get playing() { return !audio.paused; },
};

/* the player in the corner: always there, starts with Obokhian */
const bar = $('#mini-bar'), btn = $<HTMLButtonElement>('#mini-toggle'), name = $('#mini-title'), art = $('#mini-art'), eq = [...$('#mini-eq').children] as HTMLElement[]; let shown = -1;
btn.onclick = () => player.toggle(track ?? album[1]); $('#mini-next').onclick = () => (track ? player.next() : player.play(album[1]));
player.on(s => {
  const t = s.track ?? album[1]; if (t.id !== shown) { shown = t.id; art.replaceChildren(songSleeve(t, 200)); }
  const label = s.error ? 'Preview unavailable here' : s.track ? t.title : 'Play ' + t.title; if (name.textContent !== label) name.textContent = label;
  bar.style.transform = `scaleX(${s.p})`; btn.classList.toggle('on', s.playing); const l = s.playing ? 'Pause' : 'Play ' + t.title; if (btn.ariaLabel !== l) btn.ariaLabel = l;
});
gsap.ticker.add(() => eq.forEach((e, i) => (e.style.transform = `scaleY(${Math.min(1, .12 + pulse.bands[1 + i * 2] * pulse.level * 1.9).toFixed(3)})`)));
