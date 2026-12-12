# Tenacity Telescope · sitio web

Sitio estático (HTML + CSS + JS, sin compilar). Colimación a domicilio, noches de observación y el Tenacity, Dobson de 10″ diseñado por Integrity Research Program. Colima, Villa de Álvarez y Comala.

## Verlo en tu compu

```
node serve.js 5197
```

Abre http://localhost:5197. También funciona en cualquier hosting estático (GitHub Pages, Netlify, etc.): sube la carpeta tal cual.

## Qué cambiar antes de publicar

Casi todo vive en el objeto `CONFIG`, al inicio de `assets/js/main.js`.

| Qué | Dónde | Nota |
|---|---|---|
| WhatsApp | `CONFIG.whatsapp` (solo dígitos, con 52) y `CONFIG.whatsappVisible` | Hoy tiene el número de Integrity: confírmalo. |
| Precios | `CONFIG.precios` | Un solo lugar; la página se llena sola desde ahí. |
| Aviso de IVA | `CONFIG.avisoIVA` | `true` muestra «Precios sujetos a confirmación de IVA». `false` lo oculta en toda la página. |
| Promo de lanzamiento (3 colimaciones gratis) | `CONFIG.promo.activa` | `false` la quita: banda, mensaje y nota. |
| Mensajes de WhatsApp | `CONFIG.mensajes` | Uno por sección (botón flotante y botones). |
| Nombre / logo | `index.html` (símbolo `#t2`), `assets/img/favicon.svg` | Variantes del T² en `logo-variantes.html`. |
| Fotos | `assets/img/` | Ver abajo. |
| Reseñas | `index.html`, sección `#resenas` (tiene `hidden`) | Actívala solo cuando haya reseñas reales: quita `hidden` y pon textos con nombre y permiso. |
| Fechas «Cielo 2027» | `index.html`, sección `#cielo` | Júpiter 10 feb y Marte 19 feb vienen del plan; abril, Eta Acuáridas y Saturno también (revísalas). |

## Fotos temporales (reemplazar por propias)

Son de Unsplash, libres de uso, marcadas como temporales en el pie de página.

- `luna.webp` / `luna-sm.webp`: Luna grande que se revela con el scroll.
- `telescopio-noche.webp`: noche de observación.
- `telescopio-colina.webp`: miniatura en el portal. La imagen para compartir en redes es `og.jpg` (captura de la portada).
- `grupo-estrellas.webp`: hoy no se usa.

Cuando tengas fotos propias (Dobson en Comala, gente en el ocular, antes/después de una colimación) reemplaza con el mismo nombre y tamaño parecido, y quita «Fotos temporales de Unsplash» del pie.

## Notas

- El interferograma de la sección Tenacity es ilustrativo: muestra cómo se lee un reporte, no es la medición de un espejo real.
- Los formularios no mandan nada a un servidor: abren WhatsApp con el mensaje ya escrito.
- «Luz roja» (botón del encabezado) tiñe la página para usarla de noche sin perder la adaptación del ojo.
- Respeta «reducir movimiento» del sistema.

## Cosmos (remake espacial, 2026-12-12)

- `assets/js/cosmos.js`: fondo WebGL fijo con la Vía Láctea, estrellas y un astro por sección (posiciones en la función `bodies`). Sin WebGL queda un cielo en CSS.
- `assets/js/fx.js`: títulos que giran, tarjetas que se inclinan y cometa de los pasos.
- `assets/css/cosmos.css`: estética del remake; se carga después de `style.css`. Si lo quitas junto con `cosmos.js` y `fx.js`, vuelve el diseño anterior.
- Al cambiar CSS o JS, sube el número de `?v=` en `index.html`.

### Créditos de `assets/img/cosmos/`

| Archivo | Origen | Uso |
|---|---|---|
| `sol` | NASA/SDO, AIA 304 Å, 10 may 2024 00:18 UT. Cortesía de NASA/SDO y los equipos científicos AIA, EVE y HMI | Dominio público, con crédito. Proyectada a esfera: la cara visible se repite en espejo por detrás |
| `luna-mapa` | NASA/Goddard, CGI Moon Kit (LRO) | Dominio público |
| `jupiter` | NASA/JPL/Space Science Institute, PIA07782 (Cassini) | Dominio público |
| `marte` | NASA/JPL/USGS, mosaico Viking MDIM 2.1 | Dominio público |
| `tierra` | NASA/Goddard, Blue Marble 2002 | Dominio público |
| `via-lactea` | NASA/Goddard, Deep Star Maps 2020 | Dominio público |

Cada una tiene versión `-sm` para celular.
