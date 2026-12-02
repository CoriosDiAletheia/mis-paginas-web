/* LAB · Comunidad: agenda filtrable, planes de cowork, eventos privados. */
(() => {
  const { t, tx, fmt, $, $$, initPh, initReveal, addToCart, ic } = window.lab;
  const S = window.labShop, LAB = window.LAB, d = document;

  /* Tira de fotos */
  const pics = ['comunidad', 'tueste', 'noroom-neon', 'charla', 'playita-terraza', 'noroom-dj', 'perro', 'cine', 'powerflow', 'coctel'];
  $('.js-strip').innerHTML = [...pics, ...pics].map((p) => `<figure class="ph" data-img="${p}" data-alt="" data-sizes="340px"></figure>`).join('');
  initPh($('.js-strip'));

  /* Agenda */
  let f = 'all';
  const agenda = () => S.renderEvents($('.js-agenda'), LAB.events.filter((e) => f === 'all' || e.cat === f));
  $$('.js-evf button').forEach((b) => b.addEventListener('click', () => {
    f = b.dataset.f;
    $$('.js-evf button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    agenda();
  }));

  /* Cowork */
  function plans() {
    $('.js-plans').innerHTML = LAB.cowork.map((p, i) => `<article class="plan ${p.best ? 'plan--best' : ''}" data-reveal style="--d:${i * .08}s">
      ${p.best ? `<span class="tag tag--sun ribbon">${t('El favorito', 'Most popular')}</span>` : ''}
      <h3>${tx(p.t)}</h3>
      <div class="plan__price">${p.id === 'oficina' ? `<small>${tx(p.unit)} </small>` : ''}${fmt(p.price)}${p.id !== 'oficina' ? `<small> / ${tx(p.unit)}</small>` : ''}</div>
      <ul>${tx(p.f).map((x) => `<li>${ic.check}<span>${x}</span></li>`).join('')}</ul>
      ${p.id === 'oficina'
        ? `<a class="btn ${p.best ? 'btn--sun' : 'btn--line'}" href="https://wa.me/${LAB.wa}?text=${encodeURIComponent('Hola LAB, me interesa una oficina privada en el cowork.')}" target="_blank" rel="noopener"><span>${t('Agendar visita', 'Book a visit')}</span></a>`
        : `<button class="btn ${p.best ? 'btn--sun' : ''}" type="button" data-plan="${p.id}"><span>${t('Comprar pase', 'Buy pass')}</span></button>`}
    </article>`).join('');
    initReveal($('.js-plans'));
  }
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-plan]'); if (!b) return;
    const p = LAB.cowork.find((x) => x.id === b.dataset.plan);
    addToCart({ id: 'cw-' + p.id, key: 'cw-' + p.id, name: { es: 'Cowork · ' + p.t.es, en: 'Cowork · ' + p.t.en }, img: 'cowork', price: p.price, digital: true, opts: { es: 'Lab Centro · activa al llegar', en: 'Lab Centro · activates on arrival' } });
  });

  /* Eventos privados → WhatsApp */
  $('.js-host').addEventListener('submit', (e) => {
    e.preventDefault();
    const n = $('#ho-n'), i = $('#ho-i'), err = $('.js-ho-err');
    n.setAttribute('aria-invalid', n.value.trim().length < 2);
    i.setAttribute('aria-invalid', i.value.trim().length < 5);
    if (n.value.trim().length < 2) { err.textContent = t('Escribe tu nombre.', 'Enter your name.'); n.focus(); return; }
    if (i.value.trim().length < 5) { err.textContent = t('Cuéntanos un poco de tu evento.', 'Tell us a bit about your event.'); i.focus(); return; }
    err.textContent = '';
    open(`https://wa.me/${LAB.wa}?text=${encodeURIComponent(`Hola LAB, soy ${n.value}. Quiero organizar un evento para ${$('#ho-p').value} personas: ${i.value}`)}`, '_blank', 'noopener');
  });

  agenda(); plans();
  d.addEventListener('lab:lang', () => { agenda(); plans(); });
})();
