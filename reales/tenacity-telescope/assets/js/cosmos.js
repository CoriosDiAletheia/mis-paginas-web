/* Tenacity Telescope · el cosmos detrás de toda la página (WebGL, sin librerías).
   El scroll es el viaje: la Vía Láctea gira, las estrellas se estiran con la velocidad
   y cada sección tiene su astro girando con mapas reales de la NASA (créditos en LEEME.md).
   Sin WebGL queda un cielo estrellado en CSS; con «reducir movimiento» nada se mueve solo. */
(() => {
  const root = document.documentElement;
  const cv = document.getElementById('cosmos');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) { root.classList.add('no-gl'); return; }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width:759px)').matches; // mismo corte que la precarga en index.html
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  /* ---------- sombreadores ---------- */
  const QUAD = 'attribute vec2 a;uniform vec2 uC,uR;varying vec2 v;void main(){v=a;gl_Position=vec4(uC+a*uR,0.,1.);}';
  const PREC = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  const SKY = PREC + `varying vec2 v;uniform sampler2D uT;uniform vec2 uF;uniform mat3 uM;uniform float uK;
    void main(){vec3 d=normalize(uM*vec3(v*uF,-1.));
      vec2 uv=vec2(atan(d.x,-d.z)/6.28318+.5,.5-asin(clamp(d.y,-1.,1.))/3.14159);
      vec3 c=texture2D(uT,uv).rgb;c=c*c*vec3(1.05,.95,.98);c=c/(1.+c*1.6);
      gl_FragColor=vec4(vec3(.022,.018,.026)+c*uK,1.);}`;
  const STARV = `attribute vec4 a;attribute vec2 b;uniform float uCam,uStreak,uPx,uTime,uA;uniform vec2 uLook;varying vec4 c;
    void main(){float z=fract(a.z-uCam)*.97+.03;float zt=z+uStreak*b.x;
      vec2 p=(a.xy*1.12-uLook*(1.-z)*.05)/zt;
      float f=smoothstep(1.,.72,z)*smoothstep(.03,.12,z);
      float tw=.8+.2*sin(uTime*(1.+a.w*3.)+a.w*40.);
      gl_Position=vec4(p,0.,1.);gl_PointSize=clamp(uPx*(1.15+a.w*2.2)/(z*1.3+.2),1.6,uPx*7.);
      vec3 t=mix(vec3(1.,.84,.68),vec3(.82,.88,1.),fract(a.w*7.3));
      c=vec4(t,f*uA*tw*(.62+a.w*.6)*(1.-b.x));}`;
  const STARP = PREC + 'varying vec4 c;uniform float uLine;void main(){float k=1.;if(uLine<.5){float d=length(gl_PointCoord-.5)*2.;k=smoothstep(1.,.0,d);k*=k;}gl_FragColor=vec4(c.rgb*c.a*k,0.);}';
  const NOISE = `float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
      return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const HEAD = PREC + `varying vec2 v;uniform sampler2D uT;uniform float uSpin,uTilt,uPitch,uA,uE,uPx,uTime,uSoft;uniform vec3 uL,uAtm;uniform float uBump;
    vec2 eq(vec3 n){return vec2(fract(atan(n.x,n.z)/6.28318+.5+uSpin),.5-asin(clamp(n.y,-1.,1.))/3.14159);}
    vec3 tilt(vec3 n){float s=sin(uTilt),c=cos(uTilt);n=vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z);s=sin(uPitch);c=cos(uPitch);return vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);}`;
  // planetas y Luna: esfera con mapa real, terminador, relieve y borde de atmósfera
  const PLANET = HEAD + `void main(){vec2 p=v*uE;float r=length(p);float aa=uPx*1.5;
      float day=dot(normalize(vec3(p,.001)),uL);
      vec3 glow=uAtm*exp(-max(r-1.,0.)*9.)*smoothstep(-.35,.9,day)*smoothstep(1.-aa*2.,1.,r)*.55*smoothstep(uE,1.02,r);
      float m=1.-smoothstep(1.-aa,1.,r);
      vec3 col=vec3(0.);
      if(r<1.){vec3 n=vec3(p,sqrt(1.-r*r));vec3 q=tilt(n);vec2 uv=eq(q);vec3 t=texture2D(uT,uv).rgb;
        float b=0.;if(uBump>0.){vec3 q2=tilt(normalize(n+uL*.012));b=(dot(t,vec3(.33))-dot(texture2D(uT,eq(q2)).rgb,vec3(.33)))*uBump;}
        float l=dot(n,uL);float lit=smoothstep(-.06,.5,l+b*.5)*(1.+b);
        t=t*t*1.25;col=t*(lit+.012)+uAtm*pow(1.-n.z,3.2)*smoothstep(-.15,.6,l)*.75;}
      gl_FragColor=vec4((col*m+glow)*uA,m*uA);}`;
  // Sol: foto del observatorio SDO envuelta en la esfera, con plasma y corona
  const SUN = HEAD + NOISE + `uniform float uDim;
    vec3 ramp(float x){vec3 a=vec3(.10,.018,.008),b=vec3(.62,.17,.045),c=vec3(.95,.42,.16),d=vec3(1.,.74,.42);
      return x<.36?mix(a,b,x/.36):x<.7?mix(b,c,(x-.36)/.34):mix(c,d,(x-.7)/.3);}
    void main(){vec2 p=v*uE;float r=length(p);float aa=uPx*1.5+uSoft*.22;
      float m=1.-smoothstep(1.-aa,1.+uSoft*.1,r);vec3 col=vec3(0.);
      if(r<1.1){float rr=min(r,.999);vec3 n=vec3(p*(rr/max(r,.001)),sqrt(1.-rr*rr));vec3 q=tilt(n);
        float w=n3(q*7.+uTime*.12),w2=n3(q*16.-uTime*.2);
        vec2 uv=eq(normalize(q+(vec3(w,w2,w)-.5)*.035));
        float s=texture2D(uT,uv).r;s=mix(s,.42,uSoft*.8);
        s=s*(.82+w2*.3)+pow(1.-n.z,2.6)*.34;
        col=ramp(clamp(s*1.08,0.,1.))*uDim;}
      vec2 u=p/max(r,.001);float t=uTime*.05;
      float ray=n3(vec3(u*2.6,r*1.3-t*3.))*.6+n3(vec3(u*7.,r*2.-t*5.))*.4;
      float o=max(r-1.,0.);
      float cor=(exp(-o*7.)*.75+exp(-o*2.3)*.34*ray*1.5)*smoothstep(uE,uE*.45,r);
      vec3 cc=mix(vec3(.85,.25,.07),vec3(1.,.62,.3),exp(-o*14.))*cor*(1.-m)*mix(.55,1.,uDim);
      gl_FragColor=vec4((col*m+cc)*uA,m*uA);}`;

  function prog(vs, fs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { console.error(gl.getShaderInfoLog(sh)); return null; }
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'b'); gl.linkProgram(p);
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  }
  let P, quad, starB, lineB, N;
  const tex = {};
  function setup() {
    P = { sky: prog(QUAD, SKY), star: prog(STARV, STARP), planet: prog(QUAD, PLANET), sun: prog(QUAD, SUN) };
    if (!P.sky || !P.star || !P.planet || !P.sun) return false;
    quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    N = small ? 1300 : 3200;
    let s = 20270211; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const pts = new Float32Array(N * 6), ln = new Float32Array(N * 12);
    for (let i = 0; i < N; i++) {
      const v = [rnd() * 2 - 1, rnd() * 2 - 1, rnd(), Math.pow(rnd(), 3)];
      pts.set([...v, 0, 0], i * 6); ln.set([...v, 0, 0, ...v, 1, 0], i * 12);
    }
    starB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, starB); gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);
    lineB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, lineB); gl.bufferData(gl.ARRAY_BUFFER, ln, gl.STATIC_DRAW);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST);
    return true;
  }
  if (!setup()) { root.classList.add('no-gl'); return; }

  // cada mapa se descarga solo cuando su sección se acerca, y aparece con un fundido
  function load(name) {
    if (tex[name]) return tex[name];
    const t = tex[name] = { ok: 0, at: 0, id: null, img: new Image() };
    t.img.decoding = 'async';
    t.img.onload = () => { const go = () => { if (t.ok) return; upload(t); t.at = performance.now(); kick(); }; if (t.img.decode) { t.img.decode().then(go, go); setTimeout(go, 500); } else go(); };
    t.img.src = `assets/img/cosmos/${name}${small ? '-sm' : ''}.webp`;
    return t;
  }
  function upload(t) {
    t.id = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t.id);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, t.img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    t.ok = 1;
  }

  /* ---------- medidas ---------- */
  let W = 1, H = 1, scale = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.5), doc = 1;
  const box = {};
  const anchors = { hero: '#hero', colim: '#colimacion', noches: '#noches', lab: '#tenacity', book: '#reservar', foot: '.foot' };
  function measure() {
    W = cv.clientWidth; H = cv.clientHeight;
    const w = Math.round(W * scale), h = Math.round(H * scale);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    for (const k in anchors) { const r = $(anchors[k]).getBoundingClientRect(); box[k] = { t: r.top + scrollY, h: r.height }; }
    doc = Math.max(1, root.scrollHeight - innerHeight);
    kick();
  }

  /* ---------- los astros: dónde están según el scroll (en px de pantalla) ---------- */
  const norm = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  function bodies(y, t) {
    const out = [], tall = W < 760;
    const prg = (b) => (y + H - b.t) / (b.h + H);          // 0 al asomarse, 1 al irse
    const near = (b, m = 1.2) => y + H * (1 + m) > b.t && y - H * .3 < b.t + b.h;

    // Sol que amanece detrás del volcán
    if (near(box.hero, 0)) {
      const b = box.hero, p = clamp(y / Math.max(1, b.h - H), 0, 1), e = ease(p / .9), gone = Math.max(0, y - (b.h - H));
      const r = tall ? W * .5 : Math.min(H * .43, W * .27);
      out.push({ k: 'sun', map: 'sol', x: W * (tall ? .78 : .81), y: mix(H * (tall ? .92 : .84), H * (tall ? .2 : .44), e) - gone * .8, r: r * mix(1, 1.08, e), spin: t * .004 + p * .22, tilt: .25 - p * .5, dim: tall ? .6 : .7, soft: (1 - ease(p / .75)) * .9, a: 1 });
    }
    // Júpiter acompaña la colimación
    if (near(box.colim)) {
      const b = box.colim, p = prg(b), r = tall ? W * .62 : Math.min(H * .5, W * .34);
      out.push({ k: 'planet', map: 'jupiter', x: tall ? W * 1.2 : -r * .42, y: mix(H * 1.5, -H * .35, p), r, spin: t * .012 + p * .9, tilt: -.28, L: tall ? norm(.75, .5, .45) : norm(-.8, .45, .5), atm: [.5, .34, .22], a: tall ? .5 : .72, bump: 0 });
    }
    // la Luna pasa por sus fases
    if (near(box.noches)) {
      const b = box.noches, p = prg(b), r = tall ? W * .34 : Math.min(H * .36, W * .24), q = -2.5 + p * 2.9;
      out.push({ k: 'planet', map: 'luna-mapa', x: W * (tall ? .5 : .77), y: tall ? b.t + b.h - r * 1.35 - y : mix(H * 1.15, -H * .1, p), r, spin: t * .004 + p * .35 + .32, tilt: .1, L: norm(Math.sin(q), .12, Math.cos(q)), atm: [.16, .15, .14], a: .95, bump: 1.7 });
    }
    // nos acercamos al Sol: de punto a gigante
    if (near(box.lab)) {
      const b = box.lab, p = clamp((y + H * .75 - b.t) / (H * 1.15), 0, 1), e = p * p * p * (.4 + .6 * p), gone = Math.max(0, y + H - (b.t + b.h));
      const R = tall ? W * .8 : Math.min(H * .62, W * .42);
      out.push({ k: 'sun', behind: 1, map: 'sol', x: W * mix(.5, tall ? .8 : .86, ease(p)), y: H * mix(.46, tall ? .3 : .5, ease(p)) - gone * .9, r: mix(3, R, e), spin: -t * .005 - (y - b.t) / H * .12, tilt: .4, dim: mix(1, tall ? .36 : .62, ease(p * 1.1 - .1)), soft: 0, a: ease((y + H * .95 - b.t) / (H * .25)) });
    }
    // Marte junto al formulario
    if (near(box.book)) {
      const b = box.book, p = prg(b), r = tall ? W * .3 : Math.min(W * .15, H * .26);
      out.push({ k: 'planet', map: 'marte', x: tall ? W * .98 : W * .2, y: tall ? b.t + H * .06 - y * 1 + p * 60 : mix(H * 1.45, H * .22, p), r, spin: t * .01 + p * .7, tilt: .42, L: norm(.7, .5, .5), atm: [.6, .26, .14], a: tall ? .8 : 1, bump: 1.4 });
    }
    // y la Tierra al final: el horizonte de casa
    if (near(box.foot, .8)) {
      const b = box.foot, r = Math.max(W * .72, H * .75), top = b.t - y - H * (tall ? .02 : .04);
      const q = clamp((y + H - b.t) / Math.max(1, b.h), 0, 1);
      out.push({ k: 'planet', map: 'tierra', x: W * .5, y: top + r + (1 - q) * H * .12, r, spin: -.315 + q * .03 + Math.sin(t * .05) * .012, tilt: -.08, pitch: .72, L: norm(.35, .92, .1), atm: [.3, .5, .85], a: 1, bump: 0 });
    }
    return out;
  }

  /* ---------- cuadro ---------- */
  const look = { x: 0, y: 0, tx: 0, ty: 0 };
  let last = 0, lastY = scrollY, vel = 0, cam = 0, running = false, slow = 0, frames = 0, time = 0;
  function bindQuad() { gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
  function useTex(t) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t.id); }
  const fade = (t, now) => reduce ? 1 : clamp((now - t.at) / 900, 0, 1);

  function draw(now) {
    const raw = (now - last) / 1000 || .016, dt = Math.min(.05, raw); last = now;
    const y = scrollY;
    if (!reduce) {
      time += dt;
      const v = (y - lastY) / H / dt;                         // pantallas por segundo
      vel += (clamp(v, -6, 6) - vel) * Math.min(1, dt * 7);
      cam += dt * .008 + vel * dt * .085;
      look.x += (look.tx - look.x) * .05; look.y += (look.ty - look.y) * .05;
    } else cam = y / H * .06;
    lastY = y;
    const g = y / doc, asp = W / H, f = .72 + Math.min(.22, Math.abs(vel) * .035);

    gl.viewport(0, 0, cv.width, cv.height);
    // Vía Láctea: gira con el viaje y con el cursor
    const sky = load('via-lactea');
    if (sky.ok) {
      const ya = -.55 + g * 2.6 + time * .004 + look.x * .05, pi = -.12 + Math.sin(g * 5) * .22 + look.y * .04, ro = -.62 + g * 1.5;
      const cy = Math.cos(ya), sy = Math.sin(ya), cp = Math.cos(pi), sp = Math.sin(pi), cr = Math.cos(ro), sr = Math.sin(ro);
      // Ry * Rx * Rz en columnas
      const M = [cy * cr + sy * sp * sr, cp * sr, -sy * cr + cy * sp * sr, -cy * sr + sy * sp * cr, cp * cr, sy * sr + cy * sp * cr, sy * cp, -sp, cy * cp];
      gl.useProgram(P.sky.p); bindQuad(); useTex(sky);
      gl.uniform2f(P.sky.u.uC, 0, 0); gl.uniform2f(P.sky.u.uR, 1, 1);
      gl.uniform2f(P.sky.u.uF, f * Math.max(asp, .8), f * Math.max(1, .8 / asp)); gl.uniformMatrix3fv(P.sky.u.uM, false, M);
      gl.uniform1f(P.sky.u.uK, mix(.42, .6, ease(Math.sin(g * Math.PI))) * fade(sky, now)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    } else { gl.clearColor(.022, .018, .026, 1); gl.clear(gl.COLOR_BUFFER_BIT); }

    // estrellas: entran cuando el hero ya quedó colimado
    const S = P.star, hb = box.hero, sa = ease((y - (hb.h - H * 1.55)) / (H * .8));
    if (sa > .01) {
      gl.useProgram(S.p);
      gl.uniform1f(S.u.uCam, cam % 1); gl.uniform1f(S.u.uPx, 1.5 * scale); gl.uniform1f(S.u.uTime, time); gl.uniform2f(S.u.uLook, look.x, -look.y);
      const bind = (b) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); };
      const st = Math.min(.16, Math.abs(vel) * .03);
      if (st > .004) { bind(lineB); gl.uniform1f(S.u.uLine, 1); gl.uniform1f(S.u.uStreak, st); gl.uniform1f(S.u.uA, sa * Math.min(.75, st * 9)); gl.drawArrays(gl.LINES, 0, N * 2); }
      bind(starB); gl.uniform1f(S.u.uLine, 0); gl.uniform1f(S.u.uStreak, 0); gl.uniform1f(S.u.uA, sa); gl.drawArrays(gl.POINTS, 0, N);
    }

    const list = bodies(y, time), h0 = list[0];
    window.TTSun = h0 && h0.k === 'sun' && tex.sol.ok ? { x: h0.x, y: h0.y, r: h0.r } : null; // sky.js no pinta estrellas encima del Sol
    list.sort((a, b) => (a.behind ? 0 : 1) - (b.behind ? 0 : 1));
    for (const b of list) {
      const t = load(b.map); if (!t.ok) continue;
      const sun = b.k === 'sun', E = sun ? 2.5 : 1.35, q = sun ? P.sun : P.planet, u = q.u;
      const px = b.x - look.x * b.r * .03, py = b.y - look.y * b.r * .03;
      if (b.a <= 0 || py + b.r * E < 0 || py - b.r * E > H || px + b.r * E < 0 || px - b.r * E > W) continue;
      gl.useProgram(q.p); bindQuad(); useTex(t);
      gl.uniform2f(u.uC, px / W * 2 - 1, 1 - py / H * 2); gl.uniform2f(u.uR, b.r * E / W * 2, b.r * E / H * 2);
      gl.uniform1f(u.uE, E); gl.uniform1f(u.uSpin, b.spin % 1); gl.uniform1f(u.uTilt, b.tilt); gl.uniform1f(u.uPitch, b.pitch || 0); gl.uniform1f(u.uPx, 1 / (b.r * scale)); gl.uniform1f(u.uA, b.a * fade(t, now));
      if (sun) { gl.uniform1f(u.uTime, time); gl.uniform1f(u.uDim, b.dim); gl.uniform1f(u.uSoft, b.soft); }
      else { gl.uniform3fv(u.uL, b.L); gl.uniform3fv(u.uAtm, b.atm); gl.uniform1f(u.uBump, b.bump); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    // si el equipo va lento, baja la resolución del fondo en vez de trabarse
    if (!reduce && raw > .026 && raw < .2) slow++; if (++frames >= 60) { if (slow > 30 && scale > .75) { scale = Math.max(.75, scale * .8); measure(); } frames = slow = 0; }
  }
  function loop(now) { if (!running) return; draw(now); if (reduce) { running = false; return; } requestAnimationFrame(loop); }
  function kick() { if (running || document.hidden) return; running = true; last = performance.now(); lastY = scrollY; requestAnimationFrame(loop); }

  if (matchMedia('(pointer: fine)').matches && !reduce) addEventListener('pointermove', (e) => { look.tx = e.clientX / innerWidth * 2 - 1; look.ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else kick(); });
  if (reduce) addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); running = false; });
  cv.addEventListener('webglcontextrestored', () => { if (setup()) { for (const k in tex) if (tex[k].ok) upload(tex[k]); kick(); } });
  if (scrollY < innerHeight * 2) load('sol'); // lo primero que se ve
  measure(); kick();
})();
