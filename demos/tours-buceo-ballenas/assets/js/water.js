/* Pelágica · Hero "la línea del agua"
   WebGL 1, una sola pasada, sin librerías:
   - Arriba: la foto de El Arco; abajo: la superficie vista desde el agua.
   - La línea del agua ondula, sube con el scroll y reacciona al cursor/dedo.
   - Bajo el agua: refracción, cáusticas de luz y la sombra de una ballena que pasa. */
(function () {
  'use strict';

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  const FS = (prec) => `precision ${prec} float;
uniform vec2 uRes;
uniform sampler2D uA; uniform vec2 uASize;
uniform sampler2D uB; uniform vec2 uBSize;
uniform sampler2D uW;
uniform float uTime, uLine, uLine0, uDark, uDpr;
uniform vec4 uRip[8];
uniform vec4 uWhale;

vec2 cover(vec2 p, vec2 img){
  float s = max(uRes.x / img.x, uRes.y / img.y);
  vec2 sz = img * s;
  return (p - (uRes - sz) * .5) / sz;
}
float caustic(vec2 uv, float t){
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.;
  vec2 i = p; float c = 1.; float inten = .005;
  for (int n = 0; n < 4; n++){
    float tt = t * (1. - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1. / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.; c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;
  float t = uTime;
  float H = uRes.y;

  float ly = uLine * H + sin(p.x * .0065 + t * 1.1) * 3.5 + sin(p.x * .019 - t * 1.7) * 1.6 + sin(p.x * .043 + t * 2.3) * .6;
  vec2 off = vec2(0.);
  for (int k = 0; k < 8; k++){
    vec4 r = uRip[k];
    if (r.w <= 0.) continue;
    float R = r.z * 230.;
    float fade = r.w * exp(-r.z * 1.25);
    float dl = length(vec2(p.x - r.x, (ly - r.y) * .55));
    float wl = dl - R;
    ly += sin(wl * .055) * exp(-wl * wl / 3200.) * fade * 9.;
    vec2 d = p - r.xy; float dd = length(d) + .001;
    float w = dd - R;
    off += (d / dd) * sin(w * .07) * exp(-w * w / 1800.) * fade * 16.;
  }
  float dy = p.y - ly;
  float under = smoothstep(-.9, .9, dy);

  // Arriba: el mundo sube con la línea
  vec2 pa = p + vec2(0., (uLine0 - uLine) * H);
  vec3 ca = texture2D(uA, clamp(cover(pa, uASize), .001, .999)).rgb;
  ca += vec3(1.) * exp(-abs(dy + 1.6) * .8) * .5;

  // Abajo
  float depth = max(dy, 0.) / H;
  vec2 amb = vec2(sin(p.y * .021 + t * 1.3) + sin(p.y * .05 - t * .9) * .4, cos(p.x * .017 + t * 1.05)) * 3.2;
  vec2 pb = p + off + amb + vec2(0., (uLine0 - uLine) * H * .35);
  vec2 ub = cover(pb, uBSize);
  ub = 1. - abs(1. - mod(ub, 2.));
  vec3 cb = texture2D(uB, clamp(ub, .001, .999)).rgb;
  float near = exp(-depth * 5.);
  cb = mix(cb, vec3(.05, .6, .62), .32 * near);
  float cs = caustic((p + off * .5) / 330. + vec2(t * .012, t * .004), t * .45);
  cb += vec3(.78, .96, 1.) * cs * .24 * (.35 + .65 * near) * (1. - uDark);

  if (uWhale.w > 0.){
    float wz = abs(uWhale.z);
    vec2 q = (p + off * .6 - uWhale.xy) / wz;
    q.x *= sign(uWhale.z);
    q.y += sin(q.x * 6. - t * 1.4) * .014;
    vec2 wuv = vec2(q.x + .5, q.y / .4 + .5);
    if (wuv.x > 0. && wuv.x < 1. && wuv.y > 0. && wuv.y < 1.){
      float a = texture2D(uW, wuv).a;
      cb = mix(cb, cb * vec3(.32, .42, .5), a * uWhale.w);
    }
  }
  cb = mix(cb, vec3(.012, .085, .16), clamp(depth * .5 + uDark, 0., .88));
  cb += vec3(.85, .97, 1.) * exp(-max(dy, 0.) * .3) * .32;

  gl_FragColor = vec4(mix(ca, cb, under), 1.);
}`;

  // Silueta de ballena jorobada (sombra difusa) en un canvas 2D
  function whaleCanvas() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 205;
    const g = c.getContext('2d');
    g.shadowColor = '#000';
    g.shadowBlur = 16;
    g.shadowOffsetX = 1000;
    g.translate(-1000, 0);
    g.beginPath();
    g.moveTo(26, 104);
    g.bezierCurveTo(60, 82, 120, 74, 190, 74);
    g.bezierCurveTo(260, 74, 320, 76, 352, 70);
    g.bezierCurveTo(360, 64, 366, 64, 370, 72);
    g.bezierCurveTo(400, 80, 428, 90, 448, 98);
    g.bezierCurveTo(466, 90, 480, 70, 500, 62);
    g.bezierCurveTo(498, 82, 494, 96, 488, 104);
    g.bezierCurveTo(494, 114, 500, 130, 502, 148);
    g.bezierCurveTo(482, 138, 466, 120, 448, 110);
    g.bezierCurveTo(400, 118, 330, 126, 270, 128);
    g.bezierCurveTo(290, 148, 318, 168, 334, 186);
    g.bezierCurveTo(300, 182, 250, 160, 214, 130);
    g.bezierCurveTo(150, 128, 80, 124, 40, 116);
    g.bezierCurveTo(28, 114, 20, 110, 26, 104);
    g.closePath();
    g.fillStyle = '#000';
    g.fill();
    return c;
  }

  function loadImage(src) {
    return new Promise((res, rej) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(() => res(im));
      im.onerror = rej;
      im.src = src;
    });
  }

  window.PelagicaWater = function (canvas, opts) {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'low-power' });
    if (!gl) return null;

    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
    const prec = hp && hp.precision > 0 ? 'highp' : 'mediump';
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS(prec));
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    ['uRes', 'uA', 'uASize', 'uB', 'uBSize', 'uW', 'uTime', 'uLine', 'uLine0', 'uDark', 'uDpr', 'uRip', 'uWhale'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });

    const texs = [];
    const tex = (unit, source) => {
      const t = texs[unit] || (texs[unit] = gl.createTexture());
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      return t;
    };

    const st = {
      W: 1, H: 1, dpr: 1, maxDpr: opts.maxDpr || 1.5,
      p: 0, line: .78, line0: .78, dark: 0,
      imgLine: opts.imgLine || .78, aSize: [1, 1], bSize: [1, 1],
      rip: [], raf: 0, running: false, t0: performance.now(), last: 0,
      slow: 0, frames: 0, lastUser: 0, nextDrop: 1.6,
      whale: null, nextWhale: 2.4, lost: false, ready: false
    };
    const now = () => (performance.now() - st.t0) / 1000;
    const easeIO = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
    const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };

    function computeLine0() {
      const s = Math.max(st.W / st.aSize[0], st.H / st.aSize[1]);
      const h = st.aSize[1] * s;
      st.line0 = clamp(((st.H - h) / 2 + st.imgLine * h) / st.H, .6, .9);
    }
    // Juego de fotos según orientación (vertical / horizontal)
    let setKey = '', loading = null;
    function loadSet(set) {
      setKey = set.key;
      const p = Promise.all([loadImage(set.above), loadImage(set.below)]).then(([a, b]) => {
        if (setKey !== set.key || st.lost) return;
        st.aSize = [a.naturalWidth, a.naturalHeight];
        st.bSize = [b.naturalWidth, b.naturalHeight];
        st.imgLine = set.imgLine;
        tex(0, a); tex(1, b);
        gl.uniform2f(U.uASize, st.aSize[0], st.aSize[1]);
        gl.uniform2f(U.uBSize, st.bSize[0], st.bSize[1]);
        computeLine0();
        setProgress(st.p);
        if (st.ready && !st.running) draw(now());
      });
      loading = p;
      return p;
    }
    function resize() {
      const r = canvas.getBoundingClientRect();
      st.W = Math.max(1, r.width); st.H = Math.max(1, r.height);
      if (st.ready) { const set = opts.pick(st.W, st.H); if (set.key !== setKey) loadSet(set); }
      st.dpr = Math.min(window.devicePixelRatio || 1, st.maxDpr);
      canvas.width = Math.round(st.W * st.dpr);
      canvas.height = Math.round(st.H * st.dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      computeLine0();
      setProgress(st.p);
      if (st.ready && !st.running) draw(now());
    }
    function setProgress(p) {
      st.p = p;
      st.line = st.line0 + (-.2 - st.line0) * easeIO(clamp(p / .82, 0, 1));
      st.dark = smooth(.5, 1, p) * .55;
      if (st.ready && !st.running) draw(now());
    }
    function ripple(x, y, amp, user) {
      st.rip.push({ x, y, t0: now(), a: amp });
      if (st.rip.length > 8) st.rip.shift();
      if (user) st.lastUser = now();
    }

    const ripArr = new Float32Array(32);
    function draw(t) {
      // Ondas
      st.rip = st.rip.filter(r => t - r.t0 < 4);
      ripArr.fill(0);
      st.rip.forEach((r, i) => { ripArr[i * 4] = r.x; ripArr[i * 4 + 1] = r.y; ripArr[i * 4 + 2] = t - r.t0; ripArr[i * 4 + 3] = r.a; });
      // Ballena
      let wv = [0, 0, 1, 0];
      if (st.whale) {
        const w = st.whale;
        const k = (t - w.t0) / w.dur;
        if (k >= 1) { st.whale = null; st.nextWhale = t + 8 + Math.random() * 6; }
        else {
          const ly = st.line * st.H;
          const room = st.H - ly;
          const width = clamp(st.W * .44, 260, 680);
          const x = w.dir > 0 ? -width * .7 + (st.W + width * 1.4) * k : st.W + width * .7 - (st.W + width * 1.4) * k;
          const y = ly + Math.max(room * w.depth, width * .2);
          const a = Math.min(smooth(0, .15, k), 1 - smooth(.85, 1, k)) * (.42 + .25 * smooth(.2, .9, st.p));
          wv = [x, y + Math.sin(k * 6.28) * 10, width * w.dir, a];
        }
      } else if (t > st.nextWhale) {
        st.whale = { t0: t, dur: 12 + Math.random() * 3, dir: Math.random() < .5 ? 1 : -1, depth: .45 + Math.random() * .2 };
      }
      // Gotas ambientales (si nadie toca el agua)
      if (t > st.nextDrop) {
        st.nextDrop = t + 2.6 + Math.random() * 2.4;
        if (t - st.lastUser > 3) {
          const ly = Math.max(0, st.line * st.H);
          ripple(st.W * (.1 + Math.random() * .8), ly + (st.H - ly) * (.15 + Math.random() * .6), .32, false);
        }
      }
      gl.uniform2f(U.uRes, st.W, st.H);
      gl.uniform1f(U.uDpr, st.dpr);
      gl.uniform1f(U.uTime, t % 600);
      gl.uniform1f(U.uLine, st.line);
      gl.uniform1f(U.uLine0, st.line0);
      gl.uniform1f(U.uDark, st.dark);
      gl.uniform4fv(U.uRip, ripArr);
      gl.uniform4f(U.uWhale, wv[0], wv[1], wv[2], wv[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function frame(ts) {
      if (!st.running) return;
      const dt = st.last ? ts - st.last : 16;
      st.last = ts;
      // Si el equipo no da, bajamos la resolución
      st.frames++;
      if (dt > 30) st.slow++;
      if (st.frames === 90) {
        if (st.slow > 30 && st.maxDpr > .75) { st.maxDpr = Math.max(.75, Math.min(st.dpr, st.maxDpr) - .35); resize(); }
        st.frames = 0; st.slow = 0;
      }
      draw(now());
      st.raf = requestAnimationFrame(frame);
    }
    function play() { if (st.ready && !st.running && !st.lost) { st.running = true; st.last = 0; st.raf = requestAnimationFrame(frame); } }
    function stop() { st.running = false; cancelAnimationFrame(st.raf); }

    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); st.lost = true; stop(); if (opts.onLost) opts.onLost(); });

    const r0 = canvas.getBoundingClientRect();
    const ready = loadSet(opts.pick(r0.width || window.innerWidth, r0.height || window.innerHeight)).then(() => {
      tex(2, whaleCanvas());
      gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1); gl.uniform1i(U.uW, 2);
      st.ready = true;
      resize();
      draw(now());
      return api;
    });

    const api = {
      ready, resize, setProgress, ripple, play, stop,
      get line() { return st.line; },
      get line0() { return st.line0; },
      setImgLine(v) { st.imgLine = v; computeLine0(); setProgress(st.p); }
    };
    return api;
  };
})();
