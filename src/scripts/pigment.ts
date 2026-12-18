// Pigmento líquido del hero: shader WebGL (fbm con deformación de dominio) con los colores de la propuesta.
// Se pausa fuera de pantalla y con «reducir movimiento»; al cambiar de propuesta hace una transición de color.
import { $, app, motionOK } from './util';

type RGB = [number, number, number];

function hex(v: string): RGB {
  v = v.trim().replace('#', '');
  if (v.length === 3) v = [...v].map((c) => c + c).join('');
  const n = parseInt(v, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const FS = `precision highp float;uniform vec2 r;uniform float t,n,fl;uniform vec2 m;uniform vec3 c0,c1,c2,c3,c4;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;mat2 R=mat2(.8,.6,-.6,.8);for(int i=0;i<5;i++){v+=a*no(p);p=R*p*2.02;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 asp=vec2(r.x/r.y,1.);vec2 p=uv*asp*1.7;
 vec2 d=(m-uv)*asp;float md=exp(-dot(d,d)*7.);
 vec2 q=vec2(fb(p+vec2(0.,t*.045)),fb(p+vec2(5.2,1.3)-t*.04))+md*.45;
 vec2 o=vec2(t*.02,-t*.015);float f=fb(p+2.4*q+o);float f2=fb(p+vec2(.008)+2.4*q+o);
 vec3 col=mix(c1,c2,smoothstep(.3,.72,f));col=mix(col,c3,smoothstep(.48,.86,q.x)*.8);
 col=mix(col,c4,smoothstep(.6,.82,f*q.y*1.7)*.6);
 col+=pow(clamp((f2-f)*55.+.5,0.,1.),5.)*.3;
 float w=n>.5?1.-smoothstep(.2,.42,uv.y):smoothstep(.34,.8,fl>.5?1.-uv.x:uv.x)*(1.-smoothstep(.84,1.,uv.y));
 w*=smoothstep(0.,.16,uv.y);col=mix(c0,col,w);col+=(h(gl_FragCoord.xy+fract(t))-.5)*.03;
 gl_FragColor=vec4(col,1.);}`;

export function initPigment() {
  const cv = $<HTMLCanvasElement>('pigment');
  if (!cv) return;
  const gl = cv.getContext('webgl', { antialias: false, alpha: false });
  const fail = () => cv.remove();
  if (!gl) return fail();

  const mk = (ty: number, src: string) => {
    const o = gl.createShader(ty)!;
    gl.shaderSource(o, src);
    gl.compileShader(o);
    return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
  };
  const vs = mk(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}');
  const fs = mk(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return fail();
  const pr = gl.createProgram()!;
  gl.attachShader(pr, vs);
  gl.attachShader(pr, fs);
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return fail();
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const al = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(al);
  gl.vertexAttribPointer(al, 2, gl.FLOAT, false, 0, 0);
  const U: Record<string, WebGLUniformLocation | null> = {};
  ['r', 't', 'n', 'fl', 'm', 'c0', 'c1', 'c2', 'c3', 'c4'].forEach((k) => (U[k] = gl.getUniformLocation(pr, k)));

  const root = document.documentElement;
  const read = (): RGB[] => {
    const cs = getComputedStyle(root);
    return ['--bg', '--blob', '--powder', '--band', '--lip'].map((v) => hex(cs.getPropertyValue(v)));
  };
  let cur = read(), from = cur, to = cur, k = 1, last = 0, tt = Math.random() * 40, vis = true, on = false, flip = 0;
  // Si la ilustración va a la izquierda (propuesta Pop), el color se concentra del otro lado.
  const art = document.querySelector('.hero .art');
  const side = () => { flip = art && getComputedStyle(art).order === '-1' ? 1 : 0; };
  side();
  const ms = { x: 0.72, y: 0.55, tx: 0.72, ty: 0.55 };

  function draw() {
    gl!.uniform2f(U.r, cv!.width, cv!.height);
    gl!.uniform1f(U.t, tt);
    gl!.uniform1f(U.n, cv!.clientWidth < 900 ? 1 : 0);
    gl!.uniform1f(U.fl, flip);
    gl!.uniform2f(U.m, ms.x, ms.y);
    cur.forEach((c, i) => gl!.uniform3fv(U['c' + i], c));
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }
  const size = () => {
    side();
    const s = Math.min(devicePixelRatio || 1, 1.5) * 0.5;
    cv.width = Math.max(1, (cv.clientWidth * s) | 0);
    cv.height = Math.max(1, (cv.clientHeight * s) | 0);
    gl.viewport(0, 0, cv.width, cv.height);
    draw();
  };
  function step(now: number) {
    const dt = Math.min(50, now - (last || now));
    last = now;
    if (k < 1) {
      k = Math.min(1, k + dt / 650);
      const e = 1 - Math.pow(1 - k, 3);
      cur = from.map((c, i) => c.map((v, j) => v + (to[i][j] - v) * e) as RGB);
    }
    if (motionOK()) { tt += dt / 1000; ms.x += (ms.tx - ms.x) * 0.05; ms.y += (ms.ty - ms.y) * 0.05; }
    draw();
    if (vis && !document.hidden && (motionOK() || k < 1)) requestAnimationFrame(step);
    else { last = 0; on = false; }
  }
  const go = () => { if (!on && vis && !document.hidden) { on = true; last = 0; requestAnimationFrame(step); } };

  new ResizeObserver(size).observe(cv);
  new IntersectionObserver((e) => { vis = e[0].isIntersecting; go(); }).observe(cv);
  document.addEventListener('visibilitychange', go);
  cv.parentElement?.addEventListener('pointermove', (e) => {
    const b = cv.getBoundingClientRect();
    ms.tx = (e.clientX - b.left) / b.width;
    ms.ty = 1 - (e.clientY - b.top) / b.height;
  }, { passive: true });
  go();
  app.recolor.push(() => { side(); from = cur.map((c) => c.slice() as RGB); to = read(); k = 0; go(); });
}
