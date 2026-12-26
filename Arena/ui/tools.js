(() => {
  'use strict';
  const panels = window.ArenaPanels ||= {};
  const find = (host, id) => host.querySelector('#tool-' + id);
  const click = (host, id, handler) => { find(host, id).onclick = handler; };
  const icon = (ui, name) => `<span class="icon">${ui.icon(name)}</span>`;
  const choice = (id, label, on, hint = '') =>
    `<button type="button" id="tool-${id}" class="choice" aria-pressed="${on}"
      ${hint ? `aria-describedby="tool-${hint}"` : ''}>${label}</button>`;
  const serial = i => String(i + 1).padStart(2, '0');
  const targetLabel = (t, i) => `人偶 ${serial(i)} · ${Math.round(t.x)}, ${Math.round(t.y)}`;
  let selectedMap, selectedTarget;

  function mapPreview({bounds, props, targets, spawn}) {
    const {x, y, w, h} = bounds;
    return `<svg class="tool-map-preview" viewBox="${x} ${y} ${w} ${h}" aria-hidden="true" focusable="false">
      <path d="M${x} ${y + h / 2}h${w}" stroke="var(--line)" stroke-width="6" stroke-dasharray="28 18"/>
      <g fill="var(--muted)">${props.map(p =>
        `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}"/>`).join('')}</g>
      <g fill="var(--amber)">${targets.map(t =>
        `<circle cx="${t.x}" cy="${t.y}" r="12"/>`).join('')}</g>
      <circle cx="${spawn.x}" cy="${spawn.y}" r="18" fill="var(--mint)"/>
      <circle cx="${spawn.x}" cy="${spawn.y}" r="28" fill="none" stroke="var(--mint)" stroke-width="4"/>
    </svg>`;
  }

  // The cursor may land on a raised head, the torso, or the ground marker.
  // Resolve overlaps by distance to the body, using live positions at tap time.
  function targetAt(targets, x, y) {
    let nearest, distance = Infinity;
    for (const target of targets) {
      const dx = x - target.x;
      const dy = y - target.y + (target.z || 0);
      const body = Math.hypot(dx, dy + 19);
      const base = Math.hypot(dx, y - target.y);
      if ((Math.abs(dx) <= 17 && dy >= -47 && dy <= 8) || base <= target.r + 3) {
        const d = Math.min(body, base);
        if (d < distance) { nearest = target; distance = d; }
      }
    }
    return nearest;
  }

  function traitsPanel(host, ui) {
    const {game, escape: esc} = ui;
    const selected = game.state.targets.find(t => t.id === selectedTarget);
    if (!selected) {
      host.innerHTML = '<div class="hint">该人偶已移除，请重新点选。</div>';
      return;
    }
    const tags = window.Arena.catalog.tags;
    host.innerHTML = `
      <fieldset class="tool-body tool-set" ${game.state.replaying ? 'disabled' : ''} aria-label="人偶标签">
        <span class="hint">仅修改当前人偶。各标签独立，1 开启，0 关闭。</span>
        ${tags.map((tag, i) => {
          const value = selected.tags[tag.id] ?? tag.default;
          return `<div class="tool-trait">
            ${choice('tag-' + i, `${esc(tag.name)} <b>${value}</b>`, value === 1, 'trait-' + i)}
            <span class="hint" id="tool-trait-${i}">${esc(tag.description)}</span>
          </div>`;
        }).join('')}
      </fieldset>`;
    tags.forEach((tag, i) => click(host, 'tag-' + i, () => {
      const next = (selected.tags[tag.id] ?? tag.default) === 1 ? 0 : 1;
      if (!game.tag(selected.id, tag.id, next)) return ui.notify('人偶已变化，请重新点选');
      ui.refresh();
    }));
  }

  panels.scene = function (host, ui) {
    const {game, escape: esc} = ui;
    const {targets, mapId, replaying} = game.state;
    const {maps, catalog: {tags}} = window.Arena;
    if (selectedMap !== mapId) { selectedTarget = null; selectedMap = mapId; }
    const selected = targets.find(t => t.id === selectedTarget) || targets[0];
    selectedTarget = selected?.id;
    ui.highlightTarget(selectedTarget);
    const disabled = targets.length ? '' : 'disabled';
    const traits = selected && tags.filter(t => selected.tags[t.id] ?? t.default)
      .map(t => t.id === 'tag:training' ? '训练标记' : esc(t.name)).join(' · ');
    host.innerHTML = `
      <fieldset class="tool-body tool-scene" ${replaying ? 'disabled' : ''} aria-label="场景布置">
        <section class="section tool-set">
          <div class="row spread"><span class="label">训练地图</span>
            <span class="hint">${replaying ? '回放中，场景已锁定' : '载入地图会重开本局'}</span></div>
          <div class="tool-maps">${maps.map((map, i) => {
            const numbered = map.group === 'numbered' || map.number != null;
            const group = numbered ? '编号地图' : '实验布局';
            const prefix = map.number && !map.name.includes(map.number) ? map.number + ' · ' : '';
            return choice('map-' + i,
              `<span class="row spread">${group}${map.id === mapId ? icon(ui, 'check') : ''}</span>
               ${mapPreview(map)}
               <strong>${esc(prefix + map.name)}</strong>`, map.id === mapId);
          }).join('')}</div>
        </section>
        <section class="section tool-set">
          <div class="row spread"><span class="label">训练人偶 <span class="chip">${targets.length}</span></span>
            <button type="button" id="tool-restore" class="minor">${icon(ui, 'restart')}恢复初始</button></div>
          <div class="tool-options">
            <button type="button" id="tool-pick" class="primary" ${disabled}>${icon(ui, 'pin')}点选</button>
            <button type="button" id="tool-place" class="${selected ? 'minor' : 'primary'}">${icon(ui, 'plus')}放置</button>
            <button type="button" id="tool-remove" class="minor" ${disabled}>${icon(ui, 'minus')}移除</button>
          </div>
          <span class="hint">${selected ? '直接点击人偶即可选中。放置时请点击空地。' : '场内无人偶。选择放置，再点击空地。'}</span>
        </section>
        ${selected ? `<section class="section tool-set">
          <label class="label" for="tool-target">当前人偶</label>
          <select id="tool-target">${targets.map((t, i) =>
            `<option value="${i}" ${t === selected ? 'selected' : ''}>${targetLabel(t, i)}</option>`
          ).join('')}</select>
          <div class="row spread"><span class="hint">${traits ? '已开启 · ' + traits : '未开启标签'}</span>
            <button id="tool-traits" class="minor" type="button" aria-haspopup="dialog">
              调配标签${icon(ui, 'right')}</button></div>
        </section>` : ''}
      </fieldset>`;

    const finish = text => { ui.refresh(); ui.notify(text); };
    const remove = target => {
      if (!game.remove(target.id)) return ui.notify('人偶已变化，请重新点选');
      if (target.id === selectedTarget) selectedTarget = null;
      finish('已移除人偶');
    };
    maps.forEach((map, i) => click(host, 'map-' + i, () => {
      selectedTarget = null;
      ui.reset(map.id);
    }));
    click(host, 'restore', () => {
      ui.setPlacement(null);
      game.resetTargets();
      selectedTarget = null;
      finish('已恢复初始人偶与标签');
    });
    click(host, 'place', () => ui.setPlacement((x, y) => {
      const previous = game.state.events.at(-1);
      const id = game.place(x, y);
      if (id == null) {
        const event = game.state.events.at(-1);
        return ui.notify(event && event !== previous ? event.text : '此处无法放置，请避开障碍与人偶');
      }
      selectedTarget = id;
      finish('已放置并选中新人偶');
    }, '点击空地放置人偶'));
    const pick = (x, y, action) => {
      const target = targetAt(game.state.targets, x, y);
      if (!target || replaying) {
        if (action && !replaying) ui.notify('未点中人偶，请点击身体或脚下');
        return false;
      }
      if (action === 'remove') remove(target);
      else {
        selectedTarget = target.id;
        finish('已选中人偶 ' + serial(game.state.targets.indexOf(target)));
      }
      return true;
    };
    ui.defaultPick((x, y) => pick(x, y));
    click(host, 'pick', () => ui.setPlacement((x, y) => pick(x, y, 'pick'), '点击人偶以选中'));
    click(host, 'remove', () => ui.setPlacement((x, y) => pick(x, y, 'remove'), '点击要移除的人偶'));
    if (!selected) return;
    const targetSelect = find(host, 'target');
    targetSelect.onchange = event => {
      ui.setPlacement(null);
      selectedTarget = targets[event.target.selectedIndex].id;
      ui.refresh();
    };
    // Knockback can move a target while the drawer stays open.
    let nextUpdate = 0;
    if (!replaying) ui.onFrame(now => {
      if (now < nextUpdate) return;
      nextUpdate = now + 150;
      targets.forEach((target, i) => {
        const option = targetSelect.options[i], text = targetLabel(target, i);
        if (option && option.text !== text) option.text = text;
      });
    });
    click(host, 'traits', () => {
      ui.setPlacement(null);
      ui.tune('人偶 ' + serial(targets.indexOf(selected)) + ' · 标签', traitsPanel);
    });
  };

  const speeds = [[0.25, '极慢'], [0.5, '慢放'], [1, '常速']];
  const tierNames = ['常人', '一阶', '二阶', '三阶', '四阶', '五阶'];
  const elements = {fire:'火系', wind:'风系', thunder:'雷系'};
  const conditions = [['awakened', '觉醒'], ['story', '剧情达标']];
  let selectedElement = 'fire', checksOpen = false;

  // Only the built-in examples belong in this short explanation. The skill
  // browser lists all user recipes, including large imported collections.
  const examples = () => ['drive', 'breakthrough', 'ember', 'storm'].map(window.Arena.routeById);

  // The rule editor sends only explicit progression values. The host validates
  // the active loadout and reports any binding repairs before the next input.
  const presets = window.Arena.presets.rules.map(({name,patch}) => [name,patch]);

  function meter(id, label, value, description) {
    return `<div class="tool-meter">
      <label for="tool-${id}">${label}</label>
      <input id="tool-${id}" type="range" min="0" max="100" step="1" value="${value}"
        aria-describedby="tool-${id}-effect">
      <output for="tool-${id}">${value}</output>
      <span class="hint" id="tool-${id}-effect">${description}</span>
    </div>`;
  }

  function rulesPanel(host, ui) {
    const {game, escape: esc} = ui;
    const config = ui.ruleConfig;
    const creative = game.config.mode === 'free';
    const routes = examples(), breakthrough = routes.find(r => r.id === 'breakthrough');
    const kits = presets;
    const abilities = window.Arena.catalog.abilities.filter(a => a.kind === 'element' && Object.hasOwn(elements, a.id));
    const gateFor = id => window.Arena.gate(config, id);
    const checks = routes.map(route => {
      const gate = gateFor(route.id);
      return `<dt>${esc(route.name)}</dt>
        <dd class="${gate.ok ? 'tool-ready' : ''}">${gate.ok ? '可用' : esc(gate.reasons.join(' · '))}</dd>`;
    });
    const meterId = id => id === 'fire' ? 'mastery' : 'mastery-' + id;
    const acquired = id => config.acquired[id];
    function elementEditor({id, outcomes}) {
      const route = routes.find(r => r.path.includes(id) && r.requirements.mastery);
      const gate = gateFor(id), slot = config.slots.indexOf(id);
      const ready = slot >= 0 && outcomes.some(o => config.weights[o] > 0);
      const status = !gate.ok ? gate.reasons.join(' · ') : slot < 0 ? '已获得，当前战力方案未装备。' :
        ready ? '已装备 · 第 ' + (slot + 1) + ' 键可用' : '已装备，招式权重全为零';
      const threshold = route ? 'K' + route.requirements.tier + ' · ' + esc(route.name) + '需' +
        route.requirements.elements.map(key => elements[key]).join('、') +
        '精通度' + (route.requirements.elements.length > 1 ? '各' : '') + '达到 ' + route.requirements.mastery + '。' : '';
      return `<div class="tool-element">
        <div class="tool-trait">
          ${choice(id, '获得' + elements[id], acquired(id), id + '-help')}
          <span class="hint ${gate.ok && ready ? 'tool-ready' : ''}" id="tool-${id}-help">${esc(status)}</span>
        </div>
        ${meter(meterId(id), elements[id] + '精通度', config.masteries[id], threshold)}
      </div>`;
    }
    const current = abilities.find(a => a.id === selectedElement) || abilities[0];
    const tierHint = ['常人可练单招。', '一阶可接短连，最多装备一系。', '二阶可进阶，最多装备两系。'][config.tier]
      || '高阶沿用已解锁招式，最多装备两系。';
    host.innerHTML = `<fieldset class="tool-body tool-growth" aria-label="规则调配" ${game.state.replaying ? 'disabled' : ''}>
      <section class="section tool-set">
        <div class="row spread"><span class="label">试验预设</span>
          <button id="tool-absorption" type="button" class="minor" aria-haspopup="dialog">吸收试算${icon(ui, 'right')}</button>
        </div>
        <span class="hint">${creative ? '只改规则试验值，当前仍为创造模式。' : '调整试验值后，按规则重新检查配招。'}</span>
        <div class="tool-options tool-presets">${kits.map(([label, patch], i) => {
          const effect = 'K' + patch.tier + ' · 觉醒和剧情达标 · 熟练度 ' + patch.proficiency +
            (patch.fire ? ' · 获得火系 · 火系精通度 ' + patch.mastery : '');
          const active = Object.keys(patch).every(key => patch[key] === config[key]);
          return `<button type="button" id="tool-preset-${i}" class="choice" aria-pressed="${active}"
            title="${effect}" aria-description="${effect}">${label}</button>`;
        }).join('')}</div>
        <div class="tool-options tool-tiers" role="group" aria-label="模拟阶位">${tierNames.map((_, t) => choice('tier-' + t, 'K' + t, config.tier === t)).join('')}</div>
        <span class="hint">${tierHint}升阶不会获得元素。</span>
        <div class="tool-options tool-modes">${conditions.map(([key, label]) =>
          choice(key, label, config[key], 'conditions')).join('')}</div>
        <span class="hint" id="tool-conditions">觉醒后可练短连。剧情影响短连与元素技。</span>
        ${meter('proficiency', '体术熟练度', config.proficiency, 'K2 熟练度达 ' +
          breakthrough.requirements.proficiency + ' 时，滑步突刺变为' + esc(breakthrough.name) + '。')}
      </section>
      <section class="section tool-set">
        <div class="tool-options tool-speed tool-elements" role="group" aria-label="选择要调配的元素">
          ${abilities.map(({id}) => choice('element-' + id, elements[id] +
            (acquired(id) ? '<span role="img" aria-label="已获得">' + icon(ui, 'check') + '</span>' : ''),
            id === current.id)).join('')}
        </div>
        ${elementEditor(current)}
      </section>
      <section class="section tool-set">
        <details id="tool-checks" ${checksOpen ? 'open' : ''}>
          <summary>内置短连条件 · ${routes.filter(r => gateFor(r.id).ok).length} 招可用</summary>
          <dl class="tool-list">${checks.join('')}</dl>
        </details>
      </section>
    </fieldset>`;
    const setRules = patch => ui.configureRules(patch);
    const bindMeter = (id, patch) => {
      const input = find(host, id);
      input.oninput = () => { input.nextElementSibling.value = input.value; };
      input.onchange = () => setRules(patch(input.valueAsNumber));
    };
    click(host, 'absorption', () => ui.tune('吸收试算', window.ArenaAbsorption));
    kits.forEach(([label, patch], i) => click(host, 'preset-' + i, () => {
      if (patch.fire) selectedElement = 'fire';
      const message = creative ? '已保存规则试验值，创造模式保持不变' : '已应用规则试验值';
      ui.configureRules(patch, label + ' · ' + message);
    }));
    find(host, 'checks').ontoggle = event => {
      if (event.currentTarget.isConnected) checksOpen = event.currentTarget.open;
    };
    tierNames.forEach((_, tier) => click(host, 'tier-' + tier, () => setRules({tier})));
    conditions.forEach(([key]) => click(host, key, () => setRules({[key]:!config[key]})));
    bindMeter('proficiency', proficiency => ({proficiency}));
    abilities.forEach(({id}) => click(host, 'element-' + id, () => {
      selectedElement = id;
      ui.refresh();
    }));
    click(host, current.id, () => setRules({acquired:{[current.id]:!acquired(current.id)}}));
    bindMeter(meterId(current.id), value => ({masteries:{[current.id]:value}}));
  }

  // Preview the exact rule-checked result, including any repairs to the slots.
  function trialFit(config, ui) {
    if (config.mode !== 'growth' || config.tier < 1 || !config.awakened || !config.story) return;
    const {catalog, gate} = window.Arena;
    const fire = window.Arena.routeById('ember');
    const useFire = config.fire && config.tier >= fire.requirements.tier &&
      config.mastery >= fire.requirements.mastery;
    if (gate(config, 'storm').ok || (useFire && gate(config, 'ember').ok)) return;
    const needed = useFire ? ['attack', 'fire'] : ['dash', 'attack'];
    const missing = needed.filter(id => !config.slots.includes(id));
    if (!missing.length) return;
    const slots = config.slots.slice();
    const name = id => catalog.abilities.find(a => a.id === id)?.name || '空';
    for (const id of missing) {
      let i = slots.findIndex(key => !key);
      if (i < 0) i = ['dash', 'attack', 'fire'].indexOf(id);
      if (needed.includes(slots[i]) || (useFire && slots[i] === 'dash')) {
        i = slots.findIndex(key => !needed.includes(key) && key !== 'dash');
      }
      slots[i] = id;
    }
    const preview = ui.previewKit({slots});
    const changes = preview.slots.flatMap((id, i) => id === config.slots[i] ? [] :
      [(i + 1) + ' ' + name(config.slots[i]) + ' → ' + name(id)]);
    if (!changes.length) return;
    const route = useFire ? fire : window.Arena.activeRoutes(preview)
      .find(r => r.id === 'drive' || r.id === 'breakthrough');
    if (!route || !gate(preview, route.id).ok) return;
    return {slots, changes:changes.join('，'), keys:route.path.map(id => (preview.slots.indexOf(id) + 1) + ' ' + name(id)).join(' → ')};
  }

  panels.cheats = function (host, ui) {
    const {game, speed, debug} = ui;
    const {config, state} = game;
    const routes = examples();
    const fit = !state.replaying && trialFit(config, ui);
    const free = config.mode === 'free';
    const unequipped = free || fit || state.replaying ? [] : Object.keys(elements)
      .filter(id => game.gate(id).ok && !config.slots.includes(id));
    const available = routes.filter(r => game.gate(r.id).ok);
    const summary = available.length
      ? available.slice(0, 2).map(route => {
        const keys = route.path.map(id => config.slots.indexOf(id) + 1).join(' → ');
        return keys + ' ' + ui.escape(route.name);
      }).join(' · ')
      : '调配中可查看短连条件。';
    host.innerHTML = `
      <fieldset class="tool-body section tool-set" aria-label="试验设置" ${state.replaying ? 'disabled' : ''}>
        <div class="row spread"><span class="label">试验设置</span>
          <button id="tool-tune" class="minor" type="button" aria-haspopup="dialog">调配${icon(ui, 'right')}</button></div>
        <div class="tool-options tool-modes">
          ${choice('growth', '规则模式', !free)}${choice('free', '创造模式', free)}
        </div>
        <span class="hint">${free ? '可自由组合招式，忽略阶位、剧情与元素获取条件。' :
          tierNames[config.tier] + ' · ' + summary}</span>
        ${fit ? `<div class="tool-fit">
          <span class="hint" id="tool-bind-help">试配将调整键位 · ${ui.escape(fit.changes)}</span>
          <button class="primary" id="tool-bind" type="button" aria-describedby="tool-bind-help">
            试配 ${ui.escape(fit.keys)}</button>
        </div>` : ''}
        ${unequipped.length ? `<div class="tool-fit">
          <span class="hint" id="tool-power-help">${unequipped.map(id => elements[id]).join('、')}已获得，尚未装备。异能投入最高时按精通度选取。</span>
          <button type="button" class="minor" id="tool-power" aria-describedby="tool-power-help"
            aria-haspopup="dialog">调整战力${icon(ui, 'right')}</button>
        </div>` : ''}
      </fieldset>
      <section class="section tool-set">
        <span class="label">动作观察</span>
        <div class="tool-options tool-speed" role="group" aria-label="动作速度">${speeds.map(([value, label], i) =>
          choice('speed-' + i, label, speed === value)).join('')}</div>
        <div class="row spread">
          <button id="tool-step" type="button" class="minor">${icon(ui, 'step')}单步</button>
          <button id="tool-debug" type="button" class="tool-switch" role="switch" aria-checked="${debug}">
            判定框<span aria-hidden="true"></span>
          </button>
        </div>
      </section>
      <section class="section tool-set">
        <button id="tool-reset" class="tool-reset" type="button" ${state.replaying ? 'disabled' : ''}>
          ${icon(ui, 'restart')}重置试验</button>
      </section>`;
    speeds.forEach(([value], i) => click(host, 'speed-' + i, () => ui.setTools({speed:value})));
    click(host, 'step', () => ui.step());
    click(host, 'debug', () => ui.setTools({debug:!debug}));
    click(host, 'reset', () => ui.resetTools());
    click(host, 'tune', () => {
      selectedElement = 'fire';
      checksOpen = false;
      ui.tune('规则调配', rulesPanel);
    });
    if (fit) click(host, 'bind', () => ui.configure({slots:fit.slots}, '已试配 · ' + fit.keys));
    if (unequipped.length) click(host, 'power', () => ui.openPower());
    for (const mode of ['free', 'growth']) click(host, mode, () => ui.switchMode(mode));
  };
})();
