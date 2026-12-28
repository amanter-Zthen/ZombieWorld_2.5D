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
const fileStamp = stat => [stat.ino, stat.size, stat.mtimeNs, stat.ctimeNs].join('/');

// Run the trusted scripts once, in page order. The isolated catalog cannot
// change a live game or pre-empt the classic Node script loader.
const catalogSources = new Map();
function detachedCatalog() {
  const context = vm.createContext({}, {codeGeneration: {strings: false, wasm: false}});
  for (const name of ['content/tags.js', 'samples/catalog.js', 'content/routes.js']) {
    const source = path.join(__dirname, name);
    directory(path.dirname(source));
    if (!fs.lstatSync(source).isFile()) throw Error('需要真实的招式模块');
    const text = fs.readFileSync(source, 'utf8');
    vm.runInContext(text, context, {filename: name, timeout: 1000});
    catalogSources.set(name, text);
  }
  return context.Arena;
}
const catalog = detachedCatalog();
const {routeLimits} = catalog;
const routeFolder = 'Arena/samples/routes/';
const byteLimit = '扩展路线合计超过 ' + routeLimits.maxBytes / (1024 * 1024) + ' MiB · ';

// Only JSON is hot-loaded. A changed implementation requires the matching
// host. Never execute newly edited source in the running validator.
function checkCatalog(root, stamps, verify) {
  for (const [name, expected] of catalogSources) {
    const file = path.join(root, 'Arena', name);
    try {
      const stat = fs.lstatSync(file, {bigint:true});
      const stamp = fileStamp(stat);
      if (!verify && stamps.get(name) === stamp) continue;
      if (stat.isFile() && fs.readFileSync(file, 'utf8') === expected) {
        stamps.set(name, stamp);
        continue;
      }
    } catch { /* Report only the project-relative module below. */ }
    stamps.delete(name);
    throw Object.assign(Error('请检查招式模块 Arena/' + name +
      '。如已更新代码，请保存本轮，关闭所有试炼窗口后重新打开技能开发区。'), {retry:true});
  }
}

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
    const stamp = fileStamp(stat);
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
  const batch = parseRoutes(routeFiles(root));
  if (batch.routes.length) checkRouteIds(batch, libraryMonitor(root)());
  return batch;
}

function readRoutes(root = project) {
  return readRouteBatch(root).routes;
}

// Extensions share the player's gates and switches with learned skills.
// Reserve the individual actions as well as the decision shown in the UI.
function checkRouteIds({routes,sources}, library) {
  if (!library) return;
  for (const [i,row] of routes.entries()) {
    if (library.reserved.has(row?.id))
      throw Error('扩展配方标识与入库招式重复 · '+row.id+' · '+sources[i]+' · Arena/'+libraryFile);
  }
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

// Only direct sample scripts registered by the engine can join a page.
// Keep paths exact on Windows too. The manifest never authorizes traversal.
const legacy = new Set(['../Lab/stage.js', '../Lab/figure.js', '../Kinetics/poses.js']);
const trialScripts = Object.freeze(['core/trial-delivery.js','core/trials.js']);
function registeredModules(root) {
  const file = path.join(root, 'workspaces.json');
  try {
    directory(root);
    if (!fs.lstatSync(file).isFile()) throw Error();
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    const paths = manifest.tasks.engine.requires;
    if (manifest.schema !== 'zombie-workspaces/1' || !Array.isArray(paths)) throw Error();
    const relative = entries => entries.map(p => p.slice('Arena/'.length));
    const samples = relative(paths.filter(p => typeof p === 'string' &&
      /^Arena\/samples\/[a-z][a-z0-9_-]*\.js$/.test(p)));
    const shared = relative([...paths, ...(manifest.tasks.play?.requires || [])].filter(p =>
      typeof p === 'string' && /^Arena\/(?:core|ui)\/[\w-]+\.js$/.test(p)));
    for (const name of legacy) if (paths.includes(name.slice(3))) shared.push(name);
    return {samples:new Set(samples), shared};
  } catch { throw Error('请检查 workspaces.json 中的引擎脚本登记'); }
}

// Read the same data assignment that file:// loads. Only the trusted reader
// from startup runs in Node. Edited skill code is never executed by polling.
const libraryFile='content/library/approved.js';
const artReader='content/art-library.js', skillReader='content/skill-library.js';
const libraryReader=vm.createContext({Arena:{approvedSkills:[]}}, {codeGeneration:{strings:false,wasm:false}});
vm.runInContext(fs.readFileSync(path.join(__dirname,artReader),'utf8'),libraryReader,
  {filename:artReader,timeout:1000});

// A partly saved adapter can be valid JavaScript. Check its public export
// and the literal release table without evaluating edits in the host. The
// portable check exercises the actual handlers and their art dependencies.
function checkDelivery(rows, shared, cache) {
  const authored=rows.filter(row=>row.delivery==='authored');
  if(!authored.length)return;
  for(const name of trialScripts)if(!shared.includes(name))
    throw Error('请先在 workspaces.json 登记 Arena/'+name);
  const [delivery,trials]=trialScripts;
  const code=name=>cache.get(name).text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,'');
  const source=code(delivery);
  const api=/\.trialDelivery\s*=\s*(?:Object\.freeze\s*\(\s*)?\{([^}]*)\}/.exec(source)?.[1];
  const hooks=new Set(api?.split(',').map(name=>name.trim().split(/\s*:\s*/)[0]));
  const required=['has','input','advance','offer','step','revise','reset','fallback','stateFor','releaseFrame'];
  if(authored.some(row=>row.abilities.some(def=>def.state)))required.push('heldOpener');
  for(const key of required){
    if(!hooks.has(key))throw Error('缺少街区判定处理器 '+key+' · Arena/'+delivery);
  }
  const cuts=/\bcuts\s*=\s*(?:Object\.freeze\s*\(\s*)?\{([^}]*)\}/.exec(source)?.[1] || '';
  const available=new Set(Array.from(cuts.matchAll(/(?:^|,)\s*['"]?([\w-]+)['"]?\s*:\s*\d+/g),m=>m[1]));
  for(const row of authored)for(const id of [row.id,...(row.linked || [])]){
    if(!available.has(id))throw Error('缺少街区判定处理器 '+id+' · Arena/'+delivery);
  }
  if(!/\.skillProjection\.finalize\s*\(/.test(code(trials)))
    throw Error('缺少入库招式装配步骤 · Arena/'+trials);
}

function libraryMonitor(root) {
  const app=path.join(root,'Arena'), cache=new Map();
  let previous;
  return verify=>{
    // Minimal host test pages with no visual registry have no library.
    if(!previous && !fs.existsSync(path.join(app,artReader)) && !fs.existsSync(path.join(app,libraryFile)))return;
    const hashes=new Map(), {samples,shared}=registeredModules(root);
    function read(name){
      if(name.startsWith('samples/') && !samples.has(name))
        throw Error('请先在 workspaces.json 登记 Arena/'+name);
      const file=path.join(app,name);
      try {
        directory(path.dirname(file));
        const stat=fs.lstatSync(file,{bigint:true});
        if(!stat.isFile())throw Error();
        const stamp=fileStamp(stat);
        let record=cache.get(name);
        if(verify || record?.stamp!==stamp){
          const text=fs.readFileSync(file,'utf8');
          if(/<\/script/i.test(text))throw Error();
          if(name!==libraryFile)new vm.Script(text,{filename:name});
          record={stamp,digest:hash(text),text};
          cache.set(name,record);
        }
        hashes.set(name,record.digest);
        return record.text;
      }catch{
        throw Error('招式文件缺失或脚本有误 · '+path.posix.join('Arena',name));
      }
    }
    const text=read(libraryFile);
    const match=/^\s*globalThis\.Arena\.approvedSkills\s*=\s*(\[[\s\S]*\])\s*;\s*$/.exec(text);
    let raw;
    try{raw=JSON.parse(match[1]);}
    catch{throw Error('入库清单格式有误 · Arena/'+libraryFile);}
    const rows=libraryReader.Arena.compileLibrary(raw);
    // Watch every registered sample, including pending studies. Only the
    // approval file can put a record into the separate approved index.
    for(const name of new Set([artReader,skillReader,...shared,...samples]))read(name);
    checkDelivery(rows,shared,cache);
    const bodies=new Set(catalog.catalog.abilities.filter(a=>a.kind==='body').map(a=>a.id));
    const abilities=new Map();
    for(const row of rows)for(const def of row.abilities){
      if(catalog.catalog.abilities.some(a=>a.id===def.id) ||
         (def.finish ? row.delivery!=='strike' || row.path.at(-1)!==def.id || row.linked?.includes(def.id)
           : row.kind==='combo' && !row.linked?.includes(def.id)))
        throw Error(row.title+' · 请核对单招绑定 '+def.id);
      abilities.set(def.id,{row,tier:def.tier});
    }
    const index=new Map(), reserved=new Set(abilities.keys());
    for(const row of rows){
      if(row.delivery==='trial')throw Error(row.title+' · 试招判定不得用于入库招式 · Arena/'+libraryFile);
      reserved.add(row.id);
      for(const id of row.linked || [])reserved.add(id);
      const files=new Set([row.source,...row.dependencies].map(f=>f.slice('Arena/'.length)));
      files.add(artReader);
      files.add(skillReader);
      const setup=row.delivery==='authored' && row.abilities.find(def=>def.state);
      if(row.kind==='combo')for(const recipe of [row,...(row.combos || [])]){
        if(setup && recipe.path[0]!==setup.id)throw Error(recipe.title+' · 缺少起手状态 '+setup.id);
        for(const id of recipe.path){
          if(bodies.has(id))continue;
          const owner=abilities.get(id);
          if(!owner || owner.row.element!==row.element || owner.tier>parseInt(recipe.tier,10))
            throw Error(recipe.title+' · 请核对单招来源和阶位 '+id);
          // Apply the browser's handoff rule before offering a hot reload.
          // Only the trusted registry reader runs in this process.
          const issue=libraryReader.Arena.deliveryIssue(
            {id:recipe.id,ownerId:row.id,delivery:row.delivery},
            {id,ownerId:owner.row.id,delivery:owner.row.delivery});
          if(issue)throw Error(recipe.title+' · '+issue);
          files.add(owner.row.source.slice('Arena/'.length));
        }
      }
      for(const name of files){
        if(!hashes.has(name))read(name);
        if(row.delivery==='authored' && !cache.get(name).text.trim())
          throw Error(row.title+' · 招式文件为空 · Arena/'+name);
      }
      index.set(row.id,{source:row.title,digest:hash(JSON.stringify([row,Array.from(files,f=>hashes.get(f))]))});
    }
    const revision=hash(JSON.stringify([...hashes]));
    if(previous?.revision===revision)return previous;
    for(const name of cache.keys())if(!hashes.has(name))cache.delete(name);
    previous={revision,hashes,index,reserved};
    return previous;
  };
}

function routeMonitor(root = project) {
  const stamps = new Map();
  const inspectLibrary=libraryMonitor(root);
  let previous, cached, retry;
  return (verify = false) => {
    let files;
    try {
      files = routeFiles(root, previous);
      checkCatalog(root, stamps, verify);
      const library=inspectLibrary(verify);
      if (!verify && !retry && cached?.library===library && previous?.size === files.length &&
          files.every(f => previous.get(f.source) === f)) return cached;
      retry = false;
      previous = new Map(files.map(f => [f.source, f]));
      const batch = parseRoutes(files, verify);
      checkRouteIds(batch, library);
      const {routes, sources} = batch;
      if (cached?.library===library && cached?.routes?.length === routes.length &&
          routes.every((row,i) => row === cached.routes[i] && sources[i] === cached.sources[i])) return cached;
      const index = routeIndex(routes, sources);
      cached = {routes, sources, index, library, routeTag:hash(JSON.stringify([...index])+(library?.revision||''))};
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

function bootstrap(root, token, routeSnapshot, confirmed, hostSession) {
  const data = {token, hostSession, confirmed};
  try {
    data.field = readField(root);
    data.tag = etag(data.field);
  } catch (error) {
    if (confirmed) throw error;
    data.fieldError = error.code ? '暂时无法读取场地文件' : error.message;
  }
  const {routes, sources, routeTag, routeError} = routeSnapshot;
  Object.assign(data, {routes, sources, routeTag, routeError});
  // Inert JSON only. Escaping '<' keeps even a literal closing tag inside
  // the data element. No names, paths or values are interpolated into code.
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function bundle(root = project, {desktop = false, token, nonce, routeSnapshot, confirmed = false, hostSession,
    verifyLibrary = false} = {}) {
  if (desktop && (!token || !/^[a-zA-Z0-9_-]{22,}$/.test(nonce || '')))
    throw Error('Missing desktop session');
  if (desktop) routeSnapshot ??= routeMonitor(root)();
  // An offline handout verifies the same dependencies without importing
  // optional desktop routes, local field files or launch credentials.
  const library=desktop ? routeSnapshot.library : verifyLibrary ? libraryMonitor(root)(true) : undefined;
  if(verifyLibrary && !library)throw Error('Missing Arena/'+libraryFile+' and Arena/'+artReader);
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
  const {samples,shared} = registeredModules(root);
  const modules = catalogSources.keys();
  const script = source => {
    if (/<\/script/i.test(source)) throw Error('Unexpected script terminator');
    if (confirmed) new vm.Script(source);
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
          !(legacy.has(name) || /^(core|ui)\/[\w-]+\.js$/.test(name) ||
            name===libraryFile || /^content\/(tags|routes|field|shelf|intent|art-library|skill-library)\.js$/.test(name) ||
            samples.has(name)))
        throw Error('Unexpected Arena script');
      scripts.add(name);
      let before = '';
      if (desktop && !injected && name.startsWith('content/')) {
        before = '<script id="arena-bootstrap" type="application/json">' +
          bootstrap(root, token, routeSnapshot, confirmed, hostSession) + '</script>\n' + script(read('desktop-client.js')) + '\n';
        injected = true;
      }
      const source = read(name);
      const expected=library?.hashes.get(name);
      if(library && !expected && (samples.has(name) || trialScripts.includes(name)))
        throw Error('Registration changed during assembly: '+name);
      if(expected && hash(source)!==expected)throw Error('Library changed during assembly: '+name);
      // Verify the exact strings being sent, even if a save landed after the
      // scan. A fresh launch with rejected JSON still gets the built-in page.
      if (desktop && catalogSources.has(name) && (modules.next().value !== name ||
          (!routeSnapshot.routeError && source !== catalogSources.get(name))))
        throw Error('Catalog changed during assembly');
      return before + script(source);
    });
  if (!styles || !scripts.has('core/game.js') || !scripts.has('samples/catalog.js') ||
      ![...scripts].some(name => name.startsWith('ui/')) || (desktop && (!injected || !modules.next().done)))
    throw Error('Incomplete Arena page');
  if(scripts.has(libraryFile) || scripts.has(skillReader)){
    const order=[...scripts], i=order.indexOf(skillReader);
    const preflight='core/authoring.js', first=scripts.has(preflight)?i-1:i;
    if(first<1 || shared.includes(preflight)!==scripts.has(preflight) ||
       (first!==i && order[first]!==preflight) || order[first-1]!=='core/sequence.js' || order[i+1]!=='core/practice.js' ||
       !scripts.has(libraryFile) || !scripts.has(artReader) ||
       order.indexOf(libraryFile)>order.indexOf(artReader) || order.indexOf(artReader)>=i)
      throw Error('Unexpected Arena skill library order in Arena/index.html: '+[libraryFile,artReader,skillReader].join(', '));
  }
  // Older distributions may have no trial scripts or just delivery. A
  // registered trial picker always needs delivery first, before the UI.
  if(trialScripts.some(name=>shared.includes(name) || scripts.has(name))){
    const order=[...scripts], i=order.indexOf('core/practice.js');
    const revisions='core/revisions.js';
    if(i<0 || shared.includes(revisions)!==scripts.has(revisions) ||
       (scripts.has(revisions) && order[i+1+trialScripts.length]!==revisions) ||
       order.slice(0,i).some(name=>name.startsWith('ui/')) ||
       !shared.includes(trialScripts[0]) || trialScripts.some((name,j)=>
         shared.includes(name)!==scripts.has(name) || (scripts.has(name) && order[i+1+j]!==name)))
      throw Error('Unexpected Arena trial script order in Arena/index.html: '+trialScripts.join(', '));
  }
  if(library){
    for(const name of library.hashes.keys()){
      if(!scripts.has(name))throw Error('Missing library dependency in Arena/index.html: '+name);
    }
  }
  return {html, revision: hash(html).slice(0, 16)};
}

module.exports = {bundle, readField, readRoutes, readRouteBatch, etag, routeMonitor, routeLimits, trialScripts};
