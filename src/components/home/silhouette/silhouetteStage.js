/*
 * The engine behind the home page's silhouette story (SilhouetteStory.jsx).
 * No libraries. mountSilhouette(root, items) brings an element with class
 * "ss" to life and returns a clean-up function.
 *
 * The section is pinned while the page scrolls past it: scrolling (or
 * dragging sideways) turns the arches like a carousel, and one length of
 * cloth, drawn live with WebGL, runs through them in the colour of the
 * outfit in front. Without WebGL the arches still turn, with no cloth.
 */
const FRAG = `precision highp float;
uniform vec2 R; uniform float T, D; uniform vec3 C, G; uniform float Y;
float mid(float x){ return Y + .052*sin(x*1.9+T*.42) + .030*sin(x*3.7-T*.31+1.3); }
float wid(float x){ return .108 + .034*sin(x*2.3-T*.27+.6) + .016*sin(x*5.1+T*.36); }
float fold(vec2 q){                     /* cloth height: long folds that slide and bend */
  float x=q.x, v=q.y + .22*sin(x*2.1+T*.38) + .10*sin(x*4.4-T*.5);
  return .55*sin(v*4.6+x*1.7+sin(x*1.3+T*.22)*1.5) + .26*sin(v*9.5-x*2.6+T*.33) + .10*sin(v*17.+x*5.2) + .05*sin(x*11.+v*6.-T*.6);
}
float dia(vec2 p){ return abs(p.x)+abs(p.y); }
void main(){
  vec2 p=gl_FragCoord.xy/R.y; float x=p.x;
  float s=(p.y+.030-mid(x-.012))/wid(x-.012);          /* soft shadow on the wall */
  float sh=.26*(1.-smoothstep(.62,1.25,abs(s)));
  float v=(p.y-mid(x))/wid(x), e=2.2/(R.y*wid(x));
  float a=1.-smoothstep(1.-e,1.,abs(v));
  if(a<=0.){ gl_FragColor=vec4(vec3(.16,.05,.05)*sh,sh); return; }
  vec2 q=vec2(x,v); float h=.02, f=fold(q);
  vec3 n=normalize(vec3((f-fold(q+vec2(h,0.)))*1.0,(f-fold(q+vec2(0.,h)))*.55,h*3.1));
  vec3 l=normalize(vec3(-.45,.62,.70)); float d=max(0.,dot(n,l));
  float sp=pow(max(0.,dot(reflect(-l,n),vec3(0.,0.,1.))),18.);
  float u=x*9.+D*.35;                                   /* the print travels as you move */
  vec3 col=C*(.30+.92*d)+mix(C,vec3(1.),.55)*sp*.42;
  vec2 g=vec2(fract(u*.5+.5*step(.5,fract(v*1.5)))-.5,fract(v*3.)-.5);
  float bt=1.-smoothstep(.13,.17,dia(g*vec2(1.,.9))); bt*=smoothstep(.05,.08,dia(g)); bt*=1.-step(.74,abs(v));
  float av=abs(v), bd=smoothstep(.80,.815,av);
  float tri=step(abs(fract(u*1.6)-.5)*2.,1.-clamp((av-.80)/.13,0.,1.));
  float zar=bd*(.62+.38*tri); zar=max(zar,smoothstep(.755,.765,av)*(1.-smoothstep(.778,.788,av)));
  vec3 gold=G*(.42+.85*d)+vec3(1.,.90,.66)*sp*.9; gold*=.90+.10*sin(gl_FragCoord.x*1.7);
  col=mix(col,gold,clamp(max(zar,bt*.85),0.,1.));
  gl_FragColor=vec4(col*a+vec3(.16,.05,.05)*sh*(1.-a),a+sh*(1.-a));
}`;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

/** The cloth: a full-screen WebGL triangle, or null where WebGL is missing. */
function makeCloth(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) return null;
  const shader = (type, source) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram();
  gl.attachShader(
    program,
    shader(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'),
  );
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const U = {};
  for (const k of 'RTDCGY') U[k] = gl.getUniformLocation(program, k);
  return (t, shift, col, y) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform1f(U.T, t);
    gl.uniform1f(U.D, shift);
    gl.uniform1f(U.Y, y);
    gl.uniform3f(U.C, ...col);
    gl.uniform3f(U.G, 0.86, 0.62, 0.28);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

/** items: [{ colour: '#rrggbb' }, ...], one per arch, in the order they are drawn. */
export function mountSilhouette(root, items) {
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const pin = $('.ss-pin');
  const stage = $('.ss-stage');
  const head = $('.ss-head');
  const cards = $$('.ss-card');
  const imgs = $$('.ss-arch img');
  const names = $$('.ss-names span');
  const info = $$('.ss-info > div');
  const dots = $$('.ss-dots button');
  const back = $('.ss-back');
  const front = $('.ss-front');
  const n = items.length;
  if (!n || cards.length !== n) return () => {};

  const fx = front.getContext('2d');
  const cloth = makeCloth(back);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cols = items.map((i) => rgb(i.colour));
  const col = [...cols[0]];
  const INTRO = 0.6;
  root.style.height = `${100 + (n - 1 + INTRO) * 75}vh`;
  let pos = 0;
  let open = 0;
  let cur = -1;
  let raf = 0;
  let last = 0;
  let q = 0.75; // drawing scale of the cloth; lowered on a slow phone
  let slow = 0;
  let cnt = 0;
  let drag = null;
  let moved = false;
  let seen = true;

  const range = () => root.offsetHeight - pin.offsetHeight;
  const top = () => root.getBoundingClientRect().top + window.scrollY;
  const goTo = (i, smooth = true) =>
    window.scrollTo({
      top: top() + ((INTRO + clamp(i, 0, n - 1)) / (n - 1 + INTRO)) * range(),
      behavior: smooth && !still ? 'smooth' : 'auto',
    });

  const off = [];
  const on = (el, ev, fn, o) => {
    el.addEventListener(ev, fn, o);
    off.push(() => el.removeEventListener(ev, fn, o));
  };

  function target() {
    const r = root.getBoundingClientRect();
    const s = clamp(-r.top / Math.max(1, range())) * (n - 1 + INTRO);
    return { at: clamp(s - INTRO, 0, n - 1), open: ease(0, INTRO, s + 0.12) };
  }

  dots.forEach((d, i) => on(d, 'click', () => goTo(i)));
  cards.forEach((c, i) =>
    on(c, 'click', () => {
      if (!moved) goTo(i);
    }),
  );
  on(stage, 'pointerdown', (e) => {
    drag = { x: e.clientX, y: window.scrollY };
    moved = false;
  });
  on(window, 'pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) moved = true;
    if (moved)
      window.scrollTo({
        top: drag.y - (dx / (window.innerWidth * 0.34)) * (range() / (n - 1 + INTRO)),
        behavior: 'auto',
      });
  });
  on(window, 'pointerup', () => {
    if (drag && moved) goTo(Math.round(target().at));
    drag = null;
  });
  on(window, 'pointercancel', () => {
    drag = null;
  });

  /* distance from the middle, wrapped so both sides are always full */
  const near = (j) => {
    const d = j - pos;
    return n < 4 ? d : ((((d + n / 2) % n) + n) % n) - n / 2;
  };

  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (!seen) {
      last = t;
      return;
    }
    const ms = Math.min(100, t - last);
    last = t;
    if (ms > 0) {
      slow += ms;
      cnt += 1;
      if (cnt === 40) {
        if (slow / cnt > 24 && q > 0.4) q *= 0.8;
        slow = 0;
        cnt = 0;
      }
    }
    const g = target();
    const k = still ? 1 : 1 - 0.88 ** (ms / 16);
    pos += (g.at - pos) * k;
    open += (g.open - open) * k;
    const W = pin.clientWidth;
    const H = pin.clientHeight;
    const small = W < 800;
    const cw = cards[0].offsetWidth;
    const gap = small ? cw * 0.86 : Math.max(cw * 1.02, W * 0.205);
    const i = Math.round(pos);
    if (i !== cur) {
      cur = i;
      root.style.setProperty('--ss-c', items[i].colour);
      info.forEach((e, j) => e.classList.toggle('on', j === i));
      dots.forEach((e, j) =>
        j === i ? e.setAttribute('aria-current', 'true') : e.removeAttribute('aria-current'),
      );
    }
    head.style.opacity = String(1 - ease(0.15, 0.6, open));
    cards.forEach((c, j) => {
      const d = near(j);
      const ad = Math.abs(d);
      const sd = Math.sign(d) * Math.min(1, ad) + (d - Math.sign(d) * Math.min(1, ad)) * 0.82;
      const x = sd * gap * open;
      const close = Math.min(1, ad);
      c.style.transform = `translateX(-50%) translate3d(${x}px,0,${-close * 170 - Math.max(0, ad - 1) * 90}px) rotateY(${-clamp(d, -1.6, 1.6) * 24 * open}deg) scale(${1 - close * 0.1})`;
      c.style.opacity = String(n < 4 ? 1 : 1 - ease(n / 2 - 0.5, n / 2 - 0.08, ad));
      c.style.zIndex = String(50 - Math.round(ad * 10));
      c.style.setProperty('--dim', String(clamp(ad * 0.2, 0, 0.5)));
      c.style.setProperty('--on', String(1 - ease(0.1, 0.6, ad)));
      imgs[j].style.transform = `translateX(${clamp(d, -2, 2) * -3.6}%)`;
      names[j].style.opacity = String((1 - ease(0.1, 0.48, ad)) * ease(0.45, 0.95, open));
      names[j].style.transform = `translateX(${d * 46}vw)`;
    });
    if (!cloth) return;
    const w = Math.round(W * q);
    const h = Math.round(H * q);
    if (back.width !== w || back.height !== h) {
      back.width = w;
      front.width = w;
      back.height = h;
      front.height = h;
    }
    /* the cloth takes the colour of the outfit in front */
    const a = Math.floor(pos);
    const b = Math.min(n - 1, a + 1);
    const u = ease(0.2, 0.8, pos - a);
    for (let c = 0; c < 3; c += 1) col[c] = cols[a][c] * (1 - u) + cols[b][c] * u;
    cloth(still ? 3 : (t / 1000) % 3000, pos * 6, col, small ? 0.385 : 0.235);
    /* weave: over the neighbours, behind the outfit in the middle */
    fx.clearRect(0, 0, w, h);
    const box = pin.getBoundingClientRect();
    const span = cards.map((c, j) => {
      const r = c.getBoundingClientRect();
      return {
        l: r.left - box.left,
        r: r.right - box.left,
        t: r.top - box.top,
        b: r.bottom - box.top,
        d: Math.abs(near(j)),
      };
    });
    for (const s of span) {
      const over = ease(0.45, 0.95, s.d) * (1 - ease(1.45, 1.95, s.d)) * ease(0.6, 1, open);
      if (over < 0.01) continue;
      let l = s.l - 3;
      let r = s.r + 3;
      // never cross a nearer arch
      for (const o of span)
        if (o.d < s.d) {
          if (o.l < r && o.l > l) r = o.l - 12;
          if (o.r > l && o.r < r) l = o.r + 12;
        }
      l = Math.max(0, l * q);
      r = Math.min(w, r * q);
      if (r - l < 1) continue;
      fx.globalAlpha = over;
      const y = Math.max(0, s.t * q);
      const bh = Math.min(h, s.b * q) - y;
      if (bh > 1) fx.drawImage(back, l, y, r - l, bh, l, y, r - l, bh);
    }
  }

  // Off screen the loop idles (no drawing), so it costs nothing.
  const io = new IntersectionObserver(
    (entries) => {
      seen = entries[0].isIntersecting;
    },
    { rootMargin: '100px' },
  );
  io.observe(root);
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    off.forEach((f) => f());
    root.style.height = '';
  };
}
