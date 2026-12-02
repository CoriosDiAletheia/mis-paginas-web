/* =========================================================
   Dra. Mariana Ochoa · Cardiología en Colima
   JavaScript sin dependencias. Todas las animaciones usan
   transform/opacity, se pausan fuera de pantalla y respetan
   "reducir movimiento" y el modo de ahorro de datos.
   ========================================================= */
(() => {
  'use strict';

  /* ---------- Configuración: edite aquí ---------- */
  const CONFIG = {
    whatsapp: '523120000000',   // 52 + 10 dígitos, sin espacios
    formEndpoint: '',           // p. ej. 'https://formspree.io/f/xxxxxx'. Vacío = enviar por WhatsApp
    slotTime: '10:30 h',        // hora mostrada en "Próxima disponibilidad"
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)');
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const reduceMotion = () => mqReduce.matches || saveData;
  const richMotion = () => !reduceMotion() && mqFine.matches && window.innerWidth >= 900;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const hasIO = 'IntersectionObserver' in window;

  /* ---------- Trazos de ECG ---------- */
  function ecgPath(width, height, beat) {
    const mid = height * 0.58;
    const a = height * 0.5;
    const s = beat / 200;
    let d = `M0 ${mid}`;
    for (let x = 0; x < width; x += beat) {
      const X = (n) => (x + n * s).toFixed(1);
      d += ` L${X(30)} ${mid}`
        + ` Q${X(38)} ${(mid - 0.14 * a).toFixed(1)} ${X(46)} ${mid}`
        + ` L${X(56)} ${mid}`
        + ` L${X(60)} ${(mid + 0.12 * a).toFixed(1)}`
        + ` L${X(66)} ${(mid - 1.0 * a).toFixed(1)}`
        + ` L${X(72)} ${(mid + 0.32 * a).toFixed(1)}`
        + ` L${X(78)} ${mid}`
        + ` L${X(98)} ${mid}`
        + ` Q${X(112)} ${(mid - 0.3 * a).toFixed(1)} ${X(126)} ${mid}`
        + ` L${X(200)} ${mid}`;
    }
    return d;
  }

  $$('[data-ecg]').forEach((p) => {
    const vb = p.ownerSVGElement.viewBox.baseVal;
    p.setAttribute('d', ecgPath(vb.width, Number(p.dataset.h) || vb.height, Number(p.dataset.beat) || 200));
  });

  /* ---------- Dividir titulares en palabras ---------- */
  function splitWords(el, cls, innerCls) {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const outer = document.createElement('span');
            outer.className = cls;
            if (innerCls) {
              const inner = document.createElement('span');
              inner.className = innerCls;
              inner.style.setProperty('--i', i);
              inner.textContent = part;
              outer.appendChild(inner);
            } else {
              outer.textContent = part;
            }
            i += 1;
            frag.appendChild(outer);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    };
    walk(el);
    return i;
  }

  $$('[data-split]').forEach((el) => {
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    $$('em', el).forEach((em) => em.setAttribute('aria-hidden', 'true'));
    splitWords(el, 'w', 'w-i');
    Array.from(el.children).forEach((c) => c.setAttribute('aria-hidden', 'true'));
    el.classList.add('is-split');
  });

  /* ---------- Secuencia de carga del hero ---------- */
  const markLoaded = () => requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('is-loaded')));
  const fontsReady = document.fonts && document.fonts.ready
    ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))])
    : Promise.resolve();
  fontsReady.then(markLoaded);

  /* ---------- Revelado al hacer scroll ---------- */
  const revealEls = $$('[data-reveal]');
  if (hasIO && !reduceMotion()) {
    const revealIO = new IntersectionObserver((entries) => {
      let n = 0;
      entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (a.target.compareDocumentPosition(b.target) & 2 ? 1 : -1))
        .forEach((e) => {
          e.target.style.setProperty('--d', Math.min(n, 6));
          n += 1;
          e.target.classList.add('is-in');
          revealIO.unobserve(e.target);
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    revealEls.forEach((el) => revealIO.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- Pausar animaciones fuera de pantalla ---------- */
  if (hasIO) {
    const pauseIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => e.target.classList.toggle('is-paused', !e.isIntersecting));
    });
    $$('.hero, .doctor, .marquee, .map-card').forEach((el) => pauseIO.observe(el));
  }

  /* ---------- Contadores ---------- */
  const counters = $$('[data-count]');
  const formatNum = (v, dec) => (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('es-MX'));
  if (hasIO && !reduceMotion()) {
    counters.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.textContent = formatNum(0, Number(el.dataset.decimals || 0));
      }
    });
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        countIO.unobserve(e.target);
        const el = e.target;
        const target = Number(el.dataset.count);
        const dec = Number(el.dataset.decimals || 0);
        const dur = 1700;
        const t0 = performance.now();
        const tick = (now) => {
          const t = clamp((now - t0) / dur, 0, 1);
          const eased = 1 - Math.pow(2, -10 * t);
          el.textContent = formatNum(t === 1 ? target : target * eased, dec);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => countIO.observe(el));
  }

  /* ---------- Texto que se ilumina con el scroll ---------- */
  const scrub = $('[data-scrub]');
  let scrubWords = [];
  if (scrub && !reduceMotion()) {
    splitWords(scrub, 'sw');
    scrubWords = $$('.sw', scrub);
  }
  let litCount = -1;

  /* ---------- Línea de pasos ---------- */
  const stepsWrap = $('[data-steps]');
  const stepsLine = stepsWrap && $('.steps-line', stepsWrap);
  const stepItems = stepsWrap ? $$('.step', stepsWrap) : [];

  /* ---------- Parallax ---------- */
  const parallaxEls = $$('[data-parallax]');
  const parallaxActive = new Set();
  if (hasIO) {
    const pIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? parallaxActive.add(e.target) : parallaxActive.delete(e.target)));
    }, { rootMargin: '10% 0px' });
    parallaxEls.forEach((el) => pIO.observe(el));
  }
  function resetParallax() {
    parallaxEls.forEach((el) => { el.style.translate = ''; el.style.scale = ''; });
  }

  /* ---------- Encabezado, botón flotante y bucle de scroll ---------- */
  const header = $('[data-header]');
  const fab = $('[data-fab]');
  const hero = $('.hero');
  const booking = $('#cita');
  const footer = $('.site-footer');
  let bookingVisible = false;
  if (hasIO && booking) {
    const bIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => { e.target.dataset.vis = e.isIntersecting ? '1' : ''; });
      bookingVisible = booking.dataset.vis === '1' || (footer && footer.dataset.vis === '1');
      updateFab();
    }, { threshold: 0.05 });
    bIO.observe(booking);
    if (footer) bIO.observe(footer);
  }

  let lastY = window.scrollY;
  let menuOpen = false;
  let ticking = false;

  function updateFab() {
    if (!fab || !hero) return;
    const past = window.scrollY > hero.offsetHeight * 0.75;
    fab.classList.toggle('is-visible', past && !bookingVisible && !menuOpen);
  }

  function onFrame() {
    ticking = false;
    const y = window.scrollY;
    const vh = window.innerHeight;

    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      const delta = y - lastY;
      if (Math.abs(delta) > 6) {
        const hide = delta > 0 && y > 520 && !menuOpen && !header.contains(document.activeElement);
        header.classList.toggle('is-hidden', hide);
        lastY = y;
      }
    }
    updateFab();

    if (scrubWords.length) {
      const r = scrub.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = clamp((vh * 0.88 - r.top) / (r.height + vh * 0.3), 0, 1);
        const count = Math.round(p * scrubWords.length * 1.1);
        if (count !== litCount) {
          scrubWords.forEach((w, i) => w.classList.toggle('is-lit', i < count));
          litCount = count;
        }
      }
    }

    if (stepsWrap && stepsLine) {
      const r = stepsWrap.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const p = reduceMotion() ? 1 : clamp((vh * 0.6 - r.top) / r.height, 0, 1);
        stepsLine.style.setProperty('--p', p.toFixed(3));
        stepItems.forEach((s) => s.classList.toggle('is-active', s.getBoundingClientRect().top < vh * 0.6));
      }
    }

    if (richMotion() && parallaxActive.size) {
      parallaxActive.forEach((el) => {
        const r = el.getBoundingClientRect();
        const speed = Number(el.dataset.parallax) || 0.05;
        const offset = clamp(((r.top + r.height / 2) - vh / 2) * -speed, -r.height * 0.05, r.height * 0.05);
        el.style.translate = `0 ${offset.toFixed(1)}px`;
        el.style.scale = '1.12';
      });
    }
  }

  const requestFrame = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onFrame); }
  };
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('resize', () => {
    if (!richMotion()) resetParallax();
    if (menuOpen && window.innerWidth > 1080) setMenu(false);
    requestFrame();
  }, { passive: true });
  requestFrame();

  /* ---------- Navegación activa ---------- */
  const navLinks = $$('.nav a[href^="#"]');
  if (hasIO && navLinks.length) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const navIO = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => a.removeAttribute('aria-current'));
        const link = map.get(e.target.id);
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => navIO.observe(s));
  }

  /* ---------- Menú móvil ---------- */
  const toggle = $('.menu-toggle');
  const menu = $('#menu-movil');
  const background = [$('main'), $('.site-footer'), fab].filter(Boolean);

  function setMenu(open) {
    if (!toggle || !menu) return;
    menuOpen = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('is-open', open);
    if (open) {
      menu.removeAttribute('inert');
      header.classList.remove('is-hidden');
      root.style.overflow = 'hidden';
      background.forEach((el) => el.setAttribute('inert', ''));
    } else {
      menu.setAttribute('inert', '');
      root.style.overflow = '';
      background.forEach((el) => el.removeAttribute('inert'));
    }
    updateFab();
  }

  if (toggle && menu) {
    toggle.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuOpen) { setMenu(false); toggle.focus(); }
    });
  }

  /* ---------- Botones magnéticos (solo con mouse) ---------- */
  $$('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (!richMotion() || e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const dx = clamp((e.clientX - (r.left + r.width / 2)) * 0.22, -8, 8);
      const dy = clamp((e.clientY - (r.top + r.height / 2)) * 0.35, -6, 6);
      el.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  });

  /* ---------- Preguntas frecuentes ---------- */
  $$('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Carrusel de testimonios ---------- */
  const track = $('#t-track');
  const prev = $('[data-t-prev]');
  const next = $('[data-t-next]');
  if (track && prev && next) {
    const step = () => {
      const card = $('.t-card', track);
      const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
      return card ? card.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    };
    const go = (dir) => track.scrollBy({ left: dir * step(), behavior: reduceMotion() ? 'auto' : 'smooth' });
    const sync = () => {
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    let tTick = false;
    track.addEventListener('scroll', () => {
      if (tTick) return;
      tTick = true;
      requestAnimationFrame(() => { tTick = false; sync(); });
    }, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  }

  /* ---------- Próxima disponibilidad y año ---------- */
  const slot = $('[data-next-slot]');
  if (slot) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    const day = new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric' }).format(d);
    slot.textContent = `${day.charAt(0).toUpperCase()}${day.slice(1)} · ${CONFIG.slotTime}`;
  }
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Enlaces de WhatsApp ---------- */
  const waBase = `https://wa.me/${CONFIG.whatsapp}`;
  $$('[data-wa]').forEach((a) => {
    try {
      const url = new URL(a.href);
      a.href = `${waBase}${url.search}`;
    } catch (_) { a.href = waBase; }
  });

  /* ---------- Aviso de privacidad ---------- */
  const dialog = $('#aviso');
  $$('[data-open-privacy]').forEach((b) => b.addEventListener('click', () => {
    if (dialog && typeof dialog.showModal === 'function') dialog.showModal();
  }));
  if (dialog) {
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  }

  /* ---------- Formulario de cita ---------- */
  const form = $('#cita-form');
  if (!form) return;

  const pad = (n) => String(n).padStart(2, '0');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const fecha = $('#f-fecha');
  if (fecha) fecha.min = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  const parseDate = (v) => {
    const [y, m, d] = v.split('-').map(Number);
    return y ? new Date(y, m - 1, d) : null;
  };

  const rules = {
    nombre: (el) => (el.value.trim().length >= 3 ? '' : 'Escriba su nombre completo.'),
    telefono: (el) => {
      const d = el.value.replace(/\D/g, '');
      return d.length === 10 || (d.length === 12 && d.startsWith('52')) ? '' : 'Escriba un teléfono de 10 dígitos, por ejemplo 312 123 4567.';
    },
    correo: (el) => (!el.value.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim())
      ? '' : 'El correo parece incompleto. Revise que tenga la forma nombre@correo.com.'),
    motivo: (el) => (el.value ? '' : 'Seleccione el motivo de su consulta.'),
    fecha: (el) => {
      if (!el.value) return 'Elija la fecha en que le gustaría venir.';
      const d = parseDate(el.value);
      if (!d || d < today) return 'Elija una fecha a partir de hoy.';
      if (d.getDay() === 0) return 'Los domingos no hay consulta. Elija otro día.';
      return '';
    },
    privacidad: (el) => (el.checked ? '' : 'Para enviar la solicitud, acepte el aviso de privacidad.'),
  };

  const validate = (name) => {
    const el = form.elements[name];
    const msg = rules[name](el);
    const err = $(`#e-${name}`);
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (err) err.textContent = msg;
    return !msg;
  };

  Object.keys(rules).forEach((name) => {
    const el = form.elements[name];
    const evt = el.type === 'checkbox' || el.tagName === 'SELECT' || el.type === 'date' ? 'change' : 'blur';
    el.addEventListener(evt, () => {
      if (el.type === 'checkbox' || el.value.trim() || el.getAttribute('aria-invalid') === 'true') validate(name);
    });
    el.addEventListener('input', () => {
      if (el.getAttribute('aria-invalid') === 'true') validate(name);
    });
  });

  const wrap = $('#form-wrap');
  const success = $('#form-success');
  const submitBtn = $('button[type="submit"]', form);
  const label = $('[data-btn-label]', submitBtn);
  let status = null;

  const setBusy = (busy) => {
    submitBtn.setAttribute('aria-busy', String(busy));
    submitBtn.disabled = busy;
    label.textContent = busy ? 'Enviando…' : 'Solicitar cita';
    const arrow = $('.btn-arrow', submitBtn);
    let spin = $('.spinner', submitBtn);
    if (busy && !spin) {
      spin = document.createElement('span');
      spin.className = 'spinner';
      spin.setAttribute('aria-hidden', 'true');
      submitBtn.appendChild(spin);
    }
    if (spin) spin.hidden = !busy;
    if (arrow) arrow.style.display = busy ? 'none' : '';
  };

  const showStatus = (msg) => {
    if (!status) {
      status = document.createElement('p');
      status.className = 'field-error';
      status.setAttribute('role', 'alert');
      $('.form-actions', form).prepend(status);
    }
    status.textContent = msg;
  };

  const buildMessage = (data) => {
    const d = parseDate(data.get('fecha'));
    const fechaTxt = d ? new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long' }).format(d) : '';
    const lines = [
      'Hola, quisiera agendar una cita.',
      `• Nombre: ${data.get('nombre').trim()}`,
      `• Teléfono: ${data.get('telefono').trim()}`,
      `• Motivo: ${data.get('motivo')}`,
      `• Fecha preferida: ${fechaTxt} (${data.get('turno')})`,
    ];
    if (data.get('correo').trim()) lines.push(`• Correo: ${data.get('correo').trim()}`);
    if (data.get('mensaje').trim()) lines.push(`• Comentarios: ${data.get('mensaje').trim()}`);
    return lines.join('\n');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (status) status.textContent = '';
    const results = Object.keys(rules).map((n) => [n, validate(n)]);
    const firstBad = results.find(([, ok]) => !ok);
    if (firstBad) {
      form.elements[firstBad[0]].focus();
      return;
    }

    const data = new FormData(form);
    const message = buildMessage(data);
    $('[data-success-wa]').href = `${waBase}?text=${encodeURIComponent(message)}`;
    setBusy(true);

    try {
      if (CONFIG.formEndpoint) {
        const res = await fetch(CONFIG.formEndpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data,
        });
        if (!res.ok) throw new Error(String(res.status));
        $('[data-success-title]').textContent = 'Recibimos su solicitud';
        $('[data-success-text]').textContent = 'Le confirmaremos fecha y hora por WhatsApp en horario de consulta, normalmente en menos de dos horas. Si lo prefiere, puede escribirnos directamente.';
      } else {
        await new Promise((r) => setTimeout(r, 900));
      }
      wrap.hidden = true;
      success.hidden = false;
      requestAnimationFrame(() => success.classList.add('is-shown'));
      success.focus({ preventScroll: true });
      success.scrollIntoView({ block: 'center', behavior: reduceMotion() ? 'auto' : 'smooth' });
    } catch (_) {
      showStatus('No pudimos enviar su solicitud. Revise su conexión e intente de nuevo, o escríbanos por WhatsApp.');
    } finally {
      setBusy(false);
    }
  });

  const resetBtn = $('[data-reset-form]');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      Object.keys(rules).forEach((n) => {
        form.elements[n].removeAttribute('aria-invalid');
        const err = $(`#e-${n}`);
        if (err) err.textContent = '';
      });
      success.classList.remove('is-shown');
      success.hidden = true;
      wrap.hidden = false;
      $('#f-nombre').focus();
    });
  }
})();
