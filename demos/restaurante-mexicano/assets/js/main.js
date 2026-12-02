/* =========================================================
   BARRO · interacciones y animaciones
   Sin dependencias. Todo se degrada con prefers-reduced-motion.
   ========================================================= */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduce = reduceMQ.matches;

  /* ---------------- i18n ---------------- */
  var EN = {
    'meta.title': 'BARRO · Signature Mexican Cuisine · San José del Cabo',
    'meta.desc': 'A nine-course tasting menu built on native corn, stone-ground mole and handmade clay tableware. Art District, San José del Cabo, Baja California Sur.',
    'a11y.skip': 'Skip to content', 'a11y.home': 'BARRO — home', 'a11y.nav': 'Main', 'a11y.navMobile': 'Mobile',
    'a11y.menu': 'Open menu', 'a11y.menuClose': 'Close menu',
    'nav.philosophy': 'Philosophy', 'nav.origin': 'Origin', 'nav.menu': 'Menu', 'nav.chef': 'Chef', 'nav.agave': 'Agave', 'nav.space': 'The house',
    'cta.book': 'Book', 'cta.bookTable': 'Book a table', 'cta.seeMenu': 'See the menu',
    'hero.eyebrow': 'Signature Mexican cuisine · San José del Cabo',
    'hero.l1': 'Corn', 'hero.l2': '<em>remembers</em>', 'hero.l3': 'everything.',
    'hero.lead': 'Nine courses built on native corn, stone-ground mole and clay tableware shaped by hand in Baja California Sur.',
    'hero.alt': 'Ears of heirloom corn in red, purple and yellow',
    'hero.badge': 'Native corn · Mesquite fire · Clay ·',
    'hero.caption': 'Heirloom corn · Milpa in Santiago, B.C.S.',
    'facts.hoursT': 'Hours', 'facts.hours': 'Tuesday to Sunday · 6 – 11 pm',
    'facts.seatsT': 'Seating', 'facts.seats': '14 counter seats · 36 in the courtyard',
    'facts.menuT': 'Tasting', 'facts.menu': 'Nine courses · MXN 3,600',
    'philo.statement': 'We don’t cook recipes: we cook <em>memory</em>. Every tortilla that reaches your table began three days ago as a dry kernel in a milpa at the southern tip of the peninsula.',
    'philo.body': 'We work with twelve farming families from Santiago, Miraflores and the Sierra de la Laguna. They decide what to plant; we decide how to honor it. The menu changes when the milpa does.',
    'stats.a': 'varieties of native corn', 'stats.b': 'hours of nixtamal and rest', 'stats.c': 'ingredients in our mole negro', 'stats.d': 'farming families',
    'band.alt': 'Dried ears of colorful corn stacked together', 'band.quote': '“Without corn <em>there is no country</em>.”',
    'origin.title': 'From kernel <em>to table</em>',
    'origin.s1t': 'Nixtamal', 'origin.s1': 'We cook the corn with stone lime and let it rest overnight. That is how masa is born: alive, fragrant, impossible to imitate.',
    'origin.s2t': 'Clay', 'origin.s2': 'Our tableware is shaped by hand by potters from Los Cabos and Oaxaca. No two plates are alike — and neither are two nights.',
    'origin.s3t': 'Comal', 'origin.s3': 'Tortillas made to order on a clay comal over mesquite wood. We press them in front of you, one by one.',
    'origin.s4t': 'Table', 'origin.s4': 'The final gesture is yours. Nine courses that change with the season and with whatever the milpa decides to give us.',
    'origin.a1': 'Clay bowl with nixtamalized corn', 'origin.a2': 'Hands shaping clay on a potter’s wheel',
    'origin.a3': 'Cook making tortillas over a wood fire', 'origin.a4': 'Chef finishing a plate with fresh leaves',
    'menu.label': 'Autumn menu 2026', 'menu.title': 'Nine <em>courses</em>',
    'menu.intro': 'A single sequence, served at the counter facing the comal. Approximate length: two and a half hours.',
    'c1.t': 'Chilled cucumber soup', 'c1.d': 'Garden cucumber, heirloom avocado, squash blossom and cilantro oil.', 'c1.g': 'Garden',
    'c2.t': 'Ayocote tetela', 'c2.d': 'Blue corn masa, ayocote beans, avocado and house salsa macha.', 'c2.g': 'Blue corn',
    'c3.t': 'Beet in hibiscus aguachile', 'c3.d': 'Ash-roasted beet, hibiscus, serrano chile and wild greens.', 'c3.g': 'Ash',
    'c4.t': 'Charred corn', 'c4.d': 'Milpa corn, chile de árbol mayonnaise, Santiago cheese and epazote.', 'c4.g': 'Mesquite',
    'c5.t': 'Atole & corn bread', 'c5.d': 'Heirloom corn atole with cinnamon and corn bread fresh from the wood oven.', 'c5.g': 'Comal',
    'c6.t': '32-ingredient mole negro', 'c6.d': 'Ranch duck, stone-ground mole negro, toasted sesame and a fresh tortilla.', 'c6.g': 'Metate',
    'c7.t': 'The milpa table', 'c7.d': 'To share: pot beans, molcajete salsas, ranch cheeses and tortillas.', 'c7.g': 'To share',
    'c8.t': 'Cheese & mesquite ice', 'c8.d': 'Fresh goat cheese, mesquite honey, spearmint and Baja sea salt.', 'c8.g': 'Pre-dessert',
    'c9.t': 'Stone-ground chocolate', 'c9.d': 'Tabasco cacao ground on stone, popcorn, flor de sal and Papantla vanilla.', 'c9.g': 'Cacao',
    'price.menu': 'Tasting menu', 'price.wine': 'Mexican wine pairing', 'price.agave': 'Agave pairing',
    'price.note': 'We adapt the menu for vegetarian diets with 48 hours’ notice. Prices per person, taxes included.',
    'chef.alt': 'Portrait of the chef in the kitchen under copper lamps',
    'chef.quote': '“Mexican cuisine doesn’t need to be reinvented. It needs us to listen.”',
    'chef.bio': 'Born in Todos Santos and trained between Oaxaca, Mexico City and Copenhagen, Mateo returned to the peninsula to cook with what grows within a hundred kilometers of his table. At BARRO he leads a small kitchen of twelve, where everything is made by hand — from the masa to the plates.',
    'chef.f1t': 'Since', 'chef.f2t': 'From', 'chef.f3t': 'Recognition', 'chef.f3': 'Best regional cuisine 2025*',
    'agave.title': 'The agave <em>bar</em>',
    'agave.lead': 'Over sixty labels of mezcal, raicilla, bacanora and sotol from small producers, served in clay copitas, alongside a cellar of Valle de Guadalupe wine.',
    'agave.m': 'Mezcal', 'agave.r': 'Raicilla', 'agave.s': 'Sotol', 'agave.w': 'Wine',
    'agave.alt': 'Glass of mezcal served on leaves', 'agave.cap': 'Wild tobalá · Santa Catarina Minas',
    'space.title': 'An 1890 house, <em>brought back to life</em>',
    'space.intro': 'Adobe walls, a courtyard of clay pots and a mesquite counter facing the comal. Two blocks from the San José plaza.',
    'space.a1': 'Interior with an arched window, dried flowers and a lamp', 'space.a2': 'Clay pots on a stone wall', 'space.a3': 'Bright dining room with woven palm lamps',
    'space.c1': 'The window room', 'space.c2': 'Courtyard of the pots', 'space.c3': 'Palm dining room · private events',
    'reserve.title': 'We’ll save you <em>a seat</em> at the table.',
    'reserve.lead': 'Reservations open thirty days in advance. For groups larger than six or private dinners, write to us directly.',
    'reserve.wa': 'Book via WhatsApp', 'reserve.call': 'Call the restaurant',
    'reserve.addrT': 'Address', 'reserve.hours': 'Tuesday to Sunday, 6 – 11 pm<br>Closed Mondays',
    'reserve.contactT': 'Contact', 'reserve.noteT': 'Good to know', 'reserve.note': 'Smart casual attire. Guests aged 12 and over.',
    'footer.tag': 'Signature Mexican cuisine<br>in the heart of San José del Cabo.', 'footer.top': 'Back to top',
    'footer.demo': 'Demo template · Fictional name, details and awards · Photography: Unsplash'
  };

  var ES = {};
  var textEls = document.querySelectorAll('[data-i18n]');
  var htmlEls = document.querySelectorAll('[data-i18n-html]');
  var attrEls = document.querySelectorAll('[data-i18n-attr]');
  var metaDesc = document.querySelector('meta[name="description"]');

  // Guardamos el español original tal como viene en el HTML
  ES['meta.title'] = document.title;
  ES['meta.desc'] = metaDesc ? metaDesc.content : '';
  ES['a11y.menu'] = 'Abrir menú';
  ES['a11y.menuClose'] = 'Cerrar menú';
  textEls.forEach(function (el) { var k = el.dataset.i18n; if (!(k in ES)) ES[k] = el.textContent; });
  htmlEls.forEach(function (el) { var k = el.dataset.i18nHtml; if (!(k in ES)) ES[k] = el.innerHTML; });
  attrEls.forEach(function (el) {
    el.dataset.i18nAttr.split(',').forEach(function (pair) {
      var p = pair.split(':'); var k = p[1].trim();
      if (!(k in ES)) ES[k] = el.getAttribute(p[0].trim());
    });
  });

  var lang = 'es';
  function t(k) { var d = lang === 'en' ? EN : ES; return d[k] != null ? d[k] : ES[k]; }

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'es';
    root.lang = lang;
    document.title = t('meta.title');
    if (metaDesc) metaDesc.content = t('meta.desc');
    textEls.forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    htmlEls.forEach(function (el) { el.innerHTML = t(el.dataset.i18nHtml); });
    attrEls.forEach(function (el) {
      el.dataset.i18nAttr.split(',').forEach(function (pair) {
        var p = pair.split(':'); el.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    document.querySelectorAll('[data-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
    syncMenuLabel();
    try { localStorage.setItem('barro-lang', lang); } catch (e) {}
  }

  document.querySelectorAll('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () { if (b.dataset.lang !== lang) applyLang(b.dataset.lang); });
  });

  /* ---------------- Menú móvil ---------------- */
  var toggle = document.querySelector('.menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var menuOpen = false;

  function syncMenuLabel() {
    if (!toggle) return;
    var label = toggle.querySelector('.sr-only');
    if (label) label.textContent = t(menuOpen ? 'a11y.menuClose' : 'a11y.menu');
  }
  function setMenu(open) {
    menuOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    if (open) mobileMenu.removeAttribute('inert'); else mobileMenu.setAttribute('inert', '');
    root.style.overflow = open ? 'hidden' : '';
    header.classList.remove('is-hidden');
    syncMenuLabel();
    if (open) { var first = mobileMenu.querySelector('a'); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 350); }
  }
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen); });
    mobileMenu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 1081px)').addEventListener('change', function (e) { if (e.matches && menuOpen) setMenu(false); });
  }

  /* ---------------- Scroll: header, progreso, parallax ---------------- */
  var header = document.querySelector('.site-header');
  var bar = document.querySelector('.progress span');
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  var lastY = window.scrollY;
  var ticking = false;
  var vh = window.innerHeight;

  function onFrame() {
    ticking = false;
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - vh;

    header.classList.toggle('is-scrolled', y > 24);
    if (!menuOpen) {
      if (y > lastY + 4 && y > 480) header.classList.add('is-hidden');
      else if (y < lastY - 4 || y < 480) header.classList.remove('is-hidden');
    }
    lastY = y;

    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';

    if (!reduce) {
      for (var i = 0; i < parallaxEls.length; i++) {
        var el = parallaxEls[i];
        var r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) continue;
        var factor = parseFloat(el.dataset.parallax) || 0.1;
        var offset = (r.top + r.height / 2 - vh / 2) * -factor;
        el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      }
    }
  }
  function requestFrame() { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } }
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', function () { vh = window.innerHeight; requestFrame(); }, { passive: true });

  /* ---------------- Revelado al hacer scroll ---------------- */
  var counted = new WeakSet();
  function countUp(el) {
    if (counted.has(el)) return; counted.add(el);
    var end = parseInt(el.dataset.count, 10);
    if (reduce || !end) { el.textContent = end; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(2, -10 * p);
      el.textContent = Math.round(end * (p === 1 ? 1 : eased));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0';
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        var num = en.target.querySelector('[data-count]');
        if (num) countUp(num);
        revealIO.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    document.querySelectorAll('[data-reveal]').forEach(function (el) { revealIO.observe(el); });

    /* Pasos del origen: imagen fija que cambia */
    var steps = document.querySelectorAll('.step');
    var stageImgs = document.querySelectorAll('.origin-arch img');
    var counter = document.querySelector('.oc-current');
    var stepIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var idx = +en.target.dataset.step;
        steps.forEach(function (s) { s.classList.toggle('is-active', s === en.target); });
        stageImgs.forEach(function (img, i) { img.classList.toggle('is-active', i === idx); });
        if (counter) counter.textContent = '0' + (idx + 1);
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { stepIO.observe(s); });
    if (steps[0]) steps[0].classList.add('is-active');

    /* Navegación: sección activa */
    var navLinks = document.querySelectorAll('.nav a');
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { navIO.observe(s); });
  } else {
    document.querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------------- Vista previa del platillo que sigue al cursor ---------------- */
  var preview = document.querySelector('.cursor-preview');
  var courses = document.querySelector('.courses');
  if (preview && courses && finePointer.matches && !reduce) {
    var pImg = preview.querySelector('img');
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null, visible = false;
    var preloaded = false;

    function loop() {
      cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
      preview.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (visible || Math.abs(tx - cx) > 0.5) raf = requestAnimationFrame(loop); else raf = null;
    }
    courses.addEventListener('pointerenter', function (e) {
      if (!preloaded) { preloaded = true; courses.querySelectorAll('[data-img]').forEach(function (c) { new Image().src = c.dataset.img; }); }
      cx = tx = e.clientX + 40; cy = ty = e.clientY;
    });
    courses.addEventListener('pointermove', function (e) {
      tx = e.clientX + 40; ty = e.clientY;
      var c = e.target.closest('.course');
      if (c && pImg.getAttribute('src') !== c.dataset.img) pImg.src = c.dataset.img;
      if (c && !visible) { visible = true; preview.classList.add('is-visible'); }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    courses.addEventListener('pointerleave', function () {
      visible = false; preview.classList.remove('is-visible');
    });
    // Al hacer scroll con la vista previa abierta, se oculta para no quedar desfasada
    window.addEventListener('scroll', function () {
      if (visible) { visible = false; preview.classList.remove('is-visible'); }
    }, { passive: true });
  }

  /* ---------------- Arranque ---------------- */
  var saved = null;
  try { saved = localStorage.getItem('barro-lang'); } catch (e) {}
  if (saved === 'en') applyLang('en');

  function start() {
    if (root.classList.contains('is-loaded')) return;
    root.classList.add('is-loaded');
    requestFrame();
  }
  // Espera la imagen del hero y las fuentes, pero nunca más de 1.2 s
  var heroImg = document.querySelector('.hero-arch img');
  var waits = [];
  if (heroImg && heroImg.decode) waits.push(heroImg.decode().catch(function () {}));
  if (document.fonts && document.fonts.ready) waits.push(document.fonts.ready);
  Promise.race([Promise.all(waits), new Promise(function (r) { setTimeout(r, 1200); })]).then(function () {
    requestAnimationFrame(start);
  });

  reduceMQ.addEventListener && reduceMQ.addEventListener('change', function (e) { reduce = e.matches; });
  window.__barroReady = true;
})();
