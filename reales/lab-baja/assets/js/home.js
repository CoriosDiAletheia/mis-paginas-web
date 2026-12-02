/* LAB · Inicio: sol que tuesta, manifiesto, escenas fijadas, vinil, NFC. */
(() => {
  const { t, tx, $, $$, RM, FINE, initPh, initReveal, onReady } = window.lab;
  const S = window.labShop, LAB = window.LAB, d = document, root = d.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* =========================================================
     HERO · Granos que se tuestan bajo el sol
     ========================================================= */
  const hero = $('.hero'), cv = $('.hero__beans'), ctx = cv.getContext('2d');
  const glow = $('.hero__glow'), disc = $('.hero__disc');
  const meterI = $('.roast__bar i'), pctEl = $('.js-roast-pct'), crackEl = $('.js-crack');
  const artSun = $('.art__sun');
  const STOPS = [[0, [157, 176, 126]], [.28, [217, 194, 122]], [.5, [176, 122, 69]], [.72, [110, 68, 38]], [1, [58, 36, 22]]];
  const LEVELS = 28;
  let W = 0, H = 0, DPR = 1, beans = [], chaff = [], sprites = [];
  const sun = { x: 0, y: 0, tx: 0, ty: 0 };
  let lastPointer = -1e9, running = false, visible = true, crackT = 0, crackShown = 0, scrollBase = 0;

  const mix = (r) => {
    for (let i = 1; i < STOPS.length; i++) {
      if (r <= STOPS[i][0]) {
        const [a, ca] = STOPS[i - 1], [b, cb] = STOPS[i], k = (r - a) / (b - a);
        return ca.map((v, j) => Math.round(v + (cb[j] - v) * k));
      }
    }
    return STOPS[STOPS.length - 1][1];
  };
  function makeSprites() {
    sprites = [];
    for (let i = 0; i < LEVELS; i++) {
      const r = i / (LEVELS - 1), [cr, cg, cb] = mix(r);
      const c = d.createElement('canvas'); c.width = c.height = 96;
      const g = c.getContext('2d'); g.translate(48, 48);
      const rx = 34, ry = 24;
      // sombra
      g.fillStyle = 'rgba(40,24,8,.16)'; g.beginPath(); g.ellipse(3, 5, rx, ry, 0, 0, Math.PI * 2); g.fill();
      // cuerpo
      const grd = g.createLinearGradient(-rx, -ry, rx, ry);
      grd.addColorStop(0, `rgb(${Math.min(255, cr + 34)},${Math.min(255, cg + 30)},${Math.min(255, cb + 22)})`);
      grd.addColorStop(.55, `rgb(${cr},${cg},${cb})`);
      grd.addColorStop(1, `rgb(${cr * .72 | 0},${cg * .7 | 0},${cb * .7 | 0})`);
      g.fillStyle = grd; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.fill();
      // brillo (más aceitoso con tueste oscuro)
      g.fillStyle = `rgba(255,248,230,${.18 + r * .22})`; g.beginPath(); g.ellipse(-rx * .35, -ry * .45, rx * .38, ry * .2, -.25, 0, Math.PI * 2); g.fill();
      // hendidura
      g.strokeStyle = `rgba(${cr * .45 | 0},${cg * .4 | 0},${cb * .35 | 0},.95)`; g.lineWidth = 3.2; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-rx * .8, 2); g.bezierCurveTo(-rx * .3, -ry * .42, rx * .25, ry * .42, rx * .8, -2); g.stroke();
      g.strokeStyle = 'rgba(30,28,25,.55)'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); g.stroke();
      sprites.push(c);
    }
  }

  function layout() {
    const r = hero.getBoundingClientRect();
    W = r.width; H = r.height; DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = W * DPR | 0; cv.height = H * DPR | 0;
    const avoid = [$('.hero__copy'), $('.art'), $('.hero__cta'), $('.roast__in')].map((el) => { const b = el.getBoundingClientRect(); return { l: b.left - r.left - 18, t: b.top - r.top - 18, r: b.right - r.left + 18, b: b.bottom - r.top + 18, round: el.classList.contains('art') }; });
    const n = Math.round(clamp(W * H / (W < 700 ? 15000 : 13000), 26, 110));
    const old = beans; beans = [];
    let tries = 0;
    while (beans.length < n && tries++ < n * 40) {
      const s = (W < 700 ? 7 : 9) + Math.random() * (W < 700 ? 8 : 11);
      const x = Math.random() * W, y = H * .08 + Math.random() * H * .9;
      if (avoid.some((a) => {
        if (a.round) { const cx = (a.l + a.r) / 2, cy = (a.t + a.b) / 2, rr = (a.r - a.l) / 2 + s; return Math.hypot(x - cx, y - cy) < rr; }
        return x > a.l - s && x < a.r + s && y > a.t - s && y < a.b + s;
      })) continue;
      if (beans.some((b) => Math.hypot(b.x - x, b.y - y) < (b.s + s) * 1.25)) continue;
      const prev = old[beans.length];
      beans.push({ x, y, s, rot: Math.random() * Math.PI * 2, vr: (Math.random() - .5) * .25, r: prev ? prev.r : Math.random() * .06, pop: 0, cracked: prev ? prev.cracked : false, ph: Math.random() * 6.28 });
    }
    if (!sun.x) { sun.x = sun.tx = W * .72; sun.y = sun.ty = H * .3; }
  }

  function setPointer(e) {
    const r = hero.getBoundingClientRect();
    sun.tx = e.clientX - r.left; sun.ty = e.clientY - r.top;
    lastPointer = performance.now();
  }
  hero.addEventListener('pointermove', setPointer, { passive: true });
  hero.addEventListener('pointerdown', setPointer, { passive: true });
  hero.addEventListener('pointerenter', () => root.classList.add('in-hero'));
  hero.addEventListener('pointerleave', () => { root.classList.remove('in-hero'); lastPointer = performance.now() - 1500; });

  let tPrev = performance.now(), crackCount = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - tPrev) / 1000); tPrev = now;
    // Sol automático: arco lento si nadie lo mueve
    if (now - lastPointer > 2600) {
      const p = (now / 1000 * .045) % 1;
      sun.tx = W * (.08 + .84 * p); sun.ty = H * (.78 - .58 * Math.sin(Math.PI * p));
    }
    const k = RM ? 1 : 1 - Math.pow(.0009, dt);
    sun.x += (sun.tx - sun.x) * k; sun.y += (sun.ty - sun.y) * k;
    glow.style.transform = `translate3d(${sun.x}px,${sun.y}px,0)`;
    disc.style.transform = `translate3d(${sun.x}px,${sun.y}px,0)`;

    const R = Math.max(150, Math.min(W, H) * .3);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    let sum = 0;
    for (const b of beans) {
      const dx = b.x - sun.x, dy = b.y - sun.y, dist = Math.hypot(dx, dy);
      let heat = 0;
      if (dist < R) { heat = Math.pow(1 - dist / R, 1.4); b.r = Math.min(1, b.r + dt * .42 * heat); }
      if (b.r < scrollBase) b.r += (scrollBase - b.r) * .08;
      if (!b.cracked && b.r > .56) {
        b.cracked = true; b.pop = 1; crackCount++;
        for (let i = 0; i < 3; i++) chaff.push({ x: b.x, y: b.y, vx: (Math.random() - .5) * 40, vy: -30 - Math.random() * 40, life: 1, s: 1.5 + Math.random() * 2.5, rot: Math.random() * 6 });
        if (now - crackT > 900) { crackT = now; crackEl.classList.remove('is-on'); void crackEl.offsetWidth; crackEl.classList.add('is-on'); clearTimeout(crackShown); crackShown = setTimeout(() => crackEl.classList.remove('is-on'), 1600); }
      }
      b.pop *= Math.pow(.02, dt);
      b.rot += b.vr * dt;
      const shake = heat > .2 && !RM ? Math.sin(now / 40 + b.ph) * heat * 1.2 : 0;
      const sc = (b.s / 34) * (1 + b.pop * .4);
      const spr = sprites[Math.round(b.r * (LEVELS - 1))];
      ctx.save();
      ctx.translate(b.x + shake, b.y + (RM ? 0 : Math.sin(now / 1400 + b.ph) * 1.5));
      ctx.rotate(b.rot);
      ctx.scale(sc, sc);
      ctx.drawImage(spr, -48, -48);
      ctx.restore();
      sum += b.r;
    }
    // cascarilla
    for (let i = chaff.length - 1; i >= 0; i--) {
      const c = chaff[i];
      c.life -= dt * .9; if (c.life <= 0) { chaff.splice(i, 1); continue; }
      c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 8 * dt; c.rot += dt * 3;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
      ctx.fillStyle = `rgba(214,184,128,${c.life * .9})`;
      ctx.beginPath(); ctx.ellipse(0, 0, c.s * 1.6, c.s * .7, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    const avg = beans.length ? sum / beans.length : 0;
    meterI.style.setProperty('--x', `${avg * meterI.parentElement.clientWidth}px`);
    pctEl.textContent = Math.round(avg * 100) + '%';
    artSun.style.setProperty('--heat', clamp(avg * 1.4).toFixed(2));
    requestAnimationFrame(frame);
  }
  function start() { if (running || !visible || d.hidden) return; running = true; tPrev = performance.now(); requestAnimationFrame(frame); }
  function stop() { running = false; }

  makeSprites();
  onReady(() => { layout(); hero.classList.add('is-live'); start(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); }).observe(hero);
  d.addEventListener('visibilitychange', () => (d.hidden ? stop() : start()));
  let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(layout, 200); });
  d.fonts && d.fonts.ready.then(() => { if (running) layout(); });

  /* =========================================================
     Manifiesto: palabras que se encienden con el scroll
     ========================================================= */
  const man = $('.js-scrub');
  let manWords = [];
  function wrapMan() {
    const words = man.textContent.trim().split(/\s+/);
    man.innerHTML = words.map((w) => `<span class="sw">${w}</span>`).join(' ');
    manWords = $$('.sw', man);
  }
  wrapMan();
  d.addEventListener('lab:lang', () => { wrapMan(); onScroll(); });

  /* =========================================================
     Contenido dinámico
     ========================================================= */
  function renderDyn() {
    const feat = $('.js-featured');
    feat.innerHTML = ['oaxaca', 'guerrero', 'caloncho', 'coldbrew'].map((id) => S.card(S.byId(id))).join('');
    $$('.pcard', feat).forEach((c, i) => { c.setAttribute('data-reveal', ''); c.style.setProperty('--d', i * .08 + 's'); });
    initPh(feat); initReveal(feat);
    S.renderEvents($('.js-events'), LAB.events.slice(0, 3));
  }
  renderDyn();
  d.addEventListener('lab:lang', renderDyn);

  /* =========================================================
     Escenas con scroll
     ========================================================= */
  const jSec = $('.journey'), jTrack = $('.journey__track'), jPanels = $$('.jp'), jNum = $('.js-j-num'), jBar = $('.journey__bar');
  const curve = $('.curve'), curveMk = $('.curve__mk');
  const wSec = $('.window'), wPin = $('.window__pin');
  let ticking = false;

  function onScroll() {
    ticking = false;
    const vh = innerHeight, vw = innerWidth;
    // sol + tueste base
    scrollBase = clamp(scrollY / (hero.offsetHeight * .85)) * .92;

    // manifiesto
    const mr = man.getBoundingClientRect();
    if (mr.top < vh && mr.bottom > 0) {
      const p = clamp((vh * .82 - mr.top) / (mr.height + vh * .3));
      const on = Math.round(p * manWords.length);
      manWords.forEach((w, i) => w.classList.toggle('on', i < on));
    }

    if (!RM) {
      // del cerezo a tu taza
      const jr = jSec.getBoundingClientRect();
      if (jr.top < vh && jr.bottom > 0) {
        const p = clamp(-jr.top / (jr.height - vh));
        const max = jTrack.scrollWidth - vw;
        jTrack.style.transform = `translate3d(${-p * max}px,0,0)`;
        const idx = Math.min(3, Math.floor(p * 3.999));
        jNum.textContent = '0' + (idx + 1);
        jBar.style.setProperty('--p', p.toFixed(3));
        jPanels.forEach((pn, i) => pn.classList.toggle('is-on', Math.abs(p * 3 - i) < .7));
        const dr = clamp((p - .5) / .22);
        curve.style.setProperty('--draw', dr.toFixed(3));
        curveMk.classList.toggle('is-on', dr > .74);
      }
      // ventana redonda
      const wr = wSec.getBoundingClientRect();
      if (wr.top < vh && wr.bottom > 0) {
        const p = clamp(-wr.top / (wr.height - vh));
        const e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const r0 = Math.min(vw, vh) * .17, r1 = Math.hypot(vw, vh) / 2 + 20;
        wPin.style.setProperty('--r', `${r0 + (r1 - r0) * e}px`);
        wPin.style.setProperty('--p', p.toFixed(3));
      }
    } else {
      jPanels.forEach((pn) => pn.classList.add('is-on'));
      curve.style.setProperty('--draw', 1); curveMk.classList.add('is-on');
      wPin.style.setProperty('--p', 1);
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* =========================================================
     Vinil que gira (más rápido al hacer scroll)
     ========================================================= */
  const vinyl = $('.js-vinyl');
  let vOn = false, vAng = 0, vLastY = scrollY, vVel = 0;
  new IntersectionObserver(([e]) => { vOn = e.isIntersecting && !RM; if (vOn) requestAnimationFrame(spin); }).observe(vinyl);
  function spin() {
    if (!vOn) return;
    const dy = scrollY - vLastY; vLastY = scrollY;
    vVel += (Math.abs(dy) * .35 - vVel) * .1;
    vAng += .55 + vVel;
    vinyl.style.transform = `rotate(${vAng}deg)`;
    requestAnimationFrame(spin);
  }

  /* =========================================================
     NFC: toca y listo
     ========================================================= */
  const nfc = $('.nfc'), obj = $('.js-nfc-obj'), screen = $('.js-nfc-screen'), tabs = $$('.nfc__tabs [role=tab]');
  const nfcIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M8 7c2.5 3 2.5 7 0 10M11.5 5c3.5 4.2 3.5 9.8 0 14M15 3.5c4.5 5.3 4.5 11.7 0 17"/></svg>';
  const scenes = {
    mesa: () => ({
      obj: `<div class="tent"><small>Lab Centro</small><b>${t('Mesa', 'Table')} 7</b><span class="chip-nfc">${nfcIcon}</span><small>${t('Acerca tu teléfono', 'Tap your phone')}</small></div>`,
      scr: `<div class="scr__hd"><span>Lab Centro</span><span>${t('Mesa', 'Table')} 7</span></div>
        <h4>${t('¿Qué se te antoja?', 'What are you craving?')}</h4>
        <div><div class="scr__item"><span>Flat white</span><span>$70</span></div><div class="scr__item"><span>Cold brew tonic</span><span>$85</span></div><div class="scr__item"><span>Matcha latte</span><span>$80</span></div><div class="scr__item"><span>${t('Pan de masa madre', 'Sourdough toast')}</span><span>$165</span></div></div>
        <div class="scr__btn">${t('Pedir a la mesa', 'Order to table')} · 2</div>`
    }),
    bolsa: () => ({
      obj: '<div class="bag"></div>',
      scr: `<div class="scr__hd"><span>Oaxaca · ${t('Lote', 'Lot')} 14</span><span>NFC</span></div>
        <div class="scr__img" style="background-image:url(assets/img/u-cerezas-sm.webp)"></div>
        <h4>Sierra Sur, Oaxaca</h4>
        <div class="scr__notes"><span>Cacao</span><span>${t('Mandarina', 'Tangerine')}</span><span>Panela</span></div>
        <div class="scr__item"><span>${t('Tostado', 'Roasted')}</span><span>21·11·26</span></div>
        <div class="scr__btn scr__btn--sun">${t('Volver a pedir', 'Reorder')} · $360</div>`
    }),
    cowork: () => ({
      obj: '<div class="desk"></div>',
      scr: `<div class="scr__hd"><span>LAB Cowork</span><span>9:12</span></div>
        <h4>${t('Buenos días. Ya estás dentro.', 'Morning. You\'re checked in.')}</h4>
        <div class="scr__wifi">Wifi<b>LAB-surf-2015</b></div>
        <div class="scr__item"><span>${t('Escritorio', 'Desk')}</span><span>07</span></div>
        <div class="scr__item"><span>${t('Café incluido', 'Coffee included')}</span><span>1</span></div>
        <div class="scr__btn">${t('Canjear mi café', 'Redeem my coffee')}</div>`
    })
  };
  let nfcKey = 'mesa', nfcT1, nfcT2, nfcPlayed = false;
  function playNfc(k) {
    nfcKey = k;
    clearTimeout(nfcT1); clearTimeout(nfcT2);
    const sc = scenes[k]();
    nfc.classList.remove('is-tap');
    obj.innerHTML = sc.obj;
    screen.innerHTML = `<div class="scr scr--lock is-on"><div class="ring"><i></i></div><p style="margin:.8rem 0 0">${t('Acerca tu teléfono', 'Bring your phone close')}</p></div><div class="scr">${sc.scr}</div>`;
    const go = () => {
      nfc.classList.add('is-tap');
      nfcT2 = setTimeout(() => { const s = $$('.scr', screen); s[0].classList.remove('is-on'); s[1].classList.add('is-on'); }, RM ? 0 : 800);
    };
    RM ? go() : (nfcT1 = setTimeout(go, 350));
  }
  tabs.forEach((tb, i) => {
    tb.addEventListener('click', () => select(i));
    tb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); select((i + 1) % tabs.length, true); }
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); select((i - 1 + tabs.length) % tabs.length, true); }
    });
  });
  function select(i, focus) {
    tabs.forEach((tb, j) => { tb.setAttribute('aria-selected', i === j); tb.tabIndex = i === j ? 0 : -1; });
    if (focus) tabs[i].focus();
    playNfc(tabs[i].dataset.k);
  }
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !nfcPlayed) { nfcPlayed = true; playNfc('mesa'); } }, { threshold: .35 }).observe(nfc);
  playNfc('mesa'); nfc.classList.remove('is-tap'); clearTimeout(nfcT1);
  d.addEventListener('lab:lang', () => playNfc(nfcKey));
})();
