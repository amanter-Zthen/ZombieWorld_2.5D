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
  const tierMobile=matchMedia('(max-width:600px),(max-width:920px) and (orientation:portrait)');
  const arrows = ['←','↓','→'], moves = ['KeyW','KeyA','KeyS','KeyD'];
  const skills = {Digit1:0,Digit2:1,Digit3:2,ArrowLeft:0,ArrowDown:1,ArrowRight:2,Numpad1:0,Numpad2:1,Numpad3:2};
  const bindings = new Map(), stamps = [0,0,0];
  const storageKey = 'zw.arena.kit.v1', focusKey = 'zw.arena.focus.v1';
  const playerTiers = byId('playerTiers'), focusToggle = byId('focusToggle');
  const offerPanel = byId('comboOffer'), offerKeys = byId('offerKeys'), offerTime = byId('offerTime');
  const gauge = byId('offerGauge'), gaugeBar = gauge.firstElementChild;
  const guidedRoutes = () => window.ArenaRecipes({mode:'free',guided:true,tier:5}).builtIns;
  const seed = () => Math.floor(Math.random()*4294967296);
  const kit = ({slots,weights,routes,learnedRoutes,fireChoice}) => ({slots,weights,routes,learnedRoutes,fireChoice});
  const creativeDefaults = A.settings(null,{mode:'free',guided:true});
  // The v1 reader accepts both old full switch maps and sparse overrides.
  // Keep the full in-memory kit for undo and for switching between modes.
  const storedKit = config => JSON.stringify({
    slots:config.slots, weights:config.weights, routes:A.routeChanges(creativeDefaults,config),
    ...(config.fireChoice!=='auto' ? {fireChoice:config.fireChoice} : {}),
    learnedRoutes:config.learnedRoutes && Object.fromEntries(
      Object.entries(config.learnedRoutes).filter(([,on])=>!on))
  });
  // The standalone preview and explicit trial URL leave the normal kit alone.
  const trial = document.documentElement?.dataset?.skill || (globalThis.location && new URLSearchParams(globalThis.location.hash.slice(1)).get('skill')) ||
    (globalThis.location && new URLSearchParams(globalThis.location.search).get('skill'));
  const blazeTrialPage = trial==='fire' || trial==='blaze';
  let config, storageOk = true, focusEnabled = true;
  try { focusEnabled = localStorage.getItem(focusKey) !== 'off'; }
  catch { /* The default applies even when browser storage is blocked. */ }
  try { config = blazeTrialPage ? {...A.fireTrial('blaze',true),tier:3} : kit(JSON.parse(localStorage.getItem(storageKey) || '{}')); }
  catch { storageOk = false; }
  const live = A.create({config:{...config,mode:'free',guided:!blazeTrialPage,focus:focusEnabled},seed:seed()});
  if (blazeTrialPage) A.prepareFireTrial(live);
  let rememberedKit = storedKit(live.config);
  // A session retains two independent profiles. Only the creative kit is
  // automatically remembered between launches. Rule edits are trial inputs.
  const profiles={free:live.config,growth:A.defaults('growth')};
  let game = live, speed = 1, debug = false, reducedFx = false, watching = false, finished = false;
  let panel = '', last = 'skills', frameHook = null, tuning = null, placement = null, drag = null;
  let elapsed = 0, previous = 0, noticeTimer, pendingField, fieldError = A.fieldError || '';
  let lastKit, selectedFire, dock = [], cachedMap, width = 0, height = 0, scale = 1, backdropDirty = true;
  let highlighted, lastDraw, keyboardNavigation=false, lastPractice, dockCombo='';
  // Only legacy playback may replace the labels on the three live slots.
  const practiceKit = () => watching && game.state.practiceId ? A.practice?.find(game.state.practiceId) : null;
  let picking, browsing=false, undo=null, tierSlot;
  let cue=null, routeRevision='', routeSummary='', routeError='';
  const focusStage = () => stage.focus({preventScroll:true});
  const ui = window.ArenaUI = {
    blazeTrialPage,
    get reducedFx(){return reducedFx;},
    get game(){return game;}, get paused(){return game.state.paused;}, get speed(){return speed;},
    get debug(){return debug;}, get watching(){return watching;}, get panel(){return panel;},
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
  const zoom=blazeTrialPage ? document.createElement('button') : null;
  const fireBar=blazeTrialPage ? document.createElement('div') : null;
  const fxButton=blazeTrialPage ? document.createElement('button') : null;
  let closeView=true, zoomed=false;
  if(zoom) {
    zoom.id='blazeZoom';
    zoom.type='button';
    zoom.onclick=()=>{closeView=!closeView;layout();focusStage();};
    byId('pause').before(zoom);
    fxButton.id='fireFx';
    fxButton.type='button';
    fxButton.onclick=()=>{
      reducedFx=!reducedFx;
      refresh();
      focusStage();
    };
    byId('pause').before(fxButton);
    fireBar.id='fireBar';
    fireBar.setAttribute('role','group');
    fireBar.setAttribute('aria-label','火系试招 · 选择后按火键出招');
    byId('hud').querySelector('.transport').before(fireBar);
    fireBar.onclick=e=>{
      if (e.target.closest('[data-equip-fire]') && !ui.paused && !watching) {
        if (game.config.mode==='growth') ui.openRules();
        else {
          window.ArenaTierTarget(game,{kind:'outcome',key:'blaze'});
          open('skills');openTiers();
        }
        return;
      }
      const choice=e.target.closest('[data-fire-pick]');
      if(choice && !choice.disabled) switchFire(choice.dataset.firePick);
    };
  }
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
  byId('backTier').innerHTML = glyph('left')+'返回招式';
  byId('backTier').onclick = () => closeTune();
  byId('dismissTune').onclick = closeTune;
  byId('mapButton').onclick = () => open('scene');
  byId('trialCue').onclick = clearCue;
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
    if(!undo || watching) return;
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
    root.replaceChildren();
    render(root,ui);
    root.scrollTop = scroll;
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
    if(watching) return '';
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
    if(watching) return;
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
    if(panel!=='skills' || watching) return;
    tierSlot=Number.isInteger(slot) && slot>=0 && slot<3 ? slot : undefined;
    releaseAll();
    browsing=true;
    owner.classList.add('tier-open');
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
  function tryKit(patch,name,guide) {
    if(watching) return;
    if(guide?.routeId && !window.ArenaRecipes(game.config).learned.byId.has(guide.routeId) &&
       !guidedRoutes().some(r=>r.id===guide.routeId) &&
       !A.routeById(guide.routeId)?.extension && !(guide.routeId==='ember' && (blazeTrialPage || patch.fireChoice==='ember' || live.config.fireChoice==='ember'))) {notify('此连招仅供旧版回放');return;}
    // Configs are immutable snapshots. Replacing a kit leaves the live clock,
    // deliberate pause state and the current encounter untouched.
    const before=game.config;
    close();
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
  function guideInput(state,offered) {
    if(!cue) return;
    const {keys,from,until}=cue;
    const lastEdge=state.history.at(-1);
    // A trial ends on an attempted final key, even if it rolled an ordinary
    // attack. Only the accepted edge below can supply the resulting label.
    const attempted=lastEdge?.inputId>from && (lastEdge.routeId || lastEdge.slot===keys.at(-1));
    if(attempted || state.clock>=until) {clearCue();return;}
    byId('trialCue').hidden=offered;
  }
  function tune(title,render) {
    if(typeof render!=='function') return;
    releaseAll();
    const focusRoot=tuning ? tuneBody : [tierFoot,tierBody,byId('build-panel'),body,byId('hud')]
      .find(root=>root.contains(document.activeElement)) || owner;
    tuning = {title,render,parent:tuning,focusRoot,focus:rememberFocus(focusRoot),scroll:tuneBody.scrollTop};
    byId('tuneTitle').textContent = title;
    byId('tuneSample').hidden=title==='样板详情' || title==='删除本机记录';
    byId('tuneStatus').hidden = true;
    byId('notice').hidden = true;
    drawBody(tuneBody,render,false);
    if(!modal.open) modal.showModal();
    else byId('dismissTune').focus({preventScroll:true});
    tuneBody.scrollTop=0;
    hints(performance.now());
    resetTime();
  }
  function closeTune(all=false) {
    if(browsing && !tuning) {closeTiers(all===true);return;}
    if(!tuning) return;
    const {focus:key,focusRoot,scroll,parent} = tuning;
    tuning = all===true ? null : parent;
    byId('tuneStatus').hidden = true;
    if(tuning) {
      byId('tuneTitle').textContent=tuning.title;
      byId('tuneSample').hidden=tuning.title==='样板详情' || tuning.title==='删除本机记录';
      drawBody(tuneBody,tuning.render,false);
      tuneBody.scrollTop=scroll;
      restoreFocus(tuneBody,key);
    } else {
      modal.close();
      tuneBody.replaceChildren();
      if(all===true && browsing) closeTiers(true);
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
      tierFoot.replaceChildren();
      drawBody(tierBody,window.ArenaTiers,keep);
      restoreFocus(tierFoot,key);
    } else drawBody(body,window.ArenaPanels[panel],keep);
    if(tuning && !keepEditor) drawBody(tuneBody,tuning.render,true);
  }
  function open(id) {
    if(!Object.hasOwn(panels,id)) return;
    closeTune(true);
    buildPanel?.close();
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
  function close() {
    closeTune(true);setPlacement(null);releaseAll();
    panel = '';frameHook = picking = null;
    body.replaceChildren();
    byId('drawer').hidden = true;
    owner.classList.remove('is-open');
    buttons.forEach(b => b.setAttribute('aria-expanded','false'));
    renderFireBar();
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
    const staged=A.settings(profiles.growth,{...patch,mode:'growth',guided:!blazeTrialPage,focus:focusEnabled});
    const selected=build || buildPanel.buildFor(staged.tier,'growth');
    const prefs=A.builds.recommend(selected,staged);
    return A.ruleLoadout(staged,prefs.applicable ? prefs : {});
  }
  function previewKit(patch={}) {
    return live.config.mode==='growth' ? previewRules(patch).config :
      A.settings(live.config,{...patch,mode:'free',guided:!blazeTrialPage,focus:focusEnabled});
  }
  function infoForSlots(before,after) {
    if(before.every((id,i)=>id===after[i])) return '';
    const name=id=>window.ArenaRecipes.ability(id)?.name || '空';
    return '按规则调整 · '+after.map((id,i)=>before[i]===id ? '' :
      (i+1)+' '+name(before[i])+'→'+name(id)).filter(Boolean).join('，');
  }
  function switchMode(mode) {
    if(watching || !Object.hasOwn(profiles,mode)) return;
    if(live.config.mode===mode) {refresh();return;}
    releaseAll();
    setPlacement(null);
    const before=profiles[mode];
    const next=mode==='growth' ? previewRules().config : before;
    applyProfile(next,infoForSlots(before.slots,next.slots));
  }
  function setPlayerTier(tier) {
    if(watching || !Number.isInteger(tier) || tier<0 || tier>=tierButtons.length) return false;
    if(tier!==live.config.tier) configure({tier});
    return live.config.tier===tier;
  }
  // This is one shared presentation preference. Preserve the other mode's
  // loadout, the active trial and its undo snapshot when switching it.
  function toggleFocus() {
    if(watching) return;
    focusEnabled=!focusEnabled;
    const patch={guided:!blazeTrialPage,focus:focusEnabled};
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
    if(watching) return;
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
    const save=!blazeTrialPage && after!==rememberedKit;
    if(save) {
      try { localStorage.setItem(storageKey,after);rememberedKit=after;storageOk=true; }
      catch { storageOk=false; }
    }
    refresh(true,keepEditor);
    if(save && !storageOk) notify('设置仅在本页有效');
    else if(message) notify(message);
  }
  function switchFire(id) {
    if(!fireBar || panel || tuning || watching || ui.paused) return;
    if(!fireBar.querySelector('[data-fire-pick="'+id+'"]')) return;
    const {patch,reason}=A.fireSelection(game.config,id);
    if(!patch) {notify(reason);return;}
    advance(performance.now());
    configure(patch);
    window.ArenaMotionTarget(game,A.outcomeById(id).motionId);
    focusStage();
  }
  function renderFireBar() {
    if(!fireBar) return;
    const c=game.config, active=A.equippedFire(c), free=c.mode==='free';
    fxButton.textContent=reducedFx?'精简特效':'完整特效';
    fxButton.setAttribute('aria-pressed',String(reducedFx));
    fxButton.title=reducedFx?'切换到完整特效':'精简外围火焰和火星，查看动作';
    fireBar.hidden=!!panel || watching;
    if(fireBar.hidden) return;
    const {slots}=c;
    if(!slots.includes('fire')) {
      fireBar.innerHTML='<button type="button" data-equip-fire '+(ui.paused?'disabled':'')+'>'+
        '<b>未装备火焰</b><span>'+(free?'按阶选招，选择火键':'调配火系条件与加点')+' ›</span></button>';
      return;
    }
    fireBar.innerHTML=A.fireTrials.filter(row=>free || row.tier<=c.tier).map(row=>{
      const {reason}=A.fireSelection(c,row.id);
      const path=row.id==='blaze'?['fire','fire']:row.path;
      const keys=!path.every(id=>slots.includes(id)) ? '缺攻击' :
        row.id==='ember' && !A.weightTotal(c,'attack') ? '已停用' : path.map(id=>slots.indexOf(id)+1).join('→');
      const caption='K'+row.tier+' · '+row.type+' · '+keys;
      const label=escape(row.key+' 切换到'+row.name+' · '+caption+(reason?' · '+reason:''));
      return '<button type="button" data-fire-pick="'+row.id+'" aria-keyshortcuts="'+row.key+
        '" aria-label="'+label+'" aria-pressed="'+(active===row.id)+'" title="'+label+
        '" '+(reason || ui.paused?'disabled':'')+'>'+
        '<kbd>'+row.key+'</kbd><b>'+row.name+'</b><small>K'+row.tier+' · '+row.type+' '+keys+'</small></button>';
    }).join('');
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
    debug=false;speed=1;undo=null;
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
    const replay = A.create();
    replay.replay(tape);
    if(records.capturing) records.finish();
    clearCue();close();game=replay;
    // A zero-tick take already applied its final commands in replay().
    watching=true;finished=!game.state.replaying;
    if(finished) game.pause(true);
    backdropDirty=true;
    resetTime();updateHud();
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
    // The standalone comparison owns its own tier browser. Guided play keeps
    // the normal character controls, including while watching a guided tape.
    if(blazeTrialPage) byId('playerHud').hidden=!c.guided;
    renderFireBar();
    owner.classList.toggle('is-paused',paused);
    owner.classList.toggle('is-replay',watching);
    if(map!==cachedMap) {
      const shortName = map.name.split('·')[0].trim();
      byId('mapName').textContent = shortName || map.name;
      byId('mapButton').title = map.name+' · 打开场景';
      cachedMap=map;
    }
    const active = [];
    for(const button of byId('playModes').children) {
      button.disabled=watching;
      button.setAttribute('aria-pressed',String(button.dataset.mode===c.mode));
    }
    tierButtons.forEach((button,tier)=>{
      button.disabled=watching;
      button.setAttribute('aria-pressed',String(c.tier===tier));
    });
    focusToggle.disabled=watching;
    focusToggle.setAttribute('aria-checked',String(!!c.focus));
    if(speed!==1) active.push(speed+'×');
    if(debug) active.push('判定框');
    if(c.window!==defaults.window || c.cooldown!==defaults.cooldown) active.push('自定时机');
    const overrides = byId('overrides');
    byId('undoKit').hidden=watching || !undo;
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
    dockCombo=combos.slice(0,2).map(row=>row.name+' · '+row.path.map(id=>slots.indexOf(id)+1).join(' → ')).join('　');
    selectedFire=A.equippedFire(game.config);
    const wrap=byId('dock');
    const focus=rememberFocus(wrap);
    wrap.replaceChildren();
    let hasSkill=false;
    dock = slots.map((id,i) => {
      const ability=window.ArenaRecipes.ability(id);
      const learned=!practice && A.skillLibrary?.ability(id);
      const fire=!practice && id==='fire' && selectedFire;
      const blaze=fire==='blaze', wheel=fire==='wheel';
      const symbol=blaze || wheel ? fire : window.ArenaRecipes.symbol(id);
      const name=practice?.slots[i] || (fire ? A.outcomeById(fire==='ember'?'spray':fire).name : ability?.name) || '空位';
      const reasons=!practice && ability?.kind==='element' ? game.gate(id).reasons : [];
      const blocked=reasons[0] || (!practice && !learned && ability && !A.weightTotal(game.config,id) ? '此键招式全部停用' : '');
      if(practice || (ability && !blocked)) hasSkill=true;
      const el=document.createElement('button');
      el.type='button';el.className='skill';el.dataset.skill=id || 'empty';el.dataset.slot=i;
      if (practice) el.dataset.practiceSlot=practice.street[i];
      if (learned) el.dataset.element=symbol;
      if(blaze) el.classList.add('blaze-key');
      if(wheel) el.classList.add('wheel-key');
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
    byId('recoverKit').hidden=watching || hasSkill;
  }
  function activate(index,token) {
    if(watching || tuning || bindings.has(token)) return;
    if(ui.paused) {
      if(!practiceKit() && !game.config.slots[index]) open('skills');
      else notify('按空格继续试炼');
      return;
    }
    advance(performance.now());
    bindings.set(token,index);
    stamps[index]=performance.now()+110;
    if(!game.press(index)) {
      // The engine records the rejected edge and invalidates a guided prefix.
      if(!practiceKit() && !game.config.slots[index]) {open('skills');return;}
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
    const dx=drag?.dx || x,dy=drag?.dy || y;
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
    drag.dx = length>5 ? Math.round(dx/length*16) : 0;
    drag.dy = length>5 ? Math.round(dy/length*16) : 0;
    byId('thumb').style.transform='translate('+drag.dx+'px,'+drag.dy+'px)';
    updateMove();
  }
  function pointerStart(e) {
    if(e.button!==0 || watching || drag) return;
    const target=e.currentTarget;
    if(target===stage) {
      focusStage();
      if(placement || (panel==='scene' && picking)) {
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
    if(key==='Escape') {
      e.preventDefault();
      if(e.repeat) return;
      if(tuning || browsing) closeTune();
      else if(placement) setPlacement(null);
      else if(buildPanel?.close()) return;
      else if(panel) close();
      else if(watching) leaveReplay();
      else open(last);
      return;
    }
    if(tuning || e.target.matches?.('input,textarea,[contenteditable=true]')) return;
    if(fireBar && !panel && !watching && !ui.paused && !e.shiftKey &&
        !e.target.matches?.('select,[contenteditable]')) {
      const choice=A.fireTrials.find(row=>'Key'+row.key===key);
      if(choice) {
        e.preventDefault();
        if(!e.repeat) switchFire(choice.id);
        return;
      }
    }
    if(e.target.matches?.('select') && (key.startsWith('Arrow') || key==='Space' || key==='Enter')) return;
    if(key==='Space' && keyboardNavigation && e.target.matches?.('button,summary')) return;
    const handled=moves.includes(key) || Object.hasOwn(skills,key) ||
      ['KeyQ','KeyE','KeyR','Space','KeyP','F8','F9'].includes(key);
    if(!handled) return;
    e.preventDefault();if(e.repeat) return;
    if(key==='KeyQ' || key==='KeyE') {rotate(key==='KeyQ'?-1:1);return;}
    if(browsing && tierMobile.matches) return;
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

  // Read the same input clock and slot IDs during live play, pause and replay.
  const {burn:blazeBurn,swords:blazeGuard,recast}=A.outcomeById('blaze').hit;
  const wheelHit=A.outcomeById('wheel').hit, wheelMotion=A.motionById('motion.wheel');
  const volleyRate=count=>Math.round(recast.multipliers[count]*100)+'%';
  const volleyHint=count=>count ? count+'剑 · 结算'+volleyRate(count) : '0剑 · 仅下劈';
  const countdown=ticks=>(Math.ceil(ticks*10/A.Hz)/10).toFixed(1)+' s';
  const blazeHud=document.createElement('div');
  blazeHud.id='blazeHud';
  blazeHud.hidden=true;
  blazeHud.setAttribute('role','group');
  blazeHud.setAttribute('aria-label','火系试炼');
  const bladeMark='<svg viewBox="0 0 12 24" fill="currentColor" aria-hidden="true">'+
    '<path d="M6 0 9 5 8 15h3v2H7v4l1 1-2 2-2-2 1-1v-4H1v-2h3L3 5Z"/>'+
    '<path fill="#301911" d="M6 5h1v9H6Z"/></svg>';
  blazeHud.innerHTML='<span class="blaze-slots">'+bladeMark.repeat(3)+'</span>'+
    '<b class="blaze-time"></b><span class="blaze-prompt"></span>'+
    '<span class="blaze-points" title="本轮灼炎斩、飞剑、灼烧、引燃结算、坠轮冲击与火场伤害">累计伤害 <b>0</b></span><i></i>';
  const marks=blazeHud.querySelector('.blaze-slots'), time=blazeHud.querySelector('.blaze-time');
  const prompt=blazeHud.querySelector('.blaze-prompt'), damage=blazeHud.querySelector('.blaze-points b');
  const life=blazeHud.querySelector('i');
  const fireHudReady=typeof byId('dock').before==='function';
  if (fireHudReady) byId('dock').before(blazeHud);

  // Mutate only the fire button's presentation. Rebuilding the dock here
  // would break a pointer capture in progress or a held key during replay.
  function fireButton(index,equipped,mode,count) {
    const el=dock[index];
    if (!el || el.classList.contains('blocked') || (el.dataset.blaze===mode && el.dataset.swords===String(count))) return;
    el.dataset.blaze=mode;
    el.dataset.swords=String(count);
    const open=mode==='open', locked=mode==='reserved', special=equipped || open || locked;
    const name=open ? (count ? '再斩':'下劈') : locked ? '二段斩' : equipped ? '灼炎斩' : '火焰';
    const detail=open ? '灼炎斩 · '+volleyHint(count) : locked ? '灼炎斩 · 二段已接续' : name;
    el.classList.toggle('blaze-key',!!special);
    el.querySelector('.skill-figure').innerHTML=icon(open || locked ? 'blazeReturn' : equipped ? 'blaze' : 'fire');
    el.querySelector('.skill-info b').textContent=name;
    el.title=(index+1)+' / '+arrows[index]+' · '+detail;
    el.setAttribute('aria-label',(index+1)+'号键 · '+detail);
  }

  function swordStatus(s,c) {
    if (!fireHudReady) return;
    const fire=c.slots.indexOf('fire')+1, attack=A.weightTotal(c,'attack') ? c.slots.indexOf('attack')+1 : 0;
    const reservoir=s.swords, ready=reservoir?.slots || [];
    const casting=s.action?.outcomeId==='blaze' && !s.action.skipGuard, airborne=!!s.flights?.length;
    const selected=selectedFire, equipped=selected==='blaze';
    const wheel=selected==='wheel', spinning=s.action?.outcomeId==='wheel' && !s.action.skipField;
    const second=casting && s.action.blazeStage===2;
    const reserved=second || reservoir?.reserved || s.queue.some(e=>e.blazeStage===2);
    const left=reservoir && !reserved ? Math.max(0,reservoir.expires-s.clock) : 0;
    const field=s.wheelFields?.at(-1);
    const fieldLeft=field ? Math.max(0,field.expires-s.clock) : 0;
    if (fire && (equipped || reservoir || reserved || dock[fire-1]?.dataset.blaze))
      fireButton(fire-1,equipped,reserved?'reserved':left?'open':'idle',ready.length);
    const guide=blazeTrialPage && (selected==='ember' || selected==='spray');
    blazeHud.hidden=!(equipped || wheel || casting || spinning ||
      reservoir || airborne || reserved || guide || fieldLeft);
    if(blazeHud.hidden) return;
    const blade=equipped || !!reservoir || airborne || casting;
    marks.hidden=!blade;
    damage.parentElement.hidden=!!guide && !blade && !spinning;
    const age=s.action?.age || 0, button=fire || '火';
    const burn='灼烧 '+blazeBurn.life/A.Hz+' 秒，最多 '+blazeBurn.limit+' 层';
    const combo=button+'→'+button+' 齐射';
    let status='灼炎斩',hint=attack ? [button,attack,attack,button].join(' → ') : combo;
    let help=attack ? combo+' · '+attack+' 普攻引剑点燃，留剑再斩结算' : '装配并启用攻击键可引剑追击';
    let fraction=left ? left/(reservoir.expires-reservoir.born) : 0;
    if(!blade && (wheel || ((spinning || fieldLeft) && !guide))) {
      const area=wheelHit.field, struck=spinning && s.action.confirmedTargets.length;
      const pulse='每 '+area.period/A.Hz+' 秒 '+area.damage+' 点';
      status='赤焰坠轮';
      if (spinning && age<=wheelMotion.wind) {
        const pulled=s.action.pullTargets?.length || 0;
        status=age<wheelHit.release?'举轮':'下砸';
        hint=pulled?'吸附 '+pulled+' 人':'旋涡吸附';
        help='冲击波震退 · 每人 '+wheelHit.damage+' 点 · 留下 '+area.life/A.Hz+' 秒火场';
      } else if (fieldLeft) {
        const fields=s.wheelFields.length;
        status=countdown(fieldLeft);
        hint=spinning ? struck?'震退 '+struck+' 人':'冲击落空' : fields>1 ? fields+' 处火场':'火场灼烧';
        help=(fields>1?'最新火场计时':'留在火场内')+' · '+pulse;
        fraction=fieldLeft/(field.expires-field.born);
      } else {
        hint=button+' 吸附 · 震退';
        help='坠击 '+wheelHit.damage+' 点 · 火场 '+area.life/A.Hz+' 秒，'+pulse;
      }
    } else if(!blade && guide) {
      const arc=selected==='ember';
      status=arc?'焰弧横扫':'喷焰';
      hint=arc?button+' → '+attack+' 连招':button+' 单招';
      help=arc?'喷焰后 '+Number((c.window/A.Hz).toFixed(3))+' 秒内接攻击':'朝正前方持续喷焰';
    } else if (reserved) {
      const hit=second && s.action.confirmedTargets?.length;
      const count=hit ? s.action.volleyCount : reservoir ? ready.length : !second ? blazeGuard.count : 0;
      status=second?'二段斩':'已接续';
      const miss=second && !hit && age>=recast.wind+recast.active;
      const burst=hit && count && s.fx.find(f=>f.type==='detonateHit' && f.targetId===s.action.volleyTargetId);
      hint=miss ? '斜劈落空' : hit && count && !burst ? count+' 剑齐射' : volleyHint(count);
      help=miss ? '未结算灼烧' : !count ? '仅斜劈 · 灼烧余时不变'
        : burst ? '齐射目标额外 '+Number(burst.damage.toFixed(2))+' 点 · 灼烧余时减半'
        : hit ? '齐射只造成直接伤害 · 目标无灼烧' : '举剑斜劈 · 仅结算齐射目标的已有灼烧';
    } else if (left) {
      status=countdown(left);
      hint=volleyHint(ready.length);
      help=ready.length ? (attack ? attack+' 普攻引剑 · '+button+' 再斩结算齐射目标的灼烧' : button+' 再斩齐射 · 装配攻击键可引剑')
        : button+' 仍可下劈 · 灼烧不结算，余时不变';
    } else if (casting) {
      const m=A.blazeMotion(1);
      status=age<=m.wind?'凝剑':age<=m.wind+m.active?'横斩':'分剑';
      hint='等「再斩」亮起';
      help='成阵后 '+blazeGuard.life/A.Hz+' 秒内可再斩 · 留剑越多结算越高';
    } else if (airborne) {
      status='飞剑';
      const volley=s.flights.some(f=>f.volley);
      hint=volley?'余剑齐射':'追击中';
      help=volley?'余剑齐射只造成直接伤害':'追剑命中附加'+burn;
    }
    if (watching) help='回放'+(help?' · '+help:'');
    if(blazeHud.dataset.help!==help) blazeHud.dataset.help=help;
    const amount=String(Number((s.swordDamage || 0).toFixed(2)));
    if(time.textContent!==status) time.textContent=status;
    if(prompt.textContent!==hint) prompt.textContent=hint;
    if(damage.textContent!==amount) damage.textContent=amount;
    if(marks.dataset.count!==String(ready.length)) {
      marks.dataset.count=String(ready.length);
      marks.setAttribute('aria-label','剩余 '+ready.length+' 把护剑');
    }
    for(let i=0;i<3;i++) {
      const state=ready.includes(i) ? 'ready' : s.flights?.some(f=>f.slot===i) ? 'flying' : 'spent';
      if(marks.children[i].dataset.state!==state) marks.children[i].dataset.state=state;
    }
    const transform='scaleX('+fraction+')';
    if(life.style.transform!==transform) life.style.transform=transform;
  }

  // The engine alone owns eligibility and the input clock. Never infer a
  // finisher from the visible animation, a trial recipe or a recent prefix.
  function hints(now) {
    const s=game.state, latest=s.history.at(-1);
    swordStatus(s,game.config);
    const locked=watching || tuning || document.hidden || (browsing && tierMobile.matches);
    const offer=locked ? null : game.offer?.();
    const keys=offer?.keys || [], ready=keys.length>0;
    const fraction=ready ? Math.min(1,Math.max(0,offer.left/offer.total)) : 0;
    guideInput(s,ready);
    offerPanel.hidden=!ready;
    focusToggle.classList.toggle('running',ready && !s.paused && offer.rate<1);
    if(ready) {
      const label=(s.paused ? '继续后按 ' : '按 ')+keys.map(i=>i+1).join(' 或 ');
      if(offerKeys.textContent!==label) offerKeys.textContent=label;
      // The general playback multiplier changes real-time duration. The
      // offer's world rate never scales the input window a second time.
      const time=(offer.left/(A.Hz*speed)).toFixed(2)+' 秒';
      if(offerTime.textContent!==time) offerTime.textContent=time;
      gauge.setAttribute('aria-valuenow',String(Math.round(100*fraction)));
      gaugeBar.style.transform='scaleX('+fraction+')';
    } else if(offerKeys.textContent) {
      offerKeys.textContent=offerTime.textContent='';
      gauge.setAttribute('aria-valuenow','0');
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
        A.skillLibrary?.ability(latest.abilityId)?.name || A.outcomeById(latest.outcomeId)?.name || '';
    }
    if(hint.textContent!==label) hint.textContent=label;
    hint.hidden=ready || !!cue || !label || (!blazeHud.hidden && (label==='灼炎斩' || label===time.textContent));
  }
  function layout() {
    const view=byId('viewport');
    width=view.clientWidth;height=view.clientHeight;
    // Keep actors at play size behind side drawers. Only the scene editor
    // needs the complete 800 x 450 field for direct placement and inspection.
    const overview = panel==='scene';
    const canZoom=zoom && !panel && width>=860 && height>=520 && width>=height*1.17;
    zoomed=canZoom && closeView;
    if(zoom) {
      zoom.hidden=!canZoom;
      zoom.textContent=zoomed ? '全景' : '近景';
      zoom.title='切换至'+zoom.textContent;
      zoom.setAttribute('aria-label',zoom.title);
    }
    const reserve = height>400 ? 136 : 58;
    scale = overview ? Math.min(Math.max(100,height-reserve)/450,width/800) :
      Math.min(height/450,width/285);
    if(zoomed) scale*=1.35;
    stage.style.width=800*scale+'px';stage.style.height=450*scale+'px';
    position();
  }
  function position() {
    const p=game.state.player,w=800*scale,h=450*scale;
    let x=(width-w)/2,y=(height-h)/2;
    if(w>width) {
      const lookAhead=panel && width>640 ? Math.min(52,(w-width)*.12) : 0;
      x=Math.min(0,Math.max(width-w,(width-w)*(p.x-140)/520-lookAhead));
    }
    if(zoomed) {
      // Keep both cuts, the blade fan and the target inside the camera.
      // Let short lunges move naturally before following larger excursions.
      x=Math.min(0,Math.max(width-w,width*.40-p.x*scale,Math.min((width-w)/2,width*.57-p.x*scale)));
      y=Math.min(0,Math.max(height-h,height*.47-p.y*scale,Math.min((height-h)/2,height*.60-p.y*scale)));
    }
    if(panel!=='scene') {
      const bottom=height-(p.y*scale+y);
      const distance=Math.abs(p.x*scale+x-width/2);
      const clearDock=Math.min(1,Math.max(0,(290-distance)/65));
      if(!panel || width>600) y-=clearDock*Math.max(0,Math.min(height*.19,114)+(blazeHud.hidden?0:42)-bottom);
      if(!panel && width>600) x-=Math.max(0,98-(width-(p.x*scale+x)));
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
    const target=panel==='scene' && game.state.targets.find(t=>t.id===highlighted);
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
    if(ui.paused || tuning || (browsing && tierMobile.matches) || document.hidden) return;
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
      A.draw(stage,game,{debug,reducedFx});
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
    if(frameHook && !tuning) frameHook(now);
    requestAnimationFrame(frame);
  }

  // A desktop notification never replaces a running attempt by itself.
  function confirmRoutes(host) {
    const revision=routeRevision;
    host.innerHTML='<p id="routeSummary"></p>'+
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
