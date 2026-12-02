/* LAB · Tienda: catálogo con filtros y buscador de café. */
(() => {
  const { t, tx, fmt, $, $$, initPh, initReveal, RM } = window.lab;
  const S = window.labShop, d = document;
  const grid = $('.js-grid');
  let filter = (location.hash || '').replace('#', '') || 'all';
  if (!['all', 'cafe', 'coldbrew', 'merch'].includes(filter)) filter = 'all';

  function render(animate) {
    const items = S.all().filter((p) => filter === 'all' || p.cat === filter);
    const paint = () => {
      grid.innerHTML = items.map(S.card).join('');
      $$('.pcard', grid).forEach((c, i) => { c.setAttribute('data-reveal', ''); c.style.setProperty('--d', (i % 4) * .07 + 's'); });
      initPh(grid); initReveal(grid);
    };
    if (animate && !RM && grid.animate) {
      grid.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(10px)' }], { duration: 220, easing: 'ease-in' }).onfinish = () => { paint(); };
    } else paint();
    $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === filter));
  }
  $$('.filters button').forEach((b) => b.addEventListener('click', () => {
    if (filter === b.dataset.f) return;
    filter = b.dataset.f;
    history.replaceState(null, '', filter === 'all' ? location.pathname : '#' + filter);
    render(true);
  }));

  /* Buscador: método + sabor → recomendación */
  const rec = {
    choco: { espresso: 'oaxaca', pour: 'oaxaca', prensa: 'caloncho', moka: 'caloncho' },
    fruta: { espresso: 'guerrero', pour: 'guerrero', prensa: 'guerrero', moka: 'oaxaca' },
    dulce: { espresso: 'oaxaca', pour: 'oaxaca', prensa: 'guerrero', moka: 'oaxaca' }
  };
  const why = {
    espresso: ['Aguanta la presión y deja crema espesa.', 'Holds up to pressure with thick crema.'],
    pour: ['Brilla en filtro: notas limpias y definidas.', 'Shines in filter: clean, defined notes.'],
    prensa: ['Cuerpo redondo que la prensa resalta.', 'Round body the press brings out.'],
    moka: ['Intenso y dulce, como debe ser en moka.', 'Intense and sweet, as moka should be.']
  };
  function finder() {
    const m = $('input[name=f-m]:checked').value, s = $('input[name=f-s]:checked').value;
    let id = rec[s][m];
    if (S.isOut(S.byId(id))) id = 'oaxaca';
    const p = S.byId(id);
    const box = $('.js-finder');
    box.innerHTML = `<div class="fres">
      <figure class="ph ph--port" data-img="${p.img}" data-eager data-alt="" data-sizes="240px"></figure>
      <div class="fres__txt">
        <span class="tag tag--sun">${t('Tu café', 'Your coffee')}</span>
        <h3>${tx(p.name)}</h3>
        <div class="notes-chips">${tx(p.notes).map((n) => `<span>${n}</span>`).join('')}</div>
        <p class="muted">${t(why[m][0], why[m][1])}</p>
        <div class="fres__act"><button class="btn btn--sm" type="button" data-open="${p.id}"><span>${t('Ver y agregar', 'View & add')}</span></button><span class="price">${Object.keys(p.prices).length > 1 ? t('desde', 'from') + ' ' : ''}${fmt(Math.min(...Object.values(p.prices)))}</span></div>
      </div></div>`;
    initPh(box);
    if (!RM) box.firstElementChild.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
  $$('.finder input').forEach((i) => i.addEventListener('change', finder));

  render(false); finder();
  d.addEventListener('lab:lang', () => { render(false); finder(); });
})();
