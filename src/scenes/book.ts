import { sfx } from '../lib/sfx';
import { $, clamp, calm, gsap, hang, phone, span, touch } from '../lib/util';
import { close } from './jacket';

/** N. He tips the brim. Then the jacket does itself up. */
export function book(again: () => void) {
  const bulb = $('#bulb'), man = $('#brim'); let fired = false;
  // the photo was taken with a hard flash, so the room gets one
  const flash = () => { sfx.play('flash'); if (calm) return; gsap.timeline().set(bulb, { opacity: 1 }).fromTo(man, { filter: 'brightness(3.4) contrast(1.3) drop-shadow(60px 24px 1px rgb(30 20 16/.9))' }, { filter: 'brightness(1.12) contrast(1) drop-shadow(26px 14px 1px rgb(52 42 36/.5))', duration: 1.1, ease: 'expo.out' }, .03).to(bulb, { opacity: 0, duration: .7, ease: 'expo.out' }, .03); };
  $('#book .stage').addEventListener('click', e => { if (!(e.target as Element).closest('a')) flash(); });
  new IntersectionObserver(x => { const on = x[0].intersectionRatio > .72; if (on && !fired) { fired = true; flash(); } if (!x[0].isIntersecting) fired = false; }, { threshold: [0, .74] }).observe($('#book .stage'));
  const [photo] = hang('brim', v => phone() ? { w: v.h * (v.h < 680 ? .235 : .36), u: .55, v: .97, x: .5, y: 1 } : { w: Math.min(v.h * .72, v.w * .62), u: .56, v: .97, x: .5, y: 1 }, .75);
  let a = 0, want = 0, rise = 0; const pose = () => (photo.style.transform = `translateY(${-rise * 34}svh) scale(${1 + rise * .3}) rotate(${a.toFixed(3)}deg)`); if (!touch) addEventListener('pointermove', e => (want = (e.clientY / innerHeight - .4) * 5), { passive: true });
  if (!calm) gsap.ticker.add(() => { if (Math.abs(want - a) < .01) return; a += (want - a) * .07; pose(); });
  const words = [...document.querySelectorAll<HTMLElement>('.book,.follow')], s = document.getElementById('book')!, tick = () => { const end = document.documentElement.scrollHeight - innerHeight, len = innerHeight * 1.25; const q = s.getBoundingClientRect().top < innerHeight ? clamp((scrollY - (end - len)) / (len - 4)) : 0; if (phone()) { rise = span(q, 0, .7); pose(); words.forEach(w => (w.style.opacity = 1 - span(q, .4, .75) + '')); } close(q, again); };
  addEventListener('scroll', tick, { passive: true });
}
