/* Drives an installed Chrome or Edge directly, with nothing to install. Needs Node 22 or later. */
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const FOUND = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => p && fs.existsSync(p));
module.exports = async function (o = {}) {
  if (!FOUND) throw Error('No Chrome found. Set CHROME to its path.');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lw-')), pr = spawn(FOUND, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--allow-file-access-from-files=false', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const url = await new Promise((ok, no) => { let b = ''; pr.stderr.on('data', d => { b += d; const m = b.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); setTimeout(() => no(Error('Chrome did not start')), 20000); });
  const port = new URL(url).port, list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(), ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(ok => ws.onopen = ok);
  let n = 0; const wait = new Map(), errors = [], B = { errors, pid: pr.pid };
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const w = wait.get(m.id); wait.delete(m.id); m.error ? w[1](Error(m.error.message)) : w[0](m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') errors.push((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text);
    if (m.method === 'Runtime.consoleAPICalled' && /error|warning/.test(m.params.type)) errors.push(m.params.type + ': ' + m.params.args.map(a => a.value || a.description).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') errors.push(m.params.entry.text + ' ' + (m.params.entry.url || '')); };
  const send = B.send = (method, params = {}) => new Promise((ok, no) => { const id = ++n; wait.set(id, [ok, no]); ws.send(JSON.stringify({ id, method, params })); });
  for (const d of ['Runtime', 'Page', 'Log', 'Network']) await send(d + '.enable');
  B.size = (w, h, touch = false, dpr = 1) => Promise.all([send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: touch }), send('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: 5 })]);
  B.eval = async (s, ms = 120000) => { const r = await Promise.race([send('Runtime.evaluate', { expression: `(async()=>{${s}})()`, awaitPromise: true, returnByValue: true }), new Promise((_, no) => setTimeout(() => no(Error('no answer after ' + ms / 1000 + ' s')), ms).unref())]); if (r.exceptionDetails) throw Error((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text); return r.result.value; };
  B.wait = ms => new Promise(ok => setTimeout(ok, ms)); B.until = async (s, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await B.eval('return !!(' + s + ')')) return true; } catch (e) { } await B.wait(60); } throw Error('Waited too long for: ' + s); };
  B.go = async u => { await send('Page.navigate', { url: u }); await B.until("window.LW && LW.E && LW.E.t !== undefined && document.getElementById('title').classList.contains('on')", 30000); };
  B.shot = async f => fs.writeFileSync(f, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  const KEY = { KeyE: ['e', 69], Enter: ['Enter', 13], Escape: ['Escape', 27], Space: [' ', 32], ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40], ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39], KeyW: ['w', 87], KeyA: ['a', 65], KeyS: ['s', 83], KeyD: ['d', 68], KeyJ: ['j', 74], KeyP: ['p', 80], Tab: ['Tab', 9] };
  B.down = c => send('Input.dispatchKeyEvent', { type: 'keyDown', code: c, key: KEY[c][0], windowsVirtualKeyCode: KEY[c][1] }); B.up = c => send('Input.dispatchKeyEvent', { type: 'keyUp', code: c, key: KEY[c][0], windowsVirtualKeyCode: KEY[c][1] }); B.key = async (c, ms = 40) => { await B.down(c); await B.wait(ms); await B.up(c); };
  B.tap = async (x, y) => { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await B.wait(40); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
  B.click = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
  B.close = async () => { try { await send('Browser.close'); } catch (e) { } pr.kill(); await B.wait(400); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { } };
  return B;
};
