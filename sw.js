/* 꾸다방 3 위키 — 이미지 캐시 (build.py 가 그대로 복사함)
   img/ 아래 그림은 파일 이름에 내용 해시가 붙어 있어서, 한 번 받으면 다시 받을 필요가 없다.
   → 캐시에 있으면 캐시에서 바로, 없으면 받아서 캐시에 넣는다. 그림이 바뀌면 이름이 바뀌니 새로 받는다.
   index.html 같은 나머지 요청은 건드리지 않는다(평소처럼 서버에서 받음). */
var CACHE = 'ggd3-img-v1';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.indexOf('/img/') < 0) return;
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res.ok) {
          c.put(req, res.clone());
          /* 같은 그림의 옛 버전(이름만 다른 것)은 지운다 */
          var base = url.pathname.replace(/\.[0-9a-f]{8,}\.(\w+)$/, '');
          c.keys().then(function (ks) { ks.forEach(function (k) {
            var p = new URL(k.url).pathname;
            if (p !== url.pathname && p.replace(/\.[0-9a-f]{8,}\.(\w+)$/, '') === base) c.delete(k);
          }); });
        }
        return res;
      });
    });
  }));
});
