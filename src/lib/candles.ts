/** Three candles on his desk, drawn in one shader: wax that glows from inside, a flame that leans, smoke when it goes out. */
const VS = `#version 300 es
in vec2 q; void main(){ gl_Position=vec4(q,0,1); }`;
const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 res; uniform float t; uniform vec4 K[3]; uniform vec3 S; // K: x,y of wick (0..1, y up), half width, lit
float h1(float n){return fract(sin(n)*43758.5453);} float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h1(i),h1(i+1.),f);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(h1(n),h1(n+1.),f.x),mix(h1(n+57.),h1(n+58.),f.x),f.y);}
void main(){
  vec2 f=gl_FragCoord.xy/res.y; float ar=res.x/res.y; vec3 c=vec3(0.); float a=0.;
  for(int i=0;i<3;i++){ vec4 k=K[i]; float id=float(i); vec2 p=f-vec2(k.x*ar,k.y); float w=k.z, lit=k.w;
    float fl=lit*(.9+.1*n1(t*9.+id*7.)); 
    // wax
    float rim=-.022+.006*cos(p.x/w*2.6)+.004*n1(p.x*160.+id*9.), run=w*(1.+.07*n1(p.y*24.+id*5.)+.1*smoothstep(.0,.9,n1(p.x/w*3.+id*11.))*smoothstep(-.16,-.03,p.y));
    float e=smoothstep(.0016,-.0016,abs(p.x)-run)*smoothstep(.0016,-.0016,p.y-rim); float u=p.x/run, cyl=sqrt(max(0.,1.-u*u)), down=rim-p.y;
    vec3 wax=vec3(.20,.155,.11)*(.25+.75*cyl)*(.12+.2*fl)+vec3(1.,.52,.2)*fl*(exp(-down*15.)*.85+exp(-down*60.)*.5)*(.35+.65*cyl);
    float fade=smoothstep(.34,.05,down); wax*=mix(.25,1.,fade); float ea=e*mix(.55,1.,fade); c=mix(c,wax,ea); a=mix(a,1.,ea);
    // wick
    float wi=smoothstep(.0022,.0008,abs(p.x-.002*sin(p.y*90.)))*step(-.024,p.y)*step(p.y,.004); c=mix(c,vec3(.03)+vec3(1.,.35,.1)*fl*.7*smoothstep(-.006,.004,p.y),wi); a=max(a,wi);
    // flame
    float H=.088*(.75+.25*lit)*(.94+.1*n1(t*6.+id*3.)), y=(p.y+.006)/H; float lean=(n1(t*1.7+id*13.)-.5)*.026+(n2(vec2(y*1.6-t*2.6,id*4.))-.5)*.012;
    float x=p.x-lean*y*y; float wd=.0135*pow(clamp(y,0.,1.),.42)*pow(clamp(1.-y,0.,1.),.72)*2.05; float d=abs(x)-wd; float body=smoothstep(.0028,-.0042,d)*step(0.,y)*step(y,1.)*smoothstep(.05,.5,lit);
    vec3 fc=mix(vec3(1.,.47,.1),vec3(1.,.93,.7),smoothstep(0.,-.0075,d)); fc=mix(vec3(.16,.3,.95)*.55,fc,smoothstep(.02,.3,y)); c=c*(1.-body*.9)+fc*body*1.15; a=max(a,body*.92);
    // halo
    float g=length((p-vec2(0.,.035))*vec2(1.,.82)); c+=vec3(1.,.5,.17)*fl*(.018/(g*6.+.05)*smoothstep(.5,.0,g)+.05*exp(-g*9.));
    // smoke
    float sm=S[i]; if(sm>0.&&sm<1.){ float yy=p.y/.34; float dr=(n2(vec2(yy*3.-t*.7,id*9.+2.))-.5)*.09*yy; float s=smoothstep(.006+.03*yy,.0,abs(p.x-dr))*step(0.,yy)*smoothstep(sm*1.5,sm*1.1-.25,yy)*(1.-yy)*(1.-sm); c+=vec3(.42,.43,.46)*max(s,0.)*.6; a=max(a,max(s,0.)*.25); }
  }
  o=vec4(c,clamp(a,0.,1.));
}`;
export interface Candle { x: number; y: number; w: number; lit: number; smoke: number }
export class Candles {
  private g: WebGL2RenderingContext | null; private u: Record<string, WebGLUniformLocation | null> = {};
  constructor(private cv: HTMLCanvasElement, public list: Candle[]) {
    const g = (this.g = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false })); if (!g) return;
    const p = g.createProgram()!; for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) console.warn(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.linkProgram(p); g.useProgram(p);
    const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); const q = g.getAttribLocation(p, 'q'); g.enableVertexAttribArray(q); g.vertexAttribPointer(q, 2, g.FLOAT, false, 0, 0);
    for (const n of ['res', 't', 'K', 'S']) this.u[n] = g.getUniformLocation(p, n);
  }
  draw(t: number) {
    const g = this.g; if (!g) return; const k = Math.min(devicePixelRatio, 1.25), w = this.cv.clientWidth * k | 0, h = this.cv.clientHeight * k | 0; if (!w) return; if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; g.viewport(0, 0, w, h); }
    g.uniform2f(this.u.res, w, h); g.uniform1f(this.u.t, t % 1000); g.uniform4fv(this.u.K, this.list.flatMap(c => [c.x, 1 - c.y, c.w, c.lit])); g.uniform3fv(this.u.S, this.list.map(c => c.smoke)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
}
