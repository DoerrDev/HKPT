const CACHE='hkpt-v4';
const SHELL=['./','./index.html','./css/app.css','./js/app.js','./js/storage.js',
  './js/mtr.js','./js/bus.js','./js/light.js','./data/mtr-stations.js',
  './manifest.json','./favicon.ico','./icons/icon-192.png','./icons/icon-512.png',
  './icons/icon-maskable-192.png','./icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png','./icons/favicon-32.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.hostname.includes('data.gov.hk')||u.hostname.includes('etabus')){
    return; // 实时 API 直连，不缓存
  }
  e.respondWith(
    caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
      if(resp.ok&&e.request.method==='GET'){const cp=resp.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}
      return resp;
    }).catch(()=>caches.match('./index.html')))
  );
});
