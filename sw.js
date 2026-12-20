// ทำให้แอปเปิดได้แม้ไม่มีอินเทอร์เน็ต
const CACHE = 'my-homework-v30';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'welcome.js', 'manifest.json', 'icon-180.png', 'icon-192.png'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});

// ใช้ไฟล์ล่าสุดจากเน็ตก่อน ถ้าออฟไลน์จึงใช้ไฟล์ที่เก็บไว้
self.addEventListener('fetch', event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
