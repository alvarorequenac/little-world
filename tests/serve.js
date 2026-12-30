/* A tiny local server: node tests/serve.js [port] */
const http = require('http'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
module.exports = port => new Promise(ok => { const s = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end('Not here'); }
  r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}); s.listen(port, '127.0.0.1', () => ok(s)); });
if (require.main === module) { const p = +process.argv[2] || 8080; module.exports(p).then(() => console.log('The little world is at http://localhost:' + p)); }
