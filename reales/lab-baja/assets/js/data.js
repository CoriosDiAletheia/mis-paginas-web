/* Datos de la demo. Precios de café y merch tomados de lab-baja.mx (nov 2026).
   Notas de cata, cold brew, pase de cowork y fechas de eventos son de ejemplo. */
window.LAB = {
  wa: '526241052835',
  freeShip: 1200,
  ship: {
    centro: { price: 0, es: 'Recoger en Lab Centro', en: 'Pick up at Lab Centro', sub: { es: 'Benito Juárez 1717 · listo en 2 h', en: 'Benito Juárez 1717 · ready in 2 h' } },
    playita: { price: 0, es: 'Recoger en Lab Playita', en: 'Pick up at Lab Playita', sub: { es: 'Frente a Puerto Los Cabos · listo en 2 h', en: 'Across from Puerto Los Cabos · ready in 2 h' } },
    local: { price: 60, es: 'Entrega local en bici', en: 'Local bike delivery', sub: { es: 'San José del Cabo · mismo día', en: 'San José del Cabo · same day' } },
    nacional: { price: 180, es: 'Envío nacional', en: 'Nationwide shipping', sub: { es: 'Toda la República · 2–4 días hábiles', en: 'Anywhere in Mexico · 2–4 business days' } }
  },
  coffees: [
    {
      id: 'oaxaca', cat: 'cafe', name: 'Oaxaca', img: 'bolsa-producto',
      region: { es: 'Sierra Sur, Oaxaca', en: 'Sierra Sur, Oaxaca' },
      varietal: 'Typica · Bourbon', process: { es: 'Lavado', en: 'Washed' }, alt_m: '1,300–1,400',
      notes: { es: ['Cacao', 'Mandarina', 'Panela'], en: ['Cacao', 'Tangerine', 'Panela'] },
      acidity: { es: 'Málica, brillante', en: 'Malic, bright' },
      roast: .52, body: 3, sweet: 4, acid: 4,
      prices: { '250g': 360, '1kg': 720 }, stock: { '250g': 24, '1kg': 9 }, tag: { es: 'Favorito de la casa', en: 'House favorite' },
      color: '#C98A3B', map: [61, 70]
    },
    {
      id: 'chiapas', cat: 'cafe', name: 'Chiapas', img: 'bolsas',
      region: { es: 'Sierra Madre, Chiapas', en: 'Sierra Madre, Chiapas' },
      varietal: 'Bourbon · Caturra', process: { es: 'Lavado', en: 'Washed' }, alt_m: '1,400–1,600',
      notes: { es: ['Chocolate de leche', 'Nuez', 'Ciruela'], en: ['Milk chocolate', 'Walnut', 'Plum'] },
      acidity: { es: 'Cítrica, suave', en: 'Citric, gentle' },
      roast: .62, body: 4, sweet: 4, acid: 3,
      prices: { '250g': 375, '1kg': 750 }, stock: { '250g': 0, '1kg': 0 },
      color: '#8E5A34', map: [74, 80]
    },
    {
      id: 'veracruz', cat: 'cafe', name: 'Veracruz', img: 'bolsa-mano',
      region: { es: 'Coatepec, Veracruz', en: 'Coatepec, Veracruz' },
      varietal: 'Oro Azteca', process: { es: 'Honey rojo', en: 'Red honey' }, alt_m: '1,100–1,400',
      notes: { es: ['Miel', 'Durazno', 'Caramelo'], en: ['Honey', 'Peach', 'Caramel'] },
      acidity: { es: 'Jugosa, redonda', en: 'Juicy, round' },
      roast: .45, body: 3, sweet: 5, acid: 3,
      prices: { '250g': 390, '1kg': 780 }, stock: { '250g': 0, '1kg': 0 },
      color: '#D7A14A', map: [64, 55]
    },
    {
      id: 'guerrero', cat: 'cafe', name: 'Guerrero', img: 'moka',
      region: { es: 'Atoyac, Guerrero', en: 'Atoyac, Guerrero' },
      varietal: 'Typica · Garnica', process: { es: 'Natural', en: 'Natural' }, alt_m: '1,800',
      notes: { es: ['Frutos rojos', 'Vino tinto', 'Cacao'], en: ['Red berries', 'Red wine', 'Cacao'] },
      acidity: { es: 'Tartárica, vinosa', en: 'Tartaric, winey' },
      roast: .38, body: 4, sweet: 4, acid: 5,
      prices: { '250g': 390, '1kg': 780 }, stock: { '250g': 18, '1kg': 6 }, tag: { es: 'Natural de altura', en: 'High-grown natural' },
      color: '#A2402F', map: [53, 68]
    },
    {
      id: 'caloncho', cat: 'cafe', name: 'Caloncho Roast', img: 'caloncho',
      region: { es: 'Edición limitada', en: 'Limited edition' },
      varietal: 'Blend de autor', process: { es: 'Mixto', en: 'Mixed' }, alt_m: '1,300–1,800',
      notes: { es: ['Chocolate amargo', 'Naranja', 'Especias'], en: ['Dark chocolate', 'Orange', 'Spice'] },
      acidity: { es: 'Media, especiada', en: 'Medium, spiced' },
      roast: .7, body: 5, sweet: 3, acid: 3,
      prices: { 'box': 1200 }, stock: { 'box': 5 }, tag: { es: 'Quedan 5', en: 'Only 5 left' }, limited: true,
      color: '#2F2A24'
    }
  ],
  others: [
    { id: 'coldbrew', cat: 'coldbrew', name: 'Cold Brew 1 L', img: 'coldbrew-botellas', price: 180, desc: { es: 'Infusión en frío 18 h. Botella retornable.', en: '18-hour cold infusion. Returnable bottle.' }, demo: true },
    { id: 'coldbrew4', cat: 'coldbrew', name: 'Cold Brew · 4 pack', img: 'coldbrew-pour', price: 640, desc: { es: 'Cuatro botellas de 1 L para la semana.', en: 'Four 1 L bottles for the week.' }, demo: true },
    { id: 'playera', cat: 'merch', name: { es: 'Playera LAB', en: 'LAB T-shirt' }, img: 'merch-playera', price: 350, sizes: ['S', 'M', 'L', 'XL'], desc: { es: 'Algodón peinado, estampado al frente.', en: 'Combed cotton, front print.' } },
    { id: 'gorra', cat: 'merch', name: { es: 'Gorra', en: 'Cap' }, img: 'merch-gorra', price: 500, desc: { es: 'Bordada, ajuste trasero.', en: 'Embroidered, adjustable back.' } },
    { id: 'jumpsuit', cat: 'merch', name: 'Jumpsuit', img: 'merch-jumpsuit', price: 3500, sizes: ['S', 'M', 'L'], desc: { es: 'El uniforme del tostador. Edición corta.', en: 'The roaster\'s uniform. Short run.' } },
    { id: 'libreta', cat: 'merch', name: { es: 'Libreta', en: 'Notebook' }, img: 'merch-libreta', price: 250, desc: { es: 'Para el cowork. Hojas punteadas.', en: 'For the cowork. Dotted pages.' } }
  ],
  grinds: [
    { id: 'grano', es: 'Grano entero', en: 'Whole bean' },
    { id: 'espresso', es: 'Espresso', en: 'Espresso' },
    { id: 'moka', es: 'Moka', en: 'Moka pot' },
    { id: 'pour', es: 'Pour-over', en: 'Pour-over' },
    { id: 'prensa', es: 'Prensa francesa', en: 'French press' }
  ],
  events: [
    { id: 'tueste', day: 5, time: '10:00', place: 'centro', img: 'tueste', price: 500, cap: 10, left: 3, cat: 'cafe',
      t: { es: 'Sesión de tueste con Gerry y Oscar', en: 'Roasting session with Gerry & Oscar' },
      d: { es: 'Del grano verde a la primera crack. Te llevas 250 g de tu propio tueste.', en: 'From green bean to first crack. Take home 250 g of your own roast.' } },
    { id: 'powerflow', day: 6, time: '08:00', place: 'playita', img: 'powerflow', price: 250, cap: 16, left: 9, cat: 'bienestar',
      t: { es: 'Power Flow en LAB', en: 'Power Flow at LAB' },
      d: { es: 'Yoga dinámico al amanecer en la terraza, café después.', en: 'Sunrise dynamic yoga on the terrace, coffee after.' } },
    { id: 'noroom', day: 10, time: '20:00', place: 'noroom', img: 'noroom-neon', price: 300, cap: 24, left: 7, cat: 'noroom', slots: ['20:00 – 21:30', '21:30 – 23:00', '23:00 – 00:00'],
      t: { es: 'NoRoom × Pop-up de cocina', en: 'NoRoom × Kitchen pop-up' },
      d: { es: 'Menú family style, vinos naturales y vinil. Reserva tu horario.', en: 'Family-style menu, natural wines and vinyl. Book your slot.' } },
    { id: 'vinil', day: 12, time: '20:00', place: 'noroom', img: 'noroom-dj', price: 500, cap: 30, left: 12, cat: 'noroom', slots: ['20:00 – 21:30', '21:30 – late'],
      t: { es: 'Noche de vinil', en: 'Vinyl night' },
      d: { es: 'DJ set analógico y copa de bienvenida.', en: 'Analog DJ set and welcome glass.' } },
    { id: 'breath', day: 13, time: '09:00', place: 'playita', img: 'u-desierto', price: 700, cap: 12, left: 2, cat: 'bienestar',
      t: { es: 'Breathwork & baño de hielo', en: 'Breathwork & ice bath' },
      d: { es: 'Respiración guiada y exposición al frío con Ofelia.', en: 'Guided breathing and cold exposure with Ofelia.' } },
    { id: 'vinos', day: 18, time: '19:00', place: 'noroom', img: 'noroom-natural', price: 0, cap: 40, left: 21, cat: 'noroom',
      t: { es: 'Noche de vinos naturales', en: 'Natural wine night' },
      d: { es: 'Cata abierta con productores de Baja. Entrada libre con registro.', en: 'Open tasting with Baja producers. Free with RSVP.' } },
    { id: 'foto', day: 19, time: '11:00', place: 'centro', img: 'cine', price: 600, cap: 14, left: 6, cat: 'taller',
      t: { es: 'Taller de introducción a la fotografía', en: 'Intro to photography workshop' },
      d: { es: 'Luz, composición y tu celular. Café incluido.', en: 'Light, composition and your phone. Coffee included.' } }
  ],
  places: {
    centro: { es: 'Lab Centro', en: 'Lab Centro' },
    playita: { es: 'Lab Playita', en: 'Lab Playita' },
    noroom: { es: 'NoRoom · arriba de Playita', en: 'NoRoom · upstairs at Playita' }
  },
  cowork: [
    { id: 'dia', price: 250, unit: { es: 'día', en: 'day' }, t: { es: 'Pase de día', en: 'Day pass' }, f: { es: ['Escritorio compartido', 'Wifi de fibra', 'Un café de especialidad'], en: ['Shared desk', 'Fiber wifi', 'One specialty coffee'] }, demo: true },
    { id: 'semana', price: 1000, unit: { es: 'semana', en: 'week' }, t: { es: 'Semana nómada', en: 'Nomad week' }, f: { es: ['5 días de escritorio', 'Locker', '10% en barra'], en: ['5 desk days', 'Locker', '10% off at the bar'] }, demo: true, best: true },
    { id: 'oficina', price: 2500, unit: { es: 'desde', en: 'from' }, t: { es: 'Oficina privada', en: 'Private office' }, f: { es: ['Para 1–4 personas', 'Llave propia', 'Sala de juntas'], en: ['For 1–4 people', 'Your own key', 'Meeting room'] } }
  ],
  // Horario en hora de Baja California Sur (America/Mazatlan). 0 = domingo.
  hours: {
    centro: { 1: [7.5, 15], 2: [7.5, 15], 3: [7.5, 15], 4: [7.5, 15], 5: [7.5, 15], 6: [7.5, 15] },
    playita: { 0: [8, 19], 1: [8, 15.5], 2: [8, 15.5], 3: [8, 19], 4: [8, 19], 5: [8, 19], 6: [8, 19] },
    noroom: { 4: [19, 24], 5: [19, 24], 6: [19, 24] }
  }
};
