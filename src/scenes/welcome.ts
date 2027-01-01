import { sfx } from '../lib/sfx';
import { lit, shot } from '../lib/film';
import { light } from '../lib/light';
import { toPhoto } from '../lib/film';
import { burst, resident } from '../lib/bats';
import { pulse } from '../lib/player';
import { $, $$, calm, clamp, fit, gsap, hang, lerp, phone, scene, sized, span, view, visible } from '../lib/util';

/** On a phone he sits a little lower, clear of the top bar. */
const settle = { v: 0 };
export const cam = { d: .36, up: 0, amb: 0, eye: 0, fx: .5, fy: .2, fp: 0 };
const WHITE: [number, number, number] = [.86, .93, 1], WARM: [number, number, number] = [1, .84, .62];
 let slammed = false; let redraw = () => {};
/** E. Palms up: Obokhian, welcome. Then Tota, sit down. */
export function welcome() {
  const photos = hang('palms', v => phone() ? { w: Math.max(v.w * 1.22, v.h * .5), u: .5, v: .1, x: .5, y: .13 } : { w: Math.min(v.w * .92, v.h * 1.3), u: .5, v: .1, x: .5, y: .1 });
  const halves = $$('.hello>span'), eyes = $('.eyes'), stage = $('#welcome .stage'), tota = $('.tota'), gloss = $$('.gloss p');
  halves.forEach(h => h.append(...[...h.dataset.half!].map(c => Object.assign(document.createElement('i'), { textContent: c }))));
  const s = shot({ amb: .85, c: [1, .84, .62], z: .26 });
  lit('palms', s, r => { if (cam.fp > .02) { s.lx = cam.fx; s.ly = cam.fy; s.c = WHITE; } else { [s.lx, s.ly] = toPhoto(r, light.x, light.y); s.c = WARM; } s.amb = .85 * cam.amb; eyes.style.opacity = Math.min(1.4, cam.eye + pulse.bass * .8) + ''; eyes.style.transform = `scale(${1 + pulse.hit * .25 + (cam.eye - .2) * .12})`; s.ox = light.px * .026; s.oy = light.py * .014; s.dolly = cam.d + span(p, .2, .6) * .05 + pulse.hit * .02; s.power = Math.max(cam.fp, cam.up * (1.5 + pulse.bass)); });
  visible(photos[0], v => resident(v));
  let p = 0; redraw = () => photos.forEach(f => (f.style.transform = `translate3d(0,${(span(p, .55, .78) * 9 + (phone() ? settle.v * 10 : 0)).toFixed(3)}svh,0)`));
  sized(() => {
    const v = view(), photo = photos[0], pw = photo.offsetWidth, ph = photo.offsetHeight, top = photo.offsetTop;
    if (phone()) halves.forEach((h, i) => { fit(h, v.w - 24, v.h * .2); Object.assign(h.style, { left: '12px', right: 'auto', top: (i ? Math.min(top + ph * .73 + v.h * .1, v.h - 84 - 74 - h.offsetHeight) : 82) + 'px' }); });
    else { const room = v.w / 2 - pw * .135 - 30; halves.forEach((h, i) => { fit(h, room, v.h * .5); Object.assign(h.style, { top: top + ph * .235 - h.offsetHeight * .5 + 'px', left: i ? 'auto' : '22px', right: i ? '22px' : 'auto' }); }); }
    fit(tota, v.w * .94, v.h * .42);
  });
  scene('welcome', q => {
    p = q; const a = span(p, .22, .56), b = clamp((p - .46) / .3);
    halves.forEach((h, i) => (h.style.transform = `translate3d(${(i ? 1 : -1) * a * (phone() ? 108 : 62)}vw,0,0)`));
    const drop = calm ? +(b > 0) : gsap.parseEase('bounce.out')(b);
    tota.style.visibility = b > 0 ? 'visible' : 'hidden'; tota.style.transform = `translate(-50%,${lerp(-130, 0, drop)}svh) rotate(${(1 - drop) * -7}deg)`;
    redraw(); if (b > .36 && !slammed) { slammed = true; sfx.play('slam'); burst(60, innerWidth / 2, innerHeight * .72, 1.2); const q = { v: 30 }; gsap.to(q, { v: 0, duration: .55, ease: 'power2.out', onUpdate: () => (stage.style.translate = `0 ${(Math.sin(q.v * 2.1) * q.v * .6).toFixed(1)}px`), onComplete: () => (stage.style.translate = '') }); gsap.fromTo(cam, { fp: 4.5, fx: .5, fy: .5 }, { fp: 0, duration: .5 }); } if (b <= 0) slammed = false;
    gloss[0].style.opacity = 1 - span(p, .3, .4) + ''; gloss[1].style.opacity = span(p, .74, .86) + '';
  });
}
export const settled = () => { settle.v = 1; Object.assign(cam, { d: 0, up: 1, amb: 1, eye: .22, fp: 0 }); gsap.set('.hello', { autoAlpha: 1 }); redraw(); };
