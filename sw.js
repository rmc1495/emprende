/*
  Service worker de COTE EMPRENDE.
  Guarda las páginas y herramientas en el teléfono o la computadora
  para que sigan abriendo cuando no hay internet.

  Las páginas siempre se piden primero a internet, así que los cambios
  que se publiquen se ven de inmediato. La copia guardada solo se usa
  cuando no hay conexión.

  Si agrega una herramienta nueva, súmela a la lista PAGINAS para que
  funcione sin internet aunque el estudiante nunca la haya abierto.
  Use la dirección corta, sin .html, por ejemplo '/herramientas/canvas'.
*/

const VERSION = 'v5';
const CACHE = 'cote-emprende-' + VERSION;

const PAGINAS = [
  '/',
  '/herramientas',
  '/materiales',
  '/expotecnica',
  '/galeria',
  '/simulacro',
  '/404.html',
  '/css/sitio.css',
  '/herramientas/calculadoracostos',
  '/herramientas/calculadoraEnergia',
  '/herramientas/canvas',
  '/herramientas/carretica',
  '/herramientas/desingthinking',
  '/herramientas/mapa_empatia',
  '/herramientas/negociacion',
  '/herramientas/pestel_foda',
  '/herramientas/pmv',
  '/herramientas/ruleta',
  '/herramientas/scamperejer',
  '/herramientas/scamperexp',
  '/img/escudo.jpg',
  '/img/mep.jpg',
  '/img/cotepecos.jpg',
  '/img/favicon.ico',
  '/img/favicon-16x16.png',
  '/img/favicon-32x32.png',
  '/img/apple-touch-icon.png',
  '/img/android-chrome-192x192.png',
  '/img/android-chrome-512x512.png',
  '/site.webmanifest'
];

// Librerías externas que usan las herramientas para PDF, Excel y gráficos.
// Si alguna no se puede descargar, el resto se guarda igual.
const LIBRERIAS = [
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'
];

// Sitios externos cuyos archivos se pueden guardar para usar sin internet.
const EXTERNOS = [
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdnjs.cloudflare.com'
];

const SIN_CONEXION = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Sin conexión · COTE EMPRENDE</title>
<style>
  body{margin:0;font-family:system-ui,sans-serif;background:#fff;color:#22283A;
       display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:1.5rem}
  h1{color:#14235C;font-family:Georgia,serif}
  a{display:inline-block;margin-top:1rem;background:#14235C;color:#fff;text-decoration:none;
    padding:.8rem 1.6rem;border-radius:6px;border-bottom:3px solid #C9A227;font-weight:600}
</style></head>
<body><main>
  <h1>Sin conexión</h1>
  <p>Esta página todavía no está guardada en este dispositivo.<br>Vuelva a intentarlo cuando tenga internet.</p>
  <a href="/index.html">Ir a la página principal</a>
</main></body></html>`;

self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(PAGINAS);
    await Promise.all(LIBRERIAS.map((url) => cache.add(url).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    const nombres = await caches.keys();
    await Promise.all(nombres
      .filter((n) => n.startsWith('cote-emprende-') && n !== CACHE)
      .map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;

  const url = new URL(pedido.url);
  const propio = url.origin === self.location.origin;

  // Los videos se piden por partes y no conviene guardarlos.
  if (propio && /\.(mp4|webm)$/i.test(url.pathname)) return;

  if (pedido.mode === 'navigate') {
    if (propio) evento.respondWith(paginaPrimeroInternet(pedido));
    return;
  }

  if (propio || EXTERNOS.includes(url.hostname)) {
    evento.respondWith(guardadoYActualizar(evento, pedido));
  }
});

// Páginas: primero internet. Sin conexión, la copia guardada.
async function paginaPrimeroInternet(pedido) {
  const cache = await caches.open(CACHE);
  try {
    const respuesta = await fetch(pedido);
    if (respuesta.ok) cache.put(pedido, respuesta.clone());
    return respuesta;
  } catch (error) {
    const guardada = await buscarPagina(cache, pedido);
    if (guardada) return guardada;
    return new Response(SIN_CONEXION, {
      status: 503,
      headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
}

// Una misma página puede pedirse como /materiales, /materiales.html o /index.html.
// Si no está guardada con la dirección pedida, se prueba con la otra forma.
async function buscarPagina(cache, pedido) {
  const opciones = { ignoreSearch: true };
  const guardada = await cache.match(pedido, opciones);
  if (guardada) return guardada;
  const url = new URL(pedido.url);
  let otra = null;
  if (url.pathname === '/index.html') otra = '/';
  else if (url.pathname.endsWith('.html')) otra = url.pathname.slice(0, -5);
  else if (!url.pathname.endsWith('/')) otra = url.pathname + '.html';
  return otra ? cache.match(otra, opciones) : undefined;
}

// Imágenes, fuentes y librerías: se entrega la copia guardada al instante
// y por detrás se descarga la versión nueva para la próxima vez.
async function guardadoYActualizar(evento, pedido) {
  const cache = await caches.open(CACHE);
  const guardada = await cache.match(pedido);
  const deInternet = fetch(pedido).then((respuesta) => {
    if (respuesta.ok || respuesta.type === 'opaque') cache.put(pedido, respuesta.clone());
    return respuesta;
  });
  if (guardada) {
    evento.waitUntil(deInternet.catch(() => {}));
    return guardada;
  }
  return deInternet;
}
