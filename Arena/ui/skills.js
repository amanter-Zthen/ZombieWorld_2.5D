// Equipment, action probabilities and combo gates share the current game config.
(() => {
  'use strict';
  const panels = window.ArenaPanels ||= {};
  const A = window.Arena, kits = A.presets.kits;
  const expanded = new Set();
  const pages = new Map(), searches = new Map();
  let groups;
  let queueOpen=true, relatedCut;
  const focus = key => `data-focus="sk-${key}"`;
  const fits = (route, slots) => route.path.every(id => slots.includes(id));
  const entries = (ids, value) => Object.fromEntries(ids.map(id => [id, value(id)]));
  const active = (ids, weights) => ids.filter(id => weights[id] > 0);

  // Round only the readout. Equal weights stay equal, including three-way splits.
  function share(ids, weights, total = 100) {
    const sum = ids.reduce((n, id) => n + weights[id], 0);
    return entries(ids, id => sum ? total * weights[id] / sum : 0);
  }

  const percent = n => n > 0 && n < 0.1 ? '＜0.1%' : +n.toFixed(1) + '%';

  function adjust(ids, weights, id, value) {
    const rest = ids.filter(key => key !== id);
    return { ...share(rest, weights, 100 - value), [id]: value };
  }

  function elementHint(game, ability) {
    if (ability?.kind !== 'element') return '';
    if (game.config.guided && !game.config.tier && !ability.tier) return 'K1 起可选元素单招';
    const gate = game.gate(ability.id);
    return gate.ok ? '' : game.config.guided ? gate.reasons[0] : gate.reasons.join(' · ');
  }

  // Keep a toggled row on the same page while the player compares alternatives.
  // A new kit or catalog rebuilds these lists. Gates are always read live.
  function skillGroups(book, config, available) {
    const {slots, mode} = config, signature = [mode, ...slots].join('/');
    if (groups?.book === book && groups.signature === signature) {
      if (mode === 'free' || groups.config === config) return groups;
    } else {
      pages.clear();
      searches.clear();
      expanded.clear();
    }
    const compatible = [], other = [], preferred = [];
    for (const row of book.choices) {
      const standard = !row.route.alternative || A.routeEnabled(config,row.id);
      if (!config.guided && mode === 'growth' && (row.trial || !standard)) continue;
      // The three guided examples stay in sight when a key is missing. Their
      // own rows can then say which skill would restore the combination.
      if (!fits(row,slots) && !(config.guided && !row.route.extension && !row.learned)) other.push(row);
      else {
        compatible.push(row);
        if (standard) preferred.push(row);
      }
    }
    const quick = preferred.length <= 5 ? preferred : [];
    if (preferred.length > 5) {
      const pinned = config.guided ? preferred.filter(row => !row.route.extension && !row.learned) : [];
      const winners = available.slice(0,5).map(route => book.learned.byId.get(route.id) || book.byId.get(route.id));
      for (const rows of [pinned,winners,preferred]) for (const row of rows) {
        if (quick.length >= 5) break;
        if (!quick.includes(row)) quick.push(row);
      }
    }
    const more = compatible.filter(row => !quick.includes(row));
    // Offer a small number of missing recipes directly in the existing list.
    // Prefer the selected tier, then the fewest missing keys.
    if (mode==='free' && quick.length<5) {
      const rank = row => (row.tier===config.tier ? 0 : 4) + row.path.filter(k=>!slots.includes(k)).length;
      const picks=other.filter(row=>row.learned).sort((a,b)=>rank(a)-rank(b)).slice(0,5-quick.length);
      quick.push(...picks);
    }
    return groups = {book, signature, config, quick, more, other:other.filter(row=>!quick.includes(row))};
  }

  // The same follow-up can be picked with or without the state active. Use
  // the regular kit preview for admissions and the isolated street for drafts.
  function stateBranches(group,ui,pending=false) {
    const opener=group.branches.find(b=>b.path.length===1 && !b.errors?.length &&
      A.trialDelivery?.stateFor?.(b.id));
    if(!opener)return '';
    const rule=A.trialDelivery.stateFor(opener.id),esc=ui.escape;
    const cuts=group.branches.filter(b=>b.path.length>1 && b.path[0]===opener.id && !b.errors?.length);
    if(!cuts.length)return '';
    const key=(pending?'pending-state-':'state-')+group.id;
    const time=rule.ticks ? '最长 '+(rule.ticks/A.Hz)+' 秒' : '';
    const instruction=opener.id==='metalform' ?
      '凝刃起手结束后，可常速接招。再按凝刃键可碎刃。' :
      '先用「'+esc(opener.title)+'」，等起手结束后再接下列动作，全程常速。';
    const lines=cuts.map(b=>{
      const actions=b.path.slice(1).map(id=>A.catalog.abilities.find(a=>a.id===id)?.name ||
        group.branches.find(a=>a.id===id)?.title || id);
      const binding=pending ? `data-related="${esc(group.id)}" data-branch="${esc(b.id)}"${A.createTrial?'':' disabled'}` :
        `data-equip="skill.${esc(b.id)}"`;
      return `<li><button type="button" ${binding} ${focus(key+'-'+esc(b.id))}
        aria-label="装配${esc(b.title)}，K${b.tier} 起，${esc(rule.label)}时按${esc(actions.join('、'))}">
        <span>${esc(actions.join(' → '))}</span><strong>${esc(b.title)}</strong>
        <small class="${b.id===rule.spend?'sk-spend':''}">${b.id===rule.spend?'消耗':'保留'}</small>
      </button></li>`;
    }).join('');
    return `<details class="sk-state" data-fold="${esc(key)}" ${expanded.has(key)?'open':''}>
      <summary ${focus(esc(key))}>状态派生 · ${esc(rule.label)}<small>${time}</small></summary>
      <p class="hint">点一行装配整招。${instruction}</p>
      <ul>${lines}</ul>
    </details>`;
  }
  function learnedStates(book,ui) {
    return book.learned.singles.map(({learned:single})=>{
      if(!single.state)return '';
      const cuts=book.learned.combos.filter(row=>row.learned.setupId===single.id);
      if(!cuts.length)return '';
      const branches=[{...single,path:[single.id]},...cuts.map(row=>row.learned)];
      return stateBranches({id:single.ownerId,branches},ui);
    }).join('');
  }
  // Only expand family context on request. Its singles and held paths do
  // not add decisions or change the order of the street's next/prev buttons.
  function related(row,ui) {
    const esc=ui.escape;
    const reference=window.ArenaReferences?
      `<button type="button" class="minor" data-references="${esc(row.targetId||row.branchId)}">入库对照</button>`:'';
    // Scoped revisions can share a title. Identify the actual submission
    // without offering an approved sibling as another review decision.
    if(row.targetId) {
      const path=row.path.map(id=>window.ArenaRecipes.label(id,ui.game.config));
      return `<div class="sk-family"><p class="hint">修订 ${esc(row.branchId)} · ${esc(path.join(' → '))}</p>${reference}</div>`;
    }
    const group=A.trials.list().find(g=>g.id===row.familyId);
    if(!group) return '';
    const label=id=>group.branches.find(b=>b.id===id)?.title || window.ArenaRecipes.label(id,ui.game.config);
    const parts=group.branches.filter(b=>b.id!==row.branchId).map(b=>{
      const reason=b.errors[0] || (!A.createTrial ? '缺少街区试招模块' : '');
      return `<button type="button" class="minor" data-related="${esc(group.id)}" data-branch="${esc(b.id)}"
        ${reason?'disabled':''}>${esc(b.title)} · K${esc(b.tier)}</button>${reason?`<small class="sk-warn">${esc(reason)}</small>`:''}`;
    });
    return `<div class="sk-family" role="group" aria-label="${esc(group.title)}">
      <p class="hint">${esc([group.title,row.path.map(label).join(' → ')].filter(Boolean).join(' · '))}</p>
      ${reference}${parts.join('')}${stateBranches(group,ui,true)}
    </div>`;
  }
  // Category notes are independent of the equipped kit and the trial queue.
  function intentBoard(host, ui) {
    const esc=ui.escape;
    const card=wish=>{
      const label=wish.state==='reserved'?'主创预留':wish.owner?'已认领 · '+wish.owner:'待认领';
      return `<article><b>${esc(wish.title)}</b><small>${esc(label)}</small><p>${esc(wish.text)}</p></article>`;
    };
    host.innerHTML=`<section class="sk-intent">
      <p class="hint">选一类，看想要的手感和画面。悬赏是创作方向，阶位与按键留给提案。</p>
      ${A.intent.map(row=>`<details name="skill-intent" data-intent-id="${esc(row.id)}">
        <summary data-focus="intent-${esc(row.id)}"><b>${esc(row.title)}</b>
          <span>${esc(row.lead)}</span></summary>
        ${row.quote?`<blockquote>「${esc(row.quote)}」</blockquote>`:''}
        ${row.feel.map(text=>`<p>${esc(text)}</p>`).join('')}
        ${row.compare?`<p class="hint">${esc(row.compare)}</p>`:''}
        ${window.ArenaReferences&&row.picks?.length&&!row.paused?`<button type="button" class="minor" data-sources="${esc(row.id)}">查看优先参考与出处</button>`:''}
        ${row.wishes?.length && !row.paused?`<h3>悬赏 · 往后想试</h3>${row.wishes.map(card).join('')}`:''}
      </details>`).join('')}
    </section>`;
    if(window.ArenaReferences)for(const button of host.querySelectorAll('button[data-sources]'))
      button.onclick=()=>window.ArenaReferences.open(ui,button.dataset.sources);
  }

  function pending(ui,batch) {
    if(!batch) return '';
    const {items,total,page,pages,offset}=batch, esc=ui.escape;
    if(!total) return '<p class="hint sk-empty" data-trial-empty>待审核 · 暂无新招</p>';
    function entry(row,index) {
      const chosen=ui.trial?.branchId===row.branchId;
      const reason=row.errors[0] || (!A.createTrial ? '缺少街区试招模块' : '');
      const keys=esc(ui.trialKeys(row)), number=offset+index+1;
      const title=esc(row.title || row.branchId), id=esc(row.familyId), cut=esc(row.branchId);
      const idea=A.arts?.[row.targetId || row.branchId]?.idea;
      const meta=(row.revision?'修订 · ':'')+(row.tier?'K'+esc(row.tier):'');
      const show=relatedCut===row.branchId;
      const more=id && row.tier && (window.ArenaReferences || row.targetId || row.path.length!==1 || row.branchId!==row.familyId);
      return `<div class="sk-cut">
        <button type="button" class="choice" data-trial="${id}" data-branch="${cut}" ${focus('trial-'+cut)}
          aria-pressed="${chosen}" aria-label="第 ${number} 项 · 试招 ${title} · ${meta} · ${keys}"
          ${idea?'title="'+esc(idea)+'"':''}
          ${reason ? `disabled aria-describedby="trial-error-${number}"` : ''}>
          <small>${number}</small><span>${title}</span><small>${meta}</small><em>${keys}</em>
        </button>
        ${more ? `<button type="button" class="minor" data-review-more="${cut}" ${focus('more-'+cut)}
          aria-label="${title} · 关联招式" aria-expanded="${show}">${show?'收起':'关联'}</button>`:''}
        ${reason ? `<div class="sk-warn" id="trial-error-${number}">${esc(reason)}</div>` : ''}
        ${show?related(row,ui):''}
      </div>`;
    }
    const turn=(step,label)=>`<button type="button" class="minor" data-review-page="${page+step}" ${focus('review-'+step)}
      ${page+step<0 || page+step>=pages?'disabled':''}>${label}</button>`;
    const selector=batch.groups?.length ? `<div class="sk-family" role="group" aria-label="待审核分组">
      ${[{id:'all',label:'全部'},...batch.groups].map(({id,label})=>
        `<button type="button" class="choice" data-review-group="${id}" ${focus('review-group-'+id)}
          aria-pressed="${batch.group===id}">${esc(label)}</button>`).join('')}
    </div>` : '';
    return `<details class="sk-pending" data-fold="pending" ${queueOpen?'open':''}>
      <summary ${focus('pending')}>待审核 · ${total} 项 <small>点选后手动试招${total>1?' · [ ] 切招':''}</small></summary>
      ${selector}
      ${pages>1?`<div class="row spread sk-pager">${turn(-1,'上一页')}<span class="hint" role="status">${page+1} / ${pages}</span>${turn(1,'下一页')}</div>`:''}
      ${items.map(entry).join('')}
    </details>`;
  }

  panels.skills = function skills(host, ui) {
    const game = ui.game, config = game.config;
    const { slots, weights, guided, tier } = config;
    const catalog = A.catalog, esc = ui.escape;
    const trial = ui.trial;
    const batch = guided && !ui.watching && ui.trialBatch?.();
    const library = guided && (game.library || A.skillLibrary);
    const abilities = new Map(catalog.abilities.concat(library?.abilities || []).map(a => [a.id,a]));
    const creative = config.mode === 'free';
    const modeName = creative ? '创造模式' : '规则模式';
    const defaults = catalog.policy;
    const book = window.ArenaRecipes(config);
    const available = (A.learnedCombos?.(config) || []).map(r => book.learned.byId.get('skill.'+r.id))
      .concat(window.ArenaRecipes.nativeRoutes(config));
    const {quick,more,other} = trial ? {quick:[],more:[],other:[]} : skillGroups(book,config,available);
    const baseline = guided && creative ? A.settings(null,{guided:true,mode:config.mode,tier}) : null;
    const changed = creative ? Object.keys(A.routeChanges(baseline,config)) : [];
    const changedFor = keys => changed.filter(id => book.byId.has(id) && fits(book.byId.get(id),keys));
    const blocked = slots.map(id => elementHint(game, abilities.get(id)));
    const icon = id => `<span class="icon">${ui.icon(id)}</span>`;
    const name = id => esc(abilities.get(id)?.name || '空');
    const isOpen = key => `data-fold="${key}" ${expanded.has(key) ? 'open' : ''}`;

    function preset(kit, index) {
      if (guided && kit.id !== 'body') return '';
      const matches = kit.slots.every((id, i) => slots[i] === id && (!creative ||
        abilities.get(id).outcomes.every(key => weights[key] === defaults.weights[key]))) &&
        (!creative || !changedFor(slots).length);
      const hint = creative ? '恢复默认概率与连招' : '按当前数值匹配可用招式';
      return `<button type="button" class="choice" data-kit="${index}" ${focus('kit-' + index)}
        aria-pressed="${matches}" title="装配${kit.name}，${hint}">${kit.name}</button>`;
    }

    // Keep native menus small. The overflow opens the same paged tier drawer
    // with the requested destination key. Always retain equipped swap targets.
    const menuLimit = 18;
    const menu = creative ? book.learned.singles.slice(0,menuLimit).map(row=>row.learned) : [];
    const overflow = creative && book.learned.singles.length>menuLimit;
    for (const id of slots) {
      const a=library?.ability?.(id);
      if (a && a.tier<=tier && !menu.includes(a)) menu.push(a);
    }
    function slot(id, i) {
      const n = i + 1;
      function option(a) {
        const pos = slots.indexOf(a.id);
        const swap = pos !== -1 && pos !== i ? ' · 与 ' + (pos + 1) + ' 换位' : '';
        const track = a.tier && window.ArenaRecipes.discipline(a);
        const header = track ? 'K'+a.tier+' '+esc(track.name)+' · ' : '';
        return `<option value="${esc(a.id)}" ${a.id === id ? 'selected' : ''} ${a.tier>tier ? 'disabled' : ''}>${header}${name(a.id)}${swap}</option>`;
      }
      const choices = guided && !creative ? catalog.abilities.filter(a => slots.includes(a.id)) : catalog.abilities;
      const elements = choices.filter(a => a.kind === 'element' && (tier || a.id === id));
      const current = library?.ability?.(id);
      const learned = menu.slice();
      if (current && !learned.includes(current)) learned.unshift(current);
      const options = trial ? slots.map(key=>key ? option(abilities.get(key)) :
        `<option value="" ${id ? '' : 'selected'}>空位</option>`).join('') :
        !guided ? choices.map(option).join('') :
        choices.filter(a => a.kind === 'body').map(option).join('') +
        (learned.length ? `<optgroup label="已入库单招">${learned.map(option).join('')}</optgroup>` : '') +
        (overflow ? '<option value=":browse">按阶搜索全部单招…</option>' : '') +
        (elements.length ? `<optgroup label="元素单招样板" ${tier ? '' : 'disabled'}>${elements.map(option).join('')}</optgroup>` : '');
      const count = id ? A.weightTotal(config,id) : 0;
      const locked = !id || (guided && !tier && abilities.get(id).kind === 'element');
      const action = current ? '详情' : creative ? '调配' : '查看';
      const glyph = window.ArenaRecipes.symbol(id,config);
      return `<div class="sk-slot">
        <label class="sk-pick">
          <span class="sk-glyph" data-ability="${esc(glyph)}">${icon(glyph)}</span>
          <span class="sk-key"><kbd>${n}</kbd><span><b>${name(id)}</b>${icon('down')}</span></span>
          <select data-slot="${i}" ${focus('slot-' + i)} aria-label="第 ${n} 键技能"
            ${blocked[i] ? `aria-describedby="sk-gate-${i}"` : ''}>
            ${trial || (guided && !creative && id) ? '' : `<option value="" ${id ? '' : 'selected'}>空</option>`}${options}
          </select>
        </label>
        ${trial ? '' : `<button type="button" class="sk-tune" data-tune="${i}" ${focus('tune-' + i)} aria-haspopup="dialog"
          aria-label="第 ${n} 键${name(id)}${current ? '详情' : action+'出招概率'}" ${locked && !current ? 'disabled' : ''}>
          ${current ? 'K'+current.tier+' · ' : ''}
          ${id && !count ? '<span class="sk-warn">停用</span>' : ''}${action}${icon('right')}
        </button>`}
      </div>`;
    }

    function routeRow(row) {
      const {route,tier:minimum,learned}=row;
      if (learned) {
        const {id,path}=row, bound=fits(row,slots), gate=game.gate(id);
        const on=config.learnedRoutes?.[learned.id] !== false;
        const keys=path.map(key=>slots.indexOf(key)+1);
        const order=keys.map((n,j)=>n || name(path[j])).join(' → ');
        const gap=path.filter(key=>!slots.includes(key)).map(name).join('、');
        const detail=!creative ? '战役获取待定 · 仅供创造模式练习' :
          gap ? '缺少'+gap : !gate.ok ? gate.reasons.join(' · ') : '可触发';
        const badge='K'+minimum+' '+esc(window.ArenaRecipes.discipline(learned)?.name)+' · '+esc(row.keys);
        const info=`${bound ? `<span class="sk-path">${keys.map(k=>'<kbd>'+k+'</kbd>').join('<i></i>')}</span>` : ''}
          <span class="sk-description"><b>${esc(row.name)}</b><small>${badge}</small>
            <span class="hint ${gate.ok ? 'sk-ready' : ''}">${esc(detail)}</span></span>`;
        if (!creative) return `<div class="sk-route" data-route="${esc(id)}">${info}</div>`;
        if (!bound) return `<button type="button" class="sk-route" data-equip="${esc(id)}" ${focus('equip-'+esc(id))}
          aria-label="装配${esc(row.name)}，${esc(row.keys)}，${esc(detail)}">${info}<span class="sk-ready">装配</span></button>`;
        return `<button type="button" class="sk-route" role="switch" aria-checked="${on}"
          data-route="${esc(id)}" ${focus('route-'+esc(id))} aria-label="${esc(row.name)}，${order}，${esc(detail)}">
          ${info}<span class="sk-toggle" aria-hidden="true"></span></button>`;
      }
      const { id, path, trial, requirements } = route, gate = game.gate(id);
      const [first] = window.ArenaRecipes.learnedOpeners(config,route);
      const bound = fits(route, slots), on = !first && A.routeEnabled(config,id);
      const keys = path.map(key => slots.indexOf(key) + 1);
      const pathText = bound ? keys.join(' → ') : path.map(name).join(' → ');
      const keycaps = keys.map(key => `<kbd>${key}</kbd>`).join('<i></i>');
      const composition = guided && A.designs?.describe(route);
      const badge = row.bodyLabel ? '体术 · '+row.bodyLabel+(guided?' · K'+minimum+' 起可试':'') :
        guided ? (path.length === 2 ? '两键' : '三键') + ' · 试炼 K' + minimum +
        (composition?.brief?' · 体术试招':'') :
        trial ? '三键' : 'K' + requirements.tier;
      const reasons = esc(first ? first.name+'优先，开启后切换' : gate.reasons.join(' · '));
      const detail = first ? reasons : guided && !gate.ok ? esc(gate.reasons.find(r => r.startsWith('未装备')) || gate.reasons[0]) :
        !bound ? pathText : (!creative || on) && !gate.ok ? reasons : '';
      const title = esc(route.description) + (composition?.brief ? ' · 旧版体术，使用体术键' :
        composition ? ' · ' + esc(composition.names.join('＋')) : '') + (reasons ? ' · ' + reasons : '') +
        (route.extension ? ' · ' + esc(id) + ' · ' + esc(route.sourcePath || '临时载入') : '');
      const body = `${bound ? `<span class="sk-path" aria-label="${pathText}">${keycaps}</span>` : ''}
        <span class="sk-description"><b>${esc(route.name)}</b> <small>${badge}</small>
          ${route.extension ? `<small class="sk-id">${esc(id)}</small>` : ''}
          ${detail ? `<span class="hint ${bound ? 'sk-warn' : ''}">${detail}</span>` : ''}
        </span>`;
      if (!creative) {
        return `<div class="sk-route" data-route="${esc(id)}" title="${title}">${body}
          <span class="sk-state" data-ready="${gate.ok}">${gate.ok ? '可用' : '未满足'}</span>
        </div>`;
      }
      return `<button type="button" class="sk-route" role="switch" aria-checked="${on}" data-route="${esc(id)}"
        ${focus('route-' + id)} aria-label="${esc(route.name)}${route.extension ? ' · ' + esc(id) : ''}，${pathText}，${badge}${reasons ? '，' + reasons : ''}"
        title="${title}">${body}
        <span class="sk-toggle" aria-hidden="true"></span>
      </button>`;
    }

    const renderPages = new Map();
    function routeGroup(key, title, recipes) {
      if (!recipes.length) return '';
      const size = 6;
      function results() {
        const rows = book.search(recipes,searches.get(key) || '');
        if (!rows.length) return '<p class="hint" role="status">本组没有匹配的连招</p>';
        const count = Math.ceil(rows.length / size);
        const page = Math.min(pages.get(key) || 0, count - 1);
        const flip = (step, text) => `<button type="button" class="minor" data-group="${key}"
          data-page="${page + step}" ${focus(key + '-' + step)}
          aria-label="${title}${text}" ${page + step < 0 || page + step >= count ? 'disabled' : ''}>${text}</button>`;
        const pager = count > 1 ? `<div class="row spread sk-pager">${flip(-1, '上一页')}
          <span class="hint" role="status">${page + 1} / ${count}</span>${flip(1, '下一页')}</div>` : '';
        return pager + rows.slice(page * size, (page + 1) * size).map(routeRow).join('');
      }
      renderPages.set(key,results);
      return `<details ${isOpen(key)}>
        <summary ${focus(key)}>${title} · ${recipes.length}</summary>
        ${recipes.length > size ? `<input type="search" data-route-find="${key}" ${focus(key + '-find')}
          aria-label="搜索${title}" placeholder="搜索名称、元素、用途、顺序或编号"
          maxlength="256" autocomplete="off" value="${esc(searches.get(key) || '')}">` : ''}
        <div class="sk-results">${results()}</div>
      </details>`;
    }

    const warnings = blocked.map((reason, i) => reason ?
      `<div id="sk-gate-${i}" class="hint sk-warn">${name(slots[i])} · ${esc(reason)}</div>` : '').join('');
    const singles = slots.flatMap((id,i) => library?.ability?.(id) ? [!blocked[i]] :
      (abilities.get(id)?.outcomes || []).map(key => !blocked[i] && weights[key] > 0));
    const total = quick.length + more.length + other.length;
    const tierHint = !tier ? 'K0 仅限基础体术单招，K1 起可连招。' :
      creative && library ? (book.learned.singles.length ?
        '点下方键位换单招。凑齐后自动识别连招，按提示顺序出招。' :
        (book.learned.future.length ? '点键位换招。入库单招从 K'+book.learned.future[0].tier+' 起可选，可在左侧更改阶位。' :
          '点下方键位换单招，按顺序输入连招。')) :
      '内置三键仅供创造模式试招。K3 起，规则模式可用达标的三键扩展。';
    const references=window.ArenaReferences?`<button type="button" class="minor sk-intent-open" data-references ${focus('refs')} aria-haspopup="dialog">制作资料</button>`:'';
    const board=(A.intent?.length?`<button type="button" class="minor sk-intent-open" data-intent="board" ${focus('intent')} aria-haspopup="dialog">元素印象</button>`:'')+references;
    host.innerHTML = trial ? `<div class="sk-panel sk-guided">
      <div class="sk-summary" role="status">
        <strong>试招 · ${esc(trial.title)}</strong>
        ${board}
        <button class="minor" type="button" data-end-trial>退出并恢复</button>
      </div>
      <div class="hint">点击下方键位换位。当前顺序 <b class="sk-ready">${trial.path.map(key=>slots.indexOf(key)+1).join(' → ')}</b></div>
      <div class="sk-slots">${slots.map(slot).join('')}</div>
      ${warnings}
      ${pending(ui,batch)}
    </div>` : `<div class="sk-panel${guided ? ' sk-guided' : ''}">
      ${guided ? `<div class="sk-summary" role="status">
        <strong>K${tier} · ${modeName}</strong><span title="可用单招 / 已装备单招">可用单招 ${singles.filter(Boolean).length}/${singles.length}</span>
        <span title="可用连招 / 本阶候选连招">连招 ${available.length}/${total}</span>
        ${board}
      </div>` : ''}
      <div class="sk-kits" role="group" aria-label="整套预设与选招">
        ${guided?'':references}
        ${kits.map(preset).join('')}
        ${guided ? `<button type="button" class="minor sk-review" data-review ${focus('review')} aria-haspopup="dialog"
          title="查看排练与特效分层。街区试招请用「按阶选招」。">招式监制</button>` : ''}
        <button type="button" class="primary sk-tiers" data-tiers ${focus('tiers')}
          aria-controls="tierView">按阶选招${icon('right')}</button>
      </div>
      ${guided ? `<div class="hint sk-mode-note">${tierHint}</div>` :
        creative ? '' : '<div class="hint sk-mode-note">按当前数值自动配招，已装备的技能可换位。</div>'}
      <div class="sk-slots">${slots.map(slot).join('')}</div>
      ${warnings}
      ${A.libraryError ? `<div role="alert" class="hint sk-warn">${esc(A.libraryError)}</div>` : ''}
      ${guided && creative ? learnedStates(book,ui) : ''}
      ${pending(ui,batch)}
      <section class="section">
        <div class="row spread">
          <span class="row"><span class="label">连招</span>
            <span class="hint">${guided ? (tier ? (creative ? '按键顺序 · 开关' : '按当前条件自动配招') : 'K1 起开放') :
              modeName + ' · ' + available.length + ' 招可用'}</span>
          </span>
          <button type="button" class="minor" data-timing ${focus('timing')} aria-haspopup="dialog">调配时机</button>
        </div>
        ${quick.map(routeRow).join('')}
        ${quick.length || more.length || guided && !tier ? '' : '<div class="hint">当前模式和按键没有匹配的连招</div>'}
        ${routeGroup('more', '更多连招', more)}
        ${routeGroup('other', '缺少技能', other)}
      </section>
    </div>`;

    const panel = host.firstElementChild;
    panel.oninput = panel.oncompositionend = ({target,isComposing}) => {
      const key = target.dataset.routeFind;
      if (isComposing || !renderPages.has(key) || searches.get(key) === target.value) return;
      searches.set(key,target.value);
      pages.delete(key);
      expanded.add(key);
      // Retain the actual input, including a Chinese IME and a mid-string caret.
      target.nextElementSibling.innerHTML = renderPages.get(key)();
    };
    for (const details of panel.querySelectorAll('details')) {
      details.ontoggle = () => {
        if (panel.parentNode === host) {
          if (details.dataset.fold==='pending') queueOpen=details.open;
          else if (details.open) expanded.add(details.dataset.fold);
          else expanded.delete(details.dataset.fold);
        }
      };
    }
    panel.onclick = event => {
      const button = event.target.closest('button');
      if (!button || button.disabled || panel.parentNode !== host || game!==ui.game || game.config !== config || ui.watching) return;
      const d = button.dataset;
      if ('references' in d) return window.ArenaReferences.open(ui,d.references||trial?.branchId);
      if ('intent' in d) return ui.tune('元素印象', intentBoard);
      if ('reviewGroup' in d || 'reviewPage' in d || 'reviewMore' in d) {
        queueOpen=true;
        if ('reviewGroup' in d) {
          ui.trialGroup=d.reviewGroup;
          ui.trialPage=0;
        } else if ('reviewPage' in d) ui.trialPage=Number(d.reviewPage);
        relatedCut=relatedCut===d.reviewMore ? undefined : d.reviewMore;
        return ui.refresh();
      }
      if (d.trial || d.related) return ui.beginTrial(d.trial || d.related,d.branch,undefined,batch,relatedCut);
      if ('endTrial' in d) return ui.endTrial();
      if (trial) return;
      if ('kit' in d) {
        const kit = kits[d.kit];
        if (guided && kit.id !== 'body') return;
        if (!creative) {
          ui.configure({ slots: [...kit.slots] });
          return;
        }
        const members = kit.slots.flatMap(id => abilities.get(id).outcomes);
        const matching = changedFor(kit.slots);
        ui.configure({
          slots: [...kit.slots],
          weights: entries(members, id => defaults.weights[id]),
          routes: entries(matching, id => baseline ? baseline.routes[id] : A.routeDefaults(config.mode)[id])
        }, '已装配' + kit.name);
      } else if (creative && d.equip) {
        const row=book.learned.byId.get(d.equip);
        if (!row?.route) return;
        const {patch,gate}=window.ArenaRecipes.equip(config,row);
        if (gate.ok) ui.tryKit(patch,row.name,{path:row.path,routeId:row.id,outcomeId:row.learned.id});
        else ui.notify(gate.reasons.join(' · '));
      } else if ('review' in d) {
        window.ArenaReview(ui);
      } else if ('tiers' in d) {
        ui.openTiers();
      } else if ('tune' in d) {
        const family = abilities.get(slots[d.tune]);
        if (library?.ability?.(family?.id)) {
          ui.tune(family.name,body => {
            const related=book.learned.combos.filter(r=>r.path.includes(family.id));
            const reason=blocked[d.tune] || '第 '+(+d.tune+1)+' 键可用';
            body.innerHTML=`<section class="section"><b>K${family.tier} · ${esc(window.ArenaRecipes.discipline(family)?.name)} · ${esc(reason)}</b>
              <p>${esc(family.description)}</p><p class="hint">${related.length ?
                related.slice(0,4).map(r=>esc(r.name+' · '+r.keys)).join('<br>') : '本阶可单独出招。'}</p></section>`;
          });
          return;
        }
        const state = {};
        ui.tune(family.name + (creative ? ' · 调配' : ' · 出招概率'), (body, live) => tuneFamily(body, live, family, state));
      } else if ('timing' in d) {
        ui.tune('连招 · 调配时机', tuneTiming);
      } else if ('page' in d) {
        expanded.add(d.group);
        pages.set(d.group, Number(d.page));
        const results = button.closest('.sk-results');
        results.innerHTML = renderPages.get(d.group)();
        const buttons = [...results.querySelectorAll('[data-page]:enabled')];
        const target = buttons.find(el => el.dataset.focus === d.focus) || buttons[0];
        target?.focus({preventScroll:true});
      } else if (creative && book.learned.byId.get(d.route)?.route) {
        const id=book.learned.byId.get(d.route).learned.id;
        ui.configure({learnedRoutes:{[id]:config.learnedRoutes?.[id]===false}});
      } else if (creative && book.byId.has(d.route)) {
        const fold = button.closest('details');
        if (fold?.open) expanded.add(fold.dataset.fold);
        const row = book.byId.get(d.route);
        if (window.ArenaRecipes.learnedOpeners(config,row).length) {
          const {patch,gate} = window.ArenaRecipes.equip(config,row);
          if (gate.ok) ui.configure(patch);
          else ui.notify(gate.reasons.join(' · '));
        } else ui.configure({ routes: { [d.route]: !A.routeEnabled(config,d.route) } });
      }
    };
    panel.onchange = ({ target }) => {
      const { slot } = target.dataset;
      if (slot === undefined || game!==ui.game || game.config !== config || ui.watching) return;
      const next = [...slots], chosen = target.value || null;
      if (chosen === ':browse' && overflow) {
        target.value=slots[slot] || '';
        ui.openTiers(Number(slot));
        return;
      }
      if (chosen && (!abilities.has(chosen) || abilities.get(chosen).tier > tier)) return;
      if (guided && ((!tier && abilities.get(chosen)?.kind === 'element') ||
        (!creative && !slots.includes(chosen)))) return;
      const pos = chosen || trial ? slots.indexOf(chosen) : -1;
      if (pos !== -1) next[pos] = next[slot];
      next[slot] = chosen;
      ui.configure({ slots: next });
    };
  };

  function tuneFamily(host, ui, family, state) {
    const { weights } = ui.game.config;
    const blocked = elementHint(ui.game, family);
    const esc = ui.escape, ids = family.outcomes, multi = ids.length > 1;
    const odds = share(ids, weights);
    const large = ids.length > 10;
    const variants = render => large ? '<div class="sk-variants"></div>' : ids.map(render).join('');
    function mount(render) {
      if (large) window.ArenaPages(host.querySelector('.sk-variants'),{
        label:'招式', rows:ids, state, size:6,
        describe:id => id + ' ' + A.outcomeById(id).name,
        render:rows => rows.map(render).join('')
      });
    }
    if (ui.game.config.mode === 'growth') {
      const detail = id => {
        const outcome = A.outcomeById(id);
        return `<div class="sk-variant">
          <div class="row spread"><b>${esc(outcome.name)}</b><output>${percent(odds[id])}</output></div>
          <div class="hint">${esc(outcome.description)}</div>
        </div>`;
      };
      host.innerHTML = `<div class="sk-panel">${variants(detail)}
        ${blocked ? `<div class="hint sk-warn">${esc(blocked)}</div>` : ''}
        <div class="hint sk-advice">规则模式根据当前数值分配招式和概率。</div>
      </div>`;
      mount(detail);
      return;
    }
    const defaults = A.catalog.policy.weights;
    const count = active(ids, weights).length;
    const control = id => {
      const outcome = A.outcomeById(id);
      const text = esc(outcome.name);
      const on = weights[id] > 0, solo = on && count === 1;
      return `<div class="sk-variant">
        <div class="sk-chance" data-chance="${esc(id)}">
          <label><input type="checkbox" data-enable="${esc(id)}" ${focus('enable-' + id)}
            aria-label="启用${text}" ${on ? 'checked' : ''}>${text}</label>
          ${multi ? `<input type="range" min="0" max="100" step="0.1" value="${odds[id]}" ${focus('weight-' + id)}
            data-weight="${esc(id)}" aria-label="${text}出招概率" aria-valuetext="${percent(odds[id])}" ${solo || !count ? 'disabled' : ''}>` : ''}
          <output>${percent(odds[id])}</output>
          ${multi ? `<button type="button" class="minor" data-solo="${esc(id)}" ${focus('solo-' + id)}
            aria-label="只使用${text}" ${solo ? 'disabled' : ''}>${solo ? '固定' : '独用'}</button>` : ''}
        </div>
        <div class="hint">${esc(outcome.description)}</div>
      </div>`;
    };
    host.innerHTML = `<div class="sk-panel sk-prob">
      <div class="row spread">
        <span class="label">出招概率</span>
        ${multi ? `<div class="row">
          <button type="button" class="minor" data-equal ${focus('equal')}>全部均分</button>
          <button type="button" class="minor" data-default ${focus('default')}>还原</button>
        </div>` : ''}
      </div>
      ${variants(control)}
      ${blocked ? `<div class="hint sk-warn">${esc(blocked)}</div>` : ''}
      <div class="hint sk-advice">${multi ? '勾选参与随机的招式，拖动滑杆分配概率。点「独用」固定一招。' : '此键只有一招。取消勾选会停用该键及相关连招。'}</div>
      ${count ? '' : '<div class="hint sk-warn">此键已停用，勾选招式即可恢复</div>'}
    </div>`;
    mount(control);
    const panel = host.firstElementChild;
    panel.onclick = event => {
      const button = event.target.closest('button');
      if (!button) return;
      const d = button.dataset;
      if ('solo' in d) {
        ui.configure({ weights: entries(ids, id => id === d.solo ? 100 : 0) });
      } else if ('equal' in d) {
        ui.configure({ weights: share(ids, entries(ids, () => 1)) });
      } else if ('default' in d) {
        ui.configure({ weights: entries(ids, id => defaults[id]) });
      }
    };
    // Preview locally while dragging. Replacing a live range loses pointer capture.
    panel.oninput = ({ target }) => {
      const { weight } = target.dataset;
      if (weight) {
        const next = adjust(ids, weights, weight, target.valueAsNumber);
        for (const row of panel.querySelectorAll('[data-chance]')) {
          const value = next[row.dataset.chance];
          const range = row.querySelector('input[type="range"]');
          range.value = value;
          range.setAttribute('aria-valuetext', percent(value));
          row.querySelector('output').textContent = percent(value);
          row.querySelector('input[type="checkbox"]').checked = value > 0;
        }
      }
    };
    panel.onchange = ({ target }) => {
      const { enable, weight } = target.dataset;
      if (enable) {
        const value = target.checked ? (active(ids, weights).length ? defaults[enable] : 100) : 0;
        ui.configure({ weights: adjust(ids, weights, enable, value) });
      } else if (weight) {
        ui.configure({ weights: adjust(ids, weights, weight, target.valueAsNumber) });
      }
    };
  }

  function tuneTiming(host, ui) {
    const config = ui.game.config;
    const time = ticks => ticks ? (ticks / 120).toFixed(3) + ' 秒' : '无';
    function timing(key, title, min, max, hint) {
      return `<div class="sk-variant">
        <label class="sk-time">${title}
          <input type="range" min="${min}" max="${max}" step="1" value="${config[key]}" data-time="${key}" ${focus(key)}
            aria-label="${title}" aria-valuetext="${time(config[key])}"><output>${time(config[key])}</output>
        </label>
        <div class="hint">${hint}</div>
      </div>`;
    }
    host.innerHTML = `<div class="sk-panel">
      ${timing('window', config.guided ? '衔接时长上限' : '按键间隔上限', 1, 240, config.guided ?
        '单招和两键连招保持常速。三键连招接上前两招后，只有等待第三次按键时才会放慢。关闭子弹时间或即将落地时，可用时间可能更短。' :
        '相邻两键最多能隔多久。调大后，慢一点按也能连招。')}
      ${timing('cooldown', '连招冷却', 0, 1200, '同一连招再次触发前的等待时间。其他连招不受影响。')}
      <button type="button" class="minor" ${focus('reset-time')}>还原时机</button>
    </div>`;
    const panel = host.firstElementChild;
    panel.oninput = ({target}) => {
      const value = time(target.valueAsNumber);
      target.setAttribute('aria-valuetext', value);
      target.nextElementSibling.textContent = value;
    };
    panel.onchange = ({target}) => ui.configure({ [target.dataset.time]: target.valueAsNumber });
    panel.querySelector('button').onclick = () => {
      const {window: gap, cooldown} = A.catalog.policy;
      ui.configure({window: gap, cooldown});
    };
  }
})();
