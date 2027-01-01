import { calm, gsap, lerp } from './util';

/** One light for the whole site. It follows the hand; left alone, it wanders. */
export const light = { x: innerWidth * .6, y: innerHeight * .35, px: 0, py: 0, held: false, home: .5 };
let tx = light.x, ty = light.y, last = -9, tilt: [number, number] | null = null;
addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; last = gsap.ticker.time; light.held = true; }, { passive: true });
addEventListener('touchmove', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; last = gsap.ticker.time; }, { passive: true });
addEventListener('deviceorientation', e => { if (e.gamma != null && e.beta != null) tilt = [Math.max(-1, Math.min(1, e.gamma / 28)), Math.max(-1, Math.min(1, (e.beta - 45) / 28))]; });
gsap.ticker.add(t => {
  if (calm) return;
  if (t - last > 2.6) { light.held = false; tx = innerWidth * (light.home + .3 * Math.sin(t * .55)); ty = innerHeight * (.36 + .2 * Math.sin(t * .83 + 1)); }
  light.x = lerp(light.x, tx, .09); light.y = lerp(light.y, ty, .09);
  const gx = tilt ? tilt[0] : light.x / innerWidth * 2 - 1, gy = tilt ? tilt[1] : light.y / innerHeight * 2 - 1;
  light.px = lerp(light.px, gx, .06); light.py = lerp(light.py, gy, .06);
});
