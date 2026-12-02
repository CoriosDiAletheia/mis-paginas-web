/* Lacre · Herramientas: cotizador de escrituras, requisitos por trámite y agenda de consulta */
(() => {
  'use strict';
  const L = window.Lacre;
  if (!L) return;
  const { $, $$, clamp, fmt, money, esc, waLink, store, reduceMotion, colimaNow } = L;
  const parseMoney = (s) => { const n = parseInt(String(s).replace(/[^\d]/g, ''), 10); return isNaN(n) ? 0 : n; };
  const params = new URLSearchParams(location.search);

  /* =====================================================
     COTIZADOR DE ESCRITURAS (estimación ilustrativa)
     ===================================================== */
  (() => {
    const box = $('[data-quoter]');
    if (!box) return;
    const ISAI = { colima: .02, vda: .02, comala: .02, cuauhtemoc: .02, manzanillo: .03, tecoman: .02, armeria: .02 };
    const MUN = { colima: 'Colima', vda: 'Villa de Álvarez', comala: 'Comala', cuauhtemoc: 'Cuauhtémoc', manzanillo: 'Manzanillo', tecoman: 'Tecomán', armeria: 'Armería' };
    const TYPE = { compraventa: 'Compraventa', credito: 'Compraventa con crédito', donacion: 'Donación', herencia: 'Adjudicación por herencia' };
    const valIn = $('#q-valor', box), range = $('#q-range', box), credIn = $('#q-credito', box);
    const credField = $('[data-q-credit]', box), mun = $('#q-mun', box);
    const rowsBox = $('[data-q-rows]', box), bar = $('[data-q-bar]', box);
    const totalEl = $('[data-q-total]', box), pctEl = $('[data-q-pct]', box);
    const formal = $('[data-q-formal]', box), wa = $('[data-q-wa]', box);
    let credTouched = false;

    const honorarios = (v) => {
      const tiers = [[500000, .016], [2000000, .009], [5000000, .006], [Infinity, .004]];
      let rest = v, prev = 0, h = 0;
      for (const [cap, rate] of tiers) {
        const part = Math.min(rest, cap - prev);
        if (part <= 0) break;
        h += part * rate; rest -= part; prev = cap;
      }
      return Math.max(9500, h);
    };
    const ROWS = [
      ['hon', 'Honorarios notariales', 'Arancel por tramos sobre el valor', 'c-hon'],
      ['iva', 'IVA de honorarios', '16 %', 'c-iva'],
      ['isai', 'ISAI', 'Impuesto sobre adquisición de inmuebles', 'c-isai'],
      ['rpp', 'Registro Público de la Propiedad', 'Derechos de inscripción', 'c-rpp'],
      ['ava', 'Avalúo comercial', 'Perito valuador autorizado', 'c-ava'],
      ['cert', 'Certificados y gestiones', 'Libertad de gravamen, predial, agua, catastro', 'c-cert'],
      ['hip', 'Hipoteca', 'Honorarios, IVA e inscripción del crédito', 'c-hip']
    ];
    rowsBox.innerHTML = ROWS.map(([k, t, s, c]) => `<div class="rrow" data-row="${k}"><i class="${c}" aria-hidden="true"></i><span>${t}<small>${s}</small></span><b data-v="${k}">$0</b></div>`).join('');
    bar.innerHTML = ROWS.map(([k, , , c]) => `<span class="${c}" data-seg="${k}"></span>`).join('');
    const cur = {}, tw = {};

    const tween = (el, key, to) => {
      const from = cur[key] || 0;
      cur[key] = to;
      cancelAnimationFrame(tw[key]);
      clearTimeout(tw[key + 't']);
      if (reduceMotion.matches || document.hidden || Math.abs(to - from) < 1) { el.textContent = money(to); return; }
      const t0 = performance.now(), d = 520;
      // Respaldo por si el navegador pausa requestAnimationFrame
      tw[key + 't'] = setTimeout(() => { el.textContent = money(cur[key]); }, d + 200);
      const step = (now) => {
        const k = Math.min(1, (now - t0) / d);
        el.textContent = money(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) tw[key] = requestAnimationFrame(step);
      };
      tw[key] = requestAnimationFrame(step);
    };

    const type = () => ($('input[name="qtype"]:checked', box) || {}).value || 'compraventa';
    const calc = () => {
      const v = clamp(parseMoney(valIn.value), 0, 999999999);
      const t = type();
      const credit = t === 'credito' ? Math.min(parseMoney(credIn.value), v) : 0;
      const hon = v ? honorarios(v) : 0;
      const isaiRate = (ISAI[mun.value] || .02) * (t === 'herencia' ? .25 : 1);
      const r = {
        hon, iva: hon * .16, isai: v * isaiRate,
        rpp: v ? clamp(v * .0045, 1800, 38000) : 0,
        ava: v ? Math.max(3800, v * .0018) : 0,
        cert: v ? 5600 : 0,
        hip: credit ? Math.max(6000, credit * .005) * 1.16 + credit * .0025 : 0
      };
      const total = Object.values(r).reduce((a, b) => a + b, 0);
      ROWS.forEach(([k]) => {
        tween($(`[data-v="${k}"]`, rowsBox), k, r[k]);
        $(`[data-row="${k}"]`, rowsBox).classList.toggle('is-off', !r[k]);
        $(`[data-seg="${k}"]`, bar).style.flexGrow = total ? (r[k] / total).toFixed(4) : 0;
      });
      $('[data-row="isai"] small', rowsBox).textContent = `${(isaiRate * 100).toFixed(2).replace(/\.?0+$/, '')} % en ${MUN[mun.value]}${t === 'herencia' ? ' (tasa reducida)' : ''}`;
      tween(totalEl, 'total', total);
      pctEl.textContent = v ? `≈ ${(total / v * 100).toFixed(1)} % del valor · lo cubre normalmente quien adquiere` : '';
      range.style.setProperty('--fill', clamp((v - range.min) / (range.max - range.min) * 100, 0, 100) + '%');
      const q = new URLSearchParams({ area: 'notarial', tramite: t, valor: v, municipio: mun.value });
      formal.href = `contacto.html?${q}#agenda`;
      wa.href = waLink(`Hola, quisiera una cotización formal en la Notaría 14: ${TYPE[t]} en ${MUN[mun.value]} por ${money(v)}${credit ? ` con crédito de ${money(credit)}` : ''}. El estimado del sitio fue de ${money(total)}.`);
    };

    const setVal = (v, from) => {
      v = clamp(Math.round(v), 0, 999999999);
      if (from !== 'input') valIn.value = fmt.format(v);
      if (from !== 'range') range.value = clamp(v, +range.min, +range.max);
      if (!credTouched) credIn.value = fmt.format(Math.round(v * .7 / 1000) * 1000);
      calc();
    };
    range.addEventListener('input', () => setVal(+range.value, 'range'));
    valIn.addEventListener('input', () => setVal(parseMoney(valIn.value), 'input'));
    valIn.addEventListener('blur', () => { valIn.value = fmt.format(parseMoney(valIn.value)); });
    credIn.addEventListener('input', () => { credTouched = true; calc(); });
    credIn.addEventListener('blur', () => { credIn.value = fmt.format(parseMoney(credIn.value)); });
    mun.addEventListener('change', calc);
    $$('input[name="qtype"]', box).forEach(r => r.addEventListener('change', () => { credField.hidden = type() !== 'credito'; calc(); }));
    const n = colimaNow();
    const fol = $('[data-q-folio]', box);
    if (fol) fol.textContent = `Folio P-${String(n.getFullYear()).slice(2)}${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}${String(n.getHours()).padStart(2, '0')} · Notaría 14`;
    setVal(parseMoney(valIn.value));
  })();

  /* =====================================================
     REQUISITOS POR TRÁMITE
     ===================================================== */
  (() => {
    const box = $('[data-reqs]');
    if (!box) return;
    const INE = 'Identificación oficial vigente (INE o pasaporte)';
    const DATA = {
      compraventa: {
        name: 'Compraventa', tip: 'Si el vendedor está casado por sociedad conyugal, su cónyuge también firma.',
        groups: [
          ['Vendedor', [[INE], ['Acta de nacimiento'], ['Acta de matrimonio', 'Si aplica, para acreditar el régimen'], ['CURP y constancia de situación fiscal'], ['Escritura antecedente inscrita en el Registro Público']]],
          ['Comprador', [[INE], ['Acta de nacimiento y CURP'], ['Constancia de situación fiscal'], ['Comprobante de domicilio reciente']]],
          ['Inmueble', [['Recibo de predial al corriente'], ['Recibo de agua sin adeudo'], ['Avalúo', 'Lo gestiona la notaría'], ['Extranjeros en zona costera', 'Permiso SRE y fideicomiso, lo tramitamos']]]
        ]
      },
      testamento: {
        name: 'Testamento', tip: 'En septiembre, mes del testamento, los honorarios se reducen a la mitad.',
        groups: [
          ['Testador', [[INE], ['CURP'], ['Acta de nacimiento'], ['Comprobante de domicilio']]],
          ['Información', [['Nombre completo de herederos y legatarios'], ['Nombre del albacea y su suplente'], ['Lista general de bienes', 'Opcional, ayuda a evitar omisiones'], ['Tutor para hijos menores', 'Si aplica']]]
        ]
      },
      poder: {
        name: 'Poder notarial', tip: 'El apoderado no necesita estar presente al otorgarse el poder.',
        groups: [
          ['Otorgante', [[INE], ['CURP'], ['Datos completos del apoderado'], ['Tipo de poder', 'General o especial, y para qué actos']]],
          ['Si otorga una empresa', [['Acta constitutiva inscrita'], ['Poder vigente del representante'], ['Constancia de situación fiscal de la empresa']]]
        ]
      },
      sociedad: {
        name: 'Constitución de sociedad', tip: 'Le ayudamos a reservar la denominación ante la Secretaría de Economía.',
        groups: [
          ['Socios', [[INE + ' de cada socio'], ['CURP y constancia de situación fiscal'], ['Comprobante de domicilio']]],
          ['Sociedad', [['Autorización de denominación (SE)'], ['Objeto social', 'A qué se dedicará'], ['Capital social y aportaciones'], ['Administración', 'Administrador único o consejo'], ['Comisario']]]
        ]
      },
      sucesion: {
        name: 'Sucesión', tip: 'Si no hubo testamento, la sucesión puede seguirse ante notario cuando todos los herederos están de acuerdo.',
        groups: [
          ['Del autor de la herencia', [['Acta de defunción'], ['Testamento', 'Si existe; buscamos el aviso en el registro nacional'], ['Escrituras y títulos de los bienes'], ['Último recibo de predial']]],
          ['Herederos', [[INE + ' de cada heredero'], ['Actas de nacimiento que acrediten parentesco'], ['Acta de matrimonio del cónyuge', 'Si aplica']]]
        ]
      },
      donacion: {
        name: 'Donación', tip: 'Entre padres e hijos la donación está exenta de ISR si se cumplen los requisitos.',
        groups: [
          ['Donante y donatario', [[INE + ' de ambos'], ['Actas de nacimiento', 'Para acreditar parentesco'], ['CURP y constancia de situación fiscal']]],
          ['Inmueble', [['Escritura antecedente inscrita'], ['Predial y agua al corriente'], ['Avalúo', 'Lo gestiona la notaría']]]
        ]
      }
    };
    const tabs = $$('[role="tab"]', box);
    const groups = $('[data-reqs-groups]', box);
    const ring = $('.ring', box), ringN = $('[data-reqs-n]', box), ringT = $('[data-reqs-t]', box);
    const tipEl = $('[data-reqs-tip]', box);
    const waBtn = $('[data-reqs-wa]', box);
    let current = 'compraventa';
    const key = (t) => `lacre-reqs-${t}`;
    const load = (t) => { try { return JSON.parse(store.get(key(t)) || '[]'); } catch (e) { return []; } };

    const update = () => {
      const all = $$('input[type="checkbox"]', groups);
      const done = all.filter(c => c.checked);
      ring.style.setProperty('--p', all.length ? done.length / all.length : 0);
      ringN.textContent = `${done.length}/${all.length}`;
      ringT.textContent = done.length === all.length ? '¡Expediente completo!' : 'documentos listos';
      store.set(key(current), JSON.stringify(all.map((c, i) => c.checked ? i : -1).filter(i => i >= 0)));
      const d = DATA[current];
      const missing = all.filter(c => !c.checked).map(c => '• ' + c.dataset.label);
      waBtn.href = waLink(`Requisitos para ${d.name} (Notaría 14, Lacre):\n${all.map(c => (c.checked ? '✔ ' : '• ') + c.dataset.label).join('\n')}${missing.length ? '' : '\n\nTengo todo listo, quisiera agendar la firma.'}`);
    };
    const render = (t) => {
      current = t;
      const d = DATA[t];
      const saved = load(t);
      let i = 0;
      groups.innerHTML = d.groups.map(([g, items]) => `<div class="reqs__group"><h4>${esc(g)}</h4>${items.map(([label, sub]) => {
        const id = `rq-${t}-${i}`;
        const html = `<label class="chk" for="${id}"><input type="checkbox" id="${id}" data-label="${esc(label)}"${saved.includes(i) ? ' checked' : ''}><span class="chk__box" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg></span><span class="chk__t">${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></label>`;
        i++;
        return html;
      }).join('')}</div>`).join('');
      tipEl.textContent = d.tip;
      tabs.forEach(b => { const on = b.dataset.t === t; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      if (!reduceMotion.matches) groups.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
      update();
    };
    groups.addEventListener('change', update);
    tabs.forEach((b, idx) => {
      b.addEventListener('click', () => render(b.dataset.t));
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const n = tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
        n.focus(); render(n.dataset.t);
      });
    });
    $('[data-reqs-print]', box).addEventListener('click', () => window.print());
    $('[data-reqs-reset]', box).addEventListener('click', () => { $$('input[type="checkbox"]', groups).forEach(c => { c.checked = false; }); update(); });
    render(params.get('tramite') && DATA[params.get('tramite')] ? params.get('tramite') : 'compraventa');
  })();

  /* =====================================================
     AGENDA DE CONSULTA (3 pasos + confirmación)
     ===================================================== */
  (() => {
    const box = $('[data-booking]');
    if (!box) return;
    const AREAS = {
      civil: 'Civil e inmobiliario', familiar: 'Familiar y sucesiones', mercantil: 'Mercantil y corporativo',
      penal: 'Penal', amparo: 'Amparo y administrativo', notarial: 'Trámite notarial'
    };
    const WD = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const WDL = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const MO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const MOL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    const steps = $$('.bstep', box);
    const marks = $$('.steps li', box);
    const back = $('[data-b-back]', box), next = $('[data-b-next]', box);
    const nav = $('.bnav', box);
    const errsum = $('[data-b-errsum]', box);
    const st = { step: 0, date: null, slot: null };

    // Prefill desde la URL (áreas y cotizador)
    const pa = params.get('area');
    if (pa && AREAS[pa]) { const r = $(`input[name="b-area"][value="${pa}"]`, box); if (r) r.checked = true; }
    if (params.get('tramite') || params.get('valor')) {
      const T = { compraventa: 'Compraventa', credito: 'Compraventa con crédito', donacion: 'Donación', herencia: 'Adjudicación por herencia', testamento: 'Testamento', poder: 'Poder notarial', sociedad: 'Constitución de sociedad', sucesion: 'Sucesión' };
      const t = T[params.get('tramite')] || 'Trámite notarial';
      const v = parseInt(params.get('valor'), 10);
      $('#b-msg', box).value = `Cotización formal: ${t}${v ? ` por ${money(v)}` : ''}.`;
    }

    // Días hábiles (lunes a sábado) de las próximas dos semanas
    const daysBox = $('[data-b-days]', box), slotsBox = $('[data-b-slots]', box), monthEl = $('[data-b-month]', box);
    const now = colimaNow();
    const days = [];
    for (let i = 0; days.length < 12 && i < 20; i++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
      if (d.getDay() === 0) continue;
      if (i === 0 && now.getHours() >= 17) continue;
      days.push(d);
    }
    const sameDay = (a, b) => a && b && a.toDateString() === b.toDateString();
    const hash = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1000003; return h; };
    const slotsFor = (d) => {
      const hrs = d.getDay() === 6 ? [10, 11, 12, 13] : [9, 10, 11, 12, 13, 16, 17, 18];
      return hrs.map(h => {
        const label = `${h}:00`;
        const past = sameDay(d, now) && h <= now.getHours() + 1;
        const taken = hash(d.toDateString() + h) % 4 === 0;
        return { label, off: past || taken };
      });
    };
    daysBox.innerHTML = days.map((d, i) => `<button type="button" class="day" data-i="${i}" aria-pressed="false" aria-label="${WDL[d.getDay()]} ${d.getDate()} de ${MOL[d.getMonth()]}"><small>${WD[d.getDay()]}</small><strong>${d.getDate()}</strong><small>${MO[d.getMonth()]}</small></button>`).join('');
    monthEl.textContent = `${MOL[days[0].getMonth()]}${days[days.length - 1].getMonth() !== days[0].getMonth() ? ' – ' + MOL[days[days.length - 1].getMonth()] : ''} ${days[0].getFullYear()}`;
    const renderSlots = () => {
      if (!st.date) { slotsBox.innerHTML = '<p class="field__help" style="grid-column:1/-1">Elija primero un día.</p>'; return; }
      slotsBox.innerHTML = slotsFor(st.date).map(s => `<button type="button" class="slot" data-slot="${s.label}" aria-pressed="${st.slot === s.label}"${s.off ? ' disabled aria-label="' + s.label + ', ocupado"' : ''}>${s.label}</button>`).join('');
    };
    daysBox.addEventListener('click', e => {
      const b = e.target.closest('.day'); if (!b) return;
      st.date = days[+b.dataset.i]; st.slot = null;
      $$('.day', daysBox).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      renderSlots();
      clearErr('b-when');
    });
    slotsBox.addEventListener('click', e => {
      const b = e.target.closest('.slot'); if (!b || b.disabled) return;
      st.slot = b.dataset.slot;
      $$('.slot', slotsBox).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      clearErr('b-when');
    });
    renderSlots();

    // Errores
    const fieldOf = (id) => { const el = document.getElementById(id); return el ? el.closest('.field, fieldset') : null; };
    const setErr = (id, msg) => {
      const f = fieldOf(id); if (!f) return;
      f.classList.add('has-error');
      const e = $('.field__err', f); if (e) $('span', e).textContent = msg;
      const input = document.getElementById(id);
      if (input && input.setAttribute) input.setAttribute('aria-invalid', 'true');
    };
    function clearErr(id) {
      const f = fieldOf(id); if (!f) return;
      f.classList.remove('has-error');
      const input = document.getElementById(id);
      if (input) input.removeAttribute('aria-invalid');
    }
    const showSummary = (errs) => {
      if (!errs.length) { errsum.classList.remove('is-on'); errsum.innerHTML = ''; return; }
      errsum.innerHTML = `<strong>Revise ${errs.length === 1 ? 'este dato' : 'estos ' + errs.length + ' datos'}:</strong><ul>${errs.map(([id, m]) => `<li><a href="#${id}" data-focus="${id}">${esc(m)}</a></li>`).join('')}</ul>`;
      errsum.classList.add('is-on');
      errsum.focus();
    };
    errsum.addEventListener('click', e => {
      const a = e.target.closest('[data-focus]'); if (!a) return;
      e.preventDefault();
      const el = document.getElementById(a.dataset.focus);
      if (el) { el.focus(); el.scrollIntoView({ block: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' }); }
    });

    const val = (id) => ($('#' + id, box) || {}).value || '';
    const validate = (step) => {
      const errs = [];
      if (step === 0) {
        if (!$('input[name="b-area"]:checked', box)) errs.push(['b-area-civil', 'Elija la materia de su consulta']);
      } else if (step === 1) {
        if (!st.date || !st.slot) errs.push(['b-when', st.date ? 'Elija un horario disponible' : 'Elija un día y un horario']);
      } else if (step === 2) {
        if (val('b-name').trim().length < 3) errs.push(['b-name', 'Escriba su nombre completo']);
        if (val('b-tel').replace(/\D/g, '').length !== 10) errs.push(['b-tel', 'El teléfono debe tener 10 dígitos']);
        const em = val('b-mail').trim();
        if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) errs.push(['b-mail', 'Revise el formato del correo (ejemplo: nombre@correo.com)']);
        if (!$('#b-consent', box).checked) errs.push(['b-consent', 'Acepte el aviso de privacidad para continuar']);
      }
      ['b-area-civil', 'b-when', 'b-name', 'b-tel', 'b-mail', 'b-consent'].forEach(clearErr);
      errs.forEach(([id, m]) => setErr(id, m));
      return errs;
    };
    // Validación al salir del campo
    [['b-name', 0], ['b-tel', 1], ['b-mail', 2]].forEach(([id]) => {
      const el = $('#' + id, box);
      el.addEventListener('blur', () => {
        if (!el.value) return;
        const errs = validate(2).filter(([i]) => i === id);
        ['b-name', 'b-tel', 'b-mail', 'b-consent'].forEach(clearErr);
        errs.forEach(([i, m]) => setErr(i, m));
      });
      el.addEventListener('input', () => clearErr(id));
    });
    $('#b-consent', box).addEventListener('change', () => clearErr('b-consent'));
    $$('input[name="b-area"]', box).forEach(r => r.addEventListener('change', () => clearErr('b-area-civil')));
    const msg = $('#b-msg', box), count = $('[data-b-count]', box);
    const upCount = () => { count.textContent = `${msg.value.length}/500`; };
    msg.addEventListener('input', upCount); upCount();
    $('#b-tel', box).addEventListener('input', e => {
      const d = e.target.value.replace(/\D/g, '').slice(0, 10);
      e.target.value = d.replace(/^(\d{3})(\d{0,3})(\d{0,4}).*/, (m, a, b, c) => [a, b, c].filter(Boolean).join(' '));
    });

    const summaryHTML = () => {
      const area = AREAS[($('input[name="b-area"]:checked', box) || {}).value] || '—';
      const mode = ($('input[name="b-mode"]:checked', box) || {}).value || 'Presencial';
      const when = st.date ? `${WDL[st.date.getDay()]} ${st.date.getDate()} de ${MOL[st.date.getMonth()]}, ${st.slot || '—'} h` : '—';
      return `<div><dt>Materia</dt><dd>${esc(area)}</dd></div><div><dt>Modalidad</dt><dd>${esc(mode)}</dd></div><div><dt>Fecha</dt><dd>${esc(when)}</dd></div>`;
    };

    const go = (to, init) => {
      const dir = to > st.step ? 'is-enter' : 'is-back';
      steps.forEach((s, i) => { s.hidden = i !== to; s.classList.remove('is-enter', 'is-back'); });
      const s = steps[to];
      if (!reduceMotion.matches) s.classList.add(dir);
      marks.forEach((m, i) => { m.classList.toggle('is-on', i === to); m.classList.toggle('is-done', i < to); if (i === to) m.setAttribute('aria-current', 'step'); else m.removeAttribute('aria-current'); });
      st.step = to;
      back.hidden = to === 0 || to === 3;
      nav.hidden = to === 3;
      next.innerHTML = to === 2 ? 'Solicitar cita <svg class="icon icon--sm" aria-hidden="true"><use href="#i-check"/></svg>' : 'Continuar <svg class="icon icon--sm" aria-hidden="true"><use href="#i-arrow"/></svg>';
      if (to === 2) $('[data-b-sum]', box).innerHTML = summaryHTML();
      showSummary([]);
      if (init) return;
      const h = $('[data-step-title]', s);
      if (h) h.focus({ preventScroll: true });
      const top = box.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * .5) L.scrollToY(L.yOf(box));
    };

    next.addEventListener('click', () => {
      const errs = validate(st.step);
      if (errs.length) { showSummary(errs); return; }
      if (st.step < 2) { go(st.step + 1); return; }
      submit();
    });
    back.addEventListener('click', () => go(Math.max(0, st.step - 1)));

    const submit = () => {
      next.setAttribute('aria-disabled', 'true');
      next.innerHTML = 'Enviando…';
      setTimeout(() => {
        next.removeAttribute('aria-disabled');
        const n = colimaNow();
        const folio = `LAC-${String(n.getFullYear()).slice(2)}${String(n.getMonth() + 1).padStart(2, '0')}-${String(1000 + (hash(val('b-name') + n.getTime()) % 9000))}`;
        const area = AREAS[$('input[name="b-area"]:checked', box).value];
        const mode = $('input[name="b-mode"]:checked', box).value;
        const when = `${WDL[st.date.getDay()]} ${st.date.getDate()} de ${MOL[st.date.getMonth()]} a las ${st.slot} h`;
        $('[data-b-folio]', box).textContent = `Folio ${folio}`;
        $('[data-b-final]', box).innerHTML = summaryHTML() + `<div><dt>A nombre de</dt><dd>${esc(val('b-name').trim())}</dd></div>`;
        $('[data-b-wa]', box).href = waLink(`Hola, soy ${val('b-name').trim()}. Solicité una consulta en Lacre (${folio}): ${area}, ${mode.toLowerCase()}, el ${when}.${msg.value.trim() ? ' Asunto: ' + msg.value.trim() : ''}`);
        // Archivo de calendario (.ics)
        const [hh] = st.slot.split(':').map(Number);
        const pad = (x) => String(x).padStart(2, '0');
        const ymd = `${st.date.getFullYear()}${pad(st.date.getMonth() + 1)}${pad(st.date.getDate())}`;
        const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Lacre//Agenda//ES', 'BEGIN:VEVENT', `UID:${folio}@lacre`, `DTSTAMP:${ymd}T000000`,
          `DTSTART;TZID=America/Mexico_City:${ymd}T${pad(hh)}0000`, `DTEND;TZID=America/Mexico_City:${ymd}T${pad(hh)}4500`,
          `SUMMARY:Consulta en Lacre · ${area}`, `LOCATION:${mode === 'Videollamada' ? 'Videollamada (enlace por WhatsApp)' : 'Av. Francisco I. Madero 214\\, Zona Centro\\, Colima'}`,
          `DESCRIPTION:Folio ${folio}. Traiga identificación oficial y documentos de su asunto.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
        const ical = $('[data-b-ics]', box);
        if (ical.dataset.url) URL.revokeObjectURL(ical.dataset.url);
        ical.dataset.url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
        ical.href = ical.dataset.url;
        go(3);
        const done = $('.done', box);
        done.classList.remove('is-in');
        requestAnimationFrame(() => requestAnimationFrame(() => done.classList.add('is-in')));
      }, reduceMotion.matches ? 0 : 900);
    };

    $('[data-b-restart]', box).addEventListener('click', () => {
      $$('input[type="text"], input[type="tel"], input[type="email"], textarea', box).forEach(i => { i.value = ''; });
      $('#b-consent', box).checked = false;
      st.date = null; st.slot = null;
      $$('.day', daysBox).forEach(x => x.setAttribute('aria-pressed', 'false'));
      renderSlots(); upCount();
      go(0);
    });
    // Teléfono y nombre recordados en este navegador (comodidad)
    const remembered = store.get('lacre-contact');
    if (remembered) { try { const r = JSON.parse(remembered); if (r.n && !val('b-name')) $('#b-name', box).value = r.n; if (r.t && !val('b-tel')) $('#b-tel', box).value = r.t; } catch (e) { /* nada */ } }
    $('#b-name', box).addEventListener('change', () => store.set('lacre-contact', JSON.stringify({ n: val('b-name'), t: val('b-tel') })));
    $('#b-tel', box).addEventListener('change', () => store.set('lacre-contact', JSON.stringify({ n: val('b-name'), t: val('b-tel') })));
    go(0, true);
  })();
})();
