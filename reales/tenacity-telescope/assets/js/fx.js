/* Tenacity Telescope · movimiento de la interfaz: títulos que giran letra por letra,
   tarjetas que se inclinan con el cursor y la trayectoria de los pasos. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // títulos: cada letra gira hasta su lugar (el lector de pantalla lee el título completo)
  $$('.h2').forEach((h) => {
    const txt = h.textContent.trim(); let i = 0;
    const box = document.createElement('span'); box.setAttribute('aria-hidden', 'true'); box.className = 'giro__t';
    txt.split(/\s+/).forEach((w, k) => {
      if (k) box.append(' ');
      const ws = document.createElement('span'); ws.className = 'giro__w';
      for (const ch of w) { const c = document.createElement('span'); c.className = 'giro__c'; c.textContent = ch; c.style.setProperty('--i', i++); ws.append(c); }
      box.append(ws);
    });
    const sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = txt;
    h.replaceChildren(sr, box); h.classList.add('giro'); h.classList.remove('reveal');
    new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { h.classList.add('in'); o.disconnect(); } }, { rootMargin: '0px 0px -12% 0px' }).observe(h);
  });

  // inclinación 3D con brillo que sigue al cursor
  if (matchMedia('(pointer: fine)').matches) $$('.price, .ten, .form').forEach((el) => {
    el.classList.add('tilt');
    const k = el.matches('.form') ? 1.6 : 5;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--rx', ((.5 - y) * k).toFixed(2) + 'deg'); el.style.setProperty('--ry', ((x - .5) * k).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });

  // un cometa recorre los pasos conforme bajas
  const steps = document.querySelector('.colim .steps'), items = $$('li', steps);
  const head = document.createElement('i'); head.className = 'steps__cometa'; head.setAttribute('aria-hidden', 'true');
  const line = document.createElement('li'); line.className = 'steps__linea'; line.setAttribute('role', 'presentation'); line.setAttribute('aria-hidden', 'true'); line.append(head); steps.append(line);
  let tick = false;
  function go() {
    tick = false;
    const r = steps.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / r.height));
    steps.style.setProperty('--p', p.toFixed(4));
    items.forEach((li) => li.classList.toggle('on', li.offsetTop + 20 < p * r.height));
  }
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(go); } }, { passive: true });
  go();
})();
