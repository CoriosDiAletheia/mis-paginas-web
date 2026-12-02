/* LAB · Sedes: horarios con el día de hoy, navegación por sede y solicitud de Casa Playita. */
(() => {
  const { t, $, $$ } = window.lab, LAB = window.LAB, d = document;
  const days = () => [t('Domingo', 'Sunday'), t('Lunes', 'Monday'), t('Martes', 'Tuesday'), t('Miércoles', 'Wednesday'), t('Jueves', 'Thursday'), t('Viernes', 'Friday'), t('Sábado', 'Saturday')];
  const hh = (x) => { const h = Math.floor(x), m = Math.round((x - h) * 60); return `${h % 24}:${String(m).padStart(2, '0')}`; };
  const today = () => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mazatlan', weekday: 'short' }).format(new Date()));

  function paintHours() {
    const td = today(), names = days();
    $$('.js-hours').forEach((tb) => {
      const H = LAB.hours[tb.dataset.place];
      tb.tBodies[0].innerHTML = [1, 2, 3, 4, 5, 6, 0].map((i) => {
        const h = H[i];
        const val = h ? `${hh(h[0])} – ${hh(h[1])}` : (tb.dataset.place === 'centro' && i === 0 ? 'Gone surfing' : t('Cerrado', 'Closed'));
        return `<tr class="${i === td ? 'is-today' : ''}"><th scope="row">${names[i]}${i === td ? ` <span class="sr">(${t('hoy', 'today')})</span>` : ''}</th><td>${val}</td></tr>`;
      }).join('');
    });
  }
  paintHours();
  d.addEventListener('lab:lang', paintHours);

  /* Navegación pegajosa: marca la sede visible */
  const links = $$('.sedes-nav a');
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-cur', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('.place, .casa').forEach((s) => io.observe(s));

  /* Casa Playita → WhatsApp */
  const inp = $('#cs-in'), out = $('#cs-out');
  const iso = (dt) => dt.toISOString().slice(0, 10);
  const now = new Date();
  inp.min = iso(now); out.min = iso(new Date(now.getTime() + 864e5));
  inp.addEventListener('change', () => { if (inp.value) { const n = new Date(inp.value); n.setDate(n.getDate() + 1); out.min = iso(n); if (out.value && out.value <= inp.value) out.value = ''; } });
  $('.js-casa').addEventListener('submit', (e) => {
    e.preventDefault();
    const err = $('.js-cs-err');
    [inp, out].forEach((i) => i.setAttribute('aria-invalid', !i.value));
    if (!inp.value || !out.value) { err.textContent = t('Elige llegada y salida.', 'Choose check-in and check-out.'); (inp.value ? out : inp).focus(); return; }
    if (out.value <= inp.value) { err.textContent = t('La salida debe ser después de la llegada.', 'Check-out must be after check-in.'); out.setAttribute('aria-invalid', 'true'); out.focus(); return; }
    err.textContent = '';
    const nights = Math.round((new Date(out.value) - new Date(inp.value)) / 864e5);
    const msg = encodeURIComponent(`Hola LAB, me interesa Casa Playita del ${inp.value} al ${out.value} (${nights} noches), ${$('#cs-g').value} huésped(es).`);
    open(`https://wa.me/${LAB.wa}?text=${msg}`, '_blank', 'noopener');
  });
})();
