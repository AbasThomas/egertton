import { sfx } from '../lib/sfx';
import { $, el, hang, touch, phone } from '../lib/util';

/** T. The wall behind him is yours. Paint lands between the wall and the man. */
type Stroke = { c: string; p: number[] };
const KEY = 'egertton-wall', CAPS: [string, string][] = [['#ff5a1f', 'Orange'], ['#f58fc0', 'Pink'], ['#f6f3ee', 'White'], ['#d5161e', 'Red'], ['#0c0b0c', 'Black'], ['#eda613', 'Yellow']];
export function wall() {
  hang('wallphoto', v => phone() ? { w: Math.max(v.w * 1.28, v.h * .6), u: .5, v: .3, x: .5, y: .3 } : { w: Math.max(v.w, v.h * .97), u: .5, v: .375, x: .5, y: .48 }, .75);
  const cv = $<HTMLCanvasElement>('#paint'), c = cv.getContext('2d')!, caps = $('#caps'), said = $('#wall-said'), can = $('#can'), sect = $('#wall');
  let strokes: Stroke[] = [], ink = CAPS[0][0], now: Stroke | null = null, timer = 0;
  const dot = (x: number, y: number, col: string) => {
    c.fillStyle = col; const g = c.createRadialGradient(x, y, 2, x, y, 22); g.addColorStop(0, col); g.addColorStop(.55, col + 'aa'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - 24, y - 24, 48, 48);
    c.fillStyle = col; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.283, r = 16 + Math.random() ** 1.6 * 24, s = .6 + Math.random() * 1.5; c.globalAlpha = .7; c.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r, s, s); } c.globalAlpha = 1;
  };
  const drip = (x: number, y: number, col: string) => { const l = 50 + Math.random() * 110, w = 5 + Math.random() * 3; c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y, w, l, w); c.fill(); c.beginPath(); c.arc(x, y + l - 2, w * .8, 0, 7); c.fill(); };
  const seg = (s: Stroke, i: number) => { const x = s.p[i], y = s.p[i + 1]; if (y < 0) { drip(x, -y, s.c); return; } const px = s.p[i - 2] ?? x, py = Math.abs(s.p[i - 1] ?? y), d = Math.hypot(x - px, y - py), n = Math.max(1, Math.ceil(d / 6)); for (let k = 1; k <= n; k++) dot(px + (x - px) * k / n, py + (y - py) * k / n, s.c); };
  const redraw = () => { c.clearRect(0, 0, cv.width, cv.height); strokes.forEach(s => { for (let i = 0; i < s.p.length; i += 2) seg(s, i); }); };
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(strokes.slice(-160))); } catch { /* private mode: paint lasts until reload */ } };
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); if (Array.isArray(v)) strokes = v.filter(s => /^#[0-9a-f]{6}$/.test(s?.c) && Array.isArray(s.p)); } catch { /* start clean */ }
  redraw();
  CAPS.forEach(([h, n], i) => { const b = el('button', { type: 'button', ariaLabel: n, ariaPressed: i ? 'false' : 'true' }); b.style.background = h; b.onclick = () => { sfx.play('rattle'); ink = h; [...caps.children].forEach(k => (k.ariaPressed = k === b ? 'true' : 'false')); if (touch && !sect.classList.contains('armed')) can.click(); }; caps.append(b); });
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1200 | 0, (e.clientY - r.top) / r.height * 1600 | 0]; };
  const add = (x: number, y: number) => { now!.p.push(x, y); seg(now!, now!.p.length - 2); };
  // hold still and it runs
  const hold = () => { clearTimeout(timer); timer = window.setTimeout(function run() { if (!now) return; const n = now.p.length, x = now.p[n - 2], y = Math.abs(now.p[n - 1]); add(x + (Math.random() * 20 - 10 | 0), -y); now.p.push(x, y); timer = window.setTimeout(run, 380); }, 320); };
  cv.onpointerdown = e => { if (e.button) return; cv.setPointerCapture(e.pointerId); now = { c: ink, p: [] }; sfx.spray(true); add(...at(e) as [number, number]); hold(); said.textContent = ''; };
  cv.onpointermove = e => { if (!now) return; for (const k of e.getCoalescedEvents?.() ?? [e]) { const [x, y] = at(k), n = now.p.length; if (Math.hypot(x - now.p[n - 2], y - Math.abs(now.p[n - 1])) > 4) add(x, y); } hold(); };
  const end = () => { clearTimeout(timer); sfx.spray(false); if (now) { strokes.push(now); now = null; keep(); } }; cv.onpointerup = cv.onpointercancel = end;
  can.onclick = () => { const on = sect.classList.toggle('armed'); if (on) sfx.play('rattle'); can.ariaPressed = on + ''; can.textContent = on ? 'Put the can down' : 'Pick up the can'; said.textContent = on ? 'Drag on the wall to spray. Put the can down to scroll.' : ''; };
  new IntersectionObserver(x => { if (!x[0].isIntersecting && sect.classList.contains('armed')) can.click(); }).observe(sect);
  $('#undo-paint').onclick = () => { strokes.pop(); redraw(); keep(); }; $('#wipe').onclick = () => { strokes = []; redraw(); keep(); };
  $('#save').onclick = () => {
    const o = el('canvas', { width: 1800, height: 2400 }), k = o.getContext('2d')!; const [a, b] = [...document.querySelectorAll<HTMLImageElement>('#wallphoto>img')];
    for (const i of [a, cv, b]) k.drawImage(i, 0, 0, 1800, 2400);
    o.toBlob(f => { if (!f) { said.textContent = 'The photo could not be saved in this browser. Take a screenshot instead.'; return; } const u = URL.createObjectURL(f); el('a', { href: u, download: 'egertton-wall.jpg' }).click(); setTimeout(() => URL.revokeObjectURL(u), 4000); said.textContent = 'Saved as egertton-wall.jpg'; }, 'image/jpeg', .9);
  };
}
