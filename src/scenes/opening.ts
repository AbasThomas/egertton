import { sfx } from '../lib/sfx';
import { burst, swarm } from '../lib/bats';
import { $, $$, calm, gsap, phone } from '../lib/util';
import { cam, settled } from './welcome';

/** Spots spread over the letters of the word, so bats can land on them. */
function perches(n: number) {
  const ls = $$('.hello i'), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true })!; c.width = c.height = 120;
  const out: { x: number; y: number; s: number }[] = [];
  const shapes = ls.map(l => {
    const r = l.getBoundingClientRect(), fs = parseFloat(getComputedStyle(l).fontSize), ch = l.textContent!;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 120, 120); x.font = "800 100px 'Anybody Variable'"; const m = x.measureText(ch), cap = x.measureText('H').actualBoundingBoxAscent, gw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, gh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    x.setTransform(120 / gw, 0, 0, 120 / gh, 0, 0); x.fillText(ch, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent); const d = x.getImageData(0, 0, 120, 120).data;
    const h = cap / 100 * fs, top = r.top + (r.height - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent) / 100 * fs) / 2 + m.fontBoundingBoxAscent / 100 * fs - h, pad = r.width * .05, w = r.width - pad * 2;
    let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 128) ink++;
    return { d, h, w, top, left: r.left + pad, area: ink / 14400 * w * h };
  });
  const step = Math.sqrt(shapes.reduce((a, l) => a + l.area, 0) / n), j = () => (Math.random() - .5) * step * .5;
  for (const { d, h, w, top, left } of shapes)
    for (let y = step / 2, k = 0; y < h; y += step, k++) for (let u = (k % 2 ? .75 : .25) * step; u < w; u += step) if (d[((y / h * 120 | 0) * 120 + (u / w * 120 | 0)) * 4 + 3] > 128) out.push({ x: left + u + j(), y: top + y + j(), s: step * .74 });
  return out;
}

/**
 * The entrance. It plays by itself.
 * Dark room. Bats storm in and land as the word, two red eyes open behind it, and lightning finds him.
 */
export function film(unlock: () => void, done: () => void, replay = false) {
  const body = document.body, strike = $('#strike'), stage = $('#welcome .stage'), word = $('.hello');
  body.classList.remove('ui'); settled();
  if (calm) { body.classList.add('ui'); unlock(); done(); return; }
  Object.assign(cam, { amb: 0, up: 0, d: .2, eye: 0, fp: 0 }); gsap.set(word, { autoAlpha: 0 });
  const S = swarm(perches(phone() ? 360 : 620));
  const shake = (n: number, d: number) => { const q = { v: n }; gsap.to(q, { v: 0, duration: d, ease: 'power2.out', onUpdate: () => (stage.style.translate = `${(Math.random() - .5) * q.v}px ${(Math.random() - .5) * q.v}px`), onComplete: () => (stage.style.translate = '') }); };
  const bolt = (x: number, y: number, p: number, white: number) => { Object.assign(cam, { fx: x, fy: y }); gsap.fromTo(cam, { fp: p }, { fp: 0, duration: .42, ease: 'power2.in', overwrite: 'auto' }); gsap.fromTo(strike, { opacity: white }, { opacity: 0, duration: .3, ease: 'power2.out' }); shake(10 + white * 30, .5); };
  const tl = gsap.timeline({ onComplete() { off(); S.stop(); done(); } });
  // about a second the first time; a repeat visit in the same tab goes straight to the lightning
  let seen = false; try { seen = sessionStorage.getItem('egertton-seen') === '1'; sessionStorage.setItem('egertton-seen', '1'); } catch { /* private mode */ }
  const R = seen && !replay ? .12 : 1.12;
  if (R > 1) sfx.play('swarm');
  if (R > 1) tl.to(S, { alpha: 1, duration: .12 }, 0).to(S, { form: 1, duration: .92, ease: 'sine.out' }, 0).to(S, { tint: 1, duration: .25 }, .68)
    .to(cam, { keyframes: [{ eye: 1, duration: .05 }, { eye: .2, duration: .07 }, { eye: 1.4, duration: .4 }] }, .42);
  tl.call(() => {
      sfx.play('thunder'); bolt(.42, .12, 5, .7); S.stop(); gsap.set(word, { autoAlpha: 1 });
      gsap.from($$('.hello i'), { scaleY: 1.5, scaleX: .8, duration: .8, ease: 'elastic.out(1,.55)', stagger: { each: .015, from: 'center' }, clearProps: 'transform' });
      burst(phone() ? 130 : 200, innerWidth / 2, innerHeight * .4, 1.7); body.classList.add('ui'); unlock();
    }, [], R)
    .to(cam, { amb: 1, up: 1, duration: .6, ease: 'power2.out' }, R + .01).to(cam, { d: 0, duration: 2, ease: 'expo.out' }, R).to(cam, { eye: .22, duration: .9 }, R + .1);
  // scrolling, tapping or any key hurries it along
  const hurry = () => { if (tl.time() < R) tl.timeScale(6); }, on = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const;
  const off = () => on.forEach(k => removeEventListener(k, hurry)); on.forEach(k => addEventListener(k, hurry, { passive: true }));
  if (import.meta.env.DEV) (window as unknown as { film: gsap.core.Timeline }).film = tl.timeScale((window as unknown as { slow?: number }).slow ?? 1);
}
