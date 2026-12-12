// แคชไฟล์ไว้ในเครื่อง ให้เปิดเร็วและภาพไม่ต้องโหลดใหม่
const CACHE = "esp-v28";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !k.startsWith("esp-img-") && !k.includes("transformers")).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  const isPage = req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  if (isPage) {
    // หน้าเว็บ: เอาของใหม่ก่อน ถ้าออฟไลน์ใช้ของในแคช
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req)));
    return;
  }
  // ภาพ/สคริปต์/สไตล์ (มีเลขเวอร์ชันในลิงก์): ใช้แคชก่อน
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  })));
});
