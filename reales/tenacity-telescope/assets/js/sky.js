/* Tenacity Telescope · intro + cielo del hero.
   El cielo empieza descolimado (estrellas como manchas descentradas) y se
   enfoca con el scroll. El cursor es un ocular que ya muestra la imagen nítida. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- intro ---------- */
  const intro = document.getElementById('intro');
  let seen = false;
  try { seen = sessionStorage.getItem('tt-intro') === '1'; } catch (e) {}
  if (seen || reduce) {
    root.classList.add('no-intro');
    requestAnimationFrame(() => root.classList.add('ready'));
  } else {
    try { sessionStorage.setItem('tt-intro', '1'); } catch (e) {}
    setTimeout(() => { intro.classList.add('out'); root.classList.add('ready'); }, 1650);
  }

  /* ---------- cielo ---------- */
  const hero = document.getElementById('hero');
  const cv = document.getElementById('sky');
  const ctx = cv.getContext('2d');
  const lens = document.getElementById('lens');
  const hudDot = document.getElementById('hudDot');
  const hudPct = document.getElementById('hudPct');
  const hudLabel = document.getElementById('hudLabel');
  const hud = document.querySelector('.hud');
  const fine = matchMedia('(pointer: fine)').matches;

  // generador pseudoaleatorio con semilla: el mismo cielo en cada visita
  let seed = 20270211;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
  const tints = ['#cfdcff', '#e6ecff', '#fff7ea', '#fff1d6', '#ffe0b8', '#ffd0a0'];

  const stars = [];
  const N = innerWidth < 700 ? 420 : 820;
  for (let i = 0; i < N; i++) {
    const r = rnd();
    stars.push({ x: rnd(), y: Math.pow(rnd(), 1.15) * 0.86, b: Math.pow(r, 3.2), c: tints[(rnd() * tints.length) | 0], ph: rnd() * 6.28, w: 0.6 + rnd() * 1.8, z: 0.2 + rnd() * 0.8 });
  }
  // banda de la Vía Láctea: estrellas tenues agrupadas en una curva diagonal
  for (let i = 0; i < N * 0.7; i++) {
    const u = rnd();
    const x = u, y = 0.92 - u * 0.78 + gauss() * 0.09;
    if (y < 0 || y > 0.9) continue;
    stars.push({ x, y, b: Math.pow(rnd(), 5) * 0.5, c: '#e8ecff', ph: rnd() * 6.28, w: 1, z: 0.15 });
  }
  // Júpiter, por las noches de febrero
  stars.push({ x: 0.72, y: 0.22, b: 1.35, c: '#fff4dc', ph: 0, w: 0, planet: true, z: 1 });

  let W = 0, H = 0, dpr = 1, bg = null;
  const ptr = { x: -999, y: -999, on: false };
  let cTarget = 0.1, c = 0.1, visible = true, t0 = performance.now(), prog = 0;
  const par = { x: 0, y: 0, tx: 0, ty: 0 };

  function paintBg() {
    bg = document.createElement('canvas');
    bg.width = W; bg.height = H;
    const g = bg.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0, '#070B1C'); grd.addColorStop(0.55, '#0C1229'); grd.addColorStop(0.86, '#1c2552'); grd.addColorStop(1, '#3a3563');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    // brillo de la Vía Láctea
    for (let i = 0; i < 60; i++) {
      const u = i / 59, x = u * W, y = (0.92 - u * 0.78) * H;
      const rad = (0.1 + 0.06 * Math.sin(u * 9)) * Math.max(W, H);
      const rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, 'rgba(160,170,220,0.022)'); rg.addColorStop(1, 'rgba(160,170,220,0)');
      g.fillStyle = rg; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    // resplandor cálido de la ciudad en el horizonte
    const hg = g.createRadialGradient(W * 0.45, H * 1.05, 0, W * 0.45, H * 1.05, H * 0.6);
    hg.addColorStop(0, 'rgba(242,170,110,0.22)'); hg.addColorStop(1, 'rgba(242,170,110,0)');
    g.fillStyle = hg; g.fillRect(0, 0, W, H);
  }

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = Math.round(cv.clientWidth * dpr); H = Math.round(cv.clientHeight * dpr);
    cv.width = W; cv.height = H;
    paintBg();
  }

  function drawStar(s, px, py, k, sharpScale, time) {
    let b = s.b;
    if (!reduce && s.w && b > 0.25) b *= 0.86 + 0.14 * Math.sin(time * s.w + s.ph);
    const rs = (0.45 + b * 1.9) * dpr * sharpScale;
    const d = 1 - k; // desenfoque
    ctx.fillStyle = s.c; ctx.strokeStyle = s.c;
    if (d < 0.02) {
      ctx.globalAlpha = Math.min(1, 0.35 + b);
      ctx.beginPath(); ctx.arc(px, py, rs, 0, 6.283); ctx.fill();
      if (b > 0.55) { // pequeño halo en las brillantes
        ctx.globalAlpha = 0.12 * b;
        ctx.beginPath(); ctx.arc(px, py, rs * 4, 0, 6.283); ctx.fill();
      }
      return;
    }
    // estrella descolimada: anillo descentrado con una cola de coma hacia afuera
    const R = rs + d * (3 + b * 15) * dpr;
    const energy = Math.min(1, 0.35 + b) * Math.min(1, (rs * rs) / (R * R) * 3.2);
    if (energy < 0.012) return;
    const dx = px - W * 0.5, dy = py - H * 0.55, L = Math.hypot(dx, dy) || 1;
    const ox = (dx / L) * R * 0.5 * d, oy = (dy / L) * R * 0.5 * d;
    ctx.globalAlpha = energy * 0.9;
    ctx.lineWidth = Math.max(dpr * 0.8, R * 0.42);
    ctx.beginPath(); ctx.arc(px + ox, py + oy, R, 0, 6.283); ctx.stroke();
    ctx.globalAlpha = energy * 0.75;
    ctx.beginPath(); ctx.arc(px - ox * 0.6, py - oy * 0.6, Math.max(rs, R * 0.3), 0, 6.283); ctx.fill();
  }

  function frame(now) {
    if (!visible) return;
    const time = (now - t0) / 1000;
    c += (cTarget - c) * 0.09;
    if (Math.abs(cTarget - c) < 0.0005) c = cTarget;

    ctx.globalAlpha = 1; ctx.drawImage(bg, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    // paralaje muy ligero: las estrellas cercanas se mueven un poco más
    par.x += (par.tx - par.x) * 0.06; par.y += (par.ty - par.y) * 0.06;
    const sy = reduce ? 0 : prog * 46 * dpr;
    for (const s of stars) drawStar(s, s.x * W + par.x * s.z * 10 * dpr, s.y * H - sy * s.z + par.y * s.z * 8 * dpr, s.planet ? Math.min(1, c + 0.05) : c, s.planet ? 2.4 : 1, time);

    // ocular: la vista nítida y aumentada bajo el cursor
    if (ptr.on) {
      const R = 110 * dpr, mx = ptr.x * dpr, my = ptr.y * dpr, m = 1.9;
      ctx.globalCompositeOperation = 'source-over';
      ctx.save();
      ctx.beginPath(); ctx.arc(mx, my, R, 0, 6.283); ctx.clip();
      ctx.globalAlpha = 1; ctx.fillStyle = '#04071a'; ctx.fillRect(mx - R, my - R, R * 2, R * 2);
      ctx.globalCompositeOperation = 'lighter';
      for (const s of stars) {
        const px = (s.x * W - mx) * m + mx, py = (s.y * H - my) * m + my;
        if (Math.abs(px - mx) > R + 8 || Math.abs(py - my) > R + 8) continue;
        drawStar(s, px, py, 1, s.planet ? 4 : 1.35, time);
      }
      ctx.restore();
      // viñeta del ocular
      ctx.globalCompositeOperation = 'source-over';
      const vg = ctx.createRadialGradient(mx, my, R * 0.7, mx, my, R);
      vg.addColorStop(0, 'rgba(4,7,26,0)'); vg.addColorStop(1, 'rgba(4,7,26,0.85)');
      ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(mx, my, R, 0, 6.283); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    // indicador tipo colimador láser
    const off = 1 - c;
    hudDot.setAttribute('cx', (40 + off * 22).toFixed(2));
    hudDot.setAttribute('cy', (40 - off * 17).toFixed(2));
    const pct = Math.round(c * 100);
    hudPct.textContent = pct + '%';
    const done = pct >= 99;
    hud.classList.toggle('done', done);
    hudLabel.textContent = done ? 'Colimado' : 'Desliza para colimar';

    requestAnimationFrame(frame);
  }

  function onScroll() {
    const r = hero.getBoundingClientRect();
    const span = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / (span || 1)));
    prog = p;
    const e = Math.min(1, p / 0.8);
    cTarget = 0.1 + 0.9 * (e * e * (3 - 2 * e));
  }

  if (fine) {
    hero.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect();
      ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
      const overUI = e.target.closest('a,button,.hero__copy p,.hero__title');
      ptr.on = !overUI;
      hero.classList.toggle('lens-on', ptr.on);
      lens.style.transform = `translate(${ptr.x}px,${ptr.y}px)`;
      if (!reduce) { par.tx = (ptr.x / r.width - 0.5) * -2; par.ty = (ptr.y / r.height - 0.5) * -2; }
    });
    hero.addEventListener('pointerleave', () => { ptr.on = false; hero.classList.remove('lens-on'); });
  }

  new IntersectionObserver((en) => {
    const v = en[0].isIntersecting && !document.hidden;
    if (v && !visible) { visible = true; requestAnimationFrame(frame); }
    visible = v;
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !visible && hero.getBoundingClientRect().bottom > 0) { visible = true; requestAnimationFrame(frame); }
  });

  addEventListener('resize', size);
  addEventListener('scroll', onScroll, { passive: true });
  size(); onScroll(); c = cTarget;
  requestAnimationFrame(frame);
})();
