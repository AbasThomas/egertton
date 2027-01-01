/** On the Obokhian set a bat kept circling the crew. Here it lives behind him, and the colony comes out with the jacket. */
import { sfx } from './sfx';
import { $, calm, gsap, phone } from './util';

const VS = `#version 300 es
layout(location=0) in vec3 v; layout(location=1) in vec4 a; layout(location=2) in vec4 b; uniform vec2 res; out float s; out float fog; out float tn;
// v: x,y,side  a: x,y,scale,roll  b: flap,shade,0,0
void main(){ float f=b.x*abs(v.x); vec2 p=vec2(v.x*cos(f*1.1),v.y-sin(f)*abs(v.x)*.75); float c=cos(a.w),n=sin(a.w); p=mat2(c,n,-n,c)*p*a.z+a.xy; s=b.y*(.55+.45*cos(f+v.z*.7)); fog=b.z; tn=b.w; gl_Position=vec4(p/res*2.-1.,0,1); gl_Position.y*=-1.; }`;
const FS = `#version 300 es
precision mediump float; in float s; in float fog; in float tn; out vec4 o; void main(){ o=vec4(mix(vec3(.66,.045,.06),vec3(.98,.95,.87),tn)*s,1.)*fog; }`;
interface Bat { x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; f: number; k: number; home: boolean }
const bats: Bat[] = []; let g: WebGL2RenderingContext | null = null, cv: HTMLCanvasElement, count = 0, ib: WebGLBuffer, U: WebGLUniformLocation | null, W = 0, H = 0, clean = true;
const F = 620, MAX = 900; const data = new Float32Array(MAX * 8);

function make() {
  cv = $<HTMLCanvasElement>('#bats'); g = cv.getContext('webgl2', { alpha: true, antialias: true }); if (!g) return;
  const p = g.createProgram()!; for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); } g.linkProgram(p); g.useProgram(p); U = g.getUniformLocation(p, 'res');
  // one wing, drawn from the body out: leading edge, tip, three scallops
  const w: [number, number][] = [[0, -.16], [.16, -.3], [.42, -.42], [.62, -.36], [1, -.06], [.8, -.06], [.72, .16], [.56, .0], [.42, .24], [.28, .06], [.1, .3], [0, .34]], m: number[] = [];
  for (const s of [-1, 1]) for (let i = 1; i < w.length; i++) for (const [x, y] of [[0, 0], w[i - 1], w[i]]) m.push(x * s, y, s);
  for (const s of [-1, 1]) m.push(0, -.16, 0, .09 * s, -.34, 0, .11 * s, -.1, 0); count = m.length / 3;
  const b = (d: BufferSource) => { const k = g!.createBuffer()!; g!.bindBuffer(g!.ARRAY_BUFFER, k); g!.bufferData(g!.ARRAY_BUFFER, d, g!.DYNAMIC_DRAW); return k; };
  b(new Float32Array(m)); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0);
  ib = b(data); for (const [l, o] of [[1, 0], [2, 16]]) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, o); g.vertexAttribDivisor(l, 1); }
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  bats.push({ x: 0, y: 0, z: 200, vx: 0, vy: 0, vz: 0, t: 0, f: 0, k: 15, home: true }); gsap.ticker.add(tick);
}
/** Let n bats out of a point on screen. */
export function burst(n: number, x = innerWidth / 2, y = innerHeight * .45, force = 1) {
  if (calm || !g) return; sfx.play('bats', Math.min(1, n / 160)); if (phone()) n = n * .55 | 0;
  for (let i = 0; i < n && bats.length < MAX; i++) { const a = Math.random() * 6.283, s = (2 + Math.random() * 9) * force; bats.push({ x: x - W / 2 + Math.cos(a) * 30, y: y - H / 2 + Math.sin(a) * 40, z: 500 + Math.random() * 500, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - 1.5, vz: -(3 + Math.random() * 13) * force, t: -Math.random() * .5, f: Math.random() * 6, k: 13 + Math.random() * 9, home: false }); }
}
/** Bats with somewhere to land. form 0: a storm around the room. form 1: every bat on its perch. */
export interface Swarm { form: number; alpha: number; tint: number; stop(): void }
let flock: { s: Swarm; p: { x: number; y: number; s: number }[] } | null = null;
export function swarm(p: { x: number; y: number; s: number }[]): Swarm { const s: Swarm = { form: 0, alpha: 0, tint: 0, stop() { if (flock?.s === s) flock = null; } }; if (g) flock = { s, p }; return s; }
let orbit = false; export const resident = (on: boolean) => (orbit = on);
function tick(t: number, ms: number) {
  const d = Math.min(ms, 90) / 16.7; if (!g) return;
  const k = Math.min(devicePixelRatio, 1.5), w = innerWidth, h = innerHeight; if (w !== W || h !== H) { W = w; H = h; cv.width = w * k; cv.height = h * k; g.viewport(0, 0, cv.width, cv.height); g.uniform2f(U, w, h); }
  let n = 0;
  for (let i = bats.length - 1; i >= 0; i--) {
    const b = bats[i]; b.f += b.k * .024 * d; b.t += Math.min(ms, 400) / 1000;
    if (b.home) { if (!orbit) continue; const a = t * .62; const nx = Math.cos(a) * W * .42, ny = -H * .26 + Math.sin(a * 2.3) * H * .1 + Math.sin(a) * H * .06; b.vx = nx - b.x; b.x = nx; b.y = ny; b.z = 420 + Math.sin(a) * 340; if (Math.sin(a) > .12 && Math.abs(nx) < W * .14) continue; }
    else if (b.t < 0) continue;
    else { b.vx += (Math.sin(t * 3 + i) * .22 + b.x * .0006) * d; b.vy += (Math.cos(t * 2.3 + i * 1.7) * .2 - .03) * d; b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d; }
    const q = F / (F + b.z); if (b.z < -F * .86 || Math.abs(b.x * q) > W * .9 || Math.abs(b.y * q) > H || (!b.home && b.t > 3)) { if (!b.home) { bats.splice(i, 1); } continue; }
    const o = n * 8; data[o] = W / 2 + b.x * q; data[o + 1] = H / 2 + b.y * q; data[o + 2] = (b.home ? 46 : 44) * q * 1.25; data[o + 3] = Math.max(-.7, Math.min(.7, b.vx * .05)); data[o + 4] = Math.sin(b.f) * .95 + .1; data[o + 5] = Math.min(1.25, .3 + q * .75); data[o + 6] = Math.min(1, (b.t < 0 ? 0 : b.home ? 1 : Math.min(b.t * 4, (3 - b.t) * 1.8))); data[o + 7] = 0; if (++n >= MAX) break;
  }
  if (flock) { const { s, p } = flock; for (let i = 0; i < p.length && n < MAX; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453, h2 = Math.sin(i * 78.233) * 24634.6345, r = h1 - Math.floor(h1), r2 = h2 - Math.floor(h2), e0 = Math.max(0, Math.min(1, s.form * 1.7 - r * .7)), e = e0 * e0 * (3 - 2 * e0), a = r2 * 6.283 + t * (1.5 + r * 1.5) * (1 - e * .6), rad = (1.25 - s.form * .75) * (.55 + r * .8);
    const X = W / 2 + Math.cos(a) * W * .52 * rad, Y = H * .5 + Math.sin(a * 1.13 + r) * H * .5 * rad, q = p[i], x = X + (q.x - X) * e, y = Y + (q.y - Y) * e, big = (18 + r * 46) * (1 + .5 * Math.sin(a)), o = n * 8;
    data[o] = x; data[o + 1] = y; data[o + 2] = big + (q.s - big) * e; data[o + 3] = Math.cos(a) * .6 * (1 - e) + (r - .5) * .7 * e; data[o + 4] = Math.sin(t * (17 + r * 8) * (1 - e * .55) + i) * (.95 - e * .45) + .1; data[o + 5] = .55 + r * .6 + e * .2; data[o + 6] = s.alpha; data[o + 7] = s.tint * e; n++; } }
  if (!n && clean) return; clean = !n; g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  if (n) { g.bindBuffer(g.ARRAY_BUFFER, ib); g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, n * 8)); g.drawArraysInstanced(g.TRIANGLES, 0, count, n); }
}
export const bat = () => { if (!calm) make(); };
