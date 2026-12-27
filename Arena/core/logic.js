// Arena controls. Input edges lock their outcome and direction on the input clock.
(() => {
  'use strict';
  const A = globalThis.Arena;
  const policy = A.catalog.policy;
  const {queueLimit,historyLimit} = policy;
  const lookup = items => {
    const index = new Map(items.map(item => [item.id,item]));
    return id => index.get(id);
  };
  const ability = lookup(A.catalog.abilities);
  // The approved projection loads after the optional art scripts. Historical
  // engine-only consumers retain the original catalog and config shape.
  const learned = id => A.skillLibrary?.ability(id);
  const learnedPlans = new WeakMap();
  const learnedDefaults = () => Object.fromEntries(A.skillLibrary.combos.map(r=>[r.id,true]));
  A.motionById = lookup(A.catalog.motions);
  A.outcomeById = lookup(A.catalog.outcomes);
  // Both swings use M-0025. The second has its own wind, contact and cancel
  // times, all recorded with the outcome instead of adding another fire key.
  const blaze = A.outcomeById('blaze'), opening = A.motionById(blaze.motionId);
  const finisher = {...opening,...blaze.hit.recast};
  A.blazeMotion = stage => stage === 2 ? finisher : opening;
  A.actionMotion = a => a.outcomeId === 'blaze' ? A.blazeMotion(a.blazeStage) : A.motionById(a.motionId);
  // A route can bind the opening cut to an attack or dash. Keep the current
  // sequence in control through both queued swings and an empty formation.
  const claimsFire = edge => !!edge?.blazeStage && !edge.skipGuard;
  A.blazeBusy = s => !!s.swords || claimsFire(s.action) || s.queue.some(claimsFire);
  const fireChoices = A.fireChoices = Object.freeze(['auto','spray','ember','blaze','wheel']);
  const isElement = id => ability(id)?.kind === 'element';
  const elementIds = A.catalog.abilities.filter(a => a.kind === 'element').map(a => a.id);
  const singles = new Map(elementIds.map(id => [id,new Set([id])]));
  const elements = value => Object.fromEntries(elementIds.map(id => [id,value]));
  const tables = new WeakMap(), plans = new WeakMap();
  const switches = new WeakMap(), views = new WeakMap();
  const pools = new WeakMap();
  const practice = new Set(['rising','falling','drive']);
  const retired = Object.fromEntries(A.catalog.routes.filter(r =>
    !r.extension && !practice.has(r.id)).map(r => [r.id,false]));

  // The source catalog remains available to old recordings. The current practice
  // set has one two-key control and two creative orders. Extensions keep their
  // own tier, mode, switches and (in rule mode) progression requirements.
  A.guidedRoute = (route,config) => !config.guided || (
    config.tier >= Math.max(1,route.requirements.tier) &&
    (!route.trial || config.mode === 'free') &&
    (route.extension === true || practice.has(route.id) || route.id==='ember' && config.fireChoice==='ember')
  );
  const control = (config,route) => config.guided && route.id === 'drive';

  // A reload publishes a new array. Each distinct order belongs to one set
  // of skills, with one switch group per exact combination of type and tier.
  function routeTable() {
    const routes = A.catalog.routes;
    const cached = tables.get(routes);
    if (cached) return cached;
    const paths = new Map(), groups = new Map(), byId = new Map(), bySkills = new Map();
    for (const route of routes) {
      const {id,trial,requirements:req} = route;
      const key = route.path.join('/');
      let path = paths.get(key);
      if (!path) {
        const skills = [...new Set(route.path)];
        const kit = skills.slice().sort().join('/');
        path = {key,skills,groups:[],required:new Set(skills.filter(isElement)),
          firePrefix:route.path.slice(0,-1).includes('fire'),
          prefix:route.path.length === 3 && route.path.slice(0,2).join('/')};
        paths.set(key,path);
        if (!bySkills.has(kit)) bySkills.set(kit,[]);
        bySkills.get(kit).push(path);
      }
      const kind = trial + ':' + req.tier + ':' + key;
      let group = groups.get(kind);
      if (!group) {
        group = {trial,tier:req.tier,free:null,growth:null,entries:[]};
        groups.set(kind,group);
        path.groups.push(group);
      }
      // Normalized bindings for the same order share their element set.
      let required = path.required;
      if (req.elements?.some(id => !required.has(id)) || (req.fire && !required.has('fire'))) {
        required = new Set([...required,...(req.elements || [])]);
        if (req.fire) required.add('fire');
      }
      const entry = {route,path,group,required,order:byId.size};
      if (!route.alternative) group[trial ? 'free' : 'growth'] = entry;
      group.entries.push(entry);
      byId.set(id,entry);
    }
    for (const path of paths.values()) path.groups.sort((a,b) => b.tier - a.tier);
    const table = {routes,byId,bySkills,kits:new Map()};
    for (const mode of ['free','growth']) {
      table[mode] = {mode,table,overrides:new Map()};
    }
    tables.set(routes,table);
    return table;
  }

  const choice = (state,group) => state.overrides.has(group) ? state.overrides.get(group) : group[state.mode];
  const stateOf = config => switches.get(config) || views.get(config.routes);

  // Keep a sparse selection in play. A reader asking for the full JSON shape
  // gets one immutable plain object per selection, shared by unrelated edits.
  function routeView(state) {
    if (!state.view) {
      const view = {};
      for (const [id,entry] of state.table.byId) view[id] = choice(state,entry.group) === entry;
      views.set(view,state);
      state.view = Object.freeze(view);
    }
    return state.view;
  }
  A.routeById = id => routeTable().byId.get(id)?.route;
  A.routeDefaults = mode => routeView(routeTable()[mode === 'growth' ? 'growth' : 'free']);
  A.routeEnabled = (config,id) => {
    const table = routeTable(), entry = table.byId.get(id);
    if (!entry || !A.guidedRoute(entry.route,config)) return false;
    const state = stateOf(config);
    return state?.table === table ? choice(state,entry.group) === entry : !!config.routes[id];
  };

  function weightsSnapshot(weights) {
    pools.set(weights,new Map());
    return Object.freeze(weights);
  }
  function defaults(mode,weights) {
    const config = {
      slots:policy.slots.slice(),
      weights,
      get routes() { return routeView(switches.get(config)); },
      acquired:elements(false), masteries:elements(0),
      mode:mode === 'growth' ? 'growth' : 'free', tier:1, awakened:true, proficiency:0, mastery:0, fire:false, story:false,
      fireChoice:'auto',
      window:policy.window, cooldown:policy.cooldown, guided:false, focus:true
    };
    switches.set(config,routeTable()[config.mode]);
    if (A.skillLibrary) config.learnedRoutes = learnedDefaults();
    return config;
  }
  // Keep public drafts editable. Detach only on first access or assignment
  // so reading unrelated defaults never expands the full route catalog.
  A.defaults = mode => {
    const config = defaults(mode,{...policy.weights});
    let routes;
    function detach(value) {
      switches.delete(config);
      routes = value;
    }
    Object.defineProperty(config,'routes',{
      get() {
        const state = switches.get(config);
        if (state) detach({...routeView(state)});
        return routes;
      },
      set:detach
    });
    return config;
  };

  function bindings(old, slots) {
    if (!Array.isArray(slots) || slots.length !== 3) return old;
    const next = Array.from(slots);
    if (next.some(id => id !== null && !ability(id) && !learned(id))) return old;
    // A single occupied-slot edit is a swap. Full kits can also contain several empty slots.
    const changes = [0, 1, 2].filter(i => old[i] !== next[i]);
    if (changes.length === 1) {
      const i = changes[0], j = old.indexOf(next[i]);
      if (next[i] !== null && j >= 0) next[j] = old[i];
    }
    const occupied = next.filter(id => id !== null);
    return new Set(occupied).size === occupied.length ? next : old;
  }

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  function updateElements(config, edit, previous) {
    // An older editor may spread the current config and change only a fire
    // alias. A newly supplied acquisition map always wins over a stale alias.
    for (const id of Object.keys(config.acquired)) {
      let acquired = edit.acquired?.[id], mastery = edit.masteries?.[id];
      if (id === 'fire') {
        if (typeof acquired !== 'boolean' || edit.acquired === previous?.acquired) acquired = edit.fire;
        if (!Number.isFinite(mastery) || edit.masteries === previous?.masteries) mastery = edit.mastery;
      }
      if (typeof acquired === 'boolean') config.acquired[id] = acquired;
      if (Number.isFinite(mastery)) config.masteries[id] = clamp(Math.trunc(mastery), 0, 100);
    }
    config.fire = config.acquired.fire;
    config.mastery = config.masteries.fire;
  }

  function updateWeights(weights,edit) {
    if (pools.has(edit)) return edit;
    if (!edit || typeof edit !== 'object') return weights;
    let next = weights;
    for (const [id,value] of Object.entries(edit)) {
      if (!Object.hasOwn(weights,id) || !Number.isFinite(value)) continue;
      const n = clamp(value,0,100);
      if (n !== weights[id]) {
        if (next === weights) next = {...weights};
        next[id] = n;
      }
    }
    return next === weights ? weights : weightsSnapshot(next);
  }

  function updateRoutes(state,edit) {
    const snapshot = stateOf(edit);
    if (snapshot?.table === state.table && snapshot.mode === state.mode) return snapshot;
    const raw = edit.routes;
    if (!raw || typeof raw !== 'object') return state;
    const {table,mode} = state;
    let next;
    for (const [id,on] of Object.entries(raw)) {
      const entry = table.byId.get(id);
      if (!entry || typeof on !== 'boolean') continue;
      const {group} = entry;
      // A full pasted selection may include both the previous and new ID.
      // The last newly enabled alternative wins, independent of disabled IDs.
      if ((choice(state,group) === entry) === on) continue;
      if (!on && next && choice(next,group) !== entry) continue;
      next ||= {table,mode,overrides:new Map(state.overrides)};
      const selected = on ? entry : null;
      if (selected === group[mode]) next.overrides.delete(group);
      else next.overrides.set(group,selected);
    }
    return next ? (next.overrides.size ? next : table[mode]) : state;
  }

  // Mode changes restore that mode's defaults. Record only overrides from
  // that baseline, including implicit deselection of a previous alternative.
  A.routeChanges = (before,after) => {
    const reset = !before || before.mode !== after.mode;
    const next = stateOf(after);
    // Standalone files always use the historical dictionary. A live patch,
    // however, is applied after changing mode and selecting its guided defaults.
    const baseline = before && after.guided && (reset || !before.guided) ?
      A.settings(before,{mode:after.mode,guided:true}) : null;
    const prev = baseline ? stateOf(baseline) : reset ? routeTable()[after.mode] : stateOf(before);
    if (!prev || !next || prev.table !== next.table || prev.mode !== next.mode) {
      const base = baseline?.routes || (reset ? A.routeDefaults(after.mode) : before.routes);
      return Object.fromEntries(Object.entries(after.routes).filter(([id,on]) => base[id] !== on));
    }
    return switchChanges(prev,next);
  };

  function switchChanges(prev,next) {
    if (prev === next) return {};
    const changed = [];
    const groups = new Set([...prev.overrides.keys(),...next.overrides.keys()]);
    for (const group of groups) {
      const a = choice(prev,group), b = choice(next,group);
      if (a === b) continue;
      if (a) changed.push([a,false]);
      if (b) changed.push([b,true]);
    }
    changed.sort(([a],[b]) => a.order - b.order);
    return Object.fromEntries(changed.map(([entry,on]) => [entry.route.id,on]));
  }

  // Eligibility is independent of the current choice and its equipment slot.
  // This lets a qualified player explicitly keep an earlier fire move.
  A.fireReady = (config,id) => {
    if (!fireChoices.includes(id) || id==='auto') return false;
    const gate = id==='ember' ? A.routeById(id).requirements : A.outcomeById(id).hit;
    if (config.mode==='free') return !config.guided || config.tier >= (gate.tier || 1);
    return !!(config.tier >= (gate.tier || 1) && config.story && config.acquired.fire &&
      (id==='spray' || config.awakened) && config.masteries.fire >= (gate.mastery || 0));
  };
  A.blazeReady = config => A.fireReady(config,'blaze');

  // The selected preference survives a temporary loss of eligibility. Both
  // the live game and replay resolve the same legal single from that choice.
  function firePool(config, weights) {
    if (!(weights.blaze || weights.spray || weights.wheel)) return weights;
    const choice=config.fireChoice;
    if (config.mode==='free') {
      if (!config.guided) return weights;
      if (choice==='auto') {
        // Preserve ordinary guided spray and any legal weighted mix.
        const eligible=updateWeights(weights,{
          blaze:A.blazeReady(config)?weights.blaze:0,
          wheel:A.fireReady(config,'wheel')?weights.wheel:0
        });
        if (eligible.blaze || eligible.spray || eligible.wheel) return eligible;
      }
    }
    const selected = A.fireReady(config,choice) ? choice :
      A.fireReady(config,'wheel') ? 'wheel' : A.blazeReady(config) ? 'blaze' : 'spray';
    return updateWeights(weights,{spray:0,blaze:0,wheel:0,[selected==='ember'?'spray':selected]:100});
  }

  A.settings = (current, partial, publicTape=false) => {
    const weights = current?.weights || partial?.weights;
    const config = defaults('free',pools.has(weights) ? weights : weightsSnapshot({...policy.weights}));
    let state = switches.get(config);
    for (const edit of [current, partial]) {
      if (!edit || typeof edit !== 'object') continue;
      config.slots = bindings(config.slots, edit.slots);
      const mode = config.mode, guided = config.guided;
      if ((edit.mode === 'free' || edit.mode === 'growth') && edit.mode !== config.mode) {
        config.mode = edit.mode;
        state = state.table[edit.mode];
        if (A.skillLibrary) config.learnedRoutes = learnedDefaults();
      }
      if (config.learnedRoutes && edit.learnedRoutes) {
        for (const [id,on] of Object.entries(edit.learnedRoutes))
          if (Object.hasOwn(config.learnedRoutes,id) && typeof on==='boolean') config.learnedRoutes[id]=on;
      }
      for (const key of ['awakened', 'story', 'guided', 'focus']) {
        if (typeof edit[key] === 'boolean') config[key] = edit[key];
      }
      if (config.guided && (!guided || mode !== config.mode))
        state = updateRoutes(state,{routes:{drive:true}});
      if (fireChoices.includes(edit.fireChoice)) config.fireChoice=edit.fireChoice;
      for (const [key, min, max] of [
        ['tier', 0, 5], ['window', 1, 240], ['cooldown', 0, 1200],
        ['proficiency', 0, 100]
      ]) {
        if (Number.isFinite(edit[key])) config[key] = clamp(Math.trunc(edit[key]), min, max);
      }
      config.weights = updateWeights(config.weights,edit.weights);
      updateElements(config, edit, edit === partial ? current : null);
      state = updateRoutes(state,edit);
      if (config.guided) state = updateRoutes(state,{routes:config.fireChoice==='ember'?{...retired,ember:true}:retired});
    }
    // Historical public recordings contain their exact spray weights and
    // guided route switches. Do not project trial upgrades onto those takes.
    if (!publicTape) config.weights = firePool(config,config.weights);
    switches.set(config,state);
    if (config.learnedRoutes) Object.freeze(config.learnedRoutes);
    plans.set(config,null); // Only normalized snapshots can cache their dispatch plan.
    return config;
  };

  // A pool is valid across every edit sharing the same weights. Integer
  // weights also allow an exact cumulative lookup for large move families.
  function pool(config,family) {
    const cache = pools.get(config.weights);
    let result = cache?.get(family);
    if (!result) {
      let sum = 0, integer = true;
      const ids = [], ends = [];
      for (const id of family.outcomes) {
        const n = config.weights[id];
        if (!(n > 0)) continue;
        sum += n;
        ids.push(id);
        ends.push(sum);
        if (!Number.isInteger(n)) integer = false;
      }
      result = {ids,ends,sum,integer};
      cache?.set(family,result);
    }
    return result;
  }
  A.weightTotal = (config,id) => {
    const family = ability(id);
    return family ? pool(config,family).sum : learned(id) ? 1 : 0;
  };

  function learnedGate(config,item,combo) {
    const reasons=[];
    if (!config.guided || config.mode!=='free') reasons.push('当前仅供创造模式试招');
    if (config.tier<item.tier) reasons.push('需要达到 K'+item.tier);
    if (combo) {
      if (config.learnedRoutes?.[item.id]===false) reasons.push('路线已关闭');
      for (const id of item.path) {
        const skill=learned(id) || ability(id);
        if (!skill) reasons.push('缺少技能定义');
        else if (!config.slots.includes(id)) reasons.push('未装备'+skill.name);
        else if (config.tier<skill.tier) reasons.push(skill.name+'需要达到 K'+skill.tier);
        else if (!A.weightTotal(config,id)) reasons.push(skill.name+'的招式权重全为零');
      }
    }
    return {ok:!reasons.length,reasons};
  }
  A.learnedCombos = config => {
    if (!A.skillLibrary || !config.guided || config.mode!=='free') return [];
    const cached=learnedPlans.get(config);
    if (cached) return cached;
    const rows=A.skillLibrary.matches(config.slots,config.tier).filter(row=>learnedGate(config,row,true).ok);
    const selected=Object.freeze(rows);
    if (plans.has(config)) learnedPlans.set(config,selected);
    return selected;
  };

  // The same checks serve dispatch and inspection. A missing reasons list
  // suppresses all label formatting while compiling a loadout.
  function progression(config, req, required, reasons) {
    let ok = true;
    const tier = Math.max(req.tier || 0, required.size ? 1 : 0);
    if (config.tier < tier) { ok = false; reasons?.push('需要达到 K' + tier); }
    if (req.awakened && !config.awakened) { ok = false; reasons?.push('尚未觉醒'); }
    if ((req.story || required.size) && !config.story) { ok = false; reasons?.push('尚未达到剧情节点'); }
    const limit = Math.min(policy.elementCap, config.tier);
    if (required.size && config.slots.filter(isElement).length > limit) {
      ok = false;
      reasons?.push('K' + config.tier + ' 最多装备 ' + limit + ' 个元素技能');
    }
    for (const id of required) {
      if (!config.acquired[id]) { ok = false; reasons?.push('尚未获得' + (ability(id)?.name || '元素')); }
      if (config.masteries[id] < req.mastery) {
        ok = false;
        reasons?.push((ability(id)?.name || '元素') + '精通度需达到 ' + req.mastery);
      }
    }
    if (config.proficiency < req.proficiency) { ok = false; reasons?.push('熟练度需达到 ' + req.proficiency); }
    return ok;
  }

  // The explicit spray comparison keeps Attack independent. Leave the
  // automatic rule table and authored creative switches intact.
  const singleSpray = (config,path) => config.mode==='growth' &&
    config.fireChoice==='spray' && path.key==='fire/attack';
  function blockers(config,entry,reasons) {
    const {route,path,required} = entry;
    if (singleSpray(config,path)) reasons.push('已选独立喷焰，切换至焰弧横扫可接攻击');
    if (path.firePrefix && !config.weights.spray) reasons.push('火焰前置招式需选喷焰');
    if (route.trial && config.mode !== 'free') reasons.push('仅限创造模式');
    else if (!A.guidedRoute(route,config)) reasons.push(Object.hasOwn(retired,route.id) ?
      '当前试验已停用这条路线' : '需要达到 K' + Math.max(1,route.requirements.tier));
    else if (!A.routeEnabled(config,route.id)) reasons.push('路线已关闭');
    for (const id of path.skills) {
      const family = ability(id);
      if (!family) reasons.push('缺少技能定义');
      else if (!config.slots.includes(id)) reasons.push('未装备' + family.name);
      else if (!pool(config,family).sum) reasons.push(family.name + '的招式权重全为零');
    }
    if (config.mode === 'growth' && !route.trial && !control(config,route))
      progression(config,route.requirements,required,reasons);
  }

  // Both the inspector and input resolution use the same winner for a shared recipe.
  function priority(a, b) {
    return a.path.length - b.path.length || a.requirements.tier - b.requirements.tier ||
      (a.priority || 0) - (b.priority || 0);
  }

  // Three usable keys have at most seven nonempty subsets. Repeated keys in
  // a recipe contribute just once to its required set of equipped skills.
  function compatible(table,config) {
    const skills = config.slots.filter(id => A.weightTotal(config,id)).sort();
    const kit = skills.join('/');
    if (!table.kits.has(kit)) {
      const paths = [];
      for (let mask = 1; mask < 1 << skills.length; mask++) {
        const key = skills.filter((_,i) => mask & (1 << i)).join('/');
        const matches = table.bySkills.get(key);
        if (matches) paths.push(...matches);
      }
      table.kits.set(kit,paths);
    }
    return table.kits.get(kit);
  }

  function plan(config) {
    const cached = plans.get(config);
    if (cached?.routes === A.catalog.routes) return cached;
    const table = routeTable(), state = stateOf(config);
    const winners = new Map(), endings = new Map();
    for (const path of compatible(table,config)) {
      if ((path.firePrefix && !config.weights.spray) || singleSpray(config,path)) continue;
      let best;
      function consider(entry) {
        if (!entry || !A.guidedRoute(entry.route,config)) return;
        if (config.mode === 'growth' && !control(config,entry.route) &&
            !progression(config,entry.route.requirements,entry.required)) return;
        if (!best || priority(entry.route,best.route) > 0) best = entry;
      }
      for (const group of path.groups) {
        if (best && group.tier < best.group.tier) break;
        if (group.trial && config.mode !== 'free') continue;
        if (state?.table === table) consider(choice(state,group));
        else {
          // A detached JSON copy or a snapshot predating a catalog reload
          // can only name IDs explicitly present in its original switches.
          for (const entry of group.entries) if (config.routes[entry.route.id]) consider(entry);
        }
      }
      if (best) winners.set(path.key,best);
    }
    // A short route consumes the first two presses immediately. Preserve
    // catalog order for the inspector and deterministic active outcome lists.
    const active = [...winners.values()].filter(({path}) => !winners.has(path.prefix))
      .sort((a,b) => a.order - b.order).map(entry => entry.route);
    for (const [i,original] of active.entries()) {
      if (control(config,original)) {
        active[i] = {...original,outcome:'punch',name:'位移接直拳',description:A.outcomeById('punch').description};
      }
      const route = active[i];
      const last = route.path.at(-1);
      if (!endings.has(last)) endings.set(last,[]);
      endings.get(last).push(route);
    }
    const result = {routes:table.routes,winners,endings,active:Object.freeze(active)};
    if (plans.has(config)) plans.set(config,result);
    return result;
  }

  A.activeRoutes = config => plan(config).active;
  const gateName = (config,entry) => control(config,entry.route) ? '位移接直拳' : entry.route.name;
  A.gate = (config,id) => {
    if (A.skillLibrary && typeof id==='string') {
      const combo=id.startsWith('skill.');
      const item=combo ? A.skillLibrary.combo(id.slice(6)) : learned(id);
      if (item) return learnedGate(config,item,combo);
    }
    const reasons = [];
    const entry = routeTable().byId.get(id);
    if (entry) {
      blockers(config,entry,reasons);
      if (!reasons.length) {
        const {winners} = plan(config);
        const winner = winners.get(entry.path.key), prefix = winners.get(entry.path.prefix);
        if (winner !== entry) reasons.push('同一按键顺序优先触发' + gateName(config,winner));
        else if (prefix) reasons.push(config.mode === 'free'
          ? '前两键先触发「' + gateName(config,prefix) + '」，请关闭对应短连后再试'
          : '规则模式已自动选用「' + gateName(config,prefix) + '」，这组三键的前两键会先触发短连');
      }
    } else if (id === 'blaze' || id === 'wheel' || id === 'spray') {
      if (!config.slots.includes('fire')) reasons.push('未装备火焰');
      if (config.mode === 'growth')
        progression(config,{...A.outcomeById(id).hit,awakened:id!=='spray'},singles.get('fire'),reasons);
      else if (!A.fireReady(config,id)) reasons.push('需要达到 K'+(A.outcomeById(id).hit.tier || 1));
      if (!config.weights[id]) reasons.push(A.outcomeById(id).name+'尚未选用');
    } else if (isElement(id)) {
      if (config.mode === 'growth') progression(config,{},singles.get(id),reasons);
      else if (config.guided && !config.tier) reasons.push('K1 起可选元素单招');
    } else reasons.push('未知路线');
    return {ok:!reasons.length,reasons};
  };

  // Numeric projection is supplied by the host. This pass writes only slot
  // choices, weights and route switches. It never grants an element or a tier.
  // Keeping this separate from settings also lets the editor inspect a locked
  // candidate before committing the single legal configuration to a recording.
  A.ruleLoadout = (input, preferences={}) => {
    const config = A.settings(null,input);
    const reasons = [], patch = {};
    if (config.mode !== 'growth')
      return {config,patch,changed:false,reasons,slots:config.slots.slice()};
    if (preferences.applicable === false) preferences = {elements:[],weights:policy.weights,
      reasons:['加点阶位不符，先用均衡三体术']};
    const suggested = Array.isArray(preferences.elements) ? preferences.elements : config.slots;
    const upper = Math.min(config.tier,policy.elementCap);
    const elements = [];
    for (const id of new Set(suggested)) {
      if (!isElement(id)) continue;
      const name = ability(id).name;
      if (!config.story || !config.awakened || !config.acquired[id] || config.tier === 0) {
        reasons.push(name + '未满足剧情、觉醒、阶位或获得条件');
      } else if (elements.length >= upper) {
        reasons.push('K' + config.tier + ' 最多装备 ' + upper + ' 个元素技能');
      } else elements.push(id);
    }
    const body = [...new Set([...(Array.isArray(preferences.body) ? preferences.body : []),
      ...policy.slots])].filter(id => ability(id)?.kind === 'body');
    const wanted = [...body.slice(0,3-elements.length),...elements];
    const unplaced = wanted.filter(id => !config.slots.includes(id));
    const slots = config.slots.map(id => wanted.includes(id) ? id : unplaced.shift());
    const swapped = slots.flatMap((id,i) => id === config.slots[i] ? [] :
      [(i+1) + ' 键改为' + ability(id).name]);
    if (swapped.length) {
      patch.slots = slots.slice();
      reasons.push(swapped.join('，'));
    }
    let weights = updateWeights(config.weights,preferences.weights);
    for (const id of slots) {
      const family = ability(id);
      if (!pool({weights},family).sum) {
        if (Object.isFrozen(weights)) weights = {...weights};
        for (const key of family.outcomes) weights[key] = policy.weights[key];
        reasons.push('已恢复' + family.name + '的可用招式');
      }
    }
    weights = firePool(config,weights);
    if (config.weights !== weights) {
      const changed = Object.entries(weights).filter(([id,value]) => config.weights[id] !== value);
      if (changed.length) patch.weights = Object.fromEntries(changed);
    }
    const automatic = config.guided ? updateRoutes(routeTable().growth,{routes:config.fireChoice==='ember'?{...retired,ember:true}:retired}) : routeTable().growth;
    const routes = switchChanges(switches.get(config),automatic);
    if (Object.keys(routes).length) {
      patch.routes = routes;
      reasons.push('已按当前条件选择连招');
    }
    if (Array.isArray(preferences.reasons)) reasons.push(...preferences.reasons.filter(v => typeof v === 'string'));
    return {config:A.settings(config,patch),patch,changed:!!Object.keys(patch).length,
      reasons:[...new Set(reasons)],slots};
  };

  // Guided openers must be adjacent, unclaimed casts. A dash slowed for its
  // two-key control can still feed a jump on its last visible frame. Conversely,
  // a dash that finished before the jump started cannot be borrowed from history.
  function completes(state, config, route, last) {
    const {path} = route;
    if (path.at(-1) !== last || state.history.length < path.length - 1) return false;
    if (config.guided) {
      if (state.action.abilityId !== path.at(-2)) return false;
      if (path.length === 2) return true;
      const prior = state.history.at(-2), from = state.action.transition;
      return !prior.routeId && prior.abilityId === path[0] && from?.inputId === prior.inputId &&
        (prior.abilityId !== 'jump' || from.player.z > 0);
    }
    // Original version 3 recordings measure each gap in input ticks.
    let clock = state.clock;
    for (let i = path.length - 2, j = state.history.length - 1; i >= 0; i--, j--) {
      const edge = state.history[j];
      // Only spray can feed the old fire → attack chain. A blade or wheel
      // followed immediately by Attack must still produce a normal attack.
      if (edge.routeId || edge.blazeStage || edge.outcomeId === 'wheel' ||
          edge.abilityId !== path[i] || clock - edge.clock > config.window) return false;
      // An old jump cannot lend its airtime to a new sequence after landing.
      if (edge.abilityId === 'jump' && state.jumpId !== edge.inputId &&
          !state.queue.some(queued => queued.inputId === edge.inputId)) return false;
      clock = edge.clock;
    }
    return true;
  }

  // Finish contact and displacement before handing off. Jump's authored
  // takeoff join transfers the ongoing arc to the next action independently.
  A.handoff = m => m.role === 'jump' ? m.cancel : Math.max(m.cancel,m.wind + m.active);
  const joinTicks = 12; // Up to 100 ms of recovery or the ascending jump.
  // Both the live input offer and rehearsals use this ratio. The live clock
  // still advances by its exact integer numerator and denominator in game.js.
  A.focusRate = (config, span = Math.min(joinTicks,config.window), total = config.window) =>
    config.focus ? span / total : 1;
  function winnerFor(state,config,id) {
    let winner = null;
    for (const route of plan(config).endings.get(id) || []) {
      if (route.outcome === 'blaze' && A.blazeBusy(state)) continue;
      if ((!winner || priority(route,winner) > 0) && completes(state,config,route,id)) winner = route;
    }
    return winner && state.clock >= (state.cooldowns[winner.id] || 0) ? winner : null;
  }

  // A single read-only decision feeds the HUD, clock and keydown handler.
  // Never infer a final press from a queue entry when it eventually plays.
  A.guidedWindow = (state,config) => {
    if (state.practiceId || state.practiceCast) return A.practice.offer(state,config);
    const a = state.action;
    if (!config.guided || !a || a.routeId || state.stop || state.queue.length ||
        state.history.at(-1)?.inputId !== a.inputId) return null;
    const m = A.motionById(a.motionId), join = A.handoff(m), elapsed = a.age - join;
    let span = Math.min(joinTicks,m.duration - join,config.window);
    let total = config.focus ? config.window : span;
    if (elapsed < 0 || elapsed >= span) return null;

    const keys = [], routes = [];
    for (const [slot,id] of config.slots.entries()) {
      if (!id) continue;
      const route = winnerFor(state,config,id);
      if (!route) continue;
      // Resolve the longest prefix first. A cooling or landed 312 cannot
      // silently fall through to its 12 suffix.
      const jump = route.path.indexOf('jump');
      if (jump >= 0 && jump < route.path.length - 1) {
        const edge = state.history.at(jump - route.path.length + 1);
        if (state.jumpId !== edge.inputId || !state.player.z) continue;
      }
      if (route.outcome === 'jump' && (state.jumpId !== null || state.player.z > 0)) continue;
      routes[slot] = route;
      keys.push(slot);
    }
    // An ordinary physical opener can offer both physical and learned
    // branches. The displayed keys are positions in this player's loadout.
    if (a.learnedPaths && !state.archivedInput) {
      for (const row of A.learnedCombos(config)) {
        if (!a.learnedPaths.includes(row.id) || state.clock<(state.cooldowns['skill.'+row.id] || 0)) continue;
        const slot=config.slots.indexOf(row.path[1]);
        if (!keys.includes(slot)) keys.push(slot);
      }
    }
    if (!keys.length) return null;
    // If this cue is near landing, even its last offered frame must still
    // be airborne. Both clocks cover the same physical frames.
    const flight = state.player.flight;
    if (state.jumpId !== null && flight && keys.every(i => (routes[i]?.path[0] ?? a.abilityId)==='jump' ||
        routes[i]?.path.slice(0,-1).includes('jump'))) {
      const launch = A.motionById(flight.motionId);
      const air = elapsed + launch.wind + launch.active - flight.age;
      if (elapsed >= air) return null;
      if (air < span) {
        // Truncate the budget too. Stretching a single pre-landing frame
        // over a whole focus window would leave the actor hanging in place.
        total = Math.ceil(total * air / span);
        span = air;
      }
    }
    const fraction = config.focus ? a.phase || 0 : 0;
    const left = Math.ceil(((span - elapsed)*total - fraction)/span);
    return {keys,routes,left,total,span,rate:A.focusRate(config,span,total)};
  };

  function draw(state, config, {ids,ends,sum,integer}) {
    state.rng = (Math.imul(state.rng, 1664525) + 1013904223) >>> 0;
    let roll = (state.rng / 4294967296) * sum;
    if (integer) {
      let lo = 0, hi = ends.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (roll < ends[mid]) hi = mid;
        else lo = mid + 1;
      }
      return ids[lo];
    }
    // Preserve the original subtraction order for fractional thresholds.
    for (const id of ids) {
      if (roll < config.weights[id]) return id;
      roll -= config.weights[id];
    }
    return ids.at(-1);
  }

  A.input = (state, config, slot) => {
    if (state.paused || !Number.isInteger(slot) || slot < 0 || slot > 2) return false;
    if (A.skillLibrary && A.practice && !state.practiceId && !state.archivedInput) {
      const result = A.practice.input(state,config,slot);
      if (result!==undefined) return result;
    }
    const abilityId = config.slots[slot];
    const family = ability(abilityId);
    function reject(text) {
      if (config.guided) state.history.length = 0;
      A.emit(state, 'rejected', text, {slot, abilityId});
      return false;
    }
    if (!family) return reject('此键尚未装备技能');
    if (family.kind === 'element' && ((config.guided && !config.tier) ||
        (config.mode === 'growth' && !progression(config,{},singles.get(abilityId)))))
      return reject(A.gate(config,abilityId).reasons.join('，'));
    const choices = pool(config,family);
    if (!choices.sum) return reject(family.name + '的招式权重全为零');

    const {queue, history} = state;
    if (queue.length >= queueLimit) return reject('动作队列已满');
    // A second edge must be deliberate. Accept it just before formation, or
    // while the five-second guard is open (including a fully spent guard).
    const {action, swords} = state;
    let recast = false;
    if (abilityId === 'fire') {
      if (swords?.reserved || (claimsFire(action) && action.blazeStage === 2) ||
          queue.some(edge => claimsFire(edge) && edge.blazeStage === 2))
        return reject('灼炎斩 · 已接续二段');
      if (swords) recast = true;
      else if (action?.blazeStage === 1 && !action.skipGuard) {
        if (action.age < opening.cancel - blaze.hit.recast.buffer) return reject('灼炎斩 · 三剑尚未成阵');
        recast = true;
      } else if (queue.some(edge => edge.blazeStage === 1 && !edge.skipGuard))
        return reject('灼炎斩 · 首斩待出手');
    }
    // Keep every prefix in order. Only the final edge selects a different outcome.
    const route = recast ? null : (config.guided ? A.guidedWindow(state,config)?.routes[slot] : winnerFor(state,config,abilityId));
    // Repeated jump edges must never restart a live arc or lend it a new ID.
    const ordinaryJump = route ? route.outcome === 'jump' : abilityId === 'jump';
    if (ordinaryJump && (state.jumpId !== null || state.player.z > 0 ||
        queue.some(edge => edge.outcomeId === 'jump'))) return reject('落地后可再次跳跃');
    const move = recast ? blaze : A.outcomeById(route ? route.outcome : draw(state,config,choices));
    const length = Math.hypot(state.move.x, state.move.y);
    const edge = {
      inputId:++state.inputSeq, clock:state.clock, slot, abilityId,
      outcomeId:move.id, routeId:route?.id ?? null, motionId:move.motionId,
      masteryOpen:!state.practiceId && (config.mode === 'free' || (config.tier >= 1 && config.awakened)),
      directed:length > 0,
      dx:length ? state.move.x / length : state.player.fx,
      dy:length ? state.move.y / length : state.player.fy
    };
    // Snapshot the eligible learned continuations of this physical press.
    // Editing a different switch cannot erase it or add a new branch to it.
    if (!route && !state.archivedInput && !state.practiceId && A.skillLibrary) {
      const paths=A.learnedCombos(config).filter(r=>r.path[0]===abilityId).map(r=>r.id);
      if (paths.length) edge.learnedPaths=paths;
    }
    if (move === blaze) {
      edge.blazeStage = recast ? 2 : 1;
      // Lock at the input clock. A queued finisher can legally start after
      // expiry, and later contacts cannot borrow a sword reserved for it.
      if (recast && swords) swords.reserved = true;
    }
    if (route) state.cooldowns[route.id] = state.clock + config.cooldown;
    queue.push(edge);
    history.push({...edge});
    if (history.length > historyLimit) history.shift();
    A.emit(state, route ? 'route' : 'input', route ? '连招 · ' + route.name :
      '输入 · ' + move.name + (recast ? ' · 二段' : ''), {...edge});
    return true;
  };

  A.consume = state => state.queue.shift() ?? null;
})();
