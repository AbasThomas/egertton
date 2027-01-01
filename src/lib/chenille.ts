/**
 * Chenille: lettering made of thousands of yarn tufts, like the patches on his jacket.
 * Every tuft is a GPU quad with its own spring, so the pile can be stroked and keeps its nap.
 * One WebGL2 context is shared by every patch on the page; each patch copies its frame out.
 */
import { calm } from './util';

const GLYPH: Record<string, string> = {
  E: 'M-4-4L96-4Q88 18 92 42L70 34Q66 30 58 30L38 30L38 50L60 50L70 42Q66 65 70 88L60 80L38 80L38 100L58 100Q66 100 70 96L92 88Q88 112 96 134L-4 134Q8 118 6 100L6 30Q8 12-4-4Z',
  T: 'M-4-4L104-4Q98 20 102 48L82 36Q78 30 67 30L67 100Q67 118 80 134L20 134Q33 118 33 100L33 30Q22 30 18 36L-2 48Q2 20-4-4Z',
  O: 'M26-4L74-4Q80 14 102 20Q95 65 102 110Q80 116 74 134L26 134Q20 116-2 110Q5 65-2 20Q20 14 26-4ZM41 30Q39 36 34 38L34 92Q39 94 41 100L59 100Q61 94 66 92L66 38Q61 36 59 30Z',
  G: 'M26-4L74-4Q80 14 102 18L98 50L66 42Q66 34 59 30L41 30Q39 36 34 38L34 92Q39 94 41 100L59 100Q64 98 66 92L66 84L50 84Q55 73 50 62L106 62Q99 74 99 88L101 110Q80 116 74 134L26 134Q20 116-2 110Q5 65-2 20Q20 14 26-4Z',
  R: 'M-4-4L70-4Q78 12 100 18Q93 40 98 60Q84 68 80 74Q92 84 92 104Q94 120 106 134L60 134Q64 112 58 92Q54 86 38 86L38 100Q38 118 50 134L-4 134Q6 118 6 100L6 30Q6 12-4-4ZM38 28L38 58L58 58Q64 56 65 50L65 38Q64 30 58 28Z',
  N: 'M-4-4L38-4Q42 10 50 26L68 66L68 30Q68 12 58-4L106-4Q96 12 96 30L96 134L64 134Q64 118 56 102L36 62L36 100Q36 118 48 134L-4 134Q6 118 6 100L6 30Q6 12-4-4Z',
};
const ADV = 117, LINE = 160, PAD = 20;

const VS = `#version 300 es
layout(location=0) in vec2 q; layout(location=1) in vec4 a; layout(location=2) in vec4 b; layout(location=3) in vec2 lean;
uniform vec2 res; out vec2 uv; out vec3 col; out vec2 ax; out float sh;
// a: x,y,angle,length  b: rgb,shade
void main(){
  vec2 d=vec2(cos(a.z),sin(a.z))+lean*1.5; d/=max(length(d),.001);
  vec2 n=vec2(-d.y,d.x);
  vec2 p=a.xy+d*q.x*a.w+n*q.y*a.w*.46+lean*a.w*.9*(.4+.6*q.x);
  uv=q; col=b.rgb; ax=d; sh=b.a*(1.+dot(lean,vec2(-.45,-.6)));
  gl_Position=vec4(p/res*2.-1.,0,1); gl_Position.y*=-1.;
}`;
const FS = `#version 300 es
precision mediump float; in vec2 uv; in vec3 col; in vec2 ax; in float sh; out vec4 o;
void main(){
  vec2 e=vec2(max(abs(uv.x)-.52,0.)/.48*sign(uv.x),uv.y); float r=dot(e,e); if(r>1.) discard;
  float h=sqrt(1.-r); vec2 n=ax*e.x+vec2(-ax.y,ax.x)*e.y;
  float ply=.9+.1*sin(uv.x*13.+uv.y*3.5);
  float l=.5+.52*h+.3*dot(n,vec2(-.5,-.86)); l*=mix(.8,1.1,uv.x*.5+.5)*ply*sh; l=min(l,1.12);
  float al=smoothstep(1.,.72,r); o=vec4(col*l,1.)*al;
}`;

let gl: WebGL2RenderingContext | null | undefined, U: WebGLUniformLocation | null, glc: HTMLCanvasElement;
function context() {
  if (gl !== undefined) return gl;
  glc = document.createElement('canvas');
  gl = glc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return gl;
  const g = gl, p = g.createProgram()!;
  for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const x = g.createShader(t)!; g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); }
  g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn('Chenille shader failed', g.getProgramInfoLog(p)); return (gl = null); }
  g.useProgram(p); U = g.getUniformLocation(p, 'res');
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  return gl;
}

const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
export interface Look { yarn: string[]; felt: string; edge: string; pile: number }

export class Chenille {
  private n = 0; private lean = new Float32Array(0); private pos = new Float32Array(0);
  private vao?: WebGLVertexArrayObject; private bufs: WebGLBuffer[] = []; private lb?: WebGLBuffer;
  private back = document.createElement('canvas'); private raf = 0; private energy = 0; private px = 0;
  constructor(private cv: HTMLCanvasElement, private rows: string[], private look: Look) { this.build(); }

  setRows(rows: string[]) { this.rows = rows; }
  dye(yarn: string) { this.look = { ...this.look, yarn: [yarn] }; this.build(); }

  build() {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = this.cv.clientWidth * dpr | 0, h = this.cv.clientHeight * dpr | 0;
    if (!w || !h) return;
    this.cv.width = this.back.width = w; this.cv.height = this.back.height = h;
    const cols = Math.max(...this.rows.map(r => r.length)), uw = cols * ADV - 17 + PAD * 2, uh = this.rows.length * LINE - 30 + PAD * 2;
    const s = Math.min(w / uw, h / uh), ox = (w - uw * s) / 2 + PAD * s, oy = (h - uh * s) / 2 + PAD * s;
    this.px = s;
    // backing felt and piping
    const c = this.back.getContext('2d')!, all = new Path2D(), cells: { p: Path2D; x: number; y: number; i: number }[] = [];
    let i = 0;
    this.rows.forEach((row, ry) => [...row].forEach((ch, rx) => { const p = new Path2D(GLYPH[ch]), x = rx * ADV, y = ry * LINE; all.addPath(p, new DOMMatrix([1, 0, 0, 1, x, y])); cells.push({ p, x, y, i: i++ }); }));
    c.setTransform(s, 0, 0, s, ox, oy); c.lineJoin = 'round';
    c.shadowColor = 'rgba(20,0,0,.55)'; c.shadowBlur = 9 * s; c.shadowOffsetY = 5 * s;
    c.lineWidth = 27; c.strokeStyle = this.look.edge; c.stroke(all); c.shadowColor = 'transparent';
    c.lineWidth = 19; c.strokeStyle = this.look.felt; c.stroke(all); c.fillStyle = this.look.felt; c.fill(all);
    // tufts
    const pile = this.look.pile * dpr / s, out: number[] = [], yarn = this.look.yarn.map(rgb);
    const mc = document.createElement('canvas'); mc.width = 132; mc.height = 158; const m = mc.getContext('2d', { willReadFrequently: true })!;
    const field: Record<string, Float32Array> = {};
    for (const cell of cells) {
      const ch = this.rows.join('')[cell.i];
      const f = field[ch] ??= (() => { // soft distance field: the yarn follows the outline
        m.setTransform(1, 0, 0, 1, 14, 14); m.clearRect(-14, -14, 132, 158); m.fill(cell.p);
        const d = m.getImageData(0, 0, 132, 158).data; let a = new Float32Array(132 * 158), b = new Float32Array(a.length);
        for (let k = 0; k < a.length; k++) a[k] = d[k * 4 + 3] / 255;
        for (let pass = 0; pass < 3; pass++) for (const st of [1, 132]) {
          for (let k = 0; k < a.length; k++) { let t = 0; for (let j = -4; j <= 4; j++) t += a[Math.min(a.length - 1, Math.max(0, k + j * st))]; b[k] = t / 9; }
          [a, b] = [b, a];
        }
        return a;
      })();
      const at = (x: number, y: number) => f[(Math.min(157, Math.max(0, y + 14)) | 0) * 132 + (Math.min(131, Math.max(0, x + 14)) | 0)];
      for (let y = -6; y < 138; y += pile * .8) for (let x = -8; x < 110; x += pile) {
        const jx = x + (Math.random() - .5) * pile * 1.1, jy = y + (Math.random() - .5) * pile * 1.1;
        const v = at(jx, jy); if (v < .42) continue;
        const gx = at(jx + 2, jy) - at(jx - 2, jy), gy = at(jx, jy + 2) - at(jx, jy - 2), g = Math.hypot(gx, gy);
        const swirl = Math.sin(jx * .07 + cell.i) * 1.3 + Math.cos(jy * .06) * 1.5;
        const ang = g > .05 ? Math.atan2(gy, gx) + Math.PI / 2 + (Math.random() - .5) * .7 : swirl + (Math.random() - .5) * .9;
        const k = yarn[cell.i % yarn.length], sh = .84 + Math.random() * .3 + (v < .6 ? -.1 : .04);
        out.push((jx + cell.x) * s + ox, (jy + cell.y) * s + oy, ang, pile * s * (.95 + Math.random() * .35), k[0], k[1], k[2], sh);
      }
    }
    // shuffle so neighbours overlap at random, like real pile
    this.n = out.length / 8; const data = new Float32Array(out.length), ord = Uint32Array.from({ length: this.n }, (_, k) => k);
    for (let k = this.n - 1; k > 0; k--) { const j = Math.random() * (k + 1) | 0; [ord[k], ord[j]] = [ord[j], ord[k]]; }
    ord.forEach((o, k) => { for (let j = 0; j < 8; j++) data[k * 8 + j] = out[o * 8 + j]; });
    this.pos = data; this.lean = new Float32Array(this.n * 2);
    const g = context(); if (!g) { this.flat(all, s, ox, oy); return; }
    this.bufs.forEach(b => g.deleteBuffer(b)); if (this.vao) g.deleteVertexArray(this.vao);
    this.vao = g.createVertexArray()!; g.bindVertexArray(this.vao);
    const mk = (d: BufferSource, u: number = g.STATIC_DRAW) => { const b = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, d, u); this.bufs.push(b); return b; };
    this.bufs = [];
    mk(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    mk(data); for (const [l, o] of [[1, 0], [2, 16]]) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, o); g.vertexAttribDivisor(l, 1); }
    this.lb = mk(this.lean, g.DYNAMIC_DRAW); g.enableVertexAttribArray(3); g.vertexAttribPointer(3, 2, g.FLOAT, false, 0, 0); g.vertexAttribDivisor(3, 1);
    this.draw();
  }

  /** No WebGL: plain felt letters, still the right shape and colour. */
  private flat(all: Path2D, s: number, ox: number, oy: number) {
    const c = this.cv.getContext('2d')!; c.drawImage(this.back, 0, 0); c.setTransform(s, 0, 0, s, ox, oy); c.fillStyle = this.look.yarn[0]; c.fill(all);
  }

  /** Stroke the pile. Coordinates and velocity in CSS pixels relative to the canvas. */
  brush(x: number, y: number, vx: number, vy: number, radius = 46) {
    if (!this.n || calm) return;
    const d = Math.min(devicePixelRatio || 1, 2); x *= d; y *= d; const R = radius * d, R2 = R * R, sp = Math.hypot(vx, vy); if (!sp) return;
    const f = Math.min(1, sp / 16), ux = vx / sp * f, uy = vy / sp * f, L = this.lean, P = this.pos;
    for (let i = 0; i < this.n; i++) {
      const dx = P[i * 8] - x, dy = P[i * 8 + 1] - y, q = dx * dx + dy * dy; if (q > R2) continue;
      const k = 1 - q / R2; L[i * 2] += (ux * 1.15 - L[i * 2]) * k * .6; L[i * 2 + 1] += (uy * 1.15 - L[i * 2 + 1]) * k * .6;
    }
    this.energy = 1; if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }
  /** Follow the pointer over an element. */
  listen(target: HTMLElement) {
    let px = NaN, py = NaN;
    target.addEventListener('pointermove', e => { const r = this.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (!isNaN(px)) this.brush(x, y, x - px, y - py); px = x; py = y; }, { passive: true });
    target.addEventListener('pointerleave', () => (px = NaN));
  }
  private tick = () => {
    const L = this.lean; for (let i = 0; i < L.length; i++) L[i] *= .972;
    this.energy *= .972; this.draw();
    this.raf = this.energy > .01 ? requestAnimationFrame(this.tick) : 0;
  };
  draw() {
    const g = context(); if (!g || !this.vao) return;
    const w = this.cv.width, h = this.cv.height;
    if (glc.width < w || glc.height < h) { glc.width = Math.max(glc.width, w); glc.height = Math.max(glc.height, h); }
    g.viewport(0, glc.height - h, w, h); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.uniform2f(U, w, h);
    g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, this.lb!); g.bufferSubData(g.ARRAY_BUFFER, 0, this.lean);
    g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.n);
    const c = this.cv.getContext('2d')!; c.clearRect(0, 0, w, h); c.drawImage(this.back, 0, 0); c.drawImage(glc, 0, 0, w, h, 0, 0, w, h);
  }
}
