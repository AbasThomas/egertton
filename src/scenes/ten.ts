import { sfx } from '../lib/sfx';
import { album, nails } from '../data';
import { lit, shot, toPhoto } from '../lib/film';
import { light } from '../lib/light';
import { player, pulse } from '../lib/player';
import { home, songSleeve } from '../lib/sleeve';
import { $, calm, clamp, el, fit, gsap, hang, phone, scene, sized, view } from '../lib/util';

const clock = (n: number, s = Math.round(n)) => `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`;
/** E. He holds the record and the record is the only light in the room. Ten fingers, ten songs: 1 to 0 on a keyboard. */
export function ten(goTo: (id: string, p: number) => void) {
  const [photo] = hang('nails', v => phone() ? { w: Math.min(v.w * 1.2, v.h * .6), u: .486, v: .47, x: .5, y: .395 } : { w: Math.min(v.w * .8, v.h * 1.1), u: .486, v: .47, x: .5, y: .41 });
  const held = $('#held'), name = $('#song-name'), meta = $('#song-meta'), link = $<HTMLAnchorElement>('#song-link'), play = $<HTMLButtonElement>('#play'), list = $('#tracks'), box = $('#fingers'), wave = $<HTMLCanvasElement>('#wave'), seek = $<HTMLInputElement>('#seek'), at = $('#at');
  let cur = -1, err = '', live = false, near = false, lamp = 0; const tint: [number, number, number] = [1, .8, .5], want: [number, number, number] = [1, .8, .5];
  const rows = album.map((t, i) => { const b = el('button', { type: 'button', ariaLabel: `Play ${t.title}` }, songSleeve(t, 200), el('span', {}, t.title, ...(t.with_ ? [el('small', { textContent: 'with ' + t.with_ })] : [])), el('time', { textContent: clock(t.ms / 1000) })); b.onclick = () => { press(i); goTo('ten', (i + .5) / 10); }; list.append(el('li', {}, b)); return b; });
  // his fingertips still choose the song, quietly
  album.forEach((t, i) => { const b = el('button', { type: 'button', ariaLabel: `${t.title}, song ${i + 1} of 10`, title: t.title }); b.style.left = nails[i][0] / 32.76 + '%'; b.style.top = nails[i][1] / 40.96 + '%'; b.onclick = () => { press(i); goTo('ten', (i + .5) / 10); }; box.append(b); });
  const s = shot({ amb: .34, z: .17, c: tint });
  lit('nails', s, r => { const h = held.getBoundingClientRect(); [s.lx, s.ly] = toPhoto(r, h.left + h.width / 2, h.top + h.height * .34); s.ox = light.px * .016; s.oy = light.py * .01; lamp += ((calm ? 1 : 1 + pulse.bass * 1.1 + pulse.hit * .35) - lamp) * .16; s.power = 2.3 * lamp; want.forEach((v, i) => (tint[i] += (v - tint[i]) * .07)); });
  const layout = () => { const v = view(), P = phone(), x = photo.offsetLeft + photo.offsetWidth * .487, y = photo.offsetTop + photo.offsetHeight * (P ? .615 : .63), w = photo.offsetWidth * (P ? .4 : .37); Object.assign(held.style, { left: x + 'px', top: y + 'px', width: w + 'px' }); fit(name, P ? v.w - 32 : Math.min(v.w * .31, photo.offsetLeft + photo.offsetWidth * .3 - 30), P ? v.h * .085 : v.h * .15); };
  function show(i: number) {
    if (i === cur) return; if (near) sfx.play('flip'); cur = i; const t = album[i], f = home(t).floor; [1, 3, 5].forEach((k, j) => (want[j] = .45 + .55 * parseInt(f.slice(k, k + 2), 16) / 255));
    const next = songSleeve(t), old = held.lastElementChild; held.append(next);
    if (old && !calm) { lamp = .15; gsap.fromTo(next, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: .7, ease: 'expo.inOut', onComplete: () => [...held.children].slice(0, -1).forEach(x => x.remove()) }); gsap.fromTo([name, meta, link], { clipPath: 'inset(0 0 100% 0)', y: 14 }, { clipPath: 'inset(-10% -5% -20% -5%)', y: 0, duration: .6, ease: 'expo.out', stagger: .06, overwrite: true }); } else old?.remove();
    name.textContent = t.title; layout(); link.href = t.url; rows.forEach((b, j) => b.classList.toggle('cur', j === i)); paint();
  }
  const paint = () => { const t = album[cur], mine = player.track?.id === t.id, on = mine && player.playing; play.classList.toggle('on', on); play.ariaLabel = (on ? 'Pause ' : 'Play ') + t.title; meta.textContent = mine && err ? err : `${t.with_ ? 'With ' + t.with_ + '. ' : ''}Song ${t.n} of 10, ${clock(t.ms / 1000)}`; rows.forEach((b, j) => b.classList.toggle('on', on && j === cur)); };
  const press = (i: number) => { sfx.play('needle'); show(i); player.toggle(album[i]); }; play.onclick = () => press(cur);
  let was = '', heard = 0, prog = 0;
  player.on(st => {
    if (st.track && st.track.id !== heard) { heard = st.track.id; const i = album.findIndex(t => t.id === heard); if (live && i >= 0 && i !== cur) { show(i); goTo('ten', (i + .5) / 10); } }
    const mine = st.track?.id === album[cur]?.id; prog = mine ? st.p : 0; err = st.error; const k = `${st.track?.id}${st.playing}${st.error}`; if (k !== was && cur >= 0) { was = k; paint(); }
    if (document.activeElement !== seek) seek.value = prog * 1000 + ''; seek.disabled = !mine; const a = mine ? `${clock(prog * 30)} of 0:30 preview` : '30-second preview'; if (at.textContent !== a) at.textContent = a;
  });
  seek.oninput = () => player.seek(+seek.value / 1000);
  // the sound itself, as one line across the room
  const c = wave.getContext('2d')!, data = new Uint8Array(1024), soft = new Float32Array(160); new IntersectionObserver(x => (near = x[0].isIntersecting)).observe(wave);
  gsap.ticker.add(() => {
    if (!near) return; const d = Math.min(devicePixelRatio, 2), W = wave.clientWidth * d | 0, H = wave.clientHeight * d | 0; if (!W) return; if (wave.width !== W || wave.height !== H) { wave.width = W; wave.height = H; }
    const on = player.track?.id === album[cur]?.id && player.wave(data), n = soft.length; for (let i = 0; i < n; i++) { const e = Math.sin(Math.PI * i / (n - 1)) ** .6, v = on ? (data[i * 6] - 128) / 128 * e : 0; soft[i] += (v - soft[i]) * .45; }
    c.clearRect(0, 0, W, H); c.lineJoin = 'round'; c.lineWidth = 1.6 * d; const trace = (a: number, b: number, col: string) => { c.save(); c.beginPath(); c.rect(a, 0, b - a, H); c.clip(); c.beginPath(); for (let i = 0; i < n; i++) { const x = i / (n - 1) * W, y = H / 2 + soft[i] * H * .95; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = col; c.stroke(); c.restore(); };
    trace(prog * W, W, 'rgba(243,236,220,.5)'); if (prog > 0) { trace(0, prog * W, '#eda613'); c.fillStyle = '#eda613'; c.fillRect(prog * W - d, H * .5 - 9 * d, 2 * d, 18 * d); }
  });
  show(0); sized(layout); document.fonts.ready.then(layout);
  let step = -1; scene('ten', p => { const i = clamp(Math.floor(p * 10), 0, 9); if (i !== step) { step = i; show(i); } });
  new IntersectionObserver(x => (live = x[0].isIntersecting), { threshold: .6 }).observe($('#ten .stage'));
  addEventListener('keydown', e => { if (!live || e.metaKey || e.ctrlKey || e.altKey || !/^\d$/.test(e.key)) return; const i = (+e.key + 9) % 10; press(i); goTo('ten', (i + .5) / 10); });
}
