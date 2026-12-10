import { useEffect, useRef } from 'react';
import { useReducedMotion } from './motionPref';

/**
 * The hero's ink: a plume of ink spreading through still water, drawn by one fragment
 * shader (domain-warped noise) on a single full-bleed canvas. It is the same ink the theme
 * switch bleeds, so the site's one visual idea opens the page.
 *
 * - The pointer stirs it (the field is pushed away from the pointer and swirls round it);
 *   a click drops a ring of fresh ink.
 * - Colours are read from the theme's CSS custom properties, so it is ink on paper by day
 *   and a clay-edged smoke at night.
 * - Rendered at a reduced resolution (the plume is soft, so nobody sees the pixels), only
 *   while the hero is on screen and the tab is visible, and capped near 45 fps.
 * - Starts after the page is idle, so the name (the largest paint) never waits for it.
 * - With reduced motion one still frame is drawn; without WebGL the canvas stays empty and
 *   the plain ground shows.
 */

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform float uStir;
uniform vec3 uDrop;
uniform vec3 uGround;
uniform vec3 uInk;
uniform vec3 uAccent;
uniform float uLight;
uniform float uNarrow;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
float fbm(vec2 p){
  float v=0.,a=.5;
  mat2 r=mat2(.8,.6,-.6,.8);
  for(int i=0;i<5;i++){v+=a*noise(p);p=r*p*2.02+3.1;a*=.5;}
  return v;
}

void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  float aspect=uRes.x/uRes.y;
  vec2 p=vec2(uv.x*aspect,uv.y);
  vec2 m=vec2(uMouse.x*aspect,uMouse.y);

  // The pointer pushes the water aside and sets it turning.
  vec2 d=p-m;
  float near=exp(-dot(d,d)*7.);
  p+=normalize(d+1e-4)*near*.16*uStir;
  p+=vec2(-d.y,d.x)*near*.9*uStir;

  float t=uTime*.045;
  vec2 q=vec2(fbm(p*1.6+vec2(0.,t)),fbm(p*1.6+vec2(5.2,1.3)-t));
  vec2 r=vec2(fbm(p*1.6+3.6*q+vec2(1.7,9.2)+t*1.4),fbm(p*1.6+3.6*q+vec2(8.3,2.8)-t));
  float f=fbm(p*1.6+3.2*r);

  // Where the plume lives: a soft body to the right (below the text on phones),
  // thinning towards the reading side.
  vec2 c=mix(vec2(.74*aspect,.52),vec2(.78*aspect,.66),uNarrow);
  vec2 k=(vec2(uv.x*aspect,uv.y)-c)*vec2(.9,1.25);
  float body=exp(-dot(k,k)*mix(2.6,3.4,uNarrow));

  // A dropped ring of ink, spreading and fading.
  float age=uTime-uDrop.z;
  float ring=0.;
  if(age>0.&&age<5.){
    float rr=length(vec2(uv.x*aspect,uv.y)-vec2(uDrop.x*aspect,uDrop.y));
    float radius=.04+age*.11;
    ring=exp(-pow((rr-radius)*14.,2.))*(1.-age/5.)*(.6+.8*f);
    ring+=exp(-rr*rr*90.)*max(0.,1.-age/1.6);
  }

  float dens=smoothstep(.38,.92,f*(.35+body*1.25)+near*.12*uStir)+ring*.85;
  dens=clamp(dens,0.,1.);

  // Clay lives on the edges of the ink, where it thins into the water.
  float edge=smoothstep(.0,.35,dens)*(1.-smoothstep(.35,.85,dens));
  float filament=smoothstep(.55,.62,fbm(p*3.4+r*2.))*dens;

  vec3 col=uGround;
  col=mix(col,uInk,dens*mix(.55,.42,uLight));
  col=mix(col,uAccent,clamp(edge*mix(.85,.55,uLight)*(.5+r.x)+filament*.25,0.,1.)*mix(.7,.45,uLight));

  // Grain, so the ink reads as printed rather than rendered.
  col+=(hash(gl_FragCoord.xy+fract(uTime))-.5)*.035;
  gl_FragColor=vec4(col,1.);
}`;

type RGB = [number, number, number];

function cssColor(name: string): RGB {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const n = parseInt(value.replace('#', ''), 16);
  if (!/^#[0-9a-f]{6}$/i.test(value) || Number.isNaN(n)) return [0, 0, 0];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

/** Fraction of CSS pixels rendered: the plume is soft, so a quarter of the pixels is plenty. */
const SCALE = 0.5;
const FRAME_MS = 1000 / 45;

export function InkField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let disposed = false;
    let cleanup = () => undefined as void;

    const start = () => {
      if (disposed) return;
      const gl = canvas.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
      if (!gl) return;
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return;
      const program = gl.createProgram()!;
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
      gl.useProgram(program);

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const u = (name: string) => gl.getUniformLocation(program, name);
      const uRes = u('uRes');
      const uTime = u('uTime');
      const uMouse = u('uMouse');
      const uStir = u('uStir');
      const uDrop = u('uDrop');
      const uGround = u('uGround');
      const uInk = u('uInk');
      const uAccent = u('uAccent');
      const uLight = u('uLight');
      const uNarrow = u('uNarrow');

      const palette = () => {
        gl.uniform3fv(uGround, cssColor('--ground'));
        gl.uniform3fv(uInk, cssColor('--ink-field'));
        gl.uniform3fv(uAccent, cssColor('--field-accent'));
        gl.uniform1f(uLight, document.documentElement.dataset.theme === 'light' ? 1 : 0);
      };
      palette();

      const resize = () => {
        const w = Math.max(1, Math.round(canvas.clientWidth * SCALE));
        const h = Math.max(1, Math.round(canvas.clientHeight * SCALE));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(uRes, w, h);
        gl.uniform1f(uNarrow, canvas.clientWidth < 768 ? 1 : 0);
      };
      resize();

      // Pointer, eased so the water lags behind the hand.
      const target = { x: 0.7, y: 0.5, stir: 0 };
      const mouse = { x: 0.7, y: 0.5, stir: 0 };
      const t0 = performance.now() - 40_000 * Math.random();
      const now = () => (performance.now() - t0) / 1000;
      // The page opens with one drop falling into the plume (none with reduced motion).
      const narrow = canvas.clientWidth < 768;
      const drop = reduce ? { x: 0.5, y: 0.5, t: -100 } : { x: narrow ? 0.78 : 0.72, y: narrow ? 0.66 : 0.52, t: now() + 0.25 };

      const draw = () => {
        mouse.x += (target.x - mouse.x) * 0.06;
        mouse.y += (target.y - mouse.y) * 0.06;
        mouse.stir += (target.stir - mouse.stir) * 0.04;
        target.stir *= 0.985;
        gl.uniform1f(uTime, now());
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uStir, mouse.stir);
        gl.uniform3f(uDrop, drop.x, drop.y, drop.t);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      // A theme switch repaints at once, so the switch's "after" snapshot already shows the new ink.
      const themeWatch = new MutationObserver(() => {
        palette();
        draw();
      });
      themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

      if (reduce) {
        draw();
        const onResize = () => {
          resize();
          draw();
        };
        window.addEventListener('resize', onResize);
        cleanup = () => {
          window.removeEventListener('resize', onResize);
          themeWatch.disconnect();
        };
        canvas.dataset.ready = '';
        return;
      }

      let raf = 0;
      let last = 0;
      let visible = true;
      const loop = (time: number) => {
        raf = requestAnimationFrame(loop);
        if (time - last < FRAME_MS) return;
        last = time;
        draw();
      };
      const run = () => {
        cancelAnimationFrame(raf);
        if (visible && document.visibilityState === 'visible') raf = requestAnimationFrame(loop);
      };

      const io = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? true;
        run();
      });
      io.observe(canvas);

      const onMove = (event: PointerEvent) => {
        if (event.pointerType === 'touch') return;
        const box = canvas.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width;
        const y = 1 - (event.clientY - box.top) / box.height;
        const moved = Math.hypot(x - target.x, y - target.y);
        target.x = x;
        target.y = y;
        target.stir = Math.min(1, target.stir + moved * 2.2);
      };
      const onDown = (event: PointerEvent) => {
        const el = event.target as Element | null;
        if (el?.closest('a,button,input,textarea,select,label')) return;
        const box = canvas.getBoundingClientRect();
        if (event.clientY > box.bottom || event.clientY < box.top) return;
        drop.x = (event.clientX - box.left) / box.width;
        drop.y = 1 - (event.clientY - box.top) / box.height;
        drop.t = now();
      };
      const onVisibility = () => run();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerdown', onDown, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      run();
      canvas.dataset.ready = '';

      cleanup = () => {
        cancelAnimationFrame(raf);
        themeWatch.disconnect();
        io.disconnect();
        ro.disconnect();
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        document.removeEventListener('visibilitychange', onVisibility);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      };
    };

    const hasIdle = typeof window.requestIdleCallback === 'function';
    const idle = hasIdle ? window.requestIdleCallback(start, { timeout: 900 }) : setTimeout(start, 300);

    return () => {
      disposed = true;
      if (hasIdle) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle);
      cleanup();
    };
  }, [reduce]);

  return <canvas ref={ref} className="ink-field" aria-hidden="true" />;
}
