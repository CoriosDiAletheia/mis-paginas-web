/* =========================================================
   OCASO — interacciones y animaciones
   Sin dependencias. Solo transform / opacity en el bucle de scroll.
   ========================================================= */
(function () {
  'use strict';
  window.__ocasoReady = true;

  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  var reduce = mqReduce.matches;

  function safeStore(type) {
    return {
      get: function (k) { try { return window[type].getItem(k); } catch (e) { return null; } },
      set: function (k, v) { try { window[type].setItem(k, v); } catch (e) { /* almacenamiento bloqueado */ } }
    };
  }
  var local = safeStore('localStorage');
  var session = safeStore('sessionStorage');

  /* =======================================================
     i18n — el español vive en el HTML; aquí solo el inglés
     y las cadenas generadas por JS.
     ======================================================= */
  var I18N = {
    es: {
      'meta.title': 'OCASO · Cocina del Mar de Cortés · Cabo San Lucas',
      'a11y.menuClose': 'Cerrar menú',
      'sunset.labelTomorrow': 'Mañana el sol se pone a las',
      'sunset.countdown': 'Faltan <strong>{t}</strong> para el ocaso. La hora dorada empieza a las {g}.',
      'sunset.after': 'El sol ya se ocultó hoy. Reserve con tiempo la terraza de mañana.',
      'sunset.ctaTime': 'Reservar terraza a las {h}',
      'sunset.hm': '{h} h {m} min',
      'sunset.m': '{m} min',
      'res.selectTime': 'Seleccione',
      'res.selectGuests': 'Seleccione',
      'res.guestOne': '1 persona',
      'res.guestMany': '{n} personas',
      'res.guestEvent': '9 o más — evento privado',
      'err.date': 'Elija la fecha de su visita.',
      'err.datePast': 'La fecha no puede ser anterior a hoy.',
      'err.dateClosed': 'Los lunes descansamos. Elija otro día.',
      'err.time': 'Elija un horario.',
      'err.guests': 'Indique cuántas personas les acompañan.',
      'err.name': 'Escriba su nombre completo.',
      'err.email': 'Revise el correo: debe verse como nombre@dominio.com.',
      'err.phone': 'El teléfono debe tener al menos 10 dígitos.',
      'res.successTitle': 'Gracias, {name}.',
      'res.successText': 'Recibimos su solicitud para {guests} el {date} a las {time}, mesa en {area}. Le confirmaremos en {email}.'
    },
    en: {
      'meta.title': 'OCASO · Sea of Cortez Cuisine · Cabo San Lucas',
      'a11y.skip': 'Skip to content',
      'a11y.home': 'OCASO — home',
      'a11y.nav': 'Main',
      'a11y.navMobile': 'Mobile',
      'a11y.menu': 'Open menu',
      'a11y.menuClose': 'Close menu',
      'nav.philosophy': 'Philosophy',
      'nav.menu': 'The menu',
      'nav.experience': 'Experience',
      'nav.chef': 'Chef',
      'nav.sunset': 'Sunset',
      'cta.book': 'Book',
      'cta.bookTable': 'Book a table',
      'cta.menu': 'See the menu',
      'hero.alt': 'Rock formations over the sea at sunset on the Los Cabos coast',
      'hero.eyebrow': 'Cabo San Lucas · Baja California Sur',
      'hero.l1': 'The Sea of Cortez,',
      'hero.l2': '<em>served</em> as the',
      'hero.l3': 'sun goes down.',
      'hero.sub': 'Signature seafood cuisine facing the Pacific. Catch of the day, mesquite fire and the last light of the evening.',
      'hero.hours': 'Tuesday to Sunday · 5:00 – 11:30 PM',
      'hero.discover': 'Discover',
      'intro.kicker': 'Philosophy',
      'intro.title': 'Our philosophy',
      'intro.manifesto': 'We cook whatever the sea decides to give us each morning. Fishermen from Cabo and Todos Santos, mesquite embers from the Sierra de La Laguna and wines from Baja California: a cuisine that could only exist here, at the exact point where the desert meets two seas.',
      'intro.alt1': 'Chef finishing a seafood dish with fresh herbs',
      'intro.alt2': 'Seafood served on ice inside a shell',
      'intro.caption': 'Pen shell scallop from Bahía Magdalena',
      'intro.f1t': 'At dawn',
      'intro.f1': 'The catch arrives from the Cabo San Lucas pier every morning. The menu is written afterwards.',
      'intro.f2t': 'Mesquite fire',
      'intro.f2': 'An open grill fed with wood from the sierra. Smoke, patience and nothing else.',
      'intro.f3t': 'A Baja cellar',
      'intro.f3': '140 labels from Valle de Guadalupe, San Vicente and Ojos Negros, chosen for the sea.',
      'menu.kicker': 'The menu',
      'menu.title': 'From the sea <em>to the embers</em>',
      'menu.lead': 'A short menu that changes with the tide. Prices in Mexican pesos, taxes included.',
      'menu.tabsLabel': 'Menu sections',
      'menu.t1': 'Raw',
      'menu.t2': 'Fire',
      'menu.t3': 'Desserts',
      'menu.t4': 'Bar',
      'd.each': 'each',
      'd.1n': 'Bahía Magdalena oyster',
      'd.1d': 'Cucumber granita, serrano chile, cilantro oil',
      'd.2n': 'Black aguachile of pen shell scallop',
      'd.2d': 'Chiltepín ash, Persian cucumber, cured red onion',
      'd.3n': 'Yellowfin tuna tataki',
      'd.3d': 'Pitahaya ponzu, black sesame, garden sprouts',
      'd.4n': 'Catch of the day ceviche',
      'd.4d': 'Passion fruit leche de tigre, kumquat, dill',
      'd.5n': 'Mesquite-grilled octopus',
      'd.5d': 'Chichilo mole, heirloom potato, coastal herbs',
      'd.6n': 'Zarandeado catch of the day',
      'd.6d': 'Red recado, charred salsa, heirloom corn tortilla',
      'd.7n': 'Pacific lobster',
      'd.7d': 'Morita chile butter, refried beans, grilled lime',
      'd.8n': 'Ember-roasted scallop',
      'd.8d': 'Todos Santos ranch cheese, tender corn, güero chile',
      'd.9n': 'Oaxacan chocolate 70%',
      'd.9d': 'Cortez sea salt, Valle olive oil, toasted cacao',
      'd.10n': 'Damiana sphere',
      'd.10d': 'Seasonal mango, burnt milk ice cream, gold leaf',
      'd.11n': 'Ocaso',
      'd.11d': 'Espadín mezcal, charred beet, sour orange, worm salt',
      'd.12n': 'Damiana Old Fashioned',
      'd.12d': 'Todos Santos damiana liqueur, bourbon, orange peel',
      'd.13n': 'Pitahaya sour',
      'd.13d': 'Sotol, pitahaya, Key lime, egg white foam',
      'tasting.eyebrow': 'Tasting menu',
      'tasting.title': 'Seven courses <em>by the sea</em>',
      'tasting.menu': 'Menu',
      'tasting.pairing': 'Pairing',
      'tasting.cta': 'Book the tasting',
      'exp.kicker': 'The experience',
      'exp.title': 'A table facing the <em>last ray of light</em>',
      'exp.lead': 'Forty-two seats across the terrace, the dining room and the mezcal bar. No table turns its back on the sea.',
      'exp.alt1': 'Elegant table overlooking a sunset over the ocean',
      'exp.alt2': 'Dimly lit table set for dinner',
      'exp.alt3': 'Cocktail with orange peel on the bar',
      'exp.alt4': 'Table with wine glasses and table lamps',
      'exp.c1': 'The terrace — reserved for sunset',
      'exp.c2': 'The dining room',
      'exp.c3': 'Mezcal bar and Baja spirits',
      'exp.c4': 'Chef’s table — eight guests, one night',
      'chef.alt': 'Chef cooking in a professional kitchen at night',
      'chef.kicker': 'In the kitchen',
      'chef.quote': '“I don’t cook to impress. I cook so you remember exactly where you were when the sun went down.”',
      'chef.bio': 'Born in La Paz and trained in kitchens in Lima, San Sebastián and Mexico City, Inés came back to Baja to cook what she grew up with: the bounty of the Sea of Cortez, treated with respect and fire.',
      'chef.s1': 'years in signature kitchens',
      'chef.s2': 'countries, one sea',
      'chef.s3': 'partner fishing cooperatives',
      'voices.kicker': 'Voices from the table',
      'voices.q1': '“The black aguachile still haunts me. We had never watched a sunset like that from a table.”',
      'voices.c1': 'Mexico City',
      'voices.q2': '“We came for our anniversary and returned two nights later. The service understands silence.”',
      'voices.q3': '“The best Baja wine list I’ve found outside the Valle. And the octopus, perfect.”',
      'sunset.kicker': 'Today in Cabo San Lucas',
      'sunset.title': 'Today’s sunset time',
      'sunset.label': 'The sun sets at',
      'sunset.labelTomorrow': 'Tomorrow the sun sets at',
      'sunset.fallback': 'Book the terrace for golden hour.',
      'sunset.cta': 'Book the terrace',
      'sunset.countdown': '<strong>{t}</strong> until sunset. Golden hour begins at {g}.',
      'sunset.after': 'The sun has already set today. Book tomorrow’s terrace early.',
      'sunset.ctaTime': 'Book the terrace at {h}',
      'sunset.hm': '{h} h {m} min',
      'sunset.m': '{m} min',
      'res.kicker': 'Reservations',
      'res.title': 'Your table <em>awaits</em>',
      'res.addressT': 'Address',
      'res.hoursT': 'Hours',
      'res.hours': 'Tuesday to Sunday<br>5:00 – 11:30 PM',
      'res.contactT': 'Contact',
      'res.dressT': 'Dress code',
      'res.dress': 'Smart casual. The terrace gets cooler after sunset.',
      'res.formIntro': 'We confirm every request by email in under two hours.',
      'res.date': 'Date',
      'res.time': 'Time',
      'res.guests': 'Guests',
      'res.area': 'Seating preference',
      'res.a1': 'Terrace',
      'res.a2': 'Dining room',
      'res.a3': 'Bar',
      'res.name': 'Full name',
      'res.email': 'Email',
      'res.phone': 'Phone',
      'res.optional': '(optional)',
      'res.notes': 'Occasion or allergies',
      'res.submit': 'Request reservation',
      'res.demoNote': 'Demo: this request is not sent to any server.',
      'res.again': 'Make another reservation',
      'res.selectTime': 'Select',
      'res.selectGuests': 'Select',
      'res.guestOne': '1 guest',
      'res.guestMany': '{n} guests',
      'res.guestEvent': '9 or more — private event',
      'err.date': 'Choose the date of your visit.',
      'err.datePast': 'The date can’t be earlier than today.',
      'err.dateClosed': 'We are closed on Mondays. Please choose another day.',
      'err.time': 'Choose a time.',
      'err.guests': 'Tell us how many guests will join.',
      'err.name': 'Please enter your full name.',
      'err.email': 'Check the email: it should look like name@domain.com.',
      'err.phone': 'The phone number needs at least 10 digits.',
      'res.successTitle': 'Thank you, {name}.',
      'res.successText': 'We received your request for {guests} on {date} at {time}, with {area} seating. We’ll confirm at {email}.',
      'footer.visit': 'Visit us',
      'footer.follow': 'Follow us',
      'footer.demo': 'Demo template',
      'footer.credits': 'Photography: Unsplash',
      'footer.top': 'Back to top ↑'
    }
  };

  /* Captura los textos en español del HTML como fuente de verdad */
  $$('[data-i18n]').forEach(function (el) {
    var k = el.getAttribute('data-i18n');
    if (!(k in I18N.es)) I18N.es[k] = el.textContent;
  });
  $$('[data-i18n-html]').forEach(function (el) {
    var k = el.getAttribute('data-i18n-html');
    if (!(k in I18N.es)) I18N.es[k] = el.innerHTML;
  });
  $$('[data-i18n-attr]').forEach(function (el) {
    el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
      var p = pair.split(':');
      if (!(p[1] in I18N.es)) I18N.es[p[1]] = el.getAttribute(p[0]) || '';
    });
  });

  var lang = 'es';
  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key] != null) ? I18N[lang][key] : (I18N.es[key] != null ? I18N.es[key] : '');
    if (vars) s = s.replace(/\{(\w+)\}/g, function (_, v) { return vars[v] != null ? vars[v] : ''; });
    return s;
  }
  function locale() { return lang === 'en' ? 'en-US' : 'es-MX'; }

  function applyLang(next) {
    lang = next === 'en' ? 'en' : 'es';
    root.lang = lang;
    $$('[data-i18n]').forEach(function (el) {
      if (el.id === 'sunset-countdown' || el.id === 'sunset-cta-label') return; // los gestiona el módulo de atardecer
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    $$('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $$('[data-i18n-attr]').forEach(function (el) {
      el.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':');
        el.setAttribute(p[0], t(p[1]));
      });
    });
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    document.title = t('meta.title');
    local.set('ocaso-lang', lang);

    updateMenuToggleLabel();
    splitManifesto();
    buildSelects();
    updateSunset(false);
    refreshErrors();
    moveInk();
  }

  /* =======================================================
     PRELOADER + entrada del hero
     ======================================================= */
  function runPreloader() {
    var pre = $('.preloader');
    function done() {
      root.classList.add('is-ready');
      if (pre) {
        pre.classList.add('is-done');
        setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 1300);
      }
    }
    if (!pre || reduce) {
      if (pre && pre.parentNode) pre.parentNode.removeChild(pre);
      root.classList.add('is-ready');
      return;
    }
    var seen = session.get('ocaso-seen');
    session.set('ocaso-seen', '1');
    if (seen) pre.classList.add('is-quick');
    var minTime = seen ? 250 : 1500;
    var start = performance.now();
    var fired = false;
    function finish() {
      if (fired) return;
      fired = true;
      setTimeout(done, Math.max(0, minTime - (performance.now() - start)));
    }
    var heroImg = $('.hero-media img');
    if (heroImg && !heroImg.complete) {
      heroImg.addEventListener('load', finish, { once: true });
      heroImg.addEventListener('error', finish, { once: true });
    } else {
      finish();
    }
    setTimeout(finish, 2400); // tope: nunca bloquear más de ~2.4 s
  }

  /* =======================================================
     HEADER: estado al hacer scroll, ocultar/mostrar, nav activa
     ======================================================= */
  var header = $('.site-header');
  var lastY = window.scrollY;
  var menuOpen = false;

  function updateHeader(y) {
    header.classList.toggle('is-scrolled', y > 40);
    if (menuOpen) { lastY = y; return; }
    if (y > lastY + 6 && y > window.innerHeight * 0.7 && !header.contains(document.activeElement)) {
      header.classList.add('is-hidden');
    } else if (y < lastY - 6 || y < 80) {
      header.classList.remove('is-hidden');
    }
    lastY = y;
  }

  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) {
          var on = a.getAttribute('href') === '#' + en.target.id;
          a.classList.toggle('is-active', on);
          if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var s = $(a.getAttribute('href'));
      if (s) navIO.observe(s);
    });
  }

  /* =======================================================
     MENÚ MÓVIL
     ======================================================= */
  var toggle = $('.menu-toggle');
  var mobileMenu = $('#mobile-menu');
  var mainEl = $('#main');
  var footerEl = $('.footer');

  function updateMenuToggleLabel() {
    var l = $('.sr-only', toggle);
    if (l) l.textContent = menuOpen ? t('a11y.menuClose') : t('a11y.menu');
  }
  function setMenu(open) {
    menuOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    if (open) mobileMenu.removeAttribute('inert'); else mobileMenu.setAttribute('inert', '');
    [mainEl, footerEl].forEach(function (el) { if (open) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
    root.classList.toggle('menu-open', open);
    header.classList.remove('is-hidden');
    updateMenuToggleLabel();
    if (open) {
      setTimeout(function () { var a = $('a', mobileMenu); if (a) a.focus({ preventScroll: true }); }, 350);
    }
  }
  toggle.addEventListener('click', function () { setMenu(!menuOpen); });
  $$('a', mobileMenu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); }
  });

  /* =======================================================
     REVELADO AL ENTRAR EN PANTALLA
     ======================================================= */
  $$('[data-stagger]').forEach(function (group) {
    $$('[data-reveal]', group).forEach(function (el, i) {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', (i * 0.09).toFixed(2) + 's');
    });
  });

  var revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    /* Los elementos con clip-path:inset(100%) no "intersectan" para el observador,
       así que se observa su contenedor y se revela el elemento asociado. */
    var revealMap = new Map();
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        (revealMap.get(en.target) || []).forEach(function (el) { el.classList.add('is-in'); });
        revealIO.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) {
      var target = el.closest('[data-reveal-host]') || (el.getAttribute('data-reveal') === 'mask' ? el.parentElement : el);
      if (!revealMap.has(target)) { revealMap.set(target, []); revealIO.observe(target); }
      revealMap.get(target).push(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* =======================================================
     MANIFIESTO: palabras que se encienden con el scroll
     ======================================================= */
  var manifesto = $('[data-manifesto]');
  var words = [];
  var lastLit = -1;
  function escapeHTML(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function splitManifesto() {
    if (!manifesto) return;
    var text = t('intro.manifesto');
    manifesto.innerHTML = '<span class="sr-only">' + escapeHTML(text) + '</span><span aria-hidden="true">' +
      text.split(/\s+/).map(function (w) { return '<span class="w">' + escapeHTML(w) + '</span>'; }).join(' ') +
      '</span>';
    words = $$('.w', manifesto);
    lastLit = -1;
    if (reduce) words.forEach(function (w) { w.classList.add('on'); });
    else updateManifesto();
  }
  function updateManifesto() {
    if (!manifesto || reduce || !words.length) return;
    var r = manifesto.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
    p = Math.max(0, Math.min(1, p));
    var lit = Math.round(p * words.length);
    if (lit === lastLit) return;
    for (var i = 0; i < words.length; i++) {
      var on = i < lit;
      if (words[i].classList.contains('on') !== on) words[i].classList.toggle('on', on);
    }
    lastLit = lit;
  }

  /* =======================================================
     PARALLAX + MARQUESINA (un único bucle rAF ligado al scroll)
     ======================================================= */
  var parallaxEls = $$('[data-parallax]').map(function (el) {
    return { el: el, speed: parseFloat(el.getAttribute('data-parallax')) || 0, inMask: !!el.closest('.mask'), visible: false, limit: 0 };
  });
  var marqueeWrap = $('.marquee');
  var marqueeRows = $$('[data-marquee]').map(function (el) {
    return { el: el, dir: parseFloat(el.getAttribute('data-marquee')) || 1, travel: 0 };
  });
  var marqueeVisible = false;
  var manifestoVisible = false;

  function parallaxEnabled(item) {
    if (reduce) return false;
    if (window.innerWidth < 768) return item.el.classList.contains('hero-media');
    return true;
  }

  function measure() {
    parallaxEls.forEach(function (p) {
      p.limit = p.inMask ? p.el.parentElement.offsetHeight * 0.055 : Infinity;
      if (!parallaxEnabled(p)) p.el.style.transform = '';
    });
    // Asegura que cada fila de la marquesina cubra la pantalla
    marqueeRows.forEach(function (row) {
      var guard = 0;
      var original = Array.prototype.slice.call(row.el.children);
      while (row.el.scrollWidth < window.innerWidth * 1.8 && guard < 4) {
        original.forEach(function (c) { row.el.appendChild(c.cloneNode(true)); });
        guard++;
      }
      var excess = row.el.scrollWidth - window.innerWidth;
      row.travel = Math.max(0, Math.min(excess, (window.innerHeight + (marqueeWrap ? marqueeWrap.offsetHeight : 0)) * 0.7));
    });
    moveInk();
  }

  if ('IntersectionObserver' in window) {
    var visIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target === marqueeWrap) { marqueeVisible = en.isIntersecting; return; }
        if (en.target === manifesto) { manifestoVisible = en.isIntersecting; return; }
        parallaxEls.forEach(function (p) { if (p.el === en.target) p.visible = en.isIntersecting; });
      });
    }, { rootMargin: '20% 0px 20% 0px' });
    parallaxEls.forEach(function (p) { visIO.observe(p.el); });
    if (marqueeWrap) visIO.observe(marqueeWrap);
    if (manifesto) visIO.observe(manifesto);
  }

  function updateMotion() {
    var vh = window.innerHeight;
    // Lectura (todas primero)
    var reads = [];
    parallaxEls.forEach(function (p) {
      if (!p.visible || !parallaxEnabled(p)) return;
      var r = p.el.getBoundingClientRect();
      reads.push([p, r.top + r.height / 2 - vh / 2]);
    });
    var mRect = (marqueeVisible && !reduce && marqueeWrap) ? marqueeWrap.getBoundingClientRect() : null;
    // Escritura
    reads.forEach(function (pair) {
      var p = pair[0];
      var y = -pair[1] * p.speed;
      if (p.limit !== Infinity) y = Math.max(-p.limit, Math.min(p.limit, y));
      p.el.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0)';
    });
    if (mRect) {
      var prog = (vh - mRect.top) / (vh + mRect.height);
      prog = Math.max(0, Math.min(1, prog));
      marqueeRows.forEach(function (row) {
        var x = row.dir < 0 ? -row.travel * prog : -row.travel * (1 - prog);
        row.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
      });
    }
    if (manifestoVisible) updateManifesto();
  }

  /* CTA flotante en móvil */
  var mobileCta = $('.mobile-cta');
  var reserveVisible = false;
  var footerVisible = false;
  if ('IntersectionObserver' in window) {
    var ctaIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target.id === 'reservar') reserveVisible = en.isIntersecting;
        else footerVisible = en.isIntersecting;
      });
      updateCta(window.scrollY);
    });
    ctaIO.observe($('#reservar'));
    ctaIO.observe(footerEl);
  }
  function updateCta(y) {
    if (!mobileCta) return;
    mobileCta.classList.toggle('is-visible', y > window.innerHeight * 0.9 && !reserveVisible && !footerVisible && !menuOpen);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      updateHeader(y);
      updateMotion();
      updateCta(y);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });

  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      if (window.innerWidth >= 1024 && menuOpen) setMenu(false);
      measure();
      updateMotion();
    }, 150);
  }, { passive: true });

  /* =======================================================
     CARTA: pestañas accesibles + vista previa con el cursor
     ======================================================= */
  var tabs = $$('[role="tab"]');
  var panels = tabs.map(function (tb) { return $('#' + tb.getAttribute('aria-controls')); });
  var ink = $('.tab-ink');

  panels.forEach(function (panel) {
    $$('.dish', panel).forEach(function (d, i) { d.style.setProperty('--i', i); });
  });

  function moveInk() {
    if (!ink) return;
    var sel = tabs.filter(function (tb) { return tb.getAttribute('aria-selected') === 'true'; })[0];
    if (!sel) return;
    ink.style.transform = 'translateX(' + sel.offsetLeft + 'px) scaleX(' + (sel.offsetWidth / 100) + ')';
  }

  function selectTab(index, focus) {
    tabs.forEach(function (tb, i) {
      var on = i === index;
      tb.setAttribute('aria-selected', String(on));
      tb.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    var p = panels[index];
    p.classList.remove('is-entering');
    void p.offsetWidth; // reinicia la animación
    if (!reduce) p.classList.add('is-entering');
    if (focus) tabs[index].focus();
    moveInk();
  }
  tabs.forEach(function (tb, i) {
    tb.addEventListener('click', function () { selectTab(i, false); });
    tb.addEventListener('keydown', function (e) {
      var n = tabs.length, next = null;
      if (e.key === 'ArrowRight') next = (i + 1) % n;
      else if (e.key === 'ArrowLeft') next = (i - 1 + n) % n;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = n - 1;
      if (next !== null) { e.preventDefault(); selectTab(next, true); }
    });
  });

  (function menuPreview() {
    var pv = $('.menu-preview');
    var section = $('#menu');
    if (!pv || !section) return;
    var img = $('img', pv);
    var tx = 0, ty = 0, x = 0, y = 0, raf = 0, preloaded = false, active = false;
    function enabled() { return mqFine.matches && window.innerWidth >= 1024; }
    function loop() {
      x += (tx - x) * (reduce ? 1 : 0.16);
      y += (ty - y) * (reduce ? 1 : 0.16);
      pv.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (Math.abs(tx - x) > 0.4 || Math.abs(ty - y) > 0.4) raf = requestAnimationFrame(loop);
      else raf = 0;
    }
    section.addEventListener('pointerenter', function () {
      if (preloaded || !enabled()) return;
      preloaded = true;
      $$('.dish', section).forEach(function (d) { var i = new Image(); i.src = d.getAttribute('data-preview'); });
    });
    section.addEventListener('pointermove', function (e) {
      if (!enabled() || e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      if (!active) { x = tx; y = ty; active = true; }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    section.addEventListener('pointerleave', function () { active = false; pv.classList.remove('is-on'); });
    $$('.dish', section).forEach(function (d) {
      d.addEventListener('pointerenter', function (e) {
        if (!enabled() || e.pointerType !== 'mouse') return;
        var src = d.getAttribute('data-preview');
        if (img.getAttribute('src') !== src) img.src = src;
        pv.classList.add('is-on');
      });
      d.addEventListener('pointerleave', function () { pv.classList.remove('is-on'); });
    });
    window.addEventListener('scroll', function () { if (pv.classList.contains('is-on')) pv.classList.remove('is-on'); }, { passive: true });
  })();

  /* =======================================================
     BOTONES MAGNÉTICOS (solo puntero fino)
     ======================================================= */
  if (mqFine.matches && !reduce) {
    $$('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = 'translate3d(' + (dx * 10).toFixed(1) + 'px,' + (dy * 8).toFixed(1) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }

  /* =======================================================
     ATARDECER EN VIVO (algoritmo solar tipo NOAA / SunCalc)
     Cabo San Lucas: 22.8905 N, -109.9167 O — zona America/Mazatlan
     ======================================================= */
  var LAT = 22.8905, LNG = -109.9167, TZ = 'America/Mazatlan';
  var RAD = Math.PI / 180, DAY = 864e5, J1970 = 2440588, J2000 = 2451545, OBL = RAD * 23.4397;

  function sunTimes(date) {
    var lw = RAD * -LNG, phi = RAD * LAT;
    var d = date.valueOf() / DAY - 0.5 + J1970 - J2000;
    var n = Math.round(d - 0.0009 - lw / (2 * Math.PI));
    var ds = 0.0009 + lw / (2 * Math.PI) + n;
    var M = RAD * (357.5291 + 0.98560028 * ds);
    var C = RAD * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M));
    var L = M + C + RAD * 102.9372 + Math.PI;
    var dec = Math.asin(Math.sin(OBL) * Math.sin(L));
    var jNoon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var h0 = -0.833 * RAD;
    var w = Math.acos((Math.sin(h0) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)));
    var a = 0.0009 + (w + lw) / (2 * Math.PI) + n;
    var jSet = J2000 + a + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
    var jRise = jNoon - (jSet - jNoon);
    var toDate = function (j) { return new Date((j + 0.5 - J1970) * DAY); };
    return { rise: toDate(jRise), set: toDate(jSet) };
  }

  function caboParts(date) {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
      var h = 0, m = 0;
      parts.forEach(function (p) { if (p.type === 'hour') h = +p.value; if (p.type === 'minute') m = +p.value; });
      return { h: h % 24, m: m };
    } catch (e) {
      var u = new Date(date.valueOf() - 7 * 3600e3); // Los Cabos: UTC−7 todo el año
      return { h: u.getUTCHours(), m: u.getUTCMinutes() };
    }
  }
  function fmtClock(h, m) {
    var mm = (m < 10 ? '0' : '') + m;
    if (lang === 'en') {
      var hh = h % 12 || 12;
      return hh + ':' + mm + (h < 12 ? ' AM' : ' PM');
    }
    return (h < 10 ? '0' : '') + h + ':' + mm;
  }
  function fmtTime(date) { var p = caboParts(date); return fmtClock(p.h, p.m); }

  var sunArc = $('.sun-arc');
  var arcSun = $('.arc-sun'), arcGlow = $('.arc-glow'), arcDone = $('.arc-done');
  var arcShown = 0, arcTarget = 0, arcAnimated = false, suggestedSlot = '17:00';

  function setArc(p) {
    var th = Math.PI - p * Math.PI;
    var cx = 200 + 180 * Math.cos(th), cy = 190 - 180 * Math.sin(th);
    arcSun.setAttribute('cx', cx.toFixed(1)); arcSun.setAttribute('cy', cy.toFixed(1));
    arcGlow.setAttribute('cx', cx.toFixed(1)); arcGlow.setAttribute('cy', cy.toFixed(1));
    arcDone.style.strokeDashoffset = String(1 - p);
    arcShown = p;
  }
  function animateArc(to) {
    if (reduce) { setArc(to); return; }
    var from = arcShown, t0 = performance.now(), dur = 2200;
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      setArc(from + (to - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  function updateSunset(animate) {
    var timeEl = $('#sunset-time');
    if (!timeEl) return;
    var now = new Date();
    var today = sunTimes(now);
    var after = now > today.set;
    var target = after ? sunTimes(new Date(now.valueOf() + DAY)) : today;

    timeEl.textContent = fmtTime(target.set);
    timeEl.setAttribute('datetime', target.set.toISOString());
    $('.sunset-label').textContent = after ? t('sunset.labelTomorrow') : t('sunset.label');

    var golden = new Date(target.set.valueOf() - 45 * 60e3);
    var countdown = $('#sunset-countdown');
    if (!after) {
      var diff = Math.max(0, today.set - now);
      var hh = Math.floor(diff / 3600e3), mm = Math.floor((diff % 3600e3) / 60e3);
      var span = hh > 0 ? t('sunset.hm', { h: hh, m: mm }) : t('sunset.m', { m: mm });
      countdown.innerHTML = t('sunset.countdown', { t: span, g: fmtTime(golden) });
    } else {
      countdown.textContent = t('sunset.after');
    }

    // Horario sugerido: 45 min antes del ocaso, redondeado a media hora, dentro del servicio
    var gp = caboParts(golden);
    var mins = Math.round((gp.h * 60 + gp.m) / 30) * 30;
    mins = Math.max(17 * 60, Math.min(22 * 60 + 30, mins));
    var sh = Math.floor(mins / 60), sm = mins % 60;
    suggestedSlot = (sh < 10 ? '0' : '') + sh + ':' + (sm < 10 ? '0' : '') + sm;
    $('#sunset-cta-label').textContent = t('sunset.ctaTime', { h: fmtClock(sh, sm) });

    // Arco solar
    var p, night = false;
    if (now < today.rise || after) { night = true; p = after ? 1 : 0; }
    else p = (now - today.rise) / (today.set - today.rise);
    sunArc.classList.toggle('is-night', night);
    arcTarget = Math.max(0, Math.min(1, p));
    if (animate === true) animateArc(arcTarget);
    else if (arcAnimated) setArc(arcTarget);
  }

  if (sunArc) {
    setArc(0);
    if ('IntersectionObserver' in window) {
      var arcIO = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          arcAnimated = true;
          updateSunset(true);
          arcIO.disconnect();
        }
      }, { threshold: 0.4 });
      arcIO.observe(sunArc);
    } else { arcAnimated = true; }
    setInterval(function () { updateSunset(false); }, 60e3);
  }

  $('#sunset-cta').addEventListener('click', function () {
    var timeSel = $('#f-time');
    if (timeSel) timeSel.value = suggestedSlot;
    var terr = $('input[name="area"][value="terraza"]');
    if (terr) terr.checked = true;
    setTimeout(function () { var d = $('#f-date'); if (d) d.focus({ preventScroll: true }); }, reduce ? 0 : 900);
  });

  /* =======================================================
     FORMULARIO DE RESERVACIÓN (demostración)
     ======================================================= */
  var form = $('#reserve-form');
  var success = $('#form-success');
  var fDate = $('#f-date'), fTime = $('#f-time'), fGuests = $('#f-guests');
  var fName = $('#f-name'), fEmail = $('#f-email'), fPhone = $('#f-phone');
  var touched = {};
  var errorKeys = {};

  function todayISO() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date()); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }

  function buildSelects() {
    if (!fTime) return;
    var curT = fTime.value, curG = fGuests.value;
    var html = '<option value="">' + t('res.selectTime') + '</option>';
    for (var h = 17; h <= 22; h++) {
      [0, 30].forEach(function (m) {
        var v = h + ':' + (m ? '30' : '00');
        html += '<option value="' + v + '">' + fmtClock(h, m) + '</option>';
      });
    }
    fTime.innerHTML = html;
    fTime.value = curT;
    var g = '<option value="">' + t('res.selectGuests') + '</option>';
    for (var n = 1; n <= 8; n++) g += '<option value="' + n + '">' + (n === 1 ? t('res.guestOne') : t('res.guestMany', { n: n })) + '</option>';
    g += '<option value="9+">' + t('res.guestEvent') + '</option>';
    fGuests.innerHTML = g;
    fGuests.value = curG;
    fDate.min = todayISO();
  }

  var validators = {
    date: function () {
      if (!fDate.value) return 'err.date';
      if (fDate.value < todayISO()) return 'err.datePast';
      if (new Date(fDate.value + 'T12:00:00').getDay() === 1) return 'err.dateClosed';
      return '';
    },
    time: function () { return fTime.value ? '' : 'err.time'; },
    guests: function () { return fGuests.value ? '' : 'err.guests'; },
    name: function () { return fName.value.trim().length >= 3 ? '' : 'err.name'; },
    email: function () { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fEmail.value.trim()) ? '' : 'err.email'; },
    phone: function () {
      var digits = fPhone.value.replace(/\D/g, '');
      return (!digits.length || digits.length >= 10) ? '' : 'err.phone';
    }
  };
  var fields = { date: fDate, time: fTime, guests: fGuests, name: fName, email: fEmail, phone: fPhone };

  function showError(name) {
    var key = validators[name]();
    var input = fields[name];
    var out = $('#e-' + name);
    errorKeys[name] = key;
    out.textContent = key ? t(key) : '';
    if (key) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    return key;
  }
  var lastBooking = null;
  function renderSuccess() {
    if (!lastBooking) return;
    var b = lastBooking;
    var areaKey = { terraza: 'res.a1', salon: 'res.a2', barra: 'res.a3' }[b.area];
    var guestsTxt = b.guests === '9+' ? t('res.guestEvent') : (b.guests === '1' ? t('res.guestOne') : t('res.guestMany', { n: b.guests }));
    var dateTxt = new Date(b.date + 'T12:00:00').toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' });
    var tp = b.time.split(':');
    $('#success-title').textContent = t('res.successTitle', { name: b.name });
    $('#success-text').textContent = t('res.successText', {
      guests: guestsTxt, date: dateTxt, time: fmtClock(+tp[0], +tp[1]),
      area: t(areaKey).toLowerCase(), email: b.email
    });
  }
  function refreshErrors() {
    renderSuccess();
    Object.keys(errorKeys).forEach(function (n) { if (errorKeys[n]) $('#e-' + n).textContent = t(errorKeys[n]); });
  }

  if (form) {
    Object.keys(fields).forEach(function (name) {
      var el = fields[name];
      el.addEventListener('blur', function () { touched[name] = true; if (el.value || name !== 'phone') showError(name); });
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () { if (touched[name] || errorKeys[name]) showError(name); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      Object.keys(fields).forEach(function (name) {
        touched[name] = true;
        if (showError(name) && !firstBad) firstBad = fields[name];
      });
      if (firstBad) { firstBad.focus(); return; }

      var btn = $('button[type="submit"]', form);
      btn.classList.add('is-loading');
      btn.setAttribute('aria-busy', 'true');
      btn.disabled = true;

      setTimeout(function () {
        lastBooking = {
          area: ($('input[name="area"]:checked', form) || {}).value || 'terraza',
          guests: fGuests.value,
          date: fDate.value,
          time: fTime.value,
          name: fName.value.trim().split(/\s+/)[0],
          email: fEmail.value.trim()
        };
        renderSuccess();
        form.hidden = true;
        success.hidden = false;
        success.focus();
        btn.classList.remove('is-loading');
        btn.removeAttribute('aria-busy');
        btn.disabled = false;
      }, 1400);
    });

    $('#form-reset').addEventListener('click', function () {
      form.reset();
      touched = {}; errorKeys = {};
      $$('.field-error', form).forEach(function (p) { p.textContent = ''; });
      $$('[aria-invalid]', form).forEach(function (i) { i.removeAttribute('aria-invalid'); });
      success.hidden = true;
      form.hidden = false;
      fDate.focus();
    });
  }

  /* =======================================================
     IDIOMA + ARRANQUE
     ======================================================= */
  $$('[data-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = b.getAttribute('data-lang');
      if (next !== lang) applyLang(next);
    });
  });

  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  mqReduce.addEventListener && mqReduce.addEventListener('change', function (e) { reduce = e.matches; measure(); updateMotion(); });

  var saved = local.get('ocaso-lang');
  var initial = saved || ((navigator.language || '').toLowerCase().indexOf('en') === 0 ? 'en' : 'es');
  applyLang(initial);
  measure();
  updateMotion();
  updateHeader(window.scrollY);
  runPreloader();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); updateMotion(); });
})();
