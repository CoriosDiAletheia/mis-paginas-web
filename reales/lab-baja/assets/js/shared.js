/* LAB · piezas compartidas entre páginas: productos, ficha, eventos, estado abierto. */
(() => {
  const { t, tx, fmt, initPh, initReveal, addToCart, $, $$, RM } = window.lab;
  const LAB = window.LAB;
  const d = document;
  const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const bell = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15L6 16ZM10 20.5a2 2 0 0 0 4 0"/></svg>';
  const all = () => [...LAB.coffees, ...LAB.others];
  const byId = (id) => all().find((p) => p.id === id);
  const isOut = (p) => p.stock && Object.values(p.stock).every((v) => v <= 0);
  const minPrice = (p) => p.prices ? Math.min(...Object.values(p.prices)) : p.price;
  const sizeLbl = (k) => ({ '250g': '250 g', '1kg': '1 kg', box: t('Caja', 'Box') }[k] || k);
  const roastName = (r) => r < .3 ? t('Claro', 'Light') : r < .5 ? t('Medio claro', 'Medium-light') : r < .65 ? t('Medio', 'Medium') : t('Medio oscuro', 'Medium-dark');

  /* ---------- Tarjeta ---------- */
  function card(p) {
    const out = isOut(p);
    const coffee = p.cat === 'cafe';
    const firstSize = coffee ? Object.keys(p.prices).find((k) => p.stock[k] > 0) : null;
    const meta = coffee ? `${tx(p.region)} · ${tx(p.process)}` : tx(p.desc);
    const price = coffee && Object.keys(p.prices).length > 1 ? `${t('desde', 'from')} ${fmt(minPrice(p))}` : fmt(minPrice(p));
    return `<article class="pcard${out ? ' is-out' : ''}" data-cat="${p.cat}" data-id="${p.id}">
      <button class="pcard__media" type="button" data-open="${p.id}" data-cursor="${t('Ver', 'View')}" aria-label="${t('Ver detalles de', 'View details of')} ${tx(p.name)}">
        <figure class="ph" data-img="${p.img}" data-alt="" data-sizes="(min-width:1000px) 24vw, 48vw"></figure>
        <span class="pcard__tags">${p.tag ? `<span class="tag ${p.limited ? 'tag--sun' : ''}">${tx(p.tag)}</span>` : ''}</span>
        ${out ? `<span class="out-ribbon"><span>${t('Agotado · vuelve pronto', 'Sold out · back soon')}</span></span>` : ''}
        ${coffee ? `<span class="pcard__notes"><span class="notes-chips">${tx(p.notes).map((n) => `<span>${n}</span>`).join('')}</span>
          <span class="roastline"><span class="roastline__bar" style="--r:${p.roast}"><i></i></span><small><span>${t('Tueste', 'Roast')}</span><span>${roastName(p.roast)}</span></small></span></span>` : ''}
      </button>
      <div class="pcard__body">
        <div><h3><button type="button" data-open="${p.id}">${tx(p.name)}</button></h3><p class="pcard__meta">${meta}</p><span class="pcard__price">${price}</span></div>
        ${out ? `<button class="pcard__add" type="button" data-open="${p.id}" aria-label="${t('Avísame cuando vuelva', 'Notify me')}: ${tx(p.name)}">${bell}</button>`
          : `<button class="pcard__add" type="button" data-quick="${p.id}" ${firstSize ? `data-size="${firstSize}"` : ''} aria-label="${t('Agregar', 'Add')} ${tx(p.name)}${firstSize ? ' ' + sizeLbl(firstSize) : ''}">${plus}</button>`}
      </div>
    </article>`;
  }

  function flyFrom(el, img) {
    if (RM) return;
    const r = el.getBoundingClientRect(), target = $('.js-cart').getBoundingClientRect();
    const f = d.createElement('div'); f.className = 'fly';
    f.style.backgroundImage = `url(assets/img/${img}-sm.webp)`;
    f.style.left = r.left + r.width / 2 - 28 + 'px'; f.style.top = r.top + r.height / 2 - 28 + 'px';
    d.body.append(f);
    const dx = target.left + target.width / 2 - (r.left + r.width / 2), dy = target.top + target.height / 2 - (r.top + r.height / 2);
    f.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx * .5}px,${dy - 80}px) scale(.8)`, opacity: 1, offset: .5 }, { transform: `translate(${dx}px,${dy}px) scale(.2)`, opacity: .4 }], { duration: 800, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => f.remove();
  }

  function quickAdd(btn) {
    const p = byId(btn.dataset.quick); if (!p) return;
    const size = btn.dataset.size;
    const item = p.cat === 'cafe'
      ? { id: p.id, key: `${p.id}-${size}-grano`, name: p.name, img: p.img, price: p.prices[size], opts: { es: `${sizeLbl(size)} · Grano entero`, en: `${sizeLbl(size)} · Whole bean` } }
      : { id: p.id, key: p.id + (p.sizes ? '-M' : ''), name: p.name, img: p.img, price: p.price, opts: p.sizes ? { es: 'Talla M', en: 'Size M' } : '' };
    flyFrom(btn, p.img);
    btn.classList.add('is-added'); setTimeout(() => btn.classList.remove('is-added'), 900);
    setTimeout(() => addToCart(item), RM ? 0 : 650);
  }

  /* ---------- Ficha de producto ---------- */
  let pdDlg;
  function openProduct(id) {
    const p = byId(id); if (!p) return;
    if (!pdDlg) { pdDlg = d.createElement('dialog'); pdDlg.className = 'dlg'; d.body.append(pdDlg); pdDlg.addEventListener('click', (e) => { if (e.target === pdDlg) pdDlg.close(); }); pdDlg.addEventListener('close', () => d.body.classList.remove('is-locked')); }
    const coffee = p.cat === 'cafe';
    const st = { size: coffee ? (Object.keys(p.prices).find((k) => p.stock[k] > 0) || Object.keys(p.prices)[0]) : (p.sizes ? 'M' : null), grind: 'grano', plan: 'once', qty: 1 };
    const out = isOut(p);
    const unit = () => {
      const base = coffee ? p.prices[st.size] : p.price;
      return st.plan === 'once' ? base : Math.round(base * .9);
    };
    const bars = (lbl, v) => `<div class="pd__bar"><span>${lbl}</span><i aria-label="${v} / 5">${[1, 2, 3, 4, 5].map((n) => `<b class="${n <= v ? 'on' : ''}"></b>`).join('')}</i></div>`;
    const render = () => {
      pdDlg.innerHTML = `<button class="icon-btn dlg__x" type="button" aria-label="${t('Cerrar', 'Close')}">${window.lab.ic.x}</button>
      <div class="dlg__scroll"><div class="pd">
        <div class="pd__media"><figure class="ph" data-img="${p.img}" data-eager data-alt="${tx(p.name)}" data-sizes="(min-width:860px) 490px, 100vw"></figure></div>
        <div class="pd__body">
          <div>${p.tag ? `<span class="tag ${p.limited ? 'tag--sun' : ''}">${tx(p.tag)}</span> ` : ''}${coffee ? `<span class="tag tag--out">${tx(p.region)}</span>` : ''}</div>
          <h2>${tx(p.name)}</h2>
          ${coffee ? `<div class="notes-chips" aria-label="${t('Notas de cata', 'Tasting notes')}">${tx(p.notes).map((n) => `<span>${n}</span>`).join('')}</div>
          <dl class="pd__attrs"><div><dt>${t('Variedad', 'Varietal')}</dt><dd>${p.varietal}</dd></div><div><dt>${t('Proceso', 'Process')}</dt><dd>${tx(p.process)}</dd></div>
          <div><dt>${t('Altura', 'Altitude')}</dt><dd>${p.alt_m} msnm</dd></div><div><dt>${t('Acidez', 'Acidity')}</dt><dd>${tx(p.acidity)}</dd></div></dl>
          <div class="pd__bars">${bars(t('Cuerpo', 'Body'), p.body)}${bars(t('Dulzor', 'Sweetness'), p.sweet)}${bars(t('Acidez', 'Acidity'), p.acid)}</div>
          <div class="roastline"><span class="roastline__bar" style="--r:${p.roast}"><i></i></span><small><span>${t('Claro', 'Light')}</span><span>${t('Tueste', 'Roast')}: ${roastName(p.roast)}</span><span>${t('Oscuro', 'Dark')}</span></small></div>`
          : `<p class="lead" style="margin:0">${tx(p.desc)}</p>`}
          ${out ? `<div class="pay-note">${bell}<span>${t('Este lote se terminó. El siguiente sale del tostador pronto; te avisamos.', 'This lot sold out. The next one leaves the roaster soon; we\'ll let you know.')}</span></div>
            <form class="notify js-notify" novalidate><label class="sr" for="nt-mail">Email</label><input class="input" id="nt-mail" type="email" autocomplete="email" placeholder="${t('tu@correo.com', 'you@email.com')}" required><button class="btn btn--sm" type="submit"><span>${t('Avísame', 'Notify me')}</span></button></form>` : `
          ${coffee && Object.keys(p.prices).length > 1 ? `<fieldset class="pd__group"><legend>${t('Tamaño', 'Size')}</legend><div class="chips">${Object.keys(p.prices).map((k) => `<label class="chip"><input type="radio" name="size" value="${k}" ${st.size === k ? 'checked' : ''} ${p.stock[k] > 0 ? '' : 'disabled'}><span>${sizeLbl(k)} · ${fmt(p.prices[k])}</span></label>`).join('')}</div></fieldset>` : ''}
          ${coffee && !p.limited ? `<fieldset class="pd__group"><legend>${t('Molienda', 'Grind')}</legend><div class="chips">${LAB.grinds.map((g) => `<label class="chip"><input type="radio" name="grind" value="${g.id}" ${st.grind === g.id ? 'checked' : ''}><span>${tx(g)}</span></label>`).join('')}</div></fieldset>` : ''}
          ${p.sizes ? `<fieldset class="pd__group"><legend>${t('Talla', 'Size')}</legend><div class="chips">${p.sizes.map((s) => `<label class="chip"><input type="radio" name="tsize" value="${s}" ${st.size === s ? 'checked' : ''}><span>${s}</span></label>`).join('')}</div></fieldset>` : ''}
          ${coffee && !p.limited ? `<fieldset class="pd__group pd__sub"><legend>${t('¿Cómo lo quieres?', 'How do you want it?')}</legend>
            <label class="opt"><input type="radio" name="plan" value="once" ${st.plan === 'once' ? 'checked' : ''}><span class="opt__box"><span class="opt__main"><b>${t('Compra única', 'One-time')}</b></span></span></label>
            <label class="opt"><input type="radio" name="plan" value="2w" ${st.plan === '2w' ? 'checked' : ''}><span class="opt__box"><span class="opt__main"><b>${t('Suscripción cada 2 semanas', 'Subscribe every 2 weeks')}<span class="save">−10%</span></b><small>${t('Recién tostado a tu puerta. Pausa o cancela cuando quieras.', 'Fresh roasted to your door. Pause or cancel anytime.')}</small></span></span></label>
            <label class="opt"><input type="radio" name="plan" value="4w" ${st.plan === '4w' ? 'checked' : ''}><span class="opt__box"><span class="opt__main"><b>${t('Suscripción cada 4 semanas', 'Subscribe every 4 weeks')}<span class="save">−10%</span></b></span></span></label>
          </fieldset>` : ''}
          <div class="pd__buy">
            <div class="qty" role="group" aria-label="${t('Cantidad', 'Quantity')}"><button type="button" data-d="-1" aria-label="${t('Menos', 'Less')}">−</button><output>${st.qty}</output><button type="button" data-d="1" aria-label="${t('Más', 'More')}">+</button></div>
            <button class="btn btn--sun js-add" type="button"><span>${t('Agregar', 'Add')} · ${fmt(unit() * st.qty)}</span></button>
          </div>`}
        </div></div></div>`;
      initPh(pdDlg);
      $('.dlg__x', pdDlg).onclick = () => pdDlg.close();
      pdDlg.querySelectorAll('input[type=radio]').forEach((r) => r.addEventListener('change', () => {
        if (r.name === 'size' || r.name === 'tsize') st.size = r.value;
        if (r.name === 'grind') st.grind = r.value;
        if (r.name === 'plan') st.plan = r.value;
        $('.js-add span', pdDlg).textContent = `${t('Agregar', 'Add')} · ${fmt(unit() * st.qty)}`;
      }));
      pdDlg.querySelectorAll('.qty button').forEach((b) => b.addEventListener('click', () => {
        st.qty = Math.max(1, Math.min(9, st.qty + +b.dataset.d));
        $('.qty output', pdDlg).textContent = st.qty;
        $('.js-add span', pdDlg).textContent = `${t('Agregar', 'Add')} · ${fmt(unit() * st.qty)}`;
      }));
      $('.js-add', pdDlg)?.addEventListener('click', (e) => {
        const g = LAB.grinds.find((x) => x.id === st.grind);
        const planLbl = st.plan === 'once' ? null : st.plan === '2w' ? { es: 'Suscripción c/2 sem', en: 'Every 2 weeks' } : { es: 'Suscripción c/4 sem', en: 'Every 4 weeks' };
        const opts = coffee
          ? { es: [p.limited ? sizeLbl(st.size) : sizeLbl(st.size), p.limited ? null : g.es, planLbl && planLbl.es].filter(Boolean).join(' · '), en: [sizeLbl(st.size), p.limited ? null : g.en, planLbl && planLbl.en].filter(Boolean).join(' · ') }
          : p.sizes ? { es: 'Talla ' + st.size, en: 'Size ' + st.size } : '';
        const item = { id: p.id, key: [p.id, st.size, coffee ? st.grind : '', st.plan].join('-'), name: p.name, img: p.img, price: unit(), qty: st.qty, opts };
        flyFrom(e.currentTarget, p.img);
        pdDlg.close();
        setTimeout(() => addToCart(item), RM ? 0 : 650);
      });
      $('.js-notify', pdDlg)?.addEventListener('submit', (e) => {
        e.preventDefault(); const i = $('#nt-mail', pdDlg);
        if (!/^\S+@\S+\.\S+$/.test(i.value)) { i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
        pdDlg.close(); window.lab.showToast(`<span>${t('Te avisamos en cuanto salga del tostador ☀', 'We\'ll tell you the moment it leaves the roaster ☀')}</span>`);
      });
    };
    render();
    pdDlg.showModal();
    d.body.classList.add('is-locked');
  }

  d.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'); if (o) { openProduct(o.dataset.open); return; }
    const q = e.target.closest('[data-quick]'); if (q) quickAdd(q);
  });

  /* ---------- Eventos ---------- */
  const evDate = (ev) => new Date(2026, 11, ev.day);
  function evRow(ev) {
    const dt = evDate(ev);
    const wd = dt.toLocaleDateString(t('es-MX', 'en-US'), { weekday: 'short' }).replace('.', '');
    const mo = dt.toLocaleDateString(t('es-MX', 'en-US'), { month: 'short' }).replace('.', '');
    const f = 1 - ev.left / ev.cap;
    return `<article class="ev" data-cat="${ev.cat}">
      <div class="ev__date"><b>${dt.getDate()}</b><small>${wd} · ${mo}</small></div>
      <div class="ev__thumb"><figure class="ph" data-img="${ev.img}" data-alt="" data-sizes="110px"></figure></div>
      <div class="ev__main"><h3>${tx(ev.t)}</h3><p>${tx(LAB.places[ev.place])} · ${ev.time}</p></div>
      <div class="ev__cap"><span class="${ev.left <= 3 ? 'low' : ''}">${ev.left <= 3 ? t(`¡Solo quedan ${ev.left}!`, `Only ${ev.left} left!`) : t(`Quedan ${ev.left} de ${ev.cap}`, `${ev.left} of ${ev.cap} left`)}</span><span class="capbar"><i style="--f:${f}"></i></span></div>
      <div class="ev__act"><span class="price">${ev.price ? fmt(ev.price) : t('Libre', 'Free')}</span><button class="btn btn--sm" type="button" data-book="${ev.id}"><span>${ev.price ? t('Reservar', 'Book') : t('Registrarme', 'RSVP')}</span></button></div>
    </article>`;
  }
  const evIO = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); evIO.unobserve(e.target); } }), { threshold: .4 });
  function renderEvents(el, list) {
    el.innerHTML = list.map(evRow).join('');
    initPh(el);
    $$('.ev', el).forEach((r) => evIO.observe(r));
  }

  let bkDlg;
  function openBooking(id) {
    const ev = LAB.events.find((x) => x.id === id); if (!ev) return;
    if (!bkDlg) { bkDlg = d.createElement('dialog'); bkDlg.className = 'dlg'; bkDlg.style.width = 'min(860px, calc(100% - 1.5rem))'; d.body.append(bkDlg); bkDlg.addEventListener('click', (e) => { if (e.target === bkDlg) bkDlg.close(); }); bkDlg.addEventListener('close', () => d.body.classList.remove('is-locked')); }
    const st = { slot: ev.slots ? ev.slots[0] : ev.time, n: 1 };
    const dt = evDate(ev);
    const dstr = dt.toLocaleDateString(t('es-MX', 'en-US'), { weekday: 'long', day: 'numeric', month: 'long' });
    const total = () => ev.price * st.n;
    bkDlg.innerHTML = `<button class="icon-btn dlg__x" type="button" aria-label="${t('Cerrar', 'Close')}">${window.lab.ic.x}</button>
      <div class="dlg__scroll"><div class="bk">
        <figure class="ph" data-img="${ev.img}" data-eager data-alt="" data-sizes="(min-width:760px) 390px, 100vw"></figure>
        <div class="bk__body">
          <div class="bk__facts"><span class="tag">${dstr}</span><span class="tag tag--out">${tx(LAB.places[ev.place])}</span></div>
          <h2>${tx(ev.t)}</h2>
          <p class="muted" style="margin:0">${tx(ev.d)}</p>
          ${ev.slots ? `<fieldset class="pd__group"><legend>${t('Horario', 'Time slot')}</legend><div class="chips">${ev.slots.map((s, i) => `<label class="chip"><input type="radio" name="slot" value="${s}" ${i ? '' : 'checked'}><span>${s}</span></label>`).join('')}</div></fieldset>` : `<p class="mono" style="margin:0">${ev.time} h</p>`}
          <div class="pd__group"><span style="font-size:.86rem;font-weight:500">${t('Personas', 'Guests')}</span>
            <div class="pd__buy"><div class="qty" role="group" aria-label="${t('Personas', 'Guests')}"><button type="button" data-d="-1" aria-label="${t('Menos', 'Less')}">−</button><output>1</output><button type="button" data-d="1" aria-label="${t('Más', 'More')}">+</button></div>
            <span class="hint">${t(`Máximo ${Math.min(6, ev.left)} · quedan ${ev.left} lugares`, `Max ${Math.min(6, ev.left)} · ${ev.left} spots left`)}</span></div></div>
          <button class="btn btn--sun btn--block js-bk" type="button"><span>${ev.price ? `${t('Reservar', 'Book')} · ${fmt(total())}` : t('Confirmar registro', 'Confirm RSVP')}</span></button>
          <p class="hint" style="margin:0">${t('El boleto llega a tu correo y WhatsApp. Cancelación gratis hasta 24 h antes.', 'Your ticket arrives by email and WhatsApp. Free cancellation up to 24 h before.')}</p>
        </div></div></div>`;
    initPh(bkDlg);
    $('.dlg__x', bkDlg).onclick = () => bkDlg.close();
    bkDlg.querySelectorAll('input[name=slot]').forEach((r) => r.addEventListener('change', () => (st.slot = r.value)));
    bkDlg.querySelectorAll('.qty button').forEach((b) => b.addEventListener('click', () => {
      st.n = Math.max(1, Math.min(Math.min(6, ev.left), st.n + +b.dataset.d));
      $('.qty output', bkDlg).textContent = st.n;
      if (ev.price) $('.js-bk span', bkDlg).textContent = `${t('Reservar', 'Book')} · ${fmt(total())}`;
    }));
    $('.js-bk', bkDlg).addEventListener('click', () => {
      const short = dt.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }), shortEn = dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!ev.price) { bkDlg.close(); window.lab.showToast(`<span>${t('¡Listo! Te esperamos', 'Done! See you there')} · ${short}</span>`); return; }
      bkDlg.close();
      addToCart({ id: ev.id, key: `ev-${ev.id}-${st.slot}`, name: ev.t, img: ev.img, price: ev.price, qty: st.n, digital: true, opts: { es: `${short} · ${st.slot}`, en: `${shortEn} · ${st.slot}` } });
    });
    bkDlg.showModal();
    d.body.classList.add('is-locked');
  }
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-book]'); if (b) openBooking(b.dataset.book); });

  /* ---------- ¿Abierto ahora? (hora de Baja Sur) ---------- */
  function bajaNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mazatlan', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const g = (k) => parts.find((p) => p.type === k).value;
    const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
    return { wd, h: (+g('hour') % 24) + +g('minute') / 60 };
  }
  const hh = (x) => { const h = Math.floor(x), m = Math.round((x - h) * 60); return `${h % 24}:${String(m).padStart(2, '0')}`; };
  function openState(place) {
    const H = LAB.hours[place], now = bajaNow(), today = H[now.wd];
    if (today && now.h >= today[0] && now.h < today[1]) return { open: true, txt: t(`Abierto · cierra ${hh(today[1])}`, `Open · closes ${hh(today[1])}`) };
    for (let i = 0; i < 7; i++) {
      const wd = (now.wd + i) % 7, h = H[wd];
      if (!h) continue;
      if (i === 0 && now.h < h[0]) return { open: false, txt: t(`Cerrado · abre hoy ${hh(h[0])}`, `Closed · opens today ${hh(h[0])}`) };
      if (i > 0) {
        const name = i === 1 ? t('mañana', 'tomorrow') : new Date(2026, 0, 4 + wd).toLocaleDateString(t('es-MX', 'en-US'), { weekday: 'long' });
        return { open: false, txt: t(`Cerrado · abre ${name} ${hh(h[0])}`, `Closed · opens ${name} ${hh(h[0])}`) };
      }
    }
    return { open: false, txt: t('Cerrado', 'Closed') };
  }
  function paintOpen() {
    $$('.js-open').forEach((el) => {
      const s = openState(el.dataset.place);
      el.querySelector('.dot-live').classList.toggle('off', !s.open);
      el.querySelector('span').textContent = s.txt;
    });
  }
  paintOpen(); setInterval(paintOpen, 60000);

  /* ---------- Contadores ---------- */
  const cIO = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; cIO.unobserve(e.target);
    const el = e.target, to = +el.dataset.to, from = to > 1000 && to < 2100 ? to - 30 : 0;
    if (RM) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1600;
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), v = from + (to - from) * (1 - Math.pow(1 - k, 4)); el.textContent = Math.round(v); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('.js-count').forEach((el) => cIO.observe(el));

  window.labShop = { card, byId, all, isOut, openProduct, renderEvents, openBooking, paintOpen, openState, roastName };
  d.addEventListener('lab:lang', paintOpen);
})();
