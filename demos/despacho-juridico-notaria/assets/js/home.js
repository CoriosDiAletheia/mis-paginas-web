/* Lacre · Inicio: tinta sobre el papel, la escritura que se despliega, áreas y testimonios */
(() => {
  'use strict';
  const L = window.Lacre;
  if (!L) return;
  const { $, $$, clamp, lerp, smoothstep, reduceMotion, finePointer } = L;

  /* =====================================================
     HERO: tinta que sigue al cursor / al dedo (canvas 2D)
     ===================================================== */
  (() => {
    const hero = $('[data-hero]');
    const cv = $('[data-ink]');
    if (!hero || !cv || reduceMotion.matches) return;
    const ctx = cv.getContext('2d');
    const LIFE = 2600, MAX = 900;
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true;
    let segs = [], blots = [];
    let last = null, width = 2.2;

    const size = () => {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    };
    size();
    window.addEventListener('resize', () => { size(); kick(); }, { passive: true });

    // Mancha de tinta irregular (pre-generada)
    const blotShape = () => {
      const n = 14, pts = [];
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; pts.push([Math.cos(a), Math.sin(a), .78 + Math.random() * .38]); }
      const drops = [];
      const k = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < k; i++) { const a = Math.random() * Math.PI * 2, d = 1.25 + Math.random() * .9; drops.push([Math.cos(a) * d, Math.sin(a) * d, .08 + Math.random() * .14]); }
      return { pts, drops };
    };

    const local = (e) => { const r = hero.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };

    hero.addEventListener('pointermove', e => {
      if (e.target instanceof Element && e.target.closest('a, button, .hero__plate')) { last = null; return; }
      const p = local(e);
      if (last) {
        const dx = p.x - last.x, dy = p.y - last.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1.5) return;
        const speed = dist / Math.max(8, p.t - last.t);
        width = lerp(width, clamp(3.1 - speed * 1.15, .7, 3.1), .35);
        const mx = (last.x + p.x) / 2, my = (last.y + p.y) / 2;
        segs.push({ x1: last.mx != null ? last.mx : last.x, y1: last.my != null ? last.my : last.y, cx: last.x, cy: last.y, x2: mx, y2: my, w: width, t: p.t });
        if (segs.length > MAX) segs.splice(0, segs.length - MAX);
        p.mx = mx; p.my = my;
      }
      last = p;
      kick();
    }, { passive: true });
    hero.addEventListener('pointerleave', () => { last = null; });
    hero.addEventListener('pointercancel', () => { last = null; });
    hero.addEventListener('pointerdown', e => {
      if (e.target instanceof Element && e.target.closest('a, button, .hero__plate')) return;
      const p = local(e);
      blots.push({ x: p.x, y: p.y, r: 9 + Math.random() * 9, t: p.t, s: blotShape(), rot: Math.random() * Math.PI });
      if (blots.length > 24) blots.shift();
      last = p;
      kick();
    }, { passive: true });

    const draw = (now) => {
      raf = 0;
      ctx.clearRect(0, 0, W, H);
      segs = segs.filter(s => now - s.t < LIFE);
      blots = blots.filter(b => now - b.t < LIFE * 1.6);
      for (const s of segs) {
        const a = 1 - (now - s.t) / LIFE;
        ctx.globalAlpha = a * a * .9;
        ctx.strokeStyle = '#141A26';
        ctx.lineWidth = s.w;
        ctx.beginPath();
        ctx.moveTo(s.x1, s.y1);
        ctx.quadraticCurveTo(s.cx, s.cy, s.x2, s.y2);
        ctx.stroke();
      }
      for (const b of blots) {
        const age = now - b.t;
        const grow = 1 - Math.pow(1 - Math.min(1, age / 520), 3);
        const a = 1 - age / (LIFE * 1.6);
        ctx.globalAlpha = a * .85;
        ctx.fillStyle = '#141A26';
        ctx.save();
        ctx.translate(b.x, b.y); ctx.rotate(b.rot); ctx.scale(b.r * grow, b.r * grow);
        ctx.beginPath();
        const P = b.s.pts;
        for (let i = 0; i <= P.length; i++) {
          const c = P[i % P.length], n = P[(i + 1) % P.length];
          const x = c[0] * c[2], y = c[1] * c[2], nx = n[0] * n[2], ny = n[1] * n[2];
          if (i === 0) ctx.moveTo((x + nx) / 2, (y + ny) / 2); else ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2);
        }
        ctx.fill();
        for (const d of b.s.drops) { ctx.beginPath(); ctx.arc(d[0] * grow, d[1] * grow, d[2], 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      ctx.globalAlpha = 1;
      if ((segs.length || blots.length) && visible) raf = requestAnimationFrame(draw);
    };
    function kick() { if (!raf && visible) raf = requestAnimationFrame(draw); }
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }).observe(hero);

    // Pista según el dispositivo
    const hint = $('[data-ink-hint]');
    if (hint) hint.textContent = finePointer.matches ? 'Escriba sobre el papel' : 'Toque el papel';
  })();

  /* =====================================================
     ESCENA FIJA: la escritura se despliega, se escribe, se firma y se sella
     ===================================================== */
  (() => {
    const scene = $('[data-deed]');
    if (!scene) return;
    const stage = $('.deed-stage', scene);
    const deed = $('.deed', scene);
    const lines = $$('.deed__body .ln', scene);
    const sigs = $$('.deed__sig', scene);
    const fe = $('.deed__fe', scene);
    const steps = $$('.deed-step', scene);
    const meter = $('.deed-meter', scene);
    const capStep = $('[data-deed-cap]', scene);
    const capSub = $('[data-deed-sub]', scene);
    const CAPS = [
      ['I. Expediente', 'Estudiamos su asunto antes de escribir una sola línea.'],
      ['II. Redacción', 'Cada cláusula, escrita para no admitir dudas.'],
      ['III. Firma', 'Las partes leen, entienden y firman ante el notario.'],
      ['IV. Fe pública', 'El sello del Notario 14 da certeza al acto.']
    ];

    const fit = () => {
      const vw = window.innerWidth, vh = window.innerHeight;
      const big = vw >= 1100;
      const f = big ? Math.min(1.02, (vh - 120) / 780, (vw * .5) / 560) : Math.min((vw - 28) / 560, (vh - 190) / 780, 1);
      stage.style.setProperty('--fit', Math.max(.38, f).toFixed(4));
    };
    fit();
    window.addEventListener('resize', fit, { passive: true });

    // Movimiento reducido: estado final, sin escena fija
    if (reduceMotion.matches) {
      deed.style.cssText = '--ft:0deg;--fb:0deg;--tilt:0deg;--rz:0deg;--so:1;--ss:1;--sr:-8deg;--sh:4px';
      lines.forEach(l => l.style.setProperty('--lp', 1));
      [...sigs, fe].forEach(s => { s.style.setProperty('--s1', 0); s.style.setProperty('--s2', 0); });
      steps.forEach(s => s.classList.add('is-on'));
      return;
    }

    let lastStep = -1;
    const lp = new Array(lines.length).fill(-1);
    const set = (k, v) => deed.style.setProperty(k, v);

    L.onScroll((y, vh) => {
      const r = scene.getBoundingClientRect();
      if (r.bottom < -50 || r.top > vh + 50) return;
      const p = clamp(-r.top / (r.height - vh), 0, 1);

      // 1) Se despliega el pliego
      const uT = smoothstep(.03, .15, p);
      const uB = smoothstep(.11, .22, p);
      set('--ft', (-178 * (1 - uT)).toFixed(2) + 'deg');
      deed.style.setProperty('--tz', ((1 - uT) * 6).toFixed(2) + 'px');
      set('--fb', (179 * (1 - uB)).toFixed(2) + 'deg');
      set('--shd', (-260 * (1 - uB)).toFixed(1) + 'px');
      $('.deed__panel--top', deed).style.setProperty('--shade', (Math.sin(uT * Math.PI) * .9).toFixed(3));
      $('.deed__panel--bot', deed).style.setProperty('--shade', (Math.sin(uB * Math.PI) * .9).toFixed(3));
      const flat = smoothstep(.0, .26, p);
      set('--tilt', (22 * (1 - flat)).toFixed(2) + 'deg');
      set('--rz', (-5 * (1 - flat) - 1.2).toFixed(2) + 'deg');

      // 2) Se escribe, renglón por renglón
      const w = smoothstep(.22, .52, p) * lines.length;
      for (let i = 0; i < lines.length; i++) {
        const v = Math.round(clamp(w - i, 0, 1) * 100) / 100;
        if (v !== lp[i]) { lines[i].style.setProperty('--lp', v); lp[i] = v; }
      }

      // 3) Firmas de las partes y del notario
      const ink = (el, a, b) => {
        const k = clamp((p - a) / (b - a), 0, 1);
        el.style.setProperty('--s1', (1 - clamp(k / .8, 0, 1)).toFixed(3));
        el.style.setProperty('--s2', (1 - clamp((k - .8) / .2, 0, 1)).toFixed(3));
      };
      sigs.forEach((s, i) => ink(s, .53 + i * .06, .62 + i * .06));
      ink(fe, .66, .74);

      // 4) El sello cae y se estampa
      const k = clamp((p - .76) / .07, 0, 1);
      const fall = k * k * k;
      set('--ss', (2.6 - 1.6 * fall).toFixed(3));
      set('--so', Math.min(1, k * 4).toFixed(3));
      set('--sr', (-18 + 10 * fall).toFixed(2) + 'deg');
      set('--sh', (34 - 30 * fall).toFixed(1) + 'px');
      const after = p - .83;
      if (after > 0) {
        const shake = Math.sin(after * 130) * Math.exp(-after * 38) * 5;
        set('--dy', shake.toFixed(2) + 'px');
        const b = clamp(after / .08, 0, 1);
        set('--bs', (1 + b * 1.1).toFixed(3));
        set('--bo', ((1 - b) * .7).toFixed(3));
      } else { set('--dy', '0px'); set('--bo', 0); }

      // Pasos y medidor
      const idx = p < .2 ? 0 : p < .52 ? 1 : p < .75 ? 2 : 3;
      if (idx !== lastStep) {
        steps.forEach((s, i) => s.classList.toggle('is-on', i === idx));
        if (capStep) { capStep.textContent = CAPS[idx][0]; capSub.textContent = CAPS[idx][1]; }
        lastStep = idx;
      }
      if (meter) meter.style.setProperty('--p', p.toFixed(3));
    });
  })();

  /* =====================================================
     ÁREAS: imagen flotante que sigue al cursor
     ===================================================== */
  (() => {
    const list = $('[data-areas]');
    if (!list || !finePointer.matches || reduceMotion.matches) return;
    const items = $$('.area[data-img]', list);
    const float = document.createElement('div');
    float.className = 'area-float'; float.setAttribute('aria-hidden', 'true');
    const imgs = items.map(a => {
      const img = new Image();
      img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
      img.src = a.dataset.img;
      float.appendChild(img);
      return img;
    });
    document.body.appendChild(float);
    new IntersectionObserver(([en], o) => { if (en.isIntersecting) { imgs.forEach(i => { i.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '100% 0px' }).observe(list);
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false;
    const loop = () => {
      cx = lerp(cx, x, .14); cy = lerp(cy, y, .14);
      const rot = clamp((x - cx) * .06, -8, 8);
      float.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) rotate(${rot}deg) scale(${on ? 1 : .85})`;
      raf = (on || Math.abs(cx - x) > .5) ? requestAnimationFrame(loop) : 0;
    };
    items.forEach((a, i) => a.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      imgs.forEach((im, j) => im.classList.toggle('is-on', j === i));
      if (!on) { cx = x = e.clientX; cy = y = e.clientY; }
      on = true; float.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(loop);
    }));
    list.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    list.addEventListener('pointerleave', () => { on = false; float.classList.remove('is-on'); });
    window.addEventListener('scroll', () => { if (on) { on = false; float.classList.remove('is-on'); } }, { passive: true });
  })();

  /* =====================================================
     TESTIMONIOS
     ===================================================== */
  (() => {
    const box = $('[data-quotes]');
    if (!box) return;
    const qs = $$('.quote', box);
    const count = $('[data-quotes-count]', box);
    let i = 0;
    const show = (n) => {
      i = (n + qs.length) % qs.length;
      qs.forEach((q, j) => { q.classList.toggle('is-on', j === i); q.setAttribute('aria-hidden', String(j !== i)); });
      if (count) count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(qs.length).padStart(2, '0')}`;
    };
    $('[data-quotes-prev]', box).addEventListener('click', () => show(i - 1));
    $('[data-quotes-next]', box).addEventListener('click', () => show(i + 1));
    show(0);
  })();
})();
