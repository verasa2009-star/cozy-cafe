// 快樂小鎮的離線快取：圖片和配音下載過一次就存在手機裡，下次打開幾乎不用等。
// 圖片和配音的網址後面有 ?v=<檔案指紋>，圖換了指紋就變，所以可以放心一直用存起來的。
// 遊戲頁面本身每次都先上網拿最新版；沒有網路時才用存起來的。
const CACHE = 'happy-town-v1';   // sw 更新：2026-12-18 頁面不用瀏覽器舊快取

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // 有指紋的圖片、配音：先用存起來的，沒有才下載
  if (url.searchParams.has('v') && /\/(images|audio)\//.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) {
        // 同一個檔案的舊版本刪掉，手機空間才不會越用越多
        c.keys().then(ks => ks.forEach(k => { const u = new URL(k.url); if (u.pathname === url.pathname && u.search !== url.search) c.delete(k); }));
        c.put(req, res.clone());
      }
      return res;
    }));
    return;
  }

  // 頁面：先上網拿最新的，沒網路時用存起來的
  if (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/')) {
    // cache: 'no-cache'：每次都跟伺服器確認有沒有新版（不然瀏覽器會用 10 分鐘內的舊頁面）
    e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req)));
  }
});
