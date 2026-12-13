/* مساحة | GIS — service worker: تنقل فوري بين التابات */
const V = 'masaha-1.5.12';
const ASSETS = ['./','index.html','about.html','maps.html','tools.html','sources.html','courses.html','settings.html','account.html','style.css','i18n.js','nav.js','auth.js','auth.css','app.js','track.js','courses-data.js','settings.js','store.js','maps.js','sources.js','sourcesui.js','tools2.js','toolsui.js','calc.js','draw.js','chat.js','chatpanel.js','counts.js','dhikr.js','upd.js','worldmap.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })));
});
