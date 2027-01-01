/** A raffia masquerade: thousands of strands on a dancing body. Spin lifts the skirt, drums move the hips. */
export const COLORS = ['#f6d45a', '#f2b63c', '#f7ecd0', '#f3a07a', '#3aa79d', '#7cc7b4', '#e9783b', '#fbe08a', '#257e86'];
const SEG = 8;
const VS = `#version 300 es
layout(location=0) in vec2 v; layout(location=1) in vec4 a; layout(location=2) in vec4 c;
uniform float t,spin,rot,ar,hit,bass,gone,fit; uniform vec2 ptr; out vec3 col; out float al;
// a: angle,height,length,rand  c: rgb,width
float body(float h){ float b=mix(.46,.2,smoothstep(0.,.72,h))+.13*exp(-pow((h-.63)/.1,2.)); float hd=.205*sqrt(max(0.,1.-pow((h-.9)/.15,2.))); return mix(b,max(hd,.03),smoothstep(.74,.8,h)); }
void main(){
  float s=v.y, side=a.y>1.5?sign(a.y-3.):0., h=side==0.?a.y:fract(a.y), r=a.w, tw=sin(t*2.6)*.35*h; float A=a.x+rot+tw;
  vec3 out_=vec3(cos(A),0.,sin(A)); float R=body(h);
  float lift=clamp(abs(spin)*.16,0.,1.25)*(1.1-h*.4);
  float sway=sin(t*3.1+r*6.3+s*2.2)*.05+sin(t*7.+a.x*3.)*.018*(1.+bass*3.);
  vec3 p=out_*R+vec3(0.,h*1.5,0.);
  vec3 fall=normalize(vec3(0.,-1.,0.)+out_*(.34+lift*1.9+r*.22));
  vec3 tang=vec3(-out_.z,0.,out_.x);
  float crown=side==0.?smoothstep(.95,1.04,h):0.; fall=normalize(mix(fall,out_*.55+vec3(0.,1.,0.),crown*(1.-s*.85)));
  if(side!=0.){ // arms: thrown up and out, in turn
    float w0=sin(t*2.6+side*.9), w1=sin(t*2.6+side*.9-.9); float c0=cos(rot+tw),s0=sin(rot+tw);
    vec3 dir=normalize(vec3(side,.1+.62*w0+lift*.35,.28*w1)), bend=vec3(0.,.3*w1*h*h,0.);
    vec3 q=vec3(side*.2,.98,0.)+dir*h*.66+bend; vec3 o=vec3(0.,cos(a.x),sin(a.x)); q+=o*.085*(1.-h*.45);
    p=vec3(q.x*c0-q.z*s0,q.y,q.x*s0+q.z*c0); out_=normalize(vec3(o.x*c0-o.z*s0+side*.3*c0,o.y,o.x*s0+o.z*c0)); fall=normalize(vec3(0.,-1.,0.)+out_*.25+vec3(side*c0,0.,side*s0)*(.15+lift*.8-.35*w1)); }
  p+=mix(out_*.9+vec3(0,.25,0),fall,smoothstep(0.,.42,s))*a.z*s + tang*(-spin*.05*s*s+sway*s) + vec3(0.,lift*.1*s,0.);
  float bob=abs(sin(t*2.6))*.07+hit*.1; float hh=p.y/1.5;
  p.x+=sin(t*2.6)*.13*hh+sin(t*1.3)*.05; p.y=p.y*(1.-bob*.55)+bob*.5; p.z+=cos(t*1.9)*.08*hh;
  p+= (out_*(1.5+r*3.2)+vec3(sin(r*40.),cos(r*71.)*1.2+.3,cos(r*23.)*2.))*gone*gone*(1.2+s*.3);
  vec3 q=vec3(p.x,p.y-.78,p.z); float w=2.9-q.z; vec2 e=vec2(q.x,q.y)/w*3.1*fit;
  vec2 m=e-ptr; float d=length(m*vec2(1.,1.)); e+=m/max(d,.02)*.16*smoothstep(.42,0.,d)*s;
  float wd=c.a*(1.-s*.55)*(1.+gone*1.4); e.x+=v.x*wd*fit/w*3.;
  float nl=dot(out_,normalize(vec3(-.5,.25,.8)));
  col=c.rgb*(.34+.66*smoothstep(0.,.55,s))*(.62+.5*max(nl,-.3))*(.86+r*.3)*(1.+hit*.35); al=1.-smoothstep(.75,1.,gone);
  gl_Position=vec4(e.x/ar,e.y,clamp((w-1.)/5.,0.,1.)*2.-1.,1.);
}`;
const FS = `#version 300 es
precision mediump float; in vec3 col; in float al; out vec4 o; void main(){ o=vec4(col*al,al); }`;
export interface Dance { t: number; spin: number; rot: number; hit: number; bass: number; gone: number; px: number; py: number; fit: number }
export class Raffia {
  private g: WebGL2RenderingContext | null; private u: Record<string, WebGLUniformLocation | null> = {}; private n: number;
  constructor(private cv: HTMLCanvasElement, strands: number) {
    const g = (this.g = cv.getContext('webgl2', { alpha: true, antialias: true, depth: true })); this.n = strands; if (!g) return;
    const p = g.createProgram()!; for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.linkProgram(p); g.useProgram(p);
    for (const k of ['t', 'spin', 'rot', 'ar', 'hit', 'bass', 'gone', 'ptr', 'fit']) this.u[k] = g.getUniformLocation(p, k);
    const strip: number[] = []; for (let i = 0; i <= SEG; i++) strip.push(-.5, i / SEG, .5, i / SEG);
    const d: number[] = [], rgb = COLORS.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
    for (let i = 0; i < strands; i++) { const r = Math.random(), h = Math.pow(Math.random(), .82) * 1.045, arm = i % 9 < 2 ? (i % 9 ? 4 : 2) : 0, a = Math.random() * 6.2832, band = Math.sin(h * 11 + Math.sin(a * 2) * 1.4) * .5 + .5, k = rgb[Math.floor((band * .72 + Math.random() * .32) * rgb.length) % rgb.length]; d.push(a, arm ? arm + Math.random() * .99 : h, arm ? .16 + Math.random() * .2 : h > .78 ? .13 + Math.random() * .15 : .2 + Math.random() * .2 + (1 - h) * .1, r, ...k, .011 + Math.random() * .012); }
    const b = (x: number[]) => { g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(x), g.STATIC_DRAW); };
    b(strip); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); b(d); for (const [l, o] of [[1, 0], [2, 16]]) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, 4, g.FLOAT, false, 32, o); g.vertexAttribDivisor(l, 1); }
    g.enable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  }
  get ok() { return !!this.g; }
  draw(s: Dance) {
    const g = this.g; if (!g) return; const k = Math.min(devicePixelRatio, 1.5), w = this.cv.clientWidth * k | 0, h = this.cv.clientHeight * k | 0; if (!w) return; if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; g.viewport(0, 0, w, h); }
    const u = this.u; g.uniform1f(u.t, s.t); g.uniform1f(u.spin, s.spin); g.uniform1f(u.rot, s.rot); g.uniform1f(u.ar, w / h); g.uniform1f(u.hit, s.hit); g.uniform1f(u.bass, s.bass); g.uniform1f(u.gone, s.gone); g.uniform1f(u.fit, s.fit); g.uniform2f(u.ptr, s.px, s.py);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, (SEG + 1) * 2, this.n);
  }
}
