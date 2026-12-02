/* Nácara · Ortodoncia & Estética Dental
   JS sin librerías: intro, scroll con inercia, luz perlada interactiva, sonrisa que se alinea,
   ventana que se expande, test, calculadora de mensualidades y agenda. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const html = document.documentElement;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const lerp = (a, b, t) => a + (b - a) * t;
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
  const WA = '523125550186';
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const WD = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const WD_LONG = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MO_LONG = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const colimaNow = () => {
    try { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Mexico_City' })); } catch (e) { return new Date(); }
  };

  // Catálogo compartido (lista, test, calculadora y agenda)
  const TREAT = {
    alineadores: { name: 'Alineadores invisibles', short: 'Alineadores', from: 38000, dur: '6 a 18 meses' },
    brackets: { name: 'Brackets de zafiro', short: 'Brackets de zafiro', from: 24000, dur: '12 a 24 meses' },
    ortopedia: { name: 'Ortodoncia infantil', short: 'Ortodoncia infantil', from: 14500, dur: '9 a 14 meses' },
    carillas: { name: 'Carillas de porcelana', short: 'Carillas', from: 6800, dur: '2 a 3 citas', unit: ' c/u' },
    diseno: { name: 'Diseño de sonrisa digital', short: 'Diseño de sonrisa', from: 2400, dur: '2 citas' },
    blanqueamiento: { name: 'Blanqueamiento', short: 'Blanqueamiento', from: 3900, dur: '1 sesión' },
    nose: { name: 'Valoración general', short: 'Orientación' }
  };

  /* =====================================================
     Imágenes: precarga anticipada + aparecen ya decodificadas
     ===================================================== */
  function fadeIn(img) {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) return done();
    // Se muestra ya decodificada; si la decodificación se atora (cambio de srcset), igual aparece
    img.addEventListener('load', () => {
      const dec = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      Promise.race([dec, wait(700)]).then(done);
    });
    img.addEventListener('error', done, { once: true });
  }
  const preObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.loading = 'eager';
      preObs.unobserve(en.target);
    });
  }, { rootMargin: '160% 100% 160% 100%' });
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
    const walk = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            part.split('\u00a0').forEach((w, j, arr) => {
              const outer = document.createElement('span');
              const inner = document.createElement('span');
              outer.className = 'wm';
              inner.textContent = w;
              inner.style.setProperty('--wi', i++);
              outer.appendChild(inner);
              frag.appendChild(outer);
              if (j < arr.length - 1) frag.appendChild(document.createTextNode('\u00a0'));
            });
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

  // Ticker: se duplica para el bucle infinito
  const tick = $('[data-ticker]');
  if (tick) { const c = tick.firstElementChild.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tick.appendChild(c); }

  /* =====================================================
     Intro
     ===================================================== */
  const hero = $('[data-hero]');
  const heroTitle = $('[data-hero-title]');
  const heroImg = $('.hero__frame img');
  const heroIn = () => {
    hero.classList.add('is-in');
    heroTitle.classList.add('is-in');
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
      try { sessionStorage.setItem('nacara-intro', '1'); } catch (e) { /* sin almacenamiento */ }
      setTimeout(heroIn, 380);
      setTimeout(() => html.classList.remove('intro-out'), 1200);
    };
    Promise.race([Promise.all([heroReady, fontsReady]), wait(3000)])
      .then(() => setTimeout(endIntro, Math.max(0, 1900 - (performance.now() - t0))));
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
        tween = { from, to, t0: performance.now(), d: Math.min(2000, 700 + Math.abs(to - from) * 0.16) };
        current = from;
        run();
      },
      jump(y) { tween = null; target = current = clamp(y, 0, maxY()); window.scrollTo(0, current); }
    };
  })();
  const scrollToY = (y) => {
    if (smooth) smooth.to(y);
    else window.scrollTo({ top: y, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };
  const jumpToY = (y) => { if (smooth) smooth.jump(y); else window.scrollTo(0, y); };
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
    if (a.dataset.prefill) booker.prefill({ treat: a.dataset.prefill, jump: true });
    if (a.dataset.calc) calc.set(a.dataset.calc);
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
    nav.classList.remove('is-hidden');
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = $('a', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 320);
    } else {
      menu.classList.remove('is-open');
      const done = () => { if (!menuOpen) menu.hidden = true; };
      reduceMotion.matches ? done() : setTimeout(done, 750);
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
    if (el.dataset.reveal === 'frame') imgReady(el).then(go); else go();
  };
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); revObs.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
  $$('[data-reveal]').forEach(el => { if (el !== heroTitle) revObs.observe(el); });
  // Escalonado ligero en grupos
  $$('.process__list, .team__grid, .studio__stats, .faq__list, .visit__list, .treat__list').forEach(list => {
    $$(':scope > [data-reveal]', list).forEach((el, i) => el.style.setProperty('--d', `${(i % 6) * 0.07}s`));
  });
  $$('.reviews__sum').forEach(el => { el.setAttribute('data-reveal', 'up'); revObs.observe(el); });

  // Contadores
  $$('[data-count]').forEach(el => {
    const holder = el.closest('[data-reveal]') || el;
    const to = parseFloat(el.dataset.count);
    const show = (v) => { el.textContent = fmt.format(Math.round(v)); };
    if (reduceMotion.matches) return;
    show(0);
    onReveal.set(holder, () => {
      const t0 = performance.now(), d = 1800;
      const step = (now) => {
        const k = Math.min(1, (now - t0) / d);
        show(to * easeOut(k));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  });

  /* =====================================================
     HERO: la luz perlada sigue al cursor (o deriva sola en táctil)
     ===================================================== */
  (() => {
    const frame = $('[data-sheen]');
    const sheen = $('.sheen', frame);
    const pearl = $('[data-hero-pearl] .pearl');
    const glow = $('[data-hero-glow]');
    const hint = $('[data-hint]');
    if (finePointer.matches) hint.textContent = 'Mueve el cursor sobre la foto · la luz te sigue';
    if (reduceMotion.matches) { sheen.style.setProperty('--x', '30%'); sheen.style.setProperty('--y', '25%'); return; }

    // Estado en coordenadas normalizadas del hero (0..1)
    const tgt = { x: .7, y: .35 }, cur = { x: .7, y: .35 };
    let raf = 0, visible = true, lastMove = 0, t0 = performance.now();
    let hr = hero.getBoundingClientRect(), fr = frame.getBoundingClientRect(), pr = pearl.getBoundingClientRect();
    const measure = () => {
      hr = hero.getBoundingClientRect(); fr = frame.getBoundingClientRect(); pr = pearl.getBoundingClientRect();
    };
    const idle = () => performance.now() - lastMove > 2200;

    function loop(now) {
      if (idle()) {
        // Deriva lenta tipo Lissajous cuando nadie mueve el cursor
        const t = (now - t0) / 1000;
        tgt.x = .62 + Math.sin(t * .42) * .26;
        tgt.y = .42 + Math.sin(t * .31 + 1.2) * .26;
      }
      cur.x = lerp(cur.x, tgt.x, .08);
      cur.y = lerp(cur.y, tgt.y, .08);
      const px = hr.left + cur.x * hr.width, py = hr.top + cur.y * hr.height;
      // Brillo sobre la foto (en px del marco)
      sheen.style.setProperty('--x', `${(px - fr.left).toFixed(1)}px`);
      sheen.style.setProperty('--y', `${(py - fr.top).toFixed(1)}px`);
      sheen.style.setProperty('--hue', `${(cur.x * 220 + cur.y * 80).toFixed(1)}deg`);
      // La perla refleja la luz desde la dirección del cursor
      const cx = pr.left + pr.width / 2, cy = pr.top + pr.height / 2;
      const dx = px - cx, dy = py - cy, d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 420);
      pearl.style.setProperty('--lx', `${(50 + (dx / d) * 24 * reach).toFixed(1)}%`);
      pearl.style.setProperty('--ly', `${(50 + (dy / d) * 24 * reach).toFixed(1)}%`);
      pearl.style.setProperty('--hue', `${(Math.atan2(dy, dx) * 57.3).toFixed(1)}deg`);
      glow.style.transform = `translate3d(${(px - hr.left).toFixed(1)}px, ${(py - hr.top).toFixed(1)}px, 0) translate(-50%, -50%)`;
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    }
    const play = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) { measure(); play(); } }).observe(hero);
    document.addEventListener('visibilitychange', play);
    window.addEventListener('scroll', () => { if (visible) measure(); }, { passive: true });
    window.addEventListener('resize', measure);
    const setFromEvent = (e) => {
      tgt.x = clamp((e.clientX - hr.left) / hr.width, 0, 1);
      tgt.y = clamp((e.clientY - hr.top) / hr.height, 0, 1);
      lastMove = performance.now();
    };
    hero.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') setFromEvent(e); });
    frame.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { measure(); setFromEvent(e); } });
    hero.classList.add('is-lit');
    play();
  })();

  // Botones magnéticos (solo mouse)
  if (finePointer.matches && !reduceMotion.matches) {
    $$('[data-magnetic]').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * .22, y = (e.clientY - r.top - r.height / 2) * .3;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* =====================================================
     Tratamientos: acordeón + vista flotante
     ===================================================== */
  const treatSec = $('#tratamientos');
  const rows = $$('.trow');
  function setRow(row, open) {
    row.classList.toggle('is-open', open);
    $('.trow__head', row).setAttribute('aria-expanded', String(open));
    const panel = $('.trow__panel', row);
    panel.inert = !open;
    if (open) $$('img', panel).forEach(img => { img.loading = 'eager'; });
  }
  rows.forEach(row => {
    setRow(row, false);
    $('.trow__head', row).addEventListener('click', () => {
      const open = !row.classList.contains('is-open');
      rows.forEach(r => { if (r !== row && r.classList.contains('is-open')) setRow(r, false); });
      setRow(row, open);
      peek.hide();
    });
  });
  const peek = (() => {
    const el = $('[data-peek]');
    const body = $('.treat__body');
    const imgs = $$('[data-peek-img]', el);
    const api = { hide() { el.classList.remove('is-on'); } };
    if (!finePointer.matches || reduceMotion.matches) return api;
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false, cur = '';
    const loop = () => {
      const vx = x - cx;
      cx = lerp(cx, x, .14); cy = lerp(cy, y, .14);
      el.style.setProperty('--px', `${cx.toFixed(1)}px`);
      el.style.setProperty('--py', `${cy.toFixed(1)}px`);
      el.style.setProperty('--rot', `${clamp(vx * .05, -8, 8).toFixed(2)}deg`);
      raf = (Math.abs(x - cx) + Math.abs(y - cy) > .4 || on) ? requestAnimationFrame(loop) : 0;
    };
    body.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = body.getBoundingClientRect();
      const row = e.target.closest('.trow');
      const head = e.target.closest('.trow__head');
      const show = !!(row && head && !row.classList.contains('is-open'));
      x = e.clientX - r.left + 40; y = e.clientY - r.top - 170;
      if (!on && show) { cx = x; cy = y; }
      on = show;
      el.classList.toggle('is-on', show);
      if (show && row.dataset.treat !== cur) {
        cur = row.dataset.treat;
        imgs.forEach(img => img.classList.toggle('is-on', img.dataset.peekImg === cur));
      }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    body.addEventListener('pointerleave', () => { on = false; el.classList.remove('is-on'); });
    // Precarga de las vistas al acercarse a la sección
    new IntersectionObserver(([en], o) => { if (en.isIntersecting) { imgs.forEach(i => { i.loading = 'eager'; }); o.disconnect(); } }, { rootMargin: '600px 0px' }).observe(body);
    return api;
  })();

  /* =====================================================
     LA SONRISA QUE SE ALINEA (SVG generado)
     ===================================================== */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const smile = (() => {
    const svg = $('[data-smile]');
    const gUp = $('[data-teeth-up]', svg), gLo = $('[data-teeth-lo]', svg);
    const gumUp = $('[data-gum-up]', svg), gumLo = $('[data-gum-lo]', svg);
    const gGl = $('[data-glints]', svg);
    const CX = 500, SPAN = 380;
    const f = (n) => n.toFixed(1);

    // Coronas vistas de frente: tipo, ancho proyectado y alto
    const UP = [['inc', 84, 122], ['inc', 64, 104], ['can', 62, 114], ['pre', 52, 94], ['pre', 46, 86], ['mol', 42, 78]];
    const LO = [['inc', 52, 94], ['inc', 56, 96], ['can', 60, 104], ['pre', 54, 92], ['pre', 50, 86], ['mol', 46, 80]];
    // Posición "antes" (apiñamiento) por lado: [dx, dy, rot, escala]
    const CROOK_UP = {
      R: [[7, 3, 7, 1], [-15, -10, 17, .93], [-6, -30, -9, 1], [-5, 3, 6, 1], [0, 2, -4, 1], [0, 0, 0, 1]],
      L: [[-11, -2, -9, 1], [11, 4, -13, .95], [9, -8, 11, 1], [3, -3, -5, 1], [2, 3, 4, 1], [0, 0, 0, 1]]
    };
    const CROOK_LO = {
      R: [[7, -4, -15, 1], [-11, 8, 19, .92], [-6, 5, 8, 1], [-2, 2, -4, 1], [0, 0, 3, 1], [0, 0, 0, 1]],
      L: [[-9, 6, 13, 1], [13, -6, -17, .94], [7, -2, -9, 1], [2, 3, 5, 1], [0, 0, -3, 1], [0, 0, 0, 1]]
    };

    // Forma de corona; y crece hacia el borde incisal (s = 1 superior, -1 inferior). Incluye raíz oculta.
    function crown(type, w, h, s) {
      const X = (k) => f(k * w), Y = (k) => f(k * h * s), R = f(-30 * s);
      // Cuello más angosto que el borde: la corona se abre hacia el borde incisal
      if (type === 'can') {
        return `M${X(-.36)} ${R}L${X(-.36)} 0C${X(-.46)} ${Y(.25)} ${X(-.5)} ${Y(.6)} ${X(-.47)} ${Y(.78)}Q${X(-.34)} ${Y(.94)} ${X(-.08)} ${Y(1.01)}Q0 ${Y(1.04)} ${X(.08)} ${Y(1.01)}Q${X(.34)} ${Y(.94)} ${X(.47)} ${Y(.78)}C${X(.5)} ${Y(.6)} ${X(.46)} ${Y(.25)} ${X(.36)} 0L${X(.36)} ${R}Z`;
      }
      const c = type === 'inc' ? [.49, .88, .48, .3] : [.47, .76, .42, .14];
      return `M${X(-.36)} ${R}L${X(-.36)} 0C${X(-.46)} ${Y(.25)} ${X(-.5)} ${Y(.6)} ${X(-c[0])} ${Y(c[1])}Q${X(-c[2])} ${Y(1)} ${X(-c[3])} ${Y(1)}L${X(c[3])} ${Y(1)}Q${X(c[2])} ${Y(1)} ${X(c[0])} ${Y(c[1])}C${X(.5)} ${Y(.6)} ${X(.46)} ${Y(.25)} ${X(.36)} 0L${X(.36)} ${R}Z`;
    }
    const el = (name, attrs, parent) => {
      const n = document.createElementNS(SVGNS, name);
      for (const k in attrs) n.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(n);
      return n;
    };

    function build(spec, crook, arch) {
      const teeth = [];
      ['R', 'L'].forEach(side => {
        const dir = side === 'R' ? -1 : 1; // R = derecha del paciente = izquierda en pantalla
        let edge = .75;
        spec.forEach(([type, w, h], i) => {
          const x = CX + dir * (edge + w / 2);
          edge += w + 1.5;
          const u = (x - CX) / SPAN;
          const yEdge = arch.edge - arch.curve * u * u;
          const yGum = yEdge - arch.s * h;
          const [dx, dy, rot, sc] = crook[side][i];
          teeth.push({ type, w, h, i, x, yGum, dx: dx * -dir, dy, rot: rot * -dir, sc, s: arch.s });
        });
      });
      return teeth;
    }
    const upper = build(UP, CROOK_UP, { edge: 318, curve: 70, s: 1 });
    const lower = build(LO, CROOK_LO, { edge: 300, curve: 58, s: -1 });

    function render(teeth, group, gradId) {
      // Los dientes "atrás" (escala menor) se dibujan primero
      [...teeth].sort((a, b) => (a.sc - b.sc) || (b.i - a.i)).forEach(t => {
        const g = el('g', { class: 'tooth' }, group);
        const d = crown(t.type, t.w, t.h, t.s);
        el('path', { d, class: 'crown', fill: `url(#${gradId})` }, g);
        el('path', { d, fill: '#0E1B2E', opacity: (t.i * .03 + (t.sc < 1 ? .08 : 0) + (t.s < 0 ? .05 : 0)).toFixed(3), stroke: 'none', 'data-shade': '' }, g);
        // Brillo vertical sutil (esmalte)
        el('path', { d: `M${f(-t.w * .18)} ${f(t.h * .2 * t.s)}Q${f(-t.w * .22)} ${f(t.h * .55 * t.s)} ${f(-t.w * .14)} ${f(t.h * .82 * t.s)}`, fill: 'none', stroke: 'rgba(255,255,255,.75)', 'stroke-width': f(Math.max(2, t.w * .07)), 'stroke-linecap': 'round', opacity: '.55' }, g);
        if (t.i < 4) el('rect', { class: 'attach', x: f(-t.w * .17), y: f((t.s > 0 ? t.h * .42 : -t.h * .42 - 11)), width: f(t.w * .34), height: '11', rx: '4' }, g);
        // Contorno del alineador (sigue al diente)
        el('path', { d, class: 'tray-p', fill: 'rgba(255,255,255,.07)', stroke: 'rgba(226,232,255,.85)', 'stroke-width': '2', transform: `translate(0 ${f(t.h * .5 * t.s)}) scale(1.07) translate(0 ${f(-t.h * .5 * t.s)})` }, g);
        t.g = g;
        t.attach = $('.attach', g);
        t.tray = $('.tray-p', g);
        t.shade = $('[data-shade]', g);
      });
    }
    render(lower, gLo, 'tooth-lo');
    render(upper, gUp, 'tooth-g');

    // Encías festoneadas (siguen la posición final)
    function gumPath(teeth, s) {
      const list = [...teeth].sort((a, b) => a.x - b.x);
      const base = s > 0 ? 140 : 480;
      let d = `M90 ${base}L90 ${f(list[0].yGum + 16 * s)}`;
      list.forEach((t, k) => {
        const l = t.x - t.w / 2 - .75, r = t.x + t.w / 2 + .75;
        const pap = (y) => f(y + 18 * s);
        if (k === 0) d += `L${f(l)} ${pap(t.yGum)}`;
        d += `Q${f(t.x)} ${f(t.yGum - 7 * s)} ${f(r)} ${pap(t.yGum)}`;
        const nx = list[k + 1];
        if (nx) d += `L${f((r + nx.x - nx.w / 2 - .75) / 2)} ${f((t.yGum + nx.yGum) / 2 + 24 * s)}L${f(nx.x - nx.w / 2 - .75)} ${pap(nx.yGum)}`;
      });
      d += `L910 ${f(list[list.length - 1].yGum + 16 * s)}L910 ${base}Z`;
      return d;
    }
    gumUp.setAttribute('d', gumPath(upper, 1));
    gumLo.setAttribute('d', gumPath(lower, -1));

    // Destellos finales
    const glints = [[468, 318, 1], [588, 309, .75], [392, 292, .55]].map(([x, y, s]) => {
      const g = el('g', { transform: `translate(${x} ${y})` }, gGl);
      const p = el('path', { d: 'M0 -16C2 -4 4 -2 16 0C4 2 2 4 0 16C-2 4 -4 2 -16 0C-4 -2 -2 -4 0 -16Z', fill: '#fff' }, g);
      return { g, p, s, x, y };
    });

    const all = [...upper, ...lower];
    // Cada diente arranca y termina con un pequeño desfase: el movimiento se siente orgánico
    all.forEach(t => { t.a = .08 + t.i * .035 + (t.s < 0 ? .03 : 0); t.b = .74 + t.i * .012; });
    let lastP = -1;
    return {
      set(p) {
        if (Math.abs(p - lastP) < .0005) return;
        lastP = p;
        const att = smoothstep(.16, .26, p) * (1 - smoothstep(.8, .88, p));
        const tray = smoothstep(.2, .3, p) * (1 - smoothstep(.8, .9, p)) * .9 + smoothstep(.92, 1, p) * .55;
        all.forEach(t => {
          const k = 1 - easeInOut(clamp((p - t.a) / (t.b - t.a), 0, 1));
          const cy = t.h * .5 * t.s;
          const sc = 1 + (t.sc - 1) * k;
          t.g.setAttribute('transform', `translate(${f(t.x + t.dx * k)} ${f(t.yGum + t.dy * k)}) rotate(${(t.rot * k).toFixed(2)} 0 ${f(cy)}) translate(0 ${f(cy)}) scale(${sc.toFixed(3)}) translate(0 ${f(-cy)})`);
          if (t.attach) t.attach.setAttribute('opacity', att.toFixed(3));
          t.tray.setAttribute('opacity', tray.toFixed(3));
        });
        const gk = smoothstep(.86, .96, p);
        glints.forEach((g, i) => {
          const k = clamp(gk * 1.4 - i * .2, 0, 1);
          g.g.setAttribute('transform', `translate(${g.x} ${g.y}) scale(${(k * g.s).toFixed(3)}) rotate(${(k * 45).toFixed(1)})`);
          g.g.setAttribute('opacity', k.toFixed(3));
        });
      }
    };
  })();

  const align = $('[data-align]');
  const alignRange = $('[data-align-range]');
  const weekEl = $('[data-week]');
  const trayN = $('[data-tray-n]');
  const traysEl = $('[data-trays]');
  traysEl.innerHTML = '<i></i>'.repeat(24);
  const trayDots = $$('i', traysEl);
  trayDots.forEach((d, i) => { d.style.backgroundPosition = `${(i / 23) * 100}% 0`; });
  const steps = $$('[data-align-steps] li');
  let alignP = -1, alignPinned = false;
  function setAlign(p, fromScroll) {
    if (Math.abs(p - alignP) < .0008) return;
    alignP = p;
    smile.set(p);
    const week = Math.round(clamp(p / .86, 0, 1) * 48);
    weekEl.textContent = week;
    const n = Math.round(clamp((p - .12) / .7, 0, 1) * 24);
    trayN.textContent = n;
    trayDots.forEach((d, i) => d.classList.toggle('is-on', i < n));
    let act = 0;
    steps.forEach((s, i) => { if (p >= parseFloat(s.dataset.at)) act = i; });
    steps.forEach((s, i) => s.classList.toggle('is-active', i === act));
    if (fromScroll) alignRange.value = String(Math.round(p * 100));
    alignRange.style.setProperty('--fill', `${Math.round(p * 100)}%`);
    alignRange.setAttribute('aria-valuetext', `Semana ${week} de 48`);
  }
  setAlign(0, true);
  alignRange.addEventListener('input', () => {
    const v = Number(alignRange.value) / 100;
    if (alignPinned) {
      const top = align.getBoundingClientRect().top + window.scrollY;
      jumpToY(top + (align.offsetHeight - window.innerHeight) * v);
    }
    setAlign(v, false);
  });
  steps.forEach(s => s.addEventListener('click', () => {
    if (!alignPinned || !desk.matches) return;
    const top = align.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + (align.offsetHeight - window.innerHeight) * (parseFloat(s.dataset.at) + .02));
  }));

  /* =====================================================
     Clínica: ventana que se expande
     ===================================================== */
  const studio = $('[data-studio]');
  const studioFrame = $('[data-studio-frame]');
  const studioImg = $('img', studioFrame);
  let studioPinned = false;

  function layout() {
    alignPinned = !reduceMotion.matches && window.innerHeight >= 540;
    align.classList.toggle('is-pinned', alignPinned);
    studioPinned = desk.matches && !reduceMotion.matches && window.innerHeight >= 600;
    studio.classList.toggle('is-pinned', studioPinned);
    if (!studioPinned) {
      studioFrame.style.clipPath = '';
      studioImg.style.transform = '';
      studio.style.removeProperty('--copy');
      studioFrame.style.removeProperty('--shade');
    } else { studioImg.loading = 'eager'; }
    if (!alignPinned) setAlign(Number(alignRange.value) / 100, false);
    frame();
  }

  /* =====================================================
     Bucle de scroll (lecturas primero, escrituras después)
     ===================================================== */
  const progressBar = $('[data-progress]');
  const heroVisual = $('[data-hero-visual]');
  const heroCopy = $('[data-hero-copy]');
  const dock = $('[data-dock]');
  const bookSec = $('#agenda');
  let lastY = window.scrollY, ticking = false;

  function frame() {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight;
    const docH = html.scrollHeight - vh;
    const heroH = hero.offsetHeight;
    const scrubR = scrubWords.length ? scrub.getBoundingClientRect() : null;
    const alR = alignPinned ? align.getBoundingClientRect() : null;
    const stR = studioPinned ? studio.getBoundingClientRect() : null;
    const bookR = bookSec.getBoundingClientRect();

    progressBar.style.transform = `scaleX(${docH > 0 ? (y / docH).toFixed(4) : 0})`;

    if (!menuOpen) {
      nav.classList.toggle('is-scrolled', y > 24);
      if (y > lastY + 6 && y > 600) nav.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 600) nav.classList.remove('is-hidden');
    }
    lastY = y;

    if (y < heroH && !reduceMotion.matches) {
      const p = y / heroH;
      heroVisual.style.transform = `translate3d(0, ${(p * 70).toFixed(1)}px, 0)`;
      heroCopy.style.transform = `translate3d(0, ${(p * 30).toFixed(1)}px, 0)`;
      heroCopy.style.opacity = String(1 - p * .8);
    }

    if (scrubR) {
      const p = clamp((vh * .85 - scrubR.top) / (scrubR.height + vh * .35), 0, 1);
      const on = Math.round(p * scrubWords.length);
      if (on !== scrubOn) {
        scrubWords.forEach((w, i) => w.classList.toggle('is-on', i < on));
        scrubOn = on;
      }
    }

    if (alR && alR.top < vh && alR.bottom > 0) {
      const total = alR.height - vh;
      setAlign(clamp(-alR.top / total, 0, 1), true);
    }

    if (stR && stR.top < vh && stR.bottom > 0) {
      const total = stR.height - vh;
      const p = clamp(-stR.top / total, 0, 1);
      const k = easeInOut(smoothstep(0, .55, p));
      const ix = (1 - k) * 30, iy = (1 - k) * 16, r = (1 - k);
      studioFrame.style.clipPath = `inset(${iy.toFixed(2)}% ${ix.toFixed(2)}% ${iy.toFixed(2)}% ${ix.toFixed(2)}% round ${(34 * r).toFixed(1)}px ${(34 * r).toFixed(1)}px ${(50 * r).toFixed(1)}% ${(50 * r).toFixed(1)}% / ${(34 * r).toFixed(1)}px ${(34 * r).toFixed(1)}px ${(15 * r).toFixed(1)}% ${(15 * r).toFixed(1)}%)`;
      studioImg.style.transform = `scale(${(1.22 - .22 * k).toFixed(4)})`;
      studioFrame.style.setProperty('--shade', smoothstep(.4, .7, p).toFixed(3));
      studio.style.setProperty('--copy', smoothstep(.55, .8, p).toFixed(3));
    }

    const inBook = bookR.top < vh * .7 && bookR.bottom > vh * .3;
    dock.classList.toggle('is-on', y > heroH * .7 && !inBook);
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  let rT = 0;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(layout, 140); });
  desk.addEventListener('change', layout);
  layout();
  if (document.fonts) document.fonts.ready.then(frame);
  window.addEventListener('load', frame);

  /* =====================================================
     TEST: ¿Qué tratamiento necesito?
     ===================================================== */
  const quiz = (() => {
    const root = $('[data-quiz]');
    const stage = $('[data-quiz-stage]', root);
    const bar = $('[data-quiz-bar]', root);
    const nEl = $('[data-quiz-n]', root);
    const back = $('[data-quiz-back]', root);
    const Q = [
      {
        id: 'goal', title: '¿Qué te gustaría mejorar?', opts: [
          ['chuecos', 'Dientes chuecos o encimados', 'i-bite', { alineadores: 4, brackets: 3 }],
          ['espacios', 'Espacios entre dientes', 'i-gap', { alineadores: 4, carillas: 1 }],
          ['mordida', 'Mi mordida no cierra bien', 'i-tooth', { brackets: 4, alineadores: 2 }],
          ['color', 'Color o manchas', 'i-sun', { blanqueamiento: 5, carillas: 1 }],
          ['forma', 'Forma, tamaño o desgaste', 'i-shape', { carillas: 4, diseno: 2 }],
          ['todo', 'Un cambio completo de sonrisa', 'i-sparkle', { diseno: 5, carillas: 2, alineadores: 1 }]
        ]
      },
      {
        id: 'who', title: '¿Para quién es?', cols: 3, opts: [
          ['adulto', 'Para mí', 'i-user', {}, 'Adulto'],
          ['teen', 'Adolescente', 'i-teen', { brackets: 1, alineadores: 1, carillas: -4, diseno: -3 }, '12 a 17 años'],
          ['nino', 'Niño o niña', 'i-child', { ortopedia: 12, carillas: -9, diseno: -9, blanqueamiento: -9 }, '6 a 11 años']
        ]
      },
      {
        id: 'visible', title: '¿Qué tan discreto debe ser?', cols: 3, opts: [
          ['nadie', 'Que nadie lo note', 'i-eye-off', { alineadores: 3, brackets: -1 }],
          ['discreto', 'Discreto está bien', 'i-gem', { brackets: 1, alineadores: 1 }],
          ['igual', 'No me importa', 'i-eye', { brackets: 2 }]
        ]
      },
      {
        id: 'speed', title: '¿Cuándo te gustaría ver resultados?', cols: 3, opts: [
          ['semanas', 'En semanas', 'i-bolt', { blanqueamiento: 2, carillas: 2, diseno: 1, alineadores: -1, brackets: -2 }],
          ['meses', 'En unos meses', 'i-calendar', { alineadores: 1, diseno: 1 }],
          ['durable', 'Lo necesario para que dure', 'i-hourglass', { brackets: 1, alineadores: 1 }]
        ]
      },
      {
        id: 'event', title: '¿Tienes alguna fecha especial en puerta?', cols: 3, opts: [
          ['boda', 'Boda o evento pronto', 'i-ring', { carillas: 1, blanqueamiento: 2, diseno: 1 }, 'Menos de 6 meses'],
          ['anio', 'En el próximo año', 'i-calendar', { alineadores: 1 }],
          ['no', 'Sin prisa', 'i-leaf', { brackets: 1 }]
        ]
      }
    ];
    const WHY = {
      alineadores: 'Por lo que buscas, los alineadores invisibles son el camino más cómodo: corrigen apiñamiento y espacios sin que se note que estás en tratamiento.',
      brackets: 'Para mover dientes con máxima precisión, sobre todo si la mordida no cierra bien, los brackets de zafiro son la opción más predecible y casi no se ven.',
      ortopedia: 'A esta edad lo ideal es guiar el crecimiento de los maxilares. Corregir a tiempo evita extracciones y acorta la ortodoncia de la adolescencia.',
      carillas: 'Si lo que te molesta es la forma, el tamaño o el desgaste, las carillas de porcelana transforman tu sonrisa en pocas citas y con mínimo desgaste.',
      diseno: 'Para un cambio completo, empezamos con un diseño de sonrisa: lo planeamos según tu rostro y te lo probamos en boca antes de decidir.',
      blanqueamiento: 'Si tus dientes están alineados y solo buscas más luz, un blanqueamiento en consultorio te da hasta 6 tonos en una sesión.'
    };
    const ans = [];
    let step = 0, pointerPick = false;
    root.addEventListener('pointerdown', () => { pointerPick = true; });
    root.addEventListener('keydown', () => { pointerPick = false; });

    function render(back) {
      const q = Q[step];
      nEl.textContent = step + 1;
      bar.style.transform = `scaleX(${(step + 1) / Q.length})`;
      $('[data-quiz-back]', root).hidden = step === 0;
      stage.innerHTML = `<fieldset class="qstep"><legend>${q.title}</legend>
        <div class="qopts${q.cols === 3 ? ' qopts--3' : ''}">${q.opts.map(([v, label, ico, , sub]) => `
          <label class="qopt"><input type="radio" name="q-${q.id}" value="${v}"${ans[step] === v ? ' checked' : ''}>
          <span class="qopt__in"><svg class="ico" aria-hidden="true"><use href="#${ico}"/></svg><span><strong>${label}</strong>${sub ? `<small>${sub}</small>` : ''}</span></span></label>`).join('')}
        </div>
        <div><button type="button" class="btn btn--sm btn--line" data-quiz-next${ans[step] ? '' : ' hidden'}><span>Continuar</span><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></button></div>
      </fieldset>`;
      const fs = $('.qstep', stage);
      if (!reduceMotion.matches) { fs.classList.add('is-entering'); if (back) fs.classList.add('is-back'); }
      const nextBtn = $('[data-quiz-next]', fs);
      fs.addEventListener('change', e => {
        ans[step] = e.target.value;
        nextBtn.hidden = false;
        if (pointerPick) setTimeout(next, reduceMotion.matches ? 0 : 320);
      });
      nextBtn.addEventListener('click', next);
    }
    let advancing = false;
    function next() {
      if (advancing || !ans[step]) return;
      advancing = true;
      setTimeout(() => { advancing = false; }, 360);
      if (step < Q.length - 1) { step++; render(); focusStage(); }
      else result();
    }
    const focusStage = () => {
      const first = $('input:checked', stage) || $('input', stage);
      if (first && !pointerPick) first.focus({ preventScroll: true });
    };
    back.addEventListener('click', () => {
      if (step === 0) return;
      if (stage.dataset.done) { delete stage.dataset.done; render(true); return; }
      step--; render(true); focusStage();
    });
    function result() {
      const score = { alineadores: 0, brackets: 0, ortopedia: 0, carillas: 0, diseno: 0, blanqueamiento: 0 };
      ans.forEach((v, i) => {
        const o = Q[i].opts.find(x => x[0] === v);
        if (o) Object.entries(o[3]).forEach(([k, n]) => { score[k] += n; });
      });
      const rank = Object.entries(score).sort((a, b) => b[1] - a[1]);
      const best = rank[0][0], alt = rank[1][1] > 0 ? rank[1][0] : null;
      const t = TREAT[best];
      stage.dataset.done = '1';
      bar.style.transform = 'scaleX(1)';
      nEl.textContent = Q.length;
      stage.innerHTML = `<div class="qres${reduceMotion.matches ? '' : ' qstep is-entering'}" tabindex="-1">
        <p class="qres__badge"><span class="pearl" aria-hidden="true"><span class="pearl__iri"></span><span class="pearl__spec"></span></span>Te recomendamos empezar por</p>
        <h3>${t.name}</h3>
        <p class="qres__why">${WHY[best]}</p>
        <dl class="qres__facts"><div><dt>Duración</dt><dd>${t.dur}</dd></div><div><dt>Desde</dt><dd>${money(t.from)}${t.unit || ''}</dd></div></dl>
        ${alt ? `<p class="qres__alt">También podría funcionarte: <strong>${TREAT[alt].name}</strong>. Lo definimos juntos en tu valoración.</p>` : ''}
        <div class="qres__cta">
          <a class="btn btn--ink" href="#agenda" data-prefill="${best}"><span>Agendar valoración</span><svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          <a class="link" href="#mensualidades" data-calc="${best}">Ver mensualidades <svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg></a>
          <button type="button" class="link" data-quiz-reset>Repetir test</button>
        </div>
      </div>`;
      $('[data-quiz-reset]', stage).addEventListener('click', () => { ans.length = 0; step = 0; delete stage.dataset.done; render(); focusStage(); });
      $('.qres', stage).focus({ preventScroll: true });
    }
    render();
    return {};
  })();

  /* =====================================================
     Calculadora de mensualidades
     ===================================================== */
  const calc = (() => {
    const form = $('[data-calc-form]');
    const PRICE = {
      alineadores: { label: 'Complejidad estimada', opts: ['Leve', 'Moderada', 'Compleja'], p: [38000, 52000, 68000] },
      brackets: { label: 'Complejidad estimada', opts: ['Leve', 'Moderada', 'Compleja'], p: [24000, 32000, 42000] },
      ortopedia: { label: 'Etapa', opts: ['Fase 1', 'Fase 1 + 2', 'Integral'], p: [14500, 19500, 26000] },
      carillas: { label: 'Material', opts: ['Porcelana', 'Disilicato', 'Ultrafina'], p: [6800, 8400, 9900], pieces: true },
      diseno: { label: 'Alcance', opts: ['Digital', 'Con mock-up', 'Completo'], p: [2400, 3600, 4800] },
      blanqueamiento: { label: 'Modalidad', opts: ['Consultorio', 'En casa', 'Combinado'], p: [3900, 3200, 5900] }
    };
    const RATE = .011;
    const lvlLbl = $('#lvl-lbl');
    const lvlSpans = $$('[name="c-level"] + span', form);
    const pcsField = $('[data-calc-pieces]', form);
    const pcsOut = $('[data-pcs-out]', form);
    const pcsBtns = $$('[data-pcs]', form);
    const down = $('#c-down');
    const downOut = $('[data-down-out]', form);
    const monthlyEl = $('[data-calc-monthly]');
    const termNote = $('[data-calc-term-note]');
    const linesEl = $('[data-calc-lines]');
    const live = $('[data-calc-live]');
    let pieces = 6, shown = 0, anim = 0, liveT = 0, state = null;

    function compute() {
      const fd = new FormData(form);
      const treat = fd.get('c-treat');
      const lvl = Number(fd.get('c-level'));
      const term = Number(fd.get('c-term'));
      const dp = Number(down.value) / 100;
      const P = PRICE[treat];
      const total = P.p[lvl] * (P.pieces ? pieces : 1);
      const dn = Math.round(total * dp / 10) * 10;
      const fin = total - dn;
      let monthly, paid;
      if (term <= 18) { monthly = fin / term; paid = total; }
      else { monthly = fin * RATE / (1 - Math.pow(1 + RATE, -term)); paid = dn + monthly * term; }
      return { treat, lvl, term, dp, total, dn, fin, monthly, paid, P };
    }
    function render(animate) {
      state = compute();
      const s = state;
      lvlLbl.textContent = s.P.label;
      lvlSpans.forEach((sp, i) => { sp.textContent = s.P.opts[i]; });
      pcsField.hidden = !s.P.pieces;
      pcsOut.textContent = pieces;
      pcsBtns[0].disabled = pieces <= 2; pcsBtns[1].disabled = pieces >= 12;
      downOut.textContent = `${Math.round(s.dp * 100)}%`;
      down.style.setProperty('--fill', `${(s.dp * 100) / .5}%`);
      termNote.textContent = s.term <= 18 ? `${s.term} meses sin intereses` : `24 meses · plan Nácara`;
      const rowsL = [
        [`${TREAT[s.treat].short}${s.P.pieces ? ` × ${pieces}` : ''} · ${s.P.opts[s.lvl].toLowerCase()}`, money(s.total)],
        [`Enganche (${Math.round(s.dp * 100)}%)`, money(s.dn)],
        [s.term <= 18 ? 'Pagas en total' : 'Total con plan', money(s.paid)]
      ];
      linesEl.innerHTML = rowsL.map(([a, b]) => `<li><span>${esc(a)}</span><span>${b}</span></li>`).join('');
      const to = s.monthly;
      cancelAnimationFrame(anim);
      const show = (v) => { monthlyEl.textContent = money(v); };
      if (!animate || reduceMotion.matches) { shown = to; show(to); }
      else {
        const from = shown, t0 = performance.now(), d = 700;
        const tickN = (now) => {
          const k = Math.min(1, (now - t0) / d);
          shown = from + (to - from) * easeOut(k);
          show(shown);
          if (k < 1) anim = requestAnimationFrame(tickN);
        };
        anim = requestAnimationFrame(tickN);
      }
      clearTimeout(liveT);
      liveT = setTimeout(() => { live.textContent = `Mensualidad aproximada: ${money(to)} durante ${s.term} meses.`; }, 700);
    }
    form.addEventListener('input', () => render(true));
    pcsBtns.forEach(b => b.addEventListener('click', () => { pieces = clamp(pieces + Number(b.dataset.pcs), 2, 12); render(true); }));
    render(false);
    $('[data-calc-book]').addEventListener('click', () => {
      const s = state;
      booker.prefill({ treat: s.treat, notes: `Me interesa el plan a ${s.term} ${s.term <= 18 ? 'MSI' : 'meses (plan Nácara)'}, mensualidad aprox. ${money(s.monthly)}.`, jump: true });
    });
    return {
      set(treat) {
        const r = form.querySelector(`[name="c-treat"][value="${treat}"]`);
        if (r) { r.checked = true; render(true); }
      }
    };
  })();

  /* =====================================================
     Reseñas
     ===================================================== */
  (() => {
    const track = $('[data-rev-track]');
    $$('[data-rev]').forEach(b => b.addEventListener('click', () => {
      const card = track.firstElementChild;
      const w = card.getBoundingClientRect().width + 16;
      track.scrollBy({ left: Number(b.dataset.rev) * w, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }));
  })();

  /* =====================================================
     Agenda de valoración
     ===================================================== */
  const booker = (() => {
    const root = $('[data-booker]');
    const form = $('[data-booker-form]');
    const stepsB = $$('[data-bstep]', form);
    const dots = $$('[data-bstep-dot]', root);
    const prev = $('[data-bprev]', form);
    const navBar = $('[data-booker-nav]', form);
    const nextLabel = $('[data-bnext-label]', form);
    const recap = $('[data-recap]', root);
    const daysEl = $('[data-days]', form);
    const slotsEl = $('[data-slots]', form);
    const slotsNote = $('[data-slots-note]', form);
    const st = { step: 0, day: null, slot: null };
    const touched = new Set();
    const val = (name) => { const el = form.elements[name]; return el ? (el.value || '').trim() : ''; };
    const treat = () => (form.querySelector('[name="b-treat"]:checked') || {}).value || '';
    const who = () => (form.querySelector('[name="b-who"]:checked') || {}).value || 'para mí';

    const dayKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    const hoursFor = (d) => { const wd = d.getDay(); return wd === 0 ? null : wd === 6 ? { from: 540, to: 795 } : { from: 540, to: 1155 }; };
    function slotsFor(d) {
      const h = hoursFor(d);
      if (!h) return [];
      const now = colimaNow();
      const today = dayKey(d) === dayKey(now);
      const nowMin = now.getHours() * 60 + now.getMinutes() + 90;
      const out = [];
      for (let m = h.from; m <= h.to; m += 45) {
        const label = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
        out.push({ label, taken: (today && m < nowMin) || (hash(dayKey(d) + label) % 100) < 34 });
      }
      return out;
    }
    function days() {
      const base = colimaNow();
      base.setHours(0, 0, 0, 0);
      return Array.from({ length: 14 }, (_, i) => { const d = new Date(base); d.setDate(base.getDate() + i); return d; });
    }
    function renderDays() {
      const list = days();
      if (st.day && !slotsFor(st.day).some(s => !s.taken)) st.day = null;
      if (!st.day) st.day = list.find(d => slotsFor(d).some(s => !s.taken)) || null;
      daysEl.innerHTML = list.map((d, i) => {
        const open = slotsFor(d).some(s => !s.taken);
        const on = st.day && dayKey(d) === dayKey(st.day);
        const label = `${WD_LONG[d.getDay()]} ${d.getDate()} de ${MO_LONG[d.getMonth()]}${open ? '' : ', sin horarios'}`;
        return `<button type="button" class="day" role="radio" aria-checked="${!!on}" tabindex="${on ? 0 : -1}" aria-label="${label}" data-i="${i}"${open ? '' : ' disabled'}>
          <span class="day__wd">${i === 0 ? 'hoy' : WD[d.getDay()]}</span><span class="day__n">${d.getDate()}</span><span class="day__mo">${MO[d.getMonth()]}</span></button>`;
      }).join('');
      daysEl._list = list;
      renderSlots();
    }
    function renderSlots() {
      slotsNote.textContent = st.day && st.day.getDay() === 6 ? '· sábado hasta 14:00' : '· citas de 45 min';
      if (!st.day) { slotsEl.innerHTML = '<p class="slots__empty">No hay horarios en los próximos días. Escríbenos y te hacemos espacio.</p>'; return; }
      const list = slotsFor(st.day);
      if (st.slot && !list.some(s => s.label === st.slot && !s.taken)) st.slot = null;
      const firstFree = list.findIndex(s => !s.taken);
      slotsEl.innerHTML = list.map((s, i) => {
        const on = s.label === st.slot;
        const focusable = on || (!st.slot && i === firstFree);
        return `<button type="button" class="slot" role="radio" aria-checked="${on}" tabindex="${focusable ? 0 : -1}" data-slot="${s.label}"${s.taken ? ` disabled aria-label="${s.label}, ocupado"` : ''}>${s.label}</button>`;
      }).join('');
      updateRecap();
    }
    const radioKeys = (container, sel, pick) => container.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const items = $$(sel + ':not(:disabled)', container);
      const cur = items.indexOf(document.activeElement);
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const n = items[(cur + dir + items.length) % items.length];
      if (n) pick(n);
    });
    function pickDay(b) {
      st.day = daysEl._list[Number(b.dataset.i)];
      st.slot = null;
      $$('.day', daysEl).forEach(x => { const on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
      b.focus();
      renderSlots();
      setErr('slot', '');
    }
    function pickSlot(b) {
      st.slot = b.dataset.slot;
      $$('.slot', slotsEl).forEach(x => { const on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
      b.focus();
      setErr('slot', '');
      updateRecap();
    }
    daysEl.addEventListener('click', e => { const b = e.target.closest('.day'); if (b && !b.disabled) pickDay(b); });
    slotsEl.addEventListener('click', e => { const b = e.target.closest('.slot'); if (b && !b.disabled) pickSlot(b); });
    radioKeys(daysEl, '.day', pickDay);
    radioKeys(slotsEl, '.slot', pickSlot);

    function setErr(key, msg, field) {
      const el = $(`[data-err="${key}"]`, form);
      if (!el) return;
      el.textContent = msg;
      el.hidden = !msg;
      if (msg) el.setAttribute('role', 'alert'); else el.removeAttribute('role');
      if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    const digits = (s) => s.replace(/\D/g, '');
    const checks = {
      0: () => {
        const ok = !!treat();
        setErr('treat', ok ? '' : 'Elige una opción para continuar. Si no estás seguro, toca «Aún no sé».');
        return ok ? null : form.querySelector('[name="b-treat"]');
      },
      1: () => {
        const ok = !!st.slot;
        setErr('slot', ok ? '' : 'Elige un horario disponible.');
        return ok ? null : (slotsEl.querySelector('.slot[tabindex="0"]') || slotsEl.querySelector('.slot:not(:disabled)'));
      },
      2: () => {
        let first = null;
        const name = form.elements['b-name'], phone = form.elements['b-phone'];
        if (val('b-name').length < 3) { setErr('name', 'Escribe tu nombre para saber a quién confirmar.', name); first = name; } else setErr('name', '', name);
        const d = digits(val('b-phone'));
        const ok = d.length === 10 || (d.length === 12 && d.startsWith('52'));
        if (!ok) { setErr('phone', 'Escribe un WhatsApp de 10 dígitos, por ejemplo 312 123 4567.', phone); first = first || phone; } else setErr('phone', '', phone);
        return first;
      }
    };
    ['b-name', 'b-phone'].forEach(n => {
      const el = form.elements[n];
      el.addEventListener('blur', () => { if (el.value.trim()) touched.add(n); if (touched.has(n)) checks[2](); });
      el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') checks[2](); });
    });

    const fmtDay = (d) => `${WD_LONG[d.getDay()]} ${d.getDate()} de ${MO_LONG[d.getMonth()]}`;
    function updateRecap() {
      const parts = [];
      const t = TREAT[treat()];
      if (t) parts.push(t.name);
      if (st.day && st.slot) parts.push(`${WD[st.day.getDay()]} ${st.day.getDate()} ${MO[st.day.getMonth()]}, ${st.slot} h`);
      recap.textContent = st.step > 0 && st.step < 3 ? parts.join(' · ') : '';
    }
    form.addEventListener('change', e => {
      if (e.target.name === 'b-treat') { setErr('treat', ''); updateRecap(); }
    });

    function go(i, opts = {}) {
      const back = i < st.step;
      stepsB[st.step].hidden = true;
      st.step = i;
      const el = stepsB[i];
      el.hidden = false;
      el.classList.remove('is-entering', 'is-back');
      if (!reduceMotion.matches) { void el.offsetWidth; el.classList.add('is-entering'); if (back) el.classList.add('is-back'); }
      dots.forEach((d, j) => {
        d.classList.toggle('is-current', j === i);
        d.classList.toggle('is-done', j < i);
        if (j === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
      });
      prev.hidden = i === 0 || i === 3;
      navBar.hidden = i === 3;
      nextLabel.textContent = i === 2 ? 'Apartar mi cita' : 'Continuar';
      if (i === 1) renderDays();
      updateRecap();
      if (opts.focus !== false) {
        const r = root.getBoundingClientRect();
        if (r.top < navH() || r.top > window.innerHeight * .5) scrollToY(r.top + window.scrollY - navH() - 12);
        const target = i === 3 ? el : (el.querySelector('input:not([type="radio"])') || el.querySelector('.bstep__title') || el);
        if (!target.hasAttribute('tabindex') && !/^(INPUT|SELECT|TEXTAREA|BUTTON)$/.test(target.tagName)) target.setAttribute('tabindex', '-1');
        setTimeout(() => target.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 60);
      }
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (st.step > 2) return;
      const bad = checks[st.step]();
      if (bad) { bad.focus(); return; }
      if (st.step === 2) { finish(); return; }
      go(st.step + 1);
    });
    prev.addEventListener('click', () => go(Math.max(0, st.step - 1)));

    function finish() {
      const t = TREAT[treat()];
      const when = `${fmtDay(st.day)}, ${st.slot} h`;
      const rows = [['Valoración', t.name], ['Fecha', when], ['A nombre de', val('b-name')], ['Cita', who()], ['WhatsApp', val('b-phone')]];
      if (val('b-notes')) rows.push(['Notas', val('b-notes')]);
      $('[data-summary]', form).innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
      const msg = `Hola Nácara, quiero confirmar mi valoración:\n• Interés: ${t.name}\n• Fecha: ${when}\n• Nombre: ${val('b-name')} (${who()})${val('b-notes') ? `\n• Notas: ${val('b-notes')}` : ''}`;
      $('[data-wa-confirm]', form).href = waLink(msg);
      go(3);
    }
    $('[data-book-again]', form).addEventListener('click', () => {
      form.reset();
      st.day = null; st.slot = null;
      touched.clear();
      $$('[data-err]', form).forEach(e => { e.hidden = true; });
      $$('[aria-invalid]', form).forEach(e => e.removeAttribute('aria-invalid'));
      go(0);
    });

    return {
      prefill({ treat: t, notes, jump }) {
        if (st.step === 3) { form.reset(); st.day = null; st.slot = null; }
        const r = form.querySelector(`[name="b-treat"][value="${t}"]`);
        if (r) { r.checked = true; setErr('treat', ''); }
        if (notes) form.elements['b-notes'].value = notes;
        st.slot = null;
        go(jump && r ? 1 : 0, { focus: false });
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
      const d = n.getDay();
      const close = d === 0 ? 0 : d === 6 ? 840 : 1200;
      const open = d !== 0 && m >= 540 && m < close;
      box.classList.toggle('is-closed', !open);
      txt.textContent = open ? `Abierto ahora · cierra a las ${d === 6 ? '14:00' : '20:00'}` : (d === 6 && m >= 840) || d === 0 ? 'Cerrado · abrimos el lunes a las 9:00' : 'Cerrado · abrimos a las 9:00';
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
      const link = t.closest('a, button, label, select, input, summary');
      el.classList.toggle('is-label', !!lab);
      el.classList.toggle('is-link', !lab && !!link);
      if (lab) label.textContent = lab.dataset.cursor;
    });
    html.addEventListener('pointerleave', () => el.classList.remove('is-on'));
  })();
})();
