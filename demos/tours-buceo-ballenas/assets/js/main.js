/* Pelágica · Expediciones marinas · Los Cabos
   JS sin librerías: intro, scroll con inercia, hero de agua (WebGL), expediciones,
   escena del descenso, carta de navegación, calendario del mar y reserva con precio en vivo. */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const html = document.documentElement;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const lerp = (a, b, k) => a + (b - a) * k;
  const wait = (ms) => new Promise(r => setTimeout(r, ms));
  const easeOut = (k) => 1 - Math.pow(1 - k, 4);
  const easeInOut = (k) => (k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ''));
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const desk = window.matchMedia('(min-width: 960px)');
  const WA = '526241916867';
  const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
  const I18N = window.PELAGICA_I18N || { en: {} };
  let lang = html.lang === 'en' ? 'en' : 'es';
  const L = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? (o[lang] ?? o.es) : o);
  const usd = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const pad2 = (n) => String(n).padStart(2, '0');

  // Hora de Los Cabos
  const capeNow = () => {
    try { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Mazatlan' })); } catch (e) { return new Date(); }
  };
  const NOW = capeNow();
  const THIS_MONTH = NOW.getMonth();

  /* =====================================================
     Datos
     ===================================================== */
  const ALL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const MONTHS = {
    es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  };
  const MON = {
    es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  };
  const WD = { es: ['L', 'M', 'M', 'J', 'V', 'S', 'D'], en: ['M', 'T', 'W', 'T', 'F', 'S', 'S'] };
  const WD_LONG = {
    es: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  };
  const TEMP = [23, 22, 22, 22, 23, 25, 27, 28, 29, 28, 26, 24];
  const VIS = [12, 12, 13, 15, 18, 20, 24, 25, 25, 22, 18, 15];

  const TXT = {
    es: {
      zones: ['Superficie', 'Arrecife', 'Azul', 'Abisal'],
      today: 'Hoy en Cabo · {m}', peakNow: 'Temporada alta: {list}.', calmNow: 'Mar tranquilo, ideal para snorkel y buceo.',
      hintMouse: 'Pasa el cursor por el agua', hintTouch: 'Toca el agua', curWater: 'Toca el agua', curView: 'Ver', curExplore: 'Explorar',
      menuOpen: 'Abrir menú', menuClose: 'Cerrar menú', langLabel: 'EN', langAria: 'View the site in English',
      from: 'desde', usd: 'USD', hrs: 'h',
      allYear: 'Todo el año', inSeason: 'En temporada · hasta {m}', season: 'Temporada {a}–{b}',
      st: { peak: 'Temporada alta', in: 'Presente', out: 'Fuera de temporada' },
      vis: 'Visibilidad {v} m', and: ' y ',
      noteNorth: 'Viento del norte por las tardes: salimos temprano, cuando el mar está planchado.',
      noteHurr: 'Temporada de huracanes: revisamos el clima a diario y cambiamos tu fecha sin costo si hace falta.',
      noteCalm: 'Mar en calma y buena visibilidad: gran mes para meterse al agua.',
      bookTour: 'Reservar {t}',
      next: 'Continuar', send: 'Solicitar reserva',
      errTour: 'Elige una expedición para continuar.', errDate: 'Elige un día disponible en el calendario.', errTime: 'Elige una hora de salida.',
      errName: 'Escribe tu nombre completo para la lista de abordaje.', errEmail: 'Escribe un correo válido, por ejemplo ana@correo.com.', errPhone: 'Escribe tu WhatsApp con lada, al menos 10 dígitos.',
      adult: ['adulto', 'adultos'], kid: ['niño', 'niños'],
      linePrivate: 'Embarcación privada · hasta 8', linePark: 'Brazalete de parque · {n} × {p}',
      shared: 'Compartida', private: 'Privada', deposit: 'Anticipo 30 %: {v}', mxn: '≈ {v} MXN',
      incl: 'Incluido', perP: '/ persona', perG: '/ grupo',
      kidsNo: 'Edad mínima 12 años en esta expedición', kidsYes: '6 a 11 años · 30 % menos',
      maxNote: 'Máximo 8 personas por embarcación', privNote: 'Precio fijo por la embarcación, hasta 8 personas',
      dayFull: 'lleno', dayOff: 'fuera de temporada', dayFew: 'pocos lugares', dayNo: 'no disponible',
      timeFull: '{t}, lleno', noTimes: 'Elige primero un día.',
      doneTitle: 'Nos vemos en el muelle, {n}.',
      sum: { tour: 'Expedición', date: 'Fecha', group: 'Grupo', mode: 'Tipo', extras: 'Extras', total: 'Total', name: 'Nombre', contact: 'Contacto', hotel: 'Hotel', notes: 'Notas' },
      waIntro: 'Hola Pelágica, quiero reservar:', waGeneral: 'Hola Pelágica, quiero información sobre sus expediciones.',
      live: 'Total estimado: {v} dólares.', none: '—', at: 'a las',
      offWarn: 'Fuera de temporada · fechas desde {m}',
      factH: '{h} h', factGroup: 'Máx. 8 por bote', depth: 'Hasta {d}',
      coordO: 'O', boatFrom: 'Base: Marina Cabo San Lucas',
      pacific: 'OCÉANO PACÍFICO', cortez: 'MAR DE CORTÉS'
    },
    en: {
      zones: ['Surface', 'Reef', 'Blue', 'Abyss'],
      today: 'Today in Cabo · {m}', peakNow: 'Peak season: {list}.', calmNow: 'Calm seas, great for snorkeling and diving.',
      hintMouse: 'Move your cursor over the water', hintTouch: 'Tap the water', curWater: 'Touch the water', curView: 'View', curExplore: 'Explore',
      menuOpen: 'Open menu', menuClose: 'Close menu', langLabel: 'ES', langAria: 'Ver el sitio en español',
      from: 'from', usd: 'USD', hrs: 'h',
      allYear: 'Year-round', inSeason: 'In season · until {m}', season: 'Season {a}–{b}',
      st: { peak: 'Peak season', in: 'Around', out: 'Off season' },
      vis: 'Visibility {v} m', and: ' and ',
      noteNorth: 'Afternoon north winds: we leave early, while the sea is glassy.',
      noteHurr: 'Hurricane season: we check the weather daily and move your date for free if needed.',
      noteCalm: 'Calm seas and good visibility: a great month to get in the water.',
      bookTour: 'Book {t}',
      next: 'Continue', send: 'Request booking',
      errTour: 'Choose an expedition to continue.', errDate: 'Pick an available day on the calendar.', errTime: 'Choose a departure time.',
      errName: 'Enter your full name for the boarding list.', errEmail: 'Enter a valid email, for example ana@mail.com.', errPhone: 'Enter your WhatsApp with country code, at least 10 digits.',
      adult: ['adult', 'adults'], kid: ['child', 'children'],
      linePrivate: 'Private boat · up to 8', linePark: 'Park bracelet · {n} × {p}',
      shared: 'Shared', private: 'Private', deposit: '30% deposit: {v}', mxn: '≈ {v} MXN',
      incl: 'Included', perP: '/ person', perG: '/ group',
      kidsNo: 'Minimum age 12 for this expedition', kidsYes: 'Ages 6 to 11 · 30% off',
      maxNote: 'Maximum 8 people per boat', privNote: 'Flat price for the whole boat, up to 8 people',
      dayFull: 'full', dayOff: 'off season', dayFew: 'few spots left', dayNo: 'unavailable',
      timeFull: '{t}, full', noTimes: 'Pick a day first.',
      doneTitle: 'See you at the dock, {n}.',
      sum: { tour: 'Expedition', date: 'Date', group: 'Group', mode: 'Type', extras: 'Extras', total: 'Total', name: 'Name', contact: 'Contact', hotel: 'Hotel', notes: 'Notes' },
      waIntro: 'Hi Pelágica, I’d like to book:', waGeneral: 'Hi Pelágica, I’d like information about your expeditions.',
      live: 'Estimated total: {v} US dollars.', none: '—', at: 'at',
      offWarn: 'Off season · dates from {m}',
      factH: '{h} h', factGroup: 'Max. 8 per boat', depth: 'Down to {d}',
      coordO: 'W', boatFrom: 'Base: Cabo San Lucas Marina',
      pacific: 'PACIFIC OCEAN', cortez: 'SEA OF CORTEZ'
    }
  };
  const T = () => TXT[lang];

  const TOURS = [
    {
      id: 'ballenas', img: 't-ballenas', price: 110, priv: 780, hours: 2.5, depth: '0 m', kids: true, park: 0, incl: {},
      months: [11, 0, 1, 2, 3], peak: [0, 1, 2], times: ['7:00', '9:30', '12:00', '14:30'],
      name: { es: 'Ballenas jorobadas al amanecer', en: 'Humpback whales at sunrise' },
      sub: { es: 'Avistamiento con hidrófono y biólogo marino a bordo', en: 'Whale watching with a hydrophone and a marine biologist' },
      zone: { es: 'Corredor y Pacífico', en: 'Corridor & Pacific' },
      level: { es: 'Para todos · desde 6 años', en: 'All levels · ages 6+' },
      lead: { es: 'Salimos con la primera luz, cuando el mar está planchado y las ballenas más activas: saltos, coletazos y, con suerte, madres enseñando a nadar a sus crías a unos metros del bote.', en: 'We head out at first light, when the sea is glassy and the whales are most active: breaches, tail slaps and, with luck, mothers teaching their calves to swim a few meters from the boat.' },
      plan: [['6:45', 'Check-in en el Muelle 3 y café de olla', 'Check-in at Dock 3 with Mexican coffee'], ['7:00', 'Zarpamos rumbo al corredor', 'We set sail toward the corridor'], ['7:20', 'Primer avistamiento y escucha con hidrófono', 'First sighting and hydrophone listening'], ['9:00', 'Paso por El Arco y regreso', 'Past El Arco and back'], ['9:30', 'Llegada al muelle', 'Back at the dock']],
      inc: [['Biólogo marino y capitán certificado', 'Marine biologist and licensed captain'], ['Hidrófono para escuchar su canto', 'Hydrophone to hear them sing'], ['Café, pan dulce y fruta', 'Coffee, Mexican pastries and fruit'], ['Chalecos y seguro de pasajero', 'Life vests and passenger insurance']]
    },
    {
      id: 'velero', img: 't-velero', price: 95, priv: 690, hours: 2, depth: '0 m', kids: true, park: 0, incl: {},
      months: ALL, peak: [10, 11, 0, 1, 2, 3, 4], times: ['16:30', '17:00'],
      name: { es: 'El Arco en velero al atardecer', en: 'El Arco by sailboat at sunset' },
      sub: { es: 'Catamarán, mezcal y la luz más bonita del día', en: 'Catamaran, mezcal and the best light of the day' },
      zone: { es: 'Finisterra', en: 'Land’s End' },
      level: { es: 'Para todos', en: 'All levels' },
      lead: { es: 'Dos horas a vela alrededor de El Arco, la lobera y Playa del Amor mientras el sol cae sobre el Pacífico. Coctelería de autor, botanas del chef y silencio cuando se apaga el motor.', en: 'Two hours under sail around El Arco, the sea lion colony and Lover’s Beach as the sun drops into the Pacific. Craft cocktails, chef’s bites and silence once the engine goes off.' },
      plan: [['16:45', 'Abordaje en el Muelle 3', 'Boarding at Dock 3'], ['17:00', 'Velas arriba rumbo a El Arco', 'Sails up toward El Arco'], ['17:40', 'Lobera y Playa del Amor', 'Sea lion colony and Lover’s Beach'], ['18:20', 'Atardecer frente al Pacífico', 'Sunset over the Pacific'], ['19:00', 'Regreso a la marina', 'Back at the marina']],
      inc: [['Coctelería de autor y mezcal', 'Craft cocktails and mezcal'], ['Botanas del chef', 'Chef’s bites'], ['Capitán y tripulación bilingüe', 'Bilingual captain and crew'], ['Mantas para el regreso', 'Blankets for the ride back']]
    },
    {
      id: 'snorkel', img: 't-snorkel', price: 89, priv: 640, hours: 3.5, depth: '6 m', kids: true, park: 0, incl: {},
      months: ALL, peak: [4, 5, 6, 7, 8, 9, 10], times: ['8:45', '12:45'],
      name: { es: 'Snorkel en Santa María y Chileno', en: 'Snorkel at Santa María & Chileno' },
      sub: { es: 'Dos bahías protegidas, agua clara y peces tropicales', en: 'Two sheltered bays, clear water and tropical fish' },
      zone: { es: 'Corredor turístico', en: 'Tourist corridor' },
      level: { es: 'Para todos · desde 6 años', en: 'All levels · ages 6+' },
      lead: { es: 'Las dos bahías más protegidas del corredor, con arrecifes someros llenos de peces cirujano, ángel rey y tortugas. Perfecto para familias y para tu primera vez con visor.', en: 'The two most sheltered bays on the corridor, with shallow reefs full of surgeonfish, king angelfish and turtles. Perfect for families and first-timers.' },
      plan: [['8:45', 'Abordaje y ajuste de equipo', 'Boarding and gear fitting'], ['9:15', 'Primer snorkel en Santa María', 'First swim at Santa María'], ['10:30', 'Snack a bordo y traslado a Chileno', 'Snack on board, hop to Chileno'], ['11:00', 'Segundo snorkel', 'Second swim'], ['12:15', 'Regreso a la marina', 'Back at the marina']],
      inc: [['Visor, snorkel, aletas y traje corto', 'Mask, snorkel, fins and shorty wetsuit'], ['Guía en el agua con flotador', 'In-water guide with float'], ['Fruta, agua y snacks', 'Fruit, water and snacks'], ['Fotos de grupo bajo el agua', 'Underwater group photos']]
    },
    {
      id: 'pulmo', img: 't-pulmo', price: 235, priv: 1450, hours: 9, depth: '18 m', kids: false, park: 12, incl: { hotel: true, comida: true },
      months: ALL, peak: [6, 7, 8, 9, 10], times: ['6:30'],
      name: { es: 'Buceo en Cabo Pulmo', en: 'Diving Cabo Pulmo' },
      sub: { es: 'Dos inmersiones en el único arrecife de coral duro del Golfo', en: 'Two dives on the Gulf’s only hard-coral reef' },
      zone: { es: 'Parque Nacional Cabo Pulmo', en: 'Cabo Pulmo National Park' },
      level: { es: 'Requiere certificación Open Water', en: 'Open Water certification required' },
      lead: { es: 'El arrecife que volvió a la vida: tornados de jureles, lobos marinos, tiburones toro en temporada y visibilidad de hasta 30 metros. Día completo con transporte, dos tanques y comida en el pueblo.', en: 'The reef that came back to life: tornadoes of jacks, sea lions, bull sharks in season and up to 30 meters of visibility. A full day with transport, two tanks and lunch in the village.' },
      plan: [['6:30', 'Recogida en tu hotel', 'Hotel pickup'], ['8:15', 'Llegada a Cabo Pulmo y briefing', 'Arrival in Cabo Pulmo and briefing'], ['9:00', 'Primera inmersión · El Bajo', 'First dive · El Bajo'], ['11:00', 'Segunda inmersión · Los Morros', 'Second dive · Los Morros'], ['13:00', 'Comida en el pueblo', 'Lunch in the village'], ['15:30', 'Regreso a Los Cabos', 'Drive back to Los Cabos']],
      inc: [['Transporte redondo desde tu hotel', 'Round-trip hotel transport'], ['Dos tanques, plomos y guía PADI', 'Two tanks, weights and PADI guide'], ['Comida y bebidas', 'Lunch and drinks'], ['Brazalete del parque nacional', 'National park bracelet']]
    },
    {
      id: 'tiburon', img: 't-tiburon', price: 265, priv: 1690, hours: 12, depth: '2 m', kids: true, park: 12, incl: { hotel: true, comida: true },
      months: [9, 10, 11, 0, 1, 2, 3], peak: [10, 11, 0, 1], times: ['6:00'],
      name: { es: 'Tiburón ballena en La Paz', en: 'Whale sharks in La Paz' },
      sub: { es: 'Nado responsable con el pez más grande del mundo', en: 'A responsible swim with the world’s biggest fish' },
      zone: { es: 'Bahía de La Paz', en: 'La Paz Bay' },
      level: { es: 'Saber nadar · desde 6 años', en: 'Swimmers · ages 6+' },
      lead: { es: 'Nadamos junto a tiburones ballena juveniles que llegan a alimentarse de plancton a la bahía. Grupos pequeños, turnos regulados y un día completo que termina en Playa Balandra.', en: 'We swim alongside juvenile whale sharks that come to feed on plankton in the bay. Small groups, regulated turns and a full day that ends at Balandra beach.' },
      plan: [['6:00', 'Recogida en tu hotel', 'Hotel pickup'], ['8:30', 'Llegada a La Paz y abordaje', 'Arrival in La Paz and boarding'], ['9:15', 'Nado con tiburón ballena', 'Whale shark swim'], ['12:00', 'Playa Balandra', 'Balandra beach'], ['14:00', 'Comida frente al malecón', 'Lunch on the malecón'], ['18:00', 'Regreso a Los Cabos', 'Back in Los Cabos']],
      inc: [['Transporte redondo desde tu hotel', 'Round-trip hotel transport'], ['Equipo de snorkel y neopreno', 'Snorkel gear and wetsuit'], ['Comida y bebidas', 'Lunch and drinks'], ['Brazalete de área protegida', 'Protected area bracelet']]
    },
    {
      id: 'lobos', img: 't-lobos', price: 245, priv: 1590, hours: 12, depth: '5 m', kids: true, park: 12, incl: { hotel: true, comida: true },
      months: ALL, peak: [9, 10, 11, 0, 1, 2, 3, 4], times: ['6:00'],
      name: { es: 'Lobos marinos en Espíritu Santo', en: 'Sea lions at Espíritu Santo' },
      sub: { es: 'Snorkel con la colonia de Los Islotes, patrimonio de la UNESCO', en: 'Snorkel with the Los Islotes colony, a UNESCO World Heritage site' },
      zone: { es: 'Isla Espíritu Santo', en: 'Espíritu Santo Island' },
      level: { es: 'Saber nadar · desde 6 años', en: 'Swimmers · ages 6+' },
      lead: { es: 'Los cachorros de lobo marino se acercan a jugar con tus aletas. Navegamos entre acantilados rojos y playas turquesa, y comemos en una playa del archipiélago.', en: 'Sea lion pups swim up to play with your fins. We sail past red cliffs and turquoise beaches, and have lunch on one of the archipelago’s beaches.' },
      plan: [['6:00', 'Recogida en tu hotel', 'Hotel pickup'], ['8:30', 'Zarpamos desde La Paz', 'Depart from La Paz'], ['10:00', 'Snorkel con lobos marinos', 'Snorkel with sea lions'], ['12:30', 'Comida en Ensenada Grande', 'Lunch at Ensenada Grande'], ['15:00', 'Regreso a La Paz', 'Back to La Paz'], ['18:00', 'Llegada a Los Cabos', 'Arrival in Los Cabos']],
      inc: [['Transporte redondo desde tu hotel', 'Round-trip hotel transport'], ['Equipo de snorkel y neopreno', 'Snorkel gear and wetsuit'], ['Comida en la playa', 'Lunch on the beach'], ['Brazalete del parque nacional', 'National park bracelet']]
    }
  ];
  const tourById = (id) => TOURS.find(t => t.id === id);
  const inSeason = (t, m) => t.months.includes(m);

  const EXTRAS = [
    { id: 'fotos', price: 65, per: 'g', name: { es: 'Fotógrafo submarino', en: 'Underwater photographer' }, sub: { es: 'Galería privada esa misma noche', en: 'Private gallery the same night' } },
    { id: 'hotel', price: 18, per: 'p', name: { es: 'Transporte desde tu hotel', en: 'Hotel pickup' }, sub: { es: 'Ida y vuelta, camioneta con A/C', en: 'Round trip, A/C van' } },
    { id: 'comida', price: 32, per: 'p', name: { es: 'Almuerzo de chef a bordo', en: 'Chef’s lunch on board' }, sub: { es: 'Ceviche, tacos de pescado y bebidas', en: 'Ceviche, fish tacos and drinks' } },
    { id: 'gopro', price: 35, per: 'g', name: { es: 'GoPro con estabilizador', en: 'GoPro with stabilizer' }, sub: { es: 'Memoria incluida, te la llevas', en: 'Memory card included, yours to keep' } }
  ];

  const SPECIES = [
    { id: 'jorobada', c: '#ff8a6b', months: [11, 0, 1, 2, 3], peak: [0, 1, 2], tour: 'ballenas', name: { es: 'Ballena jorobada', en: 'Humpback whale' }, where: { es: 'Todo el corredor', en: 'Along the corridor' } },
    { id: 'tiburon', c: '#6fd6cf', months: [9, 10, 11, 0, 1, 2, 3], peak: [10, 11, 0, 1], tour: 'tiburon', name: { es: 'Tiburón ballena', en: 'Whale shark' }, where: { es: 'Bahía de La Paz', en: 'La Paz Bay' } },
    { id: 'lobos', c: '#e9c46a', months: ALL, peak: [9, 10, 11, 0, 1, 2, 3, 4], tour: 'lobos', name: { es: 'Lobo marino', en: 'Sea lion' }, where: { es: 'Los Islotes', en: 'Los Islotes' } },
    { id: 'mobula', c: '#b4aefc', months: [4, 5, 6], peak: [5], tour: 'snorkel', name: { es: 'Mantas mobula', en: 'Mobula rays' }, where: { es: 'Corredor y Cabo Pulmo', en: 'Corridor & Cabo Pulmo' } },
    { id: 'jurel', c: '#8fc8ff', months: ALL, peak: [6, 7, 8, 9, 10], tour: 'pulmo', name: { es: 'Cardumen de jureles', en: 'Schools of jacks' }, where: { es: 'Cabo Pulmo', en: 'Cabo Pulmo' } },
    { id: 'tortuga', c: '#9be7a8', months: [7, 8, 9, 10, 11], peak: [9, 10], tour: null, name: { es: 'Tortugas recién nacidas', en: 'Turtle hatchlings' }, where: { es: 'Playas de Todos Santos', en: 'Todos Santos beaches' } }
  ];
  const spStatus = (s, m) => (s.peak.includes(m) ? 'peak' : s.months.includes(m) ? 'in' : 'out');

  const SPOTS = [
    { id: 'arco', tour: 'velero', lon: -109.902, lat: 22.858, img: 't-velero', left: true, route: 'sea', short: { es: 'El Arco', en: 'El Arco' },
      name: { es: 'El Arco y Playa del Amor', en: 'El Arco & Lover’s Beach' },
      desc: { es: 'La postal de Los Cabos, donde el Pacífico y el Mar de Cortés se encuentran. Lobera, Playa del Amor y un cañón submarino a pocos metros de la arena.', en: 'The postcard of Los Cabos, where the Pacific meets the Sea of Cortez. A sea lion colony, Lover’s Beach and an underwater canyon a few meters from the sand.' },
      time: { es: '10 min en lancha', en: '10 min by boat' }, best: { es: 'Todo el año', en: 'Year-round' },
      path: [[-109.912, 22.886], [-109.9, 22.874], [-109.902, 22.858]] },
    { id: 'santamaria', tour: 'snorkel', lon: -109.78, lat: 22.975, img: 't-snorkel', route: 'sea', short: { es: 'Snorkel', en: 'Snorkel' },
      name: { es: 'Bahía Santa María', en: 'Santa María Bay' },
      desc: { es: 'Bahía en forma de herradura, protegida del oleaje y con arrecife a poca profundidad. Agua clara casi todo el año.', en: 'A horseshoe bay sheltered from the swell, with a shallow reef. Clear water almost all year.' },
      time: { es: '25 min en lancha', en: '25 min by boat' }, best: { es: 'May–nov', en: 'May–Nov' },
      path: [[-109.912, 22.886], [-109.88, 22.866], [-109.84, 22.9], [-109.8, 22.945], [-109.78, 22.975]] },
    { id: 'ballenas', tour: 'ballenas', lon: -109.61, lat: 22.875, img: 't-ballenas', left: true, route: 'sea', short: { es: 'Ballenas', en: 'Whales' },
      name: { es: 'Corredor de ballenas', en: 'Whale corridor' },
      desc: { es: 'Frente al corredor, entre Cabo San Lucas y San José del Cabo, las jorobadas pasan el invierno. Las encontramos a minutos de la marina.', en: 'Off the corridor, between Cabo San Lucas and San José del Cabo, humpbacks spend the winter. We find them minutes from the marina.' },
      time: { es: '15–40 min en lancha', en: '15–40 min by boat' }, best: { es: 'Dic–abr', en: 'Dec–Apr' },
      path: [[-109.912, 22.886], [-109.88, 22.862], [-109.8, 22.848], [-109.7, 22.856], [-109.61, 22.875]] },
    { id: 'pulmo', tour: 'pulmo', lon: -109.425, lat: 23.44, img: 't-pulmo', left: true, route: 'land', short: { es: 'Buceo · Cabo Pulmo', en: 'Diving · Cabo Pulmo' },
      name: { es: 'Cabo Pulmo', en: 'Cabo Pulmo' },
      desc: { es: 'Un arrecife de 20,000 años y parque nacional desde 1995. Uno de los casos de recuperación marina más exitosos del mundo.', en: 'A 20,000-year-old reef and a national park since 1995. One of the most successful marine recoveries in the world.' },
      time: { es: '1 h 45 por carretera', en: '1 h 45 by road' }, best: { es: 'Jul–nov', en: 'Jul–Nov' },
      path: [[-109.912, 22.886], [-109.92, 22.91], [-109.75, 23.02], [-109.7, 23.1], [-109.62, 23.3], [-109.5, 23.42], [-109.425, 23.44]] },
    { id: 'lapaz', tour: 'tiburon', lon: -110.43, lat: 24.21, img: 't-tiburon', left: true, route: 'land', short: { es: 'Tiburón ballena', en: 'Whale sharks' },
      name: { es: 'Bahía de La Paz', en: 'La Paz Bay' },
      desc: { es: 'Cada otoño, tiburones ballena juveniles llegan a alimentarse a la bahía. Nado regulado en grupos pequeños.', en: 'Every autumn, juvenile whale sharks arrive to feed in the bay. Regulated swims in small groups.' },
      time: { es: '2 h 15 por carretera', en: '2 h 15 by road' }, best: { es: 'Oct–abr', en: 'Oct–Apr' },
      path: [[-109.912, 22.886], [-109.98, 22.95], [-110.05, 23.05], [-110.15, 23.3], [-110.21, 23.45], [-110.28, 23.7], [-110.32, 24.0], [-110.31, 24.14]],
      sea: [[-110.31, 24.14], [-110.37, 24.18], [-110.43, 24.21]] },
    { id: 'islotes', tour: 'lobos', lon: -110.39, lat: 24.615, img: 't-lobos', route: 'land', short: { es: 'Lobos marinos', en: 'Sea lions' },
      name: { es: 'Los Islotes · Espíritu Santo', en: 'Los Islotes · Espíritu Santo' },
      desc: { es: 'Colonia de cientos de lobos marinos en el extremo norte del archipiélago Espíritu Santo, patrimonio natural de la UNESCO.', en: 'A colony of hundreds of sea lions at the northern tip of the Espíritu Santo archipelago, a UNESCO natural heritage site.' },
      time: { es: '2 h 15 + 1 h 30 en lancha', en: '2 h 15 + 1 h 30 by boat' }, best: { es: 'Todo el año', en: 'Year-round' },
      path: [[-109.912, 22.886], [-109.98, 22.95], [-110.05, 23.05], [-110.15, 23.3], [-110.21, 23.45], [-110.28, 23.7], [-110.32, 24.0], [-110.31, 24.14]],
      sea: [[-110.31, 24.14], [-110.37, 24.2], [-110.44, 24.36], [-110.45, 24.5], [-110.42, 24.6], [-110.39, 24.615]] }
  ];

  /* =====================================================
     Imágenes: precarga anticipada + aparecen ya decodificadas
     ===================================================== */
  function fadeIn(img) {
    const done = () => img.classList.add('is-loaded');
    if (img.complete && img.naturalWidth) return done();
    img.addEventListener('load', () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(done), { once: true });
    img.addEventListener('error', done, { once: true });
  }
  const preObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.loading = 'eager';
      preObs.unobserve(en.target);
    });
  }, { rootMargin: '160% 100% 160% 100%' });
  const watchImg = (img) => {
    if (img.hasAttribute('data-fade')) fadeIn(img);
    if (img.loading === 'lazy') preObs.observe(img);
  };
  $$('img').forEach(watchImg);
  const imgFor = (name, big) => `assets/img/${name}-${big ? '1000x1250' : '600x750'}.webp`;

  /* =====================================================
     Textos: idioma, títulos palabra por palabra, manifiesto
     ===================================================== */
  function splitWords(el) {
    let i = 0;
    $$('em, strong', el).forEach(em => {
      const t = em.nextSibling;
      if (!t || t.nodeType !== 3) return;
      const m = t.textContent.match(/^[^\s]+/);
      if (!m) return;
      const nw = document.createElement('span');
      nw.style.whiteSpace = 'nowrap';
      em.parentNode.insertBefore(nw, em);
      nw.appendChild(em);
      nw.appendChild(document.createTextNode(m[0]));
      t.textContent = t.textContent.slice(m[0].length);
    });
    const walk = (node) => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const outer = document.createElement('span');
            const inner = document.createElement('span');
            outer.className = 'wm';
            outer.setAttribute('aria-hidden', 'true');
            inner.textContent = part;
            inner.style.setProperty('--wi', i++);
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  }
  const wordEls = $$('[data-reveal="words"]');
  const prepWords = (el) => {
    el.setAttribute('aria-label', el.textContent.trim().replace(/\s+/g, ' '));
    splitWords(el);
  };

  const scrub = $('[data-scrub]');
  let scrubWords = [], scrubOn = -1;
  function prepScrub() {
    if (!scrub || reduceMotion.matches) return;
    const words = scrub.textContent.trim().split(/\s+/);
    scrub.setAttribute('aria-label', words.join(' '));
    scrub.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${esc(w)}</span>`).join(' ');
    scrub.classList.add('scrub');
    scrubWords = $$('.w', scrub);
    scrubOn = -1;
  }

  const i18nEls = $$('[data-i18n]');
  const esHTML = new Map(i18nEls.map(el => [el, el.innerHTML.trim()]));
  const attrEls = $$('[data-i18n-attr]');
  const esAttr = new Map(attrEls.map(el => {
    const m = {};
    el.dataset.i18nAttr.split(';').forEach(pair => { const [a, k] = pair.split(':'); m[a] = { key: k, es: el.getAttribute(a) }; });
    return [el, m];
  }));
  const esTitle = document.title;
  const metaDesc = $('meta[name="description"]');
  const esDesc = metaDesc.content;
  const langHooks = [];

  function applyLang(first) {
    html.lang = lang;
    document.title = lang === 'en' ? (I18N.en['meta.title'] || esTitle) : esTitle;
    metaDesc.content = lang === 'en' ? (I18N.en['meta.desc'] || esDesc) : esDesc;
    i18nEls.forEach(el => {
      const es = esHTML.get(el);
      const v = lang === 'en' ? (I18N.en[el.dataset.i18n] ?? es) : es;
      if (!first || lang === 'en') el.innerHTML = v;
    });
    attrEls.forEach(el => {
      const m = esAttr.get(el);
      Object.keys(m).forEach(a => el.setAttribute(a, lang === 'en' ? (I18N.en[m[a].key] ?? m[a].es) : m[a].es));
    });
    wordEls.forEach(prepWords);
    prepScrub();
    if (!first) langHooks.forEach(fn => fn());
  }
  applyLang(true);

  /* =====================================================
     Intro: subes de 40 m a la superficie
     ===================================================== */
  const hero = $('[data-hero]');
  const heroTitle = $('[data-hero-title]');
  const heroImg = $('[data-hero-img]');
  const heroIn = () => { hero.classList.add('is-in'); heroTitle.classList.add('is-in'); };
  if (html.classList.contains('is-intro')) {
    const t0 = performance.now();
    const depthEl = $('[data-intro-depth]');
    const count = (now) => {
      const k = clamp((now - t0 - 200) / 1700, 0, 1);
      depthEl.textContent = pad2(Math.round(40 * (1 - easeOut(k))));
      if (k < 1 && html.classList.contains('is-intro')) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
    const heroReady = new Promise(res => {
      if (heroImg.complete && heroImg.naturalWidth) return res();
      heroImg.addEventListener('load', res, { once: true });
      heroImg.addEventListener('error', res, { once: true });
    });
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    let ended = false;
    const endIntro = () => {
      if (ended) return;
      ended = true;
      depthEl.textContent = '00';
      html.classList.add('intro-out');
      html.classList.remove('is-intro');
      try { sessionStorage.setItem('pelagica-intro', '1'); } catch (e) { /* sin almacenamiento */ }
      setTimeout(heroIn, 380);
      setTimeout(() => html.classList.remove('intro-out'), 1400);
    };
    Promise.race([Promise.all([heroReady, fontsReady]), wait(3600)])
      .then(() => setTimeout(endIntro, Math.max(0, 2150 - (performance.now() - t0))));
    $('[data-intro]').addEventListener('click', endIntro);
  } else {
    requestAnimationFrame(() => requestAnimationFrame(heroIn));
  }

  /* =====================================================
     Scroll con inercia (solo mouse/trackpad)
     ===================================================== */
  const sheet = $('[data-sheet]');
  const locked = () => document.body.classList.contains('menu-open') || html.classList.contains('is-intro') || sheet.open;
  const smoothScroll = (() => {
    if (!finePointer.matches || reduceMotion.matches) return null;
    html.classList.add('smooth');
    let target = window.scrollY, current = target, raf = 0, last = 0, tween = null;
    const maxY = () => html.scrollHeight - window.innerHeight;
    const scrollable = (el) => {
      for (let n = el; n && n !== document.body && n !== html; n = n.parentElement) {
        if (n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1) {
          const cs = getComputedStyle(n);
          if (/(auto|scroll)/.test(cs.overflowY + cs.overflowX)) return true;
        }
      }
      return false;
    };
    function step(now) {
      const dt = Math.min(64, now - (last || now));
      last = now;
      if (tween) {
        const k = Math.min(1, (now - tween.t0) / tween.d);
        current = tween.from + (tween.to - tween.from) * easeInOut(k);
        target = current;
        if (k >= 1) tween = null;
      } else {
        const f = 1 - Math.pow(1 - 0.085, dt / 16.67);
        current += (target - current) * f;
        if (Math.abs(target - current) < 0.5) current = target;
      }
      window.scrollTo(0, current);
      if (!tween && current === target) { raf = 0; last = 0; return; }
      raf = requestAnimationFrame(step);
    }
    const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(step); } };
    window.addEventListener('wheel', e => {
      if (e.ctrlKey || locked()) return;
      if (e.target instanceof Element && scrollable(e.target)) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      e.preventDefault();
      if (!raf) target = current = window.scrollY;
      tween = null;
      const dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY;
      target = clamp(target + dy, 0, maxY());
      run();
    }, { passive: false });
    window.addEventListener('scroll', () => { if (!raf) target = current = window.scrollY; }, { passive: true });
    return {
      to(y) {
        const from = window.scrollY;
        const to = clamp(y, 0, maxY());
        tween = { from, to, t0: performance.now(), d: Math.min(2400, 700 + Math.abs(to - from) * 0.16) };
        current = from;
        run();
      }
    };
  })();
  const scrollToY = (y) => {
    if (smoothScroll) smoothScroll.to(y);
    else window.scrollTo({ top: y, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  };
  const nav = $('[data-nav]');
  const navH = () => nav.offsetHeight;
  const yOf = (el) => (el === hero ? 0 : el.getBoundingClientRect().top + window.scrollY - navH() + 1);

  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    let dest = target;
    // Saltar la escena: llegamos al final del descenso
    if (id === '#mapa' && a.closest('[data-dive]')) dest = target;
    if (id === '#reservar' && !desk.matches) dest = $('[data-booker]');
    scrollToY(yOf(dest));
    try { history.replaceState(null, '', id); } catch (err) { /* sin historial */ }
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* =====================================================
     Navegación, menú e idioma
     ===================================================== */
  const menu = $('[data-menu]');
  const burger = $('[data-menu-toggle]');
  const burgerLabel = $('[data-burger-label]');
  let menuOpen = false;
  function setMenu(open) {
    menuOpen = open;
    burger.setAttribute('aria-expanded', String(open));
    burgerLabel.textContent = open ? T().menuClose : T().menuOpen;
    document.body.classList.toggle('menu-open', open);
    nav.classList.toggle('is-menu', open);
    if (open) {
      menu.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('is-open')));
      const first = $('a', menu);
      if (first) setTimeout(() => first.focus({ preventScroll: true }), 320);
    } else {
      menu.classList.remove('is-open');
      const done = () => { if (!menuOpen) menu.hidden = true; };
      reduceMotion.matches ? done() : setTimeout(done, 850);
    }
  }
  burger.addEventListener('click', () => setMenu(!menuOpen));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen) { setMenu(false); burger.focus(); } });
  window.matchMedia('(min-width: 1180px)').addEventListener('change', e => { if (e.matches && menuOpen) setMenu(false); });

  const navLinks = $$('.nav__links a');
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      const href = '#' + en.target.id;
      if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === href));
      else navLinks.forEach(a => { if (a.getAttribute('href') === href) a.classList.remove('is-current'); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const s = $(a.getAttribute('href')); if (s) secObs.observe(s); });

  const langBtn = $('[data-lang-toggle]');
  function setLangUI() {
    $('[data-lang-label]', langBtn).textContent = T().langLabel;
    langBtn.setAttribute('aria-label', T().langAria);
    langBtn.setAttribute('lang', lang === 'es' ? 'en' : 'es');
    burgerLabel.textContent = menuOpen ? T().menuClose : T().menuOpen;
    $('[data-wa-general]').href = waLink(T().waGeneral);
  }
  setLangUI();
  langBtn.addEventListener('click', () => {
    lang = lang === 'es' ? 'en' : 'es';
    try { localStorage.setItem('pelagica-lang', lang); } catch (e) { /* nada */ }
    applyLang(false);
    setLangUI();
    layout();
  });
  $('[data-year]').textContent = String(NOW.getFullYear());

  /* =====================================================
     Revelados al entrar en pantalla
     ===================================================== */
  const onReveal = new Map();
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const go = () => { el.classList.add('is-in'); const cb = onReveal.get(el); if (cb) cb(); };
      if (el.dataset.reveal === 'rise') {
        const img = $('img', el);
        if (img && !(img.complete && img.naturalWidth)) {
          img.loading = 'eager';
          Promise.race([img.decode ? img.decode().catch(() => {}) : wait(300), wait(1100)]).then(go);
        } else go();
      } else go();
      revObs.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  $$('[data-reveal]').forEach(el => revObs.observe(el));

  $$('[data-count]').forEach(el => {
    const holder = el.closest('[data-reveal]') || el;
    const to = parseFloat(el.dataset.count);
    if (reduceMotion.matches) return;
    el.textContent = '0';
    onReveal.set(holder, () => {
      const t0 = performance.now(), d = 1800;
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / d);
        el.textContent = String(Math.round(to * easeOut(k)));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  });

  /* =====================================================
     HERO: la línea del agua
     ===================================================== */
  const stage = $('.hero__stage', hero);
  const heroCopy = $('[data-hero-copy]');
  const heroUnder = $('[data-hero-under]');
  const heroFade = $('[data-hero-fade]');
  const hint = $('[data-hint]');
  const portrait = () => window.innerWidth <= window.innerHeight;
  let water = null;
  const setHint = () => { hint.textContent = finePointer.matches ? T().hintMouse : T().hintTouch; stage.dataset.cursor = T().curWater; };
  setHint();
  langHooks.push(setHint);

  if (!reduceMotion.matches && window.PelagicaWater) {
    const canvas = $('[data-water]');
    water = window.PelagicaWater(canvas, {
      // Mismo recorte que el <picture> del hero: vertical si la pantalla no es apaisada
      pick: (w, h) => {
        if (w <= h) return { key: 'p', above: 'assets/img/hero-800x1400.webp', below: 'assets/img/d-surface-800x1200.webp', imgLine: .762 };
        const big = w * (window.devicePixelRatio || 1) > 1400;
        return { key: big ? 'l2' : 'l1', above: `assets/img/hero-${big ? '2000x1250' : '1200x750'}.webp`, below: 'assets/img/d-surface-1600x1000.webp', imgLine: .79 };
      },
      maxDpr: window.innerWidth < 760 ? 1 : 1.5,
      onLost: () => { html.classList.remove('is-gl'); hero.classList.remove('is-pinned'); water = null; layout(); }
    });
    if (water) {
      hero.classList.add('is-pinned');
      water.ready.then(() => {
        html.classList.add('is-gl');
        layout();
      }).catch(() => { water = null; hero.classList.remove('is-pinned'); layout(); });
      // Ondas con el cursor y el dedo
      let lastRip = 0, lx = -999, ly = -999;
      const local = (e) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      const hideHint = () => hint.classList.add('is-gone');
      stage.addEventListener('pointermove', e => {
        if (!water || e.pointerType !== 'mouse') return;
        const now = performance.now();
        const [x, y] = local(e);
        if (now - lastRip < 70 || Math.hypot(x - lx, y - ly) < 26) return;
        lastRip = now; lx = x; ly = y;
        water.ripple(x, y, .3, true);
        if (y > water.line * stage.offsetHeight) hideHint();
      });
      stage.addEventListener('pointerdown', e => {
        if (!water || e.target.closest('a, button')) return;
        const [x, y] = local(e);
        water.ripple(x, y, 1, true);
        hideHint();
      });
    }
  }

  // "Hoy en Cabo"
  function renderToday() {
    const m = THIS_MONTH;
    $('[data-today-title]').textContent = fill(T().today, { m: MONTHS[lang][m] });
    $('[data-today-temp]').textContent = `${TEMP[m]} °C`;
    $('[data-today-vis]').textContent = `${VIS[m]} m`;
    const peaks = SPECIES.filter(s => spStatus(s, m) === 'peak').slice(0, 2).map(s => L(s.name).toLowerCase());
    $('[data-today-season]').textContent = peaks.length ? fill(T().peakNow, { list: peaks.join(T().and) }) : T().calmNow;
  }
  renderToday();
  langHooks.push(renderToday);

  /* =====================================================
     Expediciones
     ===================================================== */
  const toursList = $('[data-tours]');
  const seasonTag = (t) => {
    if (t.months.length === 12) return `<span class="tag">${T().allYear}</span>`;
    const first = t.months[0], lastM = t.months[t.months.length - 1];
    if (inSeason(t, THIS_MONTH)) return `<span class="tag tag--on">${fill(T().inSeason, { m: MON[lang][lastM] })}</span>`;
    return `<span class="tag">${fill(T().season, { a: MON[lang][first], b: MON[lang][lastM] })}</span>`;
  };
  function renderTours() {
    toursList.innerHTML = TOURS.map((t, i) => `
      <li class="tour">
        <button class="tour__btn" type="button" data-tour="${t.id}" data-cursor="${esc(T().curView)}" aria-haspopup="dialog">
          <span class="tour__img lq lq-${t.img}"><img src="${imgFor(t.img)}" width="600" height="750" loading="lazy" decoding="async" data-fade alt=""></span>
          <span class="tour__num">${pad2(i + 1)}</span>
          <span class="tour__main"><span class="tour__name">${esc(L(t.name))}</span><span class="tour__sub">${esc(L(t.sub))}</span></span>
          <span class="tour__meta"><span>${String(t.hours).replace('.', lang === 'es' ? ',' : '.')} h</span><span>${esc(L(t.zone))}</span></span>
          <span class="tour__tag">${seasonTag(t)}</span>
          <span class="tour__price">${T().from} <b>${usd(t.price)}</b>${T().usd}</span>
          <span class="tour__go" aria-hidden="true"><svg><use href="#i-arrow"/></svg></span>
        </button>
      </li>`).join('');
    $$('img', toursList).forEach(watchImg);
  }
  renderTours();
  langHooks.push(renderTours);
  toursList.addEventListener('click', e => {
    const b = e.target.closest('[data-tour]');
    if (b) openSheet(b.dataset.tour, b);
  });

  // Vista previa que sigue al cursor (escritorio)
  (() => {
    if (!finePointer.matches || reduceMotion.matches) return;
    const peek = $('[data-peek]');
    const imgs = [$('[data-peek-a]'), $('[data-peek-b]')];
    let cur = 0, shown = '', x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false;
    const loop = () => {
      cx += (x - cx) * .14; cy += (y - cy) * .14;
      const rot = clamp((x - cx) * .04, -8, 8);
      peek.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      raf = (on || Math.abs(x - cx) + Math.abs(y - cy) > .5) ? requestAnimationFrame(loop) : 0;
    };
    // Precarga de las fotos grandes
    TOURS.forEach(t => { const im = new Image(); im.src = imgFor(t.img); });
    toursList.addEventListener('pointerover', e => {
      if (e.pointerType !== 'mouse' || !desk.matches) return;
      const b = e.target.closest('[data-tour]');
      if (!b) return;
      const t = tourById(b.dataset.tour);
      if (shown !== t.id) {
        shown = t.id;
        const nxt = imgs[1 - cur];
        nxt.src = imgFor(t.img);
        const show = () => { imgs[cur].classList.remove('is-on'); nxt.classList.add('is-on'); cur = 1 - cur; };
        if (nxt.decode) nxt.decode().then(show).catch(show); else show();
      }
      if (!on) { on = true; cx = x = e.clientX; cy = y = e.clientY; peek.classList.add('is-on'); }
      if (!raf) raf = requestAnimationFrame(loop);
    });
    toursList.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; if (!raf && on) raf = requestAnimationFrame(loop); });
    toursList.addEventListener('pointerleave', () => { on = false; shown = ''; peek.classList.remove('is-on'); imgs.forEach(i => i.classList.remove('is-on')); });
    window.addEventListener('scroll', () => { if (on) { on = false; shown = ''; peek.classList.remove('is-on'); imgs.forEach(i => i.classList.remove('is-on')); } }, { passive: true });
  })();

  // Detalle (dialog)
  let sheetTour = null, sheetOpener = null;
  function openSheet(id, opener) {
    const t = tourById(id);
    sheetTour = t; sheetOpener = opener || null;
    $('[data-sheet-img]').src = imgFor(t.img, true);
    $('[data-sheet-img]').alt = L(t.name);
    $('[data-sheet-k]').textContent = t.depth === '0 m' ? L(t.zone) : `${L(t.zone)} · ${fill(T().depth, { d: t.depth })}`;
    $('[data-sheet-t]').textContent = L(t.name);
    $('[data-sheet-lead]').textContent = L(t.lead);
    $('[data-sheet-facts]').innerHTML = [
      ['i-clock', fill(T().factH, { h: String(t.hours).replace('.', lang === 'es' ? ',' : '.') })],
      ['i-users', T().factGroup],
      ['i-compass', L(t.level)]
    ].map(([ic, tx]) => `<li><svg aria-hidden="true"><use href="#${ic}"/></svg>${esc(tx)}</li>`).join('');
    $('[data-sheet-months]').innerHTML = MON[lang].map((m, i) => {
      const cls = [t.peak.includes(i) && t.months.includes(i) ? 'is-peak' : t.months.includes(i) ? 'is-in' : '', i === THIS_MONTH ? 'is-now' : ''].join(' ').trim();
      const st = t.peak.includes(i) && t.months.includes(i) ? T().st.peak : t.months.includes(i) ? T().st.in : T().st.out;
      return `<li class="${cls}" title="${esc(MONTHS[lang][i])}: ${esc(st)}"><span class="sr">${esc(MONTHS[lang][i])}: ${esc(st)}</span><span aria-hidden="true">${m.slice(0, 1)}</span></li>`;
    }).join('');
    $('[data-sheet-plan]').innerHTML = t.plan.map(p => `<li><span>${p[0]}</span><span>${esc(lang === 'en' ? p[2] : p[1])}</span></li>`).join('');
    $('[data-sheet-inc]').innerHTML = t.inc.map(p => `<li><svg aria-hidden="true"><use href="#i-check"/></svg><span>${esc(lang === 'en' ? p[1] : p[0])}</span></li>`).join('');
    $('[data-sheet-price]').textContent = usd(t.price);
    if (!sheet.open) {
      sheet.classList.remove('is-closing');
      sheet.showModal();
      document.body.style.overflow = 'hidden';
      $('.sheet__inner', sheet).scrollTop = 0;
      $('.sheet__body', sheet).scrollTop = 0;
    }
  }
  function closeSheet(after) {
    if (!sheet.open) return;
    const done = () => {
      sheet.classList.remove('is-closing');
      sheet.close();
      document.body.style.overflow = '';
      if (after) after();
      else if (sheetOpener) sheetOpener.focus({ preventScroll: true });
    };
    if (reduceMotion.matches) return done();
    sheet.classList.add('is-closing');
    setTimeout(done, 330);
  }
  $('[data-sheet-close]').addEventListener('click', () => closeSheet());
  sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  $('[data-sheet-book]').addEventListener('click', () => {
    const id = sheetTour.id;
    closeSheet(() => booker.prefill({ tour: id, jump: true }));
  });

  /* =====================================================
     El descenso (escena fija)
     ===================================================== */
  const dive = $('[data-dive]');
  const diveWin = $('[data-dive-window]');
  const diveRing = $('[data-dive-ring]');
  const diveIntro = $('[data-dive-intro]');
  const diveMeter = $('.dive__meter', dive);
  const diveM = $('[data-dive-m]');
  const diveRuler = $('[data-dive-ruler]');
  const diveShade = $('[data-dive-shade]');
  const layers = $$('.dive__layer', dive);
  const layerImgs = layers.map(l => $('img', l));
  const chaps = $$('.chap', dive);
  let divePinned = false, diveChap = -2, diveR0 = 100, diveRMax = 1000;
  const Z2 = [169, 214, 211], Z4 = [8, 35, 59];
  const mixCol = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;

  /* =====================================================
     Carta de navegación (SVG generado)
     ===================================================== */
  const chart = (() => {
    const svg = $('[data-chart-svg]');
    const pinsEl = $('[data-chart-pins]');
    const NS = 'http://www.w3.org/2000/svg';
    const X = (lon) => ((lon + 111.3) / 2.1) * 1000;
    const Y = (lat) => ((24.75 - lat) / 2.0) * 1040;
    const P = (pt) => [X(pt[0]), Y(pt[1])];
    const smoothPath = (pts, closed) => {
      const p = pts.map(P);
      const n = p.length;
      const get = (i) => (closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
      let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
      const last = closed ? n : n - 1;
      for (let i = 0; i < last; i++) {
        const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
        const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
        const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
        d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
      }
      return d + (closed ? 'Z' : '');
    };
    const LAND = [[-111.6, 25.0], [-110.73, 25.0], [-110.69, 24.55], [-110.66, 24.38], [-110.6, 24.27], [-110.55, 24.22], [-110.47, 24.18], [-110.4, 24.16], [-110.31, 24.15], [-110.29, 24.21], [-110.32, 24.3], [-110.27, 24.31], [-110.14, 24.25], [-110.04, 24.16], [-109.99, 24.06], [-109.88, 24.0], [-109.8, 23.9], [-109.72, 23.78], [-109.69, 23.68], [-109.6, 23.58], [-109.49, 23.49], [-109.43, 23.44], [-109.41, 23.37], [-109.44, 23.24], [-109.52, 23.13], [-109.6, 23.08], [-109.68, 23.05], [-109.77, 22.98], [-109.81, 22.95], [-109.86, 22.91], [-109.89, 22.876], [-109.93, 22.88], [-109.98, 22.91], [-110.06, 22.99], [-110.13, 23.15], [-110.19, 23.33], [-110.23, 23.45], [-110.33, 23.58], [-110.55, 23.78], [-110.8, 23.95], [-111.05, 24.15], [-111.3, 24.35], [-111.6, 24.55]];
    const ESPIRITU = [[-110.3, 24.42], [-110.27, 24.47], [-110.29, 24.54], [-110.33, 24.59], [-110.37, 24.6], [-110.4, 24.55], [-110.38, 24.49], [-110.35, 24.43]];
    const CERRALVO = [[-109.93, 24.36], [-109.86, 24.3], [-109.8, 24.18], [-109.82, 24.13], [-109.87, 24.19], [-109.93, 24.3]];
    const TOWNS = [
      { n: 'Cabo San Lucas', p: [-109.915, 22.89], dx: -16, dy: -16, a: 'end' },
      { n: 'San José del Cabo', p: [-109.69, 23.06], dx: -14, dy: 6, a: 'end' },
      { n: 'Los Barriles', p: [-109.7, 23.68], dx: -14, dy: 6, a: 'end' },
      { n: 'La Paz', p: [-110.31, 24.15], dx: 12, dy: 22, a: 'start' },
      { n: 'Todos Santos', p: [-110.23, 23.45], dx: 14, dy: 6, a: 'start' }
    ];
    const el = (tag, attrs, parent = svg) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); parent.appendChild(n); return n; };

    // Cuadrícula
    [-111, -110.5, -110, -109.5].forEach(lon => { el('line', { class: 'grid', x1: X(lon), x2: X(lon), y1: 0, y2: 1040 }); el('text', { class: 'grid-l', x: X(lon) + 6, y: 20 }).textContent = `${Math.abs(lon).toFixed(1)}°`; });
    [24.5, 24, 23.5, 23].forEach(lat => { el('line', { class: 'grid', x1: 0, x2: 1000, y1: Y(lat), y2: Y(lat) }); el('text', { class: 'grid-l', x: 8, y: Y(lat) - 6 }).textContent = `${lat.toFixed(1)}°`; });
    // Batimetría: la costa repetida con trazos anchos y tenues
    const landD = smoothPath(LAND, true), espD = smoothPath(ESPIRITU, true), cerD = smoothPath(CERRALVO, true);
    [[90, .05], [56, .08], [28, .12]].forEach(([w, o]) => {
      [landD, espD, cerD].forEach(d => el('path', { d, class: 'contour', 'stroke-width': w, 'stroke-opacity': o * 4, 'stroke-linejoin': 'round', style: `stroke: rgba(111,214,207,${o})` }));
    });
    el('path', { d: landD, class: 'land' });
    el('path', { d: espD, class: 'isle' });
    el('path', { d: cerD, class: 'isle' });
    const seaPac = el('text', { class: 'sea-l', x: 170, y: 820, transform: 'rotate(-38 170 820)' });
    const seaCor = el('text', { class: 'sea-l', x: 735, y: 205 });
    TOWNS.forEach(t => {
      const [x, y] = P(t.p);
      el('circle', { class: 'town', cx: x, cy: y, r: 3.5 });
      el('text', { class: 'town-l', x: x + t.dx, y: y + t.dy, 'text-anchor': t.a }).textContent = t.n;
    });
    // Rosa de los vientos
    const rose = el('g', { transform: 'translate(905 905)' });
    el('circle', { class: 'rose', r: 34 }, rose);
    el('circle', { class: 'rose', r: 22 }, rose);
    el('path', { class: 'rose', d: 'M0 -46 L7 0 L0 46 L-7 0Z M-46 0 L0 -7 L46 0 L0 7Z' }, rose);
    el('path', { d: 'M0 -46 L7 0 L-7 0Z', fill: 'rgba(255,91,58,.85)' }, rose);
    el('text', { class: 'rose-n', x: 0, y: -54, 'text-anchor': 'middle' }, rose).textContent = 'N';
    // Escala 20 km ≈ 0.18° de latitud
    const sk = Y(22.8) - Y(22.98);
    el('line', { x1: 60, x2: 60 + sk, y1: 950, y2: 950, stroke: 'rgba(231,240,243,.6)', 'stroke-width': 2 });
    el('text', { class: 'grid-l', x: 60, y: 940 }).textContent = '20 km';

    // Rutas
    const routes = el('g', {});
    const routeEls = {};
    SPOTS.forEach(s => {
      const g = el('g', { opacity: 0, style: 'transition: opacity .5s' }, routes);
      const main = el('path', { id: `r-${s.id}`, d: smoothPath(s.path, false), class: `route route-draw ${s.route === 'land' ? 'route--land' : 'route--sea'}` }, g);
      let seaPath = s.route === 'sea' ? main : null;
      if (s.sea) seaPath = el('path', { id: `rs-${s.id}`, d: smoothPath(s.sea, false), class: 'route route-draw route--sea' }, g);
      if (seaPath && !reduceMotion.matches) {
        const boat = el('circle', { class: 'boat', r: 5 }, g);
        const am = el('animateMotion', { dur: s.sea ? '3.2s' : '2.6s', repeatCount: 'indefinite', rotate: 'auto' }, boat);
        const mp = el('mpath', {}, am);
        mp.setAttributeNS('http://www.w3.org/1999/xlink', 'href', `#${seaPath.id}`);
        mp.setAttribute('href', `#${seaPath.id}`);
      }
      routeEls[s.id] = g;
    });

    // Pines
    pinsEl.innerHTML = SPOTS.map(s => {
      const [x, y] = P([s.lon, s.lat]);
      return `<button type="button" class="pin${s.left ? ' pin--left' : ''}" role="radio" aria-checked="false" tabindex="-1" data-pin="${s.id}" style="left:${(x / 10).toFixed(2)}%;top:${(y / 10.4).toFixed(2)}%" data-cursor="${esc(T().curExplore)}"><span class="pin__dot"></span><span class="pin__label"></span></button>`;
    }).join('');
    const pins = $$('[data-pin]', pinsEl);
    const spotEl = $('[data-spot]');
    const spotImg = $('[data-spot-img]');
    let cur = null;
    const coord = (lon, lat) => {
      const f = (v) => { const a = Math.abs(v); const d = Math.floor(a); return `${d}°${pad2(Math.round((a - d) * 60))}′`; };
      return `${f(lat)} N · ${f(lon)} ${T().coordO}`;
    };
    function fillSpot(s) {
      spotImg.parentElement.className = `spot__media lq lq-${s.img}`;
      spotImg.src = imgFor(s.img, true);
      spotImg.alt = L(s.name);
      $('[data-spot-coord]').textContent = coord(s.lon, s.lat);
      $('[data-spot-name]').textContent = L(s.name);
      $('[data-spot-desc]').textContent = L(s.desc);
      $('[data-spot-time]').textContent = L(s.time);
      $('[data-spot-best]').textContent = L(s.best);
    }
    async function select(id, focus, instant) {
      const s = SPOTS.find(x => x.id === id);
      pins.forEach(p => { const on = p.dataset.pin === id; p.setAttribute('aria-checked', String(on)); p.tabIndex = on ? 0 : -1; });
      Object.entries(routeEls).forEach(([k, g]) => g.setAttribute('opacity', k === id ? 1 : 0));
      if (focus) pins.find(p => p.dataset.pin === id).focus();
      if (cur === id) return;
      cur = id;
      if (instant || reduceMotion.matches) { fillSpot(s); return; }
      spotEl.classList.add('is-swapping');
      await wait(300);
      if (cur !== id) return;
      fillSpot(s);
      const done = () => { if (cur === id) spotEl.classList.remove('is-swapping'); };
      Promise.race([spotImg.decode ? spotImg.decode().catch(() => {}) : wait(200), wait(900)]).then(done);
    }
    pinsEl.addEventListener('click', e => { const b = e.target.closest('[data-pin]'); if (b) select(b.dataset.pin); });
    pinsEl.addEventListener('keydown', e => {
      const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      const i = SPOTS.findIndex(s => s.id === cur);
      const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      select(SPOTS[(i + dir + SPOTS.length) % SPOTS.length].id, true);
    });
    $('[data-spot-book]').addEventListener('click', () => booker.prefill({ tour: SPOTS.find(s => s.id === cur).tour, jump: true, scroll: true }));
    $('[data-spot-more]').addEventListener('click', e => openSheet(SPOTS.find(s => s.id === cur).tour, e.currentTarget));
    function labels() {
      pins.forEach(p => {
        const s = SPOTS.find(x => x.id === p.dataset.pin);
        $('.pin__label', p).textContent = L(s.short);
        p.setAttribute('aria-label', L(s.name));
        p.dataset.cursor = T().curExplore;
      });
      seaPac.textContent = T().pacific;
      seaCor.textContent = T().cortez;
      const s = SPOTS.find(x => x.id === cur);
      if (s) fillSpot(s);
    }
    labels();
    langHooks.push(labels);
    select('ballenas', false, true);
    return { select };
  })();

  /* =====================================================
     Calendario del mar (dial)
     ===================================================== */
  const dial = (() => {
    const svg = $('[data-dial-svg]');
    const monthsEl = $('[data-dial-months]');
    const NS = 'http://www.w3.org/2000/svg';
    const C = 300;
    const pt = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [C + r * Math.cos(a), C + r * Math.sin(a)]; };
    const arc = (r, a0, a1) => {
      const [x0, y0] = pt(r, a0), [x1, y1] = pt(r, a1);
      return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
    };
    const runs = (list) => {
      // tramos contiguos de meses (circulares)
      const set = new Set(list);
      if (set.size === 12) return [[0, 12]];
      const out = [];
      let start = ALL.find(m => set.has(m) && !set.has((m + 11) % 12));
      if (start === undefined) return out;
      for (let i = 0; i < 12; i++) {
        const m = (start + i) % 12;
        if (set.has(m) && !set.has((m + 11) % 12)) {
          let len = 0;
          while (set.has((m + len) % 12) && len < 12) len++;
          out.push([m, len]);
        }
      }
      return out;
    };
    const el = (tag, attrs, parent = svg) => { const n = document.createElementNS(NS, tag); Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v)); parent.appendChild(n); return n; };
    // Marcas de meses
    for (let m = 0; m < 12; m++) {
      const [x0, y0] = pt(140, m * 30 + 15), [x1, y1] = pt(262, m * 30 + 15);
      el('line', { class: 'tick', x1: x0, y1: y0, x2: x1, y2: y1 });
    }
    const wedgeR0 = 140, wedgeR1 = 266;
    const [a0x, a0y] = pt(wedgeR1, -15), [a1x, a1y] = pt(wedgeR1, 15), [b1x, b1y] = pt(wedgeR0, 15), [b0x, b0y] = pt(wedgeR0, -15);
    const wedge = el('path', { class: 'wedge', d: `M${a0x} ${a0y}A${wedgeR1} ${wedgeR1} 0 0 1 ${a1x} ${a1y}L${b1x} ${b1y}A${wedgeR0} ${wedgeR0} 0 0 0 ${b0x} ${b0y}Z` });
    const ringG = el('g', {});
    SPECIES.forEach((s, i) => {
      const r = 250 - i * 19;
      el('circle', { class: 'track', cx: C, cy: C, r, 'stroke-width': 11 }, ringG);
      const draw = (list, op) => runs(list).forEach(([m, len]) => {
        const g0 = m * 30 - 15 + 2.5, g1 = m * 30 - 15 + len * 30 - 2.5;
        if (len === 12) el('circle', { class: 'arc', cx: C, cy: C, r, stroke: s.c, 'stroke-width': 11, opacity: op, 'data-sp': s.id }, ringG);
        else el('path', { class: 'arc', d: arc(r, g0, g1), stroke: s.c, 'stroke-width': 11, opacity: op, 'data-sp': s.id }, ringG);
      });
      draw(s.months, .32);
      draw(s.peak.filter(m => s.months.includes(m)), 1);
      const [nx, ny] = pt(r, 0);
      el('circle', { cx: nx, cy: ny, r: 8, fill: '#08233b' }, ringG);
      el('text', { class: 'ring-n', x: nx, y: ny }, ringG).textContent = String(i + 1);
    });
    el('circle', { class: 'core', cx: C, cy: C, r: 136 });

    monthsEl.innerHTML = ALL.map(m => {
      const [x, y] = pt(286, m * 30);
      return `<button type="button" class="mon${m === THIS_MONTH ? ' is-now' : ''}" role="radio" aria-checked="false" tabindex="-1" data-mon="${m}" style="left:${(x / 6).toFixed(2)}%;top:${(y / 6).toFixed(2)}%"></button>`;
    }).join('');
    const mons = $$('[data-mon]', monthsEl);
    const speciesEl = $('[data-species]');
    const picksEl = $('[data-sea-picks]');
    const noteEl = $('[data-sea-note]');
    let cur = -1, angle = 0;

    function render() {
      const m = cur;
      mons.forEach((b, i) => {
        b.textContent = MON[lang][i].slice(0, 3);
        b.setAttribute('aria-label', MONTHS[lang][i]);
        const on = i === m;
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      $('[data-dial-month]').textContent = MONTHS[lang][m];
      $('[data-dial-temp]').textContent = String(TEMP[m]);
      $('[data-dial-vis]').textContent = fill(T().vis, { v: VIS[m] });
      speciesEl.innerHTML = SPECIES.map((s, i) => {
        const st = spStatus(s, m);
        return `<li class="sp sp--${st}" style="--c:${s.c}"><span class="sp__sw" aria-hidden="true">${i + 1}</span><span class="sp__name">${esc(L(s.name))}<span class="sp__where">${esc(L(s.where))}</span></span><span class="sp__st">${esc(T().st[st])}</span></li>`;
      }).join('');
      $$('.arc', svg).forEach(a => { const s = SPECIES.find(x => x.id === a.dataset.sp); a.style.opacity = spStatus(s, m) === 'out' ? .35 : ''; });
      const note = [11, 0, 1, 2].includes(m) ? T().noteNorth : [7, 8, 9].includes(m) ? T().noteHurr : T().noteCalm;
      noteEl.innerHTML = `<svg aria-hidden="true"><use href="#i-wind"/></svg><span>${esc(note)}</span>`;
      // Recomendaciones: expediciones en temporada, primero las de especies en temporada alta
      const score = (t) => (SPECIES.some(s => s.tour === t.id && spStatus(s, m) === 'peak') ? 2 : 0) + (t.peak.includes(m) ? 1 : 0);
      const picks = TOURS.filter(t => inSeason(t, m)).sort((a, b) => score(b) - score(a)).slice(0, 3);
      picksEl.innerHTML = picks.map(t => `<button type="button" class="chip" data-pick="${t.id}">${esc(L(t.name))}<svg aria-hidden="true"><use href="#i-arrow"/></svg></button>`).join('');
    }
    function select(m, focus) {
      m = (m + 12) % 12;
      if (cur !== -1) {
        let d = m * 30 - (angle % 360 + 360) % 360;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        angle += d;
      } else angle = m * 30;
      cur = m;
      wedge.style.transform = `rotate(${angle}deg)`;
      render();
      if (focus) mons[m].focus();
    }
    monthsEl.addEventListener('click', e => { const b = e.target.closest('[data-mon]'); if (b) select(Number(b.dataset.mon)); });
    monthsEl.addEventListener('keydown', e => {
      const keys = ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
      if (!keys.includes(e.key)) return;
      e.preventDefault();
      select(cur + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1), true);
    });
    $('[data-dial-prev]').addEventListener('click', () => select(cur - 1));
    $('[data-dial-next]').addEventListener('click', () => select(cur + 1));
    picksEl.addEventListener('click', e => {
      const b = e.target.closest('[data-pick]');
      if (b) booker.prefill({ tour: b.dataset.pick, month: cur, jump: true, scroll: true });
    });
    select(THIS_MONTH);
    langHooks.push(render);
    return { get month() { return cur; } };
  })();

  /* =====================================================
     Reserva con precio en vivo
     ===================================================== */
  const booker = (() => {
    const root = $('[data-booker]');
    const steps = $$('[data-bstep]', root);
    const dots = $$('[data-dot]', root);
    const prev = $('[data-bprev]', root);
    const next = $('[data-bnext]', root);
    const nextLabel = $('[data-bnext-label]', root);
    const navBar = $('[data-booker-nav]', root);
    const toptsEl = $('[data-topts]', root);
    const calGrid = $('[data-cal-grid]', root);
    const calTitle = $('[data-cal-title]', root);
    const calPrev = $('[data-cal-prev]', root);
    const calNext = $('[data-cal-next]', root);
    const timesEl = $('[data-times]', root);
    const extrasEl = $('[data-extras]', root);
    const peopleNote = $('[data-people-note]', root);
    const kidsNote = $('[data-kids-note]', root);
    const ticket = $('[data-ticket]');
    const tLines = $('[data-t-lines]', ticket);
    const tTotal = $('[data-t-total]', ticket);
    const tLive = $('[data-t-live]', ticket);
    const miniTotal = $('[data-mini-total]', root);
    const today = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate());
    const minDate = new Date(today); minDate.setDate(today.getDate() + 1);
    const monthBase = new Date(today.getFullYear(), today.getMonth(), 1);
    const st = { step: 0, tour: null, view: 0, date: null, time: null, adults: 2, kids: 0, mode: 'shared', extras: new Set() };
    let shown = 0, tween = 0, liveT = 0;
    const dKey = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    const sameDay = (a, b) => a && b && dKey(a) === dKey(b);
    const viewMonth = () => new Date(monthBase.getFullYear(), monthBase.getMonth() + st.view, 1);

    // ---- Paso 1: expedición ----
    function renderTopts() {
      toptsEl.innerHTML = TOURS.map(t => {
        const warn = !inSeason(t, THIS_MONTH) ? `<span class="topt__meta">${esc(fill(T().offWarn, { m: MON[lang][t.months[0]] }))}</span>` : '';
        return `<label class="topt"><input type="radio" name="tour" value="${t.id}"${st.tour === t.id ? ' checked' : ''}>
          <span class="topt__img lq lq-${t.img}"><img src="${imgFor(t.img)}" width="64" height="64" loading="lazy" decoding="async" data-fade alt=""></span>
          <span><span class="topt__name">${esc(L(t.name))}</span><span class="topt__meta">${String(t.hours).replace('.', lang === 'es' ? ',' : '.')} h · ${T().from} <b>${usd(t.price)}</b> ${T().usd}</span>${warn}</span></label>`;
      }).join('');
      $$('img', toptsEl).forEach(watchImg);
    }
    toptsEl.addEventListener('change', e => {
      if (e.target.name !== 'tour') return;
      setTour(e.target.value);
      setErr('tour', '');
    });
    function setTour(id) {
      st.tour = id;
      const t = tourById(id);
      if (!t.kids) st.kids = 0;
      if (st.date && !dayInfo(st.date).ok) { st.date = null; st.time = null; }
      if (st.time && !t.times.includes(st.time)) st.time = null;
      // primer mes con disponibilidad
      if (!st.date) {
        for (let v = 0; v < 7; v++) {
          const vm = new Date(monthBase.getFullYear(), monthBase.getMonth() + v, 1);
          if (inSeason(t, vm.getMonth())) { st.view = v; break; }
        }
      }
      renderPeople();
      renderExtras();
      update(true);
    }

    // ---- Paso 2: calendario y horarios ----
    function dayInfo(d) {
      const t = tourById(st.tour);
      if (!t || d < minDate) return { ok: false, why: 'no' };
      if (!inSeason(t, d.getMonth())) return { ok: false, why: 'off' };
      const h = hash(dKey(d) + t.id) % 100;
      if (h < 9) return { ok: false, why: 'full' };
      return { ok: true, few: h < 30 };
    }
    function renderCal() {
      const vm = viewMonth();
      calTitle.textContent = `${MONTHS[lang][vm.getMonth()]} ${vm.getFullYear()}`;
      calPrev.disabled = st.view <= 0;
      calNext.disabled = st.view >= 6;
      $('[data-cal-wd]', root).innerHTML = WD[lang].map(d => `<span>${d}</span>`).join('');
      const first = (vm.getDay() + 6) % 7;
      const days = new Date(vm.getFullYear(), vm.getMonth() + 1, 0).getDate();
      let out = '';
      for (let i = 0; i < first; i++) out += '<span class="day day--pad" aria-hidden="true"></span>';
      let focusable = -1;
      const list = [];
      for (let n = 1; n <= days; n++) {
        const d = new Date(vm.getFullYear(), vm.getMonth(), n);
        const info = dayInfo(d);
        list.push([d, info]);
      }
      const selIdx = list.findIndex(([d]) => sameDay(d, st.date));
      focusable = selIdx >= 0 ? selIdx : list.findIndex(([, i]) => i.ok);
      list.forEach(([d, info], i) => {
        const on = sameDay(d, st.date);
        const why = info.ok ? (info.few ? T().dayFew : '') : (info.why === 'off' ? T().dayOff : info.why === 'full' ? T().dayFull : T().dayNo);
        const label = `${WD_LONG[lang][d.getDay()]} ${d.getDate()} ${MONTHS[lang][d.getMonth()]}${why ? ', ' + why : ''}`;
        out += `<button type="button" class="day${info.few ? ' day--few' : ''}" role="radio" aria-checked="${on}" tabindex="${i === focusable ? 0 : -1}" aria-label="${esc(label)}" data-d="${d.getDate()}"${info.ok ? '' : ' disabled'}>${d.getDate()}</button>`;
      });
      calGrid.innerHTML = out;
      renderTimes();
    }
    calPrev.addEventListener('click', () => { st.view = Math.max(0, st.view - 1); renderCal(); });
    calNext.addEventListener('click', () => { st.view = Math.min(6, st.view + 1); renderCal(); });
    calGrid.addEventListener('click', e => { const b = e.target.closest('.day'); if (b && !b.disabled) pickDay(b); });
    calGrid.addEventListener('keydown', e => {
      const map = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
      if (!(e.key in map)) return;
      e.preventDefault();
      const items = $$('.day:not(.day--pad)', calGrid);
      let i = items.indexOf(document.activeElement);
      for (let k = 0; k < 31; k++) {
        i += map[e.key];
        if (i < 0 || i >= items.length) return;
        if (!items[i].disabled) { pickDay(items[i]); return; }
      }
    });
    function pickDay(b) {
      const vm = viewMonth();
      st.date = new Date(vm.getFullYear(), vm.getMonth(), Number(b.dataset.d));
      if (st.time && timeTaken(st.time)) st.time = null;
      $$('.day', calGrid).forEach(x => { const on = x === b; x.setAttribute('aria-checked', String(on)); if (!x.classList.contains('day--pad')) x.tabIndex = on ? 0 : -1; });
      b.focus();
      setErr('date', '');
      renderTimes();
      update(true);
    }
    const timeTaken = (tm) => {
      const t = tourById(st.tour);
      if (!st.date || t.times.length < 2) return false;
      return (hash(dKey(st.date) + tm + t.id) % 100) < 22 && tm !== t.times[t.times.length - 1];
    };
    function renderTimes() {
      const t = tourById(st.tour);
      if (!t) { timesEl.innerHTML = ''; return; }
      if (!st.date) { timesEl.innerHTML = `<p class="hint">${esc(T().noTimes)}</p>`; return; }
      if (!st.time && t.times.length === 1) st.time = t.times[0];
      const firstFree = t.times.findIndex(tm => !timeTaken(tm));
      timesEl.innerHTML = t.times.map((tm, i) => {
        const taken = timeTaken(tm);
        const on = st.time === tm;
        return `<button type="button" class="time" role="radio" aria-checked="${on}" tabindex="${on || (!st.time && i === firstFree) ? 0 : -1}" data-time="${tm}"${taken ? ` disabled aria-label="${esc(fill(T().timeFull, { t: tm }))}"` : ''}>${tm}</button>`;
      }).join('');
    }
    timesEl.addEventListener('click', e => { const b = e.target.closest('.time'); if (b && !b.disabled) pickTime(b); });
    timesEl.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const items = $$('.time:not(:disabled)', timesEl);
      const i = items.indexOf(document.activeElement);
      const n = items[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
      if (n) pickTime(n);
    });
    function pickTime(b) {
      st.time = b.dataset.time;
      $$('.time', timesEl).forEach(x => { const on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; });
      b.focus();
      setErr('time', '');
      update(true);
    }

    // ---- Paso 3: grupo y extras ----
    const steppers = $$('[data-stepper]', root);
    function renderPeople() {
      const t = tourById(st.tour);
      const kidsOk = !t || t.kids;
      if (!kidsOk) st.kids = 0;
      steppers.forEach(s => {
        const k = s.dataset.stepper;
        const v = st[k];
        $('[data-val]', s).textContent = String(v);
        const total = st.adults + st.kids;
        $('[data-dec]', s).disabled = k === 'adults' ? v <= 1 : v <= 0;
        $('[data-inc]', s).disabled = total >= 8 || (k === 'kids' && !kidsOk);
      });
      kidsNote.textContent = kidsOk ? T().kidsYes : T().kidsNo;
      peopleNote.textContent = st.mode === 'private' ? T().privNote : T().maxNote;
    }
    steppers.forEach(s => {
      const k = s.dataset.stepper;
      $('[data-dec]', s).addEventListener('click', () => { st[k] = Math.max(k === 'adults' ? 1 : 0, st[k] - 1); renderPeople(); update(true); });
      $('[data-inc]', s).addEventListener('click', () => { if (st.adults + st.kids < 8) st[k]++; renderPeople(); update(true); });
    });
    root.addEventListener('change', e => {
      if (e.target.name === 'mode') { st.mode = e.target.value; renderPeople(); update(true); }
      if (e.target.name === 'extra') { e.target.checked ? st.extras.add(e.target.value) : st.extras.delete(e.target.value); update(true); }
    });
    function renderExtras() {
      const t = tourById(st.tour);
      extrasEl.innerHTML = EXTRAS.map(x => {
        const incl = t && t.incl[x.id];
        if (incl) st.extras.delete(x.id);
        return `<label class="xopt"><input type="checkbox" name="extra" value="${x.id}"${incl ? ' checked disabled' : st.extras.has(x.id) ? ' checked' : ''}>
          <span class="xopt__box" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#i-check"/></svg></span>
          <span class="xopt__name">${esc(L(x.name))}<small>${esc(L(x.sub))}</small></span>
          <span class="xopt__price">${incl ? T().incl : `+${usd(x.price)} ${x.per === 'p' ? T().perP : T().perG}`}</span></label>`;
      }).join('');
    }

    // ---- Precio ----
    function calc() {
      const t = tourById(st.tour);
      if (!t) return { lines: [], total: 0 };
      const n = st.adults + st.kids;
      const lines = [];
      if (st.mode === 'private') lines.push([T().linePrivate, t.priv]);
      else {
        lines.push([`${st.adults} ${T().adult[st.adults === 1 ? 0 : 1]} × ${usd(t.price)}`, st.adults * t.price]);
        if (st.kids) { const kp = Math.round(t.price * .7); lines.push([`${st.kids} ${T().kid[st.kids === 1 ? 0 : 1]} × ${usd(kp)}`, st.kids * kp]); }
      }
      if (t.park) lines.push([fill(T().linePark, { n, p: usd(t.park) }), t.park * n]);
      EXTRAS.forEach(x => {
        if (!st.extras.has(x.id) || t.incl[x.id]) return;
        const v = x.per === 'p' ? x.price * n : x.price;
        lines.push([x.per === 'p' ? `${L(x.name)} · ${n} × ${usd(x.price)}` : L(x.name), v]);
      });
      const total = lines.reduce((s, l) => s + l[1], 0);
      return { lines, total };
    }
    function fmtDate(d) {
      return lang === 'es' ? `${WD_LONG.es[d.getDay()]} ${d.getDate()} de ${MONTHS.es[d.getMonth()]}` : `${WD_LONG.en[d.getDay()]}, ${MONTHS.en[d.getMonth()]} ${d.getDate()}`;
    }
    const groupTxt = () => `${st.adults} ${T().adult[st.adults === 1 ? 0 : 1]}${st.kids ? ` + ${st.kids} ${T().kid[st.kids === 1 ? 0 : 1]}` : ''}`;
    function update(animate) {
      const t = tourById(st.tour);
      const q = calc();
      $('[data-t-tour]', ticket).textContent = t ? L(t.name) : T().none;
      $('[data-t-date]', ticket).textContent = st.date ? `${pad2(st.date.getDate())} ${MON[lang][st.date.getMonth()]} ${st.date.getFullYear()}` : T().none;
      $('[data-t-time]', ticket).textContent = st.time || T().none;
      $('[data-t-group]', ticket).textContent = groupTxt();
      $('[data-t-mode]', ticket).textContent = st.mode === 'private' ? T().private : T().shared;
      tLines.innerHTML = q.lines.map(([l, v]) => `<li><span>${esc(l)}</span><span>${usd(v)}</span></li>`).join('');
      $('[data-t-dep]', ticket).textContent = q.total ? fill(T().deposit, { v: usd(Math.ceil(q.total * .3)) }) : '';
      $('[data-t-mxn]', ticket).textContent = q.total ? fill(T().mxn, { v: usd(Math.round(q.total * 18.2 / 10) * 10) }) : '';
      const from = shown, to = q.total;
      cancelAnimationFrame(tween);
      const show = (v) => { tTotal.textContent = miniTotal.textContent = usd(v); };
      if (!animate || reduceMotion.matches) { shown = to; show(to); }
      else {
        const t0 = performance.now(), d = 650;
        const tick = (now) => {
          const k = Math.min(1, (now - t0) / d);
          shown = from + (to - from) * easeOut(k);
          show(shown);
          if (k < 1) tween = requestAnimationFrame(tick); else { shown = to; show(to); }
        };
        tween = requestAnimationFrame(tick);
      }
      clearTimeout(liveT);
      if (to) liveT = setTimeout(() => { tLive.textContent = fill(T().live, { v: usd(to) }); }, 800);
    }

    // ---- Validación ----
    function setErr(key, msg, field) {
      const el = $(`[data-err="${key}"]`, root);
      if (!el) return;
      el.textContent = msg;
      el.hidden = !msg;
      if (msg) el.setAttribute('role', 'alert'); else el.removeAttribute('role');
      if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }
    const val = (n) => (root.elements[n].value || '').trim();
    const checks = {
      0: () => { if (st.tour) return null; setErr('tour', T().errTour); return $('input[name="tour"]', root); },
      1: () => {
        if (!st.date) { setErr('date', T().errDate); return calGrid.querySelector('.day[tabindex="0"]') || calNext; }
        if (!st.time) { setErr('time', T().errTime); return timesEl.querySelector('.time[tabindex="0"]') || timesEl.querySelector('.time:not(:disabled)'); }
        return null;
      },
      2: () => null,
      3: () => {
        let first = null;
        const name = root.elements['b-name'], email = root.elements['b-email'], phone = root.elements['b-phone'];
        if (val('b-name').length < 3) { setErr('name', T().errName, name); first = name; } else setErr('name', '', name);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val('b-email'))) { setErr('email', T().errEmail, email); first = first || email; } else setErr('email', '', email);
        if (val('b-phone').replace(/\D/g, '').length < 10) { setErr('phone', T().errPhone, phone); first = first || phone; } else setErr('phone', '', phone);
        return first;
      }
    };
    const touched = new Set();
    ['b-name', 'b-email', 'b-phone'].forEach(n => {
      const el = root.elements[n];
      el.addEventListener('blur', () => { if (el.value.trim()) touched.add(n); if (touched.has(n)) checks[3](); });
      el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') checks[3](); });
    });

    // ---- Pasos ----
    function go(i, opts = {}) {
      const back = i < st.step;
      steps[st.step].hidden = true;
      st.step = i;
      const el = steps[i];
      el.hidden = false;
      el.classList.remove('is-entering', 'is-back');
      if (!reduceMotion.matches) { void el.offsetWidth; el.classList.add('is-entering'); if (back) el.classList.add('is-back'); }
      dots.forEach((d, j) => { d.classList.toggle('is-current', j === i); d.classList.toggle('is-done', j < i || i === 4); if (j === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prev.hidden = i === 0 || i === 4;
      navBar.hidden = i === 4;
      nextLabel.textContent = i === 3 ? T().send : T().next;
      if (i === 1) renderCal();
      if (i === 2) { renderPeople(); renderExtras(); }
      if (opts.focus !== false) {
        const r = root.getBoundingClientRect();
        if (r.top < navH() || r.top > window.innerHeight * .5) scrollToY(r.top + window.scrollY - navH() - 12);
        const target = i === 4 ? el : (el.querySelector('.bstep__title') || el);
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        setTimeout(() => target.focus({ preventScroll: true }), reduceMotion.matches ? 0 : 60);
      }
    }
    root.addEventListener('submit', e => {
      e.preventDefault();
      if (st.step > 3) return;
      const bad = checks[st.step]();
      if (bad) { bad.focus(); return; }
      if (st.step === 3) { finish(); return; }
      go(st.step + 1);
    });
    prev.addEventListener('click', () => go(Math.max(0, st.step - 1)));

    function finish(opts) {
      const t = tourById(st.tour);
      const q = calc();
      const ex = EXTRAS.filter(x => st.extras.has(x.id) && !t.incl[x.id]).map(x => L(x.name));
      const S = T().sum;
      const when = `${fmtDate(st.date)}, ${st.time}`;
      const rows = [[S.tour, L(t.name)], [S.date, when], [S.group, groupTxt()], [S.mode, st.mode === 'private' ? T().private : T().shared]];
      if (ex.length) rows.push([S.extras, ex.join(', ')]);
      rows.push([S.total, `${usd(q.total)} USD`], [S.name, val('b-name')], [S.contact, `${val('b-phone')} · ${val('b-email')}`]);
      if (val('b-hotel')) rows.push([S.hotel, val('b-hotel')]);
      if (val('b-notes')) rows.push([S.notes, val('b-notes')]);
      $('[data-summary]', root).innerHTML = rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
      $('[data-done-title]', root).textContent = fill(T().doneTitle, { n: val('b-name').split(/\s+/)[0] });
      const msg = [T().waIntro, ...rows.map(([k, v]) => `• ${k}: ${v}`)].join('\n');
      $('[data-wa-confirm]', root).href = waLink(msg);
      go(4, opts);
    }
    $('[data-book-again]', root).addEventListener('click', () => {
      root.reset();
      Object.assign(st, { tour: null, date: null, time: null, adults: 2, kids: 0, mode: 'shared', view: 0 });
      st.extras.clear();
      touched.clear();
      $$('[data-err]', root).forEach(e => { e.hidden = true; });
      $$('[aria-invalid]', root).forEach(e => e.removeAttribute('aria-invalid'));
      renderTopts();
      update(false);
      go(0);
    });

    function refresh() {
      renderTopts();
      if (st.step === 1) renderCal();
      renderPeople();
      renderExtras();
      nextLabel.textContent = st.step === 3 ? T().send : T().next;
      update(false);
      if (st.step === 4) finish({ focus: false });
    }
    renderTopts();
    renderPeople();
    renderExtras();
    update(false);
    langHooks.push(refresh);

    return {
      prefill({ tour, month, jump, scroll }) {
        if (st.step === 4) $('[data-book-again]', root).click();
        const r = $(`input[name="tour"][value="${tour}"]`, root);
        if (r) r.checked = true;
        setErr('tour', '');
        st.date = null; st.time = null;
        setTour(tour);
        if (month != null) {
          for (let v = 0; v < 7; v++) {
            if (new Date(monthBase.getFullYear(), monthBase.getMonth() + v, 1).getMonth() === month) { st.view = v; break; }
          }
        }
        go(jump ? 1 : 0, { focus: false });
        scrollToY(yOf(root) - 12);
        if (scroll !== false) setTimeout(() => { const f = steps[st.step].querySelector('.bstep__title'); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }, 900);
      }
    };
  })();

  /* =====================================================
     Nieve marina (partículas en lo profundo)
     ===================================================== */
  const snow = (() => {
    const cv = $('[data-snow]');
    const ctx = cv.getContext('2d');
    if (!ctx || reduceMotion.matches) return { set() {} };
    let W = 0, H = 0, raf = 0, op = 0, last = 0, parts = [], lastY = window.scrollY;
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W; cv.height = H;
      const n = W < 700 ? 26 : 50;
      parts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: .5 + Math.random() * 1.5, a: .15 + Math.random() * .45, vy: -.04 - Math.random() * .12, ph: Math.random() * 6.28, z: .3 + Math.random() * .7 }));
    };
    const frame = (now) => {
      const k = Math.min(3, (now - (last || now)) / 16.67) || 1;
      last = now;
      const y = window.scrollY, dy = y - lastY;
      lastY = y;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.ph += .01 * k;
        p.y += (p.vy * k) - dy * .18 * p.z;
        p.x += Math.sin(p.ph) * .12 * k;
        if (p.y < -4) p.y = H + 4; else if (p.y > H + 4) p.y = -4;
        if (p.x < -4) p.x = W + 4; else if (p.x > W + 4) p.x = -4;
        ctx.globalAlpha = p.a;
        ctx.fillStyle = '#cfe9ef';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (op > .01 && !raf) { last = 0; raf = requestAnimationFrame(frame); } });
    return {
      set(o) {
        if (Math.abs(o - op) < .01) return;
        op = o;
        cv.style.opacity = o.toFixed(3);
        if (o > .01 && !raf && !document.hidden) { last = 0; lastY = window.scrollY; raf = requestAnimationFrame(frame); }
        else if (o <= .01 && raf) { cancelAnimationFrame(raf); raf = 0; }
      }
    };
  })();

  /* =====================================================
     Layout + bucle de scroll (lecturas primero, escrituras después)
     ===================================================== */
  const progressBar = $('[data-progress]');
  const gauge = $('[data-gauge]');
  const gaugeFill = $('[data-gauge-fill]');
  const gaugeDot = $('[data-gauge-dot]');
  const gaugeM = $('[data-gauge-m]');
  const gaugeZone = $('[data-gauge-zone]');
  const navM = $('[data-nav-m]');
  const dock = $('[data-dock]');
  const bookSec = $('#reservar');
  const outroImg = $('[data-parallax]');
  const secs = ['#manifiesto', '#expediciones', '#descenso', '#mapa', '#temporadas', '#por-que', '#reservar', '#preguntas'].map(s => $(s));
  let anchors = [], lastY = window.scrollY, ticking = false, lastDepth = -1, gaugeT = 0;

  function layout() {
    divePinned = !reduceMotion.matches;
    dive.classList.toggle('is-pinned', divePinned);
    dive.classList.toggle('is-static', !divePinned);
    hero.classList.toggle('is-pinned', !!water);
    const vw = window.innerWidth, vh = window.innerHeight;
    diveR0 = Math.min(vw, vh) * (vw < 760 ? .3 : .2);
    diveRMax = Math.hypot(vw, vh) / 2 + 20;
    diveIntro.style.top = `${Math.max(navH() + 56, vh / 2 - diveR0 - 92)}px`;
    if (water) water.resize();
    // Anclas de profundidad
    const top = (el) => el.getBoundingClientRect().top + window.scrollY;
    const heroEnd = hero.offsetHeight - vh;
    const diveTop = top(dive), diveEnd = diveTop + dive.offsetHeight - vh;
    anchors = [[0, 0], [Math.max(1, heroEnd), 3], [top(secs[1]) - vh * .5, 5], [diveTop, 8], [diveEnd, 30], [top(secs[3]), 30], [top(secs[4]), 33], [top(secs[5]), 36], [top(secs[6]), 38], [top(secs[7]), 40], [html.scrollHeight, 40]];
    anchors.sort((a, b) => a[0] - b[0]);
    frame();
  }
  const depthAt = (y) => {
    for (let i = 1; i < anchors.length; i++) {
      const [y0, d0] = anchors[i - 1], [y1, d1] = anchors[i];
      if (y <= y1) return y1 === y0 ? d1 : lerp(d0, d1, clamp((y - y0) / (y1 - y0), 0, 1));
    }
    return 40;
  };

  function frame() {
    ticking = false;
    const y = window.scrollY, vh = window.innerHeight;
    const docH = html.scrollHeight - vh;
    // Lecturas
    const heroR = hero.getBoundingClientRect();
    const diveR = dive.getBoundingClientRect();
    const scrubR = scrubWords.length ? scrub.getBoundingClientRect() : null;
    const bookR = bookSec.getBoundingClientRect();
    const outroR = outroImg.parentElement.parentElement.getBoundingClientRect();
    const stageH = heroR.height ? Math.min(vh, heroR.height) : vh;

    // Escrituras
    progressBar.style.transform = `scaleX(${docH > 0 ? (y / docH).toFixed(4) : 0})`;
    if (!menuOpen) {
      nav.classList.toggle('is-scrolled', y > 24);
      if (y > lastY + 6 && y > 600) nav.classList.add('is-hidden');
      else if (y < lastY - 6 || y < 600) nav.classList.remove('is-hidden');
    }
    lastY = y;

    // Hero
    let heroP = 0;
    if (water && heroR.bottom > 0) {
      const total = heroR.height - vh;
      heroP = total > 0 ? clamp(-heroR.top / total, 0, 1) : 0;
      water.setProgress(heroP);
      const lift = (water.line0 - water.line) * stageH;
      heroCopy.style.transform = `translate3d(0, ${(-lift).toFixed(1)}px, 0)`;
      heroCopy.style.opacity = (1 - smooth(.32, .56, heroP)).toFixed(3);
      const u = smooth(.4, .6, heroP) * (1 - smooth(.84, .96, heroP));
      heroUnder.style.opacity = u.toFixed(3);
      heroUnder.style.transform = `translate3d(0, ${((1 - smooth(.4, .6, heroP)) * 30 - smooth(.84, .96, heroP) * 40).toFixed(1)}px, 0)`;
      heroFade.style.opacity = smooth(.9, 1, heroP).toFixed(3);
      stage.style.setProperty('--line', water.line.toFixed(4));
      hero.classList.toggle('is-sunk', heroP > .12);
      water.play();
    } else if (water) water.stop();

    // Manifiesto
    if (scrubR) {
      const p = clamp((vh * .85 - scrubR.top) / (scrubR.height + vh * .35), 0, 1);
      const on = Math.round(p * scrubWords.length);
      if (on !== scrubOn) { scrubWords.forEach((w, i) => w.classList.toggle('is-on', i < on)); scrubOn = on; }
    }

    // Descenso
    let diveP = -1;
    if (divePinned && diveR.top < vh && diveR.bottom > 0) {
      const total = diveR.height - vh;
      diveP = clamp(-diveR.top / total, 0, 1);
      const p = diveP;
      const open = smooth(.02, .3, p);
      const r = lerp(diveR0, diveRMax, easeInOut(open));
      diveWin.style.clipPath = `circle(${r.toFixed(1)}px at 50% 50%)`;
      diveWin.style.opacity = (1 - smooth(.965, 1, p)).toFixed(3);
      diveRing.style.width = diveRing.style.height = `${(r * 2 + 28).toFixed(1)}px`;
      diveRing.style.opacity = (1 - smooth(.12, .26, p)).toFixed(3);
      diveIntro.style.opacity = (1 - smooth(.04, .12, p)).toFixed(3);
      dive.style.backgroundColor = mixCol(Z2, Z4, smooth(.1, .32, p));
      diveShade.style.opacity = smooth(.2, .34, p).toFixed(3);
      const ops = [1, smooth(.44, .5, p), smooth(.63, .69, p), smooth(.81, .87, p)];
      layers.forEach((l, i) => {
        l.style.opacity = ops[i].toFixed(3);
        const local = clamp((p - [0, .44, .63, .81][i]) / .3, 0, 1);
        if (layerImgs[i]) layerImgs[i].style.transform = `scale(${(1.14 - .12 * local).toFixed(4)})`;
      });
      const depth = lerp(8, 30, smooth(.06, .95, p));
      diveM.textContent = pad2(Math.round(depth));
      diveMeter.style.opacity = (smooth(.18, .3, p) * (1 - smooth(.96, 1, p))).toFixed(3);
      diveRuler.style.setProperty('--ty', `${(-depth * 9).toFixed(1)}px`);
      const ci = p < .3 ? -1 : p < .47 ? 0 : p < .66 ? 1 : p < .84 ? 2 : p < .975 ? 3 : -1;
      if (ci !== diveChap) { diveChap = ci; chaps.forEach((c, i) => c.classList.toggle('is-on', i === ci)); }
      dive.classList.toggle('is-active', p > .25 && p < .97);
      html.classList.toggle('in-dive', p > .16 && p < .97);
      // precarga anticipada de capas
      if (p > 0) layerImgs.forEach(img => { if (img.loading === 'lazy') img.loading = 'eager'; });
    }

    // Tema de la UI (nav, cursor, medidor)
    const navY = navH() / 2;
    let dark;
    if (heroR.bottom > navY) dark = water ? heroP > .45 : false;
    else if (diveR.top <= navY && diveR.bottom > navY) dark = diveP < 0 ? true : diveP > .16;
    else dark = diveR.bottom <= navY;
    nav.classList.toggle('is-dark', dark);
    html.classList.toggle('ui-dark', dark);

    // Profundidad
    const depth = Math.round(depthAt(y));
    if (depth !== lastDepth) {
      lastDepth = depth;
      const k = depth / 40;
      gaugeFill.style.transform = `scaleY(${k.toFixed(4)})`;
      gaugeDot.style.transform = `translateY(${(k * gauge.querySelector('.gauge__rail').offsetHeight).toFixed(1)}px)`;
      gaugeM.textContent = String(depth);
      navM.textContent = String(depth);
      const z = T().zones;
      gaugeZone.textContent = depth < 5 ? z[0] : depth < 15 ? z[1] : depth < 30 ? z[2] : z[3];
      gauge.classList.add('is-moving');
      clearTimeout(gaugeT);
      gaugeT = setTimeout(() => gauge.classList.remove('is-moving'), 1400);
      snow.set(smooth(14, 32, depth) * .9);
    }

    // Final: parallax de la cola
    if (outroR.bottom > 0 && outroR.top < vh && !reduceMotion.matches) {
      const off = (outroR.top + outroR.height / 2 - vh / 2) * -.08;
      outroImg.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    }

    // CTA flotante (móvil)
    const heroEnd = heroR.bottom < vh * .4;
    const inBook = bookR.top < vh * .7 && bookR.bottom > vh * .3;
    dock.classList.toggle('is-on', heroEnd && !inBook && !(diveP > 0 && diveP < 1));
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  window.addEventListener('scroll', onScroll, { passive: true });
  let rT = 0;
  window.addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(layout, 140); });
  layout();
  if (document.fonts) document.fonts.ready.then(layout);
  window.addEventListener('load', layout);
  document.addEventListener('visibilitychange', () => { if (document.hidden && water) water.stop(); else onScroll(); });

  /* =====================================================
     Cursor contextual (solo puntero fino)
     ===================================================== */
  (() => {
    if (!finePointer.matches || reduceMotion.matches) return;
    const el = $('[data-cursor-el]');
    const label = $('[data-cursor-label]');
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const loop = () => {
      cx += (x - cx) * .22; cy += (y - cy) * .22;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > .3 ? requestAnimationFrame(loop) : 0;
    };
    document.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX; y = e.clientY;
      el.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener('pointerover', e => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const link = t.closest('a, button, label, summary, input, textarea');
      const lab = t.closest('[data-cursor]');
      const useLabel = lab && (!link || link === lab) && !(lab === stage && !html.classList.contains('is-gl'));
      el.classList.toggle('is-label', !!useLabel);
      el.classList.toggle('is-link', !useLabel && !!link);
      if (useLabel) label.textContent = lab.dataset.cursor;
    });
    html.addEventListener('pointerleave', () => el.classList.remove('is-on'));
  })();
})();
