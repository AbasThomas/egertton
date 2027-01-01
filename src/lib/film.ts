/**
 * Film: a flat photograph with the room put back in.
 * Each photo ships with a "form" map (surface direction in red/green, distance in blue).
 * The shader uses it to move the camera around him and to light him again from any point.
 */
import { calm, gsap, phone } from './util';

const VS = `#version 300 es
in vec2 q; out vec2 uv; void main(){ uv=vec2(q.x*.5+.5,.5-q.y*.5); gl_Position=vec4(q,0,1); }`;
const FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D T,F; uniform vec2 off; uniform float dolly,amb,ar,pow_,z,warm; uniform vec2 L; uniform vec3 C; uniform vec3 X[3];
void main(){
  vec2 p=uv,c=vec2(.5,.3);
  for(int i=0;i<7;i++){ float d=texture(F,p).b-.5; p=mix(p,c+(uv-c)*(1.-dolly*(d+.5))-off*d,.75); }
  vec4 t=texture(T,p); vec3 f=texture(F,p).rgb;
  vec3 n=vec3(f.rg*2.-1.,0.); n.z=sqrt(max(.05,1.-dot(n.xy,n.xy)));
  vec3 l=vec3((L.x-p.x)*ar,L.y-p.y,z-f.b*.16); float r=dot(l,l); l/=sqrt(r);
  float k=1./(1.35+r*7.), dif=max(0.,dot(n,l)*1.12-.08), sp=pow(max(0.,dot(reflect(-l,n),vec3(0,0,1))),22.);
  vec3 lift=pow(t.rgb,vec3(.84)); float lum=dot(t.rgb,vec3(.3,.6,.1));
  vec3 col=t.rgb*amb+lift*C*dif*k*pow_+C*sp*k*pow_*(.06+lum*.9);
  for(int i=0;i<3;i++) if(X[i].z>.001){ vec3 m=vec3((X[i].x-p.x)*ar,X[i].y-p.y,z-f.b*.16); float q=dot(m,m); m/=sqrt(q); float a=1./(1.1+q*6.5); col+=lift*C*max(0.,dot(n,m)*1.1-.06)*a*X[i].z+C*pow(max(0.,dot(reflect(-m,n),vec3(0,0,1))),22.)*a*X[i].z*(.03+lum*.8); }
  col=mix(col,col*vec3(1.12,.98,.84),warm);
  col=col/(1.+max(vec3(0.),col-.75)*.8);
  o=vec4(col*t.a,t.a);
}`;

export interface Shot { ox: number; oy: number; dolly: number; amb: number; power: number; z: number; warm: number; lx: number; ly: number; c: [number, number, number]; extra?: [x: number, y: number, power: number][] }
export const shot = (s: Partial<Shot> = {}): Shot => ({ ox: 0, oy: 0, dolly: 0, amb: 1, power: 0, z: .3, warm: 0, lx: .5, ly: .3, c: [1, .9, .75], ...s });

const ZERO = new Float32Array(9);
const all: Film[] = []; let quality = 1, slow = 0;
export class Film {
  private g: WebGL2RenderingContext | null = null; private u: Record<string, WebGLUniformLocation | null> = {};
  private cv = document.createElement('canvas'); on = false; private live = false;
  constructor(private box: HTMLElement, private img: HTMLImageElement, private form: HTMLImageElement, public s: Shot, private before?: (b: DOMRect) => void) {
    if (calm) return;
    new IntersectionObserver(e => (this.on = e[e.length - 1].isIntersecting)).observe(box);
    this.cv.className = 'film'; img.after(this.cv); all.push(this);
    this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.live = false; this.img.style.opacity = ''; this.cv.style.opacity = '0'; });
    this.cv.addEventListener('webglcontextrestored', () => { this.cv.style.opacity = ''; this.make(); });
    Promise.all([this.ready(img), this.ready(form)]).then(() => this.make()).catch(() => {});
  }
  private ready(i: HTMLImageElement) { return new Promise<void>((ok, no) => { if (i.complete && i.naturalWidth) ok(); else { i.addEventListener('load', () => ok(), { once: true }); if (i === this.form) i.addEventListener('error', () => no(), { once: true }); } }); }
  private make() {
    const g = (this.g = this.cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' })); if (!g) return;
    const p = g.createProgram()!; for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); g.attachShader(p, x); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { console.warn(g.getProgramInfoLog(p)); return; } g.useProgram(p);
    for (const n of ['T', 'F', 'off', 'dolly', 'amb', 'ar', 'pow_', 'z', 'warm', 'L', 'C', 'X']) this.u[n] = g.getUniformLocation(p, n);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'q'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    [this.img, this.form].forEach((im, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.LINEAR); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); g.uniform1i(this.u[i ? 'F' : 'T'], i); });
    this.live = true; this.draw(); this.img.style.opacity = '0';
  }
  draw() {
    const g = this.g; if (!g || !this.live) return; const r = this.box.getBoundingClientRect(), s = this.s, u = this.u; this.before?.(r);
    const w0 = this.box.offsetWidth, h0 = this.box.offsetHeight, k = Math.min(Math.min(devicePixelRatio, 1.5) * quality, (phone() ? 1300 : 1900) / h0), w = w0 * k | 0, h = h0 * k | 0;
    if (!w || !h) return; if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(u.off, s.ox, s.oy); g.uniform1f(u.dolly, s.dolly); g.uniform1f(u.amb, s.amb); g.uniform1f(u.ar, w / h); g.uniform1f(u.pow_, s.power); g.uniform1f(u.z, s.z); g.uniform1f(u.warm, s.warm); g.uniform2f(u.L, s.lx, s.ly); g.uniform3f(u.C, ...s.c); g.uniform3fv(u.X, s.extra ? s.extra.flat() : ZERO);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
}
/** Runs every lit photograph on screen, and trades sharpness for speed on slow machines. */
export function roll() { gsap.ticker.add((_t, dt) => { let n = 0; for (const f of all) if (f.on) { f.draw(); n++; } if (n && dt < 200) { slow = slow * .96 + (dt > 27 ? 1 : 0) * .04; if (slow > .75 && quality > .7) { quality *= .8; slow = .2; } } }); }
/** Viewport point to photo coordinates. */
export const toPhoto = (r: DOMRect, x: number, y: number): [number, number] => [(x - r.left) / r.width, (y - r.top) / r.height];
/** Light a hung photograph and every cut-out layer that sits with it, as one shot. */
export function lit(id: string, s: Shot, before: (r: DOMRect) => void) {
  const box = document.getElementById(id)!, form = new Image(); form.decoding = 'async'; form.src = `./img/${id}-form.webp`;
  [box, ...document.querySelectorAll<HTMLElement>(`[data-twin="${id}"]`)].forEach((b, i) => { const im = b.querySelector<HTMLImageElement>('img'); if (im) new Film(b, im, form, s, i ? undefined : before); });
  return s;
}
