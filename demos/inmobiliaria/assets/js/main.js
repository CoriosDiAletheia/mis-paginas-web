/* BASALTO — interacción y movimiento (sin dependencias) */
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
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* =====================================================
     Idioma
     ===================================================== */
  const I18N = window.BASALTO_I18N;
  let lang = html.lang === 'en' ? 'en' : 'es';
  const T = () => I18N.dyn[lang];
  const L = (o) => (o && typeof o === 'object' ? (o[lang] ?? o.es) : o);

  const WA = '523120000000';
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const RATE = 0.109;
  const payment = (principal, months) => {
    const r = RATE / 12;
    return principal <= 0 ? 0 : principal * r / (1 - Math.pow(1 + r, -months));
  };

  /* =====================================================
     Propiedades (demo)
     ===================================================== */
  const ZONES = {
    colima: { name: 'Colima', m2: 24500 },
    vda: { name: 'Villa de Álvarez', m2: 21000 },
    comala: { name: 'Comala', m2: 16500 },
    manzanillo: { name: 'Manzanillo', m2: 38000 }
  };
  const ZONE_KEYS = Object.keys(ZONES);
  const PROPS = [
    { id: 'volcanes', name: 'Residencia Los Volcanes', zone: 'colima', hood: 'Colinas de Santa Bárbara', type: 'casa', price: 12900000, beds: 4, baths: 4.5, built: 480, lot: 720, parking: 3, year: 2022, pool: true, study: true,
      tag: { es: 'Recorrido virtual', en: 'Virtual tour' }, brass: true, img: 'p-volcanes', gallery: ['r-fachada', 'r-sala', 'r-cocina', 'r-recamara', 'r-terraza'],
      alt: { es: 'Residencia contemporánea blanca con madera, iluminada al anochecer', en: 'White contemporary residence with wood, lit at dusk' },
      feats: { es: ['Doble altura de 6.2 m en la sala', 'Alberca templada con fogatero', 'Cocina con isla de cuarzo', 'Paneles solares y cisterna de 20,000 L'], en: ['6.2 m double-height living room', 'Heated pool with fire pit', 'Kitchen with a quartz island', 'Solar panels and a 20,000 L cistern'] } },
    { id: 'mirador', name: 'Casa Mirador', zone: 'colima', hood: 'Lomas de Vista Hermosa', type: 'casa', price: 8450000, beds: 3, baths: 3.5, built: 360, lot: 450, parking: 2, year: 2021, pool: true, study: true,
      tag: { es: 'Exclusiva', en: 'Exclusive' }, img: 'p-mirador', gallery: ['p-mirador', 'i-blanca', 'i-isla'],
      alt: { es: 'Casa moderna blanca de dos pisos con alberca infinita bajo cielo azul', en: 'Two-story white modern house with an infinity pool under a blue sky' },
      feats: { es: ['Alberca infinita con vista al valle', 'Terraza en azotea', 'Estudio con entrada independiente', 'Todas las recámaras con baño'], en: ['Infinity pool overlooking the valley', 'Rooftop terrace', 'Study with a private entrance', 'Every bedroom en suite'] } },
    { id: 'parotas', name: 'Villa Las Parotas', zone: 'vda', hood: 'Residencial Las Parotas', type: 'casa', price: 6980000, beds: 4, baths: 3, built: 340, lot: 600, parking: 2, year: 2020, pool: true,
      tag: { es: 'Con alberca', en: 'Pool' }, img: 'p-parotas', gallery: ['p-parotas', 'i-ventanal', 'i-barra'],
      alt: { es: 'Casa contemporánea con alberca, camastros y palmeras', en: 'Contemporary house with a pool, loungers and palm trees' },
      feats: { es: ['Alberca y palapa', 'Cocina abierta con barra', 'Jardín de 180 m²', 'Coto con vigilancia 24 h'], en: ['Pool and palapa', 'Open kitchen with breakfast bar', '180 m² garden', 'Gated community with 24 h security'] } },
    { id: 'blanca', name: 'Casa Blanca', zone: 'vda', hood: 'Residencial El Haya', type: 'casa', price: 5750000, beds: 3, baths: 3, built: 290, lot: 380, parking: 2, year: 2024, pool: true,
      tag: { es: 'Nueva', en: 'New' }, img: 'p-blanca', gallery: ['p-blanca', 'i-verde', 'i-madera'],
      alt: { es: 'Casa blanca contemporánea con alberca rectangular y madera', en: 'White contemporary house with a rectangular pool and wood accents' },
      feats: { es: ['Estreno, con garantía de constructora', 'Alberca de nado', 'Doble altura en la estancia', 'Paneles solares'], en: ['Brand new, with builder warranty', 'Lap pool', 'Double-height lounge', 'Solar panels'] } },
    { id: 'comala', name: 'Casa del Bosque', zone: 'comala', hood: 'Camino a Suchitlán', type: 'campo', price: 9600000, beds: 4, baths: 4, built: 420, lot: 2500, parking: 4, year: 2019, pool: true, study: true,
      tag: { es: 'Casa de campo', en: 'Country home' }, img: 'p-comala', gallery: ['p-comala', 'i-estar', 'i-suite'],
      alt: { es: 'Casa de madera y concreto entre jardines, con alberca', en: 'Wood and concrete house among gardens, with a pool' },
      feats: { es: ['Terreno de 2,500 m² con árboles frutales', 'Vista al volcán', 'Pozo y cisterna propios', 'Alberca rodeada de jardín'], en: ['2,500 m² lot with fruit trees', 'Volcano views', 'Private well and cistern', 'Pool surrounded by garden'] } },
    { id: 'casona', name: 'Casona Los Portales', zone: 'comala', hood: 'Centro de Comala', type: 'casa', price: 4950000, beds: 5, baths: 4, built: 510, lot: 800, parking: 2, year: 1952,
      tag: { es: 'Tradicional', en: 'Heritage' }, img: 'p-casona', gallery: ['p-casona', 'i-madera', 'i-suite'],
      alt: { es: 'Casona de arcos rosados con palmeras', en: 'Pink arched hacienda-style house with palm trees' },
      feats: { es: ['Portales de arcos y patio central', 'Restaurada en 2021', 'A dos calles del jardín principal', 'Ideal para casa de huéspedes'], en: ['Arched portico and central courtyard', 'Restored in 2021', 'Two blocks from the main square', 'Ideal as a guesthouse'] } },
    { id: 'diezmo', name: 'Casa Diezmo', zone: 'colima', hood: 'El Diezmo', type: 'casa', price: 3890000, beds: 3, baths: 2.5, built: 230, lot: 200, parking: 2, year: 2027,
      tag: { es: 'Preventa', en: 'Pre-sale' }, img: 'p-diezmo', gallery: ['p-diezmo', 'i-isla', 'i-verde'],
      alt: { es: 'Fachada moderna de concreto iluminada de noche', en: 'Modern concrete façade lit at night' },
      feats: { es: ['Entrega en junio de 2027', 'Roof garden', 'Cerca de colegios y hospitales', 'Acabados a elegir'], en: ['Delivery in June 2027', 'Roof garden', 'Close to schools and hospitals', 'Choose your finishes'] } },
    { id: 'piedra', name: 'Casa Piedra', zone: 'colima', hood: 'La Cumbre', type: 'casa', price: 7350000, beds: 4, baths: 4, built: 390, lot: 520, parking: 3, year: 2018, pool: true, study: true,
      tag: '', img: 'p-piedra', gallery: ['p-piedra', 'i-ventanal', 'i-barra'],
      alt: { es: 'Casa moderna de madera y piedra con palmeras', en: 'Modern wood and stone house with palm trees' },
      feats: { es: ['Fachada de piedra y madera', 'Estudio y cuarto de TV', 'Alberca y asador', 'Vista al Nevado de Colima'], en: ['Stone and wood façade', 'Study and TV room', 'Pool and grill', 'Views of the Nevado de Colima'] } },
    { id: 'mar', name: { es: 'Departamento Frente al Mar', en: 'Oceanfront Condo' }, zone: 'manzanillo', hood: 'Península de Santiago', type: 'depto', price: 5200000, beds: 2, baths: 2, built: 145, lot: 0, parking: 1, year: 2021, pool: true,
      tag: { es: 'Frente al mar', en: 'Oceanfront' }, img: 'p-mar', gallery: ['p-mar', 'i-estar', 'i-blanca'],
      alt: { es: 'Vista al mar desde la terraza de un edificio frente a la playa', en: 'Ocean view from the terrace of a beachfront building' },
      feats: { es: ['Terraza de 25 m² sobre el mar', 'Alberca y gimnasio en amenidades', 'Acceso directo a la playa', 'Ideal para renta vacacional'], en: ['25 m² terrace over the ocean', 'Pool and gym amenities', 'Direct beach access', 'Ideal for vacation rental'] } },
    { id: 'nocturna', name: 'Villa Salagua', zone: 'manzanillo', hood: 'Salagua', type: 'casa', price: 10800000, beds: 4, baths: 4.5, built: 410, lot: 650, parking: 2, year: 2020, pool: true,
      tag: { es: 'Exclusiva', en: 'Exclusive' }, img: 'p-nocturna', gallery: ['p-nocturna', 'i-suite', 'i-isla'],
      alt: { es: 'Casa de piedra con alberca iluminada bajo un cielo estrellado', en: 'Stone house with a lit pool under a starry sky' },
      feats: { es: ['Alberca iluminada y terraza techada', 'A 3 minutos de la playa', 'Recámara principal con jacuzzi', 'Cuarto de servicio'], en: ['Lit pool and covered terrace', '3 minutes from the beach', 'Primary suite with jacuzzi', 'Staff quarters'] } }
  ];
  PROPS.forEach((p, i) => { p.rank = i; p.month = payment(p.price * .8, 240); });
  const byId = (id) => PROPS.find(p => p.id === id);
  const pname = (p) => L(p.name);
  const imgSrc = (name) => `assets/img/${name}-${name.startsWith('r-') ? '1800x1125' : '1200x900'}.webp`;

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
     Textos: estáticos (data-i18n) + títulos palabra por palabra
     ===================================================== */
  const i18nEls = $$('[data-i18n]');
  const esHTML = new Map(i18nEls.map(el => [el, el.innerHTML.trim()]));
  const attrEls = $$('[data-i18n-attr]');
  const esAttr = new Map(attrEls.map(el => {
    const m = {};
    el.dataset.i18nAttr.split(';').forEach(pair => { const [a, k] = pair.split(':'); m[a] = { key: k, es: el.getAttribute(a) }; });
    return [el, m];
  }));

  function splitWords(el, src) {
    el.innerHTML = src;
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
  }
  function splitManifesto(el, src) {
    const tmp = document.createElement('div');
    tmp.innerHTML = src;
    const words = tmp.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(' ');
    el.style.setProperty('--n', words.length);
    el.setAttribute('data-split', '');
  }
  const textFor = (el) => {
    const es = esHTML.get(el);
    return lang === 'en' ? (I18N.en[el.dataset.i18n] ?? es) : es;
  };
  const esTitle = document.title;
  function applyStatic() {
    document.title = lang === 'en' ? I18N.en['meta.title'] : esTitle;
    i18nEls.forEach(el => {
      const src = textFor(el);
      if (el.getAttribute('data-reveal') === 'words') splitWords(el, src);
      else if (el.hasAttribute('data-words')) splitManifesto(el, src);
      else if (el.innerHTML !== src) el.innerHTML = src;
    });
    attrEls.forEach(el => {
      const m = esAttr.get(el);
      Object.keys(m).forEach(a => el.setAttribute(a, lang === 'en' ? (I18N.en[m[a].key] ?? m[a].es) : m[a].es));
    });
    $$('[data-wa-link]').forEach(a => {
      const k = a.dataset.waLink.split('.')[1];
      a.href = waLink(T().wa[k]);
    });
  }
  // Títulos que no tienen data-i18n pero sí se parten
  $$('[data-reveal="words"]:not([data-i18n])').forEach(el => splitWords(el, el.innerHTML));
  applyStatic();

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
      try { sessionStorage.setItem('basalto-intro', '1'); } catch (e) { /* nada */ }
      setTimeout(heroIn, 380);
      setTimeout(() => html.classList.remove('intro-out'), 1300);
    };
    Promise.race([Promise.all([heroReady, fontsReady]), wait(3400)])
      .then(() => setTimeout(endIntro, Math.max(0, 2200 - (performance.now() - t0))));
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
  const burgerLabel = $('[data-burger-label]');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burgerLabel.textContent = open ? T().menuClose : T().menuOpen;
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
  window.matchMedia('(min-width: 1100px)').addEventListener('change', e => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = $$('.nav__links a');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) secObs.observe(s); });

  /* =====================================================
     Revelados
     ===================================================== */
  const manifesto = $('[data-words]');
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
    const pre = el.dataset.prefix || '';
    const show = (v) => { el.textContent = pre + (dec ? v.toFixed(dec) : fmt.format(Math.round(v))); };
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
     HERO: de la hora azul a la noche con las luces encendidas
     ===================================================== */
  const stage = $('[data-hero-stage]');
  const media = $('[data-hero-media]');
  const lit = $('[data-hero-lit]');
  const dusk = $('[data-hero-dusk]');
  const heroCopy = $('[data-hero-copy]');
  const heroSpecs = $('[data-hero-specs]');
  const heroHint = $('[data-hero-hint]');
  const heroScroll = $('.hero__scroll');
  const hintText = $('[data-hint-text]');
  const setHint = () => { hintText.textContent = finePointer.matches ? T().hintFine : T().hintTouch; };
  setHint();

  const heroFx = (() => {
    if (reduceMotion.matches) return null;
    let mw = 1, mh = 1, house = { x: 0, y: 0, w: 1, h: 1 }, r0 = 220, diag = 1;
    let x = 0, y = 0, tx = 0, ty = 0, lastMove = -1e9, raf = 0, visible = true, t = 0, lastT = 0;
    let lastVals = '';
    const portrait = () => window.matchMedia('(max-aspect-ratio: 1/1)').matches;

    function measure() {
      mw = media.clientWidth; mh = media.clientHeight;
      const iw = heroImg.naturalWidth || 2000, ih = heroImg.naturalHeight || 1250;
      const s = Math.max(mw / iw, mh / ih);
      const dw = iw * s, dh = ih * s;
      const ox = (mw - dw) / 2, oy = (mh - dh) * (portrait() ? .5 : .55);
      // Zona de ventanas encendidas de la casa
      house = portrait()
        ? { x: ox + dw * .66, y: oy + dh * .6, w: dw * .3, h: dh * .06 }
        : { x: ox + dw * .6, y: oy + dh * .56, w: dw * .32, h: dh * .08 };
      r0 = clamp(Math.min(dw, mh * 1.6) * (finePointer.matches ? .16 : .34), 120, 330);
      diag = Math.hypot(mw, mh);
      if (!x) { x = tx = house.x - house.w * .4; y = ty = house.y; }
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

      // Recorrido automático por las ventanas cuando nadie mueve la luz
      if (now - lastMove > 2400) {
        tx = house.x + Math.sin(t * .4) * house.w;
        ty = house.y + Math.sin(t * .8 + 1) * house.h;
      }
      const f = 1 - Math.pow(1 - (now - lastMove > 2400 ? .035 : .14), dt / 16.67);
      x += (tx - x) * f; y += (ty - y) * f;

      const Lp = easeInOut(clamp((p - .06) / .55, 0, 1));
      const r = r0 + Lp * diag * 1.15;
      const vals = `${x.toFixed(1)}|${y.toFixed(1)}|${r.toFixed(1)}`;
      if (vals !== lastVals) {
        lastVals = vals;
        media.style.setProperty('--x', x.toFixed(1) + 'px');
        media.style.setProperty('--y', y.toFixed(1) + 'px');
        media.style.setProperty('--r', r.toFixed(1) + 'px');
      }
      dusk.style.opacity = (.85 * (1 - Lp)).toFixed(3);
      media.style.setProperty('--glow', (1 - Lp).toFixed(3));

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
    new ResizeObserver(() => { x = 0; measure(); }).observe(media);
    heroImg.addEventListener('load', measure);
    measure();
    play();
    return { measure };
  })();
  if (!heroFx) hero.classList.add('is-in');
  if (!heroFx) lit.style.opacity = '.6';

  /* =====================================================
     Propiedades: filtros, orden, FLIP y ficha
     ===================================================== */
  const grid = $('[data-grid]');
  const countLabel = $('[data-count-label]');
  const empty = $('[data-empty]');
  const fBeds = $('[data-f="beds"]');
  const fPrice = $('[data-f="price"]');
  const fSort = $('[data-f="sort"]');
  const priceOut = $('[data-price-out]');
  const chips = $$('.chip');
  const state = { zone: '', beds: 0, max: Number(fPrice.max), sort: 'featured' };
  const fmtBaths = (b) => (b % 1 ? String(b).replace('.', lang === 'es' ? '.' : '.') : b);

  const cardHTML = (p, i) => `
    <div class="prop__media lq-${p.img}">
      <img src="assets/img/${p.img}-640x480.webp" srcset="assets/img/${p.img}-640x480.webp 640w, assets/img/${p.img}-1200x900.webp 1200w" sizes="(min-width: 1100px) 30vw, (min-width: 700px) 46vw, 92vw" width="1200" height="900" alt="${esc(L(p.alt))}" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async" data-fade>
    </div>
    ${p.tag ? `<span class="prop__tag${p.brass ? ' prop__tag--brass' : ''}">${esc(L(p.tag))}</span>` : ''}
    <span class="prop__go" aria-hidden="true"><svg><use href="#i-arrow-up"/></svg></span>
    <div class="prop__body">
      <p class="prop__zone">${esc(ZONES[p.zone].name)} · ${esc(T().types[p.type])}</p>
      <h3 class="prop__title"><button type="button" class="prop__link" data-open="${p.id}" aria-label="${esc(pname(p))}, ${esc(p.hood)}, ${money(p.price)}. ${T().open}">${esc(pname(p))}</button></h3>
      <p class="prop__hood">${esc(p.hood)}</p>
      <ul class="prop__facts" aria-hidden="true">
        <li><svg><use href="#i-bed"/></svg>${p.beds} ${T().beds}</li>
        <li><svg><use href="#i-bath"/></svg>${fmtBaths(p.baths)} ${T().baths}</li>
        <li><svg><use href="#i-area"/></svg>${fmt.format(p.built)} m²</li>
      </ul>
      <div class="prop__price"><b>${money(p.price)}</b><small>${T().from} ${money(p.month)}${T().perMonth}</small></div>
    </div>`;

  const cards = new Map();
  PROPS.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'prop';
    li.dataset.id = p.id;
    li.dataset.cursor = 'view';
    li.setAttribute('data-reveal', '');
    li.style.setProperty('--d', i % 3);
    li.innerHTML = cardHTML(p, i);
    grid.appendChild(li);
    cards.set(p.id, li);
    $$('img', li).forEach(watchImg);
    observeReveal(li);
  });
  function renderCards() {
    cards.forEach((li, id) => {
      const p = byId(id);
      const wasLoaded = $('img', li).classList.contains('is-loaded');
      li.innerHTML = cardHTML(p, 0);
      const img = $('img', li);
      if (wasLoaded) img.classList.add('is-loaded'); else watchImg(img);
    });
  }

  const setFill = (input) => {
    const min = Number(input.min), max = Number(input.max);
    input.style.setProperty('--fill', ((Number(input.value) - min) / (max - min) * 100).toFixed(1) + '%');
  };
  let lastCount = PROPS.length;
  function applyFilters(animate = true) {
    const list = PROPS
      .filter(p => (!state.zone || p.zone === state.zone) && p.beds >= state.beds && p.price <= state.max)
      .sort((a, b) => {
        switch (state.sort) {
          case 'price-asc': return a.price - b.price;
          case 'price-desc': return b.price - a.price;
          case 'size': return b.built - a.built;
          default: return a.rank - b.rank;
        }
      });
    const doAnim = animate && !reduceMotion.matches && typeof Element.prototype.animate === 'function';
    const first = new Map();
    if (doAnim) cards.forEach((li, id) => { if (!li.hidden) first.set(id, li.getBoundingClientRect()); });

    const keep = new Set(list.map(p => p.id));
    cards.forEach((li, id) => { li.hidden = !keep.has(id); });
    list.forEach(p => grid.appendChild(cards.get(p.id)));

    lastCount = list.length;
    countLabel.textContent = T().count(lastCount);
    empty.hidden = lastCount !== 0;

    if (!doAnim) return;
    let k = 0;
    list.forEach(p => {
      const li = cards.get(p.id);
      li.classList.add('is-in');
      const a = first.get(p.id);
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
  function setZoneFilter(zone) {
    state.zone = zone;
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.zone === zone)));
    applyFilters();
  }
  chips.forEach(ch => ch.addEventListener('click', () => setZoneFilter(ch.dataset.zone)));
  fBeds.addEventListener('change', () => { state.beds = Number(fBeds.value); applyFilters(); });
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
    state.zone = ''; state.beds = 0; state.sort = 'featured'; state.max = Number(fPrice.max);
    chips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === 0)));
    fBeds.value = '0'; fSort.value = 'featured'; fPrice.value = fPrice.max;
    priceOut.textContent = money(state.max); setFill(fPrice);
    applyFilters();
    chips[0].focus();
  });
  setFill(fPrice);
  applyFilters(false);

  /* ---------- Plano ilustrativo ---------- */
  function planSVG(p) {
    const P = T().plan;
    const r = [];
    const room = (x, y, w, h, label, cls = '') => {
      r.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}/>`);
      if (label) r.push(`<text x="${x + w / 2}" y="${y + h / 2}"${w < 44 ? ' style="font-size:8.5px"' : ''}>${esc(label)}</text>`);
    };
    const n = Math.max(1, p.beds);
    room(10, 10, 140, 100, P.living);
    room(10, 110, 70, 60, P.kitchen, 'wet');
    room(80, 110, 30, 30, P.bath, 'wet');
    if (p.study) room(110, 110, 40, 60, P.study); else room(80, 140, 70, 30, P.garage);
    if (p.study) room(80, 140, 30, 30, '');
    room(150, 10, 100, 80, P.main);
    room(250, 10, 60, 45, P.bath, 'wet');
    room(250, 55, 60, 35, '');
    const others = n - 1;
    if (others > 0) {
      const w = 160 / others;
      for (let i = 0; i < others; i++) room(150 + i * w, 90, w, 80, `${P.bed} ${i + 2}`);
    } else room(150, 90, 160, 80, P.terrace);
    r.push(`<rect x="10" y="176" width="300" height="18" class="out"/>`);
    r.push(`<text x="${p.pool ? 70 : 160}" y="185">${esc(P.terrace)}</text>`);
    if (p.pool) { r.push(`<rect x="170" y="179" width="130" height="12" class="pool"/>`); r.push(`<text x="235" y="185" style="font-size:8.5px">${esc(P.pool)}</text>`); }
    r.push(`<path class="door" d="M60 10h24"/>`);
    return `<svg class="plan__svg" viewBox="0 0 320 200" role="img" aria-label="${esc(P.aria(n))}">${r.join('')}</svg>`;
  }

  /* ---------- Ficha (dialog) con galería y agenda ---------- */
  const sheet = $('[data-sheet]');
  const track = $('[data-gallery-track]');
  const gPrev = $('[data-gallery-prev]');
  const gNext = $('[data-gallery-next]');
  const gCount = $('[data-gallery-count]');
  const agenda = $('[data-agenda]');
  const daysBox = $('[data-agenda-days]');
  const sheetWa = $('[data-sheet-wa]');
  let sheetProp = null, sheetOpener = null, closingT = 0, gIdx = 0;

  const nextDays = (() => {
    const out = [];
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    while (out.length < 6) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0) out.push(new Date(d));
    }
    return out;
  })();
  let dayIdx = 0;
  function renderDays() {
    const loc = T().locale;
    const wd = new Intl.DateTimeFormat(loc, { weekday: 'short' });
    const full = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long' });
    daysBox.innerHTML = nextDays.map((d, i) => `<label><input type="radio" name="dia" value="${i}"${i === dayIdx ? ' checked' : ''} aria-label="${esc(full.format(d))}"><span><small>${esc(wd.format(d).replace('.', ''))}</small><b>${d.getDate()}</b></span></label>`).join('');
  }
  function updateAgenda() {
    if (!sheetProp) return;
    const d = nextDays[dayIdx];
    const full = new Intl.DateTimeFormat(T().locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(d);
    const time = agenda.elements.hora.value;
    $('[data-sheet-wa-label]').textContent = T().book(full, time);
    sheetWa.href = waLink(T().waProp({ name: pname(sheetProp), hood: sheetProp.hood, priceTxt: money(sheetProp.price) }, full, time));
  }
  agenda.addEventListener('change', e => {
    if (e.target.name === 'dia') dayIdx = Number(e.target.value);
    updateAgenda();
  });
  agenda.addEventListener('submit', e => e.preventDefault());

  function setGallery(i, smoothScroll = true) {
    const n = track.children.length;
    gIdx = clamp(i, 0, n - 1);
    gPrev.disabled = gIdx === 0;
    gNext.disabled = gIdx === n - 1;
    gCount.textContent = `${gIdx + 1} / ${n}`;
    if (smoothScroll) track.scrollTo({ left: gIdx * track.clientWidth, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }
  gPrev.addEventListener('click', () => setGallery(gIdx - 1));
  gNext.addEventListener('click', () => setGallery(gIdx + 1));
  let gScrollT = 0;
  track.addEventListener('scroll', () => {
    clearTimeout(gScrollT);
    gScrollT = setTimeout(() => setGallery(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)), false), 60);
  }, { passive: true });

  function fillSheet(p) {
    const S = T().specs;
    const name = pname(p);
    track.innerHTML = p.gallery.map((g, i) => `<div class="gallery__slide lq-${g}"><img src="${imgSrc(g)}" width="1200" height="900" alt="${i === 0 ? esc(L(p.alt)) : esc(`${name} · ${i + 1}`)}" decoding="async"${i ? ' loading="lazy"' : ''}></div>`).join('');
    $('[data-sheet-type]').textContent = `${T().types[p.type]} · ${ZONES[p.zone].name}`;
    $('[data-sheet-title]').textContent = name;
    $('[data-sheet-hood]').textContent = p.hood;
    $('[data-sheet-price]').textContent = money(p.price);
    $('[data-sheet-month]').textContent = money(p.month);
    const specs = [[S.beds, p.beds], [S.baths, fmtBaths(p.baths)], [S.built, fmt.format(p.built) + ' m²'], [S.lot, p.lot ? fmt.format(p.lot) + ' m²' : S.na], [S.parking, `${p.parking} ${T().parking}`], [S.year, p.year]];
    $('[data-sheet-specs]').innerHTML = specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd class="mono">${esc(v)}</dd></div>`).join('');
    $('[data-sheet-feats]').innerHTML = L(p.feats).map(f => `<li><svg aria-hidden="true"><use href="#i-check"/></svg>${esc(f)}</li>`).join('');
    $('[data-sheet-plan]').innerHTML = planSVG(p);
    renderDays();
    updateAgenda();
  }
  function openSheet(id, opener) {
    const p = byId(id);
    if (!p || typeof sheet.showModal !== 'function') return;
    sheetProp = p; sheetOpener = opener || null;
    clearTimeout(closingT);
    fillSheet(p);
    $('.sheet__panel', sheet).scrollTop = 0;
    sheet.classList.remove('is-closing');
    sheet.showModal();
    html.classList.add('sheet-open');
    track.scrollLeft = 0;
    setGallery(0, false);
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
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-open]');
    if (b) openSheet(b.dataset.open, b);
  });
  $('[data-sheet-calc]').addEventListener('click', () => {
    const p = sheetProp;
    sheetOpener = null;
    closeSheet();
    if (p) { calcProp.value = p.id; priceIn.value = money(p.price); updateCalc(); }
    setTimeout(() => scrollToY(yOf($('#credito'))), 200);
  });

  /* =====================================================
     Recorrido: escena fija (la ventana se abre y cambian los espacios)
     ===================================================== */
  const tour = $('[data-tour]');
  const tourPin = $('.tour__pin', tour);
  const rooms = $$('.room', tour);
  const roomImgs = rooms.map(r => $('img', r));
  const notes = $$('.tnote', tour);
  const troomBtns = $$('.troom', tour);
  const tourBar = $('[data-tour-bar]');
  const tourStage = $('[data-tour-stage]');
  let tourPinned = false, tourIdx = -1;
  const SEG0 = .14, WIPE = .13, starts = [0, .22, .42, .62, .82];

  function setRoom(i) {
    if (i === tourIdx) return;
    tourIdx = i;
    notes.forEach((n, k) => n.classList.toggle('is-active', k === i));
    troomBtns.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
    const row = troomBtns[0].parentElement, btn = troomBtns[i];
    if (row.scrollWidth > row.clientWidth + 1) {
      const left = btn.offsetLeft - (row.clientWidth - btn.offsetWidth) / 2;
      row.scrollTo({ left: Math.max(0, left), behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
    if (!tourPinned) {
      rooms.forEach((r, k) => r.classList.toggle('is-shown', k === i));
      tourBar.style.transform = `scaleX(${((i + 1) / rooms.length).toFixed(3)})`;
    }
  }
  function layoutTour() {
    const want = !reduceMotion.matches && window.innerHeight >= 520 && window.innerWidth >= 320;
    if (want === tourPinned && tourIdx !== -1) return;
    tourPinned = want;
    tour.classList.toggle('is-pinned', want);
    tourIdx = -1;
    if (!want) {
      rooms.forEach(r => { r.style.removeProperty('--c'); r.style.removeProperty('--w'); });
      roomImgs.forEach(img => { img.style.transform = ''; });
      setRoom(0);
    } else {
      rooms.forEach(r => r.classList.remove('is-shown'));
      setRoom(0);
    }
  }
  function tourFrame(vh) {
    const r = tourPin.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    const c = 1 - easeInOut(clamp(p / SEG0, 0, 1));
    rooms[0].style.setProperty('--c', c.toFixed(4));
    tourStage.style.setProperty('--c0', c.toFixed(3));
    roomImgs[0].style.transform = `scale(${(1 + .2 * c).toFixed(4)})`;
    let idx = 0;
    for (let k = 1; k < rooms.length; k++) {
      const w = 1 - easeInOut(clamp((p - starts[k]) / WIPE, 0, 1));
      rooms[k].style.setProperty('--w', w.toFixed(4));
      roomImgs[k].style.transform = `translate3d(0, ${(w * 12).toFixed(2)}%, 0) scale(${(1.08 - .08 * (1 - w)).toFixed(4)})`;
      if (w < .5) idx = k;
    }
    setRoom(idx);
    tourBar.style.transform = `scaleX(${Math.max(.02, p).toFixed(4)})`;
  }
  troomBtns.forEach((b, i) => b.addEventListener('click', () => {
    if (tourPinned) {
      const top = tourPin.getBoundingClientRect().top + window.scrollY;
      const dist = tourPin.offsetHeight - window.innerHeight;
      const at = i === 0 ? SEG0 + .02 : starts[i] + WIPE + .02;
      scrollToY(top + dist * at);
    } else setRoom(i);
  }));

  /* =====================================================
     Zonas: mapa ilustrado
     ===================================================== */
  const map = $('[data-map]');
  const contours = $('[data-contours]');
  (function drawContours() {
    const NS = 'http://www.w3.org/2000/svg';
    const ring = (cx, cy, R, k, sx, sy, cls) => {
      const pts = [];
      for (let j = 0; j <= 96; j++) {
        const a = j / 96 * Math.PI * 2;
        const rr = R * (1 + .09 * Math.sin(3 * a + k * .7) + .06 * Math.sin(5 * a - k * 1.3) + .04 * Math.cos(2 * a + k));
        pts.push(`${(cx + Math.cos(a) * rr * sx).toFixed(1)} ${(cy + Math.sin(a) * rr * sy).toFixed(1)}`);
      }
      const path = document.createElementNS(NS, 'path');
      path.setAttribute('d', 'M' + pts.join('L') + 'Z');
      if (cls) path.setAttribute('class', cls);
      return path;
    };
    const frag = document.createDocumentFragment();
    let k = 0;
    [14, 34, 60, 92, 130, 176, 230, 292, 362, 440].forEach((R, i) => frag.appendChild(Object.assign(ring(830, 96, R, i, 1.15, .95, i === 0 ? 'crater' : ''), {})).style.setProperty('--k', k++));
    [18, 44, 76, 112, 152].forEach((R, i) => frag.appendChild(ring(300, 380, R, i + 3, 1.4, .8)).style.setProperty('--k', k++));
    contours.appendChild(frag);
    $$('path', map).forEach(pth => {
      try { pth.style.setProperty('--len', Math.ceil(pth.getTotalLength())); } catch (e) { /* nada */ }
    });
  })();

  const pins = $$('[data-zone-pin]');
  pins.forEach((p, i) => p.style.setProperty('--pi', i));
  const zonePanel = $('[data-zone-panel]');
  let zoneSel = 'colima';
  function renderZone(animate) {
    const z = ZONES[zoneSel], d = T().zones[zoneSel];
    const n = PROPS.filter(p => p.zone === zoneSel).length;
    $('[data-zone-kicker]').textContent = `0${ZONE_KEYS.indexOf(zoneSel) + 1} / 0${ZONE_KEYS.length}`;
    $('[data-zone-name]').textContent = z.name;
    $('[data-zone-text]').textContent = d.text;
    $('[data-zone-m2]').textContent = money(z.m2);
    $('[data-zone-time]').textContent = d.time;
    $('[data-zone-tags]').innerHTML = d.tags.map(t => `<li>${esc(t)}</li>`).join('');
    $('[data-zone-go]').innerHTML = `${esc(T().zoneGo(n, z.name))} <svg aria-hidden="true"><use href="#i-arrow"/></svg>`;
    pins.forEach(p => p.setAttribute('aria-pressed', String(p.dataset.zonePin === zoneSel)));
    if (animate && !reduceMotion.matches) {
      zonePanel.classList.remove('is-swap');
      void zonePanel.offsetWidth;
      zonePanel.classList.add('is-swap');
    }
  }
  pins.forEach(p => p.addEventListener('click', () => { if (zoneSel !== p.dataset.zonePin) { zoneSel = p.dataset.zonePin; renderZone(true); } }));
  $('[data-zone-go]').addEventListener('click', () => {
    setZoneFilter(PROPS.some(p => p.zone === zoneSel) ? zoneSel : '');
    scrollToY(yOf($('#propiedades')));
  });
  renderZone(false);

  /* =====================================================
     Calculadora hipotecaria
     ===================================================== */
  const calc = $('[data-calc]');
  const calcProp = $('[data-c="prop"]', calc);
  const priceIn = $('[data-c="price"]', calc);
  const downIn = $('[data-c="down"]', calc);
  const downOut = $('[data-c-down-out]', calc);
  const payEl = $('[data-pay]', calc);
  const live = $('[data-calc-live]', calc);
  const bars = [$('[data-bar-down]'), $('[data-bar-fin]'), $('[data-bar-int]')];
  function fillCalcOptions() {
    const keep = calcProp.value;
    [...calcProp.options].slice(1).forEach(o => o.remove());
    PROPS.slice().sort((a, b) => a.price - b.price).forEach(p => calcProp.add(new Option(`${pname(p)} · ${money(p.price)}`, p.id)));
    calcProp.value = keep;
  }
  fillCalcOptions();
  calcProp.value = 'parotas';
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
    const P = Math.min(Number(digits(priceIn.value)) || 0, 200000000);
    const d = Number(downIn.value) / 100;
    const yrs = Number(calc.elements.term.value);
    const down = P * d, fin = P - down;
    const pay = payment(fin, yrs * 12);
    const interest = Math.max(0, pay * yrs * 12 - fin);
    downOut.textContent = `${downIn.value}% · ${money(down)}`;
    setFill(downIn);
    $('[data-fin]', calc).textContent = money(fin);
    $('[data-income]', calc).textContent = money(pay / .3);
    $('[data-notary]', calc).textContent = money(P * .06);
    const tot = down + fin + interest || 1;
    [down, fin, interest].forEach((v, i) => { bars[i].style.flexGrow = (v / tot * 100).toFixed(2); });
    tweenPay(pay);
    const p = byId(calcProp.value);
    $('[data-calc-wa]').href = waLink(T().waCalc(p ? { name: pname(p) } : null, money(P), money(down), downIn.value, yrs, money(pay)));
    clearTimeout(liveT);
    liveT = setTimeout(() => { live.textContent = T().calcLive(money(pay), yrs); }, 700);
  }
  calcProp.addEventListener('change', () => {
    const p = byId(calcProp.value);
    if (p) priceIn.value = money(p.price);
    updateCalc();
  });
  priceIn.addEventListener('input', () => { calcProp.value = ''; updateCalc(); });
  priceIn.addEventListener('blur', () => { const v = Number(digits(priceIn.value)); priceIn.value = v ? money(v) : ''; });
  downIn.addEventListener('input', updateCalc);
  $$('input[name="term"]', calc).forEach(r => r.addEventListener('change', updateCalc));
  calc.addEventListener('submit', e => e.preventDefault());
  updateCalc();

  /* =====================================================
     Vende: ¿cuánto vale tu casa? (3 pasos + rango al instante)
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
  let tIdx = 0;

  const F = tForm.elements;
  const E = () => T().errors;
  const rules = {
    zona: () => F.zona.value ? '' : E().zona,
    m2: () => { const v = Number(digits(F.m2.value)); return v >= 30 && v < 20000 ? '' : E().m2; },
    estado: () => F.estado.value ? '' : E().estado,
    nombre: () => F.nombre.value.trim().length >= 2 ? '' : E().nombre,
    tel: () => digits(F.tel.value).length >= 10 ? '' : E().tel
  };
  const stepFields = [['zona', 'm2'], ['estado'], ['nombre', 'tel']];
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
  ['m2', 'nombre', 'tel'].forEach(n => {
    F[n].addEventListener('blur', () => { const m = rules[n](); if (m && F[n].value) setErr(n, m); else if (!m) clearErr(n); });
    F[n].addEventListener('input', () => { if (!rules[n]()) clearErr(n); });
  });
  F.zona.addEventListener('change', () => { if (!rules.zona()) clearErr('zona'); });
  $$('input[name="estado"]', tForm).forEach(r => r.addEventListener('change', () => clearErr('estado')));
  [F.m2, F.lot].forEach(inp => inp.addEventListener('blur', () => { const v = Number(digits(inp.value)); if (v) inp.value = fmt.format(v); }));

  const btnHTML = (label) => `${esc(label)} <svg aria-hidden="true"><use href="#i-arrow"/></svg>`;
  function showStep(i, back) {
    tSteps.forEach((s, k) => {
      const on = k === i;
      s.hidden = !on;
      s.classList.toggle('is-active', on);
      s.classList.toggle('is-back', on && !!back);
    });
    tIdx = i;
    tLabel.textContent = T().stepLabel(i + 1, T().steps[i]);
    tBar.style.transform = `scaleX(${((i + 1) / 3).toFixed(4)})`;
    tBack.hidden = i === 0;
    tNext.innerHTML = btnHTML(i === 2 ? T().send : T().next);
    tSummary.hidden = true;
  }
  function validateStep(i) {
    const bad = [];
    stepFields[i].forEach(n => { const m = rules[n](); if (m) { setErr(n, m); bad.push([n, m]); } else clearErr(n); });
    if (!bad.length) { tSummary.hidden = true; return true; }
    if (bad.length > 1) {
      tSummary.innerHTML = `<p><b>${esc(T().review(bad.length))}</b></p><ul>${bad.map(([n, m]) => `<li><a href="#" data-goto="${n}">${esc(m)}</a></li>`).join('')}</ul>`;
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

  const round50 = (v) => Math.round(v / 50000) * 50000;
  function estimate() {
    const zona = F.zona.value, m2 = Number(digits(F.m2.value)), lot = Number(digits(F.lot.value)) || 0;
    const base = ZONES[zona].m2;
    const cond = { nueva: 1.08, buena: 1, remodelar: .8 }[F.estado.value] || 1;
    const type = { casa: 1, depto: 1.05, campo: .95 }[F.tipo.value] || 1;
    let v = m2 * base * cond * type;
    if (F.tipo.value !== 'depto' && lot > m2 * .6) v += (lot - m2 * .6) * base * .22;
    const extras = $$('input[name="extra"]:checked', tForm).map(x => x.value);
    if (extras.includes('alberca')) v += 380000;
    if (extras.includes('jardin')) v += 120000;
    if (extras.includes('cochera')) v += 90000;
    if (extras.includes('vista')) v *= 1.05;
    if (F.escrituras.value === 'tramite') v *= .95;
    return [round50(v * .92), round50(v * 1.08)];
  }
  let lastEstimate = null;
  function renderDone() {
    if (!lastEstimate) return;
    const [lo, hi] = lastEstimate.range;
    const first = F.nombre.value.trim().split(/\s+/)[0];
    const zone = ZONES[F.zona.value].name;
    $('[data-t-range]', trade).textContent = `${money(lo)} – ${money(hi)}`;
    $('[data-t-done-title]', trade).textContent = T().doneTitle(first);
    $('[data-t-done-text]', trade).textContent = T().doneText(zone);
    const typeName = T().types[F.tipo.value].toLowerCase();
    $('[data-t-wa]', trade).href = waLink(T().waSell({
      tipo: typeName, zona: zone, m2: fmt.format(Number(digits(F.m2.value))), rec: F.rec.value,
      estado: T().condNames[F.estado.value], range: `${money(lo)} – ${money(hi)}`, nombre: F.nombre.value.trim()
    }));
    const max = 20000000;
    const sc = $('[data-t-scale]', trade);
    sc.style.setProperty('--a', (clamp(lo / max, 0, .94) * 100).toFixed(1) + '%');
    sc.style.setProperty('--b', (clamp((hi - lo) / max, .05, 1) * 100).toFixed(1) + '%');
  }
  tForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateStep(tIdx)) return;
    if (tIdx < 2) {
      showStep(tIdx + 1);
      fieldEl(stepFields[tIdx][0]).focus({ preventScroll: true });
      return;
    }
    tNext.disabled = true;
    tNext.textContent = T().sending;
    setTimeout(() => {
      // Demo: nada se envía a ningún lado; el rango se calcula en la página.
      lastEstimate = { range: estimate() };
      renderDone();
      tForm.hidden = true;
      $('.tform__top', trade).hidden = true;
      tDone.hidden = false;
      tDone.focus();
      tNext.disabled = false;
      tNext.innerHTML = btnHTML(T().send);
    }, reduceMotion.matches ? 0 : 900);
  });
  $('[data-t-restart]', trade).addEventListener('click', () => {
    tForm.reset();
    lastEstimate = null;
    Object.keys(rules).forEach(clearErr);
    tDone.hidden = true;
    tForm.hidden = false;
    $('.tform__top', trade).hidden = false;
    showStep(0);
    F.zona.focus();
  });
  showStep(0);

  /* =====================================================
     Cambio de idioma
     ===================================================== */
  const langBtn = $('[data-lang-toggle]');
  function setLangUI() {
    $('[data-lang-label]', langBtn).textContent = T().langLabel;
    langBtn.setAttribute('aria-label', T().langAria);
    langBtn.setAttribute('lang', lang === 'es' ? 'en' : 'es');
    burgerLabel.textContent = menuOpen ? T().menuClose : T().menuOpen;
  }
  setLangUI();
  langBtn.addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    html.lang = lang;
    try { localStorage.setItem('basalto-lang', lang); } catch (e) { /* nada */ }
    applyStatic();
    // Los textos partidos ya estaban a la vista: que no se vuelvan a ocultar
    $$('[data-reveal="words"]').forEach(el => { if (!pending.includes(el)) el.classList.add('is-in'); });
    setLangUI();
    setHint();
    renderCards();
    countLabel.textContent = T().count(lastCount);
    renderZone(false);
    fillCalcOptions();
    updateCalc();
    tLabel.textContent = T().stepLabel(tIdx + 1, T().steps[tIdx]);
    tNext.innerHTML = btnHTML(tIdx === 2 ? T().send : T().next);
    Object.keys(rules).forEach(n => { if (errBox(n).textContent) setErr(n, rules[n]() || ''); if (!errBox(n).textContent) clearErr(n); });
    tSummary.hidden = true;
    renderDone();
    if (sheet.open && sheetProp) { const keep = gIdx; fillSheet(sheetProp); track.scrollLeft = keep * track.clientWidth; setGallery(keep, false); }
    if (cursor) cursor.relabel();
    onScroll();
  });

  /* =====================================================
     Cursor contextual
     ===================================================== */
  const cursor = (() => {
    if (!finePointer.matches || reduceMotion.matches) return null;
    html.classList.add('has-cursor');
    const el = $('[data-cursor-el]');
    const label = $('[data-cursor-label]');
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
        label.textContent = T().cursor[active.dataset.cursor] || '';
        el.classList.toggle('is-light', active.dataset.cursor === 'light');
        el.classList.add('is-on');
      } else el.classList.remove('is-on');
    };
    const pick = (node) => {
      const t = node && node.closest ? node.closest('[data-cursor]') : null;
      return t && !node.closest('a, button:not(.prop__link), input, select, label') ? t : null;
    };
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!seen) { cx = x; cy = y; seen = true; }
      setActive(pick(e.target));
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    html.addEventListener('mouseleave', () => setActive(null));
    window.addEventListener('pointerdown', () => el.classList.add('is-down'));
    window.addEventListener('pointerup', () => el.classList.remove('is-down'));
    return {
      check() {
        if (!seen || locked()) return setActive(null);
        setActive(pick(document.elementFromPoint(x, y)));
      },
      relabel() { if (active) label.textContent = T().cursor[active.dataset.cursor] || ''; }
    };
  })();

  /* =====================================================
     Bucle de scroll
     ===================================================== */
  const progressBar = $('[data-progress-bar]');
  const wa = $('[data-wa]');
  const closing = $('.closing');
  const closingImg = $('[data-closing-img]');
  const footerWord = $('[data-footer-word]');
  const parallaxImg = $('[data-parallax]');
  let lastY = window.scrollY, ticking = false;

  const progressOf = (el, start = .85, extra = .35) => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    return clamp((vh * start - r.top) / (r.height + vh * extra), 0, 1);
  };
  const covers = (el, line) => { const r = el.getBoundingClientRect(); return r.top <= line && r.bottom >= line; };

  function frame() {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const maxY = html.scrollHeight - vh;
    const nh = nav.offsetHeight;

    // Barra clara sobre fondos oscuros: hero, recorrido fijo y cierre
    const heroEnd = hero.offsetTop + hero.offsetHeight - nh;
    const dark = y < heroEnd || covers(closing, nh * .5) || (tourPinned && covers(tourStage, nh * .5));
    nav.classList.toggle('is-dark', dark);
    nav.classList.toggle('is-scrolled', y > 24);
    if (!menuOpen) nav.classList.toggle('is-hidden', y > vh * 1.2 && y > lastY + 2 && !dark);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    if (Math.abs(y - lastY) > vh * .6) sweepReveals();
    lastY = y;
    if (progressBar) progressBar.style.transform = `scaleX(${maxY > 0 ? (y / maxY).toFixed(4) : 0})`;
    wa.classList.toggle('is-away', y < hero.offsetHeight - vh * 1.05 || (tourPinned && covers(tourStage, vh - 40)));

    if (cursor) cursor.check();
    if (reduceMotion.matches) return;

    if (manifesto) manifesto.style.setProperty('--p', progressOf(manifesto, .92, .1).toFixed(3));
    if (tourPinned) tourFrame(vh);

    if (parallaxImg) {
      const r = parallaxImg.closest('section').getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = (vh - r.top) / (vh + r.height);
        parallaxImg.style.transform = `translate3d(0, ${((p - 1) * 13).toFixed(2)}%, 0)`;
      }
    }
    if (closingImg) {
      const r = closing.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = clamp((vh - r.top) / (vh + r.height * .5), 0, 1);
        closingImg.style.setProperty('--zs', (1.14 - .14 * easeOut(p)).toFixed(4));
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
    resizeT = setTimeout(() => { layoutTour(); onScroll(); }, 150);
  }, { passive: true });
  reduceMotion.addEventListener('change', () => location.reload());

  /* =====================================================
     Inicio
     ===================================================== */
  const yEl = $('[data-year]');
  if (yEl) yEl.textContent = new Date().getFullYear();
  layoutTour();
  frame();
  if (window.scrollY > 0) sweepReveals();
})();
