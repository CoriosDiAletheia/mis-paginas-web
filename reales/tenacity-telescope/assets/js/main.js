/* Tenacity Telescope · interacciones
   ─────────────────────────────────────────────────────────────
   CONFIGURACIÓN: todo lo que cambia seguido vive aquí.
   Los precios del HTML se sobrescriben con estos valores al cargar. */
const CONFIG = {
  // Número de WhatsApp con lada de país, solo dígitos (52 + 10 dígitos).
  whatsapp: '526241916867',
  whatsappVisible: '+52 624 191 6867',

  precios: {
    colimacion: 1100,        // zona urbana Colima y Villa de Álvarez, con clase
    noche: 3800,             // hasta 10 personas, 2 a 3 horas
    grupo: [5000, 6000],     // empresas, escuelas o más de 10 (cotización)
    foto: [100, 150],        // foto de la Luna por invitado
    tenacity: 32000,         // Tenacity 10″ manual: lanzamiento, primeros 3
    tenacity2: 34000,        // manual, después de los primeros 3
    tenacityMotor: 42000,    // Tenacity 10″ motorizado: lanzamiento, primeros 3
    tenacityMotor2: 45000    // motorizado, después de los primeros 3
  },

  // Aviso "Precios sujetos a confirmación de IVA". Ponlo en false cuando lo confirmes con tu contador.
  avisoIVA: true,

  // Oferta de arranque (3 colimaciones gratis). Ponla en false para quitar el aviso.
  promo: { activa: true },

  // Mensajes prellenados de WhatsApp según el servicio o la sección que estén viendo.
  mensajes: {
    general: 'Hola, vi la página de Tenacity Telescope y quiero información.',
    colimacion: 'Hola, quiero agendar una colimación a domicilio para mi telescopio.',
    promo: 'Hola, me interesa una de las 3 colimaciones gratis a cambio de reseña y fotos.',
    noche: 'Hola, quiero apartar una noche de observación.',
    tenacity: 'Hola, me interesa el Dobson Tenacity de 10″ y quiero anotarme en la lista de espera.',
    preguntas: 'Hola, tengo una pregunta sobre Tenacity Telescope.'
  }
};

(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (e) => e * e * (3 - 2 * e);
  const num = (n) => Math.round(n).toLocaleString('en-US');
  const mxn = (v) => 'MXN ' + (Array.isArray(v) ? `${num(v[0])}–${num(v[1])}` : num(v));
  const wa = (text) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

  $('#year').textContent = new Date().getFullYear();

  /* ---------- precios, IVA, WhatsApp y aviso ---------- */
  $$('[data-precio]').forEach((el) => { const v = CONFIG.precios[el.dataset.precio]; if (v != null) el.innerHTML = !(el.tagName === 'DD' || el.matches('.big, .ver__big')) ? mxn(v) : mxn(v).replace('MXN ', '<span class="cur">MXN</span> '); });
  root.classList.toggle('no-iva', !CONFIG.avisoIVA);
  $$('[data-wa-num]').forEach((el) => { el.textContent = CONFIG.whatsappVisible; });
  $$('[data-wa]').forEach((a) => {
    a.href = wa(CONFIG.mensajes[a.dataset.wa] || CONFIG.mensajes.general);
    a.target = '_blank'; a.rel = 'noopener';
  });

  const promo = $('#promo');
  let promoClosed = false;
  try { promoClosed = localStorage.getItem('tt-promo') === 'x'; } catch (e) {}
  if (CONFIG.promo.activa && !promoClosed) promo.hidden = false;
  $('#promoX').addEventListener('click', () => {
    promo.hidden = true;
    try { localStorage.setItem('tt-promo', 'x'); } catch (e) {}
    onResize();
  });

  /* ---------- desplazamiento con inercia (solo escritorio) ---------- */
  const inertia = fine && !reduce;
  let target = scrollY, cur = scrollY, gliding = false;
  const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
  function glide() {
    cur += (target - cur) * 0.1;
    if (Math.abs(target - cur) < 0.5) { cur = target; gliding = false; }
    scrollTo(0, cur);
    if (gliding) requestAnimationFrame(glide);
  }
  function goTo(y) {
    target = clamp(y, 0, maxScroll());
    if (!gliding) { gliding = true; cur = scrollY; requestAnimationFrame(glide); }
  }
  if (inertia) {
    addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.target.closest('textarea,select')) return;
      e.preventDefault();
      if (!gliding) target = scrollY;
      goTo(target + e.deltaY * (e.deltaMode === 1 ? 40 : 1));
    }, { passive: false });
    addEventListener('scroll', () => { if (!gliding) target = cur = scrollY; }, { passive: true });
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    const el = id === '#' ? document.body : $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    const y = id === '#' ? 0 : el.getBoundingClientRect().top + scrollY;
    if (inertia) goTo(y); else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    if (id !== '#') history.replaceState(null, '', id);
  }));

  /* ---------- encabezado y menú ---------- */
  const top = $('#top'), lab = $('#tenacity');
  let lastY = scrollY;
  function header() {
    const y = scrollY;
    top.classList.toggle('solid', y > 40);
    if (y > lastY + 2 && y > innerHeight * 1.2 && !nav.classList.contains('open')) top.classList.add('hide');
    if (y < lastY - 2) top.classList.remove('hide');
    const r = lab.getBoundingClientRect();
    top.classList.toggle('on-light', r.top < 40 && r.bottom > 40);
    lastY = y;
  }
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  function closeMenu() { nav.classList.remove('open'); top.classList.remove('menu-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open); top.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- sección activa: menú y botón flotante de WhatsApp ---------- */
  const navLinks = $$('.nav a');
  const waBtn = $('#wa'), waTxt = $('#waTxt');
  const waLabels = { hero: 'Escríbenos', colimacion: 'Revisar mi telescopio', noches: 'Escríbenos', cielo: 'Escríbenos', tenacity: 'Escríbenos', reservar: 'Escríbenos', preguntas: 'Pregúntanos' };
  const waMsgs = { hero: 'general', colimacion: 'colimacion', noches: 'general', cielo: 'general', tenacity: 'general', reservar: 'general', preguntas: 'preguntas' };
  function setSection(id) {
    navLinks.forEach((a) => a.getAttribute('href') === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    waBtn.href = wa(CONFIG.mensajes[waMsgs[id]] || CONFIG.mensajes.general);
    waTxt.textContent = waLabels[id] || 'Escríbenos';
    waBtn.setAttribute('aria-label', (waLabels[id] || 'Escribir') + ' por WhatsApp');
  }
  const secObs = new IntersectionObserver((ens) => ens.forEach((en) => { if (en.isIntersecting) setSection(en.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
  ['hero', 'colimacion', 'noches', 'cielo', 'tenacity', 'reservar', 'preguntas'].forEach((id) => secObs.observe(document.getElementById(id)));
  setSection('hero');

  /* ---------- modo luz roja ---------- */
  const red = $('#redlight');
  function setRed(on) { root.classList.toggle('red', on); red.setAttribute('aria-pressed', String(on)); try { localStorage.setItem('tt-red', on ? '1' : '0'); } catch (e) {} }
  red.addEventListener('click', () => setRed(!root.classList.contains('red')));
  try { if (localStorage.getItem('tt-red') === '1') setRed(true); } catch (e) {}

  /* ---------- apariciones e imágenes ---------- */
  const rev = new IntersectionObserver((ens) => ens.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 60 + 'ms'; rev.observe(el); });
  // las fotos aparecen solo cuando ya están decodificadas (sin cargas a medias)
  $$('.night__photo img').forEach((img) => {
    const show = () => (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => img.classList.add('ok'));
    img.complete ? show() : img.addEventListener('load', show, { once: true });
  });

  /* ---------- simulador de colimación (Cheshire) ---------- */
  const chSvg = $('#chSvg'), laser = $('#chLaser'), chOff = $('#chOff'), ches = $('#cheshire'), chCap = $('#chCap');
  const dot = { x: 64, y: -46 };
  let dragging = false, solved = false;
  const capIdle = chCap.innerHTML;
  function chDraw() {
    chOff.setAttribute('transform', `translate(${(dot.x * 0.42).toFixed(1)},${(dot.y * 0.42).toFixed(1)})`);
    laser.setAttribute('cx', dot.x.toFixed(1)); laser.setAttribute('cy', dot.y.toFixed(1));
    const ok = Math.hypot(dot.x, dot.y) < 7;
    if (ok && !solved) {
      solved = true; dot.x = 0; dot.y = 0;
      laser.setAttribute('cx', 0); laser.setAttribute('cy', 0); chOff.setAttribute('transform', '');
      ches.classList.add('ok');
      chCap.innerHTML = '<b>Colimado.</b> Así dejamos tu telescopio, y te enseñamos a revisarlo tú.';
    } else if (!ok && solved) {
      solved = false; ches.classList.remove('ok'); chCap.innerHTML = capIdle;
    }
  }
  function svgPoint(e) {
    const r = chSvg.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 320 - 160, y: ((e.clientY - r.top) / r.height) * 320 - 160 };
  }
  function moveTo(e) { const p = svgPoint(e); dot.x = clamp(p.x, -110, 110); dot.y = clamp(p.y, -110, 110); chDraw(); }
  chSvg.addEventListener('pointerdown', (e) => { dragging = true; chSvg.setPointerCapture(e.pointerId); chSvg.classList.add('drag'); moveTo(e); });
  chSvg.addEventListener('pointermove', (e) => { if (dragging) moveTo(e); });
  const stop = () => { dragging = false; chSvg.classList.remove('drag'); };
  chSvg.addEventListener('pointerup', stop); chSvg.addEventListener('pointercancel', stop);
  chSvg.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
    if (!k) return; e.preventDefault();
    dot.x = clamp(dot.x + k[0], -110, 110); dot.y = clamp(dot.y + k[1], -110, 110); chDraw();
  });
  chDraw();

  /* ---------- fases de la Luna ---------- */
  // trayectoria de la parte iluminada para una fase (0 = nueva, 0.5 = llena)
  function litPath(cx, cy, R, f) {
    const phi = f * 2 * Math.PI, k = (1 - Math.cos(phi)) / 2, rx = Math.abs(Math.cos(phi)) * R;
    const T = `M${cx} ${cy - R}`, B = `${cx} ${cy + R}`, Tp = `${cx} ${cy - R}`;
    return f < 0.5
      ? `${T}A${R} ${R} 0 0 1 ${B}A${rx} ${R} 0 0 ${k < 0.5 ? 0 : 1} ${Tp}Z`
      : `${T}A${R} ${R} 0 0 0 ${B}A${rx} ${R} 0 0 ${k < 0.5 ? 1 : 0} ${Tp}Z`;
  }
  (function tonight() {
    const P = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14), now = Date.now();
    const age = (((now - ref) / 864e5) % P + P) % P;
    const f = age / P, k = (1 - Math.cos(f * 2 * Math.PI)) / 2;
    $('#moonLit').setAttribute('d', litPath(0, 0, 46, f));
    const names = [[1.85, 'Luna nueva'], [5.54, 'Creciente'], [9.23, 'Cuarto creciente'], [12.92, 'Gibosa creciente'], [16.61, 'Luna llena'], [20.3, 'Gibosa menguante'], [23.99, 'Cuarto menguante'], [27.68, 'Menguante'], [30, 'Luna nueva']];
    $('#moonName').textContent = names.find((n) => age < n[0])[1];
    $('#moonIllum').textContent = `${Math.round(k * 100)}% iluminada`;
    const fmt = (t) => new Intl.DateTimeFormat('es-MX', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Mexico_City' }).format(t);
    let toFQ = 7.38 - age; if (toFQ < 0) toFQ += P;
    const fq = now + toFQ * 864e5;
    let tip;
    if (age >= 4.5 && age <= 10.5) tip = 'Buena semana para una noche: la Luna tiene relieve y se oculta antes de medianoche.';
    else if (age < 2.5 || age > 27) tip = `Cielo oscuro, ideal para cúmulos y nebulosas. El próximo cuarto creciente es el ${fmt(fq)}.`;
    else tip = `La mejor fecha cercana para una noche es alrededor del ${fmt(fq)}, con la Luna en cuarto creciente.`;
    $('#moonTip').textContent = tip;
  })();

  // la Luna grande se revela con el scroll: de nueva a llena
  const moonshot = $('#moonshot'), lit = $('#litPath'), moonPct = $('#moonshotPct'), moonImg = $('#moonImg');
  let moonFull = false;
  function moonScroll() {
    const r = moonshot.getBoundingClientRect();
    const p = reduce ? 1 : clamp((innerHeight - r.top) / (innerHeight + r.height * 0.4), 0, 1);
    const f = 0.03 + 0.47 * smooth(p);
    lit.setAttribute('d', litPath(337, 338, 263, f));
    moonPct.textContent = Math.round((1 - Math.cos(f * 2 * Math.PI)) / 2 * 100) + '%';
    if (!moonFull && r.top < innerHeight * 1.5) { moonFull = true; const im = new Image(); im.onload = () => moonImg.setAttribute('href', moonImg.dataset.full); im.src = moonImg.dataset.full; }
  }

  /* ---------- cielo 2027: recorrido horizontal ---------- */
  const cielo = $('#cielo'), track = $('#track'), bar = $('#cieloBar');
  let dist = 0, wide = false;
  function cieloSize() {
    wide = innerWidth > 680 && !reduce;
    if (!wide) { cielo.style.height = ''; track.style.transform = ''; return; }
    dist = Math.max(0, track.scrollWidth - innerWidth);
    cielo.style.height = innerHeight + dist + 'px';
  }
  function cieloScroll() {
    if (!wide) return;
    const r = cielo.getBoundingClientRect();
    const p = clamp(-r.top / ((r.height - innerHeight) || 1), 0, 1);
    track.style.transform = `translate3d(${-p * dist}px,0,0)`;
    bar.style.transform = `scaleX(${p})`;
  }

  /* ---------- Tenacity: el diagrama se arma por partes ---------- */
  const ex = $('#explode'), dob = $('#dob'), specs = $$('#specs li');
  const P = (s) => $(s, dob);
  // [elemento, desplazamiento x, y cuando está desarmado, orden de llegada]
  const parts = [
    [P('.dob__ground'), 0, 70, 0], [P('.dob__rocker'), 0, 40, 0],
    [P('#ota'), 0, -90, 1],
    [P('.dob__primary'), -120, 0, 2], [P('.dob__cell'), -180, 0, 3], [P('.dob__fan'), -240, 0, 4],
    [P('.dob__spider'), 140, 0, 5], [P('.dob__focuser'), 0, -120, 6]
  ];
  let hoverPart = null, scrollPart = null;
  function highlight() {
    const part = hoverPart || scrollPart;
    dob.classList.toggle('focus', !!part);
    $$('g[data-part]', dob).forEach((g) => g.classList.toggle('on', g.dataset.part === part));
    specs.forEach((li) => li.classList.toggle('on', li.dataset.part === part));
  }
  function assemble() {
    const r = ex.getBoundingClientRect();
    const p = reduce ? 1 : clamp(-r.top / ((r.height - innerHeight) || 1), 0, 1);
    const steps = 7, span = 0.85 / steps;
    parts.forEach(([el, x, y, i]) => {
      const e = 1 - smooth(clamp((p - i * span) / span, 0, 1)); // 1 = desarmado, 0 = en su lugar
      el.setAttribute('transform', `translate(${(x * e).toFixed(1)},${(y * e).toFixed(1)})`);
      el.style.opacity = e > 0.01 ? (0.15 + 0.85 * (1 - e)).toFixed(2) : '';
    });
    const i = clamp(Math.floor(p / span), 0, steps - 1);
    specs.forEach((li, j) => li.classList.toggle('seen', reduce || j <= i));
    scrollPart = p < 0.97 ? specs[i].dataset.part : null;
    highlight();
  }
  specs.forEach((li) => {
    li.addEventListener('pointerenter', () => { hoverPart = li.dataset.part; highlight(); });
    li.addEventListener('pointerleave', () => { hoverPart = null; highlight(); });
  });

  /* ---------- interferograma ilustrativo ---------- */
  const fc = $('#fringe'), fx = fc.getContext('2d'), rms = $('#rms');
  const FS = fc.width, img = fx.createImageData(FS, FS);
  const zern = new Float32Array(FS * FS * 3), inside = new Uint8Array(FS * FS);
  for (let j = 0; j < FS; j++) for (let i = 0; i < FS; i++) {
    const x = (i - FS / 2 + 0.5) / (FS / 2), y = (j - FS / 2 + 0.5) / (FS / 2), r2 = x * x + y * y;
    const n = j * FS + i; if (r2 > 1) continue; inside[n] = 1;
    const th = Math.atan2(y, x), r = Math.sqrt(r2);
    zern[n * 3] = Math.sqrt(5) * (6 * r2 * r2 - 6 * r2 + 1);          // esférica
    zern[n * 3 + 1] = Math.sqrt(6) * r2 * Math.cos(2 * th - 0.6);      // astigmatismo
    zern[n * 3 + 2] = Math.sqrt(8) * (3 * r2 * r - 2 * r) * Math.sin(th + 0.4); // coma
  }
  function fringe() {
    const s = parseFloat(rms.value), d = img.data;
    for (let j = 0; j < FS; j++) for (let i = 0; i < FS; i++) {
      const n = j * FS + i, o = n * 4;
      if (!inside[n]) { d[o + 3] = 0; continue; }
      const x = (i - FS / 2) / (FS / 2);
      const W = s * (0.76 * zern[n * 3] + 0.55 * zern[n * 3 + 1] + 0.35 * zern[n * 3 + 2]) * 2;
      const c = Math.cos(Math.PI * (5.5 * x + W)), I = c * c;
      const edge = 1 - Math.pow(Math.min(1, ((i - FS / 2) ** 2 + (j - FS / 2) ** 2) / (FS * FS / 4)), 6) * 0.6;
      d[o] = 255 * I * edge; d[o + 1] = 70 * I * edge; d[o + 2] = 52 * I * edge; d[o + 3] = 255;
    }
    fx.putImageData(img, 0, 0);
    const S = Math.exp(-Math.pow(2 * Math.PI * s, 2));
    $('#strehl').textContent = S.toFixed(2);
    $('#rmsVal').textContent = s.toFixed(3);
    $('#verdict').textContent = S >= 0.9 ? 'Excelente' : S >= 0.8 ? 'Bueno' : S >= 0.6 ? 'Regular' : 'No lo entregaría';
  }
  let fq = 0;
  rms.addEventListener('input', () => { cancelAnimationFrame(fq); fq = requestAnimationFrame(fringe); });
  fringe();

  /* ---------- formulario de reserva ---------- */
  const form = $('#form'), err = $('#formErr'), pr = CONFIG.precios;
  const vals = (f) => Object.fromEntries(new FormData(f));
  function formUpdate() {
    const v = vals(form);
    $$('.f[data-for]', form).forEach((f) => { f.hidden = !f.dataset.for.split(' ').includes(v.svc); });
    let total, note, label = 'Total estimado';
    const lejos = v.zona !== 'urbana';
    if (v.svc === 'colimacion') {
      total = lejos ? `${mxn(pr.colimacion)} + traslado` : mxn(pr.colimacion);
      note = (lejos ? 'Fuera de Colima y Villa de Álvarez se suma el traslado; te lo confirmamos por WhatsApp. ' : 'Con clase incluida. ') + `Apartas con el 50% de anticipo (${mxn(pr.colimacion / 2)}) y el resto al terminar la visita.`;
    } else {
      const n = clamp(parseInt(v.personas, 10) || 1, 1, 80);
      if (n <= 10) {
        total = v.foto ? `${mxn(pr.noche + n * pr.foto[0])}–${num(pr.noche + n * pr.foto[1])}` : mxn(pr.noche);
        note = `Apartas con el 50% (${mxn(pr.noche / 2)}).` + (v.foto ? ` Incluye la foto de la Luna para ${n} ${n === 1 ? 'persona' : 'personas'}.` : '') + (lejos ? ' El traslado fuera de la zona urbana se cotiza aparte.' : '');
      } else {
        total = mxn(pr.grupo); label = 'Grupo de más de 10';
        note = 'Te mandamos la cotización exacta por WhatsApp.' + (v.foto ? ' La foto de la Luna va aparte por invitado.' : '');
      }
    }
    if (CONFIG.avisoIVA) note += ' Precios sujetos a confirmación de IVA.';
    $('#total').textContent = total; $('#totalNote').textContent = note; $('#totalLabel').textContent = label;
  }
  form.addEventListener('input', formUpdate);
  form.addEventListener('change', formUpdate);

  const zonas = { urbana: 'Colima o Villa de Álvarez', comala: 'Comala', fuera: 'otro lugar' };
  function bookMessage() {
    const v = vals(form);
    const L = [`Hola, soy ${v.nombre.trim()}. Quiero ${v.svc === 'colimacion' ? 'agendar una colimación a domicilio' : 'apartar una noche de observación'}.`];
    if (v.fecha) L.push(`Fecha que prefiero: ${new Date(v.fecha + 'T12:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}.`);
    L.push(`Lugar: ${zonas[v.zona]}.`);
    if (v.svc === 'colimacion' && v.equipo) L.push(`Mi telescopio: ${v.equipo}.`);
    if (v.svc === 'noche') L.push(`Somos ${v.personas} personas.${v.foto ? ' Quiero la foto de la Luna para cada invitado.' : ''}`);
    if (v.nota && v.nota.trim()) L.push(v.nota.trim());
    L.push(`Total estimado en la página: ${$('#total').textContent}.`);
    return L.join('\n');
  }
  function need(f, field, msg, errEl) {
    const el = f.elements[field];
    const ok = el.value.trim().length > 1;
    el.closest('.f').classList.toggle('bad', !ok);
    if (!ok) { errEl.hidden = false; errEl.textContent = msg; el.focus(); }
    return ok;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault(); err.hidden = true;
    if (!need(form, 'nombre', 'Escribe tu nombre para saber a quién respondo.', err)) return;
    open(wa(bookMessage()), '_blank', 'noopener');
  });
  form.elements.fecha.min = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  formUpdate();

  /* ---------- lista de espera del Tenacity ---------- */
  const wait = $('#wait'), waitErr = $('#waitErr');
  wait.addEventListener('submit', (e) => {
    e.preventDefault(); waitErr.hidden = true;
    if (!need(wait, 'nombre', 'Escribe tu nombre.', waitErr)) return;
    if (!need(wait, 'ciudad', 'Escribe tu ciudad para calcular la entrega.', waitErr)) return;
    const tel = wait.elements.tel.value.replace(/\D/g, '');
    if (tel.length < 10) { wait.elements.tel.closest('.f').classList.add('bad'); waitErr.hidden = false; waitErr.textContent = 'Tu WhatsApp debe tener 10 dígitos.'; wait.elements.tel.focus(); return; }
    wait.elements.tel.closest('.f').classList.remove('bad');
    const v = vals(wait);
    const msg = `Hola, soy ${v.nombre.trim()}, de ${v.ciudad.trim()}. Quiero anotarme en la lista de espera del Dobson Tenacity de 10″ (sin pago). Mi WhatsApp es ${tel}.`;
    open(wa(msg), '_blank', 'noopener');
  });

  /* ---------- bucle de scroll ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false; header(); moonScroll(); cieloScroll(); assemble();
      waBtn.classList.toggle('show', scrollY > innerHeight * 0.6);
    });
  }
  function onResize() { cieloSize(); onScroll(); }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  addEventListener('load', onResize);
  if (document.fonts) document.fonts.ready.then(onResize);
  onResize();
})();
