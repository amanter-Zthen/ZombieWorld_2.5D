/* The browser owns presentation time and devices. Only game commands enter a take. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id), A = window.Arena;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, ch =>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  const icon = window.ArenaIcon, glyph = id => '<span class="icon">'+icon(id)+'</span>';
  const panels = {skills:'招式',motions:'动作',scene:'场景',cheats:'试验',records:'记录',shelf:'样板'};
  const order = Object.keys(panels), stage = byId('stage'), modal = byId('tuning');
  const owner = byId('arena'), body = byId('panelBody'), tuneBody = byId('tuneBody');
  const tierBody=byId('tierBody'), tierFoot=byId('tierFoot');
  const immersion=byId('immersion');
  const tierMobile=matchMedia('(max-width:600px),(max-width:920px) and (orientation:portrait)');
  const tiersCoverStreet=()=>tierMobile.matches && owner.classList.contains('tier-selecting');
  const arrows = ['←','↓','→'], moves = ['KeyW','KeyA','KeyS','KeyD'];
  const skills = {Digit1:0,Digit2:1,Digit3:2,ArrowLeft:0,ArrowDown:1,ArrowRight:2,Numpad1:0,Numpad2:1,Numpad3:2};
  const bindings = new Map(), stamps = [0,0,0];
  const storageKey = 'zw.arena.kit.v1', focusKey = 'zw.arena.focus.v1';
  const playerTiers = byId('playerTiers'), focusToggle = byId('focusToggle');
  const tierCaption = playerTiers.querySelector(':scope > span');
  const offerPanel = byId('comboOffer'), offerKeys = byId('offerKeys'), offerTime = byId('offerTime');
  const gauge = byId('offerGauge'), gaugeBar = gauge.firstElementChild;
  const guidedRoutes = () => window.ArenaRecipes({mode:'free',guided:true,tier:5}).builtIns;
  const seed = () => Math.floor(Math.random()*4294967296);
  const kit = ({slots,weights,routes,learnedRoutes}) => ({slots,weights,routes,learnedRoutes});
  const creativeDefaults = A.settings(null,{mode:'free',guided:true});
  // The v1 reader accepts both old full switch maps and sparse overrides.
  // Keep the full in-memory kit for undo and for switching between modes.
  const storedKit = config => JSON.stringify({
    slots:config.slots, weights:config.weights, routes:A.routeChanges(creativeDefaults,config),
    learnedRoutes:config.learnedRoutes && Object.fromEntries(
      Object.entries(config.learnedRoutes).filter(([,on])=>!on))
  });
  let config, storageOk = true, focusEnabled = true;
  try { focusEnabled = localStorage.getItem(focusKey) !== 'off'; }
  catch { /* The default applies even when browser storage is blocked. */ }
  try { config = kit(JSON.parse(localStorage.getItem(storageKey) || '{}')); }
  catch { storageOk = false; }
  const live = A.create({config:{...config,mode:'free',guided:true,focus:focusEnabled},seed:seed()});
  let rememberedKit = storedKit(live.config);
  // A session retains two independent profiles. Only the creative kit is
  // automatically remembered between launches. Rule edits are trial inputs.
  const profiles={free:live.config,growth:A.defaults('growth')};
  let game = live, speed = 1, debug = false, watching = false, finished = false;
  let panel = '', last = 'skills', frameHook = null, tuning = null, placement = null, drag = null;
  let immersive=false;
  let elapsed = 0, previous = 0, noticeTimer, pendingField, fieldError = A.fieldError || '';
  let lastKit, dock = [], cachedMap, width = 0, height = 0, scale = 1, backdropDirty = true;
  let highlighted, lastDraw, keyboardNavigation=false, lastPractice, dockCombo='';
  // Only legacy playback may replace the labels on the three live slots.
  const practiceKit = () => watching && game.state.practiceId ? A.practice?.find(game.state.practiceId) : null;
  let picking, browsing=false, undo=null, tierSlot;
  let cue=null, routeRevision='', routeSummary='', routeError='';
  let trial=null, previousTrial, nextTrial, steppingPage;
  const traces=new WeakMap();
  const bladePreview=plan=>A.trialDelivery?.stateFor?.(plan?.path[0])?.field==='saber';
  const focusStage = () => stage.focus({preventScroll:true});
  const ui = window.ArenaUI = {
    get game(){return game;}, get paused(){return game.state.paused;}, get speed(){return speed;},
    get reloadConfig(){return live.config;}, get trial(){return trial?.plan || null;}, beginTrial,endTrial,
    trialPage:0, trialGroup:'all', trialBatch, trialKeys,
    get debug(){return debug;}, get watching(){return watching;}, get panel(){return immersive?'':panel;},
    onFrame(fn){frameHook=fn;}, highlightTarget(id){highlighted=id;}, escape,icon,open,close,refresh,notify,configure,reset,
    defaultPick(fn){picking=fn;}, setPlacement,setTools,resetTools,step,tune,closeTune,play,leaveReplay,focusStage,
    openTiers,tierFoot,tryKit,switchMode,setPlayerTier,toggleFocus,configureRules,onBuildChange,previewKit,previewRules,sampleAction,inspectSample,
    get guidedRoutes(){return guidedRoutes();},
    get tierSlot(){return tierSlot;},
    openReview(id,view){return window.ArenaReview?.(ui,id,view);},
    openRules(){open('cheats');byId('tool-tune').click();},
    openPower(){byId('build-panel').querySelector('[data-build-open="power"]').click();},
    get ruleConfig(){return profiles.growth;}
  };
  const records = window.ArenaRecords(ui);
  const buildPanel = A.buildPanel.create({root:byId('build-panel'),ui});
  profiles.growth=previewRules().config;
  const buttons = [];
  for (const id of order) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.panel = id;
    button.setAttribute('aria-controls','drawer');
    button.setAttribute('aria-expanded','false');
    button.title = id==='shelf' ? A.shelf.title : panels[id];
    button.innerHTML = glyph(id)+'<span>'+panels[id]+'</span>';
    button.onclick = () => panel===id ? close() : open(id);
    byId('tabs').append(button);
    buttons.push(button);
  }
  byId('closePanel').querySelector('.icon').innerHTML = icon('close');
  byId('dismissTune').querySelector('.icon').innerHTML = icon('close');
  byId('restart').innerHTML = icon('restart');
  byId('prevPanel').insertAdjacentHTML('afterbegin',glyph('up'));
  byId('nextPanel').insertAdjacentHTML('afterbegin',glyph('down'));
  byId('prevPanel').onclick = () => rotate(-1);
  byId('nextPanel').onclick = () => rotate(1);
  byId('togglePanel').onclick = () => panel ? close() : open(last);
  byId('closePanel').onclick = close;
  immersion.onclick=toggleImmersion;
  byId('backTier').innerHTML = glyph('left')+'返回招式';
  byId('backTier').onclick = () => closeTune();
  byId('dismissTune').onclick = closeTune;
  byId('mapButton').onclick = () => open('scene');
  byId('trialCue').onclick = clearCue;
  byId('trialSwitch').onclick = () => {
    if(trial) {ui.trialGroup=trial.group;ui.trialPage=trial.page;}
    open('skills');
  };
  byId('endTrial').onclick = endTrial;
  A.builds.profile.tiers.forEach((_,tier)=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.playerTier=tier;
    button.textContent='K'+tier;
    button.onclick=()=>setPlayerTier(tier);
    playerTiers.append(button);
  });
  const tierButtons=[...playerTiers.querySelectorAll('button')];
  focusToggle.onclick=toggleFocus;
  for(const button of byId('playModes').children) button.onclick=()=>switchMode(button.dataset.mode);
  byId('overrides').onclick = () => open('cheats');
  byId('recoverKit').onclick = () => configure(kit(creativeDefaults),'已恢复基础体术');
  byId('undoKit').onclick = () => {
    if(!undo || watching || trial) return;
    const prior=undo;
    undo=null;
    configure(prior,'已恢复原配招与成长设置');
    focusStage();
  };
  byId('cancelPlacement').onclick = () => setPlacement(null);
  byId('restart').onclick = () => {reset();focusStage();};
  byId('pause').onclick = byId('resume').onclick = togglePause;
  byId('take').onclick = () => watching ? leaveReplay() : records.capture();
  modal.addEventListener('cancel',e => {e.preventDefault();closeTune();});
  modal.addEventListener('click',e => {
    if(e.target!==modal) return;
    const r = modal.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) closeTune();
  });

  function notify(message) {
    window.clearTimeout(noticeTimer);
    byId('notice').hidden=true;
    byId('tuneStatus').hidden=true;
    const target = byId(modal.open?'tuneStatus':'notice');
    target.textContent = message;
    target.hidden = !message;
    noticeTimer = window.setTimeout(() => {target.hidden=true;},2300);
  }
  function rememberFocus(root) {
    const el = document.activeElement;
    if (!root.contains(el)) return null;
    if(el.id) return {id:el.id};
    if(el.dataset.focus) return {focus:el.dataset.focus};
    return {index:[...root.querySelectorAll('button,input,select,summary')].indexOf(el)};
  }
  function restoreFocus(root,key) {
    if(!key) return;
    let el;
    if(key.id) el = byId(key.id);
    else if(key.focus) el = [...root.querySelectorAll('[data-focus]')].find(n=>n.dataset.focus===key.focus);
    else el = root.querySelectorAll('button,input,select,summary')[key.index];
    if(el && root.contains(el)) el.focus({preventScroll:true});
  }
  function drawBody(root,render,keep) {
    const target = keep && rememberFocus(root);
    const scroll = keep ? root.scrollTop : 0;
    // Trial controls replace the ordinary loadout above the queue. Keep
    // the list in place even when the header changes height.
    const queue=keep && root===body && panel==='skills' && root.querySelector('.sk-pending');
    const offset=queue?.open ? queue.getBoundingClientRect().top-root.getBoundingClientRect().top : null;
    const folds=keep && root===body && new Set([...root.querySelectorAll('details[data-panel-fold][open]')]
      .map(el=>el.dataset.panelFold));
    root.replaceChildren();
    render(root,ui);
    if(folds?.size) for(const el of root.querySelectorAll('details[data-panel-fold]'))
      if(folds.has(el.dataset.panelFold)) el.open=true;
    const next=offset!==null && root.querySelector('.sk-pending');
    if(next?.open && offset<root.clientHeight)
      root.scrollTop+=next.getBoundingClientRect().top-root.getBoundingClientRect().top-offset;
    else root.scrollTop = scroll;
    if(keep) restoreFocus(root,target);
  }
  function sampleMotion(item) {
    const {kind,key}=item, {motions,abilities}=A.catalog;
    if(kind==='motion') return A.motionById(key);
    if(kind==='visual') return motions.find(m=>m.visualId===key);
    if(kind==='bridge') return motions.find(m=>m.bridges.includes(key));
    const outcome=kind==='ability' ? abilities.find(a=>a.id===key)?.outcomes[0] :
      kind==='route' ? A.routeById(key)?.outcome : key;
    return A.motionById(A.outcomeById(outcome)?.motionId);
  }
  function absorptionSample(item) {
    return item.kind==='profile' && item.key.startsWith('arena-same-element-v1') ||
      item.kind==='proposal' && item.key.startsWith('absorption.');
  }
  function sampleAction(item) {
    if(watching || trial) return '';
    if(item.archived || (item.kind==='preset' && item.key!=='kits.body')) return '';
    if(absorptionSample(item)) return '试算';
    if(item.kind==='policy') {
      const {key}=item;
      if(key.startsWith('tag:')) return game.state.targets.length ? '看标签' : '';
      if(key.startsWith('stage.')) return '看阶位';
      if(key.startsWith('choice.')) return '看加点';
      if(key.startsWith('pool.') || key==='weights') return '对照';
      if(key==='input') return '看时机';
      return key===A.builds.trial.id ? '看规则' : '';
    }
    if(item.kind==='profile' && item.tier!=null && !buildPanel.openProfile) return '';
    if(['motion','visual','effect','bridge'].includes(item.kind))
      return sampleMotion(item) ? '看动作' : '';
    return ({ability:'看招式',route:'看连招',outcome:'看招式',discipline:'看流派',proposal:'看提案',
      pair:'看组合',profile:'看战力',passive:'看被动',field:'看场景',preset:'看预设'})[item.kind] || '';
  }
  function spotlight(el) {
    if(!el) return;
    el.classList.add('sample-focus');
    el.scrollIntoView({block:'nearest'});
    el.focus({preventScroll:true});
    el.addEventListener('blur',()=>el.classList.remove('sample-focus'),{once:true});
  }
  function showWeights(item) {
    const reference=item.key==='weights' ? A.catalog.policy.weights : A.builds.trial.pools[item.key.slice(5)];
    tune(item.name,host=>{
      const families=A.catalog.abilities.filter(a=>a.outcomes.some(id=>Object.hasOwn(reference,id)));
      host.innerHTML='<p class="hint">各键内独立计算概率，仅对照当前权重。</p><div></div>';
      const output=host.lastElementChild;
      const rows=families.flatMap(family=>{
        const total=A.weightTotal(game.config,family.id);
        const base=family.outcomes.reduce((n,id)=>n+(reference[id] || 0),0);
        const share=(weight,sum)=>sum ? Math.round(1000*(weight || 0)/sum)/10+'%' : '停用';
        return family.outcomes.map(id=>({family,id,name:A.outcomeById(id).name,
          current:share(game.config.weights[id],total),sample:share(reference[id],base)}));
      });
      const render=list=>families.map(family=>{
        const lines=list.filter(row=>row.family===family).map(row=>
          '<tr><th scope="row">'+escape(row.name)+'</th><td>'+row.current+'</td><td>'+row.sample+'</td></tr>').join('');
        return lines && '<table class="sample-weights"><thead><tr><th>'+escape(family.name)+'</th>'+
          '<th>当前</th><th>样板</th></tr></thead><tbody>'+lines+'</tbody></table>';
      }).join('');
      if(rows.length>16) window.ArenaPages(output,{label:'招式',rows,render,describe:r=>r.id+' '+r.name});
      else output.innerHTML=render(rows);
    });
  }
  // Resolve the exact item against the live registry. Inspection never
  // activates a preset, changes the selected mode, or approves an entry.
  function inspectSample(sample) {
    if(watching || trial) return;
    const item=A.shelf.get(sample.id);
    if(!item) {notify('样板已更新，请重新选择');return;}
    closeTune(true);
    const {kind,key}=item;
    if(absorptionSample(item)) {
      const source=kind==='proposal' ? key.slice('absorption.'.length) : undefined;
      tune('吸收试算',host=>window.ArenaAbsorption(host,ui,source,item.tier));
      return;
    }
    if(kind==='passive') {buildPanel.openPassive(key);return;}
    if(kind==='profile') {
      if(item.tier!=null) buildPanel.openProfile(item.tier);
      else ui.openPower();
      return;
    }
    if(kind==='policy') {
      if(key.startsWith('tag:')) {
        open('scene');
        byId('tool-traits')?.click();
        spotlight(byId('tool-tag-'+A.catalog.tags.findIndex(t=>t.id===key)));
      } else if(key.startsWith('stage.')) {
        // The browser's tier buttons now set the actual player tier.
        tune(item.name,host=>{host.textContent=A.tierGuide.stages[item.tier];});
      } else if(key.startsWith('choice.')) {
        ui.openPower();
        spotlight(tuneBody.querySelector('[data-build-range="'+key.slice(7)+'"]'));
      } else if(key==='weights' || key.startsWith('pool.')) showWeights(item);
      else if(key==='input') {
        open('skills');
        body.querySelector('[data-timing]').click();
      } else ui.openRules();
      return;
    }
    if(kind==='field') {
      open('scene');
      const index=A.maps.findIndex(m=>m.id===key || key.endsWith('.'+m.id));
      spotlight(byId('tool-map-'+index));
      return;
    }
    if(kind==='preset') {
      const [group,id]=key.split('.');
      const index=A.presets[group]?.findIndex(preset=>preset.id===id);
      if(group==='kits') {
        open('skills');
        spotlight(body.querySelector('[data-kit="'+index+'"]'));
      } else {
        ui.openRules();
        spotlight(byId('tool-preset-'+index));
      }
      return;
    }
    if(['ability','outcome','route','discipline','proposal','pair'].includes(kind) &&
        window.ArenaTierTarget?.(game,item)) {
      open('skills');openTiers();return;
    }
    const motion=sampleMotion(item);
    if(motion && window.ArenaMotionTarget(game,motion.id)) {open('motions');return;}
    notify('此样板目前仅有说明');
  }
  function openTiers(slot) {
    if(panel!=='skills' || watching || trial) return;
    tierSlot=Number.isInteger(slot) && slot>=0 && slot<3 ? slot : undefined;
    releaseAll();
    browsing=true;
    owner.classList.add('tier-open');
    owner.classList.add('tier-selecting');
    body.hidden=true;
    byId('backTier').hidden=false;
    byId('tierView').hidden=false;
    byId('panelTitle').textContent='按阶选招';
    refresh(false);
    byId('backTier').focus({preventScroll:true});
  }
  function closeTiers(skipRefresh) {
    browsing=false;
    tierSlot=undefined;
    owner.classList.remove('tier-open');
    owner.classList.remove('tier-selecting');
    byId('backTier').hidden=true;
    byId('tierView').hidden=true;
    tierBody.replaceChildren();
    tierFoot.replaceChildren();
    body.hidden=false;
    byId('panelTitle').innerHTML=glyph('skills')+panels.skills;
    if(!skipRefresh) {
      refresh();
      body.querySelector('[data-tiers]')?.focus({preventScroll:true});
    }
  }
  // Keep shortcuts independent of the delivered order and numbers in 全部.
  const trialPageSize=10;
  const trialGroups=[
    {id:'wave04',label:'第四轮',order:[
      'budtrap','bramble','vinehook','heartwood','undertow','floe','sluice','fountain',
      'scree','keystone','outcrop','drumrock','relay','fulgur','flashpoint',
      'firebrand','firedance','emberwake','rivet','glint'
    ]},
    {id:'wave03',label:'第三轮',order:['seedwake','stormline','heelrift','forgepalm','backwash','giltfall','rime','spark']},
    {id:'contributions',label:'投稿改作',order:['emberwheel']},
    {id:'fire',label:'火系合招',order:['sunfall']}
  ];
  function trialPageFor(page,group) {
    const order=trialGroups.find(g=>g.id===group)?.order;
    const batch=A.trials?.batch?.({page:order?0:page,order});
    if(!batch) return;
    if(!order) return {...batch,group:'all',offset:batch.page*trialPageSize};
    // Explicit orders reserve slots for missing IDs. Compact just this
    // shortcut before paging so later submissions fill gaps on earlier pages.
    const rows=[...batch.items];
    for(let i=1;i<batch.pages;i++) rows.push(...A.trials.batch({page:i,order}).items);
    const submitted=rows.filter(row=>row.element || row.tier || row.revision);
    const total=submitted.length,pages=Math.ceil(total/trialPageSize);
    page=Number.isSafeInteger(page) ? Math.max(0,Math.min(page,pages-1)) : 0;
    const offset=page*trialPageSize;
    return {group,items:submitted.slice(offset,offset+trialPageSize),total,page,pages,offset};
  }
  function trialBatch(page=ui.trialPage) {
    let batch=steppingPage;
    if(!batch || batch.page!==page || batch.group!==ui.trialGroup) batch=trialPageFor(page,ui.trialGroup);
    if(!batch) return;
    if(!batch.total && batch.group!=='all') {
      ui.trialGroup='all';
      ui.trialPage=0;
      batch=trialPageFor(0,'all');
    }
    if(page===ui.trialPage) ui.trialPage=batch.page;
    const groups=[];
    if(batch.total) for(const {id,label} of trialGroups) {
      const total=id===batch.group ? batch.total : trialPageFor(0,id).total;
      if(total) groups.push({id,label:id==='wave04' ? label+' · '+total+'招' : label});
    }
    return {...batch,groups};
  }
  function canStepTrial(step) {
    return trial && !ui.paused && !tuning && !modal.open && !tiersCoverStreet() &&
      trial.index>=0 && trial.index+step>=0 && trial.index+step<trial.total;
  }
  // Browsing a different group leaves the current street's cursor intact.
  function adjacentTrial(step) {
    if(!canStepTrial(step)) return;
    let batch, skipped=0;
    for(let i=trial.index+step;i>=0 && i<trial.total;i+=step) {
      const page=Math.floor(i/trialPageSize);
      if(batch?.page!==page) batch=trialPageFor(page,trial.group);
      const row=batch.items[i-batch.offset];
      if(!row) break;
      if(row.errors.length) {skipped++;continue;}
      // Reuse the freshly checked page for this synchronous drawer redraw.
      // The next press or refresh must inspect the current submissions again.
      steppingPage=batch;
      try {
        if(beginTrial(row.familyId,row.branchId,undefined,batch) && skipped)
          notify('跳过 '+skipped+' 项待修正招式 · 请按 '+trialKeys());
      } finally {steppingPage=null;}
      return;
    }
    notify('此方向暂无可试招式');
  }
  function trialArrow(step) {
    const button=document.createElement('button');
    const label=step<0?'上一招':'下一招', shortcut=step<0?'[':']';
    button.type='button';
    button.dataset.trialStep=step;
    button.title=label+'（'+shortcut+'）';
    button.setAttribute('aria-label',label);
    button.setAttribute('aria-keyshortcuts',shortcut);
    button.innerHTML=glyph(step<0?'left':'right')+'<kbd aria-hidden="true">'+shortcut+'</kbd>';
    button.onclick=()=>adjacentTrial(step);
    byId('trialStatus').append(button);
    return button;
  }
  // A pending selection owns its street, never a saved profile or a take.
  // Validate the replacement before disposing the current attempt.
  function beginTrial(id,branchId=id,metalTier,batch,anchor) {
    if(watching || records.capturing) {
      notify('请先结束录制或回放，再试招');
      return false;
    }
    let plan, next, index, related;
    try {
      if(!A.trials?.prepare || !A.trials.batch || !A.createTrial) throw Error('缺少街区试招模块');
      plan=A.trials.prepare(id,branchId);
      if(!plan.ok) throw Error(plan.errors.join('，') || '试招方案无效');
      const changingTier=metalTier!==undefined;
      if(changingTier && (!bladePreview(plan) || trial?.plan.id!==id || trial.plan.branchId!==branchId ||
          !Number.isInteger(metalTier) || metalTier<plan.tier || metalTier>5)) return false;
      batch??=changingTier ? trialPageFor(trial.page,trial.group) : trialPageFor(ui.trialPage,ui.trialGroup);
      let cursor=batch.items.findIndex(row=>row.branchId===branchId);
      // An optional family cut need not be a decision in this batch.
      related=cursor<0;
      if(related) cursor=changingTier ? trial.index-batch.offset :
        batch.items.findIndex(row=>anchor ? row.branchId===anchor : row.familyId===id);
      index=cursor<0 ? -1 : batch.offset+cursor;
      const slots=changingTier ? game.config.slots : trial?.remaps.get(branchId) || plan.slots;
      next=A.createTrial(game,plan);
      if(changingTier || slots!==plan.slots) next.game.configure({tier:metalTier??plan.tier,slots});
      if(changingTier) {
        if(next.game.config.tier!==metalTier) throw Error('试招阶位切换失败');
        next.game.pause(ui.paused);
      }
      const branch=plan.path.length===1 ? (plan.targetId || plan.path[0]) : 'skill.'+(plan.targetId || plan.branchId);
      const gate=next.game.gate(branch);
      if(!gate.ok) throw Error(gate.reasons.join('，'));
      if(slots.some((key,i)=>key!==next.game.config.slots[i])) throw Error('试招按键与方案不符');
    } catch(error) {
      next?.dispose();
      notify('无法试招 · '+error.message);
      return false;
    }
    const saved=trial?.saved || {cue,speed,debug,elapsed};
    prepareStreet();
    clearCue();
    trial?.dispose();
    ui.trialGroup=batch.group;
    ui.trialPage=batch.page;
    trial={...next,plan,saved,index,related,group:batch.group,page:batch.page,total:batch.total,remaps:trial?.remaps || new Map()};
    game=next.game;
    backdropDirty=true;
    resetTime();refresh();
    const title=metalTier===undefined?'已临时装配':'K'+metalTier+' 重新试招';
    notify(title+(ui.paused?' · 继续后按 ':' · 请按 ')+trialKeys());
    return true;
  }
  function trialKeys(row=trial.plan) {
    const slots=trial?.plan.branchId===row.branchId ? game.config.slots :
      trial?.remaps.get(row.branchId) || row.path;
    return row.path.map(key=>slots.indexOf(key)+1).join(' → ');
  }
  // Keep the real combat clocks visible even while the handoff uses the dock.
  // A state never counts as an extra press in the next action.
  function heldStates(s) {
    const active=[];
    for(const [slot,id] of game.config.slots.entries()) {
      const rule=A.trialDelivery?.stateFor?.(id), held=rule && s[rule.field];
      if(held?.until>s.tick) active.push({id,slot,rule,held});
    }
    return active;
  }
  // A short fallback shares its first two presses with the full path. Give
  // the other action its own place in the two-line hint when both are ready.
  function distinctPaths(rows) {
    return rows.filter(r=>!rows.some(other=>A.trialDelivery?.fallback?.(other.id)===r.id));
  }
  function stateHint(s,states,latest,lastLabel) {
    if(!states.length || s.practiceCast || s.action || s.queue.length || s.player.flight || s.stop)return '';
    const blade=states.find(item=>item.rule.field==='saber');
    const bank=states.find(item=>item.rule.field==='emberStock');
    const dismiss=(blade ? ' · 再按 '+(blade.slot+1)+' 碎刃' : '')+
      (bank ? ' · 再按 '+(bank.slot+1)+' 回斩' : '');
    if(latest?.routeId && s.clock-latest.clock<110)return lastLabel+dismiss;
    const {slots}=game.config, routes=A.learnedCombos(game.config);
    // Two setups may share a physical key. Let the delivery select its owner.
    const choices=routes.filter(r=>s.clock>=(s.cooldowns['skill.'+r.id]??0) &&
      (!trial || (trial.plan.path.length===1 ? r.path[1]==='attack' : r.id===(trial.plan.targetId || trial.plan.branchId))) &&
      A.trialDelivery.heldOpener(s,routes,r.path[1])===r.path[0]);
    const lines=distinctPaths(choices)
      .sort((a,b)=>b.path.length-a.path.length).map(row=>{
        const order=row.path.slice(1).map(key=>slots.indexOf(key)+1);
        const name=order.length===1?' '+window.ArenaRecipes.label(row.path[1],game.config):'';
        return order.join(' → ')+name;
      });
    const {rule,held}=states.find(item=>item.id===choices[0]?.path[0]) || states[0];
    const tier=held.tier && held.tier!==game.config.tier?'K'+held.tier+' ':'';
    return tier+rule.label+(lines.length ? ' · '+lines.join(' 或 ') : '')+dismiss;
  }
  function endTrial() {
    if(!trial) return;
    prepareStreet();
    const {saved}=trial;
    trial.dispose();
    trial=null;
    game=live;
    backdropDirty=true;
    resetTime();
    ({cue,speed,debug,elapsed}=saved);
    refresh();
    notify('已返回原街区和配招');
  }
  function tryKit(patch,name,guide) {
    if(watching || trial) return;
    if(guide?.routeId && !window.ArenaRecipes(game.config).learned.byId.has(guide.routeId) &&
       !guidedRoutes().some(r=>r.id===guide.routeId) &&
       !A.routeById(guide.routeId)?.extension) {notify('此连招仅供旧版回放');return;}
    // Configs are immutable snapshots. Replacing a kit leaves the live clock,
    // deliberate pause state and the current encounter untouched.
    const before=game.config;
    prepareStreet();
    configure(patch);
    if(game.config!==before) {undo=before;updateHud();}
    if(!guide?.path?.length) {notify('试招 · '+name);return;}
    const keys=guide.path.map(id=>game.config.slots.indexOf(id));
    if(keys.some(key=>key<0)) {notify('当前配招缺少所需技能');return;}
    const el=byId('trialCue');
    el.innerHTML='<strong>练习 · '+escape(name)+'</strong>'+keys.map(i=>
      '<kbd data-key="'+(i+1)+'">'+(i+1)+'</kbd>').join('<em>→</em>')+glyph('close');
    el.setAttribute('aria-label','练习'+name+'，顺序 '+keys.map(i=>i+1).join('、')+'。收起试招提示');
    cue={...guide,keys,from:game.state.inputSeq,until:game.state.clock+12*A.Hz};
    el.hidden=false;
    hints(performance.now());
  }
  function clearCue() {
    cue=null;
    byId('trialCue').hidden=true;
  }
  function guideInput(state,offered,states) {
    if(!cue) return;
    const {keys,from,until}=cue;
    const lastEdge=state.history.at(-1);
    // A trial ends on an attempted final key, even if it rolled an ordinary
    // attack. Only the accepted edge below can supply the resulting label.
    const attempted=lastEdge?.inputId>from && (lastEdge.routeId || lastEdge.slot===keys.at(-1));
    const held=states.some(item=>item.id===cue.path[0]) && !state.practiceCast;
    if(attempted || held || state.clock>=until) {clearCue();return;}
    byId('trialCue').hidden=offered;
  }
  function tune(title,render) {
    if(typeof render!=='function') return;
    releaseAll();
    const focusRoot=tuning ? tuneBody : [tierFoot,tierBody,byId('build-panel'),body,byId('hud')]
      .find(root=>root.contains(document.activeElement)) || owner;
    tuning = {title,render,parent:tuning,focusRoot,focus:rememberFocus(focusRoot),scroll:tuneBody.scrollTop};
    byId('tuneTitle').textContent = title;
    byId('tuneSample').hidden=['样板详情','删除本机记录','元素印象','制作资料'].includes(title);
    byId('tuneStatus').hidden = true;
    byId('notice').hidden = true;
    drawBody(tuneBody,render,false);
    if(!modal.open) modal.showModal();
    else byId('dismissTune').focus({preventScroll:true});
    tuneBody.scrollTop=0;
    hints(performance.now());
    resetTime();
  }
  function closeTune(all=false,keepTiers=false) {
    if(browsing && !tuning) {closeTiers(all===true);return;}
    if(!tuning) return;
    const {focus:key,focusRoot,scroll,parent} = tuning;
    tuning = all===true ? null : parent;
    byId('tuneStatus').hidden = true;
    if(tuning) {
      byId('tuneTitle').textContent=tuning.title;
      byId('tuneSample').hidden=['样板详情','删除本机记录','元素印象','制作资料'].includes(tuning.title);
      drawBody(tuneBody,tuning.render,false);
      tuneBody.scrollTop=scroll;
      restoreFocus(tuneBody,key);
    } else {
      modal.close();
      tuneBody.replaceChildren();
      if(all===true && browsing && !keepTiers) closeTiers(true);
      refresh();
      restoreFocus(focusRoot,key);
    }
    resetTime();
  }
  function refresh(keep=true,keepEditor=false) {
    lastDraw=null;
    updateHud();
    if(!panel) {
      if(tuning && !keepEditor) drawBody(tuneBody,tuning.render,true);
      return;
    }
    const locked = watching && !['records','motions','shelf'].includes(panel);
    const notice = byId('drawerNotice');
    notice.hidden = !locked;
    notice.textContent = locked ? '正在回放。退出回放后可调整。' : '';
    body.inert = locked;
    frameHook = null;
    if(browsing) {
      const key=rememberFocus(tierFoot);
      const scroll=keep ? tierFoot.scrollTop : 0;
      tierFoot.replaceChildren();
      drawBody(tierBody,window.ArenaTiers,keep);
      tierFoot.scrollTop=scroll;
      restoreFocus(tierFoot,key);
    } else drawBody(body,window.ArenaPanels[panel],keep);
    if(tuning && !keepEditor) drawBody(tuneBody,tuning.render,true);
  }
  function open(id) {
    if(!Object.hasOwn(panels,id)) return;
    if(immersive) toggleImmersion();
    closeTune(true);
    setPlacement(null);
    releaseAll();
    const same = panel===id;
    panel = last = id;
    highlighted=picking=null;
    byId('panelTitle').innerHTML = glyph(id)+(id==='shelf' ? escape(A.shelf.title) : panels[id]);
    byId('panelSample').hidden=id==='shelf' || id==='records';
    byId('drawer').hidden = false;
    owner.classList.add('is-open');
    buttons.forEach(b => b.setAttribute('aria-expanded',String(b.dataset.panel===id)));
    refresh(same);
    layout();
  }
  // Returning control to the street leaves the current drawer mounted.
  // Only an explicit close command should resize the stage to full width.
  function prepareStreet() {
    if(tuning) closeTune(true,true);
    if(browsing) owner.classList.remove('tier-selecting');
    setPlacement(null);
    releaseAll();
    focusStage();
  }
  // This is a view switch. Keep the panel DOM, active cast, held keys and
  // playback clock intact, even when entered midway through a combo.
  function toggleImmersion() {
    if(tuning) closeTune(true,true);
    if(placement) setPlacement(null);
    owner.classList.remove('tier-selecting');
    immersive=!immersive;
    owner.classList.toggle('is-immersive',immersive);
    owner.classList.toggle('is-open',!!panel && !immersive);
    immersion.setAttribute('aria-pressed',String(immersive));
    immersion.querySelector('span').textContent=immersive?'返回':'沉浸';
    immersion.title=immersive?'恢复面板（H 或 Esc）':'隐藏工具，专注操作（H）';
    focusStage();
    layout();
  }
  function close() {
    closeTune(true);setPlacement(null);releaseAll();
    panel = '';frameHook = picking = null;
    body.replaceChildren();
    byId('drawer').hidden = true;
    owner.classList.remove('is-open');
    buttons.forEach(b => b.setAttribute('aria-expanded','false'));
    layout();
    focusStage();
  }
  function rotate(direction) {
    open(order[(order.indexOf(panel || last)+direction+order.length)%order.length]);
  }
  function setPlacement(fn,prompt='点击街面放置人偶') {
    placement = typeof fn==='function' && !watching ? fn : null;
    owner.classList.toggle('placing',!!placement);
    const el = byId('cancelPlacement');
    el.hidden = !placement;
    if(placement) {
      releaseAll();
      el.innerHTML = glyph('pin')+escape(prompt)+' · 取消';
    }
  }
  function previewRules(patch={},build) {
    const staged=A.settings(profiles.growth,{...patch,mode:'growth',guided:true,focus:focusEnabled});
    const selected=build || buildPanel.buildFor(staged.tier,'growth');
    const prefs=A.builds.recommend(selected,staged);
    return A.ruleLoadout(staged,prefs.applicable ? prefs : {});
  }
  function previewKit(patch={}) {
    return live.config.mode==='growth' ? previewRules(patch).config :
      A.settings(live.config,{...patch,mode:'free',guided:true,focus:focusEnabled});
  }
  function infoForSlots(before,after) {
    if(before.every((id,i)=>id===after[i])) return '';
    const name=id=>window.ArenaRecipes.ability(id)?.name || '空';
    return '按规则调整 · '+after.map((id,i)=>before[i]===id ? '' :
      (i+1)+' '+name(before[i])+'→'+name(id)).filter(Boolean).join('，');
  }
  function switchMode(mode) {
    if(watching || trial || !Object.hasOwn(profiles,mode)) return;
    if(live.config.mode===mode) {refresh();return;}
    releaseAll();
    setPlacement(null);
    const before=profiles[mode];
    const next=mode==='growth' ? previewRules().config : before;
    applyProfile(next,infoForSlots(before.slots,next.slots));
  }
  function setPlayerTier(tier) {
    if(watching || !Number.isInteger(tier) || tier<0 || tier>=tierButtons.length) return false;
    if(trial) {
      const plan=trial.plan;
      if(!bladePreview(plan) || tier<plan.tier) return false;
      return tier===game.config.tier || beginTrial(plan.id,plan.branchId,tier);
    }
    if(tier!==live.config.tier) configure({tier});
    return live.config.tier===tier;
  }
  // This is one shared presentation preference. Preserve the other mode's
  // loadout, the active trial and its undo snapshot when switching it.
  function toggleFocus() {
    if(watching) return;
    if(trial) {
      game.configure({focus:!game.config.focus});
      refresh();
      return;
    }
    focusEnabled=!focusEnabled;
    const patch={guided:true,focus:focusEnabled};
    live.configure(patch);
    const mode=live.config.mode, other=mode==='free' ? 'growth' : 'free';
    profiles[mode]=live.config;
    profiles[other]=A.settings(profiles[other],patch);
    // An open rehearsal resamples its world in place. Keep its transport,
    // selected layers, draft and keyboard handler mounted.
    if(tuning) updateHud();
    else refresh();
    try {localStorage.setItem(focusKey,focusEnabled ? 'on' : 'off');}
    catch {notify('子弹时间设置仅在本页有效');}
  }
  function configureRules(patch,message,build) {
    if(watching || trial) return;
    const next=previewRules(patch,build).config;
    const notice=infoForSlots(profiles.growth.slots,next.slots) || message;
    if(live.config.mode==='growth') applyProfile(next,notice,!!build);
    else {
      profiles.growth=next;
      refresh();
      if(notice) notify('规则模式 · '+notice);
    }
  }
  function onBuildChange(build) {
    if(!watching && live.config.mode==='growth' && live.config.tier===build.tier)
      configureRules({},null,build);
  }
  function configure(patch,message) {
    if(watching) return;
    if(trial) {
      const {slots}=patch;
      if(!Array.isArray(slots) || slots.length!==3 ||
          !game.config.slots.every(key=>slots.includes(key)) ||
          !slots.every(key=>game.config.slots.includes(key))) return;
      releaseAll();
      game.configure({slots});
      trial.remaps.set(trial.plan.branchId,game.config.slots);
      refresh();
      notify(game.state.saber ? '已换位' : '已换位 · 请按 '+trialKeys());
      return;
    }
    const planned=previewKit(patch);
    const repair=planned.mode==='growth' && patch.slots ? infoForSlots(patch.slots,planned.slots) : '';
    applyProfile(planned,repair || message);
  }
  function applyProfile(next,message,keepEditor=false) {
    if(watching) return;
    const oldConfig=game.config;
    game.configure(next);
    if(oldConfig!==game.config) {undo=null;clearCue();}
    profiles[game.config.mode]=game.config;
    const after = game.config.mode==='free' ? storedKit(game.config) : rememberedKit;
    const save=after!==rememberedKit;
    if(save) {
      try { localStorage.setItem(storageKey,after);rememberedKit=after;storageOk=true; }
      catch { storageOk=false; }
    }
    refresh(true,keepEditor);
    if(save && !storageOk) notify('设置仅在本页有效');
    else if(message) notify(message);
  }
  function resetTime() { previous=performance.now();elapsed=0; }
  function reset(mapId) {
    if(watching) {leaveReplay();return;}
    if(records.capturing) records.finish();
    clearCue();
    releaseAll();
    setPlacement(null);
    game.reset({mapId,seed:seed(),keepTargets:mapId===undefined});
    backdropDirty = true;
    resetTime();refresh();
    if(game.state.resetWarning) notify(game.state.resetWarning);
  }
  function setTools(values) {
    if(typeof values.paused==='boolean') {
      releaseAll();
      game.pause(values.paused);
    }
    if(typeof values.debug==='boolean') debug=values.debug;
    if(typeof values.speed==='number' && values.speed>0 && values.speed<=4) speed=values.speed;
    resetTime();refresh();
  }
  function resetTools() {
    if(watching) return;
    debug=false;speed=1;
    if(trial) {setTools({paused:false});return;}
    undo=null;
    game.pause(false);
    const mode=game.config.mode,defaults=A.defaults(mode);
    resetTime();
    configure({...defaults,...kit(game.config),mode},'已恢复试验设置');
  }
  function togglePause() {
    if(finished) {leaveReplay();return;}
    setTools({paused:!ui.paused});
    focusStage();
  }
  function step() {
    if(finished) return;
    releaseAll();
    game.pause(false);game.step();game.pause(true);
    resetTime();refresh();
  }
  function play(tape) {
    if(trial) {notify('退出试招后可回放');return;}
    const replay = A.create();
    replay.replay(tape);
    if(records.capturing) records.finish();
    clearCue();prepareStreet();game=replay;
    // A zero-tick take already applied its final commands in replay().
    watching=true;finished=!game.state.replaying;
    if(finished) game.pause(true);
    backdropDirty=true;
    resetTime();refresh();
  }
  function leaveReplay() {
    if(!watching) return;
    game=live;watching=false;finished=false;
    backdropDirty=true;
    resetTime();refresh();focusStage();
  }
  function updateHud() {
    const paused = game.state.paused, map = game.state.map;
    const c = game.config, defaults = A.catalog.policy;
    owner.classList.toggle('is-paused',paused);
    owner.classList.toggle('is-replay',watching);
    owner.classList.toggle('is-trial',!!trial);
    byId('playModes').hidden=!!trial;
    byId('trialStatus').hidden=!trial;
    if(trial) {
      const badge=byId('trialSwitch');
      if(!previousTrial) {
        badge.setAttribute('aria-live','polite');
        badge.setAttribute('aria-atomic','true');
        previousTrial=trialArrow(-1);
        nextTrial=trialArrow(1);
        byId('trialStatus').append(byId('endTrial'));
      }
      const position=trial.index<0 ? '' : (trial.index+1)+'/'+trial.total+' · ';
      const label=position+(trial.related?'关联 · ':'待审核 · ')+trial.plan.title;
      if(badge.textContent!==label) badge.textContent=label;
      badge.dataset.keys=trialKeys();
      badge.title=badge.textContent+' · '+badge.dataset.keys+' · 切换试招或调整按键';
      badge.setAttribute('aria-label',badge.title);
      previousTrial.disabled=!canStepTrial(-1);
      nextTrial.disabled=!canStepTrial(1);
    }
    if(map!==cachedMap) {
      const shortName = map.name.split('·')[0].trim();
      byId('mapName').textContent = shortName || map.name;
      byId('mapButton').title = map.name+' · 打开场景';
      cachedMap=map;
    }
    const active = [];
    for(const button of byId('playModes').children) {
      button.disabled=watching || !!trial;
      button.setAttribute('aria-pressed',String(button.dataset.mode===c.mode));
    }
    const metal=bladePreview(trial?.plan);
    playerTiers.classList.toggle('sk-metal-tiers',metal);
    playerTiers.setAttribute('aria-label',metal?'凝刃试招阶位，换阶重开并保留键位':'角色阶位');
    tierButtons.forEach((button,tier)=>{
      button.hidden=metal && (tier<trial.plan.tier || tier>5);
      button.disabled=watching || button.hidden || (!!trial && !metal);
      button.title=metal && tier!==c.tier ? '切换到 K'+tier+' 重新试招，保留键位' : '';
      button.setAttribute('aria-pressed',String(c.tier===tier));
    });
    focusToggle.disabled=watching;
    focusToggle.setAttribute('aria-checked',String(!!c.focus));
    if(speed!==1) active.push(speed+'×');
    if(debug) active.push('判定框');
    if(c.window!==defaults.window || c.cooldown!==defaults.cooldown) active.push('自定时机');
    const overrides = byId('overrides');
    byId('undoKit').hidden=watching || !!trial || !undo;
    overrides.hidden = !active.length;
    overrides.title = active.join(' · ');
    overrides.setAttribute('aria-label',overrides.title);
    overrides.innerHTML = '<span>'+escape(overrides.title)+'</span>';
    overrides.dataset.brief = speed!==1 ? speed+'×' : '试验';
    const custom=speed!==1 || debug || c.window!==defaults.window || c.cooldown!==defaults.cooldown;
    overrides.classList.toggle('custom',custom);
    buttons[3].classList.toggle('is-lit',custom);
    const take = byId('take');
    owner.classList.toggle('recording',records.capturing);
    buttons[4].classList.toggle('is-lit',records.capturing);
    take.hidden = !watching && !records.capturing;
    take.innerHTML = watching ? glyph('back')+'退出回放' : glyph('record')+'录制中 · F8';
    const label = finished?'返回试炼':paused?'继续':'暂停';
    const pause = byId('pause');
    pause.innerHTML = icon(paused?'play':'pause');
    pause.title = label+'（空格）';
    pause.setAttribute('aria-label',label);
    byId('resume').hidden = !paused;
    byId('resume').innerHTML = glyph('play')+(finished?'回放结束 · 返回试炼':'已暂停 · 继续');
    byId('restart').title = watching?'退出回放（R）':'重试（R）';
    byId('changes').hidden = !pendingField && !fieldError;
    byId('changes').textContent = fieldError?'地图提示':'应用新地图';
    byId('routeUpdate').hidden=!routeRevision;
    byId('routeUpdate').disabled=watching || records.capturing;
    byId('routeUpdate').title=watching || records.capturing ? '结束录制或回放后再载入' : routeSummary || '检查并载入新招式';
    byId('routeWarning').hidden=!routeError;
    byId('routeWarning').textContent=routeError ? '招式更新失败' : '';
    byId('routeWarning').title=routeError;
    renderDock();
    buildPanel?.render();
    hints(performance.now());
  }

  function renderDock() {
    const practice=practiceKit();
    if(game.config===lastKit && lastPractice===practice) return;
    lastPractice=practice;
    lastKit=game.config;
    const slots=practice?.icons || lastKit.slots;
    const combos=practice ? [] : A.learnedCombos?.(lastKit) || [];
    const shown=combos.length>2 ? distinctPaths(combos) : combos;
    dockCombo=trial ? trial.plan.title+' · '+trialKeys() :
      shown.slice(0,2).map(row=>row.name+' · '+row.path.map(id=>slots.indexOf(id)+1).join(' → ')).join('　');
    const wrap=byId('dock');
    const focus=rememberFocus(wrap);
    wrap.replaceChildren();
    let hasSkill=false;
    dock = slots.map((id,i) => {
      const ability=window.ArenaRecipes.ability(id,lastKit);
      const learned=!practice && game.library?.ability(id);
      const symbol=window.ArenaRecipes.symbol(id,lastKit);
      const name=practice?.slots[i] || ability?.name || '空位';
      const reasons=!practice && ability?.kind==='element' ? game.gate(id).reasons : [];
      const blocked=reasons[0] || (!practice && !learned && ability && !A.weightTotal(game.config,id) ? '此键招式全部停用' : '');
      if(practice || (ability && !blocked)) hasSkill=true;
      const el=document.createElement('button');
      el.type='button';el.className='skill';el.dataset.skill=id || 'empty';el.dataset.slot=i;
      if (practice) el.dataset.practiceSlot=practice.street[i];
      if (learned) el.dataset.element=symbol;
      if (name.length>3) el.classList.add('long-name');
      el.dataset.focus='dock-'+i;
      el.disabled=watching;
      if(blocked) el.classList.add('blocked');
      const suffix=(learned ? ' · K'+learned.tier : '') + (blocked ? ' · '+blocked : '');
      el.title=(i+1)+' / '+arrows[i]+' · '+name+suffix;
      el.setAttribute('aria-label',(i+1)+'号键 · '+name+suffix);
      el.innerHTML='<span class="skill-figure">'+icon(symbol)+'</span>'+
        '<span class="skill-info"><span class="keyset"><kbd>'+(i+1)+'</kbd><em>'+arrows[i]+'</em></span>'+
        '<b>'+escape(name)+'</b></span><span class="timing"></span>';
      el.onpointerdown=e=>{
        if(e.button!==0) return;
        e.preventDefault();el.setPointerCapture(e.pointerId);
        activate(i,'ptr'+e.pointerId);
      };
      el.onclick=e=>{if(e.detail===0){activate(i,'kbd');bindings.delete('kbd');}};
      el.onlostpointercapture=e=>bindings.delete('ptr'+e.pointerId);
      wrap.append(el);
      return el;
    });
    restoreFocus(wrap,focus);
    byId('recoverKit').hidden=watching || !!trial || hasSkill;
  }
  function emptySlot(index) {
    if(!panel && !immersive) open('skills');
    else notify('第 '+(index+1)+' 键尚未装配招式');
  }
  function activate(index,token) {
    if(watching || tuning || bindings.has(token)) return;
    if(ui.paused) {
      if(!practiceKit() && !game.config.slots[index]) emptySlot(index);
      else notify('按空格继续试炼');
      return;
    }
    advance(performance.now());
    bindings.set(token,index);
    if(game.press(index)) {
      stamps[index]=performance.now()+110;
      const cast=game.state.practiceCast,edge=game.state.history.at(-1);
      if(edge && (trial || cast?.skip || cast?.dismiss)) {
        // Save the accepted branch before recovery clears it. An already
        // armed weapon can spend only two keys on a three-key study.
        const used=cast?.used;
        const keys=used?.length ? used.map(edge=>edge.slot+1) : [index+1];
        traces.set(edge,{keys:keys.join(' → '),dismiss:cast?.dismiss});
      }
    } else {
      stamps[index]=0;
      // The engine records the rejected edge and invalidates a guided prefix.
      if(!practiceKit() && !game.config.slots[index]) {emptySlot(index);return;}
      const event=game.state.events.at(-1);
      if(event?.type==='rejected') notify(event.text);
    }
    hints(performance.now());
  }
  function updateMove(sync=true) {
    if(watching) return;
    // Consume held movement up to each device edge before changing the vector.
    if(sync) advance(performance.now());
    const x=Number(bindings.has('KeyD'))-Number(bindings.has('KeyA'));
    const y=Number(bindings.has('KeyS'))-Number(bindings.has('KeyW'));
    const pointing=drag && (drag.dx || drag.dy);
    const dx=pointing ? drag.dx : x,dy=pointing ? drag.dy : y;
    if(dx || dy) owner.classList.add('moved');
    game.move(dx,dy);
    for(const [i,key] of [...byId('keys').children].entries()) key.classList.toggle('held',bindings.has(moves[i]));
  }
  function releaseAll() {
    drag=null;bindings.clear();stamps.fill(0);
    byId('thumb').style.transform='';
    updateMove(false); // UI cleanup keeps the current pause, reset or single-step boundary.
  }
  function movePointer(e) {
    if(!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    const length=Math.hypot(dx,dy);
    // Round only the thumb artwork. The game normalizes the actual pointer vector.
    drag.dx = length>5 ? dx : 0;
    drag.dy = length>5 ? dy : 0;
    const radius=length>5 ? 16/length : 0;
    byId('thumb').style.transform='translate('+Math.round(dx*radius)+'px,'+Math.round(dy*radius)+'px)';
    updateMove();
  }
  function pointerStart(e) {
    if(e.button!==0 || watching || drag) return;
    const target=e.currentTarget;
    if(target===stage) {
      focusStage();
      if(placement || (ui.panel==='scene' && picking)) {
        const box=stage.getBoundingClientRect(), fn=placement || picking;
        setPlacement(null);
        fn((e.clientX-box.left)*800/box.width,(e.clientY-box.top)*450/box.height);
        return;
      }
    }
    if(ui.paused || tuning) return;
    e.preventDefault();target.setPointerCapture(e.pointerId);
    const r=target.getBoundingClientRect(), pad=target!==stage;
    drag={id:e.pointerId,x:pad?r.left+r.width/2:e.clientX,y:pad?r.top+r.height/2:e.clientY};
    movePointer(e);
  }
  function pointerEnd(e) {
    bindings.delete('ptr'+e.pointerId);
    if(drag?.id!==e.pointerId) return;
    drag=null;byId('thumb').style.transform='';updateMove();
  }
  for(const el of [stage,byId('movePad')]) {
    el.addEventListener('pointerdown',pointerStart);
    el.addEventListener('pointermove',movePointer);
    el.addEventListener('lostpointercapture',pointerEnd);
  }
  window.addEventListener('pointerup',pointerEnd);
  window.addEventListener('pointercancel',pointerEnd);

  // A key release always belongs to its original press, even after focus has moved.
  window.addEventListener('pointerdown',()=>{keyboardNavigation=false;},true);
  window.addEventListener('change',e=>{
    if(!keyboardNavigation && !tuning && e.target.matches('select')) focusStage();
  });
  window.addEventListener('keyup',e=>{
    if(bindings.delete(e.code) && moves.includes(e.code)) updateMove();
  });
  window.addEventListener('keydown',e=>{
    if(e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.defaultPrevented) return;
    const key=e.code;
    if(key==='Tab') keyboardNavigation=true;
    if(key==='BracketLeft' || key==='BracketRight') {
      const step=key==='BracketLeft'?-1:1;
      if(e.repeat || e.shiftKey || !canStepTrial(step) || e.target.isContentEditable ||
        e.target.matches?.('input,select,textarea,[contenteditable=true]')) return;
      e.preventDefault();
      adjacentTrial(step);
      return;
    }
    if(key==='KeyH' && !e.target.matches?.('input,select,textarea,[contenteditable=true]')) {
      e.preventDefault();
      if(!e.repeat) toggleImmersion();
      return;
    }
    if(key==='Escape') {
      e.preventDefault();
      if(e.repeat) return;
      if(immersive) toggleImmersion();
      else if(tuning || browsing) closeTune();
      else if(placement) setPlacement(null);
      else if(buildPanel?.close()) return;
      else if(panel) close();
      else if(watching) leaveReplay();
      else open(last);
      return;
    }
    if(tuning || e.target.matches?.('input,textarea,[contenteditable=true]')) return;
    if(e.target.matches?.('select') && (key.startsWith('Arrow') || key==='Space' || key==='Enter')) return;
    if(key==='Space' && keyboardNavigation && e.target.matches?.('button,summary')) return;
    const handled=moves.includes(key) || Object.hasOwn(skills,key) ||
      ['KeyQ','KeyE','KeyR','Space','KeyP','F8','F9'].includes(key);
    if(!handled) return;
    e.preventDefault();if(e.repeat) return;
    if(key==='KeyQ' || key==='KeyE') {rotate(key==='KeyQ'?-1:1);return;}
    if(tiersCoverStreet()) return;
    if(key==='KeyR') {reset();focusStage();return;}
    if(key==='Space' || key==='KeyP') {togglePause();return;}
    if(watching) return;
    if(key==='F8') {records.capture();return;}
    if(key==='F9') {records.mark();return;}
    if(Object.hasOwn(skills,key)) {activate(skills[key],key);return;}
    if(!ui.paused) {
      bindings.set(key,key);updateMove();
    }
  });
  document.addEventListener('focusin',e=>{
    if(e.target.matches('input,select,textarea,[contenteditable=true]')) releaseAll();
  });
  function suspend() {
    releaseAll();resetTime();
    if(!ui.paused && !tuning && game.state.clock) {
      game.pause(true);
      // The OS file picker can blur the page. Leave its input connected.
      if(panel==='records') updateHud();
      else refresh();
    }
  }
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) suspend();else resetTime(); });

  // The engine alone owns eligibility and the input clock. Never infer a
  // finisher from the visible animation, a trial recipe or a recent prefix.
  function hints(now) {
    const s=game.state, latest=s.history.at(-1);
    const states=heldStates(s), trace=traces.get(latest);
    const caption=states.map(({rule,held})=>{
      const seconds=Math.ceil((held.until-s.tick)*10/A.Hz)/10;
      return rule.label+(held.stock==null?'':' ×'+held.stock)+' '+seconds.toFixed(1)+' 秒';
    }).join('\n') || (bladePreview(trial?.plan)?'试招阶位':'阶位');
    if(tierCaption.textContent!==caption) {
      tierCaption.textContent=caption;
      tierCaption.setAttribute('aria-hidden',String(caption==='阶位'));
      playerTiers.classList.toggle('sk-state-clock',!!states.length);
    }
    const locked=watching || tuning || document.hidden || tiersCoverStreet();
    const offer=locked ? null : game.offer?.();
    const keys=offer?.keys || [], ready=keys.length>0;
    // Ordinary joins keep their key prompts. Only the engine's stretched
    // third-input window gets a countdown, gauge and focus indicator.
    const slowed=ready && offer.rate<1;
    const fraction=slowed ? Math.min(1,Math.max(0,offer.left/offer.total)) : 0;
    guideInput(s,ready,states);
    offerPanel.hidden=!ready;
    focusToggle.classList.toggle('running',slowed && !s.paused);
    if(ready || offerKeys.textContent) {
      const prompt=ready ? (s.paused ? '继续后按 ' : '按 ')+keys.map(i=>i+1).join(' 或 ') : '';
      if(offerKeys.textContent!==prompt) offerKeys.textContent=prompt;
      // Only playback speed scales the remaining input time.
      const time=slowed ? (offer.left/(A.Hz*speed)).toFixed(2)+' 秒' : '';
      if(offerTime.textContent!==time) offerTime.textContent=time;
      gauge.hidden=offerTime.hidden=!slowed;
      gauge.setAttribute('aria-valuenow',String(Math.round(100*fraction)));
      gaugeBar.style.transform='scaleX('+fraction+')';
    }
    const held=[...bindings.values()];
    for(const [index,button] of dock.entries()) {
      button.classList.toggle('held',held.includes(index));
      button.classList.toggle('fired',now<stamps[index]);
      const next=keys.includes(index);
      button.classList.toggle('next',next);
      button.querySelector('.timing').style.transform='scaleX('+(next?fraction:0)+')';
    }
    const hint=byId('pathHint');
    let label=dockCombo;
    const preset=practiceKit();
    if(preset) {
      const cast=s.practiceCast;
      const order=preset.keys.map(i=>i+1).join(' → ');
      label=cast && cast.next===A.sequence.studyFor(cast.id).inputs.length && !cast.landing ?
        cast.name : preset.title+' · '+order;
    } else if(latest && (s.action?.inputId===latest.inputId || s.clock-latest.clock<110)) {
      const book=window.ArenaRecipes(game.config);
      const route=latest.routeId && (book.learned.byId.get(latest.routeId) || book.byId.get(latest.routeId));
      label=route ? '连招 · '+route.name : latest.name || latest.practiceName ||
        game.library?.ability(latest.abilityId)?.name || A.outcomeById(latest.outcomeId)?.name || '';
      if(trace) label+=' · '+trace.keys;
    }
    if(trace?.dismiss && !s.practiceCast) label=dockCombo;
    if(!ready && !cue)label=stateHint(s,states,latest,label)||label;
    if(hint.textContent!==label) hint.textContent=label;
    hint.hidden=ready || !!cue || !label;
  }
  function layout() {
    const view=byId('viewport');
    width=view.clientWidth;height=view.clientHeight;
    // Keep actors at play size behind side drawers. Only the scene editor
    // needs the complete 800 x 450 field for direct placement and inspection.
    const overview = ui.panel==='scene';
    const reserve = height>400 ? 136 : 58;
    scale = overview ? Math.min(Math.max(100,height-reserve)/450,width/800) :
      Math.min(height/450,width/285);
    stage.style.width=800*scale+'px';stage.style.height=450*scale+'px';
    position();
  }
  function position() {
    const p=game.state.player,w=800*scale,h=450*scale, visible=ui.panel;
    let x=(width-w)/2,y=(height-h)/2;
    if(w>width) {
      const lookAhead=visible && width>640 ? Math.min(52,(w-width)*.12) : 0;
      x=Math.min(0,Math.max(width-w,(width-w)*(p.x-140)/520-lookAhead));
    }
    if(visible!=='scene') {
      const bottom=height-(p.y*scale+y);
      const distance=Math.abs(p.x*scale+x-width/2);
      const clearDock=Math.min(1,Math.max(0,(290-distance)/65));
      if(!visible || width>600) y-=clearDock*Math.max(0,Math.min(height*.19,114)-bottom);
      if(!visible && width>600) x-=Math.max(0,98-(width-(p.x*scale+x)));
      const edge=Math.min(p.x*scale+x-160,width-(p.x*scale+x));
      const clearHud=Math.min(1,Math.max(0,(225-edge)/65));
      y+=clearHud*Math.max(0,Math.min(height*.24,118)-((p.y-48)*scale+y));
    }
    const left=Math.round(x)+'px',top=Math.round(y)+'px';
    const head=(p.y-p.z-60)*scale+y;
    owner.classList.toggle('hero-near-build',p.x*scale+x<250 && head<405);
    owner.classList.toggle('hero-on-left',p.x*scale+x<132 && head<220);
    if(stage.style.left!==left) stage.style.left=left;
    if(stage.style.top!==top) stage.style.top=top;
    const marker=byId('targetMarker');
    const target=visible==='scene' && game.state.targets.find(t=>t.id===highlighted);
    marker.hidden=!target;
    if(target) {
      marker.style.width=42*scale+'px';
      marker.style.height=15*scale+'px';
      marker.style.setProperty('--marker-height',-(51+target.z)*scale+'px');
      marker.style.transform='translate('+Math.round(x+(target.x-21)*scale)+'px,'+
        Math.round(y+(target.y-7)*scale)+'px)';
    }
  }
  new ResizeObserver(layout).observe(byId('viewport'));
  new ResizeObserver(([entry])=>{
    const h=Math.ceil(entry.contentRect.height);
    byId('playArea').classList.toggle('crowded',h>104);
  }).observe(byId('hud'));
  function advance(now) {
    // A frame timestamp can precede an input already processed in that frame.
    if(now<previous) return;
    const delta=Math.min(.15,(now-previous)/1000);
    previous=now;
    if(ui.paused || tuning || tiersCoverStreet() || document.hidden) return;
    elapsed+=delta*A.Hz*speed;
    // Splitting a hold across frames can round an exact tick just below its boundary.
    const ticks=Math.floor(elapsed+1e-9);
    if(ticks) {elapsed-=ticks;game.step(ticks);}
    if(watching && !game.state.replaying && !finished) {
      finished=true;game.pause(true);refresh();
    }
  }
  function frame(now) {
    advance(now);
    if(lastDraw!==game.state.clock || backdropDirty) {
      A.draw(stage,game,{debug});
      lastDraw=game.state.clock;
    }
    if(backdropDirty) {
      byId('backdrop').getContext('2d').drawImage(stage,0,0,200,112);
      backdropDirty=false;
    }
    if(watching && (lastKit!==game.config || lastPractice!==practiceKit())) {
      if(panel==='skills' || panel==='cheats') refresh();
      else updateHud();
    }
    position();hints(now);
    if(frameHook && !tuning && !immersive) frameHook(now);
    requestAnimationFrame(frame);
  }

  // A desktop notification never replaces a running attempt by itself.
  function confirmRoutes(host) {
    const revision=routeRevision;
    host.innerHTML='<p id="routeSummary"></p>'+
      (trial ? '<p>试招将结束，重新载入后使用试招前的配招。</p>' : '')+
      '<p>确认同步会结束本轮，保留兼容的创造模式招式键位。临时布置、规则试验值和未记住的加点会清空。已保存的记录仍在，旧回放可能需要原版招式。</p>'+
      '<div class="route-actions"><button type="button" class="minor" id="cancelRoutes">暂不载入</button>'+
      '<button type="button" class="primary" id="confirmRoutes">重新载入</button></div>';
    byId('routeSummary').textContent=routeSummary;
    byId('cancelRoutes').onclick=()=>closeTune();
    const confirm=byId('confirmRoutes');
    confirm.onclick=async()=>{
      if(watching || records.capturing || !revision || revision!==routeRevision) return;
      confirm.disabled=true;
      let valid=false;
      try {valid=await window.ArenaDesktop.refresh();}
      catch { /* A failed poll leaves the current game untouched. */ }
      if(!confirm.isConnected || tuning?.render!==confirmRoutes) return;
      confirm.disabled=false;
      if(valid===true && routeRevision===revision && !watching && !records.capturing &&
        window.ArenaDesktop.apply(revision)) return;
      notify('未能确认更新，已保留本轮。请稍后重试。');
    };
  }
  byId('routeUpdate').onclick=()=>{
    if(!routeRevision || watching || records.capturing) return;
    tune('载入新招式？',confirmRoutes);
  };
  byId('changes').onclick=()=>{
    if(fieldError) {notify(fieldError);return;}
    if(!pendingField) return;
    if(trial) {notify('退出试招后再应用新地图');return;}
    if(watching || records.capturing) {notify('结束回放或录制后再应用');return;}
    try {
      A.loadField(pendingField);
      pendingField=null;
      reset(game.state.mapId);notify('已载入地图并重开本局');
    } catch(error) {
      fieldError=error.message;
      updateHud();notify(fieldError);
    }
  };
  window.ArenaDesktop?.listen(event=>{
    if(event.type==='routes') {
      const revision=event.changed && typeof event.revision==='string' ? event.revision : '';
      if(revision!==routeRevision && tuning?.render===confirmRoutes) closeTune();
      routeRevision=revision;
      routeSummary=revision && typeof event.summary==='string' ? event.summary : '';
      const message=event.message || '';
      if(message && message!==routeError) notify(message);
      routeError=message;
    }
    if(event.type==='field') {pendingField=event.field;fieldError='';}
    if(event.type==='error') fieldError=event.message;
    if(event.type==='ready') fieldError='';
    updateHud();
  });
  updateHud();layout();resetTime();frame(previous);
  const warning=A.routeError || window.ArenaDesktop?.routeError || fieldError;
  if(warning) notify(warning);
})();
