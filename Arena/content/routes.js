// Additional routes bind existing actions. A failed edit leaves the live table intact.
(() => {
  'use strict';
  const A = globalThis.Arena, C = A.catalog;
  // Optional samples only. The desktop reader uses this same detached catalog.
  const limits = A.routeLimits = Object.freeze({maxRoutes:2048, maxFiles:2048, maxBytes:4 * 1024 * 1024});
  const base = C.routes.slice();
  const abilities = new Map(C.abilities.map(a => [a.id,a]));
  const elemental = new Set(C.abilities.filter(a => a.kind === 'element').map(a => a.id));
  const outcomes = new Map(C.outcomes.map(o => [o.id,o]));
  const requirementKeys = ['tier','awakened','story','proficiency','mastery'];
  const routeKeys = ['schema','id','name','description','path','outcome','trial','requirements'];
  const exact = (v, fields, optional) => v && typeof v === 'object' && !Array.isArray(v) &&
    fields.every(key => Object.hasOwn(v,key)) && Object.keys(v).every(k => fields.includes(k) || optional.includes(k));
  const int = (n,min,max) => Number.isInteger(n) && n >= min && n <= max;
  const label = (v,max) => typeof v === 'string' && v.trim().length && v.length <= max && !/[<>\x00-\x1f]/.test(v);

  const origin = r => r.id + '（' + (r.sourcePath || (r.extension ? '内存输入' : 'Arena/samples/catalog.js')) + '）';

  // The desktop loader and the shelf both validate authored bindings. Reserve
  // the archived drive outcome and the guided punch without changing tape data.
  A.reserveRouteBinding = (bindings,route,reject) => {
    const {id,trial,path,outcome,requirements} = route;
    if (outcome === 'jump' && path.slice(0,-1).includes('jump'))
      return reject('前序跳跃须保持腾空，无法再以跳跃收招');
    const key = [trial,...path].join('/') + ':';
    for (const result of id === 'drive' ? [outcome,'punch'] : [outcome]) {
      const prior = bindings.get(key + result);
      if (prior && prior.requirements.tier !== requirements.tier)
        return reject('升阶须使用不同于 ' + origin(prior) + ' 的动作结果');
      bindings.set(key + result,route);
    }
  };

  function loadRoutes(raw,sources) {
    if (!Array.isArray(raw) || raw.length > limits.maxRoutes)
      throw new Error('扩展配方须为列表，最多 ' + limits.maxRoutes + ' 条');
    if (sources !== undefined && (!Array.isArray(sources) || sources.length !== raw.length))
      throw new Error('扩展配方与来源文件数量不一致');
    const routes = base.slice(), used = new Map(abilities), primary = new Map(), bindings = new Map();
    const group = (trial,path) => (trial ? 'trial:' : 'growth:') + path.join('/');
    function register(r,reject) {
      const key = group(r.trial,r.path);
      A.reserveRouteBinding(bindings,r,reject);
      used.set(r.id,r);
      if (!r.alternative) primary.set(key + ':' + r.requirements.tier,r);
    }
    for (const r of base) register(r,message => { throw new Error(origin(r) + ' · ' + message); });
    for (let i = 0; i < raw.length; i++) {
      const row = raw[i];
      const sourcePath = sources?.[i] ?? null;
      function check(ok, text) {
        if (ok) return;
        const key = label(row?.id,48) ? row.id : '无有效标识';
        throw new Error('扩展配方第 ' + (i+1) + ' 条 · ' + key +
          (typeof sourcePath === 'string' ? ' · ' + sourcePath : '') + ' · ' + text);
      }
      check(sources === undefined || (typeof sourcePath === 'string' &&
        /^Arena\/samples\/routes\/[^.\\/:<>\x00-\x1f][^\\/:<>\x00-\x1f]*\.[Jj][Ss][Oo][Nn]$/.test(sourcePath)),
        '来源文件须位于 Arena/samples/routes/');
      check(exact(row,routeKeys,['alternative']) && row.schema === 'arena-route/1', '版本或字段不符');
      const {id,name,description,path,outcome,trial,requirements:g,alternative=false} = row;
      check(typeof alternative === 'boolean', '备选标识须为布尔值');
      check(typeof id === 'string' && /^[a-z][a-z0-9-]{0,47}$/.test(id) && !(id in Object.prototype), '标识无效');
      if (used.has(id)) check(false, '标识重复 · ' + origin(used.get(id)));
      check(label(name,48) && label(description,240), '名称或说明无效');
      check(typeof trial === 'boolean' && Array.isArray(path) && path.length <= 3 &&
        Array.from(path).every(a => abilities.has(a)),
        '输入技能或试验标记无效');
      const long = path.length === 3 && !trial;
      check(trial ? path.length === 3 : path.length === 2 || long, '试验配方须三键，成长配方须两键或三键');
      check(long ? path.filter(id => id === 'jump').length <= 1 : new Set(path).size === path.length,
        '仅成长三键配方可重复输入，跳跃最多一次');
      const move = outcomes.get(outcome), elements = [...new Set(path.filter(a => elemental.has(a)))];
      check(move, '找不到指定的动作结果');
      const matches = ids => Array.isArray(ids) && ids.length === elements.length && elements.every(id => ids.includes(id));
      check(matches(move.elements), '元素动作须与输入配套');
      if (move.id === 'storm') check(path.at(-2)==='wind' && path.at(-1)==='thunder','风雷折击需要先风后雷');
      check(exact(g,requirementKeys,['fire','elements']) && int(g.tier,0,5) && int(g.proficiency,0,100) &&
        int(g.mastery,0,100) && ['awakened','story'].every(k => typeof g[k] === 'boolean'), '门槛字段无效');
      check(!Object.hasOwn(g,'elements') || matches(g.elements), '元素门槛和输入不匹配');
      check(!Object.hasOwn(g,'fire') || g.fire === (!trial && elements.includes('fire')), '火系门槛和输入不匹配');
      if (trial) check(requirementKeys.every(k => !g[k]), '试验配方不使用成长门槛');
      else {
        check(g.tier >= 2 && g.awakened && g.story, '成长扩展从觉醒后 K2 开始，并需剧情条件');
        check(!long || g.tier >= 3, '成长三键配方从 K3 开始');
        if (move.id === 'blaze' || move.id === 'wheel')
          check(g.tier >= move.hit.tier && g.mastery >= move.hit.mastery,
            move.name+'需要 K'+move.hit.tier+' 及火系精通 '+move.hit.mastery);
        check(elements.length <= 2, '成长试验最多使用两种元素');
        check(elements.length || !g.mastery, '纯体术不使用元素精通度');
      }
      const key = group(trial,path);
      if (!alternative) {
        const other = primary.get(key + ':' + g.tier);
        if (other) check(false, '默认配方与 ' + origin(other) + ' 冲突，其余请标为备选');
      }
      const route = {id,name,description,path:path.slice(),outcome,trial,
        requirements:{...g,elements,fire:!trial && elements.includes('fire')},extension:true,alternative,sourcePath};
      register(route,message => check(false,message));
      routes.push(route);
    }
    const prior = C.routes;
    C.routes = routes;
    try { A.shelf?.refresh(); }
    catch (error) { C.routes = prior; throw error; }
    A.routeError = '';
    return routes;
  }
  A.loadRoutes = loadRoutes;
  if (globalThis.ARENA_ROUTES !== undefined) {
    try { loadRoutes(globalThis.ARENA_ROUTES,globalThis.ARENA_ROUTE_SOURCES); }
    catch (error) { A.routeError = '已使用内置配方。' + error.message; }
  }
})();
