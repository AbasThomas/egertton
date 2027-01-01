import { album, shows as list, type Show } from '../data';
import { sfx } from '../lib/sfx';
import { Crowd, blend, type Look, type Mood } from '../lib/crowd';
import { light } from '../lib/light';
import { player, pulse } from '../lib/player';
import { $, calm, clamp, el, gsap, low, phone, scene, sized, tall, touch, view, visible } from '../lib/util';

const MOOD: Record<Show['mood'], Mood> = {
  white: { top: [.02, .03, .05], low: [.20, .23, .29], beam: [.78, .88, 1], white: 1, park: 0 },
  park: { top: [.02, .035, .14], low: [.10, .09, .17], beam: [1, .62, .16], white: 0, park: 1 },
  red: { top: [.012, .004, .008], low: [.15, .012, .022], beam: [1, .10, .07], white: 0, park: 0 },
};
/** What an open-air night looks like at 6 pm, before it turns into MOOD.park. */
const DUSK: Mood = { top: [.10, .14, .46], low: [.80, .27, .10], beam: [1, .55, .2], white: 0, park: 1 };

/** His shows, seen from where he stands. The phones in the crowd spell the city; the details are taped to the stage floor. */
export function shows(glide: (id: string, p: number) => void) {
  const cv = $<HTMLCanvasElement>('#crowd'), stage = cv.parentElement!, cues = $('#cues'), bar = $('#nights'), drop = $<HTMLButtonElement>('#drop'), song = album.find(t => t.title === 'REBEL') ?? album[0], N = list.length;
  const sheets = list.map(s => { const h = el('h3', { textContent: s.name }); h.dataset.city = s.city; const a = el('article', { className: 'cue' }, h, el('p', {}, el('b', {}, el('time', { dateTime: s.iso, textContent: s.when })), s.place), el('p', { textContent: s.note }), el('a', { href: s.url, target: '_blank', rel: 'noopener', textContent: 'Event page', ariaLabel: 'Event page for ' + s.name })); cues.append(a); return a; });
  const tabs = list.map((s, i) => { const b = el('button', { type: 'button', textContent: s.day, ariaLabel: `${s.day}, ${s.name}` }); b.onclick = () => glide('shows', (i + .5) / N); bar.append(b); return b; });
  if (touch) $('#foh-tip').textContent = 'Tap the crowd and they jump.';
  const crowd = new Crowd(cv, list.map(s => s.city)); if (!crowd.ok) { cv.remove(); document.documentElement.classList.add('nogl'); }
  const seat = () => { const v = view(); crowd.seat(v.w, v.h, phone() ? .36 : low() ? .30 : tall() ? .32 : v.w < 1181 ? .39 : .27, phone() ? .5 : v.w < 1181 && !tall() && !low() ? .42 : .62); }; sized(seat); document.fonts.ready.then(seat);

  const look: Look = { ...MOOD[list[0].mood], t: 0, bass: 0, hit: 0, heat: 0, dusk: 1, spot: [0, .1], lit: list.map(() => 0), waves: [0, 1, 2, 3].map(() => [0, 0, 9, 0]), still: calm };
  let on = false, near = false, cur = -1, p = 0, next = 0, rush = 0;
  const jump = (x: number, y: number, v: number) => { look.waves[next] = [x, y, 0, v]; next = (next + 1) % 4; rush = Math.min(1, rush + .3 * v); };
  const show = (i: number) => {
    if (i === cur) return; const old = cur; cur = i;
    tabs.forEach((b, j) => (j === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
    sheets.forEach((s, j) => { gsap.killTweensOf(s); if (j !== i && j !== old) s.classList.remove('on'); }); const a = sheets[i], b = sheets[old]; a.classList.add('on');
    const tilt = i % 2 ? 1.4 : -1.6;
    if (!b || calm) { b?.classList.remove('on'); gsap.set(a, { x: 0, y: 0, rotate: calm ? 0 : tilt, scale: 1, opacity: 1, zIndex: 1 }); return; }
    // the top sheet is pulled up off its tape; the next one is already underneath
    gsap.set(a, { x: 0, y: 0, rotate: tilt, scale: 1, opacity: 1, zIndex: 1 }); gsap.set(b, { zIndex: 2, transformOrigin: i > old ? '0 100%' : '100% 100%' });
    gsap.to(b, { rotate: i > old ? -38 : 34, x: i > old ? '-70vw' : '20vw', y: '-46vh', scale: 1.25, duration: .62, ease: 'power2.in', onComplete() { b.classList.remove('on'); gsap.set(b, { transformOrigin: '50% 50%' }); } });
    if (near) { sfx.play('flip'); sfx.play('phones', +(i > old)); sfx.play('roar', .55); jump(0, .1, .8); }
  };
  show(0); scene('shows', q => { p = q; show(Math.min(N - 1, Math.floor(q * N))); }); visible(cv, v => { on = v; });
  new IntersectionObserver(x => { const v = x[x.length - 1].isIntersecting; if (v && !near) { near = true; sfx.play('roar', .8); jump(0, 0, 1); } near = v; }, { threshold: .6 }).observe(stage);

  const at = (x: number, y: number): [number, number] => { const r = cv.getBoundingClientRect(); return [((x - r.left) / r.width * 2 - 1) * crowd.ar, 1 - (y - r.top) / r.height * 2]; };
  stage.addEventListener('click', e => { if ((e.target as Element).closest('a,button,.cue')) return; const [x, y] = at(e.clientX, e.clientY); jump(x, y, 1); sfx.play('roar', .6 + rush * .4); });
  drop.onclick = () => { player.toggle(song); }; const word = $('span', drop); let was = false;
  player.on(s => { const m = s.track === song && s.playing; drop.classList.toggle('on', m); const t = m ? 'Stop the song' : 'Play them Rebel'; if (word.textContent !== t) word.textContent = t; if (m && !was && near) { jump(0, 0, 1); sfx.play('roar', 1); } was = m; });

  let q = 1, slow = 0, drawn = '';
  gsap.ticker.add((_t, ms) => {
    if (!on) return; const k = Math.min(ms, 50) / 1000, f = p * N - cur, mood = list[cur].mood, want = mood === 'park' ? blend(DUSK, MOOD.park, clamp((f - .12) / .6)) : MOOD[mood];
    Object.assign(look, calm ? want : blend(look, want, 1 - Math.exp(-k * 4.5))); look.dusk = mood === 'park' ? clamp((f - .4) / .4) : 0;
    look.lit = look.lit.map((v, i) => { const to = +(i === cur); return calm ? to : clamp(v + (to ? k * .85 : -k * 2.6)); });
    if (calm) { const key = cur + ':' + f.toFixed(2) + cv.clientWidth + crowd.ar; if (key === drawn) return; drawn = key; } // still picture: only redraw when it changes
    look.t += k; rush *= Math.exp(-k * .5); look.bass = pulse.bass; look.hit = pulse.hit; look.heat += (Math.max(pulse.level * 1.5, rush * .6) - look.heat) * Math.min(1, k * 5); look.waves.forEach(w => (w[2] += k));
    const [x, y] = at(light.x, light.y), e = 1 - Math.exp(-k * 7); look.spot = [look.spot[0] + (x - look.spot[0]) * e, look.spot[1] + (clamp(y, -.45, .5) - look.spot[1]) * e];
    crowd.draw(look, q); if (ms < 200) { slow = slow * .95 + (ms > 27 ? .05 : 0); if (slow > .75 && q > .55) { q *= .8; slow = .2; } }
  });
}
