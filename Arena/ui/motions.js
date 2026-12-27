(() => {
  'use strict';

  const sources = { borrowed: '暂借', adapted: '改编', new: '新增' };
  const views = new Map();
  function previewState(mode) {
    if (!views.has(mode)) views.set(mode, { id: null, playing: true, speed: 0.5, phase: 0, flip: false, blazeStage: 1, wheelField:false });
    return views.get(mode);
  }
  window.ArenaMotionTarget = (game, id) => {
    if (!window.ArenaRecipes(game.config).motions.some(m => m.id === id)) return false;
    Object.assign(previewState(game.config.mode), { id, playing:true, phase:0, blazeStage:1, wheelField:false });
    return true;
  };
  const count = values => new Set(values).size;
  const pictureCount = n => Number.isFinite(n) ? `预计 ${n} 张` : '待估';
  const treatments = [
    ['关节偏移', m => m.offset], ['独立调速', m => m.poseKeys.length > 2],
    ['招式位移', m => m.distance > 0], ['攻击特效', m => m.fx]
  ];

  // A slot, a branch, a motion and its underlying pose are separate identities.
  function consumers(game, motion) {
    const {config} = game, book = window.ArenaRecipes(config);
    const singles = book.singles.get(motion.id) || [], recipes = book.byMotion.get(motion.id) || [];
    const active = new Set(singles.filter(({ability,id}) => config.slots.includes(ability.id) &&
      config.weights[id] > 0 && (ability.kind !== 'element' || game.gate(ability.id).ok)));
    for (const route of window.Arena.activeRoutes(config)) {
      const row = book.byId.get(route.id);
      if (row?.motionId === motion.id) active.add(row);
    }
    const top = [...active].slice(0,2);
    for (const rows of [singles,recipes]) for (const row of rows) {
      if (top.length === 2) break;
      if (!active.has(row)) top.push(row);
    }
    const inactive = row => !active.has(row);
    return {top,active,length:singles.length + recipes.length,
      all:() => [...active,...singles.filter(inactive),...recipes.filter(inactive)]};
  }

  function pathRow(r, motion, esc, active) {
    const extra = r.route?.extension;
    return `<div class="row spread mo-path" data-use="${esc(r.id)}">
      <span class="label">${esc(r.keys)}${r.route && (extra || r.name !== motion.name) ? ' · ' + esc(r.name) : ''}
        ${extra ? `<small title="${esc(r.route.sourcePath || '临时载入')}">${esc(r.id)}</small>` : ''}</span>
      <span class="hint${active ? ' mo-active' : ''}">${active ? '可用' : '未启用'}</span>
    </div>`;
  }

  // A large recipe collection shares the same motion. Mount one page on demand.
  function showPaths(host, ui, motion, uses) {
    host.innerHTML = `<div class="mo-paths">
      <input type="search" maxlength="256" aria-label="搜索招式用途" placeholder="搜索名称、编号、顺序或文件名">
      <div class="mo-results"></div>
      <div class="row spread mo-pages">
        <button class="minor" type="button">上一页</button>
        <span role="status"></span>
        <button class="minor" type="button">下一页</button>
      </div>
    </div>`;
    const input = host.querySelector('input');
    const results = host.querySelector('.mo-results');
    const [back, next] = host.querySelectorAll('button');
    const status = host.querySelector('[role="status"]');
    const limit = 10;
    const all = uses.all();
    let page = 0, rows = all;
    function refresh() {
      results.innerHTML = rows.slice(page * limit, (page + 1) * limit)
        .map(r => pathRow(r, motion, ui.escape, uses.active.has(r))).join('');
      back.disabled = page === 0;
      next.disabled = (page + 1) * limit >= rows.length;
      status.textContent = rows.length ? `${page + 1} / ${Math.ceil(rows.length / limit)} 页` : '没有匹配的招式';
    }
    input.oninput = input.oncompositionend = event => {
      if (event.isComposing) return;
      rows = window.ArenaRecipes(ui.game.config).search(all,input.value);
      page = 0;
      refresh();
    };
    function turn(delta) {
      page += delta;
      refresh();
      if (back.disabled) next.focus({preventScroll:true});
      if (next.disabled) back.focus({preventScroll:true});
      host.scrollTop = 0;
    }
    back.onclick = () => turn(-1);
    next.onclick = () => turn(1);
    refresh();
  }

  const describeMotion = m => [m.name,m.code,m.id].join(' ');
  function workload(host, ui) {
    const { motions, outcomes } = window.ArenaRecipes(ui.game.config);
    const esc = ui.escape;
    const eligible = new Set(ui.game.activeOutcomes());
    const active = outcomes.filter(o => eligible.has(o.id));
    const called = new Set(active.map(o => o.motionId));
    const known = motions.filter(m => Number.isFinite(m.drawings));
    const pending = motions.length - known.length;
    const drawings = known.reduce((sum, m) => sum + m.drawings, 0);
    const sourceCounts = Object.entries(sources).map(([id, name]) =>
      `${name} ${motions.filter(m => m.source === id).length}`).join(' · ');
    const presentation = treatments.map(([label, test]) => `${label} ${motions.filter(test).length}`);
    const mirrors = motions.reduce((sum, m) => sum + m.mirrors, 0);
    const estimates = [known.length && pictureCount(drawings), pending && `${pending} 项待估`].filter(Boolean);
    const table = rows => `<table>
      <thead><tr><th>编号</th><th>动作</th><th>来源</th><th>手绘估算</th></tr></thead>
      <tbody>${rows.map(m => `
        <tr><td>${esc(m.code)}</td><th scope="row">${esc(m.name)}</th>
          <td>${sources[m.source]}</td><td>${pictureCount(m.drawings)}</td></tr>`).join('')}
      </tbody>
    </table>`;
    host.innerHTML = `
      <dl class="mo-facts">
        <dt>当前配置</dt><dd>${count(active.map(o => o.branchId))} / ${count(outcomes.map(o => o.branchId))} 个分支可用 · 调用 ${called.size} 项动作</dd>
        <dt>${ui.game.config.guided ? '本阶动作' : '全库动作'}</dt><dd>${motions.length} 个动作位 · 含移动和受击反应</dd>
        <dt>动作来源</dt><dd>${sourceCounts}</dd>
        <dt>姿势复用</dt><dd>${count(motions.map(m => m.poseId))} 套姿势 · ${count(motions.map(m => m.visualId))} 种表现</dd>
        <dt>表现处理</dt><dd>${presentation.join(' · ')}</dd>
        <dt>衔接与转向</dt><dd>${count(motions.flatMap(m => m.bridges))} 种衔接 · 镜像变体 ${mirrors} 种</dd>
        <dt>手绘估算</dt><dd>${estimates.join(' · ')}</dd>
      </dl>
      <p class="hint">每项动作可叠加多种处理。转身单列，程序换向、镜像和特效不折算成手绘张数。创作者逐项确认绘制量。</p>
      <details class="mo-ledger">
        <summary>按动作编号查看</summary>
        ${motions.length > 32 ? '<div class="mo-ledger-pages"></div>' : table(motions)}
      </details>`;
    if (motions.length > 32) window.ArenaPages(host.querySelector('.mo-ledger-pages'),{
      label:'动作',rows:motions,describe:describeMotion,render:table
    });
  }

  function provenance(host, ui, motion) {
    const { visuals, bridges } = window.Arena.catalog;
    const { outcomes } = window.ArenaRecipes(ui.game.config);
    const esc = ui.escape;
    const visual = visuals.find(v => v.id === motion.visualId);
    const joins = motion.bridges.map(id => bridges.find(b => b.id === id).name);
    const branches = outcomes.filter(o => o.motionId === motion.id).map(o => o.branchId);
    const changes = treatments.filter(([, test]) => test(motion)).map(([label]) => label);
    host.innerHTML = `
      <div class="mo-source-note">${esc(visual.description)}</div>
      <dl class="mo-facts">
        <dt>动作编号</dt><dd>${esc(motion.code)} · ${esc(motion.id)} · ${sources[motion.source]}</dd>
        ${branches.length ? `<dt>玩法分支</dt><dd>${branches.map(esc).join(' · ')}</dd>` : ''}
        <dt>姿势来源</dt><dd>${esc(visual.file)} · ${esc(motion.poseId)}</dd>
        <dt>动作表现</dt><dd>${esc(visual.name)} · ${esc(motion.visualId)}</dd>
        ${changes.length ? `<dt>表现处理</dt><dd>${changes.join(' · ')}</dd>` : ''}
        <dt>动作时长</dt><dd>${motion.duration} 步 · ${Math.round(motion.duration / window.Arena.Hz * 1000)} 毫秒</dd>
        <dt>衔接</dt><dd>${joins.map(esc).join(' · ') || '无'}</dd>
        <dt>镜像变体</dt><dd>${motion.mirrors} 种</dd>
        <dt>手绘张数</dt><dd>${pictureCount(motion.drawings)}</dd>
      </dl>
      <p class="hint">${esc(motion.review)}</p>`;
  }

  window.ArenaPanels ||= {};
  window.ArenaPanels.motions = function (host, ui) {
    const { game, escape: esc } = ui, A = window.Arena;
    const config = game.config;
    const catalog = window.ArenaRecipes(config);
    const state = previewState(config.mode);
    const used = new Set(catalog.outcomes.map(o => o.motionId));
    const sample = m => config.guided && catalog.singles.get(m.id)?.some(r => r.ability.kind === 'element');
    const groups = [
      ['基础', catalog.motions.filter(m => !used.has(m.id) && m.visualId !== 'city-target')],
      ['招式', catalog.motions.filter(m => used.has(m.id) && !sample(m))],
      ['元素单招样板', catalog.motions.filter(sample)],
      ['人偶反应', catalog.motions.filter(m => !used.has(m.id) && m.visualId === 'city-target')]
    ].filter(([,items]) => items.length);
    const motions = groups.flatMap(([, items]) => items);
    const focus = ui.blazeTrialPage && A.equippedFire(config);
    const motion = motions.find(m => m.id === state.id) ||
      (focus && motions.find(m => m.id === A.outcomeById(focus)?.motionId)) ||
      motions.find(m => used.has(m.id)) || motions[0];
    const staged = motion.id === 'motion.blaze';
    const wheel = motion.id === 'motion.wheel';
    const field = wheel && A.outcomeById('wheel').hit.field;
    const take = () => staged ? window.Arena.blazeMotion(state.blazeStage) : motion;
    const span = () => field && state.wheelField ? field.life : take().duration;
    const cutNames = ['一段 · 凝剑横斩','二段 · 举剑斜劈'];
    const wheelNames = field && ['凝轮与下砸','落地火场 · '+field.life/A.Hz+' 秒'];
    const index = motions.indexOf(motion);
    const uses = consumers(game, motion);
    const shared = motions.filter(m => m.id !== motion.id && m.poseId === motion.poseId);
    const body = game.state.player.bodyId.replace(/^BODY-/, '素体 ');
    const icon = name => `<span class="icon">${ui.icon(name)}</span>`;
    const button = (id, name, glyph) =>
      `<button type="button" class="minor mo-key" id="mo-${id}" aria-label="${name}" title="${name}">${icon(glyph)}</button>`;
    const large = motions.length > 32;
    const picks = large ? '' : groups.map(([name, items]) => `<optgroup label="${name}">${items.map(m =>
      `<option value="${esc(m.id)}"${m === motion ? ' selected' : ''}>${esc(m.name)} · ${esc(m.code)}</option>`
    ).join('')}</optgroup>`).join('');
    state.id = motion.id;

    host.innerHTML = `
      <div class="mo-deck">
        <div class="row spread mo-heading">
          <strong class="label">${esc(body)}</strong>
          <span class="mo-source" data-source="${esc(motion.source)}">${sources[motion.source]}姿势</span>
        </div>
        <div class="row mo-picker">
          ${button('prev', '上一个动作', 'left')}
          ${large ? `<button id="mo-select" class="minor" type="button" aria-haspopup="dialog">
            ${esc(motion.name)} · ${esc(motion.code)}${icon('down')}</button>` :
            `<select id="mo-select" aria-label="选择动作">${picks}</select>`}
          ${button('next', '下一个动作', 'right')}
        </div>
        ${field ? `<div class="row mo-cuts" role="group" aria-label="选择坠轮预览时段">
          ${wheelNames.map((name,i)=>`<button type="button" class="choice" data-mo-wheel="${i?'field':'motion'}"
            aria-pressed="${state.wheelField===!!i}">${name}</button>`).join('')}
        </div>` : ''}
        ${staged ? `<div class="row mo-cuts" role="group" aria-label="选择斩击段数">
          ${cutNames.map((name,i)=>`<button type="button" class="choice" data-mo-cut="${i+1}"
            aria-pressed="${state.blazeStage===i+1}">${name}</button>`).join('')}
        </div>` : ''}
        <div class="mo-screen">
          <canvas id="mo-canvas" width="320" height="240" role="img" aria-label="${esc(motion.name)}单独预览"></canvas>
          <span id="mo-time" class="mo-time" aria-hidden="true"></span>
        </div>
        <div class="row mo-transport">
          <button type="button" class="primary mo-key" id="mo-play"></button>
          ${button('step', `前进一步（1/${window.Arena.Hz} 秒）`, 'step')}
          <input id="mo-seek" type="range" min="0" step="1" max="${span()}" aria-label="预览进度">
          <select id="mo-speed" aria-label="预览速度">
            ${[0.25, 0.5, 1].map(v => `<option value="${v}"${state.speed === v ? ' selected' : ''}>${v}×</option>`).join('')}
          </select>
          <button type="button" class="choice" id="mo-flip" aria-pressed="${state.flip}" title="水平翻转预览">镜像</button>
        </div>
        <div class="section mo-use">
          ${uses.top.map(r => pathRow(r, motion, esc, uses.active.has(r))).join('')}
          ${uses.length > 2 ? `<button type="button" class="minor" id="mo-paths" aria-haspopup="dialog">全部用途（${uses.length}）</button>` : ''}
          <p>${esc(motion.description)}</p>
          ${shared.length ? `<div class="row mo-related"><span class="hint">共用姿势</span>
            ${shared.length > 6 ? `<button type="button" class="minor" id="mo-shared" aria-haspopup="dialog">查看 ${shared.length} 项</button>` :
              shared.map(m => `<button type="button" class="minor" data-mo-id="${esc(m.id)}" title="${esc(m.code)} · ${esc(m.name)}">${esc(m.name)}</button>`).join('')}
          </div>` : ''}
        </div>
        <div class="row mo-more">
          <button type="button" class="minor" id="mo-usage" aria-haspopup="dialog">来源与衔接</button>
          <button type="button" class="minor" id="mo-work" aria-haspopup="dialog">${config.guided ? '本阶工作量' : '全库工作量'}</button>
        </div>
      </div>`;

    const el = id => host.querySelector('#mo-' + id);
    const canvas = el('canvas'), seek = el('seek'), play = el('play'), time = el('time');
    let duration = span();
    let last = null;
    let viewportWidth, viewportHeight;
    function fit() {
      viewportWidth = window.innerWidth;
      viewportHeight = window.innerHeight;
      canvas.width = canvas.clientWidth || 320;
      canvas.height = canvas.clientHeight || 240;
    }
    function draw() {
      const tick = Math.round(state.phase * duration);
      seek.value = tick;
      const fieldMode=field && state.wheelField;
      time.textContent = fieldMode ? (tick===duration ? '火场结束' : '火场剩余 '+((duration-tick)/A.Hz).toFixed(2)+' 秒') :
        `${tick} / ${duration} 步`;
      seek.setAttribute('aria-valuetext', time.textContent);
      if (staged || wheel)
        A.preview(canvas,motion.id,state.phase,staged ? state.blazeStage : 1,{
          reducedFx:!!ui.reducedFx,fieldAge:fieldMode ? tick : undefined
        });
      else window.Arena.preview(canvas, motion.id, state.phase);
    }
    function setPlaying(playing) {
      state.playing = playing;
      last = null;
      play.innerHTML = icon(playing ? 'pause' : 'play');
      play.title = playing ? '暂停预览' : '播放预览';
      play.setAttribute('aria-label', play.title);
    }
    function choose(id) {
      state.id = id;
      state.wheelField = false;
      if (state.playing) state.phase = 0;
      ui.refresh();
    }
    function picker(label,rows) {
      ui.tune(label, container => {
        container.innerHTML = '<div class="mo-options"></div>';
        const options = container.firstElementChild;
        window.ArenaPages(options,{label:'动作', rows, describe:describeMotion,
          render:items => items.map(m => `<button class="minor" type="button" data-mo-id="${esc(m.id)}"
            aria-pressed="${m === motion}">${esc(m.name)} · ${esc(m.code)}</button>`).join('')
        });
        options.onclick = event => {
          const id = event.target.closest('[data-mo-id]')?.dataset.moId;
          if (!id) return;
          state.id = id;
          state.wheelField = false;
          if (state.playing) state.phase = 0;
          ui.closeTune();
        };
      });
    }
    if (large) el('select').onclick = () => picker('选择动作',motions);
    else el('select').onchange = event => choose(event.target.value);
    if (staged || field) {
      const cuts=host.querySelectorAll(staged?'[data-mo-cut]':'[data-mo-wheel]');
      const title=()=>staged ? cutNames[state.blazeStage-1] : wheelNames[+state.wheelField];
      const label=()=>canvas.setAttribute('aria-label',motion.name+' · '+title()+'单独预览');
      label();
      for (const cut of cuts) cut.onclick=()=>{
        if (staged) state.blazeStage=Number(cut.dataset.moCut);
        else state.wheelField=cut.dataset.moWheel==='field';
        for (const button of cuts) button.setAttribute('aria-pressed',String(button===cut));
        duration=span();
        seek.max=duration;
        state.phase=0;
        last=null;
        label();
        draw();
      };
    }
    if (shared.length > 6) el('shared').onclick = () => picker('共用姿势',shared);
    el('prev').onclick = () => choose(motions[(index + motions.length - 1) % motions.length].id);
    el('next').onclick = () => choose(motions[(index + 1) % motions.length].id);
    for (const pick of host.querySelectorAll('[data-mo-id]')) {
      pick.onclick = () => { el('select').focus({ preventScroll: true }); choose(pick.dataset.moId); };
    }
    if (uses.length > 2) {
      el('paths').onclick = () => ui.tune(motion.name + ' · 全部用途', (container, tools) => showPaths(container, tools, motion, uses));
    }
    el('usage').onclick = () => ui.tune(motion.name + ' · ' + motion.code +
      (staged ? ' · '+cutNames[state.blazeStage-1] : ''), (container, tools) => provenance(container, tools, take()));
    el('work').onclick = () => ui.tune(body + (config.guided ? ' · 本阶工作量' : ' · 全库工作量'), workload);
    play.onclick = () => setPlaying(!state.playing);
    el('speed').onchange = event => { state.speed = Number(event.target.value); };
    canvas.classList.toggle('mo-flip', state.flip);
    el('flip').onclick = event => {
      state.flip = !state.flip;
      event.currentTarget.setAttribute('aria-pressed', String(state.flip));
      canvas.classList.toggle('mo-flip', state.flip);
    };
    function pauseAt(tick) {
      setPlaying(false);
      state.phase = tick / duration;
      draw();
    }
    seek.oninput = () => pauseAt(Number(seek.value));
    el('step').onclick = () => pauseAt((Number(seek.value) + 1) % (duration + 1));
    setPlaying(state.playing);
    fit();
    draw();
    ui.onFrame(now => {
      // A replay may change its loadout even while the solo viewer is paused.
      if (ui.game !== game || game.config !== config) return ui.refresh();
      if (window.innerWidth !== viewportWidth || window.innerHeight !== viewportHeight) {
        fit();
        draw();
      }
      if (!state.playing) return;
      const elapsed = last === null ? 0 : Math.max(0, now - last);
      last = now;
      if (elapsed) {
        state.phase = (state.phase + elapsed * state.speed * window.Arena.Hz / (1000 * duration)) % 1;
        draw();
      }
    });
  };
})();
