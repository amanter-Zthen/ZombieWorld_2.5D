// Read-only browser. Browsing or following a reference never changes a kit.
(() => {
  'use strict';
  const panels = window.ArenaPanels ||= {};
  const groups = [
    ['招式与连招', ['ability', 'outcome', 'route', 'preset']],
    ['动作与表现', ['motion', 'visual', 'bridge', 'effect']],
    ['成长与规则', ['profile', 'policy', 'passive']],
    ['流派与候选', ['discipline', 'proposal', 'pair']],
    ['场景', ['field']]
  ];
  const pageSize = 8;
  let kind = '', search = '', page = 1, capacityOpen = false, inventory, guidedShelf;

  // An inventory spans every guided tier and mode. Inspecting it never writes
  // this catalog query to the player. Historical samples have no equip links.
  function shelfFor(config) {
    const source = window.Arena.shelf;
    if (!config.guided) return source;
    if (guidedShelf?.source === source.items) return guidedShelf;
    const book = window.ArenaRecipes({guided:true,mode:'free',tier:5});
    const outcomes = new Set(book.outcomes.map(o => o.id));
    const motions = new Set(book.motions.map(m => m.id));
    const visuals = new Set(book.motions.map(m => m.visualId));
    const items = [], archive = [], byId = new Map(), groups = new Map();
    function historical({kind,key}) {
      if (kind === 'route') return !book.byId.has(key);
      if (kind === 'preset') return key !== 'kits.body';
      if (kind === 'outcome' || kind === 'effect') return !outcomes.has(key);
      if (kind === 'motion') return !motions.has(key);
      if (kind === 'visual') return !visuals.has(key);
      return false;
    }
    for (let item of source.items) {
      if (historical(item)) {
        item = {...item,archived:true};
        archive.push(item);
      } else {
        if (item.kind === 'route' && !item.extension) {
          const row = book.byId.get(item.key);
          const mode = row.trial ? '创造模式试招' : '两键衔接';
          item = {...item,name:row.name,tier:row.tier,
            description:`${row.keys} · K${row.tier} 起 · ${mode} · ${row.description}`,
            dependencies:item.dependencies.map(id => id.startsWith('outcome:') ? 'outcome:' + row.outcome : id)};
        }
        items.push(item);
        if (!groups.has(item.kind)) groups.set(item.kind,[]);
        groups.get(item.kind).push(item);
      }
      byId.set(item.id,item);
    }
    groups.set('archive',archive);
    return guidedShelf = {source:source.items, items, archive, categories:source.categories,
      get:id => byId.get(id), list:kind => groups.get(kind) || []};
  }

  // Passive names recur at different tiers. The tier is part of the binding.
  function caption(item) {
    return item.kind === 'passive' ? 'K' + item.tier + ' · ' + item.name : item.name;
  }

  const nameKey = item => item.kind + ':' + caption(item);
  function inventoryFor(shelf) {
    if (inventory?.items === shelf.items) return inventory;
    const categories = new Map(shelf.categories.map(c => [c.id, c.name]));
    const names = new Map(), terms = new Map();
    for (const item of shelf.archive ? [...shelf.items,...shelf.archive] : shelf.items) {
      const key = nameKey(item);
      names.set(key,(names.get(key) || 0) + 1);
      terms.set(item,[caption(item), item.id, item.code, item.branchId, item.owner,
        categories.get(item.kind), ...item.upstream.map(ref => ref.id)].join(' ').toLowerCase());
    }
    return inventory = {items:shelf.items,categories,names,terms};
  }

  // Counts describe all installed recipes, independent of the shelf filter.
  // Only the effective count depends on the current kit and eligibility.
  function capacity(config) {
    const A = window.Arena, book = window.ArenaRecipes(), total = book.rows.length;
    const shared = [...book.byMotion.values()].filter(rows => rows.length > 1).length;
    const known = A.catalog.motions.filter(m => Number.isFinite(m.drawings));
    const pending = A.catalog.motions.length - known.length;
    const estimates = [];
    if (known.length) estimates.push('预计 ' + known.reduce((n,m) => n + m.drawings,0) + ' 张');
    if (pending) estimates.push(pending + ' 项待估');
    return `<details id="shelfCapacity" ${capacityOpen ? 'open' : ''}>
      <summary data-focus="shelf-capacity">容量与复用</summary>
      <dl>
        <dt>扩展配方</dt><dd data-capacity="optional">${total - book.builtIns.length} / ${A.routeLimits.maxRoutes} 条 · 内置 ${book.builtIns.length} 条另计</dd>
        <dt>${config.guided ? '可用 / 本阶' : '可用 / 已载入'}</dt><dd data-capacity="effective">${A.activeRoutes(config).length} / ${window.ArenaRecipes(config).rows.length} 条</dd>
        <dt>出招顺序</dt><dd data-capacity="paths">${book.pathCount} 种 · 同序只计一次</dd>
        <dt>动作复用</dt><dd data-capacity="reuse">${total} 条配方 · ${book.byMotion.size} 个动作${shared ? ' · ' + shared + ' 个共用' : ''}</dd>
        <dt>全库手绘</dt><dd data-capacity="drawings">${estimates.join(' · ')}</dd>
      </dl>
      <p>按当前配招和条件统计可用连招。${config.guided ? '全库容量含旧版归档。' : ''}已载入的样板仍待创作者确认。</p>
    </details>`;
  }

  function jump(item, ui) {
    if (item.archived) return '';
    const config = ui.game.config;
    if (config.guided) {
      const book = window.ArenaRecipes(config);
      if (item.kind === 'route' && !book.byId.has(item.key)) return '';
      if (item.kind === 'motion' && !book.motions.some(m => m.id === item.key)) return '';
      if (item.kind === 'visual' && !book.motions.some(m => m.visualId === item.key)) return '';
      if (['outcome','effect'].includes(item.kind) && !book.outcomes.some(o => o.id === item.key)) return '';
      if (item.kind === 'ability' && !config.tier && window.Arena.catalog.abilities.some(a =>
        a.id === item.key && a.kind === 'element')) return '';
    }
    const label = ui.sampleAction(item), esc = ui.escape;
    return label ? `<button type="button" class="minor shelf-jump" data-sample-jump="${esc(item.id)}"
      data-focus="jump-${esc(item.id)}" aria-label="${esc(label)} · ${esc(caption(item))}">${esc(label)}</button>` : '';
  }

  // The shared dialog stack restores the previous sample, scroll and focus.
  function detail(item, ui, nested = false) {
    const state = {};
    ui.tune('样板详情', host => {
      const shelf = shelfFor(ui.game.config), esc = ui.escape;
      const category = kind => shelf.categories.find(c => c.id === kind)?.name || '样板';
      const links = item.dependencies;
      const link = id => {
        const ref = shelf.get(id);
        if (!ref) return `<span class="shelf-missing">未找到 · ${esc(id)}</span>`;
        return `<button type="button" class="minor" data-dependency="${esc(id)}" data-focus="dep-${esc(id)}">
          <small>${esc(category(ref.kind))}</small>${esc(caption(ref))}<span class="icon">${ui.icon('right')}</span></button>`;
      };
      const paged = links.length > 16;
      const description = paged && item.kind === 'ability' ? item.storyId + ' · 各出招结果见下方依赖样板' :
        item.kind === 'policy' && item.description.length > 500 ? '展开对照查看各招式权重。' : item.description;
      const sources = item.upstream.map(ref => `<li><b>${esc(ref.id)}</b> ${esc(ref.source)}</li>`);
      host.innerHTML = `<article class="shelf-detail">
        <div class="row spread">
          ${nested ? `<button type="button" data-shelf-back><span class="icon">${ui.icon('left')}</span>返回上项</button>` : ''}
          <span class="shelf-pending">${item.archived ? '旧版归档 · 仅供查阅' : '实验样板 · 待创作者确认'}</span>
        </div>
        <div class="section">
          <div class="row spread"><h3>${esc(caption(item))}</h3>${jump(item, ui)}</div>
          ${description ? `<p>${esc(description)}</p>` : ''}
          <dl>
            <dt>${esc(category(item.kind))}</dt><dd>${esc(item.id)}</dd>
            ${item.inMemory ? '<dt>来源</dt><dd>临时载入，未提供文件名</dd>' : ''}
            <dt>${item.inMemory ? '载入模块' : '定义文件'}</dt><dd>${esc(item.owner)}</dd>
          </dl>
        </div>
        <div class="section">
          <h3>依赖样板 <small>${links.length}</small></h3>
          ${paged ? '<div class="shelf-dependencies"></div>' :
            links.length ? `<div class="shelf-links">${links.map(link).join('')}</div>` : '<p>无直接依赖</p>'}
        </div>
        <div class="section">
          <h3>上游参考</h3>
          ${sources.length ? `<ul>${sources.join('')}</ul>` : '<p>未列出上游参考</p>'}
          <p>上游资料仅供参考，样板由创作者单独验收。</p>
        </div>
      </article>`;
      if (paged) window.ArenaPages(host.querySelector('.shelf-dependencies'),{
        label:'依赖样板', rows:links, state, describe:id => id + ' ' + shelf.get(id)?.name,
        render:rows => `<div class="shelf-links">${rows.map(link).join('')}</div>`
      });
      host.firstElementChild.onclick = event => {
        const id = event.target.closest('[data-dependency]')?.dataset.dependency;
        if (id) detail(shelf.get(id),ui,true);
      };
      if (nested) host.querySelector('[data-shelf-back]').onclick = () => ui.closeTune();
      const action = host.querySelector('[data-sample-jump]');
      if (action) action.onclick = () => ui.inspectSample(item);
    });
  }

  panels.shelf = (host, ui) => {
    const shelf = shelfFor(ui.game.config), esc = ui.escape;
    const {categories,names,terms} = inventoryFor(shelf);
    let config = ui.game.config;
    if (!categories.has(kind) && !(kind === 'archive' && shelf.archive)) kind = '';
    const other = [...categories.keys()].filter(id => !groups.some(([, ids]) => ids.includes(id)));
    const options = [...groups, ['其他', other]].map(([name, ids]) => {
      const entries = ids.filter(id => categories.has(id) && shelf.list(id).length).map(id =>
        `<option value="${esc(id)}">${esc(categories.get(id))} · ${shelf.list(id).length}</option>`);
      return entries.length ? `<optgroup label="${name}">${entries.join('')}</optgroup>` : '';
    });
    if (shelf.archive?.length) options.push(`<optgroup label="仅供查阅"><option value="archive">旧版归档 · ${shelf.archive.length}</option></optgroup>`);
    host.innerHTML = `<section class="shelf">
      <div class="shelf-filters">
        <select id="shelfKind" aria-label="样板分类"><option value="">全部分类</option>${options.join('')}</select>
        <input id="shelfSearch" type="search" maxlength="256" autocomplete="off" placeholder="搜名称、编号或文件" aria-label="搜索样板名称、编号或文件">
      </div>
      <div class="shelf-bar">
        <span class="shelf-pending">样板 · 待创作者确认</span>
        <span role="status" class="shelf-count"></span>
      </div>
      ${capacity(config)}
      <div class="shelf-rows"></div>
      <nav class="shelf-pages" aria-label="样板翻页">
        <button type="button" class="minor" id="shelfPrev"><span class="icon">${ui.icon('left')}</span>上一页</button>
        <label><input type="number" id="shelfPage" aria-label="跳到第几页" min="1" step="1"> / <span></span></label>
        <button type="button" class="minor" id="shelfNext">下一页<span class="icon">${ui.icon('right')}</span></button>
      </nav>
    </section>`;
    const find = selector => host.querySelector(selector);
    const selector = find('#shelfKind'), input = find('#shelfSearch'), rows = find('.shelf-rows');
    const pages = find('.shelf-pages'), prev = find('#shelfPrev'), next = find('#shelfNext'), number = find('#shelfPage');
    const fold = find('#shelfCapacity');
    fold.ontoggle = () => { if (fold.isConnected) capacityOpen = fold.open; };
    // A replay can change profiles without reopening this panel. Leave the
    // search, page and current keyboard target in place when it does.
    ui.onFrame(() => {
      if (ui.game.config === config) return;
      if (config.guided !== ui.game.config.guided) return ui.refresh();
      const updateLinks = !ui.watching && config.guided &&
        (config.tier !== ui.game.config.tier || config.mode !== ui.game.config.mode);
      config = ui.game.config;
      find('[data-capacity="effective"]').textContent =
        window.Arena.activeRoutes(config).length + ' / ' + window.ArenaRecipes(config).rows.length + ' 条';
      if (updateLinks) draw(page);
    });
    let matches = [];

    function draw(target) {
      const last = Math.max(1, Math.ceil(matches.length / pageSize));
      page = Math.max(1, Math.min(last, Number.isFinite(target) ? Math.trunc(target) : page));
      pages.hidden = last === 1;
      prev.disabled = page === 1;
      next.disabled = page === last;
      number.max = last;
      number.value = page;
      pages.querySelector('label span').textContent = last;
      const start = (page - 1) * pageSize;
      const visible = matches.slice(start, start + pageSize);
      find('.shelf-count').textContent = (last > 1 ? `${start + 1}–${start + visible.length} / ` : '共 ') + matches.length + ' 项';
      rows.innerHTML = visible.map(item => {
        const name = esc(caption(item));
        const key = names.get(nameKey(item)) > 1 ? item.key : '';
        const hint = key.length > 15 ? key.slice(0, 6) + '…' + key.slice(-7) : key;
        return `<div class="shelf-row">
          <button type="button" class="shelf-info" data-sample="${esc(item.id)}" data-focus="sample-${esc(item.id)}"
            title="${name} · ${esc(item.id)}" aria-label="${name}${key ? ' · ' + esc(key) : ''} · 样板详情 · 待创作者确认">
            <small>${esc(categories.get(item.kind))}</small>
            <span class="shelf-name"><b>${name}</b>${hint ? `<small>${esc(hint)}</small>` : ''}</span>
            <span class="shelf-more">详情</span>
          </button>${jump(item, ui)}
        </div>`;
      }).join('') || '<div class="shelf-empty">没有匹配的样板<button type="button" class="minor">清除筛选</button></div>';
      for (const button of rows.querySelectorAll('[data-sample]'))
        button.onclick = () => detail(shelf.get(button.dataset.sample), ui);
      for (const button of rows.querySelectorAll('[data-sample-jump]'))
        button.onclick = () => ui.inspectSample(shelf.get(button.dataset.sampleJump));
      if (!visible.length) rows.querySelector('button').onclick = () => {
        selector.value = input.value = '';
        filter();
        input.focus();
      };
    }

    // Keep the input mounted through Chinese IME composition and caret edits.
    function filter(target = 1) {
      kind = selector.value;
      search = input.value;
      find('.shelf-pending').textContent = kind === 'archive' ? '旧版归档 · 仅供查阅' : '样板 · 待创作者确认';
      const query = search.trim().toLowerCase();
      const words = query.split(/\s+/).filter(Boolean);
      matches = kind ? shelf.list(kind) : shelf.items;
      if (words.length) {
        const exact = [], rest = [];
        for (const item of matches) {
          const text = terms.get(item);
          if (!words.every(word => text.includes(word))) continue;
          if (item.id.toLowerCase() === query || item.key.toLowerCase() === query ||
              caption(item).toLowerCase() === query) exact.push(item);
          else rest.push(item);
        }
        matches = exact.concat(rest);
      }
      draw(target);
    }
    function turn(target) {
      draw(target);
      host.scrollTop = 0;
    }
    selector.value = kind;
    input.value = search;
    input.oninput = input.oncompositionend = event => { if (!event.isComposing) filter(); };
    selector.onchange = () => filter();
    prev.onclick = () => turn(page - 1);
    next.onclick = () => turn(page + 1);
    number.onchange = () => turn(number.valueAsNumber);
    filter(page);
  };
})();
