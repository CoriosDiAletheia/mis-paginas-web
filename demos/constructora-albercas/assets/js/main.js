/* INSTALAC — interacción y movimiento (sin dependencias) */
(() => {
  'use strict';

  const html = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const easeInOut = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };

  /* =====================================================
     i18n — el español vive en el HTML; aquí solo inglés
     ===================================================== */
  const EN = {
    'skip': 'Skip to content',
    'concept': 'Design concept · Proposal for Instalac · Not the official site',
    'cta.quote': 'Request a quote',
    'next.1t': 'We receive your request', 'next.1': 'We review the project type and what you tell us.',
    'next.2t': 'We schedule a visit', 'next.2': 'We see your space and listen to your vision.',
    'next.3t': 'We send your proposal', 'next.3': 'Design, materials and timeline, tailored to your budget.',
    'form.send': 'Send request',
    'footer.services': 'Services', 'footer.about': 'About this site',
    'footer.concept': 'Design concept created as a proposal for Instalac. Not the official site.',
    'footer.photos': 'Illustrative photos from Unsplash.',
    'intro.tag': 'Design · Construction · Maintenance',
    'nav.services': 'Services', 'nav.process': 'Process', 'nav.projects': 'Projects',
    'nav.standard': 'Standard', 'nav.contact': 'Contact', 'nav.quote': 'Get a quote', 'nav.menu': 'Open menu',
    'hero.eyebrow': 'Cabo San Lucas · Baja California Sur',
    'hero.title': '<span class="line"><span>Your pool is</span></span> <span class="line"><span>an <em>extension</em></span></span> <span class="line"><span>of your home.</span></span>',
    'hero.lead': 'We design, build, remodel and maintain residential and commercial pools — with first-class materials and deadlines we keep.',
    'cta.whatsapp': 'Quote via WhatsApp',
    'hero.projects': 'See projects',
    'hero.alt': 'Infinity pool with pale stone edge overlooking a turquoise bay',
    'hero.tag1': 'Infinity pool', 'hero.tag2': 'Stone edge · ocean view',
    'studio.eyebrow': 'The studio', 'studio.title': 'About Instalac',
    'studio.alt': 'Sunlight dancing on the turquoise water of a pool',
    'studio.manifesto': 'At INSTALAC we design, build and care for pools that feel like one more room of the house: with materials that last, deadlines that are met and a team that stays with you from the first idea to the first swim.',
    'studio.f1t': 'Residential & commercial', 'studio.f1': 'For your home, your villa or your business.',
    'studio.f2t': 'Los Cabos, B.C.S.', 'studio.f2': 'Based in Cabo San Lucas.',
    'studio.f3t': 'Preventive & corrective', 'studio.f3': 'Worry-free maintenance.',
    'imm.l': 'Still', 'imm.r': 'water',
    'imm.eyebrow': 'The Instalac experience',
    'imm.title': 'A well-made pool is felt <em>before you touch the water.</em>',
    'imm.alt': 'Aerial view of a person sitting at the edge of a clear pool, beside a pale stone terrace',
    'services.title': 'Three disciplines, <em>one standard.</em>',
    'services.lead': 'Specialized pool construction, maintenance and remodeling services for your home or business. We are dedicated to making your projects real.',
    'svc0.title': 'Construction', 'svc0.q': 'Ready to build the pool of your dreams?',
    'svc0.desc': 'Our expert team delivers design and build projects with the highest quality and attention to every detail.',
    'svc0.p1t': 'Custom design', 'svc0.p1': 'Unique projects shaped to your vision and your space.',
    'svc0.p2t': 'High-quality construction', 'svc0.p2': 'First-class materials to enjoy it for many years.',
    'svc0.p3t': 'On-time delivery', 'svc0.p3': 'We deliver on schedule, without compromising quality.',
    'svc0.cta': 'Quote construction', 'svc0.alt': 'Blue mosaic pool under construction',
    'svc1.title': 'Maintenance', 'svc1.q': 'Want your pool always at its best?',
    'svc1.desc': 'Preventive and corrective service to ensure durability and optimal performance, so you can enjoy your pool worry-free.',
    'svc1.p1t': 'Preventive maintenance', 'svc1.p1': 'Regular inspections that prevent future problems.',
    'svc1.p2t': 'Cleaning & repairs', 'svc1.p2': 'We handle everything, from cleaning to repairs.',
    'svc1.p3t': 'Long-term savings', 'svc1.p3': 'Extends its lifespan and avoids costly repairs.',
    'svc1.cta': 'Quote maintenance', 'svc1.alt': 'Robotic cleaner working on the floor of a crystal-clear pool',
    'svc2.title': 'Remodeling', 'svc2.q': 'Does your pool need a renovation to shine again?',
    'svc2.desc': 'A creative, skilled team turns your old pool into a modern, elegant and welcoming space.',
    'svc2.p1t': 'Total transformation', 'svc2.p1': 'We improve its look and function, tailored to you.',
    'svc2.p2t': 'Durable materials', 'svc2.p2': 'Current technology and superior quality that lasts.',
    'svc2.p3t': 'Added value', 'svc2.p3': 'Beautifies your home and raises your property value.',
    'svc2.cta': 'Quote remodeling', 'svc2.alt': 'Remodeled pool with stone deck and turquoise water',
    'band': 'Construction <i></i> Maintenance <i></i> Remodeling <i></i> Custom design <i></i>',
    'process.title': 'From the first sketch <em>to the first swim.</em>',
    'process.lead': 'One team guides you through every stage. You always know what comes next, when it happens and who does it.',
    'p1.t': 'Consultation', 'p1.d': 'We visit your space, listen to your vision and advise you to optimize design and budget.',
    'p2.t': 'Design', 'p2.d': 'We design a pool tailored to your lot, your style and the way you live.',
    'p3.t': 'Construction', 'p3.d': 'Build with first-class materials, constant supervision and clear delivery dates.',
    'p4.t': 'Handover', 'p4.d': 'We start up equipment, check every detail and show you how to care for it.',
    'p5.t': 'Ongoing care', 'p5.d': 'Preventive and corrective maintenance so it always looks like day one.',
    'projects.eyebrow': 'Projects & inspiration',
    'projects.title': 'Water, stone <em>and light.</em>',
    'projects.lead': 'Styles we can bring to your home: infinity pools facing the sea, lap pools between gardens, reflecting pools and illuminated nights.',
    'hs.hint': 'Keep scrolling to explore',
    'g1.t': 'Contemporary villa', 'g1.s': 'Perimeter edge', 'g1.alt': 'White contemporary villa with a perimeter-edge pool',
    'g2.t': 'Desert & water', 'g2.s': 'Native landscaping', 'g2.alt': 'Cactus beside a pool with a modern house behind',
    'g3.t': 'Reflecting pool', 'g3.s': 'Ocean view', 'g3.alt': 'Infinity pool reflecting the sunset over the sea',
    'g4.t': 'After dark', 'g4.s': 'LED lighting', 'g4.alt': 'Illuminated pool in front of a house at night',
    'g5.t': 'Lap pool', 'g5.s': 'Tropical garden', 'g5.alt': 'Lap pool surrounded by a tropical garden',
    'g6.t': 'Golden hour', 'g6.s': 'Integrated terrace', 'g6.alt': 'Terrace with pool at sunset under a pink sky',
    'g7.t': 'Hillside by the sea', 'g7.s': 'Stepped terraces', 'g7.alt': 'White hillside villa with pool and ocean view',
    'standard.eyebrow': 'The Instalac standard',
    'standard.title': 'Built to last, <em>designed to be enjoyed.</em>',
    'standard.alt': 'Detail of pool mosaic next to a stone edge',
    'standard.cap': 'Mosaic, stone and water — details that endure.',
    's1.t': 'Durable materials', 's1.d': 'Resistant, state-of-the-art materials: your pool looks better and performs longer.',
    's2.t': 'Punctuality', 's2.d': 'We commit to on-time delivery, without compromising quality.',
    's3.t': 'Value for your property', 's3.d': 'A well-designed, well-kept pool beautifies your home and increases its market value.',
    's4.t': 'Expert guidance', 's4.d': 'We guide you throughout the process to make decisions that optimize your design and budget.',
    'custom.eyebrow': 'Not finding what you need?',
    'custom.title': 'Have a unique idea? <em>We make it real.</em>',
    'custom.lead': 'Themed pools or exclusive designs: we work with you to bring your vision to life, no matter how complex the project.',
    'custom.form': 'Request a proposal',
    'contact.title': "Let's talk about <em>your pool.</em>",
    'contact.lead': "Tell us what you have in mind and we'll reply with a tailored proposal.",
    'form.title': 'Quote request', 'form.note': 'Fields marked * are required.',
    'form.service': 'What do you need? *', 'form.custom': 'Custom project',
    'form.name': 'Name *', 'form.phone': 'Phone *', 'form.email': 'Email',
    'form.place': 'Project location', 'form.placeHint': 'Cabo San Lucas, San José…',
    'form.msg': 'Tell us about your project', 'form.msgHint': 'Approximate size, style, dates…',
    'footer.claim': 'Because your pool is <em>an extension of your home.</em>',
    'footer.cta': 'Start my project', 'footer.nav': 'Navigation',
    'footer.rights': 'All rights reserved.', 'footer.top': 'Back to top',
    'lb.close': 'Close', 'lb.prev': 'Previous', 'lb.next': 'Next'
  };

  const MSG = {
    es: {
      reqService: 'Elige el tipo de servicio.',
      reqName: 'Escribe tu nombre.',
      reqPhone: 'Escribe un teléfono de al menos 10 dígitos.',
      badEmail: 'Revisa el correo: debe verse como nombre@dominio.com.',
      okDemo: 'Listo, {name}. Esta es una demostración: en el sitio final tu solicitud de {service} llegaría directo al equipo de Instalac. No se envió nada.',
      services: { construccion: 'construcción', mantenimiento: 'mantenimiento', remodelacion: 'remodelación', medida: 'proyecto a medida' },
      menuOpen: 'Abrir menú', menuClose: 'Cerrar menú',
      langLabel: 'View site in English', title: document.title, galleryOf: 'Ver imagen: ',
      cursor: { view: 'Ver', water: 'Toca el agua' }
    },
    en: {
      reqService: 'Choose a service type.',
      reqName: 'Enter your name.',
      reqPhone: 'Enter a phone number with at least 10 digits.',
      badEmail: 'Check the email: it should look like name@domain.com.',
      okDemo: 'Done, {name}. This is a demo: on the final site your {service} request would go straight to the Instalac team. Nothing was sent.',
      services: { construccion: 'construction', mantenimiento: 'maintenance', remodelacion: 'remodeling', medida: 'custom project' },
      menuOpen: 'Open menu', menuClose: 'Close menu',
      langLabel: 'Ver sitio en español', title: 'Instalac Concept', galleryOf: 'View image: ',
      cursor: { view: 'View', water: 'Touch the water' }
    }
  };

  let lang = 'es';
  const t = (k) => MSG[lang][k];

  // Guarda el español original (antes de partir títulos en palabras)
  const nodes = {
    text: $$('[data-i18n]').map(el => ({ el, key: el.dataset.i18n, es: el.textContent })),
    html: $$('[data-i18n-html]').map(el => ({ el, key: el.dataset.i18nHtml, es: el.innerHTML })),
    attr: $$('[data-i18n-attr]').map(el => {
      const [attr, key] = el.dataset.i18nAttr.split(':');
      return { el, attr, key, es: el.getAttribute(attr) || '' };
    })
  };
  const bandSpans = $$('.band__track span');
  const bandEs = bandSpans[0] ? bandSpans[0].innerHTML : '';

  function applyLang(next) {
    lang = next;
    const en = lang === 'en';
    nodes.text.forEach(n => { n.el.textContent = en && EN[n.key] ? EN[n.key] : n.es; });
    nodes.html.forEach(n => { n.el.innerHTML = en && EN[n.key] ? EN[n.key] : n.es; });
    nodes.attr.forEach(n => { n.el.setAttribute(n.attr, en && EN[n.key] ? EN[n.key] : n.es); });
    bandSpans.forEach(s => { s.innerHTML = en ? EN.band : bandEs; });
    html.lang = lang;
    document.title = t('title');
    const btn = $('[data-lang-toggle]');
    btn.textContent = en ? 'ES' : 'EN';
    btn.setAttribute('aria-label', t('langLabel'));
    labelShots();
    splitWords();
    splitHeadings();
    store.set('instalac-lang', lang);
  }
  $('[data-lang-toggle]').addEventListener('click', () => applyLang(lang === 'es' ? 'en' : 'es'));

  /* =====================================================
     Texto: manifesto palabra por palabra + títulos con máscara
     ===================================================== */
  const manifesto = $('[data-words]');
  function splitWords() {
    if (!manifesto) return;
    const words = manifesto.textContent.trim().split(/\s+/);
    manifesto.innerHTML = words.map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' ');
    manifesto.style.setProperty('--n', words.length);
    manifesto.setAttribute('data-split', '');
  }

  // Envuelve cada palabra (respetando <em>) en una máscara que sube
  function splitHeadings() {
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
          } else if (n.nodeType === 1 && !n.classList.contains('wm')) {
            walk(n);
          }
        });
      };
      walk(el);
    });
  }

  /* =====================================================
     Intro (la cortina de agua)
     ===================================================== */
  const heroImg = $('.hero__img');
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
      if (ended || !html.classList.contains('is-intro')) return;
      ended = true;
      html.classList.add('intro-out', 'had-intro');
      try { sessionStorage.setItem('instalac-intro', '1'); } catch (e) { /* nada */ }
      setTimeout(() => html.classList.remove('is-intro', 'intro-out'), 1300);
    };
    Promise.race([Promise.all([heroReady, fontsReady]), wait(3600)])
      .then(() => setTimeout(endIntro, Math.max(0, 1800 - (performance.now() - t0))));
    $('[data-intro]').addEventListener('click', endIntro);
  }

  /* =====================================================
     Scroll con inercia (solo mouse/trackpad, sin "reducir movimiento")
     ===================================================== */
  const smooth = (() => {
    if (!finePointer.matches || reduceMotion.matches) return null;
    html.classList.add('smooth');
    let target = window.scrollY, current = target, raf = 0, last = 0, tween = null;
    const maxY = () => html.scrollHeight - window.innerHeight;
    const locked = () => document.body.classList.contains('menu-open') || html.classList.contains('is-intro');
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
        tween = { from, to, t0: performance.now(), d: Math.min(2000, 800 + Math.abs(to - from) * 0.22) };
        current = from;
        run();
      }
    };
  })();

  // Anclas con desplazamiento suave y elegante
  document.addEventListener('click', e => {
    if (!smooth || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    const y = id === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - (id === '#main' ? 0 : 72);
    smooth.to(y);
    try { history.replaceState(null, '', id); } catch (err) { /* marco sin historial */ }
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* =====================================================
     Navegación
     ===================================================== */
  const nav = $('[data-nav]');
  const menu = $('[data-menu]');
  const burger = $('[data-menu-toggle]');
  const progressBar = $('[data-progress-bar]');
  let menuOpen = false;

  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    $('.sr-only', burger).textContent = open ? t('menuClose') : t('menuOpen');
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
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = $$('.nav__links a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => secObs.observe(s));

  /* =====================================================
     Imágenes: precarga anticipada + revelar solo cuando ya están decodificadas
     ===================================================== */
  const preObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.loading = 'eager';
      preObs.unobserve(en.target);
    });
  }, { rootMargin: '150% 100% 150% 100%' });
  $$('img[loading="lazy"]').forEach(img => preObs.observe(img));

  const imgReady = (el) => {
    const img = el.tagName === 'IMG' ? el : $('img', el);
    if (!img || (img.complete && img.naturalWidth)) return Promise.resolve();
    img.loading = 'eager';
    const decoded = img.decode ? img.decode().catch(() => {}) : new Promise(r => img.addEventListener('load', r, { once: true }));
    return Promise.race([decoded, wait(1100)]);
  };
  const reveal = (el) => {
    if (el.dataset.reveal === 'mask') imgReady(el).then(() => el.classList.add('is-in'));
    else el.classList.add('is-in');
  };

  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) { reveal(en.target); revObs.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
  let pending = $$('[data-reveal]');
  pending.forEach(el => revObs.observe(el));
  // Un salto grande (ancla, recarga a media página) puede pasar por encima
  // de un elemento sin que el observer lo vea: revelar lo que ya quedó arriba.
  function sweepReveals() {
    const vh = window.innerHeight;
    pending = pending.filter(el => {
      if (el.classList.contains('is-in')) return false;
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.width) { reveal(el); revObs.unobserve(el); return false; }
      return true;
    });
  }

  /* =====================================================
     Servicios: imagen fija que cambia
     ===================================================== */
  const svcItems = $$('[data-svc]');
  const svcImgs = $$('[data-svc-img]');
  const svcCount = $('[data-svc-count]');
  let svcActive = 0;
  function setSvc(i) {
    if (i === svcActive) return;
    svcImgs.forEach((img, k) => {
      img.classList.toggle('was-active', k === svcActive);
      img.classList.toggle('is-active', k === i);
    });
    svcItems.forEach((it, k) => it.classList.toggle('is-active', k === i));
    if (svcCount) svcCount.textContent = String(i + 1).padStart(2, '0');
    svcActive = i;
  }
  if (svcItems[0]) svcItems[0].classList.add('is-active');
  const svcObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) setSvc(Number(en.target.dataset.svc)); });
  }, { rootMargin: '-45% 0px -45% 0px' });
  svcItems.forEach(it => svcObs.observe(it));

  /* =====================================================
     Galería horizontal (escritorio)
     ===================================================== */
  const hs = $('[data-hs]');
  const track = $('[data-hs-track]');
  const shots = $$('.shot');
  const hsBar = $('[data-hs-bar]');
  const hsCount = $('[data-hs-count]');
  const hsMQ = window.matchMedia('(min-width: 1024px)');
  let hsOn = false, hsDist = 0, hsIdx = -1;

  function layoutHs() {
    const want = hsMQ.matches && !reduceMotion.matches;
    if (want !== hsOn) {
      hsOn = want;
      hs.toggleAttribute('data-hs-on', want);
      if (!want) {
        hs.style.height = '';
        track.style.transform = '';
        shots.forEach(s => $('img', s).style.removeProperty('--px'));
      }
    }
    if (!hsOn) return;
    const last = shots[shots.length - 1];
    const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    hsDist = Math.max(0, last.offsetLeft + last.offsetWidth + Math.min(pad, 96) - window.innerWidth);
    hs.style.height = (window.innerHeight + hsDist) + 'px';
  }

  /* =====================================================
     Agua viva en el hero (WebGL): ondas que siguen al cursor o al dedo
     ===================================================== */
  const heroFrame = $('[data-hero-frame]');
  (function initWater() {
    const canvas = $('[data-hero-gl]');
    if (!canvas || reduceMotion.matches) return;
    const conn = navigator.connection;
    if (conn && conn.saveData) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return;

    const vs = `attribute vec2 a; varying vec2 v;
      void main(){ v = vec2(a.x * .5 + .5, .5 - a.y * .5); gl_Position = vec4(a, 0., 1.); }`;
    const fs = `precision mediump float;
      uniform sampler2D tex; uniform vec2 res; uniform vec2 img; uniform float time;
      uniform vec2 m; uniform float ms; uniform float water;
      varying vec2 v;
      vec2 cover(vec2 uv){
        float rs = res.x / res.y, ri = img.x / img.y;
        vec2 s = rs < ri ? vec2(rs / ri, 1.) : vec2(1., ri / rs);
        return (uv - .5) * s + .5;
      }
      void main(){
        vec2 uv = v;
        float w = smoothstep(water - .05, water + .12, uv.y);
        vec2 d = vec2(
          sin(uv.y * 38. + time * 1.3) * .0018 + sin((uv.x + uv.y) * 22. - time * .9) * .0012,
          cos(uv.x * 34. - time * 1.1) * .0016
        ) * w;
        vec2 p = (uv - m) * vec2(res.x / res.y, 1.);
        float dist = length(p);
        float rip = sin(dist * 58. - time * 6.5) * exp(-dist * 6.) * .015 * ms;
        d += (p / (dist + .0001)) * rip * mix(.3, 1., w);
        vec3 c = texture2D(tex, cover(uv + d)).rgb;
        float ca = pow(max(0., sin((uv.x + d.x * 30.) * 90. + time * .8) * sin((uv.y + d.y * 30.) * 70. - time)), 6.);
        c += ca * .055 * w + rip * 4.5 * w;
        gl_FragColor = vec4(c, 1.);
      }`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const v = sh(gl.VERTEX_SHADER, vs), f = sh(gl.FRAGMENT_SHADER, fs);
    if (!v || !f) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const aLoc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(aLoc);
    gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
    const U = {};
    ['tex', 'res', 'img', 'time', 'm', 'ms', 'water'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });

    const tex = gl.createTexture();
    let ready = false, imgW = 1, imgH = 1;
    function upload() {
      if (!heroImg.complete || !heroImg.naturalWidth) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, heroImg); } catch (e) { return; }
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      imgW = heroImg.naturalWidth; imgH = heroImg.naturalHeight;
      ready = true;
    }
    heroImg.addEventListener('load', upload);
    upload();

    const coarse = window.matchMedia('(pointer: coarse)').matches;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, coarse ? 2 : 1.5);
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
    }
    new ResizeObserver(resize).observe(canvas);
    resize();

    let mx = .5, my = .7, tmx = mx, tmy = my, ms = 0;
    const point = (x, y, boost) => {
      const r = canvas.getBoundingClientRect();
      const nx = (x - r.left) / r.width, ny = (y - r.top) / r.height;
      ms = Math.min(1, ms + Math.hypot(nx - tmx, ny - tmy) * 7 + (boost || 0));
      tmx = nx; tmy = ny;
    };
    heroFrame.addEventListener('pointermove', e => point(e.clientX, e.clientY), { passive: true });
    heroFrame.addEventListener('pointerdown', e => { point(e.clientX, e.clientY, 1); mx = tmx; my = tmy; }, { passive: true });

    let raf = 0, visible = true, frameN = 0;
    const start = performance.now();
    function draw(now) {
      raf = requestAnimationFrame(draw);
      if (!ready) return;
      if (coarse && (frameN++ & 1)) return; // 30 fps en táctiles
      mx += (tmx - mx) * .12; my += (tmy - my) * .12; ms *= .972;
      gl.uniform1i(U.tex, 0);
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform2f(U.img, imgW, imgH);
      gl.uniform1f(U.time, (now - start) / 1000);
      gl.uniform2f(U.m, mx, my);
      gl.uniform1f(U.ms, ms);
      gl.uniform1f(U.water, .5);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      if (!canvas.classList.contains('is-ready')) {
        canvas.classList.add('is-ready');
        heroFrame.setAttribute('data-cursor', 'water');
      }
    }
    const play = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(draw); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? play() : stop(); }).observe(heroFrame);
    document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); stop(); canvas.classList.remove('is-ready'); heroFrame.removeAttribute('data-cursor'); });
    play();
  })();

  /* =====================================================
     Cursor contextual ("Ver", "Toca el agua")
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
      if (target === active) return;
      active = target;
      if (active) { label.textContent = t('cursor')[active.dataset.cursor] || ''; el.classList.add('is-on'); }
      else el.classList.remove('is-on');
    };
    window.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      if (!seen) { cx = x; cy = y; seen = true; }
      setActive(e.target.closest ? e.target.closest('[data-cursor]') : null);
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    html.addEventListener('mouseleave', () => setActive(null));
    window.addEventListener('pointerdown', () => el.classList.add('is-down'));
    window.addEventListener('pointerup', () => el.classList.remove('is-down'));
    return {
      // al hacer scroll bajo un mouse quieto, el elemento debajo cambia
      check() {
        if (!seen) return;
        const under = document.elementFromPoint(x, y);
        setActive(under && under.closest ? under.closest('[data-cursor]') : null);
      },
      refresh() { if (active) label.textContent = t('cursor')[active.dataset.cursor] || ''; }
    };
  })();

  /* =====================================================
     Bucle de scroll (rAF)
     ===================================================== */
  const heroPar = $('[data-hero-par]');
  const hero = $('.hero');
  const parallaxImg = $('[data-parallax]');
  const steps = $('[data-progress]');
  const stepEls = $$('.step', steps || document);
  const imm = $('[data-imm]');
  const immMedia = $('[data-imm-media]');
  let lastY = window.scrollY;
  let ticking = false;

  const progressOf = (el, start = 0.85, extra = 0.35) => {
    const r = el.getBoundingClientRect();
    const vh = window.innerHeight;
    return clamp((vh * start - r.top) / (r.height + vh * extra), 0, 1);
  };

  function frame() {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const maxY = html.scrollHeight - vh;

    // Nav
    nav.classList.toggle('is-scrolled', y > 24);
    if (!menuOpen) nav.classList.toggle('is-hidden', y > vh * 0.9 && y > lastY + 2);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    if (Math.abs(y - lastY) > vh * 0.6) sweepReveals();
    lastY = y;
    if (progressBar) progressBar.style.transform = `scaleX(${maxY > 0 ? (y / maxY).toFixed(4) : 0})`;

    if (cursor) cursor.check();
    if (reduceMotion.matches) return;

    // Parallax hero (limitado para no mostrar bordes)
    if (heroPar && y < hero.offsetHeight) {
      const shift = Math.min(y * 0.08, heroPar.offsetHeight * 0.055);
      heroPar.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) scale(1.12)`;
    }

    // Manifesto
    if (manifesto) manifesto.style.setProperty('--p', progressOf(manifesto, 0.92, 0.25).toFixed(3));

    // Inmersión: la ventana en arco se abre
    if (imm) {
      const r = imm.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
        const e = easeInOut(clamp(p / 0.7, 0, 1));
        const tx = clamp((p - 0.58) / 0.27, 0, 1);
        const mob = vw <= 700;
        const sx = (mob ? 14 : 34) * (1 - e), sy = (mob ? 24 : 20) * (1 - e);
        const ra = 600 * (1 - e), rb = 6 * (1 - e);
        imm.style.setProperty('--e', e.toFixed(4));
        imm.style.setProperty('--t', tx.toFixed(3));
        immMedia.style.clipPath = `inset(${sy.toFixed(2)}% ${sx.toFixed(2)}% ${sy.toFixed(2)}% ${sx.toFixed(2)}% round ${ra.toFixed(1)}px ${ra.toFixed(1)}px ${rb.toFixed(1)}px ${rb.toFixed(1)}px)`;
      }
    }

    // Proceso
    if (steps) {
      const p = progressOf(steps, 0.8, 0.1);
      steps.style.setProperty('--p', p.toFixed(3));
      const lit = Math.round(p * stepEls.length + 0.4);
      stepEls.forEach((s, i) => s.classList.toggle('is-lit', i < lit));
    }

    // Galería horizontal
    if (hsOn && hsDist) {
      const r = hs.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = clamp(-r.top / hsDist, 0, 1);
        track.style.transform = `translate3d(${(-p * hsDist).toFixed(1)}px, 0, 0)`;
        if (hsBar) hsBar.style.transform = `scaleX(${p.toFixed(4)})`;
        const idx = Math.round(p * (shots.length - 1));
        if (idx !== hsIdx && hsCount) { hsIdx = idx; hsCount.textContent = String(idx + 1).padStart(2, '0'); }
        shots.forEach(s => {
          const sr = s.getBoundingClientRect();
          if (sr.right < -50 || sr.left > vw + 50) return;
          const c = (sr.left + sr.width / 2) / vw - 0.5;
          $('img', s).style.setProperty('--px', (c * -7).toFixed(2) + '%');
        });
      }
    }

    // Parallax CTA
    if (parallaxImg) {
      const r = parallaxImg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = (vh - r.top) / (vh + r.height);
        parallaxImg.style.transform = `translate3d(0, ${((p - 1) * 15).toFixed(2)}%, 0)`;
      }
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  let resizeT = 0;
  window.addEventListener('resize', () => {
    onScroll();
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { layoutHs(); onScroll(); }, 150);
  }, { passive: true });
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) {
      if (heroPar) heroPar.style.transform = '';
      if (parallaxImg) parallaxImg.style.transform = '';
      if (immMedia) immMedia.style.clipPath = '';
      stepEls.forEach(s => s.classList.add('is-lit'));
    }
    layoutHs();
    onScroll();
  });
  if (reduceMotion.matches) stepEls.forEach(s => s.classList.add('is-lit'));

  /* =====================================================
     Lightbox
     ===================================================== */
  const lb = $('[data-lightbox]');
  const lbImg = $('[data-lb-img]');
  const lbCap = $('[data-lb-cap]');
  let lbIndex = 0;
  let lbOpener = null;

  function labelShots() {
    shots.forEach(s => s.setAttribute('aria-label', t('galleryOf') + $('.shot__cap b', s).textContent));
    if (cursor) cursor.refresh();
  }
  function showShot(i) {
    lbIndex = (i + shots.length) % shots.length;
    const s = shots[lbIndex];
    const img = $('img', s);
    lbImg.src = s.dataset.full;
    lbImg.alt = img.alt;
    lbCap.textContent = $('.shot__cap b', s).textContent + ' — ' + $('.shot__cap small', s).textContent;
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
  }
  if (lb && typeof lb.showModal === 'function') {
    shots.forEach((s, i) => s.addEventListener('click', () => {
      lbOpener = s; showShot(i); lb.showModal(); document.body.classList.add('menu-open');
    }));
    $('[data-lb-close]').addEventListener('click', () => lb.close());
    $('[data-lb-prev]').addEventListener('click', () => showShot(lbIndex - 1));
    $('[data-lb-next]').addEventListener('click', () => showShot(lbIndex + 1));
    lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lightbox__fig')) lb.close(); });
    lb.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') showShot(lbIndex - 1);
      if (e.key === 'ArrowRight') showShot(lbIndex + 1);
    });
    lb.addEventListener('close', () => { document.body.classList.remove('menu-open'); if (lbOpener) lbOpener.focus({ preventScroll: true }); });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) showShot(lbIndex + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* =====================================================
     Formulario de cotización
     ===================================================== */
  const form = $('[data-form]');
  const status = $('[data-status]');

  $$('[data-service]').forEach(a => a.addEventListener('click', () => {
    const r = $(`input[name="service"][value="${a.dataset.service}"]`, form);
    if (r) { r.checked = true; clearError('service'); }
  }));

  function setError(name, msg) {
    const box = $(`[data-error="${name}"]`, form);
    box.textContent = msg;
    if (name === 'service') box.closest('fieldset').classList.add('is-invalid');
    else form.elements[name].setAttribute('aria-invalid', 'true');
  }
  function clearError(name) {
    const box = $(`[data-error="${name}"]`, form);
    if (!box) return;
    box.textContent = '';
    if (name === 'service') box.closest('fieldset').classList.remove('is-invalid');
    else form.elements[name].removeAttribute('aria-invalid');
  }
  const checks = {
    service: () => form.elements.service.value ? '' : t('reqService'),
    name: () => form.elements.name.value.trim().length >= 2 ? '' : t('reqName'),
    phone: () => form.elements.phone.value.replace(/\D/g, '').length >= 10 ? '' : t('reqPhone'),
    email: () => {
      const v = form.elements.email.value.trim();
      return !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : t('badEmail');
    }
  };
  ['name', 'phone', 'email'].forEach(n => {
    form.elements[n].addEventListener('blur', () => {
      const m = checks[n]();
      if (m && form.elements[n].value) setError(n, m); else if (!m) clearError(n);
    });
    form.elements[n].addEventListener('input', () => { if (!checks[n]()) clearError(n); });
  });
  $$('input[name="service"]', form).forEach(r => r.addEventListener('change', () => clearError('service')));

  form.addEventListener('submit', e => {
    e.preventDefault();
    status.textContent = '';
    let firstBad = null;
    Object.keys(checks).forEach(n => {
      const m = checks[n]();
      if (m) {
        setError(n, m);
        if (!firstBad) firstBad = n === 'service' ? $('input[name="service"]', form) : form.elements[n];
      } else clearError(n);
    });
    if (firstBad) { firstBad.focus(); return; }

    // Demo: no se envía nada a ningún lado; solo se confirma en la página.
    const f = form.elements;
    status.textContent = t('okDemo')
      .replace('{name}', f.name.value.trim().split(/\s+/)[0])
      .replace('{service}', t('services')[f.service.value]);
  });

  /* =====================================================
     Inicio
     ===================================================== */
  const yEl = $('[data-year]');
  if (yEl) yEl.textContent = new Date().getFullYear();

  const saved = store.get('instalac-lang');
  applyLang(saved === 'en' ? 'en' : 'es');
  layoutHs();
  frame();
  if (window.scrollY > 0) sweepReveals();
  if (document.fonts) document.fonts.ready.then(() => { layoutHs(); onScroll(); });
})();
