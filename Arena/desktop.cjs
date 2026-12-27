/* The Windows shortcut owns no resident service. Each launch opens a new
   window of this exact release or starts the read-only loopback host. */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID, randomBytes, createHash} = require('node:crypto');
const {spawn} = require('node:child_process');
const {bundle, readField, etag, routeMonitor, trialScripts} = require('./runtime.cjs');
const project = path.dirname(__dirname);
const host = '127.0.0.1', port = 47632;
const origin = 'http://' + host + ':' + port;
const timeout = 180000;
const digest = data => createHash('sha256').update(data).digest('hex').slice(0, 24);
const implementation = ['desktop.cjs', 'runtime.cjs', 'desktop-client.js', '../Kinetics/field-files.cjs',
  'content/tags.js', 'samples/catalog.js', 'content/routes.js', 'content/art-library.js']
  .map(name => digest(fs.readFileSync(path.join(__dirname, name)))).join('.');

// Include the running host implementation as well as the current page.
// A legacy host or a separate checkout cannot masquerade as this release
// simply by using the same port or directory name.
function identity(root = project) {
  return {app: 'arena/1', instance: digest(path.resolve(root)),
    release: digest(implementation + bundle(root).revision)};
}

// Compare with this window's live catalog, even after several skipped edits.
function routeSummary(before, after, label='扩展配方') {
  const changes = new Map();
  function note(kind, id, source) {
    if (!changes.has(kind)) changes.set(kind, {count:0, example:id + ' · ' + source});
    changes.get(kind).count++;
  }
  for (const [id, row] of after) {
    const prior = before.get(id);
    if (!prior) note('新增', id, row.source);
    else {
      if (row.digest !== prior.digest) note('修改', id, row.source);
      if (row.source !== prior.source) note('更换来源', id, prior.source + ' → ' + row.source);
    }
  }
  for (const [id, row] of before) if (!after.has(id)) note('移除', id, row.source);
  if (!changes.size) {
    const prior = before.keys();
    for (const [id, row] of after) if (prior.next().value !== id) note('调整顺序', id, row.source);
  }
  const lines = [label + ' ' + before.size + ' → ' + after.size + ' 条'];
  for (const [kind, {count, example}] of changes)
    lines.push(kind + ' ' + count + ' 条 · ' + example + (count > 1 ? ' 等' : ''));
  return lines.join('\n').slice(0, 760).toWellFormed();
}

// A modified study might have no approved record. Report its file directly
// and reserve approval counts for changes to the approved index itself.
function librarySummary(before, after) {
  const lines = [];
  const approved = routeSummary(before?.index || new Map(), after?.index || new Map(), '入库招式');
  if (approved.includes('\n')) lines.push(approved);
  const prior = before?.hashes || new Map(), current = after?.hashes || new Map();
  const changes = new Map();
  for (const name of new Set([...current.keys(), ...prior.keys()])) {
    if (prior.get(name) === current.get(name)) continue;
    if (name === 'content/library/approved.js' && lines.length) continue;
    const kind = !prior.has(name) ? '新增' : !current.has(name) ? '移除' : '修改';
    const label = trialScripts.includes(name) ? '试招脚本' : name.startsWith('samples/') ? '样板脚本' :
      name === 'content/library/approved.js' ? '入库清单' : '街区脚本';
    const key = kind + label;
    if (!changes.has(key)) changes.set(key, []);
    changes.get(key).push(path.posix.join('Arena', name));
  }
  for (const [key, names] of changes)
    lines.push(key + ' ' + names.length + ' 份 · ' + names.slice(0,3).join('、') + (names.length>3 ? ' 等' : ''));
  return lines.join('\n') || '招式脚本加载顺序有变动';
}

function handler(onIdle, root = project) {
  const clients = new Map();
  const hostSession = randomUUID();
  const inspectRoutes = routeMonitor(root);
  // Share a polling round across windows. The same window's next poll,
  // an explicit check, or a fresh launch always gets a new scan.
  let round;
  function poll(client, now, manual) {
    if (!round || manual || round.served.has(client) || now - round.time >= 2500) {
      round = {time:now, served:new WeakSet(), routes:inspectRoutes()};
      try {
        round.field = readField(root);
        round.tag = etag(round.field);
      } catch (error) { round.fieldError = error; }
    }
    round.served.add(client);
    return round;
  }
  function touch() {
    let expires = 0;
    for (const client of clients.values()) expires = Math.max(expires, client.expires);
    const remaining = clients.size ? expires - Date.now() : 2500;
    onIdle?.(Math.max(1, remaining));
  }
  return (req, res) => {
    const notices = {};
    const send = (status, data, extra = {}) => {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Cross-Origin-Resource-Policy': 'same-origin',
        'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
        ...notices,
        ...extra
      });
      res.end(typeof data === 'string' ? data : JSON.stringify(data));
    };
    if (req.headers.host !== host + ':' + port ||
        (req.headers.origin && req.headers.origin !== origin) ||
        (req.headers['sec-fetch-site'] && !['none', 'same-origin'].includes(req.headers['sec-fetch-site'])))
      return send(403, {});
    if (req.method !== 'GET') return send(405, {}, {Allow: 'GET'});
    const requested = /^\/\?routes=([a-f0-9]{64})$/.exec(req.url)?.[1];
    try {
      if (req.url === '/identity') return send(200, identity(root));
      if (req.url === '/favicon.ico') return send(204, '');
      const now = Date.now();
      for (const [id, client] of clients) if (client.expires <= now) clients.delete(id);
      if (req.url === '/' || requested) {
        round = undefined;
        const routes = inspectRoutes(!!requested);
        // A 204 navigation leaves the previous document and its attempt alive.
        if (requested && (routes.routeError || routes.routeTag !== requested)) return send(204, '');
        const token = randomUUID(), nonce = randomBytes(24).toString('base64url');
        const {html} = bundle(root, {desktop: true, token, nonce, routeSnapshot: routes, confirmed: !!requested, hostSession});
        clients.set(token, {expires:now + timeout, index:routes.index, library:routes.library, tag:routes.routeTag});
        touch();
        return send(200, html, {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': "default-src 'none'; script-src 'nonce-" + nonce +
            "'; style-src 'unsafe-inline'; img-src data: blob:; connect-src 'self'; " +
            "frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
        });
      }
      const id = req.headers['x-city'];
      if (!clients.has(id)) return send(403, {error: '窗口已过期，请重新打开技能开发区'});
      if (req.url === '/api/detach') {
        clients.delete(id);
        touch();
        return send(200, {closed: true});
      }
      if (req.url !== '/api/field-files') return send(404, {});
      const client = clients.get(id);
      client.expires = now + timeout;
      touch();
      // Keep the Field ETag independent. A 304 can still report a route edit.
      const {routes, field, tag, fieldError} = poll(client, now, req.headers['x-arena-check'] === '1');
      notices['X-Arena-Routes'] = routes.routeError
        ? 'error:' + encodeURIComponent(routes.routeError) : routes.routeTag;
      if (!routes.routeError && routes.routeTag !== client.tag) {
        if (client.pending !== routes.routeTag) {
          client.pending = routes.routeTag;
          const lines=[];
          if(client.library?.revision!==routes.library?.revision)
            lines.push(librarySummary(client.library,routes.library));
          const extension=routeSummary(client.index, routes.index);
          if(!lines.length || extension.includes('\n'))lines.push(extension);
          client.summary = encodeURIComponent(lines.join('\n').slice(0,1200).toWellFormed());
        }
        notices['X-Arena-Route-Summary'] = client.summary;
      }
      if (fieldError) throw fieldError;
      if (req.headers['if-none-match'] === tag) return send(304, '', {ETag: tag});
      return send(200, field, {ETag: tag});
    } catch (error) {
      // A navigation to a JSON error would destroy the old document. Its
      // still-running client reports the failed replacement on the next poll.
      if (requested) return send(204, '');
      if (req.url === '/api/field-files' && !error.code)
        return send(400, {error: error.message.slice(0, 180)});
      return send(500, {error: '无法加载本地训练文件，请检查项目目录。'});
    }
  };
}

function findBrowser(env = process.env, exists = fs.existsSync) {
  const candidates = [
    ['ProgramFiles(x86)', 'Microsoft/Edge/Application/msedge.exe'],
    ['ProgramFiles', 'Microsoft/Edge/Application/msedge.exe'],
    ['LOCALAPPDATA', 'Microsoft/Edge/Application/msedge.exe'],
    ['ProgramFiles', 'Google/Chrome/Application/chrome.exe'],
    ['ProgramFiles(x86)', 'Google/Chrome/Application/chrome.exe'],
    ['LOCALAPPDATA', 'Google/Chrome/Application/chrome.exe']
  ];
  return candidates.map(([key, rest]) => env[key] && path.join(env[key], rest))
    .find(file => file && exists(file));
}

function openWindow(app = findBrowser(), launch = spawn) {
  const manual = () => console.log(origin + '/');
  if (!app) return manual();
  const child = launch(app, ['--app=' + origin + '/', '--window-size=1420,950'],
    {detached: true, stdio: 'ignore', shell: false});
  child.once('error', manual);
  child.unref();
}

function checkExisting(expected, get = http.get) {
  return new Promise(resolve => {
    let done = false;
    const finish = result => {
      if (done) return;
      done = true;
      clearTimeout(deadline);
      resolve(result);
    };
    const deadline = setTimeout(() => { request.destroy(); finish(false); }, 2000);
    const request = get(origin + '/identity', {agent: false}, response => {
      let raw = '';
      response.setEncoding('utf8');
      response.on('data', part => {
        raw += part;
        if (raw.length > 512) { response.destroy(); finish(false); }
      });
      response.once('end', () => finish(response.statusCode === 200 && raw === JSON.stringify(expected)));
      response.once('error', () => finish(false));
      response.once('aborted', () => finish(false));
    });
    request.once('error', () => finish(false));
  });
}

function start({create = http.createServer, open = openWindow, probe = checkExisting} = {}) {
  const expected = identity();
  let timer;
  const schedule = ms => {
    clearTimeout(timer);
    timer = setTimeout(() => { server.close(); server.closeIdleConnections(); }, ms);
  };
  const server = create(handler(schedule));
  server.headersTimeout = 8000;
  server.requestTimeout = 10000;
  server.once('error', async error => {
    if (error.code !== 'EADDRINUSE') throw error;
    if (await probe(expected)) return open();
    console.error('The local port belongs to a different build or application.');
    process.exitCode = 1;
  });
  server.listen({host, port, exclusive: true}, () => { schedule(60000); open(); });
}

if (require.main === module) start();
module.exports = {handler, origin, identity, checkExisting, findBrowser, openWindow, start};
