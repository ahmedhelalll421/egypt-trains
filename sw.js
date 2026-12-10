const CACHE = 'egtrains-v10';
const ASSETS = ['./', './trains.json', './manifest.webmanifest'];

const OFFLINE = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="width=device-width,initial-scale=1"><title>قطارات مصر</title></head>'
  + '<body style="font-family:system-ui,Tahoma,sans-serif;background:#f4f2ec;color:#14171a;padding:28px 20px;line-height:1.7">'
  + '<h1 style="font-size:19px;margin:0 0 10px">مفيش اتصال بالنت دلوقتي</h1>'
  + '<p style="margin:0 0 16px;color:#697075">الجدول محتاج اتصال مرة واحدة على الأقل عشان يتحمّل. رجّع النت وافتح التطبيق تاني.</p>'
  + '<p><a href="./" style="color:#0f7b6c;font-weight:700">جرّب تاني</a></p></body></html>';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== location.origin) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((r) => {
        if (r && r.ok) {
          const cp = r.clone();
          caches.open(CACHE).then((c) => c.put(req, cp)).catch(() => {});
        }
        return r;
      }).catch(() => caches.match(req)
        .then((hit) => hit || caches.match('./'))
        .then((hit) => hit || new Response(OFFLINE, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        }))
      )
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req).then((r) => {
        if (r && r.ok && r.type === 'basic') {
          const cp = r.clone();
          caches.open(CACHE).then((c) => c.put(req, cp)).catch(() => {});
        }
        return r;
      }).catch(() => hit || Response.error());
      return hit || net;
    })
  );
});
