const CACHE = 'car-le-v118';
const ASSETS = [
  './', './index.html', './manifest.json', './icon-192.png', './icon-512.png'
];

self.addEventListener('install', e=>{
  e.waitUntil(
    caches.open(CACHE)
      .then(c=> Promise.all(ASSETS.map(a=> c.add(a).catch(()=>{}))))
      .then(()=> self.skipWaiting())
  );
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=> Promise.all(keys.filter(k=> k!==CACHE).map(k=> caches.delete(k))))
      .then(()=> self.clients.claim())
  );
});

self.addEventListener('fetch', e=>{
  const req = e.request;
  if(req.method !== 'GET') return;

  const isHTML = req.mode === 'navigate' ||
    (req.headers.get('accept') || '').includes('text/html');

  /* 网页内容：网络优先（有新版本立刻拿到），失败才用缓存 */
  if(isHTML){
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then(res=>{
          const copy = res.clone();
          caches.open(CACHE).then(c=> c.put(req, copy)).catch(()=>{});
          return res;
        })
        .catch(()=> caches.match(req).then(hit=> hit || caches.match('./index.html')))
    );
    return;
  }

  /* 图片、音乐：缓存优先（省流量、离线可用） */
  e.respondWith(
    caches.match(req).then(hit=> hit || fetch(req).then(res=>{
      const copy = res.clone();
      caches.open(CACHE).then(c=> c.put(req, copy)).catch(()=>{});
      return res;
    }).catch(()=> caches.match('./index.html')))
  );
});

/* 收到页面消息时立即接管 */
self.addEventListener('message', e=>{
  if(e.data === 'skipWaiting') self.skipWaiting();
});







































































