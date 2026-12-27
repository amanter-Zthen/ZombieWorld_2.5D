// Browsing is independent of the loadout. Rule mode may select a qualified
// fire move on its existing key. The story guide never supplies command data.
(() => {
  'use strict';
  const A = window.Arena, C = A.catalog, guide = A.tierGuide;
  const views = new WeakMap();
  const ability = id => window.ArenaRecipes.ability(id);
  const outcome = id => A.outcomeById(id);
  const name = id => ability(id)?.name || '空';
  const elemental = id => ability(id)?.kind === 'element';
  const numbered = (path, slots) => path.map(id => slots.indexOf(id) + 1).join(' → ');
  const firstTier = (family,id) => outcome(id)?.hit?.tier ?? (family.kind === 'body' ? 0 : 1);
  const fireMove = item => item && !item.route?.extension && A.fireTrials.find(row => row.id===item.id);
  const moveKeys = (item,slots) => numbered(item.id==='blaze' && !item.route ? ['fire','fire'] : item.path,slots);
  const pageSize = 3, singleSize = 6;
  const entryCache = new WeakMap();

  // A two-element bridge is discoverable from either parent. A physical pillar
  // in an elemental recipe does not put that recipe into the pure-body list.
  function entries(track, tier, trial, c) {
    // The sweep is a selectable fire technique even before its route is
    // enabled. Inspect its candidate catalog without changing live controls.
    const candidate = c.guided && (!track || track.id==='fire') ?
      {mode:c.mode,guided:true,tier,fireChoice:'ember'} : c;
    const book = window.ArenaRecipes(candidate), key = filterKey(tier,track?.id || '*',trial);
    if (!entryCache.has(book)) entryCache.set(book,new Map());
    const cache = entryCache.get(book);
    if (cache.has(key)) return cache.get(key);
    const matches = id => !track || (track.bindings || [track.storyId]).includes(ability(id)?.storyId);
    const singles = trial ? [] : C.abilities.filter(a => matches(a.id) && (tier || a.kind === 'body'))
      .flatMap(a => a.outcomes.filter(id=>firstTier(a,id)<=tier).map(id => {
        const move = outcome(id);
        return {id, name:move.name, description:move.description,
          key:'single-' + id, path:[a.id], tier:firstTier(a,id),
          searchText:[id,move.name,move.branchId,move.motionId].join(' ').toLowerCase()};
      }));
    if (!trial) singles.unshift(...book.learned.singles.filter(row => matches(row.id)));
    const family = book.choices.filter(r => track?.id === 'body' ? r.path.every(matches) : r.path.some(matches));
    const routes = family.filter(r => (c.guided || r.trial === trial) && r.tier <= tier)
      .sort((a,b) => b.tier - a.tier);
    const value = {routes, singles, hasTrials:family.some(r => r.trial)};
    cache.set(key,value);
    return value;
  }

  function check(c, item) {
    if (item.route || fireMove(item)) return A.gate(c, item.id);
    const id = item.path[0], reasons = [];
    if (elemental(id)) reasons.push(...A.gate(c,id).reasons);
    if (!c.slots.includes(id)) reasons.push('未装备' + name(id));
    if (!item.learned && !c.weights[item.id]) reasons.push('单招已停用');
    return {ok:!reasons.length, reasons};
  }

  function superseding(c, item) {
    if (!item.route || item.learned) return;
    return A.activeRoutes(c).find(r => r.id !== item.id && !r.trial && r.requirements.tier > item.tier &&
      r.path.length === item.path.length &&
      r.path.every((id,i) => id === item.path[i]));
  }

  function preferred(slots, path) {
    const existing = slots.indexOf(path[0]);
    if (existing >= 0) return existing;
    const spare = [2,1,0].filter(i => !path.includes(slots[i]));
    return spare.find(i => !slots[i]) ?? spare[0];
  }

  // For a new single, prefer a free key or a replacement that completes one
  // of its combos. A deliberate key choice always takes precedence.
  function learnedPosition(c,item) {
    const id = item.path[0];
    if (item.route || c.slots.includes(id)) return preferred(c.slots,item.path);
    const combos = window.ArenaRecipes(c).learned.combos.filter(row =>
      row.path.includes(id) && c.learnedRoutes?.[row.learned.id] !== false);
    const score = i => {
      const slots = c.slots.with(i,id);
      return (c.slots[i] ? 0 : combos.length + 1) +
        combos.filter(row => row.path.every(k => slots.includes(k))).length;
    };
    return [2,1,0].sort((a,b) => score(b) - score(a))[0];
  }

  // Keep every input that is already bound. If a displaced key is part of the
  // requested sequence, give it another position before the final gate check.
  function equip(c, item, chosen) {
    const slots = c.slots.slice(), {path} = item, weights = {}, routes = {}, notes = [];
    const pos = chosen ?? (item.learned ? learnedPosition(c,item) : preferred(slots,path));
    const previous = slots.indexOf(path[0]);
    if (previous >= 0) slots[previous] = slots[pos];
    slots[pos] = path[0];
    for (const id of path.slice(1)) {
      if (!slots.includes(id)) slots[preferred(slots,[id,...path.filter(p => p !== id)])] = id;
    }
    const lost = c.slots.filter(id => id && !slots.includes(id));
    if (lost.length) notes.push('换下' + lost.map(name).join('、'));
    const patch = {};
    if (c.guided && fireMove(item)) patch.fireChoice=item.id;
    if (item.route) {
      if (item.learned) {
        if (c.learnedRoutes?.[item.learned.id] === false) {
          patch.learnedRoutes = {[item.learned.id]:true};
          notes.push('开启此连招');
        }
      } else if (!A.routeEnabled(c,item.id)) { routes[item.id] = true; notes.push('开启此连招'); }
      for (const id of path) {
        if (A.skillLibrary?.ability(id)) continue;
        const family = ability(id);
        if (!family.outcomes.some(k => c.weights[k])) {
          for (const key of family.outcomes) weights[key] = C.policy.weights[key];
          notes.push('恢复' + name(id) + '概率');
        }
      }
      if ((path.slice(0,-1).includes('fire') && !c.weights.spray) || fireMove(item))
        Object.assign(weights,A.fireWeights('spray'));
    } else if (!item.learned) {
      const pool = ability(path[0]).outcomes;
      if (!c.weights[item.id] || pool.some(k => k !== item.id && c.weights[k])) {
        for (const key of pool) weights[key] = key === item.id ? 100 : 0;
        notes.push(name(path[0]) + '固定为' + item.name);
      }
      if (item.id==='spray' && A.routeEnabled(c,'ember')) {
        routes.ember=false;
        notes.push('关闭' + A.routeById('ember').name);
      }
    }
    if (slots.some((id,i) => id !== c.slots[i])) patch.slots = slots;
    if (Object.keys(routes).length) patch.routes = routes;
    if (Object.keys(weights).length) patch.weights = weights;
    let next = Object.keys(patch).length ? A.settings(c,patch) : c;
    // Earlier two-key recipes can consume a three-key sequence. Only propose
    // disabling the actual competing winners and disclose each in the diff.
    while (item.route && !item.learned && !A.gate(next,item.id).ok) {
      const blocker = superseding(next,item) || (path.length === 3 && A.activeRoutes(next).find(r =>
        r.path.length === 2 && r.path.every((id,i) => id === path[i])));
      if (!blocker || Object.hasOwn(routes,blocker.id)) break;
      routes[blocker.id] = false;
      notes.push('关闭' + blocker.name);
      patch.routes = routes;
      next = A.settings(c,patch);
    }
    return {pos, patch, next, notes, gate:check(next,item)};
  }
  // Skills and tiers use one preview, including the same slot-preserving edits.
  window.ArenaRecipes.equip = equip;

  // Candidate details never call equip(), even when a proposed name is also
  // reused by a separately authored prototype.
  function proposals(track, tier, implemented) {
    const rows = [];
    function add(branch, prefix, min) {
      if (tier >= min && (tier <= 2 || min === 3 && tier === 3) && !implemented.has(branch.start))
        rows.push(prefix + branch.start);
      if (tier === 4 && !implemented.has(branch.finisher)) rows.push(prefix + branch.finisher);
      if (tier === 5) rows.push(prefix + branch.weapon + ' ＋ ' + branch.field);
    }
    if (track.start) add(track,'',track.id === 'mind' ? 3 : 1);
    if (track.ice) add(track.ice,'冰分支 · ',3);
    if (track.id === 'fire' && tier === 3) rows.push('穿刺焰矢');
    return rows;
  }
  const practiceHint = 'K1 起，装备位移和攻击即可在两种模式练习位移接直拳。练习无需觉醒或剧情进度，不计入战役解锁。';
  function hints(track, tier, items, item, c, esc) {
    const extra = [];
    if (item?.learned) {
      const conditions = ['K'+item.tier+' 起 · '+item.keys,
        '创造模式中，每个单招占一个键。按招式顺序输入，键位可互换。'];
      if (c.mode === 'growth') conditions.push('战役获取条件尚未接入，规则模式仅供查看。');
      else conditions.push(...check(c,item).reasons);
      return conditions.map(text => `<p>${esc(text)}</p>`).join('');
    }
    if (c.guided && track.id === 'body') {
      const lines = [tier ? 'K1–K5 沿用基础体术单招。' : 'K0 仅限位移、攻击、跳跃的单招。',
        practiceHint,
        '内置三键仅供创造模式试招。K3 起，规则模式可用达标的三键扩展。'];
      if (item?.route) lines.push(...check(c,item).reasons);
      return lines.map(text => `<p>${esc(text)}</p>`).join('');
    }
    if (tier > 0 && !items.some(row => row.tier === tier))
      extra.push(items.length ? '本阶尚无新招，沿用低阶内容。' : '本阶尚无可装配的招式。');
    if (track.id === 'body') {
      if (tier >= 3 && !items.some(row => row.path.length === 3)) extra.push('规则模式还缺进阶动作池和三步派生。');
      if (tier === 5) extra.push('零元素、三槽纯体术的极境增益是被动，仅结算一次。试炼未接入。');
    } else if (track.id === 'space') {
      extra.push('首部的空间隐匿是独立被动，不占主动槽。空间战技留待后续。');
    } else {
      if (track.source) extra.push(track.source);
      if (track.id === 'fire' && tier >= 2) {
        extra.push('K2 · 焰弧横扫与灼炎斩均需火系精通 30。灼炎斩的普通追剑附加灼烧，二段引燃仅作用于齐射目标。零剑仍可下劈。');
        if (tier >= 3) extra.push('K3 · 火系精通 60 可用赤焰坠轮。观察吸附和震退，再比较火场内外的持续伤害。');
      }
      if (track.ice) extra.push('冰是水的相变分支，K3–K4 才可能出现，共用一个槽。');
      if (track.id === 'mind') extra.push('精神单独发展，K3 起才有主动扫波。');
      if (tier >= 4) extra.push('化形、领域和高阶双系合击均未实装。');
      if (item && !item.route) extra.unshift('规则模式需实际取得元素，并由加点配入按键。');
      if (item && c.mode === 'free') extra.push('创造模式可直接试招，不会获得战役元素。');
    }
    if (item?.route && !item.trial) {
      const req = item.route.requirements;
      const conditions = ['K' + req.tier, req.story && '剧情达标', req.awakened && '觉醒',
        ...item.path.filter(elemental).map(id => '取得' + name(id)),
        req.proficiency && '熟练度 ' + req.proficiency,
        req.mastery && (item.path.filter(elemental).length > 1 ? '各系' : '') + '精通度 ' + req.mastery];
      extra.unshift('规则模式 · ' + conditions.filter(Boolean).join(' · '),
        '相邻两键间隔最多 ' + +(c.window / 120).toFixed(3) + ' 秒。');
    }
    const stage = c.guided && tier === 1 ? practiceHint : guide.stages[tier];
    return [stage,...extra].map(text => `<p>${esc(text)}</p>`).join('');
  }

  function trail(track, esc, c, tier) {
    const lines = [];
    const line = (when, text) => lines.push(`<div><b>${esc(when)}</b><span>${esc(text)}</span></div>`);
    if (track.id === 'body' && c.guided) {
      line('K0','位移、攻击、跳跃，每类单招占一键。');
      line('K1–K5','位移 → 攻击，接已有的直拳。两种模式均可练习，不计入战役解锁。');
      const trials = window.ArenaRecipes(c).builtIns.filter(r => r.trial);
      if (trials.length) line('创造试招',trials.map(r => r.name).join('、'));
    } else if (track.id === 'body') {
      const low = A.routeById('drive'), high = A.routeById('breakthrough');
      line('始终保留','位移、攻击、跳跃，三类单招各占一键。');
      if (low && tier>=1) {
        if (high && tier>=2) line('同键升级',low.name + ' → ' + high.name);
        line('K1','位移 → 攻击。固定短连，贴地突刺，命中略停并轻推。');
        if (high && tier>=2) line('K2','熟练度达到 ' + high.requirements.proficiency + ' 后改为腾跃落地震圈。创造模式可单独试两招。');
      }
      if (tier>=3) line('K3 方向','三键换序变招、空中追击。规则模式的进阶动作仍待制作。');
      if (tier>=4) line('K4–K5','沿用已达标的短连。极境被动仍待制作。');
      const trials = window.ArenaRecipes().builtIns.filter(r => r.trial && !r.path.some(elemental));
      if (trials.length) line('仅创造模式',trials.map(r => r.name).join('、'));
    } else if (track.id === 'space') {
      line('首部','空间隐匿是被动，不能选择为空间攻击。');
      line('后续提案','折步态、裂隙断裁。尚未实装。');
    } else if (track.id === 'fire') {
      for (const move of A.fireTrials) if (move.tier<=tier)
        line('K'+move.tier+' · '+move.type,move.name+' · '+outcome(move.id).description);
      if (!tier) line('K0','基础体术起步。');
      if (tier>=4) line('合击提案','尚未实装的双系合击见样板中的组合提案。');
    } else {
      line('命名提案','以下为设计参考，不能用来解锁战役。');
      const branch = (b, title, start) => {
        line(start,title + b.start);
        line('K4 选形',b.forms + ' → ' + b.finisher);
        line('K5 常驻',b.weapon + ' ＋ ' + b.field);
      };
      branch(track, '', track.id === 'mind' ? 'K3 起步' : 'K1–K2');
      if (track.ice) branch(track.ice,'冰相变 · ','K3–K4');
      if (['wind','thunder'].includes(track.id)) line('K3 被动','残风电弧反掠与速度相关，不占按键，尚未实装。');
      if (track.id === 'thunder') line('金 ＋ 雷','电磁联动属于被动，不能当作双系合击装配。');
      const pairs = guide.pairs.filter(([a,b]) => a === track.name || b === track.name);
      if (pairs.length) {
        line('合击提案','K4 雏形 → K5 升格，区别于 K2 桥接。');
        for (const [a,b,from,to] of pairs) line(a + '＋' + b,from + ' → ' + to);
      }
    }
    return lines.join('');
  }

  // Guided browsing keeps choices and proposed bindings per mode and tier.
  // Only the legacy browser keeps a separate browsing tier.
  function viewFor(game, mode) {
    if (!views.has(game)) views.set(game,new Map());
    const modes = views.get(game);
    const key = game.config.guided ? 'guided:' + mode : mode;
    if (!modes.has(key)) modes.set(key, {
      ...(game.config.guided ? {} : {tier:game.config.tier}), discipline:game.config.slots.includes('fire')?'fire':'body', choices:new Map(), slots:new Map(),
      folds:new Set(), searches:new Map(), trial:false
    });
    return modes.get(key);
  }

  // A shelf jump selects a browser row only. Use explicit Story bindings for
  // elemental inputs, including recipes whose first input is a physical key.
  function playableTarget(game, kind, key) {
    const family = kind === 'ability' ? ability(key) :
      kind === 'outcome' && C.abilities.find(a => a.outcomes.includes(key));
    const book = window.ArenaRecipes(game.config);
    const route = kind === 'route' ? book.byId.get(key)?.route :
      !family && kind === 'outcome' && book.routes.find(r => r.outcome === key);
    if (!family && !route) return;
    const element = family ? (elemental(family.id) && family) : ability(route.path.find(elemental));
    if (game.config.guided && element && !game.config.tier) return;
    const track = guide.disciplines.find(d => element ? d.storyId === element.storyId : d.id === 'body');
    if (!track) return;
    const single = family && (kind === 'outcome' ? key :
      family.outcomes.find(id => game.config.weights[id] > 0) || family.outcomes[0]);
    const tier = route ? (route.trial ? (element ? 1 : 0) : route.requirements.tier) : firstTier(family,single);
    return {track,tier,trial:!!route?.trial,choice:route ? 'route-' + route.id : 'single-' + single};
  }

  // Resolve proposals from the reference tables, never by matching move names.
  // Some prototypes use the same names but remain separate selectable records.
  function guideTarget(kind,key) {
    const find = id => guide.disciplines.find(d => d.id === id);
    const first = d => d.id === 'mind' ? 3 : ['body','space'].includes(d.id) ? 0 : 1;
    if (kind === 'discipline') {
      const track = find(key);
      return track && {track,tier:first(track)};
    }
    if (kind !== 'pair' && kind !== 'proposal') return;
    const fusion = (kind === 'pair' ? /^F2-(\d{2})$/ : /^F2-(\d{2})\.K([45])$/).exec(key);
    if (fusion) {
      const pair = guide.pairs[Number(fusion[1])-1];
      if (!pair) return;
      const [a,b,from,to] = pair, track = guide.disciplines.find(d => d.name === a);
      const stage = fusion[2], title = !stage ? from + ' → ' + to : stage === '4' ? from : to;
      return {track,tier:Number(stage || 4),reference:a + ' ＋ ' + b + ' · ' + title};
    }
    if (kind !== 'proposal') return;
    const branch = /^([a-z]+)\.(ice\.)?(start|finisher|weapon|field|forms\.(\d+))$/.exec(key);
    if (!branch) return;
    const [,id,ice,field,index] = branch, track = find(id), data = ice ? track?.ice : track;
    if (!data) return;
    const label = index ? data.forms?.split(' / ')[Number(index)-1] : data[field];
    if (!label) return;
    const tier = field === 'start' ? (ice ? 3 : first(track)) : ['weapon','field'].includes(field) ? 5 : 4;
    return {track,tier,reference:(ice ? '冰分支 · ' : '') + label};
  }

  const filterKey = (tier, discipline, trial) => tier + ':' + discipline + (trial ? ':trial' : '');
  window.ArenaTierTarget = (game, sample) => {
    if (!game?.config || typeof sample?.key !== 'string') return false;
    const {kind,key} = sample;
    const requested = playableTarget(game,kind,key) || guideTarget(kind,key);
    if (!requested?.track) return false;
    const {track,choice,reference} = requested;
    const tier = game.config.guided ? game.config.tier : requested.tier;
    const trial = !game.config.guided && !!requested.trial;
    const view = viewFor(game,game.config.mode), filter = filterKey(tier,track.id,trial);
    if (!game.config.guided) view.tier = tier;
    Object.assign(view,{discipline:track.id,trial,reference,referenceFilter:filter});
    if (choice) view.choices.set(filter,choice);
    view.searches.delete(filter);
    return true;
  };

  window.ArenaTiers = function render(host, ui) {
    const {game, escape:esc} = ui, c = game.config;
    const view = viewFor(game,c.mode), {discipline} = view;
    const tier = c.guided ? c.tier : view.tier;
    const track = guide.disciplines.find(d => d.id === discipline);
    const creative = c.mode === 'free', {trial} = view;
    const filter = filterKey(tier,discipline,trial);
    if (view.referenceFilter !== filter) view.reference = null;
    const reference = view.reference;
    const book = window.ArenaRecipes(c), library = c.guided && A.skillLibrary;
    const local = entries(track,tier,trial,c);
    const searchable = library || local.routes.length > pageSize || local.singles.length > singleSize;
    const query = searchable ? view.searches.get(filter) || '' : '';
    const term = query.trim().toLowerCase();
    const wide = !!(library && term);
    const all = wide ? entries(null,tier,false,c) : local;
    const {search} = book;
    const routes = search(all.routes,term), singles = search(all.singles,term), items = [...routes,...singles];
    const fire=A.equippedFire(c);
    // A single's name can also occur in the input text of a longer combo.
    // Keep an exact match first so a search for one key previews just that key.
    const exact = wide && items.find(row => row.id === term || row.name.toLowerCase() === term);
    const item = reference ? null : items.find(row => row.key === view.choices.get(filter)) ||
      exact || items.find(row=>fireMove(row) && row.id===fire) || (ui.tierSlot != null && singles[0]) || items[0];
    const slotKey = item && filter + ':' + item.key + ':' + (ui.tierSlot ?? 'auto');
    const on = (v, key) => `aria-pressed="${v}" data-focus="tier-${esc(key)}"`;
    const icon = id => `<span class="icon" aria-hidden="true">${ui.icon(id)}</span>`;
    const proposed = term || trial || reference ? [] : proposals(track,tier,new Set(items.map(row => row.name)));
    // Art direction is indexed by the full visual study. It never enters the
    // equipped move count, recipe selection, eligibility or progression.
    const artwork = c.guided && !term && !reference && A.designs ?
      A.designs.atTier(track.storyId,tier).filter(art=>!A.skillLibrary?.combo(art.id)) : [];
    const upcoming = reference ? null : wide ? (!items.length && search(book.learned.future,term)[0]) :
      book.learned.next.get(track.storyId);
    const page = Math.floor(Math.max(0,routes.indexOf(item)) / pageSize);
    const singlePage = Math.floor(Math.max(0,singles.indexOf(item)) / singleSize);
    const stageNames = ['常人','一阶','二阶','三阶','四阶','五阶'];
    const interactive = !game.state.replaying && !ui.watching;
    const nav = guide.stages.map((_,i) => `<button type="button" data-tier="${i}" aria-label="${c.guided ? '玩家阶位 ' : ''}K${i} ${stageNames[i]}"
      ${c.guided && !interactive ? 'disabled' : ''}
      ${on(tier === i,'stage-' + i)}><i aria-hidden="true"></i>K${i}</button>`).join('');
    const learnedTracks = new Set(book.learned.singles.map(row => row.learned.element));
    const groups = guide.disciplines.map(d => `<button type="button" data-discipline="${d.id}"
      ${learnedTracks.has(d.storyId) ? 'data-learned-track title="本阶有已入库招式"' : ''}
      ${on(!wide && d.id === discipline,'group-' + d.id)}>${sigil(d)}${esc(d.name)}</button>`).join('');
    function sigil(d) {
      if (['fire','wind','thunder','body'].includes(d.id)) return icon(d.id === 'body' ? 'attack' : d.id);
      // Compact pixel-stroke signs. The text supplies the accessible name.
      const paths = {
        metal:'M8 1l6 7-6 7-6-7zM4 8h8M8 2v12',
        wood:'M8 14V7M8 10Q1 11 2 4Q8 4 8 10M8 8Q8 2 14 2Q14 8 8 8',
        water:'M8 1Q3 7 3 10a5 5 0 0 0 10 0Q13 7 8 1M6 9v2h2',
        earth:'M1 13L6 3l3 6 2-3 4 7zM4 9h5',
        mind:'M1 8Q8-2 15 8Q8 18 1 8zM6 8a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
        space:'M2 2h5v5H2zM9 9h5v5H9zM9 2h5v5M7 14H2V9'
      };
      return `<svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="${paths[d.id]}"/></svg>`;
    }

    const study = row => c.guided && !row?.learned && row?.route && A.designs?.describe(row.route)?.brief;
    function option(row) {
      const gate = check(c,row), replacement = !gate.ok && superseding(c,row);
      const fireEntry=fireMove(row);
      const enabled = row.learned ? c.learnedRoutes?.[row.learned.id] !== false : A.routeEnabled(c,row.id);
      const status = row.learned && !creative ? '创造模式' :
        gate.ok ? (row.route ? '可触发' : '可用') : replacement ? '已替代'
        : row.route && !enabled ? (creative ? '待启用' : '未启用')
        : !row.path.every(id => c.slots.includes(id)) ? '未装配'
        : fireMove(row) && !A.fireReady(c,row.id) ? '未领悟'
        : fireMove(row) && !gate.ok ? '可选'
        : !row.route && !c.weights[row.id] ? '停用' : '缺条件';
      const stamp = fireEntry ? 'K'+row.tier+' · '+fireEntry.type :
        row.learned ? 'K'+row.tier+' · '+window.ArenaRecipes.discipline(row.learned)?.name :
        c.guided && row.route ? (row.path.length === 2 ? '两键' : '三键') :
        row.trial ? '创造' : row.tier === tier ? 'K' + tier : '沿用 K' + row.tier;
      const art = study(row);
      const bound = row.path.every(id=>c.slots.includes(id));
      const title = [row.name,stamp,status,...(fireEntry && bound ? [moveKeys(row,c.slots)] : []),
        ...(fireEntry && !enabled ? [] : gate.reasons)];
      if(art)title.push(art.elements.map(A.designs.label).join('＋')+'系样板借用体术');
      if (row.route?.extension) title.push(row.id,row.route.sourcePath || '临时载入');
      const label = esc(title.join(' · '));
      return `<button type="button" data-technique="${esc(row.id)}" data-entry="${esc(row.key)}" data-start-tier="${row.tier}"
        ${on(row === item,row.key)} title="${label}" aria-label="${label}">
        ${row.route || row.learned || fireEntry ? `<small>${esc(stamp)}${art?' · 体术试招':''}</small>` : icon(row.path[0])}
        <b>${esc(row.name)}${row.route?.extension ? `<small class="tg-id">${esc(row.id)}</small>` : ''}</b>
        ${fireEntry && bound ? `<kbd>${moveKeys(row,c.slots)}</kbd>` : ''}
        ${!fireEntry && (!row.route || row.learned) && gate.ok ? `<kbd>${numbered(row.path,c.slots)}</kbd>` :
          `<small class="${gate.ok ? 'tg-ok' : ''}">${status}</small>`}
      </button>`;
    }
    function pager(rows, size, current, id, label) {
      if (rows.length <= size) return '';
      return `<div class="tg-pager">
        <button type="button" data-${id}="-1" data-focus="tier-${id}-prev" aria-label="${label}上一页" ${!current ? 'disabled' : ''}>${icon('left')}</button>
        <span role="status">${current+1} / ${Math.ceil(rows.length / size)}</span>
        <button type="button" data-${id}="1" data-focus="tier-${id}-next" aria-label="${label}下一页" ${(current+1)*size >= rows.length ? 'disabled' : ''}>${icon('right')}</button></div>`;
    }

    let apply = null, longDiff;
    function rulesPreview() {
      if (item.learned) return `<section class="tg tg-plan">
        <div class="tg-lead"><b>${esc(item.name)} · K${item.tier}</b><span>规则模式 · 只读</span></div>
        <p class="tg-info">战役获取条件尚未接入。可在创造模式装配练习。</p></section>`;
      const choice=fireMove(item);
      const candidate=choice ? A.settings(c,{fireChoice:item.id}) : c;
      const gate = check(candidate,item);
      const family = ability(item.path[0]);
      const weighted = !item.route && family.outcomes.filter(id => c.weights[id]).length > 1;
      const keys = gate.ok ? moveKeys(item,c.slots) : item.path.map(name).join(' → ');
      const reasons = gate.reasons.slice().sort((a,b) => +a.startsWith('未装备') - +b.startsWith('未装备'));
      if (!gate.ok && item.path.some(id => !c.slots.includes(id)))
        reasons.push(...ui.previewRules().reasons);
      const swap=choice && item.id!==fire && gate.ok;
      if (gate.ok && interactive) apply = swap ? {fireChoice:item.id} : {};
      return `<section class="tg tg-plan">
        <div class="tg-lead"><b>${esc(item.name)} · ${esc(keys)}</b><span>规则模式 K${c.tier}</span></div>
        ${gate.ok ? `<p class="tg-info">${swap ? '切换当前火键上的招式，保留按键与加点' : weighted ? '按当前加点概率出招，单招不固定' : '使用当前配招'}</p>` :
          `<details class="tg-changes">
            <summary data-tier-changes data-focus="tier-changes"><span>${esc(reasons[0])}</span><b>详情</b></summary>
            <div>${reasons.slice(1).map(text => `<p>${esc(text)}</p>`).join('')}
              <p>按本阶加点和已获元素自动配招。可在试验 → 调配核对条件。</p></div>
          </details>`}
        <div class="tg-cta">
          ${gate.ok ? `<button type="button" class="primary" data-tier-apply data-focus="tier-apply" ${interactive ? '' : 'disabled'}>${swap?'切换并试招':'直接试招'}</button>` :
            `<button type="button" class="minor" data-tier-rules data-focus="tier-rules" ${interactive ? '' : 'disabled'}>试验 → 调配</button>
             ${c.guided ? '' : `<button type="button" class="primary" data-tier-creative data-focus="tier-creative" ${interactive ? '' : 'disabled'}>切到创造模式</button>`}`}
        </div>
      </section>`;
    }
    function preview() {
      if (!item) return '';
      if (!creative) return rulesPreview();
      const chosen = view.slots.get(slotKey) ?? (!item.route ? ui.tierSlot : undefined);
      const {next,gate,pos,notes,patch:changes} = equip(c,item,chosen);
      const dirty = Object.keys(changes).length > 0;
      const allowed = gate.ok && interactive;
      if (allowed) apply = changes;
      const focusId = item.path[0];
      const keys = moveKeys(item,next.slots);
      const short = id => ({wind:'风',thunder:'雷',fire:'火'})[id] || name(id);
      const swap = next.slots.map((id,i) => `<button type="button" data-tier-slot="${i}"
        ${on(i === pos,'slot-' + i)} aria-label="把${esc(name(focusId))}放在第 ${i+1} 键，当前${esc(name(c.slots[i]))}">
        <kbd>${i+1}</kbd><span>${id === c.slots[i] ? esc(name(id)) :
          `<s>${esc(short(c.slots[i]))}</s>→${esc(short(id))}`}</span></button>`).join('');
      const loss = A.activeRoutes(c).filter(r => !A.gate(next,r.id).ok);
      for (const combo of A.learnedCombos?.(c) || [])
        if (!A.gate(next,'skill.'+combo.id).ok) loss.push(combo);
      const action = !gate.ok ? '条件不足' : dirty ? '装配并试招' : '直接试招';
      const status = [c.guided && !gate.ok ? gate.reasons[0] : '创造模式'];
      if (loss.length) status.push(loss.length + ' 个连招暂不可用');
      else if (!dirty) status.push('已装配');
      else if (notes.length) status.push(notes[0]);
      const keyLabel = '选择' + name(focusId) + '键位';
      const edits = [];
      for (const id of Object.keys(changes.weights || {})) {
        if (c.weights[id] !== next.weights[id] && (outcome(id).hit?.tier ?? 0)<=tier)
          edits.push(outcome(id).name + '权重 ' + c.weights[id] + ' → ' + next.weights[id]);
      }
      if (loss.length) notes.push('暂不可用 · ' + loss.map(r => r.name).join('、'));
      const changesBody = [...edits, ...notes, ...gate.reasons];
      if (changesBody.length > 12) longDiff = changesBody;
      return `<section class="tg tg-plan">
        <div class="tg-lead"><b>${esc(item.name)} · ${keys}</b><span>${esc(keyLabel)}</span></div>
        <div class="tg-target" role="group" aria-label="${esc(keyLabel)}">${swap}</div>
        ${changesBody.length ? `<details class="tg-changes" data-fold="changes">
          <summary data-tier-changes data-focus="tier-changes"><span>${esc(status.join(' · '))}</span><b>详情</b></summary>
          <div>${longDiff ? '' : changesBody.map(text => `<p>${esc(text)}</p>`).join('')}</div></details>` :
          `<p class="tg-info">${esc(status.join(' · '))}</p>`}
        <div class="tg-cta">
          <button type="button" class="primary" data-tier-apply data-focus="tier-apply" ${allowed ? '' : 'disabled'}>${action}</button>
        </div>
      </section>`;
    }
    function fold(key,label,body) {
      return `<details data-fold="${key}" ${view.folds.has(key) ? 'open' : ''}>
        <summary data-tier-${key} data-focus="tier-${key}">${label}</summary>${body}</details>`;
    }
    const carry = items.length && items.every(row => row.tier < tier);
    const combined = discipline==='fire' && !trial && !wide && items.length>0 && items.every(fireMove);
    function counts() {
      const active = new Set(A.activeRoutes(c).map(route => route.id));
      for (const combo of A.learnedCombos?.(c) || []) active.add('skill.'+combo.id);
      const n = routes.filter(row => active.has(row.id)).length;
      const m = singles.filter(row => check(c,row).ok).length;
      return `可用单招 ${m}/${singles.length} · 连招 ${n}/${routes.length}`;
    }
    const unavailable = term ? '没有匹配的招式' : tier === 0 ? 'K0 仅有基础体术单招' : discipline === 'space' ? '空间为独立轨道，首部仅有被动'
      : discipline === 'mind' && tier < 3 ? 'K3 起才有主动扫波' : '本阶尚无可装配招式';
    host.innerHTML = `<div class="tg${c.guided ? ' tg-guided' : ''}">
      ${c.guided ? `<div class="tg-live"><b>玩家阶位 K${tier}${ui.tierSlot == null ? '' : ' · 第 '+(ui.tierSlot+1)+' 键'}</b><span role="status">${counts()}</span></div>` : ''}
      <div class="tg-stages" role="group" aria-label="${c.guided ? '更改玩家阶位' : '浏览阶位'}">${nav}</div>
      <div class="tg-groups" role="group" aria-label="选择流派">${groups}</div>
      <div class="tg-sub"><strong>${trial ? '创造专用' : 'K' + tier} · ${wide ? '全部流派' : esc(track.name)}</strong>
        <span>${reference ? '候选样板' : term ? items.length + ' 条匹配' :
          c.guided && !tier ? '仅基础体术单招' : c.guided && all.hasTrials ? '含创造模式专用试招' :
          trial ? '不计阶位' : carry || tier>3 && discipline==='fire' ? '沿用低阶' : items.length ? '试炼招式' : '未实装'}</span>
        ${!c.guided && (creative || trial) && all.hasTrials && (tier > 0 || discipline === 'body') ? `<button type="button" class="minor tg-trials"
          data-tier-trials ${on(trial,'trials')}>${trial ? '按阶查看' : '三键试招'}</button>` : ''}${pager(routes,pageSize,page,'turn','连招')}</div>
      ${reference ? `<div class="tg-draft" data-tier-reference><span>提案 · 仅供查看</span><b>${esc(reference)}</b></div>` : ''}
      ${searchable ? `<input type="search" maxlength="256" data-tier-find data-focus="tier-find" aria-label="搜索本阶招式"
        placeholder="${library ? '搜索本阶全部流派、单招或连招' : '搜索招式、元素、用途、顺序或编号'}" value="${esc(query)}">` : ''}
      ${combined ? `<div class="tg-singles" data-track="${discipline}">${A.fireTrials.flatMap(f=>items.filter(row=>row.id===f.id)).map(option).join('')}</div>` : ''}
      ${!combined && routes.length ? `<div class="tg-routes">${routes.slice(page*pageSize,(page+1)*pageSize).map(option).join('')}</div>` : ''}
      ${!combined && singles.length > singleSize ? `<div class="tg-sub">单招${pager(singles,singleSize,singlePage,'single-turn','单招')}</div>` : ''}
      ${!combined && singles.length ? `<div class="tg-singles" data-track="${wide ? 'all' : discipline}">${singles.slice(singlePage*singleSize,(singlePage+1)*singleSize).map(option).join('')}</div>` : ''}
      ${item?.learned ? `<div class="tg-inputs">${item.path.map(id => `<span><kbd>${c.slots.includes(id) ? c.slots.indexOf(id)+1 : '缺'}</kbd>${esc(name(id))}</span>`).join(' → ')}</div>` : ''}
      ${upcoming ? `<p class="tg-next">K${upcoming.tier} 起 · ${esc(upcoming.name)}${creative ? '' : '（创造模式）'}</p>` : ''}
      ${item ? `<p class="tg-description">${esc(item.description)}${study(item) ? '借用体术键试招，不会解锁或施放元素技能。' : ''}</p>` : reference ? '' : `<div class="tg-empty">${unavailable}</div>`}
      ${artwork.length ? `<div class="tg-studies"><small>特效样板 · 观感约 K${tier} · 借用体术</small>
        ${artwork.map(art=>`<button type="button" class="minor" data-art="${art.id}" data-focus="art-${art.id}">${esc(A.joins.byId(art.id).to)} · ${art.family}　看设计</button>`).join('')}</div>` : ''}
      ${proposed.length ? `<div class="tg-draft"><span>候选 · 未实装</span>${proposed.map(label=>`<b>${esc(label)}</b>`).join('')}</div>` : ''}
      ${wide ? '' : fold('trail',discipline === 'body' ? (c.guided ? 'K0–K5 · 体术与连招' : '进阶路线 · 滑步突刺 → 腾跃震击') : discipline==='fire' ? '进阶路线 · 火系试作' : '进阶路线 · 设计提案',
        `<div class="tg-trail">${trail(track,esc,c,tier)}</div>`)}
      ${trial || wide && !item?.learned ? '' : fold('gaps',item?.learned ? '装配条件' : tier >= 1 && tier <= 3 ? '本阶手感 · 还缺什么' : '本阶还缺什么',hints(track,tier,items,item,c,esc))}
    </div>`;
    const footer = ui.tierFoot;
    footer.innerHTML = preview();
    if (longDiff) window.ArenaPages(footer.querySelector('.tg-changes > div'),{
      label:'调整项',rows:longDiff,describe:text => text,
      render:rows => rows.map(text => `<p>${esc(text)}</p>`).join('')
    });
    footer.hidden = !item;
    const panel = host.firstElementChild;
    panel.oninput = panel.oncompositionend = ({target,isComposing}) => {
      if (isComposing || !('tierFind' in target.dataset)) return;
      const {selectionStart,selectionEnd} = target;
      view.reference = null;
      if (library) view.choices.delete(filter);
      view.searches.set(filter,target.value);
      ui.refresh();
      if (Number.isInteger(selectionStart)) host.querySelector('[data-tier-find]')?.setSelectionRange(selectionStart,selectionEnd);
    };
    for (const details of panel.querySelectorAll('details')) {
      details.ontoggle = () => {
        if (panel.parentNode !== host) return;
        if (details.open) view.folds.add(details.dataset.fold);
        else view.folds.delete(details.dataset.fold);
      };
    }
    panel.onclick = event => {
      const button = event.target.closest('button');
      if (!button || button.disabled || panel.parentNode !== host) return;
      const d = button.dataset;
      if ('art' in d) { ui.openReview(d.art,'design'); return; }
      if ('tierCreative' in d || 'tierRules' in d) {
        if (!creative && c === game.config && !game.state.replaying && !ui.watching) {
          if ('tierCreative' in d) {
            if (c.guided) return;
            const target = viewFor(game,'free');
            Object.assign(target,{tier,discipline,trial,reference:null});
            target.choices.set(filter,item.key);
            target.searches.delete(filter);
            ui.switchMode('free');
          } else ui.openRules();
        }
        return;
      }
      if ('tierApply' in d) {
        if (apply && c === game.config && !game.state.replaying && !ui.watching) {
          // Resolve keys from the final bindings in the shell, after any swap.
          ui.tryKit(apply, item.name, {
            path:item.path.slice(), routeId:item.route ? item.id : null,
            outcomeId:item.learned?.id || (item.route ? item.outcome : item.id)
          });
        }
        return;
      }
      if ('tier' in d && c.guided) {
        if (interactive && !ui.watching && !game.state.replaying && c === game.config && +d.tier !== tier) {
          view.reference = null;
          ui.setPlayerTier(+d.tier);
        }
        return;
      }
      if ('tier' in d) view.tier = +d.tier;
      else if ('discipline' in d) {
        view.discipline = d.discipline;
        if (library) view.searches.delete(filterKey(tier,d.discipline,false));
      }
      else if ('entry' in d) view.choices.set(filter,d.entry);
      else if ('turn' in d) view.choices.set(filter,routes[(page + +d.turn) * pageSize].key);
      else if ('singleTurn' in d) view.choices.set(filter,singles[(singlePage + +d.singleTurn) * singleSize].key);
      else if ('tierSlot' in d) view.slots.set(slotKey,+d.tierSlot);
      else if ('tierTrials' in d && !c.guided && (creative || trial)) view.trial = !trial;
      else return;
      view.reference = null;
      if ('tier' in d || 'discipline' in d) view.trial = false;
      ui.refresh();
    };
    if (item) footer.firstElementChild.onclick = panel.onclick;
  };
})();
