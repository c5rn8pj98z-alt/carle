const CACHE = 'car-le-v32';
const ASSETS = [
  './', './index.html', './manifest.json', './icon-192.png', './icon-512.png',
  './bgm/1.mp3','./bgm/2.mp3','./bgm/3.mp3','./bgm/4.mp3','./bgm/5.mp3',
  './bgm/6.mp3','./bgm/7.mp3','./bgm/8.mp3','./bgm/9.mp3','./bgm/10.mp3'
];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=> Promise.all(
    ASSETS.map(a=> c.add(a).catch(()=> {}))
  )).then(()=> self.skipWaiting()));
});
self.addEventListener('activate', e=>{
  e.waitUntil(caches.keys().then(keys=> Promise.all(keys.filter(k=> k!==CACHE).map(k=> caches.delete(k)))).then(()=> self.clients.claim()));
});
self.addEventListener('fetch', e=>{
  if(e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit=> hit || fetch(e.request).then(res=>{
    const copy = res.clone();
    caches.open(CACHE).then(c=> c.put(e.request, copy)).catch(()=>{});
    return res;
  }).catch(()=> caches.match('./index.html'))));
});




















