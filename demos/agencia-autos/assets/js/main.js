/* NEVADO — interacción y movimiento (sin dependencias) */
(() => {
  'use strict';

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const easeInOut = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const easeOut = (k) => 1 - Math.pow(1 - k, 4);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const fmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
  const money = (n) => '$' + fmt.format(Math.round(n));
  const digits = (s) => String(s).replace(/\D/g, '');

  const WA = '523120000000';
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const RATE = 0.139;
  const payment = (principal, months) => {
    const r = RATE / 12;
    return principal <= 0 ? 0 : principal * r / (1 - Math.pow(1 + r, -months));
  };

  /* =====================================================
     Inventario (demo)
     ===================================================== */
  const CARS = [
    { id: 'q8', make: 'Audi', model: 'Q8', trim: '55 TFSI S line', year: 2021, km: 29700, price: 1349000, type: 'SUV', trans: 'Tiptronic 8 vel.', short: 'Automática', engine: '3.0 L V6 turbo', fuel: 'Gasolina · Mild hybrid', color: 'Blanco Glaciar', owners: 1, tag: 'Destacado', alt: 'Audi Q8 blanca estacionada entre árboles', feats: ['Virtual Cockpit y doble pantalla táctil', 'Suspensión neumática adaptativa', 'Audio Bang & Olufsen 3D', 'Techo panorámico'] },
    { id: 'cx5', make: 'Mazda', model: 'CX-5', trim: 'i Grand Touring', year: 2022, km: 31200, price: 489900, type: 'SUV', trans: 'Automática 6 vel.', short: 'Automática', engine: '2.5 L · 4 cil.', fuel: 'Gasolina', color: 'Blanco Perla', owners: 1, tag: 'Un dueño', alt: 'Mazda CX-5 blanca en un estacionamiento abierto', feats: ['Asientos de piel con calefacción', 'Quemacocos eléctrico', 'Head-up display', 'Apple CarPlay y Android Auto'] },
    { id: 'tacoma', make: 'Toyota', model: 'Tacoma', trim: 'TRD Off-Road 4x4', year: 2020, km: 61000, price: 689900, type: 'Pickup', trans: 'Automática 6 vel.', short: 'Automática', engine: '3.5 L V6', fuel: 'Gasolina', color: 'Arena', owners: 1, tag: 'Recién llegado', alt: 'Toyota Tacoma color arena con llantas todo terreno en un camino de tierra', feats: ['Diferencial trasero bloqueable', 'Crawl Control y Multi-Terrain Select', 'Llantas todo terreno', 'Caja con rieles ajustables'] },
    { id: 'serie3', make: 'BMW', model: 'Serie 3', trim: '330i Sport Line', year: 2020, km: 41000, price: 629000, type: 'Sedán', trans: 'Steptronic 8 vel.', short: 'Automática', engine: '2.0 L turbo', fuel: 'Gasolina', color: 'Gris Mineral', owners: 1, tag: 'Recién llegado', alt: 'BMW Serie 3 gris oscuro de frente, con montañas detrás', feats: ['BMW Live Cockpit', 'Faros LED adaptativos', 'Asistente de estacionamiento', 'Asientos deportivos'] },
    { id: 'wrangler', make: 'Jeep', model: 'Wrangler Unlimited', trim: 'Sahara 4x4', year: 2019, km: 52300, price: 699000, type: 'SUV', trans: 'Automática 8 vel.', short: 'Automática', engine: '3.6 L V6', fuel: 'Gasolina', color: 'Negro', owners: 2, tag: '4x4', alt: 'Jeep Wrangler negro en un paisaje desértico al atardecer', feats: ['Tracción Selec-Trac 4x4', 'Toldo rígido desmontable', 'Pantalla Uconnect 8.4"', 'Rines de 18"'] },
    { id: 'ram', make: 'RAM', model: '1500', trim: 'Laramie Crew Cab', year: 2021, km: 39800, price: 849000, type: 'Pickup', trans: 'Automática 8 vel.', short: 'Automática', engine: '5.7 L V8 Hemi', fuel: 'Gasolina · eTorque', color: 'Plata', owners: 1, tag: 'Garantía vigente', alt: 'RAM 1500 plata frente al mar al atardecer', feats: ['Pantalla vertical de 12"', 'Asientos ventilados', 'RamBox en la caja', 'Cámara 360°'] },
    { id: 'gti', make: 'Volkswagen', model: 'Golf GTI', trim: 'DSG', year: 2019, km: 44100, price: 429900, type: 'Hatchback', trans: 'DSG 7 vel.', short: 'DSG', engine: '2.0 L TSI · 230 hp', fuel: 'Gasolina', color: 'Gris Indio', owners: 1, tag: 'Un dueño', alt: 'Volkswagen Golf GTI gris en una calle', feats: ['Diferencial autoblocante VAQ', 'Active Info Display', 'Asientos con tela tartán', 'Faros LED'] },
    { id: 'cayenne', make: 'Porsche', model: 'Cayenne', trim: '3.0 V6', year: 2018, km: 58200, price: 1089000, type: 'SUV', trans: 'Tiptronic S 8 vel.', short: 'Automática', engine: '3.0 L V6 turbo', fuel: 'Gasolina', color: 'Negro Jet', owners: 2, tag: 'Servicios en agencia', alt: 'Porsche Cayenne negra estacionada frente a un muro de ladrillo', feats: ['Paquete Sport Chrono', 'PCM con navegación', 'Asientos de piel con memoria', 'Rines de 21"'] },
    { id: 'crv', make: 'Honda', model: 'CR-V', trim: 'Touring', year: 2020, km: 48900, price: 439900, type: 'SUV', trans: 'CVT', short: 'CVT', engine: '1.5 L turbo', fuel: 'Gasolina', color: 'Blanco Platino', owners: 1, tag: 'Servicios en agencia', alt: 'Honda CR-V blanca sobre un camino mojado con montañas nevadas al fondo', feats: ['Honda Sensing', 'Quemacocos', 'Cajuela eléctrica manos libres', 'Sensores de estacionamiento'] },
    { id: 'lobo', make: 'Ford', model: 'Lobo', trim: 'Lariat 4x4', year: 2019, km: 74500, price: 629900, type: 'Pickup', trans: 'Automática 10 vel.', short: 'Automática', engine: '3.5 L EcoBoost', fuel: 'Gasolina', color: 'Negro Ágata', owners: 2, tag: '', alt: 'Ford Lobo negra en una carretera del desierto', feats: ['Tracción 4x4 electrónica', 'SYNC 3 con pantalla de 8"', 'Asientos de piel ventilados', 'Cámara de 360°'] },
    { id: 'corolla', make: 'Toyota', model: 'Corolla', trim: 'Híbrido', year: 2021, km: 35800, price: 379900, type: 'Sedán', trans: 'e-CVT', short: 'e-CVT', engine: '1.8 L híbrido', fuel: 'Híbrido', color: 'Blanco', owners: 1, tag: 'Híbrido', alt: 'Toyota Corolla blanco junto al mar', feats: ['Toyota Safety Sense', 'Control crucero adaptativo', 'Pantalla táctil de 8"', 'Rendimiento de ciudad sobresaliente'] },
    { id: 'civic', make: 'Honda', model: 'Civic', trim: 'Touring', year: 2020, km: 50600, price: 369900, type: 'Sedán', trans: 'CVT', short: 'CVT', engine: '1.5 L turbo', fuel: 'Gasolina', color: 'Gris Lunar', owners: 1, tag: '', alt: 'Honda Civic gris en un día de niebla', feats: ['Asientos de piel', 'Audio premium de 10 bocinas', 'LaneWatch', 'Encendido remoto'] }
  ];
  CARS.forEach((c, i) => { c.rank = i; c.name = `${c.make} ${c.model}`; c.month = payment(c.price * .8, 60); });
  const byId = (id) => CARS.find(c => c.id === id);

  /* =====================================================
     Imágenes: precarga anticipada + aparecer ya decodificadas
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
  }, { rootMargin: '160% 100% 160% 100%' });
  const watchImg = (img) => {
    if (img.hasAttribute('data-fade')) fadeIn(img);
    if (img.loading === 'lazy') preObs.observe(img);
  };
  $$('img').forEach(watchImg);

  const imgReady = (el) => {
    const img = el.tagName === 'IMG' ? el : $('img', el);
    if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
    img.loading = 'eager';
    const decoded = img.decode ? img.decode().catch(() => {}) : new Promise(r => img.addEventListener('load', r, { once: true }));
    return Promise.race([decoded, wait(1100)]);
  };

  /* =====================================================
     Intro
     ===================================================== */
  const hero = $('[data-hero]');
  const heroImg = $('.hero__base');
  const heroIn = () => {
    hero.classList.add('is-in');
    setTimeout(() => hero.classList.add('is-settled'), 1700);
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
      try { sessionStorage.setItem('nevado-intro', '1'); } catch (e) { /* nada */ }
      setTimeout(heroIn, 380);
      setTimeout(() => html.classList.remove('intro-out'), 1300);
    };
    Promise.race([Promise.all([heroReady, fontsReady]), wait(3400)])
      .then(() => setTimeout(endIntro, Math.max(0, 2100 - (performance.now() - t0))));
    $('[data-intro]').addEventListener('click', endIntro);
  } else {
    requestAnimationFrame(() => requestAnimationFrame(heroIn));
  }

  /* =====================================================
     Scroll con inercia (solo mouse/trackpad)
     ===================================================== */
  const locked = () => document.body.classList.contains('menu-open') || html.classList.contains('is-intro') || html.classList.contains('sheet-open');
  const smooth = (() => {
    if (!finePointer.matches || reduceMotion.matches) return null;
    html.classList.add('smooth');
    let target = window.scrollY, current = target, raf = 0, last = 0, tween = null;
    const maxY = () => html.scrollHeight - window.innerHeight;
    const scrollable = (el) => {
      for (let n = el; n && n !== document.body && n !== html; n = n.parentElement) {
        if (n.scrollHeight > n.clientHeight + 1) {
          const oy = getComputedStyle(n).overflowY;
          if (oy === 'auto' || oy === 'scroll') return true;
        }
      }
      return false;
    };
    function step(now) {
      const dt = Math.min(64, now - (last || now));
      last = now;
      if (tween) {
        const k = Math.min(1, (now - tween.t0) / tween.d);
        const e = k < .5 ? 8 * k ** 4 : 1 - Math.pow(-2 * k + 2, 4) / 2;
        current = tween.from + (tween.to - tween.from) * e;
        target = current;
        if (k >= 1) tween = null;
      } else {
        const f = 1 - Math.pow(1 - 0.09, dt / 16.67);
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
        tween = { from, to, t0: performance.now(), d: Math.min(2200, 800 + Math.abs(to - from) * 0.2) };
        current = from;
        run();
      }
    };
  })();
  const scrollToY = (y) => {
    if (smooth) smooth.to(y);
    else window.scrollTo({ top: y, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };
  const navH = () => $('[data-nav]').offsetHeight;
  // Para el hero, "arriba" es 0; para lo demás, compensar la barra
  const yOf = (el) => (el === hero ? 0 : el.getBoundingClientRect().top + window.scrollY - (el.id === 'main' ? 0 : navH() - 1));

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    scrollToY(yOf(target));
    try { history.replaceState(null, '', id); } catch (err) { /* sin historial */ }
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* =====================================================
     Navegación
     ===================================================== */
  const nav = $('[data-nav]');
  const menu = $('[data-menu]');
  const burger = $('[data-menu-toggle]');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    $('.sr-only', burger).textContent = open ? 'Cerrar menú' : 'Abrir menú';
    document.body.classList.toggle('menu-open', open);
    nav.classList.toggle('is-menu', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = $('a', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 300);
    } else {
      menu.classList.remove('is-open');
      const done = () => { if (!menuOpen) menu.hidden = true; };
      reduceMotion.matches ? done() : setTimeout(done, 800);
    }
  }
  burger.addEventListener('click', () => setMenu(!menuOpen));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = $$('.nav__links a');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) secObs.observe(s); });

  /* =====================================================
     Texto: títulos con máscara + manifiesto palabra por palabra
     ===================================================== */
  $$('[data-reveal="words"]').forEach(el => {
    let i = 0;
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
  });
  const manifesto = $('[data-words]');
  if (manifesto) {
    const words = manifesto.textContent.trim().split(/\s+/);
    manifesto.innerHTML = words.map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');
    manifesto.style.setProperty('--n', words.length);
    manifesto.setAttribute('data-split', '');
  }

  /* =====================================================
     Revelados
     ===================================================== */
  const onReveal = new Map();
  const reveal = (el) => {
    const go = () => { el.classList.add('is-in'); const cb = onReveal.get(el); if (cb) cb(); };
    if (el.dataset.reveal === 'mask') imgReady(el).then(go); else go();
  };
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); revObs.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  let pending = [];
  const observeReveal = (el) => { pending.push(el); revObs.observe(el); };
  $$('[data-reveal]').forEach(observeReveal);
  function sweepReveals() {
    const vh = window.innerHeight;
    pending = pending.filter(el => {
      if (el.classList.contains('is-in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.width) { reveal(el); revObs.unobserve(el); return false; }
      return true;
    });
  }

  // Contadores
  $$('[data-count]').forEach(el => {
    const holder = el.closest('[data-reveal]') || el;
    const to = parseFloat(el.dataset.count);
    const dec = Number(el.dataset.dec || 0);
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    const show = (v) => { el.textContent = pre + (dec ? v.toFixed(dec) : fmt.format(Math.round(v))) + suf; };
    if (reduceMotion.matches) return;
    show(0);
    onReveal.set(holder, () => {
      const t0 = performance.now(), d = 1700;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / d);
        show(to * easeOut(k));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });

  /* =====================================================
     HERO: reflector + las luces se encienden con el scroll
     ===================================================== */
  const stage = $('[data-hero-stage]');
  const media = $('[data-hero-media]');
  const lit = $('[data-hero-lit]');
  const shade = $('[data-hero-shade]');
  const heroCopy = $('[data-hero-copy]');
  const heroSpecs = $('[data-hero-specs]');
  const heroHint = $('[data-hero-hint]');
  const heroScroll = $('.hero__scroll');
  $('[data-hint-text]').textContent = finePointer.matches ? 'Mueve el cursor para iluminar' : 'Toca y desliza para iluminar';

  const heroFx = (() => {
    if (reduceMotion.matches) return null;
    let mw = 1, mh = 1, car = { x: 0, y: 0, w: 1, h: 1 }, r0 = 220, diag = 1;
    let x = 0, y = 0, tx = 0, ty = 0, lastMove = -1e9, raf = 0, visible = true, t = 0, lastT = 0;
    let lastVals = '';

    function measure() {
      mw = media.clientWidth; mh = media.clientHeight;
      const iw = heroImg.naturalWidth || 2000, ih = heroImg.naturalHeight || 1250;
      const fit = getComputedStyle(heroImg).objectFit;
      const s = fit === 'contain' ? Math.min(mw / iw, mh / ih) : Math.max(mw / iw, mh / ih);
      const dw = iw * s, dh = ih * s;
      const ox = (mw - dw) / 2, oy = (mh - dh) / 2;
      car = { x: ox + dw * .5, y: oy + dh * .47, w: dw * .4, h: dh * .14 };
      r0 = clamp(dw * (finePointer.matches ? .15 : .2), 110, 320);
      diag = Math.hypot(mw, mh);
      if (!x) { x = tx = car.x - car.w * .5; y = ty = car.y; }
    }
    function setTarget(cx, cy) {
      const r = media.getBoundingClientRect();
      tx = cx - r.left; ty = cy - r.top;
      lastMove = performance.now();
    }
    stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') setTarget(e.clientX, e.clientY); }, { passive: true });
    stage.addEventListener('touchstart', e => { const p = e.touches[0]; setTarget(p.clientX, p.clientY); }, { passive: true });
    stage.addEventListener('touchmove', e => { const p = e.touches[0]; setTarget(p.clientX, p.clientY); }, { passive: true });

    function draw(now) {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(64, now - (lastT || now)); lastT = now;
      t += dt / 1000;
      const vh = window.innerHeight;
      const hr = hero.getBoundingClientRect();
      const p = clamp(-hr.top / Math.max(1, hr.height - vh), 0, 1);

      // Recorrido automático cuando nadie mueve la luz
      if (now - lastMove > 2400) {
        tx = car.x + Math.sin(t * .42) * car.w * .9;
        ty = car.y + Math.sin(t * .84 + 1) * car.h;
      }
      const f = 1 - Math.pow(1 - (now - lastMove > 2400 ? .035 : .14), dt / 16.67);
      x += (tx - x) * f; y += (ty - y) * f;

      const L = easeInOut(clamp((p - .06) / .55, 0, 1));
      const r = r0 + L * diag * 1.15;
      const vals = `${x.toFixed(1)}|${y.toFixed(1)}|${r.toFixed(1)}`;
      if (vals !== lastVals) {
        lastVals = vals;
        media.style.setProperty('--x', x.toFixed(1) + 'px');
        media.style.setProperty('--y', y.toFixed(1) + 'px');
        media.style.setProperty('--r', r.toFixed(1) + 'px');
      }
      shade.style.opacity = (.9 * (1 - L)).toFixed(3);
      media.style.setProperty('--glow', (1 - L).toFixed(3));
      lit.style.opacity = (1 - L * .55).toFixed(3);

      if (hero.classList.contains('is-in')) {
        const c = 1 - clamp((p - .03) / .26, 0, 1);
        heroCopy.style.opacity = c.toFixed(3);
        heroCopy.style.transform = `translate3d(0, ${(-(1 - c) * 40).toFixed(1)}px, 0)`;
        heroHint.style.opacity = heroScroll.style.opacity = c.toFixed(3);
        heroCopy.style.visibility = c < .01 ? 'hidden' : '';
      }
      const s = clamp((p - .42) / .3, 0, 1);
      heroSpecs.style.opacity = s.toFixed(3);
      heroSpecs.style.transform = `translate3d(0, ${((1 - s) * 24).toFixed(1)}px, 0)`;
    }
    const play = () => { if (!raf && visible && !document.hidden) { lastT = 0; raf = requestAnimationFrame(draw); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? play() : stop(); }).observe(hero);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
    new ResizeObserver(measure).observe(media);
    heroImg.addEventListener('load', measure);
    measure();
    play();
    return { measure };
  })();
  if (!heroFx) hero.classList.add('is-in');

  /* =====================================================
     Inventario: filtros, orden, FLIP y ficha
     ===================================================== */
  const grid = $('[data-grid]');
  const countLabel = $('[data-count-label]');
  const empty = $('[data-empty]');
  const fBrand = $('[data-f="brand"]');
  const fPrice = $('[data-f="price"]');
  const fSort = $('[data-f="sort"]');
  const priceOut = $('[data-price-out]');
  const chips = $$('.chip');
  const state = { type: '', brand: '', max: Number(fPrice.max), sort: 'featured' };

  [...new Set(CARS.map(c => c.make))].sort((a, b) => a.localeCompare(b, 'es')).forEach(m => fBrand.add(new Option(m, m)));

  const cardHTML = (c, i) => `
    <div class="car__media lq-${c.id}">
      <img src="assets/img/${c.id}-640x480.webp" srcset="assets/img/${c.id}-640x480.webp 640w, assets/img/${c.id}-1200x900.webp 1200w" sizes="(min-width: 1100px) 30vw, (min-width: 700px) 46vw, 92vw" width="1200" height="900" alt="${c.alt}" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" data-fade>
    </div>
    ${c.tag ? `<span class="car__tag">${c.tag}</span>` : ''}
    <span class="car__go" aria-hidden="true"><svg><use href="#i-arrow-up"/></svg></span>
    <div class="car__body">
      <p class="car__meta">${c.year} · ${fmt.format(c.km)} km · ${c.short}</p>
      <h3 class="car__title"><button type="button" class="car__link" data-open="${c.id}" aria-label="${c.name} ${c.year}, ${money(c.price)}. Ver ficha">${c.name}</button></h3>
      <p class="car__trim">${c.trim}</p>
      <div class="car__price"><b>${money(c.price)}</b><small>desde ${money(c.month)}/mes*</small></div>
    </div>`;

  const cards = new Map();
  CARS.forEach((c, i) => {
    const li = document.createElement('li');
    li.className = 'car';
    li.dataset.id = c.id;
    li.dataset.cursor = 'view';
    li.setAttribute('data-reveal', '');
    li.style.setProperty('--d', i % 3);
    li.innerHTML = cardHTML(c, i);
    grid.appendChild(li);
    cards.set(c.id, li);
    $$('img', li).forEach(watchImg);
    observeReveal(li);
  });

  const setFill = (input) => {
    const min = Number(input.min), max = Number(input.max);
    input.style.setProperty('--fill', ((Number(input.value) - min) / (max - min) * 100).toFixed(1) + '%');
  };

  function applyFilters(animate = true) {
    const list = CARS
      .filter(c => (!state.type || c.type === state.type) && (!state.brand || c.make === state.brand) && c.price <= state.max)
      .sort((a, b) => {
        switch (state.sort) {
          case 'price-asc': return a.price - b.price;
          case 'price-desc': return b.price - a.price;
          case 'year': return b.year - a.year || a.km - b.km;
          case 'km': return a.km - b.km;
          default: return a.rank - b.rank;
        }
      });
    const doAnim = animate && !reduceMotion.matches && typeof Element.prototype.animate === 'function';
    const first = new Map();
    if (doAnim) cards.forEach((li, id) => { if (!li.hidden) first.set(id, li.getBoundingClientRect()); });

    const keep = new Set(list.map(c => c.id));
    cards.forEach((li, id) => { li.hidden = !keep.has(id); });
    list.forEach(c => grid.appendChild(cards.get(c.id)));

    const n = list.length;
    countLabel.textContent = n === 0 ? 'Sin coincidencias' : `${n} ${n === 1 ? 'auto disponible' : 'autos disponibles'}`;
    empty.hidden = n !== 0;

    if (!doAnim) return;
    let k = 0;
    list.forEach(c => {
      const li = cards.get(c.id);
      li.classList.add('is-in');
      const a = first.get(c.id);
      const b = li.getBoundingClientRect();
      if (b.bottom < -200 || b.top > window.innerHeight + 200) return;
      if (a) {
        const dx = a.left - b.left, dy = a.top - b.top;
        if (Math.abs(dx) + Math.abs(dy) < 1) return;
        li.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(.16,1,.3,1)' });
      } else {
        li.animate([{ opacity: 0, transform: 'translateY(20px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 650, delay: (k++) * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      }
    });
  }

  chips.forEach(ch => ch.addEventListener('click', () => {
    chips.forEach(c => c.setAttribute('aria-pressed', String(c === ch)));
    state.type = ch.dataset.type;
    applyFilters();
  }));
  fBrand.addEventListener('change', () => { state.brand = fBrand.value; applyFilters(); });
  fSort.addEventListener('change', () => { state.sort = fSort.value; applyFilters(); });
  let priceT = 0;
  fPrice.addEventListener('input', () => {
    state.max = Number(fPrice.value);
    priceOut.textContent = money(state.max);
    setFill(fPrice);
    clearTimeout(priceT);
    priceT = setTimeout(() => applyFilters(), 120);
  });
  $('[data-reset]').addEventListener('click', () => {
    state.type = ''; state.brand = ''; state.sort = 'featured'; state.max = Number(fPrice.max);
    chips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === 0)));
    fBrand.value = ''; fSort.value = 'featured'; fPrice.value = fPrice.max;
    priceOut.textContent = money(state.max); setFill(fPrice);
    applyFilters();
    chips[0].focus();
  });
  setFill(fPrice);
  applyFilters(false);

  // Ficha (dialog)
  const sheet = $('[data-sheet]');
  const sheetMedia = $('[data-sheet-media]');
  const sheetImg = $('[data-sheet-img]');
  let sheetCar = null, sheetOpener = null, closingT = 0;
  function openSheet(id, opener) {
    const c = byId(id);
    if (!c || typeof sheet.showModal !== 'function') return;
    sheetCar = c; sheetOpener = opener || null;
    clearTimeout(closingT);
    sheetMedia.className = 'sheet__media lq-' + c.id;
    sheetImg.removeAttribute('src');
    sheetImg.src = `assets/img/${c.id}-1200x900.webp`;
    sheetImg.alt = c.alt;
    $('[data-sheet-type]').textContent = `${c.type} · ${c.year}`;
    $('[data-sheet-title]').textContent = c.name;
    $('[data-sheet-trim]').textContent = c.trim;
    $('[data-sheet-price]').textContent = money(c.price);
    $('[data-sheet-month]').textContent = money(c.month);
    const specs = [['Año', c.year], ['Kilometraje', fmt.format(c.km) + ' km'], ['Transmisión', c.trans], ['Motor', c.engine], ['Combustible', c.fuel], ['Color', c.color], ['Dueños', c.owners === 1 ? 'Un dueño' : c.owners + ' dueños'], ['Ubicación', 'Lote Colima']];
    $('[data-sheet-specs]').innerHTML = specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('[data-sheet-feats]').innerHTML = c.feats.map(f => `<li><svg aria-hidden="true"><use href="#i-check"/></svg>${f}</li>`).join('');
    $('[data-sheet-wa]').href = waLink(`Hola Nevado, me interesa el ${c.name} ${c.trim} ${c.year} (${money(c.price)}). ¿Sigue disponible?`);
    $('.sheet__panel', sheet).scrollTop = 0;
    sheet.classList.remove('is-closing');
    sheet.showModal();
    html.classList.add('sheet-open');
    requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('is-open')));
  }
  function closeSheet() {
    if (!sheet.open) return;
    sheet.classList.add('is-closing');
    sheet.classList.remove('is-open');
    closingT = setTimeout(() => sheet.close(), reduceMotion.matches ? 0 : 430);
  }
  sheet.addEventListener('close', () => {
    sheet.classList.remove('is-open', 'is-closing');
    html.classList.remove('sheet-open');
    if (sheetOpener && document.contains(sheetOpener)) sheetOpener.focus({ preventScroll: true });
  });
  sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  $('[data-sheet-close]').addEventListener('click', closeSheet);
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (b) openSheet(b.dataset.open, b);
  });
  $('[data-sheet-calc]').addEventListener('click', () => {
    const c = sheetCar;
    sheetOpener = null;
    closeSheet();
    if (c) { calcCar.value = c.id; priceIn.value = money(c.price); updateCalc(); }
    setTimeout(() => scrollToY(yOf($('#credito'))), 200);
  });

  /* =====================================================
     Certificación: escena fija
     ===================================================== */
  const ins = $('[data-inspect]');
  const steps = $$('.istep', ins);
  const spots = $$('.spot', ins);
  const insBar = $('[data-inspect-bar]');
  let insStep = -1, insPinned = false;
  function setStep(i) {
    if (i === insStep) return;
    insStep = i;
    steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
    spots.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.classList.toggle('is-lit', k <= i);
      s.setAttribute('aria-pressed', String(k === i));
    });
  }
  function layoutInspect() {
    const want = !reduceMotion.matches && window.innerHeight >= 560 && window.innerWidth >= 340;
    if (want === insPinned) return;
    insPinned = want;
    ins.classList.toggle('is-pinned', want);
    if (!want) { steps.forEach(s => s.classList.add('is-active')); spots.forEach(s => s.classList.add('is-lit')); insStep = -1; }
    else { insStep = -1; setStep(0); }
  }
  spots.forEach((s, i) => s.addEventListener('click', () => {
    if (insPinned) {
      const top = ins.getBoundingClientRect().top + window.scrollY;
      const dist = ins.offsetHeight - window.innerHeight;
      scrollToY(top + dist * (i + .5) / spots.length);
    } else {
      spots.forEach((x, k) => x.classList.toggle('is-active', k === i));
      steps[i].scrollIntoView({ block: 'nearest', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
  }));

  /* =====================================================
     Calculadora de crédito
     ===================================================== */
  const calc = $('[data-calc]');
  const calcCar = $('[data-c="car"]', calc);
  const priceIn = $('[data-c="price"]', calc);
  const downIn = $('[data-c="down"]', calc);
  const downOut = $('[data-c-down-out]', calc);
  const payEl = $('[data-pay]', calc);
  const finEl = $('[data-fin]', calc);
  const intEl = $('[data-int]', calc);
  const live = $('[data-calc-live]', calc);
  const bars = [$('[data-bar-down]'), $('[data-bar-fin]'), $('[data-bar-int]')];
  CARS.slice().sort((a, b) => a.price - b.price).forEach(c => calcCar.add(new Option(`${c.name} ${c.year} · ${money(c.price)}`, c.id)));
  calcCar.value = 'cx5';
  let payShown = 0, payAnim = 0, liveT = 0;
  function tweenPay(to) {
    cancelAnimationFrame(payAnim);
    if (reduceMotion.matches) { payShown = to; payEl.textContent = money(to); return; }
    const from = payShown, t0 = performance.now(), d = 650;
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / d);
      payShown = from + (to - from) * easeOut(k);
      payEl.textContent = money(payShown);
      if (k < 1) payAnim = requestAnimationFrame(tick);
    };
    payAnim = requestAnimationFrame(tick);
  }
  function updateCalc() {
    const P = Math.min(Number(digits(priceIn.value)) || 0, 20000000);
    const d = Number(downIn.value) / 100;
    const n = Number(calc.elements.term.value);
    const down = P * d, fin = P - down;
    const pay = payment(fin, n);
    const interest = Math.max(0, pay * n - fin);
    downOut.textContent = `${downIn.value}% · ${money(down)}`;
    setFill(downIn);
    finEl.textContent = money(fin);
    intEl.textContent = money(interest);
    const tot = down + fin + interest || 1;
    [down, fin, interest].forEach((v, i) => { bars[i].style.flexGrow = (v / tot * 100).toFixed(2); });
    tweenPay(pay);
    const c = byId(calcCar.value);
    $('[data-calc-wa]').href = waLink(`Hola Nevado, quiero precalificar para ${c ? `el ${c.name} ${c.year}` : 'un auto'} de ${money(P)}, con ${downIn.value}% de enganche (${money(down)}) a ${n} meses. Mensualidad estimada: ${money(pay)}.`);
    clearTimeout(liveT);
    liveT = setTimeout(() => { live.textContent = `Mensualidad estimada ${money(pay)} al mes durante ${n} meses.`; }, 700);
  }
  calcCar.addEventListener('change', () => {
    const c = byId(calcCar.value);
    if (c) priceIn.value = money(c.price);
    updateCalc();
  });
  priceIn.addEventListener('input', () => { calcCar.value = ''; updateCalc(); });
  priceIn.addEventListener('blur', () => { const v = Number(digits(priceIn.value)); priceIn.value = v ? money(v) : ''; });
  downIn.addEventListener('input', updateCalc);
  $$('input[name="term"]', calc).forEach(r => r.addEventListener('change', updateCalc));
  calc.addEventListener('submit', e => e.preventDefault());
  updateCalc();

  /* =====================================================
     Tu auto a cuenta: formulario en 3 pasos
     ===================================================== */
  const trade = $('[data-trade]');
  const tForm = $('[data-t-form]', trade);
  const tSteps = $$('[data-t-step]', trade);
  const tLabel = $('[data-t-label]', trade);
  const tBar = $('[data-t-bar]', trade);
  const tBack = $('[data-t-back]', trade);
  const tNext = $('[data-t-next]', trade);
  const tSummary = $('[data-t-summary]', trade);
  const tDone = $('[data-t-done]', trade);
  const names = ['Tu auto', 'Su estado', 'Tus datos'];
  const years = $('[data-years]', trade);
  const yNow = new Date().getFullYear();
  for (let y = yNow + 1; y >= yNow - 18; y--) years.add(new Option(String(y), String(y)));
  let tIdx = 0;

  const F = tForm.elements;
  const rules = {
    marca: () => F.marca.value.trim().length >= 2 ? '' : 'Escribe la marca de tu auto.',
    modelo: () => F.modelo.value.trim().length >= 1 ? '' : 'Escribe el modelo (por ejemplo, Versa Advance).',
    anio: () => F.anio.value ? '' : 'Elige el año del auto.',
    km: () => { const v = Number(digits(F.km.value)); return v > 0 && v < 1000000 ? '' : 'Escribe el kilometraje solo con números, por ejemplo 45,000.'; },
    estado: () => F.estado.value ? '' : 'Elige cómo describirías el estado del auto.',
    nombre: () => F.nombre.value.trim().length >= 2 ? '' : 'Escribe tu nombre.',
    tel: () => digits(F.tel.value).length >= 10 ? '' : 'Escribe un WhatsApp de 10 dígitos.'
  };
  const stepFields = [['marca', 'modelo', 'anio', 'km'], ['estado'], ['nombre', 'tel']];
  const errBox = (name) => $(`[data-error="${name}"]`, tForm);
  const fieldEl = (name) => (name === 'estado' ? $('input[name="estado"]', tForm) : F[name]);
  function setErr(name, msg) {
    errBox(name).textContent = msg;
    if (name !== 'estado') F[name].setAttribute('aria-invalid', 'true');
  }
  function clearErr(name) {
    errBox(name).textContent = '';
    if (name !== 'estado') F[name].removeAttribute('aria-invalid');
  }
  ['marca', 'modelo', 'km', 'nombre', 'tel'].forEach(n => {
    F[n].addEventListener('blur', () => { const m = rules[n](); if (m && F[n].value) setErr(n, m); else if (!m) clearErr(n); });
    F[n].addEventListener('input', () => { if (!rules[n]()) clearErr(n); });
  });
  F.anio.addEventListener('change', () => { if (!rules.anio()) clearErr('anio'); });
  $$('input[name="estado"]', tForm).forEach(r => r.addEventListener('change', () => clearErr('estado')));
  F.km.addEventListener('blur', () => { const v = Number(digits(F.km.value)); if (v) F.km.value = fmt.format(v); });
  const fileIn = $('[data-file]', tForm);
  fileIn.addEventListener('change', () => {
    const n = fileIn.files.length;
    $('[data-file-label]', tForm).textContent = n === 0 ? 'Agrega hasta 6 fotos' : n > 6 ? `Elegiste ${n} fotos: solo usaremos las primeras 6` : `${n} ${n === 1 ? 'foto lista' : 'fotos listas'}`;
  });

  function showStep(i, back) {
    tSteps.forEach((s, k) => {
      const on = k === i;
      s.hidden = !on;
      s.classList.toggle('is-active', on);
      s.classList.toggle('is-back', on && !!back);
    });
    tIdx = i;
    tLabel.textContent = `Paso ${i + 1} de 3 · ${names[i]}`;
    tBar.style.transform = `scaleX(${((i + 1) / 3).toFixed(4)})`;
    tBack.hidden = i === 0;
    tNext.innerHTML = i === 2 ? 'Enviar solicitud <svg aria-hidden="true"><use href="#i-arrow"/></svg>' : 'Siguiente <svg aria-hidden="true"><use href="#i-arrow"/></svg>';
    tSummary.hidden = true;
  }
  function validateStep(i) {
    const bad = [];
    stepFields[i].forEach(n => { const m = rules[n](); if (m) { setErr(n, m); bad.push([n, m]); } else clearErr(n); });
    if (!bad.length) { tSummary.hidden = true; return true; }
    if (bad.length > 1) {
      tSummary.innerHTML = `<p><b>Revisa ${bad.length} campos:</b></p><ul>${bad.map(([n, m]) => `<li><a href="#" data-goto="${n}">${m}</a></li>`).join('')}</ul>`;
      tSummary.hidden = false;
      tSummary.focus();
    } else {
      tSummary.hidden = true;
      fieldEl(bad[0][0]).focus();
    }
    return false;
  }
  tSummary.addEventListener('click', e => {
    const a = e.target.closest('[data-goto]');
    if (!a) return;
    e.preventDefault();
    fieldEl(a.dataset.goto).focus();
  });
  tBack.addEventListener('click', () => { showStep(Math.max(0, tIdx - 1), true); fieldEl(stepFields[tIdx][0]).focus({ preventScroll: true }); });
  tForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateStep(tIdx)) return;
    if (tIdx < 2) {
      showStep(tIdx + 1);
      fieldEl(stepFields[tIdx][0]).focus({ preventScroll: true });
      return;
    }
    tNext.disabled = true;
    tNext.textContent = 'Enviando…';
    setTimeout(() => {
      // Demo: nada se envía a ningún lado; solo se confirma en la página.
      const first = F.nombre.value.trim().split(/\s+/)[0];
      $('[data-t-done-title]', trade).textContent = `¡Gracias, ${first}!`;
      $('[data-t-done-text]', trade).textContent = `Esta es una demostración: en el sitio final, los datos de tu ${F.marca.value.trim()} ${F.modelo.value.trim()} ${F.anio.value} llegarían directo al equipo de Nevado y te enviaríamos la cotización por WhatsApp en menos de 24 horas. No se envió nada.`;
      tForm.hidden = true;
      $('.tform__top', trade).hidden = true;
      tDone.hidden = false;
      tDone.focus();
      tNext.disabled = false;
    }, reduceMotion.matches ? 0 : 700);
  });
  $('[data-t-restart]', trade).addEventListener('click', () => {
    tForm.reset();
    $('[data-file-label]', tForm).textContent = 'Agrega hasta 6 fotos';
    Object.keys(rules).forEach(clearErr);
    tDone.hidden = true;
    tForm.hidden = false;
    $('.tform__top', trade).hidden = false;
    showStep(0);
    F.marca.focus();
  });
  showStep(0);

  /* =====================================================
     Cursor contextual
     ===================================================== */
  const cursor = (() => {
    if (!finePointer.matches || reduceMotion.matches) return null;
    html.classList.add('has-cursor');
    const el = $('[data-cursor-el]');
    const label = $('[data-cursor-label]');
    const words = { view: 'Ver', light: 'Ilumina' };
    let x = -200, y = -200, cx = x, cy = y, raf = 0, active = null, seen = false;
    const loop = () => {
      cx += (x - cx) * .2; cy += (y - cy) * .2;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0;
    };
    const setActive = (target) => {
      if (target && target.closest('.hero') && hero.getBoundingClientRect().top < -window.innerHeight * .35) target = null;
      if (target === active) return;
      active = target;
      if (active) {
        label.textContent = words[active.dataset.cursor] || '';
        el.classList.toggle('is-light', active.dataset.cursor === 'light');
        el.classList.add('is-on');
      } else el.classList.remove('is-on');
    };
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!seen) { cx = x; cy = y; seen = true; }
      const t = e.target.closest ? e.target.closest('[data-cursor]') : null;
      setActive(t && !e.target.closest('a, button:not(.car__link), input, select, label') ? t : null);
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    html.addEventListener('mouseleave', () => setActive(null));
    window.addEventListener('pointerdown', () => el.classList.add('is-down'));
    window.addEventListener('pointerup', () => el.classList.remove('is-down'));
    return {
      check() {
        if (!seen || locked()) return setActive(null);
        const under = document.elementFromPoint(x, y);
        const t = under && under.closest ? under.closest('[data-cursor]') : null;
        setActive(t && !under.closest('a, button:not(.car__link), input, select, label') ? t : null);
      }
    };
  })();

  /* =====================================================
     Bucle de scroll
     ===================================================== */
  const progressBar = $('[data-progress-bar]');
  const wa = $('[data-wa]');
  const closing = $('.closing');
  const footerWord = $('[data-footer-word]');
  const parallaxImg = $('[data-parallax]');
  let lastY = window.scrollY, ticking = false;

  const progressOf = (el, start = .85, extra = .35) => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    return clamp((vh * start - r.top) / (r.height + vh * extra), 0, 1);
  };

  function frame() {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const maxY = html.scrollHeight - vh;
    const nh = nav.offsetHeight;

    // Barra: oscura sobre el hero y sobre el cierre
    const heroEnd = hero.offsetTop + hero.offsetHeight - nh;
    const cr = closing.getBoundingClientRect();
    const dark = y < heroEnd || (cr.top <= nh * .5 && cr.bottom >= nh * .5);
    nav.classList.toggle('is-dark', dark);
    nav.classList.toggle('is-scrolled', y > 24);
    if (!menuOpen) nav.classList.toggle('is-hidden', y > vh * 1.2 && y > lastY + 2 && !dark);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    if (Math.abs(y - lastY) > vh * .6) sweepReveals();
    lastY = y;
    if (progressBar) progressBar.style.transform = `scaleX(${maxY > 0 ? (y / maxY).toFixed(4) : 0})`;
    wa.classList.toggle('is-away', y < hero.offsetHeight - vh * 1.05);

    if (cursor) cursor.check();
    if (reduceMotion.matches) return;

    if (manifesto) manifesto.style.setProperty('--p', progressOf(manifesto, .92, .1).toFixed(3));

    if (insPinned) {
      const r = ins.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
        setStep(Math.min(steps.length - 1, Math.floor(p * steps.length * .999 + .0001)));
        insBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }
    }

    if (parallaxImg) {
      const r = parallaxImg.closest('section').getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = (vh - r.top) / (vh + r.height);
        parallaxImg.style.transform = `translate3d(0, ${((p - 1) * 13).toFixed(2)}%, 0)`;
      }
    }

    if (footerWord) {
      const p = easeOut(clamp((vh - footerWord.getBoundingClientRect().top) / (vh * .55), 0, 1));
      footerWord.style.setProperty('--fw', (62 + 63 * p).toFixed(1) + '%');
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  let resizeT = 0;
  window.addEventListener('resize', () => {
    onScroll();
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { layoutInspect(); onScroll(); }, 150);
  }, { passive: true });
  reduceMotion.addEventListener('change', () => location.reload());

  /* =====================================================
     Inicio
     ===================================================== */
  const yEl = $('[data-year]');
  if (yEl) yEl.textContent = yNow;
  layoutInspect();
  frame();
  if (window.scrollY > 0) sweepReveals();
})();
