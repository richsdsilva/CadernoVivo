// Guarda o CadernoVivo no celular para funcionar sem internet.
const VERSAO = 'cadernovivo-1798393968';
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icone.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('cadernovivo-') && k !== VERSAO) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    const cofre = await caches.open(VERSAO), guardado = await cofre.match(e.request, { ignoreSearch: true });
    const rede = fetch(u.href, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(cofre.put(u.origin + u.pathname, r.clone())); return r; });
    if (!guardado) return rede;
    const demora = new Promise(ok => setTimeout(ok, 2500, guardado)); // internet lenta: usa o guardado
    return Promise.race([rede.then(r => r.ok ? r : guardado).catch(() => guardado), demora]);
  })());
});
