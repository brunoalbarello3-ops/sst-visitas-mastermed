const CACHE_PREFIX = 'sst-visitas-proplus-';
const CACHE_NAME = `${CACHE_PREFIX}v10`;
const APP_BASE = self.registration.scope;
const APP_SHELL = [
  APP_BASE,
  new URL('index.html', APP_BASE).href,
  new URL('manifest.webmanifest', APP_BASE).href,
  new URL('icons/icon-192.png', APP_BASE).href,
  new URL('icons/icon-512.png', APP_BASE).href,
  new URL('icons/icon-512-maskable.png', APP_BASE).href
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(CACHE_PREFIX)&&k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if(event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if(url.origin !== self.location.origin) return;
  if(event.request.mode === 'navigate'){
    event.respondWith(
      fetch(event.request).then(response=>{
        if(response && response.ok){
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(event.request,copy)).catch(()=>{});
        }
        return response;
      }).catch(()=>{
        return caches.match(event.request).then(cached=>{
          return cached||caches.match(new URL('index.html',APP_BASE).href);
        });
      })
    );
    return;
  }
  event.respondWith(caches.open(CACHE_NAME).then(cache => cache.match(event.request).then(cached => cached || fetch(event.request).then(response=>{
    if(response && response.ok) cache.put(event.request,response.clone()).catch(error=>console.warn('Falha ao atualizar o cache do SST VISITAS:',error));
    return response;
  }).catch(error=>{
    if(event.request.mode==='navigate') return cache.match(new URL('index.html', APP_BASE).href);
    throw error;
  }))));
});
