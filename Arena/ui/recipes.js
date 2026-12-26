// The four browsers share one lazy index for the installed catalog. The
// simulation supplies current winners separately, even while replaying.
(() => {
  'use strict';
  let index;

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

  window.ArenaRecipes = () => {
    const {routes, abilities, outcomes} = window.Arena.catalog;
    if (index?.routes === routes) return index;
    const names = new Map(abilities.map(a => [a.id, a.name]));
    const motions = new Map(outcomes.map(o => [o.id, o.motionId]));
    const byMotion = new Map(), singles = new Map(), byId = new Map(), paths = new Map(), builtIns = [];
    for (const ability of abilities) for (const id of ability.outcomes) {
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
      const row = {id, name, path, outcome, trial, description, motionId, keys, route,
        tier:route.requirements.tier, key:'route-' + id,
        searchText:[name, 'route:' + id, keys, keys.replaceAll(' → ', ''), sequence, route.sourcePath]
          .join(' ').toLowerCase()};
      if (!route.extension) builtIns.push(route);
      if (!byMotion.has(motionId)) byMotion.set(motionId, []);
      byMotion.get(motionId).push(row);
      byId.set(id, row);
      return row;
    });
    index = {routes, rows, builtIns, byId, byMotion, singles, search, pathCount:paths.size};
    return index;
  };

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
