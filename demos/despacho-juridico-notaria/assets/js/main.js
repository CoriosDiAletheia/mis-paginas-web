/* Lacre · Abogados & Notaría — núcleo compartido (sin librerías)
   Intro, cortina entre páginas, scroll con inercia, revelados, cursor, menú. */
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
  const desk = window.matchMedia('(min-width: 1100px)');
  const fmt = new Intl.NumberFormat('es-MX');
  const money = (n) => '$' + fmt.format(Math.round(n));
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const WA = '523125550187';
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const colimaNow = () => {
    try { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Mexico_City' })); } catch (e) { return new Date(); }
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };
  if (reduceMotion.matches) html.classList.add('rm');

  /* ---------- Imágenes: precarga anticipada, aparecen ya decodificadas ---------- */
  function fadeIn(img) {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) return done();
    img.addEventListener('load', () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(done), { once: true });
    img.addEventListener('error', done, { once: true });
    // Respaldo: si el navegador cambia de candidato del srcset, el evento puede perderse
    let tries = 0;
    const poll = () => {
      if (img.classList.contains('is-loaded')) return;
      if (img.complete && img.naturalWidth) return done();
      if (img.loading !== 'lazy' || tries < 600) setTimeout(poll, tries++ < 20 ? 120 : 400);
    };
    setTimeout(poll, 120);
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
    const img = !el ? null : el.tagName === 'IMG' ? el : $('img', el);
    if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
    img.loading = 'eager';
    const decoded = img.decode ? img.decode().catch(() => {}) : new Promise(r => img.addEventListener('load', r, { once: true }));
    return Promise.race([decoded, wait(1200)]);
  };

  /* ---------- Títulos palabra por palabra ---------- */
  function splitWords(el) {
    let i = 0;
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
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
  }
  $$('[data-reveal="words"]').forEach(el => {
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    splitWords(el);
    $$('.wm', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
  });

  // Manifiesto: palabras que se entintan con el scroll
  const scrubEls = $$('[data-scrub]');
  const scrubs = [];
  if (!reduceMotion.matches) {
    scrubEls.forEach(el => {
      el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
      const wrapWords = (node) => {
        [...node.childNodes].forEach(n => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(part => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
              const s = document.createElement('span');
              s.className = 'w'; s.setAttribute('aria-hidden', 'true'); s.textContent = part;
              frag.appendChild(s);
            });
            node.replaceChild(frag, n);
          } else if (n.nodeType === 1) wrapWords(n);
        });
      };
      wrapWords(el);
      el.classList.add('scrub');
      scrubs.push({ el, words: $$('.w', el), on: -1 });
    });
  }

  /* ---------- Cortina entre páginas ---------- */
  const curtain = $('[data-curtain]');
  const PAGE_NAMES = { 'index.html': 'Inicio', 'abogados.html': 'El despacho', 'notaria.html': 'Notaría 14', 'contacto.html': 'Contacto' };
  const pageOf = (url) => { const f = url.pathname.split('/').pop() || 'index.html'; return f.includes('.') ? f : f + '.html'; };
  let leaving = false;

  const hero = $('[data-hero]');
  const heroIn = () => {
    if (!hero) return;
    hero.classList.add('is-in');
    $$('[data-reveal="words"]', hero).forEach(el => el.classList.add('is-in'));
    $$('.sig[data-draw]', hero).forEach(s => s.classList.add('is-drawn'));
    setTimeout(() => hero.classList.add('is-sealed'), reduceMotion.matches ? 0 : 1500);
    document.dispatchEvent(new CustomEvent('lacre:hero'));
  };
  const heroImg = hero ? $('img', hero) : null;

  if (html.classList.contains('is-intro')) {
    const t0 = performance.now();
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    let ended = false;
    const endIntro = () => {
      if (ended) return;
      ended = true;
      html.classList.add('intro-out');
      html.classList.remove('is-intro');
      try { sessionStorage.setItem('lacre-intro', '1'); } catch (e) { /* sin almacenamiento */ }
      setTimeout(heroIn, 380);
      setTimeout(() => html.classList.remove('intro-out'), 1200);
    };
    Promise.race([Promise.all([imgReady(heroImg), fontsReady]), wait(3400)])
      .then(() => setTimeout(endIntro, Math.max(0, 2450 - (performance.now() - t0))));
    const intro = $('[data-intro]');
    if (intro) intro.addEventListener('click', endIntro);
  } else if (html.classList.contains('is-entering') && curtain) {
    Promise.race([imgReady(heroImg), wait(700)]).then(() => {
      requestAnimationFrame(() => {
        curtain.classList.add('is-leaving');
        html.classList.remove('is-entering');
        setTimeout(heroIn, 260);
        setTimeout(() => curtain.classList.remove('is-leaving'), 900);
      });
    });
  } else {
    html.classList.remove('is-entering');
    requestAnimationFrame(() => requestAnimationFrame(heroIn));
  }

  // Precarga de la siguiente página al acercarse al enlace
  const prefetched = new Set();
  const prefetch = (a) => {
    if (!a || prefetched.has(a.href)) return;
    prefetched.add(a.href);
    const l = document.createElement('link');
    l.rel = 'prefetch'; l.href = a.href.split('#')[0];
    document.head.appendChild(l);
  };
  const internal = (a) => {
    if (!a || a.target || a.hasAttribute('download')) return false;
    let u; try { u = new URL(a.href, location.href); } catch (e) { return false; }
    if (u.origin !== location.origin) return false;
    if (!/\.html$|\/$/.test(u.pathname)) return false;
    return pageOf(u) !== pageOf(location) || !u.hash ? u : false;
  };
  ['pointerenter', 'focusin', 'touchstart'].forEach(ev => document.addEventListener(ev, e => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (a && internal(a)) prefetch(a);
  }, { passive: true, capture: true }));

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    const u = internal(a);
    if (!u || leaving) return;
    if (pageOf(u) === pageOf(location) && !u.hash) { e.preventDefault(); scrollToY(0); return; }
    if (!curtain || reduceMotion.matches) return;
    e.preventDefault();
    leaving = true;
    const label = $('[data-curtain-label]', curtain);
    if (label) label.textContent = a.dataset.label || PAGE_NAMES[pageOf(u)] || 'Lacre';
    try { sessionStorage.setItem('lacre-nav', '1'); } catch (err) { /* sin almacenamiento */ }
    curtain.classList.remove('is-leaving');
    curtain.classList.add('is-covering');
    setTimeout(() => { location.href = u.href; }, 640);
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted && curtain) { leaving = false; curtain.classList.remove('is-covering', 'is-leaving'); html.classList.remove('is-entering'); }
  });

  /* ---------- Scroll con inercia (solo mouse/trackpad) ---------- */
  const locked = () => document.body.classList.contains('menu-open') || html.classList.contains('is-intro') || !!$('dialog[open]');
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
        const f = 1 - Math.pow(1 - 0.08, dt / 16.67);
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
      }
    };
  })();
  const scrollToY = (y) => {
    if (smooth) smooth.to(y);
    else window.scrollTo({ top: y, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };
  const nav = $('[data-nav]');
  const navH = () => (nav ? nav.offsetHeight : 0);
  const yOf = (el) => el.getBoundingClientRect().top + window.scrollY - navH() - 12;

  const goToHash = (id, instant) => {
    const target = id && id.length > 1 ? document.getElementById(decodeURIComponent(id.slice(1))) : null;
    if (!target) return false;
    if (instant) window.scrollTo(0, yOf(target)); else scrollToY(yOf(target));
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    return true;
  };
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    let u; try { u = new URL(a.href, location.href); } catch (err) { return; }
    if (!u.hash || u.origin !== location.origin || pageOf(u) !== pageOf(location)) return;
    if (!document.getElementById(decodeURIComponent(u.hash.slice(1)))) return;
    e.preventDefault();
    goToHash(u.hash);
    try { history.replaceState(null, '', u.hash); } catch (err) { /* sin historial */ }
  });
  if (location.hash) {
    window.addEventListener('load', () => setTimeout(() => goToHash(location.hash, true), 60), { once: true });
  }

  /* ---------- Navegación y menú ---------- */
  const menu = $('[data-menu]');
  const burger = $('[data-menu-toggle]');
  let menuOpen = false;
  function setMenu(open) {
    if (!menu || !burger) return;
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    $('.sr-only', burger).textContent = open ? 'Cerrar menú' : 'Abrir menú';
    document.body.classList.toggle('menu-open', open);
    nav.classList.toggle('is-menu', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = $('a', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 350);
    } else {
      menu.classList.remove('is-open');
      const done = () => { if (!menuOpen) menu.hidden = true; };
      reduceMotion.matches ? done() : setTimeout(done, 820);
    }
  }
  if (burger) burger.addEventListener('click', () => setMenu(!menuOpen));
  if (menu) $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });
  desk.addEventListener('change', e => { if (e.matches && menuOpen) setMenu(false); });

  /* ---------- Revelados al entrar en pantalla ---------- */
  const onReveal = new Map();
  const reveal = (el) => {
    const go = () => {
      el.classList.add('is-in');
      $$('.sig[data-draw]', el).forEach(s => s.classList.add('is-drawn'));
      if (el.matches('.sig[data-draw]')) el.classList.add('is-drawn');
      const cb = onReveal.get(el); if (cb) cb();
    };
    if (el.dataset.reveal === 'wipe') imgReady(el).then(go); else go();
  };
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); revObs.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  // Las imágenes "wipe" arrancan recortadas (área 0): se revisan en el bucle de scroll
  let pendingWipes = [];
  $$('[data-reveal], [data-stagger], .sig[data-draw]').forEach(el => {
    if (hero && hero.contains(el) && !el.closest('[data-reveal="up"]')) return;
    if (el.hasAttribute('data-stagger')) [...el.children].forEach((c, i) => c.style.setProperty('--i', i));
    if (el.dataset.reveal === 'wipe') pendingWipes.push(el);
    else revObs.observe(el);
  });
  const sweepWipes = (vh) => {
    if (!pendingWipes.length) return;
    pendingWipes = pendingWipes.filter(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.width && r.top < vh * .9 && r.bottom > 0) { reveal(el); return false; }
      return true;
    });
  };

  // Contadores
  $$('[data-count]').forEach(el => {
    const holder = el.closest('[data-reveal], [data-stagger]') || el;
    const to = parseFloat(el.dataset.count);
    const show = (v) => { el.textContent = el.dataset.raw != null ? String(Math.round(v)) : fmt.format(Math.round(v)); };
    if (reduceMotion.matches) return;
    show(0);
    if (holder === el) revObs.observe(el);
    onReveal.set(holder, () => {
      const t0 = performance.now(), d = 2000;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / d);
        show(to * easeOut(k));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });

  /* ---------- Cursor contextual ---------- */
  const cursor = (() => {
    if (!finePointer.matches || reduceMotion.matches) return null;
    const el = document.createElement('div');
    el.className = 'cursor'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<span class="cursor__dot"></span><span class="cursor__label"></span>';
    document.body.appendChild(el);
    html.classList.add('has-cursor');
    const dot = $('.cursor__dot', el), label = $('.cursor__label', el);
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, seen = false;
    const loop = () => {
      cx = lerp(cx, x, .2); cy = lerp(cy, y, .2);
      dot.style.translate = `${x}px ${y}px`;
      label.style.translate = `${cx}px ${cy}px`;
      raf = (Math.abs(cx - x) + Math.abs(cy - y) > .2) ? requestAnimationFrame(loop) : 0;
    };
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; cx = x; cy = y; }
      if (!raf) raf = requestAnimationFrame(loop);
      const t = e.target instanceof Element ? e.target : null;
      const lab = t && t.closest('[data-cursor]');
      if (lab) { label.textContent = lab.dataset.cursor; el.classList.add('is-label'); el.classList.remove('is-link'); }
      else {
        el.classList.remove('is-label');
        el.classList.toggle('is-link', !!(t && t.closest('a, button, label, summary, input, select, textarea, [role="tab"]')));
      }
      el.classList.toggle('is-hidden', !!(t && t.closest('input, textarea, select, .hero__ink')));
    }, { passive: true });
    document.addEventListener('mouseleave', () => el.classList.add('is-hidden'));
    document.addEventListener('mouseenter', () => el.classList.remove('is-hidden'));
    return el;
  })();

  /* ---------- Bucle de scroll ---------- */
  const scrollFns = [];
  const onScroll = (fn) => { scrollFns.push(fn); };
  let lastY = window.scrollY, ticking = false;
  const navState = (y) => {
    if (!nav) return;
    nav.classList.toggle('is-scrolled', y > 24);
    if (menuOpen) return;
    const dy = y - lastY;
    if (y > 480 && dy > 4) nav.classList.add('is-hidden');
    else if (dy < -4 || y < 480) nav.classList.remove('is-hidden');
  };
  // Si el foco del teclado entra a la barra, que se muestre
  if (nav) nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  const frame = () => {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight;
    navState(y);
    lastY = y;
    sweepWipes(vh);
    scrubs.forEach(s => {
      const r = s.el.getBoundingClientRect();
      const p = clamp((vh * .82 - r.top) / (r.height + vh * .3), 0, 1);
      const on = Math.round(p * s.words.length);
      if (on !== s.on) { s.words.forEach((w, i) => w.classList.toggle('is-on', i < on)); s.on = on; }
    });
    scrollFns.forEach(fn => fn(y, vh));
  };
  const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  request();

  // Cabecera interna: la imagen se abre con el scroll
  const pplate = $('.phero__plate');
  if (pplate && !reduceMotion.matches) {
    const media = $('.media', pplate);
    onScroll((y, vh) => {
      const r = pplate.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = clamp(1 - (r.top - navH()) / (vh * .7), 0, 1);
      const inset = (1 - easeOut(p)) * Math.min(12, 6 + window.innerWidth / 160);
      media.style.setProperty('--clip-x', inset + 'vw');
      media.style.setProperty('--clip-y', ((1 - easeOut(p)) * 6) + 'vh');
      media.style.setProperty('--img-s', (1.12 - p * .12).toFixed(4));
    });
  }

  // Paralaje suave del CTA
  $$('[data-parallax]').forEach(el => {
    if (reduceMotion.matches) return;
    const img = $('img', el);
    onScroll((y, vh) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.setProperty('--py', (p * -60).toFixed(1) + 'px');
    });
  });

  /* ---------- Preguntas frecuentes (acordeón animado) ---------- */
  $$('.faq details').forEach(d => {
    const sum = $('summary', d), body = $('.faq__a', d);
    let anim = null;
    sum.addEventListener('click', e => {
      if (reduceMotion.matches || !body.animate) return;
      e.preventDefault();
      if (anim) anim.cancel();
      if (!d.open) {
        d.open = true;
        const h = body.scrollHeight;
        anim = body.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });
        anim.onfinish = () => { anim = null; };
      } else {
        const h = body.scrollHeight;
        anim = body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.55,0,.75,.2)' });
        anim.onfinish = () => { d.open = false; anim = null; };
      }
    });
  });

  /* ---------- Horario: abierto / cerrado (hora de Colima) ---------- */
  const HOURS = { 1: [9, 19], 2: [9, 19], 3: [9, 19], 4: [9, 19], 5: [9, 19], 6: [10, 14] };
  const now = colimaNow();
  const h = now.getHours() + now.getMinutes() / 60;
  const today = HOURS[now.getDay()];
  const isOpen = !!today && h >= today[0] && h < today[1];
  $$('[data-status]').forEach(el => {
    el.classList.toggle('is-closed', !isOpen);
    const t = $('span', el);
    if (t) t.textContent = isOpen ? `Abierto ahora · cierra a las ${today[1]}:00` : 'Cerrado ahora · guardia notarial por WhatsApp';
  });
  $$('[data-day]').forEach(el => { if (+el.dataset.day === now.getDay() || (el.dataset.day === '1-5' && now.getDay() >= 1 && now.getDay() <= 5)) el.classList.add('is-today'); });
  $$('[data-year]').forEach(el => { el.textContent = now.getFullYear(); });

  // Barra fija móvil: aparece después del hero
  const mbar = $('[data-mbar]');
  if (mbar) {
    const first = hero || $('.phero');
    onScroll((y, vh) => {
      const past = first ? first.getBoundingClientRect().bottom < vh * .35 : y > vh;
      const foot = $('.footer');
      const nearFoot = foot ? foot.getBoundingClientRect().top < vh : false;
      const quiet = $$('[data-no-mbar]').some(el => { const r = el.getBoundingClientRect(); return r.top < vh * .5 && r.bottom > vh * .5; });
      mbar.classList.toggle('is-on', past && !nearFoot && !menuOpen && !quiet);
    });
  }

  // API compartida para los scripts de cada página
  window.Lacre = {
    $, $$, clamp, lerp, wait, easeOut, easeInOut, smoothstep, fmt, money, esc, waLink, colimaNow, store,
    reduceMotion, finePointer, desk, imgReady, onScroll, scrollToY, yOf, request, onReveal, revObs, navH
  };
})();
