/* Salvia · Clínica veterinaria & spa canino
   JS sin librerías: intro, scroll con inercia, espuma interactiva, escenas fijas,
   cotizador, antes/después y agenda. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const html = document.documentElement;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const easeOut = (k) => 1 - Math.pow(1 - k, 4);
  const easeInOut = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const desk = window.matchMedia('(min-width: 960px)');
  const fmt = new Intl.NumberFormat('es-MX');
  const money = (n) => '$' + fmt.format(Math.round(n));
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const WA = '526241916867';
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const WD = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const WD_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MO_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const SIZES = ['mini', 'chica', 'mediana', 'grande', 'gigante'];
  const SIZE_NAMES = ['Mini', 'Chico', 'Mediano', 'Grande', 'Gigante'];

  // Hora de Colima (America/Mexico_City)
  const colimaNow = () => {
    try { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Mexico_City' })); } catch (e) { return new Date(); }
  };

  /* =====================================================
     Imágenes: precarga anticipada + aparecen ya decodificadas
     ===================================================== */
  function fadeIn(img) {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) return done();
    img.addEventListener('load', () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(done), { once: true });
    img.addEventListener('error', done, { once: true });
  }
  const preObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.loading = 'eager';
      preObs.unobserve(en.target);
    });
  }, { rootMargin: '150% 100% 150% 100%' });
  $$('img').forEach(img => {
    if (img.hasAttribute('data-fade')) fadeIn(img);
    if (img.loading === 'lazy') preObs.observe(img);
  });
  const imgReady = (el) => {
    const img = el.tagName === 'IMG' ? el : $('img', el);
    if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
    img.loading = 'eager';
    const decoded = img.decode ? img.decode().catch(() => {}) : new Promise(r => img.addEventListener('load', r, { once: true }));
    return Promise.race([decoded, wait(1100)]);
  };

  /* =====================================================
     Textos: títulos palabra por palabra + manifiesto
     ===================================================== */
  function splitWords(el) {
    let i = 0;
    // Puntuación pegada a un <em> no debe quedar sola al inicio de línea
    $$('em, strong', el).forEach(em => {
      const t = em.nextSibling;
      if (!t || t.nodeType !== 3) return;
      const m = t.textContent.match(/^[^\s]+/);
      if (!m) return;
      const nw = document.createElement('span');
      nw.style.whiteSpace = 'nowrap';
      em.parentNode.insertBefore(nw, em);
      nw.appendChild(em);
      nw.appendChild(document.createTextNode(m[0]));
      t.textContent = t.textContent.slice(m[0].length);
    });
    const walk = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const outer = document.createElement('span');
            const inner = document.createElement('span');
            outer.className = 'wm';
            inner.textContent = part;
            inner.style.setProperty('--wi', i++);
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  }
  $$('[data-reveal="words"]').forEach(el => {
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    splitWords(el);
    $$('.wm', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
  });

  const scrub = $('[data-scrub]');
  let scrubWords = [], scrubOn = -1;
  if (scrub && !reduceMotion.matches) {
    const words = scrub.textContent.trim().split(/\s+/);
    scrub.setAttribute('aria-label', words.join(' '));
    scrub.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${esc(w)}</span>`).join(' ');
    scrub.classList.add('scrub');
    scrubWords = $$('.w', scrub);
  }

  /* =====================================================
     Intro
     ===================================================== */
  const hero = $('[data-hero]');
  const heroTitle = $('[data-hero-title]');
  const heroImg = $('.hero__oval img');
  let foam = null;
  const heroIn = () => {
    hero.classList.add('is-in');
    heroTitle.classList.add('is-in');
    if (foam) foam.burst();
  };
  if (html.classList.contains('is-intro')) {
    const t0 = performance.now();
    const heroReady = new Promise(res => {
      if (heroImg.complete && heroImg.naturalWidth) return res();
      heroImg.addEventListener('load', res, { once: true });
      heroImg.addEventListener('error', res, { once: true });
    });
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    let ended = false;
    const endIntro = () => {
      if (ended) return;
      ended = true;
      html.classList.add('intro-out');
      html.classList.remove('is-intro');
      try { sessionStorage.setItem('salvia-intro', '1'); } catch (e) { /* sin almacenamiento */ }
      setTimeout(heroIn, 420);
      setTimeout(() => html.classList.remove('intro-out'), 1300);
    };
    Promise.race([Promise.all([heroReady, fontsReady]), wait(3200)])
      .then(() => setTimeout(endIntro, Math.max(0, 2100 - (performance.now() - t0))));
    $('[data-intro]').addEventListener('click', endIntro);
  } else {
    requestAnimationFrame(() => requestAnimationFrame(heroIn));
  }

  /* =====================================================
     Scroll con inercia (solo mouse/trackpad)
     ===================================================== */
  const locked = () => document.body.classList.contains('menu-open') || html.classList.contains('is-intro');
  const smooth = (() => {
    if (!finePointer.matches || reduceMotion.matches) return null;
    html.classList.add('smooth');
    let target = window.scrollY, current = target, raf = 0, last = 0, tween = null;
    const maxY = () => html.scrollHeight - window.innerHeight;
    const scrollable = (el) => {
      for (let n = el; n && n !== document.body && n !== html; n = n.parentElement) {
        if (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1) {
          const cs = getComputedStyle(n);
          if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX)) return true;
        }
      }
      return false;
    };
    function step(now) {
      const dt = Math.min(64, now - (last || now));
      last = now;
      if (tween) {
        const k = Math.min(1, (now - tween.t0) / tween.d);
        current = tween.from + (tween.to - tween.from) * easeInOut(k);
        target = current;
        if (k >= 1) tween = null;
      } else {
        const f = 1 - Math.pow(1 - 0.085, dt / 16.67);
        current += (target - current) * f;
        if (Math.abs(target - current) < 0.5) current = target;
      }
      window.scrollTo(0, current);
      if (!tween && current === target) { raf = 0; last = 0; return; }
      raf = requestAnimationFrame(step);
    }
    const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
    window.addEventListener('wheel', e => {
      if (e.ctrlKey || locked()) return;
      if (e.target instanceof Element && scrollable(e.target)) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!raf) target = current = window.scrollY;
      tween = null;
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      target = clamp(target + dy, 0, maxY());
      run();
    }, { passive: false });
    window.addEventListener('scroll', () => { if (!raf) target = current = window.scrollY; }, { passive: true });
    return {
      to(y) {
        const from = window.scrollY;
        const to = clamp(y, 0, maxY());
        tween = { from, to, t0: performance.now(), d: Math.min(2000, 700 + Math.abs(to - from) * 0.18) };
        current = from;
        run();
      }
    };
  })();
  const scrollToY = (y) => {
    if (smooth) smooth.to(y);
    else window.scrollTo({ top: y, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };
  const nav = $('[data-nav]');
  const navH = () => nav.offsetHeight;
  const yOf = (el) => (el === hero ? 0 : el.getBoundingClientRect().top + window.scrollY - navH() + 1);

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    if (a.dataset.prefill) booker.prefill({ service: a.dataset.prefill });
    // En la agenda, apuntamos directo a la tarjeta en móvil
    const dest = (id === '#agenda' && !desk.matches) ? $('[data-booker]') : target;
    scrollToY(yOf(dest));
    try { history.replaceState(null, '', id); } catch (err) { /* sin historial */ }
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* =====================================================
     Navegación y menú
     ===================================================== */
  const menu = $('[data-menu]');
  const burger = $('[data-menu-toggle]');
  const burgerLabel = $('[data-burger-label]');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burgerLabel.textContent = open ? 'Cerrar menú' : 'Abrir menú';
    document.body.classList.toggle('menu-open', open);
    nav.classList.toggle('is-menu', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = $('a', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 320);
    } else {
      menu.classList.remove('is-open');
      const done = () => { if (!menuOpen) menu.hidden = true; };
      reduceMotion.matches ? done() : setTimeout(done, 850);
    }
  }
  burger.addEventListener('click', () => setMenu(!menuOpen));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });
  window.matchMedia('(min-width: 1180px)').addEventListener('change', e => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = $$('.nav__links a');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const href = '#' + en.target.id;
      if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === href));
      else navLinks.forEach(a => { if (a.getAttribute('href') === href) a.classList.remove('is-current'); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) secObs.observe(s); });

  /* =====================================================
     Revelados al entrar en pantalla
     ===================================================== */
  const onReveal = new Map();
  const reveal = (el) => {
    const go = () => { el.classList.add('is-in'); const cb = onReveal.get(el); if (cb) cb(); };
    if (el.dataset.reveal === 'oval') imgReady(el).then(go); else go();
  };
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); revObs.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  // Los óvalos arrancan recortados (área 0, invisibles para el observer): se revisan en el bucle de scroll
  let pendingOvals = [];
  $$('[data-reveal]').forEach(el => {
    if (el === heroTitle) return;
    if (el.dataset.reveal === 'oval') pendingOvals.push(el);
    else revObs.observe(el);
  });
  const sweepOvals = (vh) => {
    if (!pendingOvals.length) return;
    pendingOvals = pendingOvals.filter(el => {
      const r = el.getBoundingClientRect();
      if (r.width && r.top < vh * .92 && r.bottom > 0) { reveal(el); return false; }
      return true;
    });
  };

  // Contadores
  $$('[data-count]').forEach(el => {
    const holder = el.closest('[data-reveal]') || el;
    const to = parseFloat(el.dataset.count);
    const show = (v) => { el.textContent = fmt.format(Math.round(v)); };
    if (reduceMotion.matches) return;
    show(0);
    onReveal.set(holder, () => {
      const t0 = performance.now(), d = 1800;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / d);
        show(to * easeOut(k));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });

  /* =====================================================
     HERO: espuma interactiva (canvas 2D, ligera)
     ===================================================== */
  foam = (() => {
    const cv = $('[data-foam]');
    const ctx = cv.getContext('2d');
    if (!ctx) return null;
    const hint = $('[data-hint]');
    hint.textContent = finePointer.matches ? 'Mueve el cursor: la espuma te sigue · clic para reventar' : 'Toca una burbuja para reventarla';

    const sprite = (() => {
      const S = 192, c = S / 2, r = S / 2 - 4;
      const s = document.createElement('canvas');
      s.width = s.height = S;
      const g = s.getContext('2d');
      const body = g.createRadialGradient(c * .78, c * .72, r * .05, c, c, r);
      body.addColorStop(0, 'rgba(255,255,255,0.16)');
      body.addColorStop(.7, 'rgba(220,228,214,0.10)');
      body.addColorStop(.93, 'rgba(79,107,88,0.20)');
      body.addColorStop(1, 'rgba(79,107,88,0)');
      g.fillStyle = body;
      g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.fill();
      const rim = g.createLinearGradient(0, 0, S, S);
      rim.addColorStop(0, 'rgba(79,107,88,0.55)');
      rim.addColorStop(.32, 'rgba(255,255,255,0.95)');
      rim.addColorStop(.58, 'rgba(217,163,91,0.6)');
      rim.addColorStop(.8, 'rgba(150,170,205,0.55)');
      rim.addColorStop(1, 'rgba(79,107,88,0.5)');
      g.strokeStyle = rim; g.lineWidth = 2.6;
      g.beginPath(); g.arc(c, c, r - 1.4, 0, Math.PI * 2); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.92)';
      g.beginPath(); g.ellipse(c - r * .42, c - r * .44, r * .22, r * .09, -.75, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.6)';
      g.beginPath(); g.arc(c + r * .5, c + r * .44, r * .05, 0, Math.PI * 2); g.fill();
      return s;
    })();

    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, visible = true, bubbles = [], pops = [];
    const ptr = { x: -9999, y: -9999, on: false };
    const rand = (a, b) => a + Math.random() * (b - a);
    const count = () => (W < 600 ? 12 : W < 1100 ? 18 : 26);
    const spawn = (b, initial) => {
      const scale = W < 600 ? .75 : 1;
      b.r = (9 + Math.pow(Math.random(), 2.2) * 44) * scale;
      b.x = rand(b.r, W - b.r);
      // Más espuma hacia la foto (derecha) en escritorio
      if (W >= 960 && Math.random() < .55) b.x = rand(W * .5, W - b.r);
      b.y = initial ? rand(H * .15, H + b.r) : H + b.r + rand(0, 160);
      b.vx = 0; b.vy = 0;
      b.rise = rand(.18, .55) * (1.25 - b.r / 80);
      b.ph = rand(0, Math.PI * 2);
      b.wob = rand(.012, .03);
      b.a = rand(.7, 1);
      return b;
    };
    function resize() {
      const r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, W < 600 ? 1.5 : 1.75);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = count();
      while (bubbles.length < n) bubbles.push(spawn({}, true));
      bubbles.length = n;
      if (!raf) draw();
    }
    function step(k) {
      const R = 150;
      for (const b of bubbles) {
        b.ph += b.wob * k;
        b.vy += (-b.rise - b.vy) * .03 * k;
        if (ptr.on) {
          const dx = b.x - ptr.x, dy = b.y - ptr.y;
          const d = Math.hypot(dx, dy) || 1;
          const reach = R + b.r;
          if (d < reach) {
            const f = (1 - d / reach) * 1.1;
            b.vx += (dx / d) * f * k;
            b.vy += (dy / d) * f * k;
          }
        }
        b.vx *= Math.pow(.94, k);
        b.x += (b.vx + Math.sin(b.ph) * .28) * k;
        b.y += b.vy * k;
        if (b.x < -b.r) b.x = W + b.r; else if (b.x > W + b.r) b.x = -b.r;
        if (b.y < -b.r - 12) spawn(b, false);
      }
      for (const p of pops) p.t += .045 * k;
      pops = pops.filter(p => p.t < 1);
    }
    function draw() {
      ctx.clearRect(0, 0, W, H);
      for (const b of bubbles) {
        const sx = 1 + Math.sin(b.ph * 1.7) * .035, sy = 1 - Math.sin(b.ph * 1.7) * .035;
        ctx.globalAlpha = b.a;
        ctx.drawImage(sprite, b.x - b.r * sx, b.y - b.r * sy, b.r * 2 * sx, b.r * 2 * sy);
      }
      ctx.globalAlpha = 1;
      for (const p of pops) {
        const e = easeOut(p.t);
        ctx.strokeStyle = `rgba(79,107,88,${(1 - p.t) * .6})`;
        ctx.lineWidth = 1.6 * (1 - p.t) + .3;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 + e * .7), 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = `rgba(217,163,91,${(1 - p.t) * .85})`;
        for (let i = 0; i < 7; i++) {
          const ang = (i / 7) * Math.PI * 2 + p.r;
          const dist = p.r * (1 + e * 1.1);
          ctx.beginPath(); ctx.arc(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, 2.2 * (1 - p.t) + .4, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    function frame(now) {
      const k = Math.min(3, (now - (last || now)) / 16.67) || 1;
      last = now;
      step(k); draw();
      raf = requestAnimationFrame(frame);
    }
    const play = () => { if (!raf && visible && !document.hidden && !reduceMotion.matches) { last = 0; raf = requestAnimationFrame(frame); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? play() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));

    const local = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    hero.addEventListener('pointermove', e => { const p = local(e); ptr.x = p.x; ptr.y = p.y; ptr.on = true; });
    hero.addEventListener('pointerleave', () => { ptr.on = false; });
    hero.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') ptr.on = false; });
    hero.addEventListener('pointerdown', e => {
      if (e.target.closest('a, button, input, label')) return;
      const p = local(e);
      let hit = null, best = Infinity;
      for (const b of bubbles) {
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        if (d < b.r + 14 && d < best) { best = d; hit = b; }
      }
      if (!hit) return;
      pops.push({ x: hit.x, y: hit.y, r: hit.r, t: 0 });
      spawn(hit, false);
      if (!raf) { step(1); draw(); }
    });

    new ResizeObserver(resize).observe(hero);
    resize();
    play();
    return {
      // Al terminar la intro: un empujón de espuma desde abajo
      burst() {
        if (reduceMotion.matches) return;
        bubbles.forEach((b, i) => { if (i % 2 === 0) { b.y = H + b.r + rand(0, 120); b.vy = -rand(2.2, 4.2); } });
      }
    };
  })();

  // "Spa hoy" según la hora de Colima
  (() => {
    const el = $('[data-today-slots]');
    const now = colimaNow();
    const d = now.getDay(), h = now.getHours();
    if (d === 0) el.textContent = 'Cerrado hoy · abre el lunes 9:00';
    else if (h >= 16) el.textContent = 'Mañana: 5 lugares disponibles';
    else el.textContent = `${2 + (now.getDate() % 3)} lugares libres hoy`;
  })();

  /* =====================================================
     Clínica / Spa
     ===================================================== */
  const duo = $('[data-duo]');
  const duoSpa = $('[data-duo-spa]');
  const duoMedia = $('[data-duo-media]');
  const duoInsetSpa = $('.duo__inset-spa');
  const duoBtns = $$('[data-duo-go]');
  const duoPanels = $$('[data-duo-panel]');
  let duoState = -1;
  function setDuo(i) {
    if (i === duoState) return;
    duoState = i;
    duo.classList.toggle('is-spa', i === 1);
    duoBtns.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.duoGo) === i)));
    duoPanels.forEach(p => {
      const on = Number(p.dataset.duoPanel) === i;
      p.classList.toggle('is-active', on);
      p.inert = !on;
    });
  }
  setDuo(0);
  duoBtns.forEach(b => b.addEventListener('click', () => {
    const i = Number(b.dataset.duoGo);
    if (duo.classList.contains('is-pinned')) {
      const top = duo.getBoundingClientRect().top + window.scrollY;
      const total = duo.offsetHeight - window.innerHeight;
      scrollToY(top + total * (i ? .8 : .08));
    } else setDuo(i);
  }));

  /* =====================================================
     Ritual (galería horizontal fija en escritorio)
     ===================================================== */
  const ritual = $('[data-ritual]');
  const track = $('[data-ritual-track]');
  const ritualBar = $('[data-ritual-bar]');
  const stepImgs = $$('.step__oval img', track);
  let ritualOverflow = 0, stepCenters = [];
  let pinned = false;

  function layout() {
    pinned = desk.matches && !reduceMotion.matches;
    duo.classList.toggle('is-pinned', pinned);
    ritual.classList.toggle('is-pinned', pinned);
    if (!pinned) {
      duoSpa.style.clipPath = '';
      duoInsetSpa.style.opacity = '';
      duoMedia.style.transform = '';
      track.style.transform = '';
      ritual.style.height = '';
      stepImgs.forEach(img => img.style.removeProperty('--px'));
    } else {
      track.style.transform = 'none';
      ritualOverflow = Math.max(0, track.scrollWidth - window.innerWidth);
      ritual.style.height = `${window.innerHeight + ritualOverflow * 1.05}px`;
      stepCenters = $$('.step', track).map(s => s.offsetLeft + s.offsetWidth / 2);
    }
    frame();
  }

  /* =====================================================
     Bucle de scroll (lecturas primero, escrituras después)
     ===================================================== */
  const progressBar = $('[data-progress]');
  const heroVisual = $('[data-hero-visual]');
  const heroCopy = $('[data-hero-copy]');
  const visitMedia = $('[data-parallax]');
  const dock = $('[data-dock]');
  const bookSec = $('#agenda');
  const quoteFormEl = $('[data-quote]');
  let lastY = window.scrollY, ticking = false;

  function frame() {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight, vw = window.innerWidth;
    const docH = html.scrollHeight - vh;
    // Lecturas
    const heroH = hero.offsetHeight;
    const duoR = pinned ? duo.getBoundingClientRect() : null;
    const ritR = pinned ? ritual.getBoundingClientRect() : null;
    const scrubR = scrubWords.length ? scrub.getBoundingClientRect() : null;
    const visitR = visitMedia.parentElement.getBoundingClientRect();
    const bookR = bookSec.getBoundingClientRect();
    const quoteR = desk.matches ? null : quoteFormEl.getBoundingClientRect();
    sweepOvals(vh);

    // Escrituras
    progressBar.style.transform = `scaleX(${docH > 0 ? y / docH : 0})`;

    if (!menuOpen) {
      nav.classList.toggle('is-scrolled', y > 24);
      if (y > lastY + 6 && y > 500) nav.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 500) nav.classList.remove('is-hidden');
    }
    lastY = y;

    if (y < heroH && !reduceMotion.matches) {
      const p = y / heroH;
      heroVisual.style.transform = `translate3d(0, ${(p * 80).toFixed(1)}px, 0) scale(${(1 - p * .06).toFixed(4)})`;
      heroCopy.style.transform = `translate3d(0, ${(p * 36).toFixed(1)}px, 0)`;
      heroCopy.style.opacity = String(1 - p * .7);
    }

    if (scrubR) {
      const p = clamp((vh * .82 - scrubR.top) / (scrubR.height + vh * .3), 0, 1);
      const on = Math.round(p * scrubWords.length);
      if (on !== scrubOn) {
        scrubWords.forEach((w, i) => w.classList.toggle('is-on', i < on));
        scrubOn = on;
      }
    }

    if (duoR) {
      const total = duoR.height - vh;
      const p = clamp(-duoR.top / total, 0, 1);
      const k = smoothstep(.2, .72, p);
      duoSpa.style.clipPath = `ellipse(${(k * 82).toFixed(2)}% ${(k * 82).toFixed(2)}% at 50% 55%)`;
      duoInsetSpa.style.opacity = k.toFixed(3);
      duoMedia.style.transform = `scale(${(1 - .035 * Math.sin(k * Math.PI)).toFixed(4)})`;
      setDuo(k > .5 ? 1 : 0);
    }

    if (ritR) {
      const total = ritR.height - vh;
      const p = clamp(-ritR.top / total, 0, 1);
      const x = -p * ritualOverflow;
      track.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
      ritualBar.style.transform = `scaleX(${p.toFixed(4)})`;
      stepImgs.forEach((img, i) => {
        const c = stepCenters[i] + x;
        img.style.setProperty('--px', `${(((c - vw / 2) / vw) * -26).toFixed(1)}px`);
      });
    }

    if (visitR.bottom > 0 && visitR.top < vh && !reduceMotion.matches) {
      const off = (visitR.top + visitR.height / 2 - vh / 2) * -.07;
      visitMedia.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    }

    const inQuote = quoteR && quoteR.top < vh && quoteR.bottom > vh * .55;
    const showDock = y > heroH * .7 && !inQuote && !(bookR.top < vh * .6 && bookR.bottom > vh * .3);
    dock.classList.toggle('is-on', showDock);
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  let rT = 0;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(layout, 140); });
  desk.addEventListener('change', layout);
  layout();
  if (document.fonts) document.fonts.ready.then(layout);
  window.addEventListener('load', layout);

  /* =====================================================
     Cotizador de estética
     ===================================================== */
  const PRICE = {
    base: [260, 320, 400, 500, 640],
    cut: [180, 220, 280, 340, 420],
    coat: { corto: 1, doble: 1.15, largo: 1.25 },
    coatName: { corto: 'Pelo corto', doble: 'Pelo doble capa', largo: 'Pelo largo o rizado' },
    minBath: [60, 70, 85, 100, 120],
    minCut: [40, 45, 55, 65, 75],
    coatMin: { corto: 0, doble: 15, largo: 20 },
    extras: {
      deslanado: { label: 'Deslanado', price: s => [150, 180, 240, 300, 380][s], min: 30 },
      patitas: { label: 'Spa de patitas', price: () => 90, min: 15 },
      oidos: { label: 'Limpieza de oídos', price: () => 60, min: 10 },
      mascarilla: { label: 'Mascarilla hidratante', price: () => 120, min: 15 },
      taxi: { label: 'Taxi canino (ida y vuelta)', price: () => 120, min: 0 }
    }
  };
  const qForm = $('[data-quote]');
  const qTotal = $('[data-q-total]');
  const qTime = $('[data-q-time]');
  const qLines = $('[data-q-lines]');
  const qLive = $('[data-q-live]');
  const qMini = $('[data-q-mini]');
  let qShown = 0, qTween = 0, qLiveT = 0, quote = null;
  const round10 = (n) => Math.round(n / 10) * 10;
  const fmtMin = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min`; };

  function calcQuote() {
    const fd = new FormData(qForm);
    const svc = fd.get('q-service');
    const s = Number(fd.get('q-size'));
    const coat = fd.get('q-coat');
    const extras = fd.getAll('q-extra');
    const mult = PRICE.coat[coat];
    const lines = [[`Baño spa · ${SIZE_NAMES[s]}`, PRICE.base[s]]];
    let sub = PRICE.base[s];
    let mins = PRICE.minBath[s] + PRICE.coatMin[coat];
    if (svc === 'corte') { lines.push(['Corte de raza o a tijera', PRICE.cut[s]]); sub += PRICE.cut[s]; mins += PRICE.minCut[s]; }
    if (mult > 1) { const extra = round10(sub * (mult - 1)); lines.push([PRICE.coatName[coat], extra]); sub += extra; }
    extras.forEach(x => { const e = PRICE.extras[x]; const p = e.price(s); lines.push([e.label, p]); sub += p; mins += e.min; });
    return { svc, s, coat, extras, lines, total: round10(sub), mins: Math.round(mins / 5) * 5 };
  }
  function renderQuote(animate) {
    quote = calcQuote();
    qLines.innerHTML = quote.lines.map(([l, p]) => `<li><span>${esc(l)}</span><span>${money(p)}</span></li>`).join('');
    qTime.textContent = `≈ ${fmtMin(quote.mins)}`;
    const from = qShown, to = quote.total;
    cancelAnimationFrame(qTween);
    const show = (v) => { qTotal.textContent = qMini.textContent = money(v); };
    if (!animate || reduceMotion.matches) { qShown = to; show(to); }
    else {
      const t0 = performance.now(), d = 650;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / d);
        qShown = from + (to - from) * easeOut(k);
        show(round10(qShown));
        if (k < 1) qTween = requestAnimationFrame(tick); else { qShown = to; show(to); }
      };
      qTween = requestAnimationFrame(tick);
    }
    clearTimeout(qLiveT);
    qLiveT = setTimeout(() => { qLive.textContent = `Estimado: ${money(to)} pesos, aproximadamente ${fmtMin(quote.mins)}.`; }, 700);
  }
  qForm.addEventListener('change', () => renderQuote(true));
  renderQuote(false);
  $('[data-q-book]').addEventListener('click', () => {
    booker.prefill({ service: quote.svc, size: quote.s, species: 'perro', notes: quote.extras.length ? `Extras: ${quote.extras.map(x => PRICE.extras[x].label.toLowerCase()).join(', ')}.` : '', jump: 1 });
  });

  /* =====================================================
     Antes / después
     ===================================================== */
  const BA = [
    {
      before: 'a-antes', after: 'a-despues',
      altB: 'Antes: Lucas con el pelo largo y despeinado', altA: 'Después: Lucas recién arreglado, con pelo corto y pañoleta verde',
      service: 'Baño + corte cachorro', extras: 'Deslanado · spa de patitas', time: '2 h 10 min',
      quote: '“Llegó hecho una nube de nudos y salió moviendo la cola. Nos mandaron foto antes de recogerlo.” — Familia Ochoa'
    },
    {
      before: 'b-antes', after: 'b-despues',
      altB: 'Antes: Nube con el pelo largo y enredado sobre un sillón', altA: 'Después: Nube recién bañado y peinado, sonriendo',
      service: 'Baño spa + corte de raza', extras: 'Mascarilla · limpieza de oídos', time: '1 h 50 min',
      quote: '“Nube es otro perro, hasta huele a jardín. Y en la revisión le detectaron una otitis a tiempo.” — Andrea V.'
    }
  ];
  const baSec = $('#antes-despues');
  const compare = $('[data-compare]');
  const range = $('[data-compare-range]');
  const baTabs = $$('[data-ba-tab]');
  const baBefore = $('[data-ba-before]');
  const baAfter = $('[data-ba-after]');
  let baP = 50, baTouched = false, baIdx = 0, baAnim = 0;
  const setP = (v) => {
    baP = clamp(v, 0, 100);
    compare.style.setProperty('--p', `${baP}%`);
    range.value = String(Math.round(baP));
    range.setAttribute('aria-valuetext', `${Math.round(baP)}% de la foto de antes visible`);
  };
  setP(50);
  const fromEvent = (e) => { const r = compare.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; };
  let dragging = false;
  compare.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    dragging = true; baTouched = true; cancelAnimationFrame(baAnim);
    compare.classList.add('is-dragging');
    compare.setPointerCapture(e.pointerId);
    setP(fromEvent(e));
  });
  compare.addEventListener('pointermove', e => { if (dragging) setP(fromEvent(e)); });
  const endDrag = () => { dragging = false; compare.classList.remove('is-dragging'); };
  compare.addEventListener('pointerup', endDrag);
  compare.addEventListener('pointercancel', endDrag);
  range.addEventListener('input', () => { baTouched = true; cancelAnimationFrame(baAnim); setP(Number(range.value)); });

  // Invitación: el divisor "respira" la primera vez que aparece
  onReveal.set(compare, () => {
    if (reduceMotion.matches || baTouched) return;
    const keys = [[0, 50], [.32, 24], [.68, 74], [1, 50]];
    const t0 = performance.now() + 500, d = 2200;
    const tick = (now) => {
      if (baTouched) return;
      const k = clamp((now - t0) / d, 0, 1);
      let i = 0;
      while (i < keys.length - 2 && k > keys[i + 1][0]) i++;
      const [ka, va] = keys[i], [kb, vb] = keys[i + 1];
      setP(va + (vb - va) * easeInOut((k - ka) / (kb - ka)));
      if (k < 1) baAnim = requestAnimationFrame(tick);
    };
    baAnim = requestAnimationFrame(tick);
  });

  const setImg = (img, name, alt) => {
    img.srcset = `assets/img/${name}-700x700.webp 700w, assets/img/${name}-1100x1100.webp 1100w`;
    img.src = `assets/img/${name}-1100x1100.webp`;
    img.alt = alt;
    const holder = img.parentElement;
    holder.className = holder.className.replace(/lq-[ab]-\w+/, `lq-${name}`);
  };
  async function setPair(i, focus) {
    if (i === baIdx) return;
    baIdx = i;
    baTabs.forEach((t, j) => {
      const on = j === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    compare.setAttribute('aria-labelledby', `ba-tab-${i}`);
    if (focus) baTabs[i].focus();
    const d = BA[i];
    compare.classList.add('is-swapping');
    baSec.classList.add('is-swapping');
    await wait(reduceMotion.matches ? 0 : 320);
    setImg(baBefore, d.before, d.altB);
    setImg(baAfter, d.after, d.altA);
    $('[data-ba-f="service"]').textContent = d.service;
    $('[data-ba-f="extras"]').textContent = d.extras;
    $('[data-ba-f="time"]').textContent = d.time;
    $('[data-ba-f="quote"]').textContent = d.quote;
    baSec.classList.remove('is-swapping');
    await Promise.all([baBefore, baAfter].map(img => (img.decode ? img.decode().catch(() => {}) : wait(200))));
    if (baIdx === i) compare.classList.remove('is-swapping');
  }
  baTabs.forEach((t, i) => {
    t.addEventListener('click', () => setPair(i));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      setPair((i + (e.key === 'ArrowRight' ? 1 : -1) + baTabs.length) % baTabs.length, true);
    });
  });

  /* =====================================================
     Agenda de citas
     ===================================================== */
  const booker = (() => {
    const root = $('[data-booker]');
    const form = $('[data-booker-form]');
    const steps = $$('[data-bstep]', form);
    const dots = $$('[data-bstep-dot]', root);
    const prev = $('[data-bprev]', form);
    const next = $('[data-bnext]', form);
    const nextLabel = $('[data-bnext-label]', form);
    const navBar = $('[data-booker-nav]', form);
    const recap = $('[data-recap]', form);
    const daysEl = $('[data-days]', form);
    const slotsEl = $('[data-slots]', form);
    const slotsNote = $('[data-slots-note]', form);
    const sizeField = $('[data-size-field]', form);
    const SVC = {
      consulta: { label: 'Consulta', area: 'clinic' },
      vacunas: { label: 'Vacunas', area: 'clinic' },
      bano: { label: 'Baño spa', area: 'spa' },
      corte: { label: 'Baño + corte', area: 'spa' }
    };
    const st = { step: 0, day: null, slot: null };
    const touched = new Set();
    const val = (name) => { const el = form.elements[name]; return el ? (el.value || '').trim() : ''; };
    const service = () => (form.querySelector('[name="b-service"]:checked') || {}).value || '';
    const species = () => (form.querySelector('[name="b-species"]:checked') || {}).value || 'perro';

    // ---- Días y horarios ----
    const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    function hoursFor(d, area) {
      const wd = d.getDay();
      if (area === 'spa') return wd === 0 ? null : { from: 9 * 60, to: 16 * 60, step: 60 };
      return wd === 0 ? { from: 10 * 60, to: 13 * 60 + 30, step: 30 } : { from: 9 * 60, to: 19 * 60 + 30, step: 30 };
    }
    function slotsFor(d, area) {
      const h = hoursFor(d, area);
      if (!h) return [];
      const now = colimaNow();
      const today = dayKey(d) === dayKey(now);
      const nowMin = now.getHours() * 60 + now.getMinutes() + 60;
      const out = [];
      for (let m = h.from; m <= h.to; m += h.step) {
        const label = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
        const taken = (today && m < nowMin) || (hash(dayKey(d) + label + area) % 100) < 30;
        out.push({ label, taken });
      }
      return out;
    }
    function days() {
      const base = colimaNow();
      base.setHours(0, 0, 0, 0);
      return Array.from({ length: 14 }, (_, i) => { const d = new Date(base); d.setDate(base.getDate() + i); return d; });
    }
    const area = () => (SVC[service()] || SVC.consulta).area;
    function renderDays() {
      const a = area();
      const list = days();
      if (st.day && !slotsFor(st.day, a).some(s => !s.taken)) st.day = null;
      if (!st.day) st.day = list.find(d => slotsFor(d, a).some(s => !s.taken)) || null;
      daysEl.innerHTML = list.map((d, i) => {
        const open = slotsFor(d, a).some(s => !s.taken);
        const on = st.day && dayKey(d) === dayKey(st.day);
        const label = `${WD_LONG[d.getDay()]} ${d.getDate()} de ${MO_LONG[d.getMonth()]}${open ? '' : ', sin horarios'}`;
        return `<button type="button" class="day" role="radio" aria-checked="${on}" tabindex="${on ? 0 : -1}" aria-label="${label}" data-i="${i}"${open ? '' : ' disabled'}>
          <span class="day__wd">${i === 0 ? 'hoy' : WD[d.getDay()]}</span><span class="day__n">${d.getDate()}</span><span class="day__mo">${MO[d.getMonth()]}</span></button>`;
      }).join('');
      daysEl._list = list;
      renderSlots();
    }
    function renderSlots() {
      slotsNote.textContent = area() === 'spa' ? '· spa de lunes a sábado' : '· clínica';
      if (!st.day) { slotsEl.innerHTML = '<p class="slots__empty">No hay horarios en los próximos días. Llámanos y te hacemos espacio.</p>'; return; }
      const list = slotsFor(st.day, area());
      if (st.slot && !list.some(s => s.label === st.slot && !s.taken)) st.slot = null;
      const firstFree = list.findIndex(s => !s.taken);
      slotsEl.innerHTML = list.map((s, i) => {
        const on = s.label === st.slot;
        const focusable = on || (!st.slot && i === firstFree);
        return `<button type="button" class="slot" role="radio" aria-checked="${on}" tabindex="${focusable ? 0 : -1}" data-slot="${s.label}"${s.taken ? ' disabled aria-label="' + s.label + ', ocupado"' : ''}>${s.label}</button>`;
      }).join('');
      updateRecap();
    }
    const radioKeys = (container, sel, pick) => container.addEventListener('keydown', e => {
      const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      const items = $$(sel + ':not(:disabled)', container);
      const cur = items.indexOf(document.activeElement);
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const nextEl = items[(cur + dir + items.length) % items.length];
      if (nextEl) { pick(nextEl); }
    });
    daysEl.addEventListener('click', e => {
      const b = e.target.closest('.day');
      if (b && !b.disabled) pickDay(b);
    });
    function pickDay(b) {
      st.day = daysEl._list[Number(b.dataset.i)];
      st.slot = null;
      $$('.day', daysEl).forEach(x => { const on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
      b.focus();
      renderSlots();
      setErr('slot', '');
    }
    radioKeys(daysEl, '.day', pickDay);
    slotsEl.addEventListener('click', e => {
      const b = e.target.closest('.slot');
      if (b && !b.disabled) pickSlot(b);
    });
    function pickSlot(b) {
      st.slot = b.dataset.slot;
      $$('.slot', slotsEl).forEach(x => { const on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
      b.focus();
      setErr('slot', '');
      updateRecap();
    }
    radioKeys(slotsEl, '.slot', pickSlot);

    // ---- Validación ----
    function setErr(key, msg, field) {
      const el = $(`[data-err="${key}"]`, form);
      if (!el) return;
      el.textContent = msg;
      el.hidden = !msg;
      el.setAttribute('role', msg ? 'alert' : '');
      if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    const digits = (s) => s.replace(/\D/g, '');
    const checks = {
      0: () => {
        const ok = !!service();
        setErr('service', ok ? '' : 'Elige un servicio para continuar.');
        return ok ? null : form.querySelector('[name="b-service"]');
      },
      1: () => {
        let first = null;
        const pet = form.elements['b-pet'];
        if (val('b-pet').length < 2) { setErr('pet', 'Escribe el nombre de tu mascota.', pet); first = pet; } else setErr('pet', '', pet);
        if (species() === 'gato' && area() === 'spa') {
          setErr('species', 'El spa es solo para perros. Para gatos ofrecemos baño médico en clínica: vuelve y elige «Consulta».');
          first = first || form.querySelector('[name="b-species"]:checked');
        } else setErr('species', '');
        return first;
      },
      2: () => {
        const ok = !!st.slot;
        setErr('slot', ok ? '' : 'Elige un horario disponible.');
        return ok ? null : (slotsEl.querySelector('.slot[tabindex="0"]') || slotsEl.querySelector('.slot:not(:disabled)'));
      },
      3: () => {
        let first = null;
        const name = form.elements['b-name'], phone = form.elements['b-phone'];
        if (val('b-name').length < 2) { setErr('name', 'Escribe tu nombre para saber a quién confirmar.', name); first = name; } else setErr('name', '', name);
        const d = digits(val('b-phone'));
        const okPhone = d.length === 10 || (d.length === 12 && d.startsWith('52'));
        if (!okPhone) { setErr('phone', 'Escribe un WhatsApp de 10 dígitos, por ejemplo 312 123 4567.', phone); first = first || phone; } else setErr('phone', '', phone);
        return first;
      }
    };
    // Validación al salir del campo (solo después de que lo tocaron)
    ['b-pet', 'b-name', 'b-phone'].forEach(n => {
      const el = form.elements[n];
      el.addEventListener('blur', () => { if (el.value.trim()) touched.add(n); if (touched.has(n)) checks[n === 'b-pet' ? 1 : 3](); });
      el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') checks[n === 'b-pet' ? 1 : 3](); });
    });

    // ---- Resumen ----
    function fmtDay(d) { return `${WD_LONG[d.getDay()]} ${d.getDate()} de ${MO_LONG[d.getMonth()]}`; }
    function updateRecap() {
      const parts = [];
      const s = SVC[service()];
      if (s) parts.push(s.label);
      if (val('b-pet')) parts.push(val('b-pet'));
      if (st.day && st.slot) parts.push(`${WD[st.day.getDay()]} ${st.day.getDate()} ${MO[st.day.getMonth()]}, ${st.slot}`);
      recap.textContent = st.step > 0 && st.step < 4 ? parts.join(' · ') : '';
    }
    function onSpeciesChange() {
      sizeField.hidden = species() === 'gato';
      if (species() !== 'gato' || area() !== 'spa') setErr('species', '');
    }
    form.addEventListener('change', e => {
      if (e.target.name === 'b-service') { setErr('service', ''); st.slot = null; renderDays(); updateRecap(); }
      if (e.target.name === 'b-species') onSpeciesChange();
    });

    // ---- Pasos ----
    function go(i, opts = {}) {
      const back = i < st.step;
      steps[st.step].hidden = true;
      st.step = i;
      const el = steps[i];
      el.hidden = false;
      el.classList.remove('is-entering', 'is-back');
      if (!reduceMotion.matches) { void el.offsetWidth; el.classList.add('is-entering'); if (back) el.classList.add('is-back'); }
      dots.forEach((d, j) => { d.classList.toggle('is-current', j === i); d.classList.toggle('is-done', j < i); if (j === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prev.hidden = i === 0 || i === 4;
      navBar.hidden = i === 4;
      nextLabel.textContent = i === 3 ? 'Apartar cita' : 'Continuar';
      if (i === 2) renderDays();
      updateRecap();
      if (opts.focus !== false) {
        const r = root.getBoundingClientRect();
        if (r.top < navH() || r.top > window.innerHeight * .5) scrollToY(r.top + window.scrollY - navH() - 12);
        const target = i === 4 ? el : (el.querySelector('input:not([type="radio"]), .bstep__title, legend') || el);
        if (!target.hasAttribute('tabindex') && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(target.tagName)) target.setAttribute('tabindex', '-1');
        setTimeout(() => target.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 60);
      }
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (st.step > 3) return;
      const bad = checks[st.step]();
      if (bad) { bad.focus({ preventScroll: false }); return; }
      if (st.step === 3) { finish(); return; }
      go(st.step + 1);
    });
    prev.addEventListener('click', () => go(Math.max(0, st.step - 1)));

    function finish() {
      const s = SVC[service()];
      const isDog = species() === 'perro';
      const size = Number(val('b-size'));
      const petLine = `${val('b-pet')} (${species()}${isDog ? `, talla ${SIZES[size]}` : ''}${val('b-breed') ? `, ${val('b-breed')}` : ''})`;
      const when = `${fmtDay(st.day)}, ${st.slot} h`;
      const rows = [['Servicio', s.label], ['Mascota', petLine], ['Fecha', when], ['A nombre de', val('b-name')], ['WhatsApp', val('b-phone')]];
      if (val('b-notes')) rows.push(['Notas', val('b-notes')]);
      $('[data-summary]', form).innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
      const msg = `Hola Salvia, quiero confirmar mi cita:\n• Servicio: ${s.label}\n• Mascota: ${petLine}\n• Fecha: ${when}\n• Nombre: ${val('b-name')}${val('b-notes') ? `\n• Notas: ${val('b-notes')}` : ''}`;
      $('[data-wa-confirm]', form).href = waLink(msg);
      go(4);
    }
    $('[data-book-again]', form).addEventListener('click', () => {
      form.reset();
      st.day = null; st.slot = null;
      touched.clear();
      $$('[data-err]', form).forEach(e => { e.hidden = true; });
      $$('[aria-invalid]', form).forEach(e => e.removeAttribute('aria-invalid'));
      onSpeciesChange();
      go(0);
    });

    onSpeciesChange();
    return {
      prefill({ service: svc, size, species: sp, notes, jump }) {
        if (st.step === 4) { form.reset(); st.day = null; st.slot = null; }
        const r = form.querySelector(`[name="b-service"][value="${svc}"]`);
        if (r) { r.checked = true; setErr('service', ''); }
        if (sp) { const x = form.querySelector(`[name="b-species"][value="${sp}"]`); if (x) x.checked = true; }
        if (size != null) form.elements['b-size'].value = String(size);
        if (notes) form.elements['b-notes'].value = notes;
        onSpeciesChange();
        st.slot = null;
        go(jump ? 1 : 0, { focus: false });
      }
    };
  })();

  /* =====================================================
     Abierto ahora
     ===================================================== */
  (() => {
    const box = $('[data-open-now]');
    const txt = $('[data-open-text]');
    const update = () => {
      const n = colimaNow();
      const m = n.getHours() * 60 + n.getMinutes();
      const sun = n.getDay() === 0;
      const open = sun ? m >= 600 && m < 840 : m >= 540 && m < 1200;
      box.classList.toggle('is-closed', !open);
      txt.textContent = open ? `Clínica abierta · cierra a las ${sun ? '14:00' : '20:00'}` : 'Clínica cerrada · urgencias 24 h activas';
    };
    update();
    setInterval(update, 60000);
  })();

  /* =====================================================
     Cursor contextual (solo puntero fino)
     ===================================================== */
  (() => {
    if (!finePointer.matches || reduceMotion.matches) return;
    const el = $('[data-cursor-el]');
    const label = $('[data-cursor-label]');
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const loop = () => {
      cx += (x - cx) * .22; cy += (y - cy) * .22;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0;
    };
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      el.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const lab = t.closest('[data-cursor]');
      const link = t.closest('a, button, label, select, .size, .chip');
      el.classList.toggle('is-label', !!lab);
      el.classList.toggle('is-link', !lab && !!link);
      if (lab) label.textContent = lab.dataset.cursor;
    });
    document.documentElement.addEventListener('pointerleave', () => el.classList.remove('is-on'));
  })();
})();
