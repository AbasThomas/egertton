import { sfx } from '../lib/sfx';
import { Chenille } from '../lib/chenille';
import { $, $$, calm, clamp, gsap, phone, sized } from '../lib/util';

/** The jacket does itself up over the last scene. It is the ending, and only the ending. */
const root = $('#jacket'), halves = $$('.half', root), undo = $<HTMLButtonElement>('#undo'), box = $('.snaps', root);
const N = 6, snaps = Array.from({ length: N }, () => box.appendChild(document.createElement('i')));
const look = { yarn: ['#f3ecdc'], felt: '#0b0b0d', edge: '#e3a11a', pile: 4.3 };
const patches: Chenille[] = [];
let closing = 0, busy = false;

export function dress() {
  for (const cv of $$<HTMLCanvasElement>('.chest', root)) { const p = new Chenille(cv, [cv.dataset.word!], look); p.listen(cv.parentElement!); patches.push(p); }
  sized(() => {
    const w = root.clientWidth / 2, h = root.clientHeight, cs = getComputedStyle(root), nx = parseFloat(cs.getPropertyValue('--nx')) / 100 * w, ny = parseFloat(cs.getPropertyValue('--ny')) / 100 * h;
    root.style.setProperty('--ca', Math.atan2(ny, nx) + 'rad'); root.style.setProperty('--cl', Math.hypot(nx, ny) + 80 + 'px');
    const a = ny + h * .07, b = h - Math.max(64, h * .12) - 22; snaps.forEach((s, i) => (s.style.top = a + (b - a) * i / (N - 1) + 'px'));
    patches.forEach((p, i) => { const s = i ? 'TTON' : 'EGER'; p.setRows(phone() ? [s.slice(0, 2), s.slice(2)] : [s]); p.build(); });
  });
}
const pop = (i: number, open: boolean) => gsap.to(snaps[i], { x: open ? 15 : 0, rotate: open ? 24 : 0, scale: open ? .86 : 1, duration: calm ? 0 : .32, ease: 'back.out(3)' });

/** Torn open again when someone replays the site from the end. */
export function tear() {
  busy = true; gsap.set(undo, { autoAlpha: 0 }); gsap.to(box, { autoAlpha: 0, duration: .15 });
  gsap.timeline({ onComplete() { busy = false; closing = 0; root.style.visibility = 'hidden'; snaps.forEach((s, i) => { s.dataset.s = '0'; pop(i, true); }); gsap.set(halves, { rotateZ: 0, y: 0 }); } })
    .to(halves[0], { xPercent: -124, rotateY: 50, rotateZ: -7, y: 50, duration: 1, ease: 'expo.inOut' }, 0).to(halves[1], { xPercent: 124, rotateY: -50, rotateZ: 7, y: 50, duration: 1, ease: 'expo.inOut' }, 0);
}
/** Scroll closes it again at the end (q: 0 open, 1 shut). */
export function close(q: number, again: () => void) {
  if (busy) return; if (q === closing) return; closing = q;
  root.style.visibility = q > 0 ? 'visible' : 'hidden';
  const e = clamp(q / .72), x = 112 * (1 - e * e * (3 - 2 * e));
  gsap.set(halves[0], { xPercent: -x, rotateY: x * .3 }); gsap.set(halves[1], { xPercent: x, rotateY: -x * .3 });
  gsap.set(box, { autoAlpha: e >= 1 ? 1 : 0 });
  snaps.forEach((s, i) => { const shut = q > .74 + i * .04; if ((s.dataset.s === '1') !== shut) { s.dataset.s = shut ? '1' : '0'; pop(i, !shut); sfx.play('snap', shut ? 1 : .5); } });
  const end = q > .985; undo.disabled = !end; gsap.set(undo, { autoAlpha: +end, y: end ? 0 : 160 }); undo.onclick = end ? again : null;
}
