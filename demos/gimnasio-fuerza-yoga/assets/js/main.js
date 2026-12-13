/* ÍGNEA — interacción y movimiento (sin dependencias) */
(() => {
  'use strict';

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const lerp = (a, b, k) => a + (b - a) * k;
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const easeInOut = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const easeOut = (k) => 1 - Math.pow(1 - k, 4);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const desktop = window.matchMedia('(min-width: 900px)');
  const fmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 0 });
  const money = (n) => '$' + fmt.format(Math.round(n));
  const digits = (s) => String(s).replace(/\D/g, '');
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* =====================================================
     Idioma
     ===================================================== */
  const I18N = window.IGNEA_I18N;
  let lang = html.lang === 'en' ? 'en' : 'es';
  const T = () => I18N.dyn[lang];
  const L = (o) => (o && typeof o === 'object' ? (o[lang] ?? o.es) : o);

  const WA = '526241916867';
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

  /* =====================================================
     Hora de Colima (America/Mexico_City, sin horario de verano)
     ===================================================== */
  const tzParts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', day: 'numeric', hourCycle: 'h23' });
  const WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function colimaNow() {
    const p = {};
    tzParts.formatToParts(new Date()).forEach(x => { p[x.type] = x.value; });
    const h = Number(p.hour) % 24, m = Number(p.minute);
    return { dow: WD[p.weekday], date: Number(p.day), mins: h * 60 + m, hh: h, mm: m };
  }
  const hm = (mins) => `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`;
  const toMins = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
  const HOURS = { 0: [480, 720], 1: [330, 1290], 2: [330, 1290], 3: [330, 1290], 4: [330, 1290], 5: [330, 1290], 6: [420, 840] };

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
  }, { rootMargin: '180% 120% 180% 120%' });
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
    el.setAttribute('aria-label', tmp.textContent.trim());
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
  $$('[data-reveal="words"]:not([data-i18n])').forEach(el => splitWords(el, el.innerHTML));
  applyStatic();

  /* =====================================================
     Intro
     ===================================================== */
  const hero = $('[data-hero]');
  const heroImgs = $$('.hero__img', hero);
  const heroIn = () => {
    hero.classList.add('is-in');
    setTimeout(() => hero.classList.add('is-settled'), 1900);
  };
  if (html.classList.contains('is-intro')) {
    const t0 = performance.now();
    const heroReady = Promise.all(heroImgs.map(img => new Promise(res => {
      if (img.complete && img.naturalWidth) return res();
      img.addEventListener('load', res, { once: true });
      img.addEventListener('error', res, { once: true });
    })));
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    let ended = false;
    const endIntro = () => {
      if (ended) return;
      ended = true;
      html.classList.add('intro-out');
      html.classList.remove('is-intro');
      try { sessionStorage.setItem('ignea-intro', '1'); } catch (e) { /* nada */ }
      setTimeout(heroIn, 300);
      setTimeout(() => html.classList.remove('intro-out'), 1200);
    };
    Promise.race([Promise.all([heroReady, fontsReady]), wait(3600)])
      .then(() => setTimeout(endIntro, Math.max(0, 2350 - (performance.now() - t0))));
    $('[data-intro]').addEventListener('click', endIntro);
    window.addEventListener('keydown', endIntro, { once: true });
  } else {
    requestAnimationFrame(() => requestAnimationFrame(heroIn));
  }

  /* =====================================================
     Scroll con inercia (solo mouse/trackpad)
     ===================================================== */
  const locked = () => document.body.classList.contains('menu-open') || html.classList.contains('is-intro') || html.classList.contains('guide-open');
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
        tween = { from, to, t0: performance.now(), d: Math.min(2400, 800 + Math.abs(to - from) * 0.18) };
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
  const yOf = (el) => (el === hero || el.id === 'top' ? 0 : el.getBoundingClientRect().top + window.scrollY - (el.id === 'main' ? 0 : navH() - 1));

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
    try { history.replaceState(null, '', id === '#top' ? location.pathname : id); } catch (err) { /* sin historial */ }
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* =====================================================
     Navegación
     ===================================================== */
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
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 320);
    } else {
      menu.classList.remove('is-open');
      const done = () => { if (!menuOpen) menu.hidden = true; };
      reduceMotion.matches ? done() : setTimeout(done, 780);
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
  ['disciplinas', 'respira', 'horario', 'membresias', 'coaches', 'comunidad', 'prueba', 'contacto', 'estudio'].forEach(id => { const s = document.getElementById(id); if (s) secObs.observe(s); });

  /* Estado abierto/cerrado */
  function renderStatus() {
    const n = colimaNow();
    const [o, c] = HOURS[n.dow];
    const isOpen = n.mins >= o && n.mins < c;
    let txt;
    if (isOpen) txt = T().open(hm(c));
    else if (n.mins < o) txt = T().closed(hm(o));
    else txt = T().closed(`${T().tomorrow} ${hm(HOURS[(n.dow + 1) % 7][0])}`);
    $$('[data-status]').forEach(s => {
      s.classList.toggle('is-open', isOpen);
      $('[data-status-text]', s).textContent = txt;
    });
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
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });
  let pending = [];
  $$('[data-reveal]').forEach(el => { pending.push(el); revObs.observe(el); });
  function sweepReveals() {
    if (!pending.length) return;
    const vh = window.innerHeight;
    pending = pending.filter(el => {
      if (el.classList.contains('is-in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh * .96 && r.bottom > 0 && r.width) { reveal(el); revObs.unobserve(el); return false; }
      return true;
    });
  }

  // Contadores
  $$('[data-count]').forEach(el => {
    const host = el.closest('[data-reveal]');
    const to = Number(el.dataset.count);
    if (!host || reduceMotion.matches) return;
    el.textContent = '0';
    onReveal.set(host, () => {
      const t0 = performance.now(), d = 1600;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / d);
        el.textContent = fmt.format(Math.round(to * easeOut(k)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });

  /* =====================================================
     Hero: la línea entre ARDE y RESPIRA
     ===================================================== */
  const stage = $('[data-split]');
  const handle = $('[data-handle]');
  const wordF = $('[data-word-f]');
  const wordC = $('[data-word-c]');
  const readF = $('[data-read-f]');
  const readC = $('[data-read-c]');
  const readBar = $('[data-read-bar]');
  const split = (() => {
    let w = hero.clientWidth;
    let cur = .5, target = .5, raf = 0, idle = !reduceMotion.matches, touched = false, visible = true, dragging = false;
    let lastF = -1, lastW = -1;
    const t0 = performance.now();
    function paint() {
      stage.style.setProperty('--sx', (cur * w).toFixed(1) + 'px');
      const f = Math.round(cur * 100);
      if (f !== lastF) {
        lastF = f;
        readF.textContent = f;
        readC.textContent = 100 - f;
        readBar.parentNode.style.setProperty('--rb', cur.toFixed(3));
        handle.setAttribute('aria-valuenow', String(f));
        handle.setAttribute('aria-valuetext', T().sliderText(f));
      }
      const wq = Math.round(cur * 10);
      if (wq !== lastW) {
        lastW = wq;
        stage.style.setProperty('--wf', String(Math.round(520 + cur * 380)));
        stage.style.setProperty('--wc', String(Math.round(300 + (1 - cur) * 200)));
      }
    }
    function frame(now) {
      raf = 0;
      if (idle && visible && !touched) target = .5 + Math.sin((now - t0) / 1000 * (Math.PI * 2 / 7)) * .085;
      const k = dragging ? .35 : .09;
      cur = lerp(cur, target, k);
      if (Math.abs(cur - target) < .0004) cur = target;
      paint();
      if ((idle && visible && !touched) || cur !== target) raf = requestAnimationFrame(frame);
    }
    const run = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const set = (v) => { target = clamp(v, .04, .96); run(); };
    const touch = () => { if (!touched) { touched = true; hero.classList.add('is-touched'); } };

    // Mouse: la línea sigue al cursor
    hero.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse') {
        if (!finePointer.matches) return;
        touch();
        set(e.clientX / w);
      } else if (drag.on) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!dragging && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) { dragging = true; hero.classList.add('is-drag'); touch(); }
        if (dragging) set(e.clientX / w);
      }
    });
    hero.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !dragging) set(.5); });
    // Táctil: arrastrar en horizontal en cualquier parte del hero, o el tirador
    const drag = { on: false, x: 0, y: 0 };
    hero.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse') return;
      if (e.target.closest('a, button')) return;
      drag.on = true; drag.x = e.clientX; drag.y = e.clientY;
    });
    handle.addEventListener('pointerdown', e => {
      e.preventDefault();
      dragging = true; drag.on = true; drag.x = e.clientX; drag.y = e.clientY;
      hero.classList.add('is-drag'); touch();
      try { handle.setPointerCapture(e.pointerId); } catch (err) { /* nada */ }
    });
    handle.addEventListener('pointermove', e => { if (dragging) set(e.clientX / w); });
    const endDrag = () => { drag.on = false; dragging = false; hero.classList.remove('is-drag'); };
    ['pointerup', 'pointercancel'].forEach(t => { hero.addEventListener(t, endDrag); handle.addEventListener(t, endDrag); });
    // Teclado
    handle.addEventListener('keydown', e => {
      const step = { ArrowLeft: -.05, ArrowDown: -.05, ArrowRight: .05, ArrowUp: .05, PageDown: -.15, PageUp: .15 }[e.key];
      if (step === undefined && e.key !== 'Home' && e.key !== 'End') return;
      e.preventDefault();
      touch();
      if (e.key === 'Home') set(.04); else if (e.key === 'End') set(.96); else set(target + step);
    });
    reduceMotion.addEventListener('change', () => { idle = !reduceMotion.matches; run(); });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) run(); }).observe(hero);
    paint();
    run();
    return {
      resize() { w = hero.clientWidth; lastF = -1; paint(); },
      words() { wordF.textContent = T().wordF; wordC.textContent = T().wordC; lastF = -1; paint(); }
    };
  })();

  /* =====================================================
     Escenas ligadas al scroll (un solo bucle)
     ===================================================== */
  const ticker = $('[data-ticker]');
  const manifesto = $('[data-words]');
  const parallax = $$('[data-speed]');
  const disc = $('[data-disc]');
  const discTrack = $('[data-disc-track]');
  const discCards = $$('.dcard', discTrack);
  const discImgs = discCards.map(c => $('.dcard__img img', c));
  const breath = $('[data-breath]');
  const breathSticky = $('.breath__sticky', breath);
  const breathOrb = $('.breath__orb', breath);
  const breathPhases = $$('.orb__phase', breathOrb);
  const breathCount = $('[data-breath-count]');
  const closeSec = $('[data-close]');
  const closeImg = $('.close__bg img', closeSec);
  const waFloat = $('.wa-float');

  let vh = window.innerHeight, vw = html.clientWidth;
  const M = { heroH: 0, tickHalf: 0, disc: null, breath: null, close: null, para: [] };
  const top = (el) => el.getBoundingClientRect().top + window.scrollY;
  const pinDisc = () => !reduceMotion.matches;

  function measure() {
    vh = window.innerHeight; vw = html.clientWidth;
    M.heroH = hero.offsetHeight;
    M.tickHalf = ticker.scrollWidth / 2;
    // Disciplinas: la altura de la sección es el recorrido horizontal + una pantalla
    if (pinDisc()) {
      disc.classList.add('is-pinned');
      const travel = Math.max(0, discTrack.scrollWidth - vw);
      disc.style.height = (travel + vh) + 'px';
      M.disc = { top: top(disc), travel, h: travel + vh, lefts: discCards.map(c => c.offsetLeft + c.offsetWidth / 2) };
    } else {
      disc.classList.remove('is-pinned');
      disc.style.height = '';
      M.disc = null;
    }
    M.breath = reduceMotion.matches ? null : { top: top(breath), h: breath.offsetHeight };
    M.close = { top: top(closeSec), h: closeSec.offsetHeight };
    M.para = parallax.map(el => { el.style.transform = ''; return { el, top: top(el), h: el.offsetHeight, s: Number(el.dataset.speed) }; });
    M.man = { top: top(manifesto), h: manifesto.offsetHeight };
    split.resize();
  }

  let lastY = window.scrollY, ticking = false, navHidden = false;
  function onScroll() {
    ticking = false;
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;
    const rm = reduceMotion.matches;

    // Hero
    if (y < M.heroH + 50) {
      const p = clamp(y / M.heroH, 0, 1);
      hero.style.setProperty('--hp', rm ? 0 : p.toFixed(3));
      hero.style.setProperty('--hc', (1 - p * 1.5).toFixed(3));
    }
    // Navegación: sólida tras el hero, se esconde al bajar y vuelve al subir
    nav.classList.toggle('is-solid', y > M.heroH - navH() - 10);
    if (!menuOpen) {
      if (y > M.heroH && dy > 4 && !navHidden) { navHidden = true; nav.classList.add('is-hidden'); }
      else if ((dy < -4 || y < M.heroH) && navHidden) { navHidden = false; nav.classList.remove('is-hidden'); }
    }
    waFloat.classList.toggle('is-on', y > M.heroH * .85);

    if (!rm) {
      // Cinta: avanza sólo cuando haces scroll
      if (M.tickHalf) ticker.style.setProperty('--tx', (-((y * .4) % M.tickHalf)).toFixed(1) + 'px');

      // Manifiesto: las palabras se encienden
      const mt = M.man.top - y;
      const mp = clamp((vh * .82 - mt) / (M.man.h + vh * .35), 0, 1);
      manifesto.style.setProperty('--p', mp.toFixed(3));

      // Parallax suave (solo escritorio)
      if (desktop.matches) {
        M.para.forEach(o => {
          const c = o.top + o.h / 2 - y - vh / 2;
          if (Math.abs(c) < vh * 1.4) o.el.style.transform = `translate3d(0, ${(c * o.s).toFixed(1)}px, 0)`;
        });
      }

      // Disciplinas: recorrido horizontal
      if (M.disc) {
        const p = clamp((y - M.disc.top) / Math.max(1, M.disc.h - vh), 0, 1);
        const dx = -p * M.disc.travel;
        discTrack.style.setProperty('--dx', dx.toFixed(1) + 'px');
        disc.style.setProperty('--dp', p.toFixed(3));
        if (y > M.disc.top - vh && y < M.disc.top + M.disc.h) {
          M.disc.lefts.forEach((cx, i) => {
            const off = (cx + dx - vw / 2) / vw;
            discImgs[i].style.setProperty('--ix', (off * -6).toFixed(2) + '%');
          });
        }
      } else {
        const r = disc.getBoundingClientRect();
        disc.style.setProperty('--dp', clamp((vh - r.top) / (r.height + vh), 0, 1).toFixed(3));
      }

      // Respira: un ciclo completo a lo largo de la escena
      if (M.breath && y > M.breath.top - vh && y < M.breath.top + M.breath.h) {
        const p = clamp((y - M.breath.top) / Math.max(1, M.breath.h - vh), 0, 1);
        const q = clamp((p - .04) / .9, 0, 1);
        let bs, ph, cnt;
        if (q < .4) { const s = q / .4; bs = .42 + .58 * easeInOut(s); ph = 0; cnt = Math.min(4, 1 + Math.floor(s * 4)); }
        else if (q < .6) { const s = (q - .4) / .2; bs = 1; ph = 1; cnt = Math.min(4, 1 + Math.floor(s * 4)); }
        else { const s = (q - .6) / .4; bs = 1 - .58 * easeInOut(s); ph = 2; cnt = Math.min(6, 1 + Math.floor(s * 6)); }
        breathOrb.style.setProperty('--bs', bs.toFixed(3));
        breathSticky.style.setProperty('--bp', p.toFixed(3));
        breathPhases.forEach((el, i) => el.classList.toggle('is-on', i === ph));
        const c = String(cnt);
        if (breathCount.textContent !== c) breathCount.textContent = c;
      }

      // Cierre: el volcán se mueve un poco más lento
      if (y > M.close.top - vh) {
        const c = (M.close.top - y) * .12;
        closeImg.style.setProperty('--cy', c.toFixed(1) + 'px');
      }
    }
    sweepReveals();
  }
  const requestScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };
  window.addEventListener('scroll', requestScroll, { passive: true });
  let rT = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => { measure(); billingPill(); onScroll(); }, 120);
  });
  if (reduceMotion.matches) breathPhases[0].classList.add('is-on');
  reduceMotion.addEventListener('change', () => { measure(); onScroll(); });

  /* =====================================================
     Horario
     ===================================================== */
  const CL = {
    cf: { name: 'CrossFit', tone: 'f', dur: 60, cap: 16 },
    hal: { name: { es: 'Halterofilia', en: 'Weightlifting' }, tone: 'f', dur: 75, cap: 12 },
    eng: { name: 'Engine', tone: 'f', dur: 45, cap: 14 },
    gym: { name: { es: 'Gimnásticos', en: 'Gymnastics' }, tone: 'f', dur: 60, cap: 12 },
    team: { name: { es: 'WOD en parejas', en: 'Partner WOD' }, tone: 'f', dur: 90, cap: 24 },
    vin: { name: 'Vinyasa', tone: 'c', dur: 60, cap: 14 },
    yin: { name: { es: 'Yin & Movilidad', en: 'Yin & Mobility' }, tone: 'c', dur: 60, cap: 14 },
    res: { name: { es: 'Respira', en: 'Breathe' }, tone: 'c', dur: 30, cap: 16 },
    sun: { name: { es: 'Flow al atardecer', en: 'Sunset Flow' }, tone: 'c', dur: 75, cap: 18 }
  };
  const MWF = [['05:30', 'cf', 'Renata', 'all'], ['06:45', 'cf', 'Marco', 'all'], ['07:00', 'vin', 'Ximena', 'all'], ['09:00', 'hal', 'Diego', 'int'], ['12:30', 'eng', 'Marco', 'all'], ['14:00', 'res', 'Paola', 'base'], ['18:00', 'cf', 'Iván', 'all'], ['19:00', 'vin', 'Ximena', 'all'], ['19:15', 'cf', 'Renata', 'all'], ['20:15', 'yin', 'Paola', 'base']];
  const TT = [['05:30', 'cf', 'Iván', 'all'], ['06:45', 'hal', 'Diego', 'all'], ['07:00', 'yin', 'Sofía', 'base'], ['09:00', 'vin', 'Ximena', 'all'], ['12:30', 'cf', 'Marco', 'all'], ['18:00', 'hal', 'Diego', 'int'], ['18:30', 'gym', 'Renata', 'adv'], ['19:00', 'vin', 'Sofía', 'all'], ['19:30', 'eng', 'Marco', 'all'], ['20:30', 'res', 'Ximena', 'base']];
  const FRI = MWF.map(r => (r[0] === '19:00' ? ['18:45', 'sun', 'Ximena', 'all'] : r)).sort((a, b) => toMins(a[0]) - toMins(b[0]));
  const WEEK = {
    0: [['08:30', 'yin', 'Ximena', 'base'], ['10:00', 'res', 'Paola', 'base']],
    1: MWF, 2: TT, 3: MWF, 4: TT, 5: FRI,
    6: [['07:00', 'team', 'Renata & Marco', 'all'], ['08:30', 'hal', 'Diego', 'all'], ['10:00', 'vin', 'Ximena', 'all'], ['12:00', 'yin', 'Paola', 'base']]
  };
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; };

  const daysEl = $('[data-days]');
  const slotsEl = $('[data-slots]');
  const slotsEmpty = $('[data-slots-empty]');
  const panel = $('[data-sched-panel]');
  const clockEl = $('[data-clock]');
  let selOffset = 0, filter = 'all', showPast = false;

  function renderDays() {
    const n = colimaNow();
    daysEl.innerHTML = '';
    for (let i = 0; i < 7; i++) {
      const dow = (n.dow + i) % 7;
      const d = new Date(Date.now() + i * 864e5);
      const date = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', day: 'numeric' }).format(d));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'day' + (i === 0 ? ' is-today' : '');
      b.id = 'day-' + i;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(i === selOffset));
      b.setAttribute('aria-controls', 'sched-panel');
      b.tabIndex = i === selOffset ? 0 : -1;
      b.dataset.offset = i;
      b.setAttribute('aria-label', `${T().daysLong[dow]} ${date}${i === 0 ? ', ' + T().today : ''}`);
      b.innerHTML = `<small aria-hidden="true">${T().days[dow]}</small><b aria-hidden="true">${date}</b>`;
      daysEl.appendChild(b);
    }
    panel.id = 'sched-panel';
    panel.setAttribute('aria-labelledby', 'day-' + selOffset);
  }
  daysEl.addEventListener('click', e => {
    const b = e.target.closest('.day');
    if (!b) return;
    selectDay(Number(b.dataset.offset));
  });
  daysEl.addEventListener('keydown', e => {
    const k = { ArrowLeft: -1, ArrowRight: 1, Home: 'h', End: 'e' }[e.key];
    if (k === undefined) return;
    e.preventDefault();
    const i = k === 'h' ? 0 : k === 'e' ? 6 : (selOffset + k + 7) % 7;
    selectDay(i);
    $('#day-' + i).focus();
  });
  function selectDay(i) {
    selOffset = i;
    $$('.day', daysEl).forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; });
    panel.setAttribute('aria-labelledby', 'day-' + i);
    renderSlots(true);
  }
  $('[data-filters]').addEventListener('click', e => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    filter = b.dataset.filter;
    $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    renderSlots(true);
  });

  function renderSlots(animate) {
    const n = colimaNow();
    const dow = (n.dow + selOffset) % 7;
    const isToday = selOffset === 0;
    const dayName = isToday ? T().today : T().daysLong[dow];
    const all = (WEEK[dow] || []).filter(r => filter === 'all' || CL[r[1]].tone === filter);
    const isPast = (r) => isToday && toMins(r[0]) + CL[r[1]].dur <= n.mins;
    const pastN = all.filter(isPast).length;
    const rows = showPast ? all : all.filter(r => !isPast(r));
    let nextMarked = false;
    const pastRow = pastN ? `<li class="slots__past"><button type="button" class="slots__toggle" data-show-past aria-expanded="${showPast}">${showPast ? T().pastHide : T().pastShow(pastN)}</button></li>` : '';
    slotsEl.innerHTML = pastRow + rows.map((r, i) => {
      const [t, key, coach, lvl] = r;
      const c = CL[key];
      const name = L(c.name);
      const start = toMins(t);
      const past = isToday && start + c.dur <= n.mins;
      const live = isToday && start <= n.mins && n.mins < start + c.dur;
      let next = false;
      if (isToday && !past && !live && !nextMarked) { next = true; nextMarked = true; }
      const booked = Math.round(c.cap * (.3 + hash(`${dow}${t}${key}`) * .78));
      const left = Math.max(0, c.cap - Math.min(c.cap, booked));
      const full = left === 0;
      const low = !full && left <= 3;
      const badge = live ? `<span class="slot__badge slot__badge--now">${T().now}</span>` : next ? `<span class="slot__badge slot__badge--next">${T().next}</span>` : '';
      const msg = full ? T().waWait(name, dayName, t) : T().waBook(name, dayName, t, coach);
      const btnLabel = past ? T().done : live ? T().started : full ? T().wait : T().book;
      const btn = past || live
        ? `<span class="btn btn--ghost is-off" aria-disabled="true">${btnLabel}</span>`
        : `<a class="btn ${full ? 'btn--ghost' : 'btn--line'}" href="${waLink(msg)}" target="_blank" rel="noopener" aria-label="${esc(T().bookAria(name, dayName, t))}">${btnLabel}</a>`;
      return `<li class="slot${past ? ' is-past' : ''}${live ? ' is-now' : ''}${low ? ' is-low' : ''}${animate && !reduceMotion.matches ? ' is-enter' : ''}" data-tone="${c.tone}" style="--i:${i}">
        <time class="slot__time" datetime="${t}">${t}</time>
        <div class="slot__main"><h3 class="slot__name">${esc(name)}${badge}</h3><p class="slot__meta">${esc(coach)} · ${c.dur} min · ${T().levels[lvl]}</p></div>
        <p class="slot__cap"><span class="slot__bar" aria-hidden="true"><i style="--v:${((c.cap - left) / c.cap).toFixed(2)}"></i></span><span>${full ? T().full : T().spots(left)}</span></p>
        <div class="slot__btn">${btn}</div>
      </li>`;
    }).join('');
    slotsEmpty.hidden = all.length > 0;
    if (all.length && !rows.length) slotsEl.insertAdjacentHTML('beforeend', `<li class="slots__note">${T().allDone}</li>`);
  }
  slotsEl.addEventListener('click', e => {
    if (!e.target.closest('[data-show-past]')) return;
    showPast = !showPast;
    renderSlots(false);
    const b = $('[data-show-past]', slotsEl);
    if (b) b.focus({ preventScroll: true });
  });
  function renderClock() {
    const n = colimaNow();
    clockEl.textContent = `${String(n.hh).padStart(2, '0')}:${String(n.mm).padStart(2, '0')}`;
  }

  /* =====================================================
     Membresías
     ===================================================== */
  const billing = $('[data-billing]');
  const pill = $('.billing__pill', billing);
  let period = 1;
  function billingPill() {
    const lab = $('input:checked', billing).closest('label');
    pill.style.setProperty('--px', lab.offsetLeft + 'px');
    pill.style.setProperty('--pw', lab.offsetWidth + 'px');
  }
  const PLAN_NAMES = { calma: { es: 'Calma', en: 'Calm' }, fuego: { es: 'Fuego', en: 'Fire' }, total: 'Ígnea Total' };
  function renderPlans(animate) {
    const disc = period === 3 ? .9 : period === 12 ? .8 : 1;
    $$('[data-plan]').forEach(card => {
      const id = card.dataset.plan;
      const amtEl = $('.plan__amt', card);
      const cta = $('[data-plan-cta]', card);
      cta.target = '_blank'; cta.rel = 'noopener';
      if (id === 'drop') { cta.href = waLink(T().waDrop); return; }
      const base = Number(amtEl.dataset.amt);
      const per = Math.round(base * disc / 10) * 10;
      const bill = $('[data-bill]', card);
      bill.textContent = period === 1 ? T().billM : period === 3 ? T().billQ(money(per * 3)) : T().billY(money(per * 12));
      cta.href = waLink(T().waPlan(L(PLAN_NAMES[id]), T().periods[period]));
      const from = Number(amtEl.dataset.cur || base);
      amtEl.dataset.cur = per;
      if (!animate || reduceMotion.matches || from === per) { amtEl.textContent = money(per); return; }
      amtEl.classList.remove('is-tick'); void amtEl.offsetWidth; amtEl.classList.add('is-tick');
      const t0 = performance.now(), d = 650;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / d);
        amtEl.textContent = money(Math.round(lerp(from, per, easeOut(k)) / 10) * 10);
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }
  billing.addEventListener('change', e => {
    period = Number(e.target.value);
    billingPill();
    renderPlans(true);
  });

  /* =====================================================
     Testimonios
     ===================================================== */
  const vStage = $('[data-voices-stage]');
  const vI = $('[data-voices-i]');
  const vN = $('[data-voices-n]');
  let vIdx = 0;
  function renderVoice(animate) {
    const list = T().voices;
    const v = list[vIdx];
    vN.textContent = String(list.length).padStart(2, '0');
    vI.textContent = String(vIdx + 1).padStart(2, '0');
    const el = document.createElement('figure');
    el.className = 'voice' + (animate && !reduceMotion.matches ? ' is-enter' : '');
    el.innerHTML = `<blockquote class="voice__q">${esc(v.q)}</blockquote>
      <figcaption class="voice__who"><span class="voice__name">${esc(v.name)}</span><span class="voice__meta">${esc(v.meta)}</span><span class="voice__stat">${esc(v.stat)}</span></figcaption>`;
    const old = $$('.voice', vStage);
    old.forEach(o => {
      if (animate && !reduceMotion.matches) { o.classList.add('is-out'); setTimeout(() => o.remove(), 340); } else o.remove();
    });
    if (animate && !reduceMotion.matches) setTimeout(() => vStage.appendChild(el), 200);
    else vStage.appendChild(el);
  }
  const moveVoice = (d) => { const n = T().voices.length; vIdx = (vIdx + d + n) % n; renderVoice(true); };
  $('[data-voices-prev]').addEventListener('click', () => moveVoice(-1));
  $('[data-voices-next]').addEventListener('click', () => moveVoice(1));

  /* =====================================================
     Clase de prueba
     ===================================================== */
  const form = $('[data-trial]');
  const errsum = $('[data-errsum]');
  const errList = $('[data-errsum-list]');
  const done = $('[data-trial-done]');
  const submitBtn = $('[data-trial-submit]');
  let tried = false;
  const fields = { name: form.elements.name, phone: form.elements.phone };
  function check(key) {
    const el = fields[key];
    const v = el.value.trim();
    let ok = true;
    if (key === 'name') ok = v.length >= 2;
    if (key === 'phone') { const d = digits(v); ok = d.length === 10 || (d.length === 12 && d.startsWith('52')); }
    const msg = $(`[data-err-for="${key}"]`, form);
    el.setAttribute('aria-invalid', String(!ok));
    msg.textContent = ok ? '' : T().err[key];
    return ok;
  }
  Object.keys(fields).forEach(k => {
    fields[k].addEventListener('blur', () => { if (tried || fields[k].value.trim()) check(k); });
    fields[k].addEventListener('input', () => { if (fields[k].getAttribute('aria-invalid') === 'true') check(k); });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    tried = true;
    const bad = Object.keys(fields).filter(k => !check(k));
    if (bad.length) {
      errList.innerHTML = bad.map(k => `<li><a href="#f-${k}" data-jump="${k}">${T().fieldNames[k]}: ${T().err[k]}</a></li>`).join('');
      errsum.hidden = false;
      errsum.focus();
      return;
    }
    errsum.hidden = true;
    const fd = new FormData(form);
    const d = {
      name: fd.get('name').trim(),
      phone: digits(fd.get('phone')).slice(-10).replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3'),
      interest: T().interest[fd.get('interest')],
      when: T().when[fd.get('when')],
      level: T().level[Number(fd.get('level'))]
    };
    const link = waLink(T().waTrial(d));
    $('[data-trial-wa]').href = link;
    submitBtn.classList.add('is-busy');
    window.open(link, '_blank', 'noopener');
    setTimeout(() => {
      submitBtn.classList.remove('is-busy');
      done.hidden = false;
      done.focus({ preventScroll: true });
    }, 350);
  });
  errsum.addEventListener('click', e => {
    const a = e.target.closest('[data-jump]');
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    fields[a.dataset.jump].focus();
  });

  /* =====================================================
     Respiración guiada (dialog)
     ===================================================== */
  const guide = $('[data-guide]');
  const gOrb = $('.guide__orb', guide);
  const gCore = $('.orb__core', gOrb);
  const gPhases = $$('.orb__phase', gOrb);
  const gCount = $('[data-guide-count]');
  const gStatus = $('[data-guide-status]');
  const gBar = $('[data-guide-bar]');
  const gToggle = $('[data-guide-toggle]');
  const gToggleT = $('[data-guide-toggle-t]');
  const PH = [{ s: 4, to: 1 }, { s: 4, to: 1 }, { s: 6, to: .42 }];
  const CYCLES = 4;
  const TOTAL = CYCLES * 14;
  const G = { cycle: 0, ph: 0, sec: 0, el: 0, timer: 0, running: false, opener: null, finished: false };
  function gPaint(startPhase) {
    gPhases.forEach((el, i) => el.classList.toggle('is-on', i === G.ph));
    gCount.textContent = String(G.sec + 1);
    gBar.parentNode.style.setProperty('--gp', (G.el / TOTAL).toFixed(3));
    if (startPhase) {
      const rest = PH[G.ph].s - G.sec;
      gOrb.style.setProperty('--gd', rest + 's');
      gOrb.style.setProperty('--bs', String(PH[G.ph].to));
    }
  }
  function gTick() {
    G.sec++; G.el++;
    if (G.sec >= PH[G.ph].s) {
      G.sec = 0; G.ph++;
      if (G.ph > 2) {
        G.ph = 0; G.cycle++;
        if (G.cycle >= CYCLES) return gFinish();
        gStatus.textContent = T().guide.cycle(G.cycle + 1, CYCLES);
      }
      gPaint(true);
    } else gPaint(false);
  }
  function gStart() {
    G.running = true;
    gToggleT.textContent = T().guide.pause;
    gPaint(true);
    G.timer = setInterval(gTick, 1000);
  }
  function gStop() { clearInterval(G.timer); G.timer = 0; G.running = false; }
  function gFinish() {
    gStop();
    G.finished = true;
    gBar.parentNode.style.setProperty('--gp', '1');
    gOrb.style.setProperty('--gd', '2s');
    gOrb.style.setProperty('--bs', '.6');
    gPhases.forEach(el => el.classList.remove('is-on'));
    gCount.textContent = '';
    gStatus.textContent = T().guide.done;
    gToggleT.textContent = T().guide.again;
  }
  function gReset() {
    gStop();
    Object.assign(G, { cycle: 0, ph: 0, sec: 0, el: 0, finished: false });
    gOrb.style.setProperty('--gd', '0s');
    gOrb.style.setProperty('--bs', '.42');
    gStatus.textContent = T().guide.cycle(1, CYCLES);
  }
  $('[data-breath-open]').addEventListener('click', e => {
    G.opener = e.currentTarget;
    gReset();
    gStatus.textContent = T().guide.ready;
    guide.showModal();
    html.classList.add('guide-open');
    void gCore.offsetWidth;
    setTimeout(() => { if (guide.open && !G.running) { gStatus.textContent = T().guide.cycle(1, CYCLES); gStart(); } }, 1200);
  });
  gToggle.addEventListener('click', () => {
    if (G.finished) { gReset(); gStart(); return; }
    if (G.running) {
      gStop();
      const m = getComputedStyle(gCore).transform;
      const s = m && m !== 'none' ? new DOMMatrixReadOnly(m).a : 1;
      gOrb.style.setProperty('--gd', '0s');
      gOrb.style.setProperty('--bs', s.toFixed(3));
      gStatus.textContent = T().guide.paused;
      gToggleT.textContent = T().guide.resume;
    } else {
      gStatus.textContent = T().guide.cycle(G.cycle + 1, CYCLES);
      void gCore.offsetWidth;
      gStart();
    }
  });
  const closeGuide = () => { if (guide.open) guide.close(); };
  $('[data-guide-close]').addEventListener('click', closeGuide);
  guide.addEventListener('click', e => { if (e.target === guide) closeGuide(); });
  guide.addEventListener('close', () => {
    gStop();
    html.classList.remove('guide-open');
    if (G.opener) G.opener.focus({ preventScroll: true });
  });

  /* =====================================================
     Cursor contextual (solo puntero fino)
     ===================================================== */
  const cursor = $('[data-cursor]');
  const cursorLabel = $('[data-cursor-label]');
  if (finePointer.matches && !reduceMotion.matches) {
    html.classList.add('has-cursor');
    let tx = -100, ty = -100, cx = -100, cy = -100, raf = 0;
    const step = () => {
      cx = lerp(cx, tx, .22); cy = lerp(cy, ty, .22);
      if (Math.abs(cx - tx) < .2 && Math.abs(cy - ty) < .2) { cx = tx; cy = ty; }
      cursor.style.setProperty('--cx', cx.toFixed(1) + 'px');
      cursor.style.setProperty('--cy', cy.toFixed(1) + 'px');
      raf = (cx !== tx || cy !== ty) ? requestAnimationFrame(step) : 0;
    };
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!raf) raf = requestAnimationFrame(step);
      const t = e.target instanceof Element ? e.target : null;
      const interactive = t && t.closest('a, button, label, select, input, [role="slider"], [role="tab"]');
      const inHero = t && !interactive && t.closest('[data-hero]');
      cursor.classList.toggle('is-label', !!inHero);
      cursor.classList.toggle('is-link', !!interactive);
      if (inHero) cursorLabel.textContent = T().cursorSplit;
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
    document.addEventListener('pointerenter', () => cursor.classList.remove('is-hidden'));
  }

  /* =====================================================
     Cambio de idioma
     ===================================================== */
  const langBtn = $('[data-lang]');
  function renderDynamic() {
    langBtn.setAttribute('aria-label', T().langBtn);
    burgerLabel.textContent = menuOpen ? T().menuClose : T().menuOpen;
    split.words();
    renderStatus();
    renderDays();
    renderSlots(false);
    renderPlans(false);
    renderVoice(false);
    billingPill();
    if (!guide.open) gStatus.textContent = '';
  }
  langBtn.addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    html.lang = lang;
    try { localStorage.setItem('ignea-lang', lang); } catch (e) { /* nada */ }
    applyStatic();
    renderDynamic();
    requestAnimationFrame(() => { measure(); onScroll(); });
  });

  /* =====================================================
     Arranque
     ===================================================== */
  renderClock();
  renderDynamic();
  measure();
  onScroll();
  if (document.fonts) document.fonts.ready.then(() => { measure(); billingPill(); onScroll(); });
  window.addEventListener('load', () => { measure(); onScroll(); });
  setInterval(() => {
    renderClock();
    renderStatus();
    if (selOffset === 0) renderSlots(false);
  }, 30000);
})();
