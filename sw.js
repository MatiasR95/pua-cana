// Works with no signal: the build lists its own files in archivos.json, and the whole app is cached on the
// first visit. Pages and trip data go network-first (3 s), everything else is hashed and cache-first.
const CACHE = 'pua-cana-f0017a86a44e'
// Hotel photos live on the hotel's server. The ones already seen are kept apart, so an update does not lose them.
const FOTOS = 'pua-cana-fotos', FOTO = 'https://hotel.hardrock.com/punta-cana/files/'
// ignoreVary: hosts that answer "Vary: Origin" would otherwise make module scripts miss the cache.
const at = (p) => new URL(p, self.registration.scope).href

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const lista = await (await fetch(at('archivos.json'), { cache: 'no-store' })).json()
    const c = await caches.open(CACHE)
    await c.addAll(['./', ...lista].map(at))
    await self.skipWaiting()
  })())
})
self.addEventListener('activate', (e) => {
  // Only this app's caches: it may share its origin with the main trips app.
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('pua-cana-') && k !== CACHE && k !== FOTOS).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
async function redPrimero(req, clave) {
  const c = await caches.open(CACHE)
  const red = fetch(req).then((r) => {
    if (r.ok) c.put(clave, r.clone())
    return r
  })
  const guardado = await c.match(clave, { ignoreVary: true })
  if (!guardado) return red
  return Promise.race([red.catch(() => guardado), new Promise((ok) => setTimeout(() => ok(guardado), 3000))])
}
async function foto(req) {
  const c = await caches.open(FOTOS)
  const hay = await c.match(req.url)
  if (hay) return hay
  const r = await fetch(req)
  // Another site's picture comes back opaque: status unreadable, still good to show and to keep.
  if (r.ok || r.type === 'opaque') {
    await c.put(req.url, r.clone())
    const l = await c.keys()
    if (l.length > 90) await Promise.all(l.slice(0, l.length - 90).map((k) => c.delete(k)))
  }
  return r
}
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method === 'GET' && e.request.destination === 'image' && e.request.url.startsWith(FOTO)) return e.respondWith(foto(e.request))
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  if (e.request.mode === 'navigate') e.respondWith(redPrimero(e.request, at('./')))
  else if (url.pathname.endsWith('.sellado.json') || url.pathname.endsWith('/datos/hotel.json')) e.respondWith(redPrimero(e.request, url.origin + url.pathname))
  else e.respondWith(caches.open(CACHE).then(async (c) => (await c.match(e.request, { ignoreVary: true, ignoreSearch: true })) ?? fetch(e.request)))
})
