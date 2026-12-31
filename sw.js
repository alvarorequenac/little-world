/* Keeps a full copy of the game on the device, so it opens and plays with no connection.
   Every version is stored whole and opened whole: old and new files can never be mixed.
   After changing any file, run  node tools/stamp.js  so that devices know there is a new version. */
const VERSION = 'b3a6283c77', CACHE = 'little-world-' + VERSION;
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'style/main.css', 'style/interface.css', 'content/music.js',
  ...['data-art', 'data-text', 'data-people', 'data-es', 'i18n', 'save', 'input', 'engine', 'camera', 'audio', 'world', 'player', 'actors', 'cats', 'animals', 'island', 'friends', 'events', 'inventory', 'story', 'cafe', 'interactions', 'ui', 'bakery', 'journal', 'main'].map(f => `src/${f}.js`),
  ...['world', 'small', 'people', 'player'].map(f => `art/sprites/${f}.png`),
  ...['village_0', 'village_1', 'village_2', 'village_3', 'cafe', 'cafe_green', 'cafe_night', 'bookshop', 'flowers', 'library', 'museum', 'overlook', 'island_0', 'island_1', 'island_2', 'title_sky', 'title_front'].map(f => `art/backgrounds/${f}.png`),
  ...['panel', 'paper', 'leather', 'button', 'button_on', 'icon-192', 'icon-512'].map(f => `art/ui/${f}.png`),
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
    if (kept && !u.pathname.endsWith('/content/music.js')) return kept;                    // this version, whole
    const fresh = fetch(r).then(a => { if (kept && a.ok) c.put(r, a.clone()); return a; });
    if (!kept) return fresh.catch(() => r.mode === 'navigate' ? c.match('index.html') : Response.error());
    return Promise.race([fresh.then(a => a.ok ? a : kept).catch(() => kept), new Promise(ok => setTimeout(() => ok(kept), 1500))]);
  })());
});
