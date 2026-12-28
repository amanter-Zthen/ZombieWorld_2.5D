// The four browsers share one lazy index for the installed catalog. The
// simulation supplies current winners separately, even while replaying.
(() => {
  'use strict';
  let index;
  const guided = new Map();
  const A = window.Arena;
  const libraryFor = config => config?.trialId ? A.libraryFor(config) : A.skillLibrary;
  const ability = (id,config) => libraryFor(config)?.ability(id) || A.catalog.abilities.find(a => a.id === id);
  const discipline = row => A.tierGuide?.disciplines.find(d => d.storyId === row?.element);
  const label = (id,config) => ability(id,config)?.name || '空位';
  const symbol = (id,config) => discipline(libraryFor(config)?.ability(id))?.id || id || 'empty';

  // A learned continuation claims the second press before native dispatch.
  // Compare the ordered opening pair, never the display name or slot order.
  function learnedOpeners(config,route) {
    if (!config.guided || config.mode !== 'free' || !route.path.every(id=>config.slots.includes(id))) return [];
    return A.learnedCombos(config).filter(row =>
      row.path[0] === route.path[0] && row.path[1] === route.path[1]);
  }
  const nativeRoutes = config => A.activeRoutes(config).filter(r=>!learnedOpeners(config,r).length);

  // Learned moves share the candidate lists and search, but have no legacy
  // motion, weighted branch or recipe switch. Keep those indexes unchanged.
  function learnedIndex(config) {
    const library = config?.guided && libraryFor(config);
    const singles = [], combos = [], byId = new Map(), next = new Map(), future = [];
    function add(source, combo) {
      const track = discipline(source), path = combo ? source.path : [source.id];
      const id = combo ? 'skill.' + source.id : source.id;
      const keys = path.map(key=>label(key,config)).join(' → ');
      // Art notes can describe a rehearsal key. The tier preview and the
      // dock already supply the actual key after any swap.
      const description=source.description?.replace(/^第\s*[123]\s*键[^。]*。/,'');
      const row = {id,name:source.name,description,learned:source,
        route:combo ? source : null,path,keys,tier:source.tier,key:(combo?'route-':'single-')+id,
        searchText:[source.name,source.id,id,track?.name,source.element,'K'+source.tier,keys,
          keys.replaceAll(' → ',''),path.join('/'),description].join(' ').toLowerCase()};
      if (source.tier > config.tier) {
        future.push(row);
        const prior = next.get(source.element);
        if (!prior || prior.tier > row.tier) next.set(source.element,row);
        return;
      }
      (combo ? combos : singles).push(row);
      byId.set(id,row);
    }
    if (library) {
      for (const a of library.abilities) add(a,false);
      for (const r of library.combos) add(r,true);
    }
    singles.sort((a,b)=>b.tier-a.tier);
    combos.sort((a,b)=>b.tier-a.tier);
    future.sort((a,b)=>a.tier-b.tier);
    return {singles,combos,byId,next,future};
  }

  function search(rows, text) {
    const query = text.trim().toLowerCase();
    if (!query) return rows;
    const exact = [], others = [];
    for (const row of rows) {
      if (row.id === query || 'route:' + row.id === query || row.name.toLowerCase() === query) exact.push(row);
      else if (row.searchText.includes(query)) others.push(row);
    }
    return exact.concat(others);
  }

  function createIndex(routes, config) {
    const catalog = window.Arena.catalog, {abilities, outcomes} = catalog;
    const names = new Map(abilities.map(a => [a.id, a.name]));
    const motions = new Map(outcomes.map(o => [o.id, o.motionId]));
    const byMotion = new Map(), singles = new Map(), byId = new Map(), paths = new Map(), builtIns = [];
    const outcomeIds = new Set(routes.map(r => r.outcome));
    for (const ability of abilities) for (const id of ability.outcomes) {
      if (config?.guided && !config.tier && ability.kind === 'element') continue;
      outcomeIds.add(id);
      const motionId = motions.get(id);
      if (!singles.has(motionId)) singles.set(motionId, []);
      singles.get(motionId).push({id, ability, keys:ability.name, name:ability.name,
        searchText:[ability.id,ability.name,id,window.Arena.outcomeById(id).name].join(' ').toLowerCase()});
    }
    const rows = routes.map(route => {
      const {id, name, path, outcome, trial, description} = route;
      const sequence = path.join('/');
      if (!paths.has(sequence)) paths.set(sequence, path.map(id => names.get(id)).join(' → '));
      const keys = paths.get(sequence), motionId = motions.get(outcome);
      const design = config?.guided && window.Arena.designs?.describe(route);
      const brief = design?.brief;
      // The provisional body classification is independent of the trial
      // gate and of the learned elemental recipes with matching titles.
      const bodyLabel = trial && !route.extension && ['rising','falling','flying'].includes(id)
        ? '暂定 K2 · 基础三连' : '';
      const row = {id, name, path, outcome, trial, description, motionId, keys, route, bodyLabel,
        tier:config?.guided ? Math.max(1,route.requirements.tier) : route.requirements.tier, key:'route-' + id,
        searchText:[name, 'route:' + id, keys, keys.replaceAll(' → ', ''), sequence, route.sourcePath,
          ...(bodyLabel ? [bodyLabel,'二阶基础三连','纯体术'] : []),
          ...(design ? [...design.axis,...design.names,...design.pillars,design.elements.length+'元素'] : []),
          ...(brief ? [brief.family,brief.intent,brief.shape,'观感K'+brief.visualTier,'结构K'+brief.structureTier] : [])]
          .join(' ').toLowerCase()};
      if (!route.extension) builtIns.push(route);
      if (!byMotion.has(motionId)) byMotion.set(motionId, []);
      byMotion.get(motionId).push(row);
      byId.set(id, row);
      return row;
    });
    const assigned = new Set(motions.values());
    const visibleMotions = catalog.motions.filter(m => !assigned.has(m.id) || singles.has(m.id) || byMotion.has(m.id));
    const learned = learnedIndex(config);
    return {routes, rows, builtIns, byId, byMotion, singles, search, pathCount:paths.size,learned,
      choices:learned.combos.concat(rows),
      outcomes:outcomes.filter(o => outcomeIds.has(o.id)), motions:visibleMotions};
  }

  // Keep recorded catalogs intact. A guided view contains candidates only.
  // Equipment, weights, rules and winners remain live simulation queries.
  window.ArenaRecipes = config => {
    const A = window.Arena, {routes} = A.catalog;
    if (index?.routes !== routes || index.library !== A.skillLibrary) {
      index = createIndex(routes);
      index.library = A.skillLibrary;
      guided.clear();
    }
    if (!config?.guided) return index;
    const key = config.mode + ':' + config.tier + (config.trialId ? ':trial' : '');
    const library = libraryFor(config);
    if (!guided.has(key) || guided.get(key).library !== library) {
      const candidates = routes.filter(route => A.guidedRoute(route,config)).map(route =>
        route.id === 'drive' ? {...route, outcome:'punch', name:'位移接直拳',
          description:'位移后，在衔接提示亮起时按攻击，接一记直拳。'} : route);
      guided.set(key,{...createIndex(candidates,config),library});
    }
    return guided.get(key);
  };
  Object.assign(window.ArenaRecipes,{ability,discipline,label,symbol,learnedOpeners,nativeRoutes});

  // Large authored families also appear in secondary dialogs. Keep search
  // mounted when paging, and retain the page through a settings edit.
  window.ArenaPages = (host, {label, rows, describe, render, state = {}, size = 8}) => {
    const indexed = rows.map(row => ({row, text:describe(row).toLowerCase()}));
    host.innerHTML = `<div class="list-tools">
      <input type="search" data-list-find data-focus="list-find" maxlength="256" autocomplete="off">
      <div class="row spread">
        <button class="minor" type="button" data-list-prev data-focus="list-prev">上一页</button>
        <span role="status"></span>
        <button class="minor" type="button" data-list-next data-focus="list-next">下一页</button>
      </div>
    </div><div class="list-rows"></div>`;
    const find = selector => host.querySelector(selector);
    const input = find('[data-list-find]'), prev = find('[data-list-prev]'), next = find('[data-list-next]');
    const status = find('[role="status"]'), results = find('.list-rows');
    input.placeholder = '搜索' + label + '名称或编号';
    input.setAttribute('aria-label',input.placeholder);
    input.value = state.query || '';
    let matches;
    function draw(page) {
      const last = Math.max(1,Math.ceil(matches.length / size));
      state.page = Math.min(last,Math.max(1,page));
      const offset = (state.page - 1) * size;
      prev.disabled = state.page === 1;
      next.disabled = state.page === last;
      status.textContent = matches.length ? `${state.page} / ${last} 页` : '没有匹配项';
      results.innerHTML = matches.length ? render(matches.slice(offset,offset + size)) : '';
    }
    function filter(page) {
      state.query = input.value;
      const term = input.value.trim().toLowerCase();
      matches = term ? indexed.filter(item => item.text.includes(term)).map(item => item.row) : rows;
      draw(page);
    }
    input.oninput = input.oncompositionend = event => {
      if (!event.isComposing && input.value !== state.query) filter(1);
    };
    prev.onclick = () => { draw(state.page - 1); if (prev.disabled) next.focus(); };
    next.onclick = () => { draw(state.page + 1); if (next.disabled) prev.focus(); };
    filter(state.page || 1);
  };
})();
