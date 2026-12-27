// Offline DOM adapter for the real tier drawer, simulation, gate and replay code.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
for (const source of ['../Lab/stage','../Lab/figure','../Kinetics/poses','./content/tags',
  './samples/catalog','./samples/tiers','./samples/builds','./samples/presets','./samples/absorption',
  './content/routes','./content/field','./content/shelf',
  './core/logic','./core/world','./core/game']) require(source + '.js');
const A = globalThis.Arena;
globalThis.window = {Arena:A};
require('./ui/icons.js');
require('./ui/recipes.js');
require('./ui/tiers.js');
require('./ui/skills.js');
require('./ui/tools.js');
const {disciplines, pairs} = A.tierGuide;
const {ok, equal, deepEqual, match, doesNotMatch} = assert;
const esc = text => String(text).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
let issued = 0;
function drawer(config) {
  const game = A.create({seed:713,config});
  const profiles = {free:A.defaults('free'),growth:A.defaults('growth')};
  const footer = {set innerHTML(html) { this.html = html; this.firstElementChild = {}; }};
  const host = {
    get html() { return this.body + footer.html; },
    set innerHTML(html) {
      if (this.firstElementChild) this.firstElementChild.parentNode = null;
      this.body = html;
      this.firstElementChild = {parentNode:this,querySelectorAll:()=>[]};
    }
  };
  const ui = {
    game,tierFoot:footer,escape:esc,icon:window.ArenaIcon,
    tryKit(patch, name, cue) {
      if (game.config.mode === 'growth') {
        if (Object.hasOwn(patch,'fireChoice')) {
          deepEqual(patch,{fireChoice:cue.outcomeId});
          ok(A.fireReady(game.config,patch.fireChoice));
        } else deepEqual(patch,{});
      }
      else ok(Object.keys(patch).every(k => ['slots','weights','routes'].includes(k)));
      issued++; game.configure(patch);
      const keys = cue.path.map(id => game.config.slots.indexOf(id) + 1);
      ok(keys.every(key => key >= 1 && key <= 3));
      host.cue = {name,keys,routeId:cue.routeId,outcomeId:cue.outcomeId};
      ui.refresh();
    },
    openRules() { host.openedRules = true; },
    previewRules() { return A.ruleLoadout(game.config,A.builds.recommend(A.builds.defaults(game.config.tier),game.config)); },
    switchMode(mode) {
      profiles[game.config.mode] = game.config;
      game.configure(profiles[mode]); ui.refresh();
    },
    refresh() { window.ArenaTiers(host,ui); }
  };
  ui.refresh();
  function button(key, value) {
    const marker = 'data-' + key + (value === undefined ? '' : '="' + value + '"');
    return Array.from(host.html.matchAll(/<button\b([^>]*)>/g),m => m[1]).find(s => s.includes(marker));
  }
  function click(key,value) {
    const tag = button(key,value);
    ok(tag,'Missing button ' + key + ' ' + value);
    ok(!/\bdisabled\b/.test(tag),'Inactive button ' + key + ' ' + value + ' ' + tag);
    const dataset = {};
    for (const [,k,v] of tag.matchAll(/data-([\w-]+)(?:="([^"]*)")?/g))
      dataset[k.replace(/-([a-z])/g,(_,ch) => ch.toUpperCase())] = v || '';
    const target = footer.html.includes(tag) ? footer : host;
    target.firstElementChild.onclick({target:{closest:() => ({dataset})}});
  }
  function cast(routeId) {
    const route = A.catalog.routes.find(r => r.id === routeId);
    ok(game.gate(routeId).ok,game.gate(routeId).reasons.join(' '));
    for (const key of route.path) { ok(game.press(game.config.slots.indexOf(key))); game.step(12); }
    equal(game.state.history.at(-1).routeId,routeId);
    game.step(180);
    const replay = A.create();
    replay.replay(game.tape());
    replay.step(game.state.clock);
    deepEqual(replay.config,game.config);
    deepEqual(replay.state.history,game.state.history);
    equal(replay.state.hits,game.state.hits);
  }
  return {host,game,ui,click,button,cast};
}

// Engine-only checkouts omit Sandbox. In a studio/full checkout, catch drift
// between the proposal tables and the actual Story source, including ice.
const source = path.resolve(__dirname,'../Story/Sandbox/技能元素与制作提案.md');
const combat = fs.readFileSync(path.resolve(__dirname,'../Story/GameSystems/战斗与成长体系.md'),'utf8');
equal(disciplines.length,10);
equal(new Set(disciplines.map(d => d.storyId)).size,10);
for (const d of disciplines) ok(combat.includes(d.storyId + ' ' + d.name));
equal(disciplines.find(d => d.id === 'water').ice.storyId,'E-03b');
ok(!disciplines.some(d => d.storyId === 'E-03b'));
if (fs.existsSync(source)) {
  const reference = fs.readFileSync(source,'utf8');
  const table = reference.slice(reference.indexOf('### 5.2'),reference.indexOf('### 5.3')).split('\n');
  for (const d of [...disciplines,disciplines.find(d => d.ice).ice].filter(d => d.start)) {
    const line = table.find(s => s.includes(d.storyId + ' '));
    for (const text of [d.start,...d.forms.split(' / '),d.finisher,d.weapon,d.field])
      ok(line?.includes(text),d.storyId + ' ' + text);
  }
  for (const [i,row] of pairs.entries()) {
    const key = 'F2-' + String(i+1).padStart(2,'0');
    ok(reference.split('\n').some(line => line.includes(key) && row.every(text => line.includes(text))),key);
  }
}
{
  const {game,host,click,button} = drawer(), original = game.tape();
  for (let tier = 0; tier <= 5; tier++) {
    click('tier',tier);
    for (const d of disciplines) {
      click('discipline',d.id);
      ok(button('discipline',d.id).includes('aria-pressed="true"'));
      const bound = d.id === 'body' || (tier > 0 && ['fire','wind','thunder'].includes(d.id));
      equal(!!button('tier-apply'),bound,d.id + ' / K' + tier);
      if (!bound) match(host.html,/未实装/);
      const moves={
        body:[['rush','slide','punch','kick','sweep','jump'],['drive'],['breakthrough']],
        fire:[[],['spray'],['ember','blaze'],['wheel']],
        wind:[[],['gust'],['storm']],
        thunder:[[],['bolt'],['storm']]
      }[d.id] || [];
      const listed=Array.from(host.body.matchAll(/data-technique="([^"]+)"/g),m=>m[1]);
      if (d.id==='fire') deepEqual(listed,A.fireTrials.filter(r=>r.tier<=tier).map(r=>r.id));
      deepEqual(listed.sort(),moves.slice(0,tier+1).flat().sort(),d.id + ' / K' + tier);
      if (d.id === 'fire' && tier < 3) doesNotMatch(host.html,/赤焰坠轮/);
      if (d.id === 'fire' && tier < 2) doesNotMatch(host.html,/灼炎斩|焰弧横扫/);
      if (tier >= 3 && bound && !(d.id === 'fire' && tier === 3)) match(host.html,/沿用低阶/);
      if (tier === 1 && d.id === 'water') doesNotMatch(host.html.split('<details')[0],/凝霜脆击/);
      if (tier === 3 && d.id === 'water') match(host.html.split('<details')[0],/冰分支 · 凝霜脆击/);
    }
  }
  deepEqual(game.tape(),original);
  equal(issued,0);
}
// Real key edges in both modes. Viewing a higher tier grants nothing, and
// choosing the sweep always restores the spray prefix after either finisher.
for(const mode of ['free','growth']) {
  const {game,click,button,host}=drawer({mode,tier:3,story:true,awakened:true,
    acquired:{fire:true},masteries:{fire:60},...A.fireTrial('blaze',true),
    routes:mode==='growth'?A.routeDefaults('growth'):{ember:false}});
  const before=game.tape();
  click('discipline','fire'); click('tier',2);
  doesNotMatch(host.html,/赤焰坠轮/);
  click('tier',3);
  deepEqual(game.tape(),before);
  for (const id of ['wheel','spray','blaze','ember','wheel','blaze']) {
    click('technique',id);
    if (id==='blaze') match(host.html,/3 → 3/);
    if (id==='ember') match(host.html,/3 → 2/);
    ok(button('tier-apply'));
    click('tier-apply');
    equal(A.equippedFire(game.config),id);
    ok(game.press(2));
    equal(game.state.history.at(-1).outcomeId,id==='ember'?'spray':id);
    if (id==='ember') {
      game.step(10); ok(game.press(1)); equal(game.state.history.at(-1).routeId,'ember');
    }
    if (id==='blaze') {
      game.step(94); ok(game.press(1)); equal(game.state.history.at(-1).outcomeId,'punch');
      game.step(55); ok(game.press(2)); equal(game.state.history.at(-1).blazeStage,2);
    }
    game.step(160);
  }
  const replay=A.create();
  replay.replay(game.tape()); replay.step(game.state.clock);
  deepEqual(replay.config,game.config);
  deepEqual(replay.state,game.state);
}
{
  const {game,click,button,host}=drawer({mode:'growth',tier:2,story:true,awakened:true,
    acquired:{fire:true},masteries:{fire:100},slots:['dash','attack','fire']});
  click('discipline','fire');
  ok(button('technique','blaze')); ok(!button('technique','wheel'));
  const before=game.tape();
  click('tier',3); click('technique','wheel');
  ok(!button('tier-apply')); ok(button('tier-rules'));
  deepEqual(game.tape(),before);
  click('tier',2);
  doesNotMatch(host.html,/赤焰坠轮/);
}
for(const row of A.fireTrials) {
  const game=A.create({config:A.fireTrial(row.id,true)});
  equal(A.equippedFire(game.config),row.id);
  const choice=row.id==='ember'?{kind:'route',key:row.id}:{kind:'outcome',key:row.id};
  ok(window.ArenaTierTarget(game,choice));
  equal(game.config.weights.punch,100); equal(game.config.weights.kick,0);
  equal(game.config.weights.sweep,0);
  equal(A.activeRoutes(game.config).length,row.id==='ember'?1:0);
  game.configure({slots:['fire','dash','attack']});
  game.configure(A.fireSelection(game.config,row.id).patch);
  deepEqual(game.config.slots,['fire','dash','attack']);
  equal(A.equippedFire(game.config),row.id);
}
// The comparison page shares one recorded setup. A direct slash sees one
// target. Changing the fire selection preserves the same four wheel targets.
{
  const g=A.create({config:A.blazeTrial(true)});
  ok(A.prepareFireTrial(g));
  const initial=g.tape(), ids=g.state.targets.map(t=>t.id);
  ok(!A.prepareFireTrial(g)); deepEqual(g.tape(),initial);
  const s=g.state;
  g.press(2); g.step(115); g.press(2); g.step(110);
  equal(s.swordDamage,78);
  equal(s.targets.filter(t=>t.swordDamage).length,1);
  ok(s.targets.every(t=>!t.burn));
  const clock=s.clock;
  g.configure(A.fireSelection(g.config,'wheel').patch);
  equal(g.state,s);equal(s.clock,clock);deepEqual(s.targets.map(t=>t.id),ids);
  g.press(2);g.step(1);
  const pulled=s.action.pullTargets.slice();
  equal(pulled.length,4);
  g.step(82);equal(s.action.pullTargets.length,4);equal(s.wheelFields.length,0);
  g.step(1);deepEqual(s.action.confirmedTargets.slice().sort(),pulled.slice().sort());
  equal(s.swordDamage,78+4*50);
  const field=s.wheelFields[0];
  equal(field.expires-field.born,A.Hz*3);
  g.step(60);equal(s.swordDamage,78+4*55);
  ok(s.targets.every(t=>!t.burn));
  g.step(field.expires-s.clock);equal(s.wheelFields.length,0);
  const replay=A.create(); replay.replay(g.tape()); replay.step(s.clock);
  deepEqual(replay.state,s);
}
for (const pursuits of [1,2,3]) {
  const g=A.create({config:A.blazeTrial(true)});
  ok(A.prepareFireTrial(g));
  g.press(2); g.step(115);
  for(let i=0;i<pursuits;i++){g.press(1);g.step(70);}
  const s=g.state, target=s.targets.find(t=>t.burn);
  const expires=target.burn.expires;
  equal(s.swords.slots.length,3-pursuits);
  g.press(2);g.step(54);
  const burst=s.events.find(e=>e.type==='burn_detonated');
  equal(s.action.volleyCount,3-pursuits);
  if (pursuits===3) {
    equal(s.action.volleyTargetId,null);ok(!burst);
    equal(target.burn.expires,expires);ok(s.action.confirmedTargets.includes(target.id));
  } else {
    equal(s.action.volleyTargetId,target.id);equal(burst.multiplier,pursuits===1?1.25:1);
    equal(target.burn.expires,burst.clock+(expires-burst.clock)/2);
    if (pursuits===1) {
      // A second formation can still catch the shortened burn from the first.
      g.step(49);g.press(2);g.step(104);g.press(2);g.step(52);
      equal(s.action.volleyCount,3);
      equal(s.events.filter(e=>e.type==='burn_detonated').at(-1).multiplier,1.5);
    }
  }
}
// Live changes preserve remapped input, physical weights and unrelated routes.
for(const slots of [['fire','dash','jump'],['fire','dash','attack'],['dash','jump','attack']]) {
  const game=A.create({config:{slots,weights:{rush:0,slide:100,punch:0,kick:100,sweep:0},routes:{wings:true,drive:true}}});
  const initial=game.config;
  for(const id of ['blaze','wheel','ember','spray','ember','blaze']) {
    const {patch,reason}=A.fireSelection(game.config,id);
    if (!slots.includes('fire') || (id==='ember' && !slots.includes('attack'))) {
      ok(!patch); match(reason,slots.includes('fire')?/攻击键/:/火焰/); continue;
    }
    ok(patch,reason);
    game.configure(patch);
    equal(A.equippedFire(game.config),id);
    deepEqual(game.config.slots,slots);
    for (const key of ['rush','slide','punch','kick','sweep','jump']) equal(game.config.weights[key],initial.weights[key]);
    for (const route of A.catalog.routes) if(route.id!=='ember')
      equal(A.routeEnabled(game.config,route.id),A.routeEnabled(initial,route.id));
  }
}
{
  const game=A.create({config:{slots:['fire','attack','dash'],weights:{punch:0,kick:0,sweep:0}}});
  match(A.fireSelection(game.config,'ember').reason,/启用攻击键/);
  ok(A.fireSelection(game.config,'wheel').patch);
}
{
  const {game,click,button,host} = drawer();
  click('tier',0); click('technique','kick'); click('tier-slot',0);
  click('discipline','wood'); click('tier',5); click('discipline','body'); click('tier',0);
  ok(button('technique','kick').includes('aria-pressed="true"'));
  ok(button('tier-slot',0).includes('aria-pressed="true"'));
  click('tier-apply');
  deepEqual(game.config.slots,['attack','dash','jump']);
  deepEqual(host.cue,{name:'正踢',keys:[1],routeId:null,outcomeId:'kick'});
  equal(game.config.mode,'free'); equal(game.config.tier,1);
  ok(game.press(0)); equal(game.state.history.at(-1).outcomeId,'kick');
}
{
  const {game,click,host,cast} = drawer({mode:'free',tier:1,awakened:false});
  click('technique','drive'); click('tier-apply');
  equal(game.config.mode,'free'); ok(!game.config.awakened && !game.config.story);
  cast('drive');
  click('tier',2); click('technique','breakthrough');
  equal(game.config.tier,1); match(host.html,/创造模式/);
  click('tier-apply'); cast('breakthrough');
  equal(game.config.proficiency,0);
  match(host.html,/已替代/);
  click('technique','drive'); match(host.html,/关闭腾跃震击/);
  click('tier-apply'); equal(game.config.tier,1); cast('drive');
  click('technique','breakthrough'); click('tier-apply'); cast('breakthrough');
  click('tier-trials'); click('technique','rising'); click('tier-apply'); cast('rising');
}
for (const [id,move] of [['fire','spray'],['wind','gust'],['thunder','bolt']]) {
  const {game,host,click} = drawer();
  click('discipline',id); click('technique',move); click('tier-slot',2);
  match(host.html,/换下跳跃/);
  click('tier-apply');
  equal(game.config.mode,'free'); equal(game.config.acquired[id],false);
  ok(game.press(2)); equal(game.state.history.at(-1).outcomeId,move);
  equal(Object.values(game.config.acquired).filter(Boolean).length,0);
  doesNotMatch(host.html,/临时模拟|模拟获得|自由试验|成长模拟/);
}
// A K2 breakthrough needs the higher proficiency, even with identical input.
// The lower winner must not appear to have replaced the locked higher action.
{
  const {game,button,host,ui,click} = drawer({mode:'growth',tier:2,story:true,proficiency:39});
  match(button('technique','breakthrough'),/缺条件/);
  ok(!button('tier-apply') && !button('tier-slot')); match(host.html,/熟练度需达到 40/);
  const snapshot = game.tape();
  click('tier-rules'); ok(host.openedRules); deepEqual(game.tape(),snapshot);
  click('technique','drive'); click('tier-apply'); deepEqual(game.tape(),snapshot);
  deepEqual(host.cue,{name:'滑步突刺',keys:[1,2],routeId:'drive',outcomeId:'drive'});
  const stale = host.firstElementChild;
  click('tier',4);
  stale.onclick({target:{closest:() => ({dataset:{tierApply:''}})}});
  deepEqual(game.tape(),snapshot);
  ui.watching = true; ui.refresh();
  match(button('tier-creative'),/disabled/);
}
for (const slot of [0,1,2]) {
  const {game,click,cast} = drawer({mode:'free',tier:0,awakened:false,weights:{spray:0}});
  click('tier',2); click('discipline','fire'); click('technique','ember'); click('tier-slot',slot);
  equal(game.config.tier,0); click('tier-apply');
  equal(game.config.slots[slot],'fire'); ok(game.config.slots.includes('attack')); cast('ember');
  equal(game.config.tier,0); equal(game.config.masteries.fire,0); ok(!game.config.acquired.fire);
}
{
  const {game,click,button,host,cast,ui} = drawer({mode:'growth',tier:1,story:true,acquired:{fire:true},
    slots:['fire','attack','dash'],masteries:{fire:8}});
  const original = game.config;
  click('tier',2); click('discipline','thunder'); click('technique','storm');
  ok(!button('tier-apply') && !button('tier-slot'));
  match(host.html,/尚未获得风系/); match(host.html,/尚未获得雷系/);
  equal(game.config,original);
  click('tier-creative'); equal(game.config.mode,'free');
  ok(button('technique','storm').includes('aria-pressed="true"'));
  click('tier-slot',2); click('tier-apply');
  deepEqual(host.cue,{name:'风雷折击',keys:[3,2],routeId:'storm',outcomeId:'storm'});
  deepEqual(game.config.acquired,{fire:false,wind:false,thunder:false});
  deepEqual(game.config.masteries,{fire:0,wind:0,thunder:0});
  cast('storm');
  const creative = game.config;
  click('tier',4); click('discipline','body'); click('technique','kick'); click('tier-slot',1);
  ui.switchMode('growth'); deepEqual(game.config,original);
  ok(button('tier',2).includes('aria-pressed="true"'));
  ok(button('discipline','thunder').includes('aria-pressed="true"'));
  ok(!button('tier-slot')); click('tier',1); click('discipline','fire');
  ui.switchMode('free'); deepEqual(game.config,creative);
  ok(button('tier',4).includes('aria-pressed="true"'));
  ok(button('technique','kick').includes('aria-pressed="true"'));
  ok(button('tier-slot',1).includes('aria-pressed="true"'));
}
{
  const seed = A.settings(null,{mode:'growth',tier:2,story:true,awakened:true,
    acquired:{wind:true,thunder:true},masteries:{wind:75,thunder:70}});
  const build = A.builds.defaults(2);
  const body = A.ruleLoadout(seed,A.builds.recommend(build,seed)).config;
  const blocked = drawer(body);
  blocked.click('discipline','wind'); ok(!blocked.button('tier-apply'));
  build.counts.energy = build.level - 1;
  const ready = drawer(A.ruleLoadout(seed,A.builds.recommend(build,seed)).config);
  ready.click('discipline','wind'); ok(ready.button('tier-apply'));
  const before = ready.game.tape();
  ready.click('tier-apply'); deepEqual(ready.game.tape(),before); ready.cast('storm');
}
// A three-key extension may be pre-empted by several successively winning
// prefixes. All proposed switches are visible and require one explicit apply.
{
  A.loadRoutes([{schema:'arena-route/1',id:'triple',name:'三段测试',description:'三键试验',
    path:['dash','attack','dash'],outcome:'ram',trial:false,
    requirements:{tier:3,story:true,awakened:true,mastery:0,proficiency:0}}]);
  const {game,host,click,cast} = drawer({mode:'free',tier:3,routes:{drive:true,breakthrough:true}});
  click('technique','triple');
  match(host.html,/关闭腾跃震击/); match(host.html,/关闭滑步突刺/);
  ok(game.gate('breakthrough').ok);
  click('tier-apply'); cast('triple'); A.loadRoutes([]);
}
// Guided practice is separate from campaign gates. The skills browser covers
// extensions while the compact tuning summary counts only built-in recipes.
for (const mode of ['free','growth']) {
  const {game,host,click} = drawer({mode,guided:true,tier:1,story:false,awakened:false});
  ok(game.gate('drive').ok);
  match(host.html,/无需觉醒或剧情进度，不计入战役解锁/);
  click('discipline','fire');
  match(host.html,/无需觉醒或剧情进度，不计入战役解锁/);
  doesNotMatch(host.html,/觉醒、剧情达标后，试炼/);
}
{
  A.loadRoutes([{schema:'arena-route/1',id:'body-three',name:'三步扩展',description:'重复输入',
    path:['attack','attack','dash'],outcome:'ram',trial:false,
    requirements:{tier:3,story:true,awakened:true,mastery:0,proficiency:0}}]);
  try {
    const {game,ui,host} = drawer({mode:'growth',guided:true,tier:3,story:true,awakened:true});
    ok(game.gate('body-three').ok);
    for (const render of [window.ArenaTiers,window.ArenaPanels.skills]) {
      render(host,ui);
      match(host.body,/连招 2\/2/);
      match(host.body,/三步扩展/);
      match(host.body,/K3 起，规则模式可用达标的三键扩展/);
    }
    const nodes = new Map();
    const tools = {querySelector(id) {
      if (!nodes.has(id)) nodes.set(id,{});
      return nodes.get(id);
    }};
    ui.guidedRoutes = window.ArenaRecipes({mode:'free',guided:true,tier:5}).builtIns;
    ui.ruleConfig = game.config;
    ui.tune = (_,render) => render(tools,ui);
    window.ArenaPanels.cheats(tools,ui);
    match(tools.innerHTML,/内置连招 · 1 → 2 位移接直拳/);
    tools.querySelector('#tool-tune').onclick();
    match(tools.innerHTML,/内置连招条件 · 1 招可用/);
    match(tools.innerHTML,/扩展配方及条件请到「招式」查看/);
    doesNotMatch(tools.innerHTML,/三步扩展/);
  } finally { A.loadRoutes([]); }
}
// The same control supports the full offline extension allowance while keeping
// a bounded set of options and unique focus keys on screen.
{
  const rows = Array.from({length:A.routeLimits.maxRoutes},(_,i) => ({
    schema:'arena-route/1',id:'extra-' + i,name:'备选 ' + i,description:'替代分支',
    path:['dash','attack'],outcome:'kick',trial:false,alternative:true,
    requirements:{tier:2,story:true,awakened:true,mastery:0,proficiency:0}
  }));
  A.loadRoutes(rows,rows.map(row => 'Arena/samples/routes/'+row.id+'.json'));
  const {game,host,click,button,cast} = drawer({mode:'free',tier:2,routes:{breakthrough:true}});
  ok((host.html.match(/data-technique=/g) || []).length <= 9);
  click('turn',1);
  click('technique','extra-2'); equal(game.config.routes['extra-2'],false);
  click('tier-apply'); equal(game.config.routes.breakthrough,false); cast('extra-2');
  const search = value => host.firstElementChild.oninput({target:{dataset:{tierFind:''},value}});
  const snapshot = game.tape();
  search('no results'); ok(!host.html.includes('data-tier-apply'));
  const last = rows.at(-1);
  search(last.name); ok(button('technique',last.id));
  search(last.id+'.json'); ok(button('technique',last.id));
  deepEqual(game.tape(),snapshot);
  click('tier-apply'); cast(last.id);
  deepEqual(host.cue,{name:last.name,keys:[1,2],routeId:last.id,outcomeId:'kick'});
  A.loadRoutes([]);
}
console.log('Tier drawer passed: 60 filters, rule eligibility, explicit mode switch, isolated gear, choice retention, locked proposals, upgrades, prefix recovery, replays and search among',A.routeLimits.maxRoutes,'alternatives.');
