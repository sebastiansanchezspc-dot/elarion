// sw.js — Elarion como app: lo que ya bajaste queda guardado, así abre al toque y se puede seguir jugando sin internet.
// Los archivos con ?v= no cambian nunca: salen del guardado. La página se pide siempre a la red primero, para tener la última versión.
const C = 'elarion-app-1', GUARDA = /(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com|www\.gstatic\.com)$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('elarion-app-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const red = (r, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('lento')), ms); fetch(r).then(x => { clearTimeout(t); ok(x) }, x => { clearTimeout(t); no(x) }) });
async function pon(r, x) {
  if (!x || !(x.ok || x.type === 'opaque') || x.status === 206) return; const c = await caches.open(C);
  try { const u = new URL(r.url); if (u.searchParams.has('v')) for (const k of await c.keys(r, { ignoreSearch: true })) if (k.url !== r.url) await c.delete(k); await c.put(r, x) } catch (e) { /* sin espacio: se sigue jugando desde la red */ }
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || r.headers.has('range') || !/^https?:$/.test(u.protocol)) return; const casa = u.origin === location.origin;
  if (!casa && !GUARDA.test(u.hostname)) return; if (/\/audio\/(?!efectos)/.test(u.pathname)) return; // la música va directo: el teléfono la pide por trozos
  if (r.mode === 'navigate') return e.respondWith((async () => { const c = await caches.open(C), K = new Request(new URL('./', location).href); try { const x = await red(r, 6000); if (x.ok) e.waitUntil(c.put(K, x.clone())); return x } catch (_) { return await c.match(K) || fetch(r) } })());
  if (!casa || u.searchParams.has('v')) return e.respondWith((async () => { const g = await caches.match(r); if (g) return g; const x = await fetch(r); e.waitUntil(pon(r, x.clone())); return x })());
  e.respondWith((async () => { try { const x = await fetch(r); e.waitUntil(pon(r, x.clone())); return x } catch (n) { const g = await caches.match(r, { ignoreSearch: true }); if (g) return g; throw n } })());
});
