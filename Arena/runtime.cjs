/* index.html owns the load order for disk, portable HTML and desktop. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const {scan} = require('../Kinetics/field-files.cjs');
const project = path.dirname(__dirname);

const hash = text => createHash('sha256').update(text).digest('hex');
const etag = data => '"' + hash(JSON.stringify(data)) + '"';

// Run the trusted scripts once, in page order. The isolated catalog cannot
// change a live game or pre-empt the classic Node script loader.
function detachedCatalog() {
  const context = vm.createContext({}, {codeGeneration: {strings: false, wasm: false}});
  for (const name of ['content/tags.js', 'samples/catalog.js', 'content/routes.js']) {
    const source = path.join(__dirname, name);
    directory(path.dirname(source));
    if (!fs.lstatSync(source).isFile()) throw Error('需要真实的招式模块');
    vm.runInContext(fs.readFileSync(source, 'utf8'), context, {filename: name, timeout: 1000});
  }
  return context.Arena;
}
const catalog = detachedCatalog();
const {routeLimits} = catalog;
const routeFolder = 'Arena/samples/routes/';
const byteLimit = '扩展路线合计超过 ' + routeLimits.maxBytes / (1024 * 1024) + ' MiB · ';

function readField(root = project) {
  const field = {maps: [], enemies: [], encounters: [], sources: {maps: [], enemies: [], encounters: []}};
  for (const item of scan(root)) {
    const group = item.path.split('/')[1].toLowerCase();
    try {
      field[group].push(JSON.parse(item.text));
      field.sources[group].push(item.path);
    } catch {
      throw Error('请检查 JSON 格式 · ' + item.path);
    }
  }
  return field;
}

// Called after JSON.parse has checked the syntax. Walk only object keys:
// JSON.parse by itself would silently replace any earlier ID or gate.
function checkUniqueKeys(text, source) {
  const objects = [];
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') {
      if (objects.length >= 2) throw Error(source + ' · 仅允许配方与门槛对象');
      objects.push(new Set());
    }
    else if (text[i] === '}') objects.pop();
    else if (text[i] === '"') {
      const start = i;
      while (text[++i] !== '"') if (text[i] === '\\') i++;
      let next = i + 1;
      while (/\s/.test(text[next])) next++;
      if (text[next] !== ':') continue;
      const key = JSON.parse(text.slice(start, i + 1));
      const keys = objects.at(-1);
      if (keys.has(key)) throw Error(source + ' · 重复字段 ' + key);
      keys.add(key);
    }
  }
}

function directory(dirname, source) {
  const stat = fs.lstatSync(dirname);
  if (!stat.isDirectory() || stat.isSymbolicLink())
    throw Error('需要项目内的真实文件夹' + (source ? ' · ' + source : ''));
}

// A file can hold a route or a flat batch. File order and array order are
// stable, so catalog validation errors refer to the same row on each run.
function routeFiles(root, previous) {
  const folder = path.join(root, 'Arena', 'samples', 'routes');
  directory(root);
  directory(path.join(root, 'Arena'));
  // Report misplaced prior inputs without opening them or merging two roots.
  const prior = path.join(root, 'Arena', 'content', 'routes');
  directory(path.dirname(prior));
  if (fs.lstatSync(prior, {throwIfNoEntry: false})) {
    directory(prior, 'Arena/content/routes/');
    const conflict = fs.readdirSync(prior).find(name => /\.json$/i.test(name));
    if (conflict) throw Error('旧目录冲突 · Arena/content/routes/' + conflict + ' · 请核对 Arena/samples/routes/');
  }
  directory(path.dirname(folder));
  if (!fs.lstatSync(folder, {throwIfNoEntry: false})) return [];
  directory(folder, routeFolder);
  let bytes = 0;
  const entries = fs.readdirSync(folder).filter(name => !name.startsWith('.') && /\.json$/i.test(name)).sort();
  if (entries.length > routeLimits.maxFiles)
    throw Error('扩展路线超过 ' + routeLimits.maxFiles + ' 份文件 · ' + routeFolder + entries[routeLimits.maxFiles]);
  return entries.map(name => {
    const source = routeFolder + name;
    if (!name.isWellFormed() || /[\\/:<>\x00-\x1f]/.test(name)) throw Error('招式文件名无效 · ' + source);
    const file = path.join(folder, name);
    const stat = fs.lstatSync(file, {bigint: true});
    if (!stat.isFile() || stat.isSymbolicLink()) throw Error('请使用普通文件 · ' + source);
    const size = Number(stat.size);
    bytes += size;
    if (bytes > routeLimits.maxBytes) throw Error(byteLimit + source);
    const saved = previous?.get(source);
    const stamp = [stat.ino, size, stat.mtimeNs, stat.ctimeNs].join('/');
    if (saved?.stamp === stamp) return saved;
    const entry = {source, file, size, stamp};
    if (saved?.size === size) Object.assign(entry, {digest:saved.digest, batch:saved.batch});
    return entry;
  });
}

// Limit actual reads as well as metadata. A concurrent writer can extend a
// file after the scan. Reject the partial snapshot and retry on the next poll.
function readRouteFile({file, source, size}) {
  let fd;
  try {
    fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
    const buffer = Buffer.allocUnsafe(size + 1);
    let count = 0, n;
    while (count < buffer.length && (n = fs.readSync(fd, buffer, count, buffer.length - count)) > 0) count += n;
    if (count !== size) throw Object.assign(Error('读取时文件已变化 · ' + source), {retry:true});
    return buffer.subarray(0, count);
  } catch (error) {
    if (error.code) throw Object.assign(Error('暂时无法读取 · ' + source), {retry:true});
    throw error;
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

function parseRoutes(files, verify = false) {
  const routes = [], sources = [];
  const decoder = new TextDecoder('utf-8', {fatal: true});
  for (const entry of files) {
    const {source} = entry;
    if (!entry.checked || verify) {
      entry.checked = false;
      const content = readRouteFile(entry);
      const digest = hash(content);
      if (entry.digest !== digest) {
        let parsed, text;
        try {
          text = decoder.decode(content);
          parsed = JSON.parse(text);
        } catch {
          throw Error('请检查 UTF-8 和 JSON 格式 · ' + source);
        }
        const batch = Array.isArray(parsed) ? parsed : [parsed];
        if (batch.length > routeLimits.maxRoutes)
          throw Error('扩展路线超过 ' + routeLimits.maxRoutes + ' 条 · ' + source);
        checkUniqueKeys(text, source);
        entry.batch = batch;
        entry.digest = digest;
      }
      entry.checked = true;
    }
    if (routes.length + entry.batch.length > routeLimits.maxRoutes)
      throw Error('扩展路线超过 ' + routeLimits.maxRoutes + ' 条 · ' + source);
    for (const row of entry.batch) {
      routes.push(row);
      sources.push(source);
    }
  }
  return {routes, sources};
}

function readRouteBatch(root = project) {
  return parseRoutes(routeFiles(root));
}

function readRoutes(root = project) {
  return readRouteBatch(root).routes;
}

// Keep compact, ordered identities for a window's starting catalog. Normalize
// gate key order only in this digest, preserving the original tape encoding.
function routeIndex(rows, sources) {
  const index = new Map();
  for (const route of catalog.loadRoutes(rows, sources)) if (route.extension) {
    const {sourcePath, requirements, ...definition} = route;
    definition.requirements = Object.entries(requirements).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    index.set(route.id, {source:sourcePath, digest:hash(JSON.stringify(definition))});
  }
  return index;
}

function routeMonitor(root = project) {
  let previous, cached, retry;
  return (verify = false) => {
    let files;
    try {
      files = routeFiles(root, previous);
      if (!verify && !retry && previous?.size === files.length &&
          files.every(f => previous.get(f.source) === f)) return cached;
      retry = false;
      previous = new Map(files.map(f => [f.source, f]));
      const {routes, sources} = parseRoutes(files, verify);
      if (cached?.routes?.length === routes.length &&
          routes.every((row,i) => row === cached.routes[i] && sources[i] === cached.sources[i])) return cached;
      const index = routeIndex(routes, sources);
      cached = {routes, sources, index, routeTag:hash(JSON.stringify([...index]))};
    } catch (error) {
      // Retry filesystem faults. Syntax and catalog errors wait for the next edit.
      retry = !files || error.code || error.retry;
      const message = error.code ? '暂时无法读取 ' + routeFolder : error.message;
      cached = {index:new Map(), routeTag:hash('[]'),
        routeError:('已保留当前招式。' + message).slice(0, 760).toWellFormed()};
    }
    return cached;
  };
}

function bootstrap(root, token, routeSnapshot) {
  const data = {token};
  try {
    data.field = readField(root);
    data.tag = etag(data.field);
  } catch (error) {
    data.fieldError = error.code ? '暂时无法读取场地文件' : error.message;
  }
  const {routes, sources, routeTag, routeError} = routeSnapshot || routeMonitor(root)();
  Object.assign(data, {routes, sources, routeTag, routeError});
  // Inert JSON only. Escaping '<' keeps even a literal closing tag inside
  // the data element. No names, paths or values are interpolated into code.
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function bundle(root = project, {desktop = false, token, nonce, routeSnapshot} = {}) {
  if (desktop && (!token || !/^[a-zA-Z0-9_-]{22,}$/.test(nonce || '')))
    throw Error('Missing desktop session');
  const app = path.join(root, 'Arena');
  const read = name => {
    const file = path.join(app, name);
    const relative = path.relative(root, file);
    let dir = root;
    for (const segment of relative.split(path.sep).slice(0, -1)) {
      dir = path.join(dir, segment);
      directory(dir);
    }
    if (!fs.lstatSync(file).isFile()) throw Error('Unexpected source file');
    return fs.readFileSync(file, 'utf8');
  };
  const scripts = new Set();
  const legacy = new Set(['../Lab/stage.js', '../Lab/figure.js', '../Kinetics/poses.js']);
  const script = source => {
    if (/<\/script/i.test(source)) throw Error('Unexpected script terminator');
    return '<script' + (desktop ? ' nonce="' + nonce + '"' : '') + '>\n' + source + '\n</script>';
  };
  let injected = false, styles = 0;
  const html = read('index.html')
    .replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/gi, (_, name) => {
      if (!/^ui\/[\w-]+\.css$/.test(name)) throw Error('Unexpected Arena stylesheet');
      const css = read(name);
      if (/<\/style/i.test(css)) throw Error('Unexpected style terminator');
      styles++;
      return '<style>\n' + css + '\n</style>';
    })
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, attrs, body) => {
      const name = /^\s+src="([^"]+)"\s*$/.exec(attrs)?.[1];
      if (!name || body.trim() || scripts.has(name) ||
          !(legacy.has(name) || /^(content|core|ui)\/[\w-]+\.js$/.test(name) ||
            /^samples\/(catalog|tiers|builds|presets|absorption)\.js$/.test(name)))
        throw Error('Unexpected Arena script');
      scripts.add(name);
      let before = '';
      if (desktop && !injected && name.startsWith('content/')) {
        before = '<script id="arena-bootstrap" type="application/json">' +
          bootstrap(root, token, routeSnapshot) + '</script>\n' + script(read('desktop-client.js')) + '\n';
        injected = true;
      }
      return before + script(read(name));
    });
  if (!styles || !scripts.has('core/game.js') || !scripts.has('samples/catalog.js') ||
      ![...scripts].some(name => name.startsWith('ui/')) || (desktop && !injected))
    throw Error('Incomplete Arena page');
  return {html, revision: hash(html).slice(0, 16)};
}

module.exports = {bundle, readField, readRoutes, readRouteBatch, etag, routeMonitor, routeLimits};
