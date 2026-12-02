/* LAB · núcleo compartido: idioma, chrome, imágenes, reveals, cursor,
   scroll suave, telón, carrito y checkout simulado. */
(() => {
  const d = document, root = d.documentElement;
  root.classList.remove('no-js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const page = d.body.dataset.page || 'home';

  /* ---------------- Idioma ---------------- */
  let lang = localStorage.getItem('lab-lang') || 'es';
  const t = (es, en) => (lang === 'en' ? en : es);
  const tx = (o) => (o && typeof o === 'object' ? o[lang] ?? o.es : o);
  const fmt = (n) => '$' + Math.round(n).toLocaleString('es-MX') + (lang === 'en' ? ' MXN' : '');

  /* ---------------- Chrome compartido ---------------- */
  const navItems = [
    ['index.html', 'home', 'Inicio', 'Home'],
    ['tienda.html', 'tienda', 'Tienda', 'Shop'],
    ['sedes.html', 'sedes', 'Sedes', 'Places'],
    ['comunidad.html', 'comunidad', 'Comunidad', 'Community']
  ];
  const ic = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5 5.5 4h13L20 9.5M4 9.5V20h16V9.5M4 9.5h16"/><path d="M9.5 20v-5h5v5"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 9.5 12 4l9 5.5H3ZM5 9.5V17M9.5 9.5V17M14.5 9.5V17M19 9.5V17M3 20h18"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17.5 19.5 7"/></svg>'
  };
  const LAB = window.LAB;

  function chrome() {
    const nav = navItems.map(([h, k, es, en]) => `<a class="link-u" href="${h}"${k === page ? ' aria-current="page"' : ''} data-en="${en}">${es}</a>`).join('');
    const mnav = navItems.map(([h, k, es, en], i) => `<a href="${h}"><small>0${i + 1}</small><span data-en="${en}">${es}</span></a>`).join('');
    d.body.insertAdjacentHTML('afterbegin', `
<a class="skip" href="#main" data-en="Skip to content">Saltar al contenido</a>
<div class="curtain" aria-hidden="true"><div class="curtain__mark"><b>A</b><b>L</b><b>B</b><i class="curtain__sun"></i><span class="curtain__est">Baja Roasters · est. 2015</span></div></div>
<header class="hdr ${d.body.dataset.hdr === 'light' ? 'hdr--light' : ''}">
  <div class="wrap hdr__in">
    <a class="logo" href="index.html" aria-label="LAB Baja Roasters, inicio">
      <span class="logo__tri" aria-hidden="true"><b>A</b><b>L</b><b>B</b><i></i></span>
      <span class="logo__txt">Baja<br>Roasters</span>
    </a>
    <nav class="nav" aria-label="Principal">${nav}</nav>
    <div class="hdr__act">
      <button class="lang" type="button" aria-label="Cambiar idioma / Change language"><b>ES</b> <span>/</span> <span>EN</span></button>
      <button class="icon-btn js-cart" type="button" aria-label="Carrito" data-en-aria="Cart">${ic.bag}<span class="badge" aria-live="polite"></span></button>
      <button class="icon-btn burger" type="button" aria-label="Menú" aria-expanded="false"><span><span></span><span></span></span></button>
    </div>
  </div>
</header>
<div class="mmenu" aria-hidden="true"><nav aria-label="Móvil">${mnav}</nav>
  <div class="mmenu__foot"><span>Lab Centro · 624 105 2835</span><span>Lab Playita · 624 180 6340</span><span>@lab_baja</span></div></div>
<div class="cursor" aria-hidden="true"><div class="cursor__ring"><span></span></div><div class="cursor__dot"></div></div>`);

    d.body.insertAdjacentHTML('beforeend', `
<footer class="ftr on-dark">
  <div class="wrap">
    <p class="ftr__big">Coffee.<br>Culture.<br><span>Community.</span></p>
    <div class="ftr__grid">
      <div>
        <h4 data-en="The newsletter">El boletín</h4>
        <p class="muted" style="max-width:34ch" data-en="New roasts, events and the occasional sunrise. Once a month.">Tuestes nuevos, eventos y algún amanecer. Una vez al mes.</p>
        <form class="ftr__news js-news" novalidate>
          <label class="sr" for="news-mail">Email</label>
          <input class="input" id="news-mail" type="email" autocomplete="email" placeholder="tu@correo.com" data-en-ph="you@email.com" required>
          <button class="btn btn--sun btn--sm" type="submit"><span data-en="Join">Unirme</span></button>
        </form>
      </div>
      <div><h4>Lab Centro</h4><ul><li>Benito Juárez 1717</li><li>Plaza Adriana, Centro</li><li data-en="Mon–Sat 7:30–15:00">Lun–Sáb 7:30–15:00</li><li data-en="Sun · gone surfing">Dom · gone surfing</li></ul></div>
      <div><h4>Lab Playita</h4><ul><li data-en="Across from Puerto Los Cabos">Frente a Puerto Los Cabos</li><li data-en="Daily 8:00–15:30">Diario 8:00–15:30</li><li data-en="Wed–Sun drinks till 19:00">Mié–Dom bebidas hasta 19:00</li><li>NoRoom · Jue–Sáb</li></ul></div>
      <div><h4 data-en="Follow">Síguenos</h4><ul><li><a class="link-u" href="https://instagram.com/lab_baja" target="_blank" rel="noopener">Instagram</a></li><li><a class="link-u" href="https://www.facebook.com/coffeelabcabo" target="_blank" rel="noopener">Facebook</a></li><li><a class="link-u" href="mailto:gerencia@lab-baja.mx" data-en="Wholesale">Mayoreo</a></li></ul></div>
    </div>
    <div class="ftr__bottom"><span>© 2026 LAB Baja Roasters · San José del Cabo, B.C.S.</span><span data-en="Demo design · no real charges are made">Diseño demo · no se realizan cobros reales</span></div>
  </div>
  <div class="ftr__dog" aria-hidden="true"></div>
</footer>
<a class="wa" href="https://wa.me/${LAB.wa}" target="_blank" rel="noopener" aria-label="WhatsApp" data-cursor="Chat">${ic.wa}</a>
<div class="scrim"></div>
<aside class="drawer" aria-label="Carrito" aria-hidden="true" tabindex="-1">
  <div class="drawer__hd"><h2 data-en="Your bag">Tu bolsa</h2><button class="icon-btn js-close" type="button" aria-label="Cerrar" data-en-aria="Close">${ic.x}</button></div>
  <div class="drawer__body"></div>
  <div class="drawer__ft"></div>
</aside>
<div class="toast" role="status" aria-live="polite"></div>
<dialog class="dlg js-co" aria-label="Checkout"></dialog>`);
  }
  chrome();

  /* ---------------- Aplicar idioma ---------------- */
  function applyLang() {
    root.lang = lang;
    $$('[data-en]').forEach((el) => {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.es;
      if (el.classList.contains('split') && el.dataset.split) splitEl(el, true);
    });
    $$('[data-en-ph]').forEach((el) => {
      if (el.dataset.esPh === undefined) el.dataset.esPh = el.placeholder;
      el.placeholder = lang === 'en' ? el.dataset.enPh : el.dataset.esPh;
    });
    $$('[data-en-aria]').forEach((el) => {
      if (el.dataset.esAria === undefined) el.dataset.esAria = el.getAttribute('aria-label');
      el.setAttribute('aria-label', lang === 'en' ? el.dataset.enAria : el.dataset.esAria);
    });
    $$('.ph[data-alt-en] img').forEach((img) => { const f = img.parentElement; img.alt = lang === 'en' ? f.dataset.altEn : f.dataset.alt || ''; });
    const lb = $('.lang');
    lb.innerHTML = lang === 'en' ? '<span>ES</span> <span>/</span> <b>EN</b>' : '<b>ES</b> <span>/</span> <span>EN</span>';
    d.dispatchEvent(new CustomEvent('lab:lang', { detail: lang }));
  }
  $('.lang').addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    localStorage.setItem('lab-lang', lang);
    applyLang();
    renderCart();
    if (co.open) renderCo();
  });

  /* ---------------- Texto dividido por palabras ---------------- */
  function splitEl(el, wasIn) {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = d.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) frag.append(' ');
            else {
              const w = d.createElement('span'); w.className = 'w';
              const s = d.createElement('span'); s.style.setProperty('--i', i++); s.textContent = p;
              w.append(s); frag.append(w);
            }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
      });
    };
    walk(el);
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    if (wasIn && el.classList.contains('is-in')) {
      el.classList.remove('is-in'); void el.offsetWidth; el.classList.add('is-in');
    }
  }

  /* ---------------- Imágenes con LQIP ---------------- */
  const LQ = window.LQ || {};
  const imgIO = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { loadPh(e.target); imgIO.unobserve(e.target); } }), { rootMargin: '140% 0px 140% 0px' });
  function loadPh(f) {
    if (f.dataset.loaded) return; f.dataset.loaded = 1;
    const n = f.dataset.img, img = d.createElement('img');
    img.alt = (lang === 'en' && f.dataset.altEn) || f.dataset.alt || '';
    img.decoding = 'async';
    img.sizes = f.dataset.sizes || '(min-width: 900px) 50vw, 100vw';
    img.srcset = `assets/img/${n}-sm.webp 800w, assets/img/${n}.webp 1600w`;
    img.src = `assets/img/${n}-sm.webp`;
    if (f.dataset.pos) img.style.objectPosition = f.dataset.pos;
    const done = () => requestAnimationFrame(() => f.classList.add('is-in'));
    img.decode ? img.decode().then(done, done) : (img.onload = done);
    f.prepend(img);
  }
  function initPh(scope = d) {
    $$('.ph[data-img]:not([data-init])', scope).forEach((f) => {
      f.dataset.init = 1;
      const q = LQ[f.dataset.img];
      if (q) f.style.backgroundImage = `url(${q[0]})`;
      if ('eager' in f.dataset) loadPh(f); else imgIO.observe(f);
    });
  }

  /* ---------------- Reveals ---------------- */
  const revIO = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); revIO.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  function initReveal(scope = d) {
    $$('.split:not([data-split])', scope).forEach((el) => { el.dataset.split = 1; splitEl(el); });
    const els = $$('[data-reveal]:not([data-rv]), .split:not([data-rv])', scope);
    els.forEach((el) => (el.dataset.rv = 1));
    onReady(() => els.forEach((el) => revIO.observe(el)));
  }

  /* ---------------- Header ---------------- */
  const hdr = $('.hdr');
  // Oculta al bajar y muestra al subir; usa un punto de giro para no parpadear
  // cuando el scroll suave avanza de a poquito.
  let lastY = scrollY, turnY = scrollY, dir = 0;
  const onScrollHdr = () => {
    const y = scrollY;
    hdr.classList.toggle('is-solid', y > 40);
    const nd = y > lastY ? 1 : y < lastY ? -1 : dir;
    if (nd !== dir) { dir = nd; turnY = lastY; }
    if (y < 120 || d.body.classList.contains('menu-open')) hdr.classList.remove('is-hidden');
    else if (dir > 0 && y - turnY > 24) hdr.classList.add('is-hidden');
    else if (dir < 0 && turnY - y > 24) hdr.classList.remove('is-hidden');
    lastY = y;
  };
  addEventListener('scroll', onScrollHdr, { passive: true }); onScrollHdr();

  const burger = $('.burger'), mm = $('.mmenu');
  burger.addEventListener('click', () => {
    const open = !d.body.classList.contains('menu-open');
    d.body.classList.toggle('menu-open', open);
    d.body.classList.toggle('is-locked', open);
    burger.setAttribute('aria-expanded', open);
    mm.setAttribute('aria-hidden', !open);
    hdr.classList.remove('is-hidden');
  });

  /* ---------------- Scroll suave (solo escritorio) ---------------- */
  const smooth = { on: FINE && !RM, y: scrollY, target: scrollY, raf: 0, ours: false };
  if (smooth.on) {
    const max = () => d.documentElement.scrollHeight - innerHeight;
    addEventListener('wheel', (e) => {
      if (e.ctrlKey || d.body.classList.contains('is-locked') || e.target.closest('.drawer, dialog, [data-native-scroll]')) return;
      e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      smooth.target = Math.max(0, Math.min(max(), smooth.target + dy));
      if (!smooth.raf) { smooth.y = scrollY; tick(); }
    }, { passive: false });
    const tick = () => {
      smooth.y += (smooth.target - smooth.y) * .1;
      if (Math.abs(smooth.target - smooth.y) < .5) smooth.y = smooth.target;
      smooth.ours = true; scrollTo(0, smooth.y);
      smooth.raf = smooth.y !== smooth.target ? requestAnimationFrame(tick) : 0;
    };
    addEventListener('scroll', () => { if (!smooth.ours && !smooth.raf) smooth.target = smooth.y = scrollY; smooth.ours = false; }, { passive: true });
  }
  window.labScrollTo = (y) => {
    if (smooth.on) { smooth.target = y; if (!smooth.raf) { smooth.y = scrollY; (function tk() { smooth.y += (smooth.target - smooth.y) * .1; if (Math.abs(smooth.target - smooth.y) < .5) smooth.y = smooth.target; smooth.ours = true; scrollTo(0, smooth.y); smooth.raf = smooth.y !== smooth.target ? requestAnimationFrame(tk) : 0; })(); } }
    else scrollTo({ top: y, behavior: RM ? 'auto' : 'smooth' });
  };
  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault();
    labScrollTo(el.getBoundingClientRect().top + scrollY - 70);
    if (a.getAttribute('href') === '#main') el.focus({ preventScroll: true });
  });

  /* ---------------- Cursor contextual ---------------- */
  if (FINE && !RM) {
    root.classList.add('has-cursor');
    const cur = $('.cursor'), ring = $('.cursor__ring'), lab = $('.cursor__ring span');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, shown = false;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; if (!shown) { shown = true; rx = x; ry = y; } }, { passive: true });
    (function loop() {
      rx += (x - rx) * .2; ry += (y - ry) * .2;
      cur.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      $('.cursor__dot').style.transform = `translate3d(${x - rx}px,${y - ry}px,0)`;
      requestAnimationFrame(loop);
    })();
    d.addEventListener('pointerover', (e) => {
      const tEl = e.target.closest('[data-cursor]');
      const link = e.target.closest('a, button, label, input[type=radio], select, summary');
      cur.classList.toggle('is-label', !!tEl);
      if (tEl) lab.textContent = lang === 'en' && tEl.dataset.cursorEn ? tEl.dataset.cursorEn : tEl.dataset.cursor;
      cur.classList.toggle('is-link', !tEl && !!link);
      cur.classList.toggle('is-dark', !!e.target.closest('.on-dark, .mmenu, .ftr'));
    });
    d.addEventListener('pointerleave', () => cur.style.opacity = 0);
    d.addEventListener('pointerenter', () => cur.style.opacity = 1);
  }

  /* ---------------- Listo ---------------- */
  let isReady = false; const readyQ = [];
  function setReady() { if (isReady) return; isReady = true; d.body.classList.add('is-ready'); readyQ.splice(0).forEach((f) => f()); d.dispatchEvent(new Event('lab:ready')); }
  const onReady = (f) => (isReady ? f() : readyQ.push(f));

  /* ---------------- Telón: intro y transiciones ---------------- */
  const curtain = $('.curtain');
  const fromTrans = sessionStorage.getItem('lab-trans');
  const firstVisit = !sessionStorage.getItem('lab-seen') && page === 'home';
  function leaveCurtain(delay) {
    setTimeout(() => {
      curtain.classList.add('is-leave');
      setReady();
      setTimeout(() => curtain.className = 'curtain', 1050);
    }, delay);
  }
  if (RM) { curtain.style.display = 'none'; queueMicrotask(setReady); }
  else if (firstVisit) {
    sessionStorage.setItem('lab-seen', 1);
    curtain.classList.add('is-intro');
    requestAnimationFrame(() => requestAnimationFrame(() => curtain.classList.add('is-show')));
    d.body.classList.add('is-locked');
    leaveCurtain(1500);
    setTimeout(() => d.body.classList.remove('is-locked'), 1700);
  } else if (fromTrans) {
    curtain.classList.add('is-intro', 'is-show');
    leaveCurtain(120);
  } else queueMicrotask(setReady);
  sessionStorage.removeItem('lab-trans');
  sessionStorage.setItem('lab-seen', 1);

  d.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || RM || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!/^[\w-]+\.html(#.*)?$/.test(href)) return;
    const [file] = href.split('#');
    if (location.pathname.endsWith('/' + file) && href.includes('#')) return;
    e.preventDefault();
    sessionStorage.setItem('lab-trans', 1);
    curtain.className = 'curtain is-show is-cover';
    setTimeout(() => (location.href = href), 720);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) curtain.className = 'curtain'; });

  /* ---------------- Toast ---------------- */
  const toast = $('.toast');
  let toastT;
  function showToast(html) {
    toast.innerHTML = html;
    toast.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toast.classList.remove('is-on'), 3800);
  }

  /* ---------------- Carrito ---------------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('lab-cart') || '[]'); } catch (e) { cart = []; }
  const save = () => localStorage.setItem('lab-cart', JSON.stringify(cart));
  const count = () => cart.reduce((a, b) => a + b.qty, 0);
  const subtotal = () => cart.reduce((a, b) => a + b.qty * b.price, 0);
  const onlyDigital = () => cart.length && cart.every((i) => i.digital);
  const physSub = () => cart.filter((i) => !i.digital).reduce((a, b) => a + b.qty * b.price, 0);
  const drawer = $('.drawer'), scrim = $('.scrim'), badge = $('.badge');
  let lastFocus;

  function openCart() {
    lastFocus = d.activeElement;
    drawer.classList.add('is-on'); scrim.classList.add('is-on');
    drawer.setAttribute('aria-hidden', 'false');
    d.body.classList.add('is-locked');
    setTimeout(() => $('.js-close', drawer).focus(), 100);
  }
  function closeCart() {
    drawer.classList.remove('is-on'); scrim.classList.remove('is-on');
    drawer.setAttribute('aria-hidden', 'true');
    d.body.classList.remove('is-locked');
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  $$('.js-cart').forEach((b) => b.addEventListener('click', openCart));
  $('.js-close', drawer).addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  d.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (drawer.classList.contains('is-on')) closeCart();
      if (d.body.classList.contains('menu-open')) burger.click();
    }
  });

  function renderCart() {
    const n = count();
    badge.textContent = n || '';
    badge.classList.toggle('has', n > 0);
    const body = $('.drawer__body', drawer), ft = $('.drawer__ft', drawer);
    if (!n) {
      body.innerHTML = `<div class="empty"><svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="2"><path d="M30 40h60l-6 62H36z"/><path d="M46 40V32a14 14 0 0 1 28 0v8"/><circle cx="60" cy="72" r="9"/><path d="M60 56v-5M60 93v-5M44 72h-5M81 72h-5M49 61l-3-3M74 86l-3-3M71 61l3-3M46 86l3-3"/></svg><p>${t('Tu bolsa está vacía.<br>El sol ya está tostando algo para ti.', 'Your bag is empty.<br>The sun is already roasting something for you.')}</p><a class="btn btn--sm" href="tienda.html"><span>${t('Ir a la tienda', 'Go to shop')}</span></a></div>`;
      ft.innerHTML = ''; ft.hidden = true; return;
    }
    ft.hidden = false;
    body.innerHTML = cart.map((it, i) => `
      <div class="citem">
        <figure class="ph" data-img="${it.img}" data-sizes="80px"></figure>
        <div><h4>${tx(it.name)}</h4><small>${tx(it.opts) || ''}</small>
          <div class="qty" role="group" aria-label="${t('Cantidad', 'Quantity')}">
            <button type="button" data-q="${i}" data-d="-1" aria-label="${t('Quitar uno', 'Remove one')}">−</button><output>${it.qty}</output><button type="button" data-q="${i}" data-d="1" aria-label="${t('Agregar uno', 'Add one')}">+</button>
          </div></div>
        <div class="citem__price">${fmt(it.price * it.qty)}</div>
      </div>`).join('');
    const st = subtotal(), ps = physSub(), left = Math.max(0, LAB.freeShip - ps);
    const meter = onlyDigital() ? `<div class="ship-meter">${t('Boletos y pases digitales · sin envío', 'Digital tickets & passes · no shipping')}</div>` :
      `<div class="ship-meter">${left ? t(`Te faltan <b>${fmt(left)}</b> para envío nacional gratis`, `<b>${fmt(left)}</b> away from free nationwide shipping`) : t('<b>¡Envío nacional gratis!</b>', '<b>Free nationwide shipping!</b>')}<div class="ship-meter__bar"><i style="transform:scaleX(${Math.min(1, ps / LAB.freeShip)})"></i></div></div>`;
    ft.innerHTML = `${meter}<div class="row-total"><span>Subtotal</span><strong>${fmt(st)}</strong></div>
      <button class="btn btn--block js-go-co" type="button"><span>${t('Pagar de forma segura', 'Secure checkout')}</span></button>`;
    initPh(body);
    $('.js-go-co', ft).addEventListener('click', () => { closeCart(); setTimeout(openCo, 250); });
  }
  $('.drawer__body').addEventListener('click', (e) => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const it = cart[+b.dataset.q]; it.qty += +b.dataset.d;
    if (it.qty <= 0) cart.splice(+b.dataset.q, 1);
    save(); renderCart();
  });

  function addToCart(item, opts = {}) {
    const key = item.key || item.id;
    const ex = cart.find((c) => c.key === key);
    if (ex) ex.qty += item.qty || 1; else cart.push({ ...item, key, qty: item.qty || 1 });
    save(); renderCart();
    badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
    if (opts.silent) return;
    showToast(`<img src="assets/img/${item.img}-sm.webp" alt=""><span>${tx(item.name)} · ${t('agregado', 'added')}</span><button type="button" class="js-t-cart">${t('Ver bolsa', 'View bag')}</button>`);
    $('.js-t-cart', toast).addEventListener('click', () => { toast.classList.remove('is-on'); openCart(); });
  }

  /* ---------------- Checkout simulado ---------------- */
  const co = $('.js-co');
  const st = { step: 0, ship: 'centro', pay: 'card', msi: 1, data: { name: '', email: '', tel: '', addr: '', cp: '', city: '' }, card: { num: '', exp: '', cvc: '', name: '' }, order: null };
  const steps = () => (onlyDigital() ? ['datos', 'pago'] : ['datos', 'entrega', 'pago']);
  const shipCost = () => {
    if (onlyDigital()) return 0;
    const s = LAB.ship[st.ship];
    if (st.ship === 'nacional' && physSub() >= LAB.freeShip) return 0;
    return s.price;
  };
  function openCo() {
    if (!cart.length) return;
    st.step = 0; st.order = null;
    renderCo();
    co.showModal();
    d.body.classList.add('is-locked');
  }
  co.addEventListener('close', () => d.body.classList.remove('is-locked'));
  co.addEventListener('click', (e) => { if (e.target === co) co.close(); });

  function sumHTML() {
    const sc = shipCost(), tot = subtotal() + sc;
    return `<h3 class="h3" style="font-size:1.6rem">${t('Resumen', 'Summary')}</h3>
      <div class="co__sum">${cart.map((it) => `<div class="co__line"><div><figure class="ph" data-img="${it.img}" data-sizes="60px"></figure><span class="q">${it.qty}</span></div><div>${tx(it.name)}<br><small class="muted">${tx(it.opts) || ''}</small></div><div class="price">${fmt(it.qty * it.price)}</div></div>`).join('')}</div>
      <div class="co__tot"><div><span>Subtotal</span><span class="price">${fmt(subtotal())}</span></div>
      ${onlyDigital() ? '' : `<div><span>${t('Entrega', 'Delivery')}</span><span class="price">${sc ? fmt(sc) : t('Gratis', 'Free')}</span></div>`}
      ${st.pay === 'msi' && st.msi > 1 ? `<div><span>${st.msi} ${t('meses sin intereses', 'interest-free months')}</span><span class="price">${fmt(tot / st.msi)}/${t('mes', 'mo')}</span></div>` : ''}
      <div class="grand"><span>Total</span><strong>${fmt(tot)}</strong></div></div>
      <div class="pay-note" style="margin-top:auto">${ic.lock}<span>${t('Demo: así se vería el pago. No se realiza ningún cargo. En la versión real el cobro lo procesa la pasarela (tarjeta, OXXO, SPEI, MSI).', 'Demo: this is how checkout would look. No charge is made. In production a payment gateway handles cards, OXXO, SPEI and installments.')}</span></div>`;
  }

  function renderCo() {
    const S = steps(), cur = S[st.step];
    if (st.order) return renderDone();
    const lbl = { datos: t('Tus datos', 'Your info'), entrega: t('Entrega', 'Delivery'), pago: t('Pago', 'Payment') };
    let body = '';
    if (cur === 'datos') body = `
      <h2 class="h3">${t('¿A nombre de quién?', 'Who is it for?')}</h2>
      <div class="fgrid">
        <div class="field"><label for="co-name">${t('Nombre completo', 'Full name')} <span class="req">*</span></label><input class="input" id="co-name" name="name" autocomplete="name" value="${st.data.name}" required aria-describedby="e-name"><span class="err" id="e-name"></span></div>
        <div class="fgrid fgrid--2">
          <div class="field"><label for="co-email">Email <span class="req">*</span></label><input class="input" id="co-email" name="email" type="email" autocomplete="email" value="${st.data.email}" required aria-describedby="e-email"><span class="err" id="e-email"></span></div>
          <div class="field"><label for="co-tel">WhatsApp <span class="req">*</span></label><input class="input" id="co-tel" name="tel" type="tel" inputmode="tel" autocomplete="tel" value="${st.data.tel}" placeholder="624 123 4567" required aria-describedby="e-tel"><span class="err" id="e-tel"></span></div>
        </div>
        <span class="hint">${t('Te mandamos la confirmación y el seguimiento por WhatsApp.', 'We send confirmation and tracking by WhatsApp.')}</span>
      </div>`;
    if (cur === 'entrega') body = `
      <h2 class="h3">${t('¿Cómo lo quieres?', 'How do you want it?')}</h2>
      <fieldset class="opt-grid" style="border:0;padding:0;margin:0"><legend class="sr">${lbl.entrega}</legend>
        ${Object.entries(LAB.ship).map(([k, s]) => {
          const free = k === 'nacional' && physSub() >= LAB.freeShip;
          return `<label class="opt"><input type="radio" name="ship" value="${k}" ${st.ship === k ? 'checked' : ''}><span class="opt__box"><span class="opt__main"><b>${tx(s)}</b><small>${tx(s.sub)}</small></span><span class="opt__price">${s.price && !free ? fmt(s.price) : t('Gratis', 'Free')}</span></span></label>`;
        }).join('')}
      </fieldset>
      <div class="fgrid js-addr" ${st.ship === 'nacional' || st.ship === 'local' ? '' : 'hidden'}>
        <div class="field"><label for="co-addr">${t('Calle y número', 'Street address')} <span class="req">*</span></label><input class="input" id="co-addr" name="addr" autocomplete="street-address" value="${st.data.addr}" aria-describedby="e-addr"><span class="err" id="e-addr"></span></div>
        <div class="fgrid fgrid--2">
          <div class="field"><label for="co-cp">${t('Código postal', 'Postal code')} <span class="req">*</span></label><input class="input" id="co-cp" name="cp" inputmode="numeric" autocomplete="postal-code" maxlength="5" value="${st.data.cp}" aria-describedby="e-cp"><span class="err" id="e-cp"></span></div>
          <div class="field"><label for="co-city">${t('Ciudad', 'City')}</label><input class="input" id="co-city" name="city" autocomplete="address-level2" value="${st.data.city || (st.ship === 'local' ? 'San José del Cabo' : '')}"></div>
        </div>
      </div>`;
    if (cur === 'pago') {
      const tot = subtotal() + shipCost();
      body = `
      <h2 class="h3">${t('Pago', 'Payment')}</h2>
      <fieldset class="pay-tabs" style="border:0;padding:0;margin:0"><legend class="sr">${t('Método de pago', 'Payment method')}</legend>
        ${[['card', ic.card, t('Tarjeta', 'Card'), t('Débito o crédito', 'Debit or credit')], ['msi', ic.cal, 'MSI', t('3 o 6 meses', '3 or 6 months')], ['oxxo', ic.store, 'OXXO', t('Paga en tienda', 'Pay in store')], ['spei', ic.bank, 'SPEI', t('Transferencia', 'Bank transfer')]]
          .map(([k, i, a, b]) => `<label class="opt"><input type="radio" name="pay" value="${k}" ${st.pay === k ? 'checked' : ''}><span class="opt__box">${i}<span class="opt__main"><b>${a}</b><small>${b}</small></span></span></label>`).join('')}
      </fieldset>
      <div class="js-paybody"></div>
      <button class="btn btn--sun btn--block js-pay" type="button"><span>${t('Pagar', 'Pay')} ${fmt(tot)}</span></button>`;
    }
    co.innerHTML = `<button class="icon-btn dlg__x" type="button" aria-label="${t('Cerrar', 'Close')}">${ic.x}</button>
      <div class="dlg__scroll"><div class="co">
        <div class="co__main">
          <ol class="steps">${S.map((s, i) => `<li class="${i < st.step ? 'is-done' : i === st.step ? 'is-cur' : ''}" ${i === st.step ? 'aria-current="step"' : ''}>${i + 1}. ${lbl[s]}</li>`).join('')}</ol>
          <form class="co__step is-cur" novalidate>${body}
            <div class="co__nav">${st.step ? `<button class="btn btn--line btn--sm js-back" type="button"><span>${t('Atrás', 'Back')}</span></button>` : '<span></span>'}
            ${cur !== 'pago' ? `<button class="btn js-next" type="submit"><span>${t('Continuar', 'Continue')}</span></button>` : ''}</div>
          </form>
        </div>
        <aside class="co__side">${sumHTML()}</aside>
      </div></div>`;
    initPh(co);
    $('.dlg__x', co).onclick = () => co.close();
    const form = $('form', co);
    form.addEventListener('input', (e) => { if (e.target.name in st.data) st.data[e.target.name] = e.target.value; });
    form.addEventListener('change', (e) => {
      if (e.target.name === 'ship') { st.ship = e.target.value; const a = $('.js-addr', co); a.hidden = !['nacional', 'local'].includes(st.ship); $('.co__side', co).innerHTML = sumHTML(); initPh(co); }
      if (e.target.name === 'pay') { st.pay = e.target.value; payBody(); $('.co__side', co).innerHTML = sumHTML(); initPh(co); }
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); if (validate(cur)) { st.step++; renderCo(); $('.co__main h2', co)?.focus?.(); } });
    $('.js-back', co)?.addEventListener('click', () => { st.step--; renderCo(); });
    if (cur === 'pago') { payBody(); $('.js-pay', co).addEventListener('click', pay); }
    const h = $('.co__main h2', co); if (h) { h.tabIndex = -1; }
    const first = $('input', form); if (first && cur === 'datos') setTimeout(() => first.focus(), 60);
  }

  function setErr(id, msg) {
    const inp = $('#co-' + id, co), e = $('#e-' + id, co);
    if (!inp) return true;
    inp.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (e) e.textContent = msg || '';
    return !msg;
  }
  function validate(step) {
    let ok = true, firstBad;
    const chk = (id, bad, msg) => { const r = setErr(id, bad ? msg : ''); if (!r && !firstBad) firstBad = id; ok = ok && r; };
    if (step === 'datos') {
      chk('name', st.data.name.trim().length < 3, t('Escribe tu nombre completo.', 'Enter your full name.'));
      chk('email', !/^\S+@\S+\.\S+$/.test(st.data.email), t('Revisa el correo, falta algo (ej. tu@correo.com).', 'Check the email (e.g. you@email.com).'));
      chk('tel', st.data.tel.replace(/\D/g, '').length < 10, t('Necesitamos 10 dígitos para WhatsApp.', 'We need 10 digits for WhatsApp.'));
    }
    if (step === 'entrega' && ['nacional', 'local'].includes(st.ship)) {
      chk('addr', st.data.addr.trim().length < 5, t('Escribe calle y número.', 'Enter street and number.'));
      chk('cp', !/^\d{5}$/.test(st.data.cp), t('El código postal tiene 5 dígitos.', 'Postal code has 5 digits.'));
    }
    if (firstBad) $('#co-' + firstBad, co).focus();
    return ok;
  }

  function payBody() {
    const pb = $('.js-paybody', co); if (!pb) return;
    const tot = subtotal() + shipCost();
    if (st.pay === 'card' || st.pay === 'msi') {
      const c = st.card;
      if (st.pay === 'msi' && st.msi < 3) st.msi = 3;
      pb.innerHTML = `<div class="grid-2" style="gap:1.5rem;align-items:start">
        <div class="card-vis" aria-hidden="true"><div class="card-vis__chip"></div><div class="card-vis__num js-cv-num">${(c.num || '•••• •••• •••• ••••')}</div><div class="card-vis__row"><span class="js-cv-name">${c.name || t('Tu nombre', 'Your name')}</span><span class="js-cv-exp">${c.exp || 'MM/AA'}</span></div></div>
        <div class="fgrid">
          <div class="field"><label for="co-cn">${t('Número de tarjeta', 'Card number')}</label><input class="input mono" id="co-cn" inputmode="numeric" autocomplete="off" placeholder="4242 4242 4242 4242" value="${c.num}" maxlength="19"></div>
          <div class="fgrid fgrid--2"><div class="field"><label for="co-ce">${t('Vence', 'Expiry')}</label><input class="input mono" id="co-ce" inputmode="numeric" placeholder="MM/AA" autocomplete="off" value="${c.exp}" maxlength="5"></div>
          <div class="field"><label for="co-cc">CVC</label><input class="input mono" id="co-cc" inputmode="numeric" placeholder="123" autocomplete="off" maxlength="4" value="${c.cvc}"></div></div>
          <div class="field"><label for="co-ch">${t('Nombre en la tarjeta', 'Name on card')}</label><input class="input" id="co-ch" autocomplete="off" value="${c.name}"></div>
        </div></div>
        ${st.pay === 'msi' ? `<div class="chips" role="radiogroup" aria-label="${t('Meses', 'Months')}">${[3, 6].map((m) => `<label class="chip"><input type="radio" name="msi" value="${m}" ${st.msi === m ? 'checked' : ''}><span>${m} ${t('meses de', 'months of')} ${fmt(tot / m)}</span></label>`).join('')}</div>` : ''}
        <p class="hint" style="margin:0">${t('Demo: usa cualquier número de prueba, no se guarda ni se envía.', 'Demo: use any test number; nothing is stored or sent.')}</p>`;
      if (st.pay === 'msi') $$('input[name=msi]', pb).forEach((r) => r.addEventListener('change', () => { st.msi = +r.value; $('.co__side', co).innerHTML = sumHTML(); initPh(co); }));
      const cn = $('#co-cn', pb), ce = $('#co-ce', pb), cc = $('#co-cc', pb), ch = $('#co-ch', pb);
      cn.addEventListener('input', () => { cn.value = cn.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim(); c.num = cn.value; $('.js-cv-num', pb).textContent = c.num || '•••• •••• •••• ••••'; });
      ce.addEventListener('input', () => { let v = ce.value.replace(/\D/g, '').slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + '/' + v.slice(2); ce.value = v; c.exp = v; $('.js-cv-exp', pb).textContent = v || 'MM/AA'; });
      cc.addEventListener('input', () => { cc.value = cc.value.replace(/\D/g, ''); c.cvc = cc.value; });
      ch.addEventListener('input', () => { c.name = ch.value; $('.js-cv-name', pb).textContent = ch.value || t('Tu nombre', 'Your name'); });
    } else if (st.pay === 'oxxo') {
      pb.innerHTML = `<div class="pay-note">${ic.store}<span>${t('Al confirmar generamos una referencia para pagar en cualquier OXXO en las próximas 48 h. Tu pedido se aparta mientras tanto.', 'On confirm we generate a reference to pay at any OXXO within 48 h. Your order is held meanwhile.')}</span></div>`;
    } else {
      pb.innerHTML = `<div class="pay-note">${ic.bank}<span>${t('Te damos una CLABE única. El pago se confirma solo en minutos, sin mandar comprobante.', 'You get a unique CLABE. Payment confirms itself in minutes, no receipt needed.')}</span></div>`;
    }
  }

  function pay() {
    const b = $('.js-pay', co);
    if (st.pay === 'card' || st.pay === 'msi') {
      const c = st.card, bad = [];
      if (c.num.replace(/\D/g, '').length < 15) bad.push(['cn', t('Número incompleto', 'Incomplete number')]);
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(c.exp)) bad.push(['ce', 'MM/AA']);
      if (c.cvc.length < 3) bad.push(['cc', 'CVC']);
      $$('.js-paybody .input', co).forEach((i) => i.setAttribute('aria-invalid', 'false'));
      if (bad.length) {
        bad.forEach(([id]) => $('#co-' + id, co).setAttribute('aria-invalid', 'true'));
        $('#co-' + bad[0][0], co).focus();
        showToast(`<span>${t('Revisa', 'Check')}: ${bad.map((x) => x[1]).join(' · ')}</span>`);
        return;
      }
    }
    b.disabled = true;
    b.innerHTML = `<span class="spinner" aria-hidden="true"></span> ${t('Procesando…', 'Processing…')}`;
    setTimeout(() => {
      st.order = {
        id: 'LAB-' + (Math.floor(Math.random() * 9000) + 1000),
        items: cart.map((i) => ({ ...i })),
        total: subtotal() + shipCost(), pay: st.pay, ship: onlyDigital() ? null : st.ship,
        ref: st.pay === 'oxxo' ? '9300 ' + String(Math.random()).slice(2, 6) + ' ' + String(Math.random()).slice(2, 6) + ' 21' : st.pay === 'spei' ? '6461 8011 5300 ' + String(Math.random()).slice(2, 8) : ''
      };
      cart = []; save(); renderCart();
      renderDone();
    }, 1600);
  }

  function renderDone() {
    const o = st.order;
    const pending = o.pay === 'oxxo' || o.pay === 'spei';
    const wmsg = encodeURIComponent(`Hola LAB 👋 Mi pedido ${o.id}: ${o.items.map((i) => `${i.qty}× ${tx(i.name)} ${tx(i.opts) || ''}`).join(', ')}. Total ${fmt(o.total)}.`);
    co.innerHTML = `<button class="icon-btn dlg__x" type="button" aria-label="${t('Cerrar', 'Close')}">${ic.x}</button>
      <div class="dlg__scroll"><div class="co__main" style="max-width:620px;margin:0 auto">
      <div class="done">
        <div class="done__seal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17.5 19.5 7"/></svg></div>
        <span class="eyebrow">${o.id}</span>
        <h2 class="h2" tabindex="-1">${pending ? t('Pedido apartado.', 'Order reserved.') : t('¡Gracias! Ya lo estamos tostando.', 'Thanks! We\'re roasting it now.')}</h2>
        <p class="lead" style="margin:0 auto">${pending ? t('Paga con esta referencia y tu pedido se confirma solo.', 'Pay with this reference and your order confirms itself.') :
          o.ship === 'nacional' ? t('Sale mañana por paquetería. Te mandamos la guía por WhatsApp.', 'Ships tomorrow. We\'ll WhatsApp you the tracking number.') :
          o.ship ? t('Te avisamos por WhatsApp cuando esté listo (≈ 2 h).', 'We\'ll WhatsApp you when it\'s ready (≈ 2 h).') : t('Tus boletos llegaron a tu correo. Nos vemos pronto.', 'Your tickets are in your inbox. See you soon.')}</p>
        ${o.ref ? `<div class="ref-box">${o.pay === 'oxxo' ? t('Referencia OXXO', 'OXXO reference') : 'CLABE'}<strong>${o.ref}</strong><small class="muted">${t('Monto', 'Amount')}: ${fmt(o.total)}</small></div>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:.7rem;justify-content:center;margin-top:.5rem">
          <a class="btn btn--sun" href="https://wa.me/${LAB.wa}?text=${wmsg}" target="_blank" rel="noopener"><span>${t('Enviar por WhatsApp', 'Send via WhatsApp')}</span></a>
          <button class="btn btn--line js-close-co" type="button"><span>${t('Seguir explorando', 'Keep exploring')}</span></button>
        </div>
        <p class="hint">${t('Demo · ningún cargo fue realizado.', 'Demo · no charge was made.')}</p>
      </div></div></div>`;
    $('.dlg__x', co).onclick = () => co.close();
    $('.js-close-co', co).onclick = () => co.close();
    $('h2', co).focus();
  }

  /* ---------------- Newsletter ---------------- */
  $('.js-news').addEventListener('submit', (e) => {
    e.preventDefault();
    const i = $('#news-mail');
    if (!/^\S+@\S+\.\S+$/.test(i.value)) { i.setAttribute('aria-invalid', 'true'); i.focus(); showToast(`<span>${t('Revisa tu correo', 'Check your email')}</span>`); return; }
    i.setAttribute('aria-invalid', 'false'); i.value = '';
    showToast(`<span>${t('Listo. Nos vemos en tu bandeja ☀', 'Done. See you in your inbox ☀')}</span>`);
  });

  /* ---------------- API pública ---------------- */
  window.lab = { onReady: (f) => onReady(f), t, tx, fmt, lang: () => lang, initPh, initReveal, addToCart, openCart, openCo, showToast, RM, FINE, ic, $, $$ };

  applyLang();
  initPh(); initReveal(); renderCart();
})();
