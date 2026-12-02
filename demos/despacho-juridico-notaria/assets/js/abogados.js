/* Lacre · El despacho: índice de áreas, línea de método y perfiles de socios */
(() => {
  'use strict';
  const L = window.Lacre;
  if (!L) return;
  const { $, $$, clamp, reduceMotion } = L;

  /* Índice fijo: marca el área visible */
  const links = $$('.practice__index a[data-pa]');
  if (links.length) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.toggle('is-current', a.dataset.pa === en.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('.pa').forEach(p => obs.observe(p));
  }

  /* Método: la línea de tinta baja con el scroll */
  const method = $('[data-method]');
  if (method) {
    const line = $('.method__line', method);
    const steps = $$('.mstep', method);
    if (reduceMotion.matches) {
      line.style.setProperty('--p', 1);
      steps.forEach(s => s.classList.add('is-on'));
    } else {
      L.onScroll((y, vh) => {
        const r = method.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const p = clamp((vh * .6 - r.top) / r.height, 0, 1);
        line.style.setProperty('--p', p.toFixed(3));
        steps.forEach(s => s.classList.toggle('is-on', s.getBoundingClientRect().top < vh * .6));
      });
    }
  }

  /* Perfiles */
  const BIOS = {
    ernesto: {
      name: 'Lic. Ernesto Villaseñor Ruiz', role: 'Notario Público No. 14 · Socio fundador', img: 't-ernesto',
      text: 'Fundó el despacho en 1987 y obtuvo la patente de la Notaría 14 en 1996. Ha otorgado más de doce mil escrituras y es consultor de familias colimenses en planeación patrimonial y sucesiones.',
      facts: [['Formación', 'Universidad de Colima · Esp. en Derecho Notarial'], ['Cédula profesional', '1048832'], ['Años de ejercicio', '39'], ['Atiende', 'Notarial · Patrimonio']],
      area: 'notarial'
    },
    mariana: {
      name: 'Lic. Mariana Cárdenas Peña', role: 'Socia · Civil y familiar', img: 't-mariana',
      text: 'Litigante desde 2009 en materia civil e inmobiliaria. Ha recuperado inmuebles en los cuatro distritos judiciales del estado y coordina los asuntos que terminan en escritura con la Notaría 14.',
      facts: [['Formación', 'Universidad de Colima · Maestría en Derecho Civil'], ['Cédula profesional', '4512097'], ['Años de ejercicio', '17'], ['Atiende', 'Civil · Inmobiliario']],
      area: 'civil'
    },
    daniel: {
      name: 'Lic. Daniel Arreola Montes', role: 'Socio · Mercantil y corporativo', img: 't-daniel',
      text: 'Asesora a empresas agroindustriales, de logística portuaria y comercio en Colima y Manzanillo. Dirige las igualas corporativas del despacho y la práctica de propiedad intelectual.',
      facts: [['Formación', 'ITAM · Maestría en Derecho Corporativo'], ['Cédula profesional', '8830415'], ['Años de ejercicio', '12'], ['Atiende', 'Mercantil · Corporativo']],
      area: 'mercantil'
    },
    rocio: {
      name: 'Mtra. Rocío Anaya Gil', role: 'Socia · Sucesiones y patrimonio', img: 't-rocio',
      text: 'Especialista en derecho familiar con formación en mediación. Acompaña sucesiones complejas, divorcios y planeación patrimonial con un enfoque que privilegia el acuerdo entre familiares.',
      facts: [['Formación', 'Universidad de Guadalajara · Maestría en Derecho Familiar'], ['Cédula profesional', '6127784'], ['Años de ejercicio', '15'], ['Atiende', 'Familiar · Sucesiones']],
      area: 'familiar'
    },
    hector: {
      name: 'Lic. Héctor Zamora Lugo', role: 'Socio · Penal y amparo', img: 't-hector',
      text: 'Defensor en el sistema acusatorio desde su implementación en Colima. Dirige la práctica de amparo y defensa fiscal, y atiende audiencias urgentes en todo el estado.',
      facts: [['Formación', 'Universidad de Colima · Esp. en Juicio de Amparo'], ['Cédula profesional', '9904361'], ['Años de ejercicio', '11'], ['Atiende', 'Penal · Amparo · Fiscal']],
      area: 'penal'
    }
  };

  const dlg = $('#bio');
  if (!dlg || typeof dlg.showModal !== 'function') return;
  const f = {
    img: $('[data-bio-img]', dlg), name: $('[data-bio-name]', dlg), role: $('[data-bio-role]', dlg),
    text: $('[data-bio-text]', dlg), facts: $('[data-bio-facts]', dlg), cta: $('[data-bio-cta]', dlg), sig: $('[data-bio-sig]', dlg)
  };
  let opener = null;
  $$('[data-bio]').forEach(btn => btn.addEventListener('click', () => {
    const b = BIOS[btn.dataset.bio];
    if (!b) return;
    opener = btn;
    f.img.src = `assets/img/${b.img}-700x875.webp`;
    f.img.alt = `Retrato de ${b.name}`;
    f.name.textContent = b.name;
    f.role.textContent = b.role;
    f.text.textContent = b.text;
    f.facts.innerHTML = b.facts.map(([k, v]) => `<div><dt>${L.esc(k)}</dt><dd>${L.esc(v)}</dd></div>`).join('');
    f.cta.href = b.area === 'notarial' ? 'contacto.html?area=notarial#agenda' : `contacto.html?area=${b.area}#agenda`;
    f.sig.setAttribute('data-draw', '');
    f.sig.classList.remove('is-drawn');
    dlg.showModal();
    requestAnimationFrame(() => requestAnimationFrame(() => f.sig.classList.add('is-drawn')));
  }));
  const close = () => dlg.close();
  $('[data-bio-close]', dlg).addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); });
  dlg.addEventListener('close', () => { if (opener) opener.focus({ preventScroll: true }); });
})();
