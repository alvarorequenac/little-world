/* Keeps a full copy of the game on the device, so it opens and plays with no connection.
   While online, the newest files are fetched first and the copy is refreshed. */
const CACHE = 'little-world-v1';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'styles/main.css', 'styles/interface.css', 'content/secret-letter.js', 'content/music.js',
  ...['data-art', 'data-text', 'data-people', 'save', 'input', 'engine', 'camera', 'audio', 'world', 'player', 'actors', 'cats', 'animals', 'events', 'inventory', 'story', 'cafe', 'interactions', 'ui', 'journal', 'main'].map(f => `js/${f}.js`),
  ...['world', 'small', 'people', 'player'].map(f => `assets/sprites/${f}.png`),
  ...['village_0', 'village_1', 'village_2', 'village_3', 'cafe', 'cafe_green', 'cafe_night', 'bookshop', 'flowers', 'library', 'museum', 'overlook', 'title_sky', 'title_front'].map(f => `assets/backgrounds/${f}.png`),
  ...['panel', 'paper', 'leather', 'button', 'button_on', 'icon-192', 'icon-512'].map(f => `assets/ui/${f}.png`),
];
/* recordings named in content/music.js are kept too; a missing one is simply skipped */
self.window = self; let MUSIC = []; try { importScripts('content/music.js'); MUSIC = Object.values(self.LW.MUSIC_FILES || {}); } catch (e) { MUSIC = []; }
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))).then(() => Promise.all(MUSIC.map(f => c.add(f).catch(() => 0))))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('little-world-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  const range = /^bytes=(\d+)-(\d*)$/.exec(r.headers.get('range') || '');
  if (range) {                                             // browsers ask for audio in slices
    e.respondWith((async () => { const kept = await (await caches.open(CACHE)).match(r.url); if (!kept) return fetch(r); const b = await kept.arrayBuffer(), from = +range[1], to = range[2] ? Math.min(+range[2], b.byteLength - 1) : b.byteLength - 1; if (from > to) return new Response(null, { status: 416 }); return new Response(b.slice(from, to + 1), { status: 206, headers: { 'Content-Type': kept.headers.get('Content-Type') || 'audio/mpeg', 'Content-Range': `bytes ${from}-${to}/${b.byteLength}`, 'Accept-Ranges': 'bytes', 'Content-Length': String(to - from + 1) } }); })()); return;
  }
  e.respondWith((async () => {
    const c = await caches.open(CACHE), kept = await c.match(r, { ignoreSearch: true });
    const fresh = fetch(r.mode === 'navigate' ? r : new Request(r, { cache: 'no-cache' })).then(a => { if (a.ok && a.status === 200) c.put(r, a.clone()); return a; });
    if (!kept) return fresh.catch(() => r.mode === 'navigate' ? c.match('index.html') : Response.error());
    /* a slow connection should not hold the door shut: after two and a half seconds, use the copy */
    return Promise.race([fresh.then(a => a.ok ? a : kept).catch(() => kept), new Promise(ok => setTimeout(() => ok(kept), 2500))]);
  })());
});
