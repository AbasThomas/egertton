/** The view from the stage: a drawn crowd under a rig of lights, holding up phones that spell a city. WebGL2, one canvas, three passes. */
const HEAD = `#version 300 es
precision highp float;uniform float t,ar,bass,hit,dusk;uniform vec3 top,low,beam;uniform vec2 spot;uniform vec4 wave[4];uniform float heat;
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
float push(vec2 p){float e=0.;for(int i=0;i<4;i++){float d=distance(p*vec2(1.,1.7),wave[i].xy*vec2(1.,1.7)),f=wave[i].z*1.9;e+=wave[i].w*smoothstep(.5,0.,abs(d-f))*exp(-wave[i].z*1.1);}return min(e,1.3);}`;
const QUAD = `#version 300 es
in vec2 q;out vec2 v;void main(){v=q;gl_Position=vec4(q,0,1);}`;
const SKY = HEAD + `
in vec2 v;out vec4 o;uniform float haze,park;
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h1(i.x+i.y*57.),b=h1(i.x+1.+i.y*57.),c=h1(i.x+(i.y+1.)*57.),d=h1(i.x+1.+(i.y+1.)*57.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){vec2 p=vec2(v.x*ar,v.y);
 if(haze<.5){float k=smoothstep(.3,1.05,p.y);vec3 c=mix(low,top,k);c+=beam*.10*exp(-pow((p.y-.42)*5.,2.));
  if(park>.01){float tr=.44+.07*n2(vec2(p.x*3.,1.))+.05*n2(vec2(p.x*9.,4.))+.02*n2(vec2(p.x*34.,7.));c=mix(c,vec3(.012,.016,.026),park*smoothstep(.006,-.006,p.y-tr));
   vec2 g=floor(p*70.);vec2 gf=fract(p*70.)-.5;float s=step(.986,h1(g.x*3.1+g.y*71.))*smoothstep(.55,.8,p.y)*smoothstep(.20,.06,length(gf));c+=park*dusk*s*.55*(.6+.4*sin(t*2.+g.x));}
  o=vec4(c,1);return;}
 vec3 c=vec3(0);float smoke=.55+.45*n2(p*2.3+vec2(t*.09,-t*.05))*n2(p*4.+vec2(-t*.07,t*.03))*2.;
 for(int i=0;i<7;i++){float f=float(i),x=(f-3.)/3.*ar*.92,a=(h1(f+2.)-.5)*.5+sin(t*(.33+.1*h1(f))+f*1.7)*.42;vec2 s=vec2(x,1.13),d=normalize(vec2(sin(a),-cos(a))),r=p-s;float y=dot(r,d),w=abs(dot(r,vec2(-d.y,d.x)));
  float b=smoothstep(.016+y*.085,0.,w)*exp(-y*1.05)*step(0.,y);c+=beam*b*(.34+bass*.55+hit*.7*step(.5,h1(f+floor(t*2.))));c+=beam*.006/(dot(r,r)+.004)*(.5+hit);}
 vec2 o0=vec2(0.,1.2),sp=spot,dd=normalize(sp-o0),rr=p-o0;float yy=dot(rr,dd),L=distance(sp,o0),ww=abs(dot(rr,vec2(-dd.y,dd.x)));
 c+=vec3(1.,.9,.72)*smoothstep(.02+yy*.15,0.,ww)*smoothstep(L+.1,L-.35,yy)*step(0.,yy)*.13;
 c*=smoke;float fl=smoothstep(-.52,-.7,p.y);o=vec4(c*(1.-fl),0.);o=mix(o,vec4(.016,.016,.022,1.),fl*.96);}`;
const BODY_V = HEAD + `
in vec2 q;in vec4 a;out vec2 v;flat out vec4 k;out float li,up;uniform float calm_;
void main(){vec2 b=a.xy;float s=a.z,e=push(b),z=a.w;float go=clamp(.10+heat*.9+e,0.,1.4);
 float beat=abs(sin(t*(4.6+heat*1.2)+z*1.1));b.y+=s*.15*go*mix(beat,1.,e*.35)*calm_;b.x+=s*.03*sin(t*1.5+z*6.28)*calm_;
 up=clamp(smoothstep(.45,1.,h1(z*13.7)+go*.62),0.,1.);
 vec2 d=(b-spot)*vec2(1.,1.35);li=exp(-dot(d,d)*11.);v=vec2(q.x*1.05,mix(-3.3,1.55,q.y*.5+.5));k=vec4(z,s,b.x,b.y);
 gl_Position=vec4((b.x+v.x*s*.15)/ar,b.y+v.y*s*.15,0,1);}`;
const BODY_F = HEAD + `
in vec2 v;flat in vec4 k;in float li,up;out vec4 o;uniform float white;
float cap(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
void main(){float z=k.x,s=k.y,px=.012+fwidth(v.x)*1.1+max(0.,s-.72)*.16;
 float L=step(.34,h1(z*7.1)),W=step(.55,h1(z*3.3)),lean=(h1(z*5.)-.5)*.16;vec2 p=v-vec2(lean*smoothstep(-.6,.6,v.y),0.);
 float head=length((p-vec2(0.,.36))*vec2(1.12,.92))-.27,hairy=h1(z*17.);float hair=hairy<.3?length(p-vec2(0.,.47))-.33:hairy<.55?max(length(p-vec2(0.,.42))-.29,-(p.y-.40)):hairy<.72?min(length(p-vec2(0.,.45))-.285,cap(p,vec2(-.24,.35),vec2(-.27,-.2),.07)):max(length(p-vec2(0.,.4))-.275,-(p.y-.46));
 vec2 b=abs(p-vec2(0.,-2.05))-vec2(.30,1.72);float body=length(max(b,0.))+min(max(b.x,b.y),0.)-.22;body=min(body,cap(p,vec2(0.,.1),vec2(0.,-.25),.15));{vec2 q=vec2(abs(p.x),p.y);float yoke=cap(q,vec2(.08,-.16),vec2(.42,-.30),.13);body=min(body,yoke);}
 vec2 hl=mix(vec2(-.58,-1.1),vec2(-.5+lean,1.22),up*L),hr=mix(vec2(.58,-1.1),vec2(.46+lean,1.3),up*max(W,1.-L));
 float arm=min(cap(p,vec2(-.44,-.5),mix(vec2(-.66,-.9),vec2(-.62,.3),up*L),.1),cap(p,mix(vec2(-.66,-.9),vec2(-.62,.3),up*L),hl,.085)),am2=min(cap(p,vec2(.44,-.5),mix(vec2(.66,-.9),vec2(.6,.34),up*max(W,1.-L)),.1),cap(p,mix(vec2(.66,-.9),vec2(.6,.34),up*max(W,1.-L)),hr,.085));arm=min(arm,am2);
 float all_=min(min(head,hair),min(body,arm)),al=smoothstep(px,-px,all_);if(al<.01)discard;
 vec3 skin=mix(vec3(.20,.105,.06),vec3(.46,.27,.16),h1(z*29.));float c=h1(z*41.);
 vec3 cloth=c<.24?vec3(.62,.05,.07):c<.40?vec3(.86,.83,.75):c<.54?vec3(.10,.22,.70):c<.64?vec3(.88,.60,.07):c<.70?vec3(.70,.20,.55):vec3(.07,.075,.10);cloth=mix(cloth,vec3(.93,.94,.97)*(.88+.12*c),white*step(.05,h1(z*9.)));
 vec3 m=cloth;if(arm<px)m=mix(m,skin,smoothstep(-.35,-.2,v.y));if(head<px)m=skin;if(hair<px)m=vec3(.03,.024,.022)+(h1(z*51.)>.93?vec3(.55,.3,.03):vec3(0));
 float rim=smoothstep(-.13,.0,all_)*smoothstep(-.9,.9,v.y),form=.62+.38*smoothstep(.34,-.2,abs(p.x-.1));
 float far=smoothstep(.75,.16,s);vec3 amb=mix(low,beam,.45)*(.26+.3*bass+.22*hit)+white*.34*(.55+.45*smoothstep(.1,.7,s));
 vec3 r=m*amb*form+m*vec3(1.25,1.08,.84)*li*1.35*form+beam*rim*(.20+.5*hit+.25*bass)*(.35+.65*far)+rim*li*vec3(.5,.42,.3);
 r=mix(r,low*.75+beam*.05,far*.62);r*=1.-white*.5*smoothstep(.85,.3,s)*(1.-li*.6);r*=mix(1.,.16,smoothstep(-.38,-.68,k.w+v.y*s*.15));o=vec4(r*al,al);}`;
const PHONE_V = HEAD + `
in vec4 a;in vec2 w;out float b,sz;uniform vec3 lit;uniform float px,calm_;
void main(){vec2 p=a.xy;float s=a.z,z=a.w,g=w.x<-.5?.5:lit[int(w.x)],on=w.x<-.5?step(.35,h1(z*3.+floor(t*.25+z))):smoothstep(0.,.16,g*1.3-w.y*1.1-h1(z*77.)*.12);
 p+=vec2(.006*sin(t*1.5+p.x*2.5),.004*sin(t*2.3+z*6.28)+push(p)*.03)*calm_;b=on*(.72+.28*h1(z*19.)+.18*sin(t*3.+z*40.)*calm_+push(p)*.9+hit*.25)*(w.x<-.5?.55:1.);sz=w.x<-.5?.7:1.;
 gl_Position=vec4(p.x/ar,p.y,0,1);gl_PointSize=b<.02?0.:px*(.55+s*.65)*sz*(1.+push(p)*.35);}`;
const PHONE_F = HEAD + `
in float b,sz;out vec4 o;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),c=smoothstep(.30,.16,r),g=pow(max(0.,1.-r),2.6)*.55,x=max(0.,1.-abs(p.y)*22.)*max(0.,1.-abs(p.x))*.35;vec3 k=vec3(1.,.965,.88)*c+mix(vec3(.75,.85,1.),beam,.35)*(g+x);o=vec4(k*b,0.);}`;

export interface Mood { top: number[]; low: number[]; beam: number[]; white: number; park: number }
export interface Look extends Mood { t: number; bass: number; hit: number; heat: number; dusk: number; spot: [number, number]; lit: number[]; waves: number[][]; still: boolean }
const mix = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k);
export const blend = (a: Mood, b: Mood, k: number): Mood => ({ top: mix(a.top, b.top, k), low: mix(a.low, b.low, k), beam: mix(a.beam, b.beam, k), white: a.white + (b.white - a.white) * k, park: a.park + (b.park - a.park) * k });
/** Camera: where the far edge of the crowd sits, and how steeply the floor falls toward the stage. */
const H = .64, K = 1.18;

export class Crowd {
  private g: WebGL2RenderingContext | null; private ps: { p: WebGLProgram; u: (n: string) => WebGLUniformLocation | null }[] = []; private vao: WebGLVertexArrayObject[] = []; private buf: WebGLBuffer[] = []; private n = 0; private dots = 0; ar = 1; private pitch = 8;
  constructor(private cv: HTMLCanvasElement, private words: string[]) {
    const g = (this.g = cv.getContext('webgl2', { alpha: false, antialias: false })); if (!g) return;
    for (const [v, f] of [[QUAD, SKY], [BODY_V, BODY_F], [PHONE_V, PHONE_F]]) {
      const p = g.createProgram()!; for (const [k, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]] as const) { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(x)); g.attachShader(p, x); }
      g.linkProgram(p); const m = new Map<string, WebGLUniformLocation | null>(); this.ps.push({ p, u: n => { if (!m.has(n)) m.set(n, g.getUniformLocation(p, n)); return m.get(n)!; } });
    }
    for (let i = 0; i < 3; i++) { this.vao.push(g.createVertexArray()!); this.buf.push(g.createBuffer()!); }
    const quad = g.createBuffer(); for (const i of [0, 1]) { g.bindVertexArray(this.vao[i]); g.bindBuffer(g.ARRAY_BUFFER, quad); if (!i) g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); this.at(i, 'q', 2, 0, 0, 0); }
    g.bindVertexArray(this.vao[1]); g.bindBuffer(g.ARRAY_BUFFER, this.buf[1]); this.at(1, 'a', 4, 0, 0, 1);
    g.bindVertexArray(this.vao[2]); g.bindBuffer(g.ARRAY_BUFFER, this.buf[2]); this.at(2, 'a', 4, 24, 0, 0); this.at(2, 'w', 2, 24, 16, 0);
  }
  get ok() { return !!this.g; }
  private at(i: number, name: string, n: number, stride: number, off: number, div: number) { const g = this.g!, l = g.getAttribLocation(this.ps[i].p, name); g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, stride, off); if (div) g.vertexAttribDivisor(l, div); }
  /** Seat everybody for this screen. cy: middle of the word, maxH: its tallest, both in half-heights. */
  seat(w: number, h: number, cy: number, maxH: number) {
    const g = this.g; if (!g) return; const ar = (this.ar = w / h), folk: number[] = [], lamps: number[] = [], R = Math.random;
    for (let z = 5.4; z > .80; z -= z > 2.4 ? .2 : .15) { const s = 1 / z, step = .25 * s, n = Math.ceil(ar / step) + 1; for (let i = -n; i <= n; i++) folk.push((i + (R() - .5) * .55 + (z * 7 % 1)) * step, H - K * s + (R() - .5) * .05 * s, s * (.9 + R() * .2), R()); }
    this.n = folk.length / 4; g.bindBuffer(g.ARRAY_BUFFER, this.buf[1]); g.bufferData(g.ARRAY_BUFFER, new Float32Array(folk), g.STATIC_DRAW);
    const c = document.createElement('canvas'), W = (c.width = 1200), F = 300, x = c.getContext('2d', { willReadFrequently: true })!; c.height = 400; this.pitch = Math.max(4.7, Math.min(11.5, Math.min(w * .9, 1180) / 82));
    this.words.forEach((word, k) => {
      x.clearRect(0, 0, W, 400); x.font = `850 ${F}px 'Anybody Variable',sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; const m = x.measureText(word), tw = m.width, up = m.actualBoundingBoxAscent; x.save(); const fitW = Math.min(1, (W - 20) / tw); x.translate(W / 2, 350); x.scale(fitW, 1); x.fillText(word, 0, 0); x.restore();
      const d = x.getImageData(0, 0, W, 400).data, wide = Math.min(tw, W - 20), k0 = Math.min(Math.min(w * .9, 1180) / wide, maxH * h / 2 / up), sx = k0, hh = up * k0, step = this.pitch, loose = step < 7 ? .3 : .5;
      for (let yy = -hh / 2; yy <= hh / 2; yy += step) for (let xx = -wide * sx / 2; xx <= wide * sx / 2; xx += step) {
        const jx = xx + (R() - .5) * step * loose, jy = yy + (R() - .5) * step * loose, u = Math.round(W / 2 + jx / sx), v = Math.round(350 - up / 2 + jy / k0); if (u < 0 || u >= W || v < 0 || v >= 400 || d[(v * W + u) * 4 + 3] < 128) continue;
        const Y = cy - jy / (h / 2); lamps.push(jx / (h / 2), Y, (H - Y + .12) / K, R(), k, (jx + wide * sx / 2) / (wide * sx));
      }
    });
    for (let i = 0; i < 46; i++) { const s = 1 / (1.1 + R() * 3.8); lamps.push((R() * 2 - 1) * ar, H - K * s + .2 * s, s, R(), -1, 0); }
    this.dots = lamps.length / 6; g.bindBuffer(g.ARRAY_BUFFER, this.buf[2]); g.bufferData(g.ARRAY_BUFFER, new Float32Array(lamps), g.STATIC_DRAW);
  }
  draw(s: Look, q: number) {
    const g = this.g; if (!g || g.isContextLost()) return; const d = Math.min(devicePixelRatio, 1.5) * q, w = this.cv.clientWidth * d | 0, h = this.cv.clientHeight * d | 0; if (!w || !h) return; if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } g.viewport(0, 0, w, h);
    const use = (i: number) => { const { p, u } = this.ps[i]; g.useProgram(p); g.bindVertexArray(this.vao[i]); for (const n of ['t', 'bass', 'hit', 'heat', 'dusk', 'white', 'park'] as const) g.uniform1f(u(n), s[n]); g.uniform1f(u('ar'), this.ar); g.uniform1f(u('calm_'), s.still ? 0 : 1); g.uniform3fv(u('top'), s.top); g.uniform3fv(u('low'), s.low); g.uniform3fv(u('beam'), s.beam); g.uniform2f(u('spot'), ...s.spot); g.uniform4fv(u('wave'), s.waves.flat()); return u; };
    g.disable(g.BLEND); let u = use(0); g.uniform1f(u('haze'), 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    use(1); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, this.n);
    u = use(0); g.uniform1f(u('haze'), 1); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    u = use(2); g.uniform3fv(u('lit'), s.lit); g.uniform1f(u('px'), this.pitch * (this.pitch < 7 ? 3.1 : 2.5) * d); g.blendFunc(g.ONE, g.ONE); g.drawArrays(g.POINTS, 0, this.dots);
  }
}
