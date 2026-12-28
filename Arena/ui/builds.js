// Allocation drafts are independent of saves and tapes. Only confirmed rule-mode
// changes pass to the shell for live kit selection. Combat values stay projections.
(() => {
  'use strict';
  const A = window.Arena, {profile,choices,defaults,project,registry,passives} = A.builds;
  const axes = {CON:'体质',STR:'力量',SPD:'速度',SPI:'精神'};
  const main = {hp:'生命',phys:'物攻',epwr:'异能出力'};
  const extra = {stm:'体力',den:'致密度',mit:'物理减伤',dodge:'闪避潜力',res:'异质抗性',ecap:'能值上限',field:'领域半径'};
  const unit = {mit:'%',dodge:'%',res:'%',ecap:' EU',field:' m'};
  const status = {met:'条件满足',missing:'条件不足',unknown:'待核对'};
  const marks = {
    power:'M1 10H4V15H1ZM6 6H9V15H6ZM11 1H14V15H11ZM1 4H3V2H5V4H7V6H5V8H3V6H1Z',
    passive:'M6 1H10V3H12V5H14V7H16V9H14V11H12V13H10V15H6V13H4V11H2V9H0V7H2V5H4V3H6ZM6 5V7H4V9H6V11H10V9H12V7H10V5ZM7 7H9V9H7Z',
    speed:'M0 3H4V5H6V7H8V9H6V11H4V13H0V11H2V9H4V7H2V5H0ZM8 3H12V5H14V7H16V9H14V11H12V13H8V11H10V9H12V7H10V5H8Z',
    body:'M1 3H6V1H10V3H15V10H13V12H11V14H9V16H7V14H5V12H3V10H1ZM4 5V9H6V11H8V5Z',
    energy:'M8 0H14V2H12V4H10V6H15V8H13V10H11V12H9V14H7V16H4V13H6V10H1V8H3V6H5V4H7V2H8Z',
    'PASSIVE-SPACE-00':'M0 5H3V3H6V1H10V3H13V5H16V11H13V13H10V15H6V13H3V11H0ZM3 7V10H6V12H7V8H5V7ZM9 8V12H10V10H13V7H11V8ZM6 4V6H10V4Z',
    'PT-BODY-POISE':'M7 0H9V4H13V7H16V9H13V12H9V16H7V12H3V9H0V7H3V4H7ZM6 6V10H10V6Z',
    'PT-ATTACH':'M2 1H5V3H7V7H10V4H13V6H15V11H13V14H10V16H6V14H3V12H1V8H3V5H2ZM6 10V13H10V9H8V10Z',
    'PT-TRAIT-EM':'M0 3H4V5H6V7H10V5H12V3H16V7H14V9H11V11H13V14H10V12H6V14H3V11H5V9H2V7H0ZM7 0H9V4H7Z',
    'PT-SYNERGY-COMP':'M2 1H7V3H9V6H7V4H3V8H6V10H2V8H0V3H2ZM9 6H14V8H16V13H14V15H9V13H7V10H9V12H13V8H9ZM5 5H7V7H9V9H11V11H9V9H7V7H5Z',
    'PT-TRAIT-APEX':'M0 3H3V6H5V4H7V1H9V4H11V6H13V3H16V8H14V12H2V8H0ZM2 13H14V15H2Z'
  };
  marks['PT-BODY-TANK'] = marks.body;
  marks['PT-TRAIT-GALE'] = marks.speed;
  const mark = id => `<svg class="build-mark" viewBox="0 0 16 16" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${marks[id] || marks.passive}"/></svg>`;
  const key = (tier,mode) => 'zw.arena.build.v1.' + mode + '.K' + tier;
  const samples = new Map(registry.flat().map(row => [row.id,row]));
  const blank = tier => ({build:defaults(tier),pins:new Set()});

  function read(tier,mode) {
    try {
      const value = JSON.parse(localStorage.getItem(key(tier,mode)));
      if (value?.build?.tier === tier && Array.isArray(value.pins)) {
        const {level,counts} = value.build;
        const build = {tier,level,counts};
        project(build); // Validate level, allowed directions, integers and shared budget.
        const pins = new Set(mode==='free' ? value.pins.filter(id => samples.has(id)) : []);
        return {build,pins};
      }
    } catch { /* A blocked or malformed entry affects this tier alone. */ }
    return blank(tier);
  }

  function create({root,ui}) {
    const esc = ui.escape, drafts = new Map();
    const live = () => ui.game.config.tier, mode = () => ui.game.config.mode;
    const rules = () => mode()==='growth';
    function plan(tier,scope) {
      const id = key(tier,scope);
      if (!drafts.has(id)) drafts.set(id,read(tier,scope));
      return drafts.get(id);
    }
    const buildFor = (tier,scope=mode()) => plan(tier,scope).build;
    const current = () => plan(live(),mode());
    const currentBuild = () => current().build;
    function selectedRows({build,pins}) {
      if (rules()) return A.builds.autoPassives(build,ui.game.config);
      return [...pins].map(id => samples.get(id));
    }
    const panes = {power:'战力',passive:'被动'};
    // Keep the launching controls mounted so dialog dismissal can restore focus.
    root.innerHTML = Object.entries(panes).map(([id,name]) =>
      `<div class="build-pane plate" data-build-pane="${id}">
        <button type="button" data-build-open="${id}" aria-haspopup="dialog" aria-controls="tuning">
          <span class="build-heading">${mark(id)}${name}<small></small></span>
          <span id="build-${id}-summary" class="build-summary"></span>
        </button>
        <button type="button" data-build-fold="${id}" aria-controls="build-${id}-summary" aria-expanded="true"
          title="收起${name}" aria-label="收起${name}">${ui.icon('up')}</button>
      </div>`).join('');
    const find = selector => root.querySelector(selector);
    function fold(button,collapsed) {
      const id = button.dataset.buildFold, text = (collapsed ? '展开' : '收起') + panes[id];
      button.setAttribute('aria-expanded',String(!collapsed));
      button.setAttribute('aria-label',text);
      button.title = text;
      find('#build-' + id + '-summary').hidden = collapsed;
    }
    function close() {
      const button = root.querySelector('[data-build-fold][data-expanded-by-user]');
      if (!button || !button.getClientRects().length) return false;
      delete button.dataset.expandedByUser;
      fold(button,true);
      return true;
    }
    function openEditor(tab,sample) {
      if (ui.watching) return false;
      const view = {tab,source:sample?.tier ?? live()};
      let card;
      ui.tune('战力与被动 · 试算', host => {
        mount(host,view,sample);
        if (sample) card = host.querySelector('[data-build-pin="'+sample.id+'"]')?.closest('.build-card');
      });
      // tune() has now shown the dialog and reset its scroll position.
      if (card) {
        card.querySelector('details').open = true;
        card.querySelector('summary').focus({preventScroll:true});
        card.scrollIntoView({block:'nearest'});
      }
      return true;
    }
    function openPassive(id) {
      const sample = samples.get(id);
      return !!sample && openEditor('passive',sample);
    }
    function openProfile(tier) {
      if (ui.watching || !Number.isInteger(tier) || !profile.tiers[tier]) return false;
      const sample = A.shelf.find('profile',profile.id+'.K'+tier);
      if (!sample) return false;
      ui.tune(sample.name,host => mount(host,{tab:'profile',source:tier},sample));
      return true;
    }
    root.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || ui.watching) return;
      const tab = button.dataset.buildOpen;
      if (tab) openEditor(tab);
      else {
        const collapse = button.getAttribute('aria-expanded') === 'true';
        button.toggleAttribute('data-expanded-by-user',!collapse);
        fold(button,collapse);
      }
    });

    function render() {
      root.hidden = ui.watching || !!ui.trial;
      if (root.hidden) return;
      const draft = current(), {build} = draft, p = project(build);
      const selected = selectedRows(draft);
      const stage = 'K' + p.tier + ' 试算';
      const power = find('[data-build-open="power"]'), passive = find('[data-build-open="passive"]');
      power.title = `${stage} · Lv.${p.level} · 可选 ${p.remaining} 次 · 打开战力加点`;
      power.querySelector('small').textContent = stage;
      power.querySelector('.build-summary').innerHTML =
        `<span class="build-meter">${choices.map(({id,name}) =>
          `<span data-direction="${id}">${name} <b>${build.counts[id]}</b><i style="--fill:${100*build.counts[id]/(p.budget||1)}%"></i></span>`).join('')}</span>
         <span class="build-values">${Object.entries(main).map(([id,name]) =>
           `<span>${name}<b>${p[id]}</b></span>`).join('')}</span>`;
      passive.title = `K${p.tier} · 被动样板 · 已选 ${selected.length} · 未接入实战`;
      passive.querySelector('small').textContent = '样板 ' + selected.length;
      passive.querySelector('.build-summary').innerHTML = selected.length ? selected.slice(0,3).map(row =>
        `<span class="build-pin" data-track="${row.track}" title="${esc(row.condition)}">
          ${mark(row.bind)}<b>K${row.tier}</b>${esc(row.name)}</span>`).join('') +
        (selected.length>3 ? `<span class="build-others">另有 ${selected.length-3} 项</span>` : '') :
        `<span class="build-invite">${rules() ? '查看达成条件' : '＋ 挑选被动'}</span>`;
    }

    function mount(host,view,sample) {
      let {tab,source} = view;
      if (rules() && !sample) source = live();
      // Cross-tier links in rules mode are references only. Never inspect a
      // different stage using the current character's equipment or abilities.
      const reference = () => rules() && tab==='passive' && source!==live();
      const editor = document.createElement('div');
      editor.className = 'build-editor';
      editor.dataset.profile = profile.id;
      editor.dataset.status = profile.status;
      host.append(editor);
      const get = selector => editor.querySelector(selector);
      const focus = id => get('[data-focus="' + id + '"]')?.focus({preventScroll:true});
      const notify = text => {get('.build-note').textContent = text;};
      const levels = Array.from({length:profile.maxLevel},(_,i) => i+1);

      function powerView(build) {
        return `<div class="build-controls">
          <label>等级 <select data-build-level data-focus="build-level" ${build.tier ? '' : 'disabled'}>
            ${levels.map(n => `<option value="${n}" ${n===build.level ? 'selected' : ''}>Lv.${n}</option>`).join('')}
          </select></label>
          <span data-build-budget role="status"></span>
        </div>
        <div class="build-rows">${choices.map(({id,name}) =>
          `<div data-direction="${id}">
            <b>${mark(id)}${name}</b>
            <input type="range" min="0" step="1" data-build-range="${id}" data-focus="range-${id}" aria-label="${name}升级次数">
            <button type="button" data-build-sub="${id}" data-focus="sub-${id}" aria-label="减少一次${name}">${ui.icon('minus')}</button>
            <output data-count="${id}"></output>
            <button type="button" data-build-add="${id}" data-focus="add-${id}" aria-label="增加一次${name}">${ui.icon('plus')}</button>
          </div>`).join('')}</div>
        <p class="build-caption">${build.tier ? '每次选一个方向，' + profile.pointsPerChoice + ' 点一起分配。' : 'K0 是普通人起点，切换到 K1 可试加点。'}</p>
        ${rules() ? '<p data-build-advice></p>' : ''}` + projectionView(rules());
      }
      function projectionView(withPolicy) {
        const model = A.shelf?.find('profile',profile.id);
        const policy = withPolicy && A.shelf?.find('policy',A.builds.trial.id);
        const sources = [model,policy].filter(Boolean).map(item => esc(item.name));
        return `<div class="build-results" data-build-results></div>
        <div class="build-axes" data-build-axes></div>
        <details class="build-more">
          <summary data-focus="build-more">更多指标</summary><div data-build-extra></div>
          ${withPolicy ? '<div data-build-weights></div>' : ''}
          <p class="build-caption">同阶同级对比，未选的次数只计自然成长。融能与亲和按零计算。</p>
          ${sources.length ? `<p class="build-caption">样板来源 · ${sources.join(' / ')}</p>` : ''}
        </details>`;
      }
      function showWeights() {
        const output = get('[data-build-weights]');
        if (!output) return;
        const {slots,weights} = ui.game.config;
        const rows = A.catalog.abilities.filter(a => slots.includes(a.id) && a.outcomes.length>1);
        output.innerHTML = rows.map(a => {
          if (a.outcomes.length > 12)
            return `<p>${esc(a.name)} · 共 ${a.outcomes.length} 招，在「招式 → 查看」逐项核对概率。</p>`;
          const list = a.outcomes.map(id => esc(A.outcomeById(id).name)+' '+weights[id]);
          return `<p>${esc(a.name)}权重 · ${list.join(' / ')}</p>`;
        }).join('');
      }
      function updatePower(build=currentBuild()) {
        const p = project(build);
        if (rules()) {
          const {reasons} = A.builds.recommend(build,ui.game.config);
          get('[data-build-advice]').textContent = '自动配招 · ' + reasons.join('。');
        }
        const level = get('[data-build-level]');
        for (const option of level.options) option.disabled = Number(option.value) <= p.spent;
        const budget = get('[data-build-budget]');
        budget.innerHTML = `已选 ${p.spent} 次 · <b>剩 ${p.remaining} 次</b>`;
        budget.title = '已投入 '+p.points+' 点';
        for (const {id} of choices) {
          const count = build.counts[id], row = get('.build-rows [data-direction="'+id+'"]');
          const slider = row.querySelector('input');
          slider.max = count + p.remaining;
          slider.value = count;
          slider.disabled = !Number(slider.max);
          row.querySelector('[data-build-sub]').disabled = !count;
          row.querySelector('[data-build-add]').disabled = !p.remaining;
          row.querySelector('output').textContent = count;
        }
        updateProjection(p);
      }
      function updateProjection(p) {
        const base = project({...defaults(p.tier),level:p.level});
        get('[data-build-results]').innerHTML = Object.entries(main).map(([id,name]) => {
          const gain = Math.round((p[id] - base[id]) * 100) / 100;
          return `<span>${name}<b>${p[id]}</b><small title="相比同阶同级未加点">+${gain}</small></span>`;
        }).join('');
        get('[data-build-axes]').innerHTML = Object.entries(axes).map(([id,name]) =>
          `<span>${name}<b>${p.axes[id]}</b></span>`).join('');
        get('[data-build-extra]').innerHTML = Object.entries(extra).map(([id,name]) =>
          `<span>${name}<b>${p[id]}${unit[id] || ''}</b></span>`).join('');
      }

      // A shelf projection can point to any stage. Its read-only numbers use
      // that stage's own draft, without switching stages or applying its policy.
      if (tab==='profile') {
        const build = buildFor(source), p = project(build);
        editor.dataset.profile = sample.key;
        editor.innerHTML = `<div class="build-switch">
            <b>${rules() ? '规则' : '创造'}模式 · Lv.${p.level}</b><span class="build-caption">K${source} 方案 · 只读</span>
          </div>
          <div class="build-meter">${choices.map(({id,name}) =>
            `<span data-direction="${id}">${name} ${build.counts[id]} 次</span>`).join('')}</div>
          ${projectionView(false)}
          <p class="build-caption">${esc(sample.description)}</p>`;
        updateProjection(p);
        return;
      }

      function pinList(pins) {
        if (!pins.size) return '';
        return [...pins].map(id => {
          const row = samples.get(id);
          return `<button type="button" data-build-remove="${id}" aria-label="移除 K${row.tier} ${esc(row.name)}">
            K${row.tier} ${esc(row.name)} ${ui.icon('close')}</button>`;
        }).join('') + '<button type="button" data-build-clear>清空已选</button>';
      }
      function conditionLabel(state,selected) {
        if (!selected) return status[state];
        if (rules()) return status[state]+' · 已匹配';
        return state==='met' ? status[state] : '创造模式 · 免条件';
      }
      function passiveView(draft) {
        const viewOnly = reference();
        const idea = A.intent?.find(row=>row.id==='earth')?.wishes?.find(w=>w.id==='stone-limb');
        const rows = viewOnly ? [sample] : passives(buildFor(source),ui.game.config);
        const selected = new Set(viewOnly ? [] : selectedRows(draft).map(row => row.id));
        return (viewOnly ? '<p class="build-caption">仅查看条件，样板效果未接入实战。</p>' :
          rules() ? `<p class="build-caption">已自动匹配 ${selected.size} 项，样板效果未接入实战。</p>` :
          `<div class="build-switch">
            <b>已选 · K${draft.build.tier} 方案</b>
            <button type="button" data-build-change-plan>更换方案</button>
          </div>
          <div class="build-pins">${pinList(draft.pins)}</div>`) + '<div class="build-options">' +
          ['常规','空间'].map(track => {
            const group = rows.filter(r => r.track === track);
            if (!group.length) return '';
            return `<section class="build-track" data-track="${track}">
              <h3>${track==='空间' ? '空间 · 独立' : '常规'}</h3>
              ${group.map(row => `<article class="build-card" data-state="${row.status || 'unknown'}">
                <button type="button" data-build-pin="${esc(row.id)}" data-focus="pin-${esc(row.id)}" aria-pressed="${selected.has(row.id)}"
                  ${rules() ? 'disabled' : ''}>
                  <span class="build-token">${mark(row.bind)}</span>
                  <span><b>${esc(row.name)}</b><small>${esc(row.effect)}</small></span>
                  <span class="build-check">${ui.icon('check')}</span>
                </button>
                <details>
                  <summary data-focus="condition-${esc(row.id)}">${viewOnly ? '触发条件' : conditionLabel(row.status,selected.has(row.id))}</summary>
                  <p>${esc(row.condition)}</p>
                  ${viewOnly ? '' : `<small>${status[row.status]} · ${esc(row.reason)}</small>`}
                  <span class="build-caption">K${row.tier} 样板 · ${esc(row.evidence)}</span>
                </details>
              </article>`).join('')}
            </section>`;
          }).join('') + '</div>' + (viewOnly || !idea ? '' :
            `<details class="build-caption"><summary data-focus="earth-passive-idea">土石 · ${esc(idea.title)} · 未实装</summary>
              <p>${esc(idea.text)}</p></details>`);
      }

      function tierControls(tier) {
        if (reference()) return `<div class="build-switch">
          <b>K${source} 样板 · 只读</b><button type="button" data-build-return>返回 K${tier} 被动</button>
        </div>`;
        if (rules() && tab==='passive') return `<div class="build-switch">
          <b>规则模式 · K${tier}</b><span class="build-caption">随角色阶位自动匹配</span>
        </div>`;
        // A single stage selector per tab. Browsing a passive source only
        // changes the cards on offer, never the plan that receives the pins.
        const browsing = tab==='passive';
        const label = browsing ? '样板来源' : '角色阶位';
        const action = browsing ? 'source' : 'tier';
        const selected = browsing ? source : tier;
        return `<div class="build-switch">
          ${browsing ? '<b>样板来源</b><span class="build-caption">可跨阶混选，效果未接入实战。</span>' :
            `<b>角色阶位 · K${tier}</b><span class="build-caption">切换后立即生效，各阶独立加点。</span>`}
        </div>
        <div class="build-tiers" role="group" aria-label="${label}">
          ${profile.tiers.map((_,i) => `<button type="button" class="choice" data-build-${action}="${i}"
            data-focus="${action}-${i}" aria-pressed="${i===selected}">K${i}</button>`).join('')}
        </div>`;
      }

      function draw() {
        Object.assign(view,{tab,source});
        const draft = current(), {tier} = draft.build;
        editor.innerHTML = `<div class="build-tabs">
          ${[['power','战力加点'],['passive','被动样板']].map(([id,name]) =>
            `<button type="button" class="choice" data-build-tab="${id}" data-focus="tab-${id}" aria-pressed="${tab===id}">${mark(id)}${name}</button>`).join('')}
        </div>
        ${tierControls(tier)}
        ${tab==='power' ? powerView(draft.build) : passiveView(draft)}
        <div class="build-footer" ${reference() ? 'hidden' : ''}>
          <p class="build-note" role="status">${rules() ? '加点自动配招，面板数值只作试算。' : '加点与被动仅供试算。'}</p>
          <button type="button" class="minor" data-build-reset data-focus="build-reset" title="清除 K${tier} 的加点、样板与本机记录">重置本阶</button>
          <button type="button" class="primary" data-build-save data-focus="build-save" title="只在本机记住 K${tier} 的加点与样板">记住本阶</button>
        </div>`;
        if (tab==='power') {updatePower();showWeights();}
      }

      function apply() {
        if (rules()) {
          ui.onBuildChange(currentBuild());
          showWeights();
          const slots = ui.game.config.slots.map(id => A.skillLibrary?.ability(id)?.name ||
            A.catalog.abilities.find(a => a.id===id)?.name || '空位');
          notify('自动配招 · '+slots.join(' / '));
        } else notify('仅在本页试算，记住本阶可保留。');
        render();
      }
      function changeCount(id,value,commit) {
        const {build} = current();
        const max = build.counts[id] + project(build).remaining;
        if (!Number.isInteger(value) || value<0 || value>max) return;
        // A cancelled drag (for example Esc while held) must leave the applied
        // loadout and its allocation in sync. Only release commits the slider.
        if (!commit) {
          updatePower({...build,counts:{...build.counts,[id]:value}});
          return;
        }
        build.counts[id] = value;
        updatePower();
        apply();
      }
      editor.addEventListener('input',({target}) => {
        if (ui.watching) return;
        if (target.hasAttribute('data-build-range')) changeCount(target.dataset.buildRange,Number(target.value),false);
      });
      editor.addEventListener('change',({target}) => {
        if (ui.watching) return;
        if (target.hasAttribute('data-build-level')) {
          currentBuild().level = Number(target.value);
          updatePower();
          apply();
        } else if (target.hasAttribute('data-build-range')) changeCount(target.dataset.buildRange,Number(target.value),true);
      });
      editor.addEventListener('click',event => {
        const button = event.target.closest('button');
        if (!button || ui.watching) return;
        const d = button.dataset, {build,pins} = current(), tier = build.tier;
        if (d.buildAdd || d.buildSub) {
          const id = d.buildAdd || d.buildSub;
          changeCount(id,build.counts[id]+(d.buildAdd ? 1 : -1),true);
          if (button.disabled) focus('range-'+id);
          return;
        }
        if (d.buildPin || d.buildRemove || d.buildClear !== undefined) {
          if (rules()) return;
          if (d.buildRemove) pins.delete(d.buildRemove);
          else if (d.buildClear !== undefined) pins.clear();
          else if (pins.has(d.buildPin)) pins.delete(d.buildPin);
          else pins.add(d.buildPin);
          for (const card of editor.querySelectorAll('[data-build-pin]')) {
            const selected = pins.has(card.dataset.buildPin);
            card.setAttribute('aria-pressed',String(selected));
            const row = card.closest('.build-card');
            row.querySelector('summary').textContent = conditionLabel(row.dataset.state,selected);
          }
          get('.build-pins').innerHTML = pinList(pins);
          if (!d.buildPin) focus('source-'+source);
          notify('K'+tier+' · 已选 '+pins.size+' 项，效果未接入实战。');
          render();
          return;
        }
        if (d.buildSave !== undefined) {
          try {
            localStorage.setItem(key(tier,mode()),JSON.stringify({build,pins:[...pins]}));
            notify('已在本机记住 K'+tier+(rules() ? ' 的加点。' : ' 的加点与样板。'));
          } catch { notify('无法写入本机，试算仅在本页有效。'); }
          return;
        }
        let message;
        if (d.buildReset !== undefined) {
          const id = key(tier,mode());
          drafts.set(id,blank(tier));
          apply();
          try {
            localStorage.removeItem(id);
            message = '已重置 K'+tier+' 的加点与样板。';
          } catch { message = '本页已重置，无法清除本机记录。'; }
        } else if (d.buildTab) {
          tab = d.buildTab;
          if (rules()) source = live();
        }
        else if (d.buildReturn !== undefined) source = live();
        else if (!rules() && d.buildSource !== undefined) source = Number(d.buildSource);
        else if (!rules() && d.buildChangePlan !== undefined) tab = 'power';
        else if (d.buildTier !== undefined) {
          const next = Number(d.buildTier);
          if (next !== live()) {
            view.source = next;
            ui.setPlayerTier(next);
          }
          return;
        }
        else return;
        draw();
        render();
        focus(d.focus || (rules() ? 'tab-'+tab : 'tier-'+currentBuild().tier));
        if (message) notify(message);
      });
      draw();
    }
    return {render,close,currentBuild,buildFor,openPassive,openProfile};
  }
  A.buildPanel = Object.freeze({create});
})();
