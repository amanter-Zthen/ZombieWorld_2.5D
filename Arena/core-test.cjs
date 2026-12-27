// Run with node Arena/core-test.cjs. No host, network, browser or third-party modules.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
for (const source of ['../Lab/stage','../Lab/figure','../Kinetics/poses','./content/tags',
  './samples/catalog','./samples/tiers','./samples/builds','./samples/presets','./samples/absorption',
  './content/routes','./content/field','./content/shelf','./core/logic','./core/world','./core/game','./core/view'])
  require(source + '.js');
const A = globalThis.Arena, C = A.catalog;
const {equal, deepEqual, ok, throws} = assert;
let checks = 0, scenarios = 0;
function test(label, run) {
  try { run(); checks++; }
  catch (error) { error.message = label + ' — ' + error.message; throw error; }
}
const clone = value => JSON.parse(JSON.stringify(value));
const basic = ['dash','attack','jump'], fire = ['dash','attack','fire'];
const events = (g,type) => g.state.events.filter(e => e.type === type);
const starts = g => events(g,'attack_start');
const hits = g => events(g,'resolved_damage_or_control');
const route = id => C.routes.find(r => r.id === id);
const clip = role => C.motions.find(m => m.role === role);
const skill = id => C.outcomes.find(o => o.id === id);
const growth = {mode:'growth',tier:2,awakened:true,story:true,fire:true,proficiency:40,mastery:30};
const fixed = {rush:100,slide:0,punch:100,kick:0,sweep:0};
const newGame = config => A.create({config});
function press(g,ids,gap=0) {
  ids.forEach((id,i) => {
    if (i) g.step(gap);
    ok(g.press(g.config.slots.indexOf(id)), 'rejected ' + id);
  });
}
function parity(g) {
  const other = A.create({seed:0});
  const saved = clone(g.tape());
  other.replay(saved);
  if (saved.duration) other.step(saved.duration + 7);
  deepEqual(other.state,g.state);
  deepEqual(other.config,g.config);
  deepEqual(other.tape(),saved);
}

test('public contract has no legacy game globals', () => {
  for (const key of ['BodySim','CitySim','BodyKit','BodyRegistry']) equal(globalThis[key],undefined);
  equal(A.Hz,120);
  deepEqual(A.defaults().slots,basic);
  const draft = A.defaults();
  draft.routes = {rising:false};
  equal(newGame(draft).config.routes.rising,false);
  equal(A.defaults().routes.rising,true);
  for (const rows of [C.abilities,C.outcomes,C.routes,C.motions,C.tags,C.visuals,C.bridges]) {
    equal(new Set(rows.map(r => r.id)).size,rows.length);
    ok(rows.every(r => r.name && r.id));
  }
  for (const a of C.abilities) for (const id of a.outcomes) ok(skill(id));
  for (const r of C.routes) {
    ok(skill(r.outcome));
    ok(r.path.every(key => C.abilities.some(a => a.id === key)));
  }
  for (const o of C.outcomes) ok(C.motions.some(m => m.id === o.motionId));
  equal(new Set(C.outcomes.map(o => o.branchId)).size,C.outcomes.length);
});
test('motion production identifiers survive reordering and shared poses', () => {
  const roles = 'idle walk turn rush slide punch kick sweep jump spray uppercut slam ram wall wing drive breakthrough ember recoil fall recover gust bolt storm'.split(' ');
  const codes = new Map(roles.map((name,i) => [name,'M-' + String(i+1).padStart(4,'0')]));
  equal(new Set(C.motions.map(m => m.code)).size,C.motions.length);
  for (const m of C.motions.slice().reverse()) {
    if (codes.has(m.role)) equal(m.code,codes.get(m.role));
    ok(/^M-\d{4,}$/.test(m.code) && m.description && m.review);
    ok(m.bridges.every(k => C.bridges.some(b => b.id === k)));
    ok(C.visuals.some(v => v.id === m.visualId && v.poseId === m.poseId));
    ok(m.drawings === null || (Number.isSafeInteger(m.drawings) && m.drawings >= 0));
    ok(m.wind + m.active <= m.duration && m.cancel < m.duration);
    deepEqual(m.poseKeys[0],[0,0]);
    deepEqual(m.poseKeys.at(-1),[1,1]);
    m.poseKeys.slice(1).forEach(([x,y],i) => ok(x > m.poseKeys[i][0] && y >= m.poseKeys[i][1]));
  }
  for (const role of roles) ok(clip(role));
  equal(clip('punch').poseId,clip('drive').poseId);
  assert.notEqual(clip('punch').visualId,clip('drive').visualId);
  const m = clip('breakthrough'), retimed = {...m,poseKeys:[[0,0],[.5,.85],[1,1]]};
  for (let t=0;t<=m.duration;t++) deepEqual(A.motionSample(m,t),A.motionSample(retimed,t));
});
test('resolved Field snapshots and failed imports stay detached', () => {
  const fallback = A.maps;
  const raw = {};
  for (const name of ['Maps','Enemies','Encounters']) {
    const dir = path.join(__dirname,'../Field',name);
    raw[name.toLowerCase()] = fs.readdirSync(dir).filter(f => f.endsWith('.json'))
      .map(f => JSON.parse(fs.readFileSync(path.join(dir,f),'utf8')));
  }
  const before = A.create(), maps = A.loadField(raw);
  for (const id of ['city-07','open-lane']) {
    const map = maps.find(m => m.id === id);
    ok(map && map.targets.length && map.props.length);
    const g = A.create({mapId:id});
    equal(g.state.mapId,id);
    deepEqual(g.state.map,map);
    assert.notEqual(g.state.map,map);
    const actors = [g.state.player,...g.state.targets];
    ok(actors.every(t => t.bodyId === 'BODY-001'));
    equal(new Set(actors.map(t => t.id)).size,actors.length);
    assert.notEqual(actors[0].visualId,actors[1].visualId);
    assert.notEqual(actors[1].id,actors[1].placementId);
  }
  deepEqual(before.state.map,fallback.find(m => m.id === 'city-07'));
  const bad = clone(raw);
  const city = bad.encounters.find(e => e.mapId === 'city-07');
  ok(city?.entities.length,'city-07 needs a placement for the out-of-bounds test');
  city.entities[0].x = -1;
  throws(() => A.loadField(bad),/人偶越界/);
  equal(A.maps,maps);
  const renamed = clone(raw);
  renamed.enemies.find(e => e.id === 'training-dummy').name = 'Renamed target';
  A.loadField(renamed);
  const edited = A.create({mapId:'open-lane'});
  ok(edited.place(270,232));
  const count = edited.state.targets.length;
  edited.reset({keepTargets:true});
  equal(edited.state.resetWarning,'');
  equal(edited.state.targets.length,count);
  parity(edited);
  A.maps = fallback;
  A.shelf.refresh();
});
test('new binary tags propagate from one source, metal and armor stay independent', () => {
  const tag = {id:'tag:temporary',name:'test',default:1};
  C.tags.push(tag);
  try {
    const g = newGame(), t = g.state.targets[0];
    equal(t.tags[tag.id],1);
    ok(g.tag(t.id,tag.id,0));
    equal(g.state.player.tags[tag.id],1);
    equal(t.tags['tag:training'],1);
    ok(g.tag(t.id,'tag:metal',1));
    equal(t.tags['tag:armored'],0);
    ok(g.tag(t.id,'tag:armored',1));
    ok(g.tag(t.id,'tag:metal',0));
    equal(t.tags['tag:armored'],1);
    equal(g.tag(t.id,'tag:metal',2),false);
    equal(g.tag(t.id,'tag:other',1),false);
  } finally { C.tags.pop(); }
});
test('target edit commands, invalid placement, reset and playback', () => {
  const g = newGame(), s = g.state, initial = s.targets.map(t => t.id);
  for (const {x,y} of [s.player,s.targets[0],s.map.props[0],{x:-1,y:0}]) equal(g.place(x,y),null);
  const id = g.place(398,232,{'tag:boss':1});
  ok(id && !initial.includes(id));
  equal(s.targets.at(-1).tags['tag:boss'],1);
  ok(g.remove(initial[0]));
  ok(g.tag(id,'tag:training',0));
  g.step(5);
  g.resetTargets();
  equal(s.targets.length,initial.length);
  ok(!s.targets.some(t => initial.includes(t.id) || t.id === id));
  parity(g);
});
test('retry retains custom starting marks and tags, with an independent Field reset', () => {
  const g = newGame({weights:fixed});
  const original = g.state.targets.map(t => [t.x,t.y]);
  g.remove(g.state.targets[0].id);
  const chosen = g.place(392,232,{'tag:boss':1});
  g.press(1);
  g.step(16);
  ok(g.state.targets.find(t => t.id === chosen).x > 392);
  g.reset({keepTargets:true});
  equal(g.state.resetWarning,'');
  const t = g.state.targets.find(t => t.tags['tag:boss']);
  equal(t.x,392);
  equal(t.stun,0);
  ok(g.tape().setup);
  parity(g);
  g.resetTargets();
  deepEqual(g.state.targets.map(t => [t.x,t.y]),original);
  parity(g);
  for (const target of [...g.state.targets]) g.remove(target.id);
  g.reset({keepTargets:true});
  equal(g.state.targets.length,0);
  parity(g);
  for (const x of [270,420,490]) {
    ok(g.place(x,232));
    g.reset({keepTargets:true});
    equal(g.state.resetWarning,'');
  }
  deepEqual(g.state.targets.map(t => t.x),[270,420,490]);
  equal(new Set(g.state.targets.map(t => t.placementId)).size,3);
  parity(g);
  g.move(-1,0);
  g.step(30);
  ok(g.place(g.state.map.spawn.x,g.state.map.spawn.y));
  g.reset({keepTargets:true});
  ok(g.state.resetWarning);
  equal(g.state.targets.length,original.length);
  parity(g);
});
test('swap slots, clear all, re-equip and disable an entire family', () => {
  const g = newGame();
  g.configure({slots:['attack','attack','jump']});
  deepEqual(g.config.slots,['attack','dash','jump']);
  g.configure({slots:[null,null,null]});
  for (let i=0;i<3;i++) equal(g.press(i),false);
  equal(g.activeOutcomes().length,0);
  g.configure({slots:['jump','dash','attack'],weights:{rush:0,slide:0}});
  equal(g.press(1),false);
  equal(g.gate('rising').ok,false);
  g.configure({weights:{slide:100}});
  press(g,route('rising').path);
  g.step(90);
  deepEqual(starts(g).map(e => e.outcomeId),['slide','jump','uppercut']);
  parity(g);
});
test('all variants can be fixed, mixed and disabled without rerolling a pending edge', () => {
  for (const family of C.abilities) {
    const slots = family.kind === 'element' ? ['dash','attack',family.id] : basic;
    const ids = family.outcomes;
    for (let mask=0;mask < (1 << ids.length);mask++) {
      const weights = Object.fromEntries(ids.map((id,i) => [id,mask & (1<<i) ? 100 : 0]));
      const g = newGame({slots,weights}), slot = slots.indexOf(family.id), seen = new Set();
      for (let j=0;j<100;j++) {
        equal(g.press(slot),!!mask);
        if (!mask) break;
        const locked = g.state.queue[0];
        ok(weights[locked.outcomeId]);
        seen.add(locked.outcomeId);
        g.step(132);
      }
      deepEqual([...seen].sort(),ids.filter(id => weights[id]).sort());
    }
  }
  const g = newGame({weights:fixed});
  g.press(1);
  const rng = g.state.rng;
  g.configure({weights:{punch:0,sweep:100}});
  equal(g.state.rng,rng);
  g.press(1);
  g.configure({slots:[null,null,null]});
  g.step(120);
  deepEqual(starts(g).map(e => e.outcomeId),['punch','sweep']);
  parity(g);
});
test('seeded weighted distribution, rejected inputs preserve RNG', () => {
  const g = newGame(), s = g.state;
  const counts = {punch:0,kick:0,sweep:0};
  for (let i=0;i<10000;i++) {
    A.input(s,g.config,1);
    counts[A.consume(s).outcomeId]++;
  }
  for (const [key,n] of Object.entries(counts)) ok(Math.abs(n/100 - g.config.weights[key]) < 2);
  for (let i=0;i<5;i++) ok(g.press(1));
  const rng = s.rng;
  equal(g.press(1),false);
  equal(s.rng,rng);
  g.step(200);
  equal(starts(g).length,5);
});
test('every built-in route, both dash variants, instant and human-speed entries', () => {
  for (const r of C.routes.filter(r => !r.extension)) for (const rush of [0,100]) {
    for (const gap of [0,1,6,12,30,36,40]) {
      const slots = r.id === 'storm' ? ['attack','wind','thunder'] : r.path.includes('fire') ? fire : basic;
      const g = newGame({...growth,mode:r.trial ? 'free':'growth',tier:r.requirements.tier,
        slots,fireChoice:r.id==='ember'?'ember':'auto',
        weights:{rush,slide:100-rush},acquired:{wind:true,thunder:true},masteries:{wind:30,thunder:30}});
      ok(g.gate(r.id).ok,r.id);
      press(g,r.path,gap);
      g.step(200);
      const actual = starts(g), last = actual.at(-1);
      const context = r.id + ' gap ' + gap + ' rush ' + rush;
      deepEqual(actual.map(e => e.abilityId),r.path,context);
      equal(new Set(actual.map(e => e.cast_id)).size,r.path.length);
      equal(last.outcomeId,r.outcome,context);
      equal(last.routeId,r.id,context);
      if (r.path.includes('jump')) ok(last.air,context);
      ok(hits(g).some(e => e.cast_id === last.cast_id),context);
      equal(g.state.action,null);
      equal(g.state.player.z,0);
      equal(g.state.queue.length,0);
      parity(g);
      scenarios++;
    }
  }
});
test('inclusive gap, one-tick expiry, independent input clock and no prefix veto', () => {
  for (const gap of [19,20,21]) {
    const g = newGame({window:20});
    press(g,route('rising').path,gap);
    g.step(180);
    equal(starts(g).at(-1).routeId,gap <= 20 ? 'rising' : null);
  }
  const g = newGame({window:240});
  press(g,['dash','jump']);
  g.step(160);
  equal(starts(g).at(-1).outcomeId,'jump');
  equal(events(g,'land').length,1);
  ok(g.press(1));
  equal(g.state.queue[0].routeId,null);
  for (const gap of [45,48]) {
    const fall = newGame({window:240});
    press(fall,route('falling').path,gap);
    fall.step(210);
    equal(starts(fall).at(-1).routeId,gap === 45 ? 'falling' : null);
  }
});
test('jump spam cannot refresh airtime, repeated actions remain ordered', () => {
  const g = A.create({mapId:'open-lane'});
  for (let i=0;i<480;i++) { if (!(i%15)) g.press(2); g.step(); }
  deepEqual(events(g,'land').map(e => e.clock),[95,200,305,410]);
  g.reset();
  press(g,['attack','attack','jump','dash']);
  g.step(200);
  deepEqual(starts(g).map(e => e.routeId),[null,null,null,'flying']);
  g.reset();
  press(g,['dash','jump']);
  equal(g.press(2),false);
  ok(g.press(1));
  g.step(160);
  deepEqual(starts(g).map(e => e.routeId),[null,null,'rising']);
});
test('cooldown affects the winning recipe independently of skill availability', () => {
  for (const elapsed of [119,120]) {
    const g = newGame({...growth,cooldown:120});
    press(g,['dash','attack']);
    g.step(elapsed);
    press(g,['dash','attack']);
    equal(g.state.queue.at(-1).routeId,elapsed === 120 ? 'breakthrough' : null);
  }
  const g = newGame({routes:{rising:false}});
  press(g,route('rising').path);
  equal(g.state.queue.at(-1).routeId,null);
});
test('tier, story, awakening, proficiency, acquisition and mastery intersect', () => {
  const g = newGame({...growth,tier:0});
  for (let tier=0;tier<=5;tier++) {
    g.configure({tier});
    equal(g.gate('drive').ok,tier===1);
    equal(g.gate('breakthrough').ok,tier>=2);
    equal(g.gate('rising').ok,false);
    equal(g.gate('ember').ok,false);
  }
  for (const patch of [{story:false},{awakened:false}]) {
    g.configure({...growth,...patch});
    equal(g.gate('drive').ok || g.gate('breakthrough').ok,false);
  }
  g.configure({...growth,proficiency:39});
  ok(g.gate('drive').ok);
  g.configure({proficiency:40});
  ok(g.activeOutcomes().includes('breakthrough') && !g.activeOutcomes().includes('drive'));
  g.configure({slots:fire,tier:5,fire:false});
  equal(g.gate('fire').ok || g.press(2),false);
  g.configure({fire:true,mastery:29});
  equal(g.gate('ember').ok,false);
  g.configure({mastery:30,fireChoice:'ember'});
  ok(g.gate('ember').ok);
  g.configure({tier:1});
  ok(g.gate('fire').ok && !g.gate('ember').ok);
});
test('two modes, creative switches bypass progression and remain replayable', () => {
  const g = newGame({tier:0,awakened:false,story:false,proficiency:0});
  deepEqual(g.config.routes,A.defaults('free').routes);
  ok(g.gate('rising').ok && !g.gate('drive').ok);
  for (const id of ['drive','breakthrough']) {
    g.configure({routes:{[id]:true}});
    ok(g.gate(id).ok);
    press(g,['dash','attack']);
    g.step(180);
    equal(starts(g).at(-1).routeId,id);
  }
  g.configure({slots:['wind','thunder','fire'],routes:{storm:true}});
  ok(g.gate('storm').ok);
  press(g,['wind','thunder']);
  g.step(150);
  equal(starts(g).at(-1).routeId,'storm');
  equal(g.config.tier,0);
  ok(!Object.values(g.config.acquired).some(Boolean));
  equal(g.applyRules({elements:[]}).changed,false);
  g.configure({mode:'growth',routes:{storm:false}});
  ok(!g.gate('storm').ok);
  g.applyRules();
  ok(g.config.routes.storm && !g.gate('storm').ok);
  g.configure({mode:'free',routes:{storm:true,rising:false}});
  ok(g.config.routes.storm && !g.config.routes.rising);
  parity(g);
});
test('rule repair uses real projected choices and never grants progression', () => {
  const build = A.builds.defaults(2), g = newGame({...growth,slots:['jump','attack','dash'],
    acquired:{fire:false,wind:true,thunder:true},masteries:{wind:42,thunder:38},routes:{breakthrough:false}});
  const signature = c => [c.tier,c.proficiency,c.story,c.awakened,c.acquired,c.masteries,c.fire,c.mastery];
  function apply() {
    const before = structuredClone(g.config), projection = A.builds.recommend(build,g.config);
    const preview = A.ruleLoadout(g.config,projection);
    deepEqual(before,g.config);
    const result = g.applyRules(projection);
    deepEqual(preview.config,result.config);
    deepEqual(signature(before),signature(result.config));
    equal(g.applyRules(projection).changed,false);
    ok(result.reasons.length);
    ok(Object.keys(result.patch).every(k => ['slots','routes','weights'].includes(k)));
    return result;
  }
  apply();
  deepEqual(g.config.slots,['jump','attack','dash']);
  ok(g.gate('breakthrough').ok);
  build.counts.speed = 2; apply();
  const speed = g.config.weights;
  build.counts.speed = 0; build.counts.body = 2; apply();
  ok(speed.rush > g.config.weights.rush && speed.sweep < g.config.weights.sweep);
  build.counts.body = 0; build.counts.energy = 1; apply();
  deepEqual(g.config.slots,['wind','attack','dash']);
  build.counts.energy = 2; apply();
  deepEqual(g.config.slots,['wind','attack','thunder']);
  ok(g.gate('storm').ok);
  press(g,['wind','thunder'],18);
  g.step(130);
  equal(starts(g).at(-1).routeId,'storm');
  g.configure({masteries:{thunder:29}}); apply();
  ok(!g.gate('storm').ok);
  for (const patch of [{story:false},{story:true,awakened:false},
    {awakened:true,acquired:{wind:false,thunder:false}}]) {
    g.configure(patch); apply();
    deepEqual([...g.config.slots].sort(),[...basic].sort());
  }
  parity(g);
});
test('rule adapter repairs empty, over-cap and disabled slots while preserving valid keys', () => {
  for (const tier of [0,1,2,3,4,5]) {
    const g = newGame({...growth,tier,slots:['wind',null,'thunder'],acquired:{wind:true,thunder:true},
      weights:Object.fromEntries(Object.keys(A.defaults().weights).map(id => [id,0]))});
    const result = g.applyRules({elements:['wind','thunder'],body:['attack','dash','jump']});
    equal(result.slots.filter(id => ['wind','thunder'].includes(id)).length,Math.min(2,tier));
    equal(new Set(result.slots).size,3);
    if (tier) equal(result.slots[0],'wind');
    if (tier >= 2) equal(result.slots[2],'thunder');
    for (let index=0;index<3;index++) {
      ok(g.press(index));
      g.step(140);
    }
    parity(g);
  }
});
test('K2 changes movement, shape and group response over K1', () => {
  function trace(tier) {
    const g = newGame({...growth,tier,weights:fixed});
    ok(g.place(477,264));
    press(g,['dash','attack']);
    let height = 0, lift = 0;
    const areas = new Set();
    for (let n=0;n<130;n++) {
      const s = g.step();
      if (s.action?.routeId && s.shape) areas.add(s.shape.shape);
      height = Math.max(height,s.player.z);
      lift = Math.max(lift,...s.targets.map(t => t.z));
    }
    return {areas,height,lift,n:hits(g).filter(e => e.routeId).length};
  }
  const k1 = trace(1), k2 = trace(2);
  deepEqual([...k1.areas],['lane']);
  deepEqual([...k2.areas],['disc']);
  ok(k1.height === 0 && k2.height > 40 && !k1.lift && k2.lift > 10 && k2.lift <= 18);
  equal(k1.n,1);
  equal(k2.n,2);
  ok(skill('breakthrough').hit.reach <= 45);
  ok(skill('drive').hit.stop <= 3 && skill('drive').hit.push <= 12);
});
test('individual acquisitions, mixed masteries, cap and a single linked lightning hit', () => {
  const where = {mode:'growth',tier:1,story:true,awakened:true};
  for (const id of ['fire','wind','thunder']) {
    const g = newGame({...where,slots:['dash','attack',id]});
    equal(g.press(2),false);
    g.configure({acquired:{[id]:true}});
    ok(g.press(2));
    g.step(120);
    const contacts = hits(g);
    equal(contacts.length,1);
    equal(contacts[0].targetId,'target-1');
    ok(!contacts[0].isSecondary && contacts[0].push <= 8 && contacts[0].lift === 0);
    equal(starts(g)[0].outcomeId,({fire:'spray',wind:'gust',thunder:'bolt'})[id]);
    equal(new Set(contacts.map(e => e.targetId)).size,contacts.length);
    parity(g);
  }
  const g = newGame({...where,slots:['attack','wind','thunder'],acquired:{wind:true,thunder:true}});
  deepEqual(g.activeOutcomes().sort(),['kick','punch','sweep']);
  g.configure({tier:2,masteries:{wind:30,thunder:29}});
  equal(g.gate('storm').ok,false);
  g.configure({masteries:{thunder:30,wind:29}});
  equal(g.gate('storm').ok,false);
  g.configure({masteries:{wind:30}});
  ok(g.gate('storm').ok);
  g.configure({acquired:{thunder:false}});
  equal(g.gate('storm').ok,false);
  ok(g.gate('wind').ok && !g.gate('thunder').ok);
  g.configure({acquired:{thunder:true}});
  press(g,['wind','thunder'],24);
  g.step(150);
  const storm = hits(g).filter(e => e.routeId === 'storm');
  equal(storm.length,1);
  equal(storm[0].targetId,hits(g)[0].targetId);
  equal(storm[0].linked_cast_id,hits(g)[0].cast_id);
  ok(!storm[0].isSecondary);
  parity(g);
  g.configure({slots:['fire','wind','thunder'],acquired:{fire:true}});
  equal(g.activeOutcomes().length,0);
  g.configure({mode:'free'});
  ok(['spray','gust','bolt'].every(id => g.activeOutcomes().includes(id)));
});
test('wind handoff requires a specific unblocked victim, a matching heading and the right order', () => {
  const config = {...growth,slots:['attack','wind','thunder'],acquired:{wind:true,thunder:true},
    masteries:{wind:30,thunder:30}};
  for (let gap=0;gap<=73;gap++) {
    const g = newGame(config);
    press(g,['wind','thunder'],gap);
    g.step(140);
    const gust = hits(g).filter(e => e.outcomeId === 'gust');
    const storm = hits(g).filter(e => e.outcomeId === 'storm');
    equal(gust.length,1);
    equal(storm.length,gap<=72 ? 1 : 0);
    if (gap<=72) {
      equal(storm[0].targetId,gust[0].targetId);
      equal(storm[0].linked_cast_id,gust[0].cast_id);
      ok(gust[0].clock < storm[0].clock);
    }
    parity(g);
  }
  const reverse = newGame(config);
  press(reverse,['thunder','wind'],12);
  reverse.step(140);
  deepEqual(starts(reverse).map(e=>e.outcomeId),['bolt','gust']);
  for (const reason of ['whiff','immune','late-immune','replaced','reverse','wall','crowd']) {
    const g = A.create({mapId:'open-lane',config});
    for (const t of [...g.state.targets]) g.remove(t.id);
    if (reason==='wall') {
      g.move(1,0); g.step(120); g.move(0,0);
      g.move(0,-1); g.step(33); g.move(0,0);
      ok(g.place(390,115));
      g.move(0,-1);
    } else {
      ok(g.place(reason==='whiff' ? 325 : 300,232,{'tag:invulnerable':Number(reason==='immune')}));
      if (reason==='crowd') for (const x of [240,265,330]) ok(g.place(x,232));
    }
    ok(g.press(1));
    g.step(24);
    const original = g.state.targets[0].id;
    if (reason==='late-immune') ok(g.tag(original,'tag:invulnerable',1));
    if (reason==='replaced') { ok(g.remove(original)); ok(g.place(300,232)); }
    if (reason==='reverse') g.move(-1,0);
    ok(g.press(2));
    g.step(96);
    const storm = hits(g).filter(e=>e.outcomeId==='storm');
    equal(storm.length,reason==='crowd' ? 1 : 0,reason);
    equal(events(g,'link_missed').length,reason==='crowd' ? 0 : 1,reason);
    if (storm.length) ok(hits(g).some(e=>e.outcomeId==='gust' && e.targetId===storm[0].targetId));
    parity(g);
  }
});
test('optional authored recipe and future tier slots, rejection is atomic', () => {
  const example = fs.readFileSync(path.join(__dirname,'samples/routes/README.md'),'utf8');
  const trial = JSON.parse(example.split('```json')[1].split('```')[0]);
  try {
    const list = A.loadRoutes([trial]);
    const g = newGame();
    press(g,trial.path);
    g.step(160);
    equal(starts(g).at(-1).routeId,trial.id);
    throws(() => A.loadRoutes([trial,trial]));
    throws(() => A.loadRoutes([{...trial,outcome:'missing'}]));
    throws(() => A.loadRoutes([{...trial,path:['dash','attack','fire']}]));
    equal(C.routes,list);
    for (const tier of [3,4,5]) {
      const extra = {...trial,id:'candidate-' + tier,path:['dash','attack'],trial:false,
        requirements:{...growthRequirements(),tier}};
      for (const outcome of ['drive','punch']) for (const alternative of [false,true]) {
        throws(() => A.loadRoutes([{...extra,alternative,outcome}]),/升阶.*drive/);
      }
      A.loadRoutes([extra]);
      for (const current of [tier-1,tier]) {
        const next = newGame({...growth,tier:current});
        equal(next.gate(extra.id).ok,current===tier);
        if (current===tier) {
          press(next,extra.path);
          next.step(100);
          equal(starts(next).at(-1).routeId,extra.id);
        }
      }
    }
  } finally { A.loadRoutes([]); }
  function growthRequirements() { return {...route('breakthrough').requirements}; }
});
test('guided routes cannot finish an airborne jump prefix with a ground jump', () => {
  const finish = {schema:'arena-route/1',id:'ground-jump',name:'Jump',description:'Grounded takeoff',
    path:['attack','jump'],outcome:'jump',trial:false,
    requirements:{tier:3,story:true,awakened:true,proficiency:0,mastery:0}};
  try {
    const routes = A.loadRoutes([finish]);
    const g = newGame({...growth,tier:3,guided:true});
    ok(g.gate(finish.id).ok);
    for (const path of [['jump','attack'],['jump','attack','dash'],['attack','jump','dash']]) {
      throws(() => A.loadRoutes([{...finish,path}]),/前序跳跃/);
      equal(C.routes,routes);
    }
    ok(g.press(1));
    for (let i=0;i<60 && !g.offer();i++) g.step();
    ok(g.offer()?.keys.includes(2));
    ok(g.press(2));
    g.step(140);
    equal(starts(g).at(-1).routeId,finish.id);
    parity(g);
  } finally { A.loadRoutes([]); }
});
test('K3 three-press growth, repeated keys, immediate shorter paths and explicit selection', () => {
  const requirements = {tier:3,awakened:true,story:true,mastery:0,proficiency:0};
  const row = {schema:'arena-route/1',id:'repeat',name:'Fixture',description:'Repeated press',
    trial:false,requirements,path:['attack','attack','dash'],outcome:'drive'};
  const conflict = {...row,id:'overlap',path:['dash','attack','attack'],outcome:'sweep'};
  try {
    A.loadRoutes([row,conflict]);
    throws(() => A.loadRoutes([{...row,requirements:{...requirements,tier:2}}]));
    throws(() => A.loadRoutes([{...row,path:['jump','jump','attack']}]));
    const g = newGame(growth);
    equal(g.gate('repeat').ok,false);
    g.configure({tier:3});
    ok(g.gate('repeat').ok && !g.gate('overlap').ok);
    press(g,row.path);
    g.step(160);
    deepEqual(starts(g).map(e => e.routeId),[null,null,'repeat']);
    g.reset();
    press(g,conflict.path);
    equal(g.state.queue[1].routeId,'breakthrough');
    equal(g.state.queue[2].routeId,null);
    g.reset();
    g.configure({routes:{breakthrough:false}});
    ok(!g.gate('overlap').ok && g.gate('drive').ok);
    assert.match(g.gate('overlap').reasons[0],/滑步突刺/);
    for (const mode of ['growth','free']) {
      const guided = newGame({...growth,mode,guided:true,tier:3,routes:{overlap:true}});
      assert.match(guided.gate('overlap').reasons[0],/位移接直拳/);
    }
    g.configure({routes:{drive:false}});
    ok(g.gate('overlap').ok);
    press(g,conflict.path,8);
    g.step(120);
    deepEqual(starts(g).map(e => e.routeId),[null,null,'overlap']);
    parity(g);
  } finally { A.loadRoutes([]); }
});
test('full optional catalog, one selection per input group, no phantom artwork', () => {
  const previous = C.routes.length, motionCount = C.motions.length, outcomeCount = C.outcomes.length;
  const rows = Array.from({length:A.routeLimits.maxRoutes},(_,n) => {
    const r = route(['rising','falling','vortex','wings','storm','ember'][n%6]);
    return {...clone(r),schema:'arena-route/1',id:'fixture-' + n,name:'Fixture ' + n,alternative:true};
  });
  try {
    const all = A.loadRoutes(rows);
    equal(all.length,previous+rows.length);
    equal(C.outcomes.length,outcomeCount);
    equal(C.motions.length,motionCount);
    throws(() => A.loadRoutes([...rows,{...rows[0],id:'overflow'}]));
    equal(all,C.routes);
    const g = newGame();
    ok(rows.every(r => !g.gate(r.id).ok));
    g.configure({routes:{'fixture-0':true}});
    ok(g.gate('fixture-0').ok && !g.gate('rising').ok);
    const rising = rows.findLast(r => r.outcome === route('rising').outcome).id;
    g.configure({routes:{[rising]:true}});
    ok(!g.gate('fixture-0').ok && g.gate(rising).ok);
    press(g,route('rising').path,6);
    g.step(180);
    equal(starts(g).at(-1).routeId,rising);
    const id = rows.findLast(r => r.outcome === 'storm').id;
    g.configure({...growth,slots:['attack','wind','thunder'],routes:{[id]:true},
      acquired:{wind:true,thunder:true},masteries:{wind:30,thunder:30}});
    ok(g.gate(id).ok && !g.gate('storm').ok);
    press(g,['wind','thunder']);
    g.step(120);
    equal(starts(g).at(-1).routeId,id);
    parity(g);
    const longRows = rows.map((r,i) => ({...r,id:'c'+String(i).padStart(47,'0')}));
    A.loadRoutes(longRows);
    const compact = newGame();
    compact.press(1);
    for (const row of longRows.slice(0,225)) {
      compact.configure({routes:{[row.id]:true}});
      compact.step(2);
    }
    ok(Buffer.byteLength(JSON.stringify(compact.tape())) < 1024 * 1024);
    parity(compact);
  } finally { A.loadRoutes([]); }
});
test('per-target immunity, training eligibility, hit stop, lift and recovery', () => {
  for (const immune of [0,1]) for (const training of [0,1]) {
    const g = newGame({weights:fixed}), s = g.state;
    for (const t of [...s.targets]) g.remove(t.id);
    const id = g.place(392,232,{'tag:training':training,'tag:invulnerable':immune});
    g.press(1);
    g.step(7);
    const before = s.tick;
    if (!immune) {
      ok(s.stop > 0 && s.fx.some(f => f.type === 'impact'));
      g.step(s.stop);
      equal(s.tick,before);
    }
    g.step(48);
    const contact = events(g,'potential_contact');
    equal(contact.length,1);
    const phases = s.events.filter(e => e.hit_id === contact[0].hit_id);
    ok(phases.every(e => e.targetId === id && e.cast_id === contact[0].cast_id));
    const sequence = ['potential_contact','evasion_or_spatial_immune'];
    if (!immune) sequence.push('resolved_damage_or_control','status_applied');
    if (!immune && !training) sequence.push('mastery_contribution');
    deepEqual(phases.map(e => e.type),sequence);
    equal(s.hits,1-immune);
    equal(s.targets[0].x === 392,!!immune);
    equal(g.config.proficiency,0);
    g.step(250);
    equal(s.targets[0].x,392);
    equal(s.targets[0].stun + s.targets[0].recover + s.targets[0].z,0);
    parity(g);
  }
});
test('no rule-mode mastery eligibility at K0 or before awakening, including buffered input', () => {
  for (const [tier,awakened] of [[0,false],[0,true],[1,false],[1,true]]) {
    const g = newGame({mode:'growth',tier,awakened,weights:fixed});
    ok(g.place(388,232,{'tag:training':0}));
    ok(g.press(1));
    g.configure({tier:2,awakened:true});
    g.step(60);
    const eligible = tier > 0 && awakened;
    equal(hits(g)[0].masteryEligible,eligible);
    equal(events(g,'mastery_contribution').length,Number(eligible));
    equal(g.config.proficiency,0);
    parity(g);
  }
});
function bladeTrial() {
  const g = newGame({slots:fire,weights:{...fixed,spray:0,blaze:100}});
  for (const t of [...g.state.targets]) g.remove(t.id);
  return g;
}
function wheelTrial() {
  const g=newGame(A.fireTrial('wheel',true));
  for (const t of [...g.state.targets]) g.remove(t.id);
  return g;
}
test('guided creative fire obeys tier changes while the standalone study keeps its manual pool', () => {
  const g=newGame({guided:true,tier:3,slots:fire});
  equal(g.config.weights.spray,100);
  g.configure({fireChoice:'wheel'});
  for (const [tier,expected] of [[3,'wheel'],[2,'blaze'],[1,'spray'],[0,null],[3,'wheel']]) {
    g.configure({tier});
    equal(g.gate('wheel').ok,tier>=3);
    equal(g.gate('blaze').ok,tier===2);
    equal(g.gate('spray').ok,tier===1);
    equal(g.press(2),!!expected);
    if (expected) equal(g.state.queue.at(-1).outcomeId,expected);
    g.step(165);
    parity(g);
  }
  g.configure({fireChoice:'ember'});
  ok(g.gate('ember').ok && g.config.weights.spray===100);
  g.configure({fireChoice:'auto',tier:2,weights:{spray:30,blaze:70,wheel:100}});
  deepEqual([g.config.weights.spray,g.config.weights.blaze,g.config.weights.wheel],[30,70,0]);
  parity(g);
  const independent=wheelTrial();
  independent.configure({tier:0});
  ok(independent.gate('wheel').ok && independent.press(2));
  equal(independent.state.queue[0].outcomeId,'wheel');
  parity(independent);
});
test('qualified fire choices persist through rule projection and fall back on loss of eligibility', () => {
  const g=newGame({...growth,tier:3,mastery:60,slots:fire,weights:fixed});
  equal(clip('wheel').code,'M-0026');
  const pick=(patch,expected)=>{
    g.configure(patch);
    g.applyRules({elements:['fire'],weights:{...C.policy.weights,...fixed}});
    deepEqual(['spray','blaze','wheel'].filter(id=>g.config.weights[id]>0),[expected]);
    ok(g.gate(expected).ok);
    equal(g.gate('ember').ok,g.config.fireChoice!=='spray' && expected==='spray' && A.fireReady(g.config,'ember'));
    ok(g.press(g.config.slots.indexOf('fire')));
    equal(g.state.queue[0].outcomeId,expected);
    g.step(170);
    parity(g);
  };
  pick({},'wheel');
  pick({fireChoice:'blaze',tier:5},'blaze');
  pick({fireChoice:'spray'},'spray');
  pick({fireChoice:'ember'},'spray');
  pick({fireChoice:'wheel',tier:2},'blaze');
  equal(g.config.fireChoice,'wheel');
  pick({tier:3,mastery:59},'blaze');
  pick({mastery:29},'spray');
  pick({mastery:60},'wheel');
  pick({fireChoice:'auto',tier:1},'spray');
  pick({tier:2},'blaze');
  pick({tier:3},'wheel');
  for (const patch of [{fire:false},{awakened:false},{story:false},{mastery:59},{tier:2}]) {
    const c=A.settings(g.config,patch);
    equal(A.fireReady(c,'wheel'),false);
    equal(A.gate(c,'wheel').ok,false);
    equal(c.weights.wheel,0);
  }
  equal(A.fireReady(g.config,'missing'),false);
});
test('explicit Z spray and X arc stay distinct at K3, including rule repair and replay', () => {
  const g=newGame({...growth,tier:3,mastery:60,slots:fire,weights:fixed});
  for (const fireChoice of ['spray','ember','spray','auto']) {
    g.configure({fireChoice});
    g.applyRules({elements:['fire'],weights:{...C.policy.weights,...fixed}});
    equal(g.gate('ember').ok,fireChoice==='ember');
    equal(A.activeRoutes(g.config).some(r=>r.id==='ember'),fireChoice==='ember');
    press(g,['fire','attack'],10);
    g.step(180);
    const first=fireChoice==='auto' ? 'wheel' : 'spray';
    const follow=fireChoice==='ember' ? 'ember' : 'punch';
    deepEqual(starts(g).slice(-2).map(e=>e.outcomeId),[first,follow]);
    parity(g);
  }
});
test('fire switches clear stale prefixes, queued fire and the formation without cancelling live recovery', () => {
  const g=newGame(A.fireTrial('spray',true)), s=g.state;
  g.press(2); g.step(12);
  g.configure(A.fireTrial('ember',true));
  equal(s.history.length,0);
  g.press(1); g.step(95);
  equal(starts(g).at(-1).outcomeId,'punch');
  press(g,['fire','attack'],8); g.step(110);
  equal(starts(g).at(-1).routeId,'ember');
  press(g,['fire','attack']);
  equal(s.queue.at(-1).routeId,'ember');
  g.configure(A.fireTrial('spray',true));
  equal(s.queue.length,0);
  equal(s.history.length,0);
  g.step(100);
  equal(starts(g).filter(e=>e.routeId==='ember').length,1);
  g.configure(A.fireTrial('blaze',true));
  g.press(2); g.step(35);
  const id=s.action.castId;
  g.configure(A.fireTrial('wheel',true));
  ok(s.action.skipGuard);
  equal(s.action.castId,id);
  g.press(2); g.step(45);
  equal(s.action.castId,id);
  g.step(55);
  equal(s.action.outcomeId,'wheel');
  equal(events(g,'swords_ready').length,0);
  ok(g.press(2));
  g.configure(A.fireTrial('blaze',true));
  equal(s.queue.length,0);
  g.press(2); g.step(80);
  equal(events(g,'wheel_impact').length,1);
  equal(starts(g).filter(e=>e.outcomeId==='wheel').length,1);
  g.step(100);
  equal(s.swords.slots.length,3);
  g.press(2); g.configure(A.fireTrial('wheel',true));
  equal(s.queue.length,0);
  equal(s.swords,null);
  g.step(200);
  equal(starts(g).filter(e=>e.blazeStage===2).length,0);
  parity(g);
  const during=bladeTrial();
  during.press(2); during.step(105); during.press(2); during.step(18);
  const old=during.state.action;
  equal(old.blazeStage,2);
  during.configure(A.fireTrial('wheel',true));
  equal(A.blazeBusy(during.state),false);
  ok(during.press(2));
  during.step(46);
  equal(during.state.action,old);
  equal(old.age,64);
  during.step();
  equal(during.state.action.outcomeId,'wheel');
  equal(during.state.swords,null);
  parity(during);
});
test('wheel locks the ground point and strikes once, then allows an ordinary attack', () => {
  const g=newGame({...growth,slots:fire,tier:3,mastery:60,weights:fixed}), s=g.state;
  for (const t of [...s.targets]) g.remove(t.id);
  const id=g.place(445,232);
  ok(id);
  press(g,['fire','attack'],10);
  equal(s.queue[0].outcomeId,'punch');
  g.move(-1,0);
  g.step(54);
  const a=s.action;
  equal(a.duration,132);
  deepEqual(a.wheelTarget,{x:445,y:232,z:0});
  const start=A.wheelSample(s,a);
  deepEqual([start.x,start.y,start.z,start.radius,start.flight],[364,232,90,36,0]);
  g.step(10);
  const middle=A.wheelSample(s,a);
  ok(middle.x>start.x && middle.x<445 && middle.z<90 && middle.z>24 && middle.spin>start.spin);
  g.pause(true); g.step(500); g.pause(false);
  deepEqual(A.wheelSample(s,a),middle);
  parity(g);
  g.step(9);
  equal(s.hits,0);
  equal(s.shape,null);
  g.step();
  const landing=A.wheelSample(s,a);
  deepEqual([landing.x,landing.y,landing.z,landing.impact],[445,232,24,0]);
  deepEqual([s.shape.x,s.shape.y,s.shape.z,s.shape.reach],[445,232,0,55]);
  equal(events(g,'wheel_impact').length,1);
  const ring=s.fx.find(f=>f.type==='wheelImpact');
  deepEqual([ring.x,ring.y,ring.reach,ring.age,ring.duration],[445,232,55,0,66]);
  deepEqual(hits(g).map(e=>[e.targetId,e.damageKind,e.damage,e.push,e.lift,e.hang]),
    [[id,'wheel',50,28,14,30]]);
  equal(s.targets[0].swordHp,950);
  equal(s.targets[0].burn,null);
  equal(s.stop,8);
  parity(g);
  g.step(8);
  equal(ring.age,0);
  g.step();
  equal(s.shape,null);
  ok(s.targets[0].z>0);
  g.step(26);
  equal(s.action.outcomeId,'wheel');
  g.step(2);
  equal(s.action.outcomeId,'punch');
  equal(starts(g).at(-1).tick,113);
  equal(events(g,'wheel_impact').length,1);
  equal(s.swordDamage,50);
  parity(g);
});
test('wheel respects circle edges, immunity, cover, target loss and street bounds', () => {
  for (const [distance,expected] of [[0,50],[64.99,50],[65,50],[65.01,0]]) {
    const g=wheelTrial();
    // Insert after the pull so this isolates the instantaneous impact rim.
    ok(g.press(2)); g.step(83);
    ok(g.place(445+distance,232));
    g.step();
    equal(g.state.swordDamage,expected);
    equal(events(g,'wheel_impact').length,1);
    g.step(82);
    equal(g.state.fx.some(f=>f.type==='wheelImpact'),false);
    parity(g);
  }
  const g=wheelTrial(), s=g.state;
  const near=g.place(445,232), other=g.place(445,257), immune=g.place(445,205,{'tag:invulnerable':1});
  ok(near && other && immune);
  g.press(2); g.step(75);
  ok(g.remove(near));
  g.step(30);
  deepEqual(hits(g).map(e=>e.targetId),[other]);
  equal(s.targets.find(t=>t.id===immune).swordHp,1000);
  parity(g);
  const blocked=wheelTrial();
  blocked.move(-1,0); blocked.step(20);
  ok(blocked.place(330,128));
  blocked.move(0,-1); blocked.press(2); blocked.move(0,1); blocked.step(84);
  const target=blocked.state.action.wheelTarget;
  equal(target.x,330);
  ok(target.y>=158 && target.y<158.001);
  equal(blocked.state.hits,0);
  equal(events(blocked,'wheel_impact')[0].y,target.y);
  parity(blocked);
  const edge=wheelTrial();
  edge.move(1,0); edge.step(280); edge.press(2); edge.step(84);
  const {x,w}=edge.state.map.bounds;
  equal(edge.state.shape.x,x+w);
  parity(edge);
  edge.reset();
  equal(edge.state.swordDamage,0);
  equal(edge.state.fx.length,0);
});
test('wheel draws legal targets from tick one, fans out the impact and leaves a timed fire field', () => {
  const g=wheelTrial(), s=g.state;
  const ids=[[394,232],[410,167],[410,297],[592,232]].map(([x,y])=>g.place(x,y));
  const immune=g.place(480,220,{'tag:invulnerable':1});
  ok(ids.every(Boolean) && immune);
  const home=s.targets.map(t=>[t.x,t.y]);
  const gap=t=>Math.hypot(t.x-445,t.y-232);
  g.press(2);
  let last;
  for (let step=1;step<=83;step++) {
    g.step();
    const a=s.action,w=A.wheelSample(s,a);
    deepEqual(a.pullTargets,ids.slice(0,3));
    if (step===1) {
      ok(w.spin>0 && w.radius>0);
      for (const [i,t] of s.targets.slice(0,3).entries())
        ok(gap(t)<Math.hypot(home[i][0]-445,home[i][1]-232));
    } else {
      ok(w.spin>last.spin);
      if (step<=64) ok(w.radius>last.radius && w.z>last.z);
    }
    last=w;
    for (const [i,t] of s.targets.entries()) {
      for (const other of [s.player,...s.targets.slice(0,i)])
        ok(Math.hypot(t.x-other.x,t.y-other.y)>=t.r+other.r-1e-6);
    }
    equal(s.hits,0);
  }
  const pulled=s.targets.slice(0,3).map(gap);
  ok(pulled.every(d=>d<=20));
  deepEqual(s.targets.slice(3).map(t=>[t.x,t.y]),home.slice(3));
  parity(g);
  g.step();
  deepEqual(s.action.pullTargets,[]);
  equal(s.swordDamage,150);
  equal(s.hits,3);
  equal(s.wheelFields.length,1);
  const field=s.wheelFields[0];
  deepEqual([field.x,field.y,field.reach,field.born,field.expires],[445,232,55,84,444]);
  g.step(59);
  equal(events(g,'wheel_field_tick').length,0);
  ok(s.targets.slice(0,3).every((t,i)=>gap(t)>pulled[i] && gap(t)<55));
  const frozen=structuredClone(s);
  g.pause(true); g.step(500); g.pause(false);
  deepEqual(s,frozen);
  g.step();
  equal(s.swordDamage,165);
  ok(s.targets.every(t=>t.burn===null));
  parity(g);
  g.step(300);
  equal(s.wheelFields.length,0);
  equal(s.targets[0].swordDamage,80);
  equal(s.targets[3].swordDamage+s.targets[4].swordDamage,0);
  equal(s.hits,3);
  equal(events(g,'mastery_contribution').length,0);
  ok(hits(g).filter(e=>e.damageKind==='wheelField').every(e=>e.isSecondary && !e.masteryEligible));
  parity(g);
  g.reset({keepTargets:true});
  deepEqual(g.state.targets.map(t=>[t.x,t.y]),home);
});
test('wheel field pays only occupied time and preserves its deadline on exit and re-entry', () => {
  const g=wheelTrial(), s=g.state;
  g.press(2); g.step(83);
  ok(g.place(495,232));
  g.step();
  const t=s.targets[0];
  const expires=s.wheelFields[0].expires;
  let inside=0;
  for (let i=0;i<360;i++) {
    g.step();
    if (Math.hypot(t.x-445,t.y-232)<=55) inside++;
    if (s.clock===95) {
      ok(t.x>500);
      equal(t.wheelExposure,null);
      equal(t.swordDamage,50.75);
    }
    if (s.clock===204) {
      equal(t.swordDamage,50.75);
      equal(t.wheelExposure,null);
      parity(g);
    }
    if (s.clock===274) {
      ok(t.wheelExposure && t.x<500);
      equal(s.wheelFields[0].expires,expires);
    }
  }
  equal(inside,187);
  equal(t.swordDamage,(50*60+inside*5)/60);
  equal(t.wheelExposure,null);
  equal(s.wheelFields.length,0);
  deepEqual(events(g,'wheel_field_tick').map(e=>e.ticks),[9,58,60,60]);
  const done=s.swordDamage;
  g.step(300);
  equal(s.swordDamage,done);
  parity(g);
});
test('wheel field includes feet on its rim, excludes cover, handles late entry and rechecks immunity', () => {
  const g=wheelTrial(), s=g.state;
  g.press(2); g.step(114);
  const rim=g.place(500,232), outside=g.place(445,287.01);
  ok(rim && outside);
  g.step(29);
  equal(s.swordDamage,0);
  g.step();
  equal(s.swordDamage,2.5);
  ok(g.tag(rim,'tag:invulnerable',1));
  g.step(90);
  equal(s.swordDamage,2.5);
  g.tag(rim,'tag:invulnerable',0);
  g.step(210);
  equal(s.targets[0].swordDamage,20);
  equal(s.targets[1].swordDamage,0);
  equal(s.hits,0);
  equal(s.wheelFields.length,0);
  parity(g);
  const cover=wheelTrial();
  cover.move(-1,0); cover.step(20);
  const id=cover.place(330,128);
  ok(id);
  cover.move(0,-1); cover.press(2); cover.move(0,0); cover.step(445);
  equal(cover.state.targets[0].y,128);
  equal(cover.state.swordDamage,0);
  parity(cover);
});
test('overlapping wheels keep independent expiries and share one exposure clock per target', () => {
  const g=wheelTrial(), s=g.state;
  ok(g.place(445,232));
  g.press(2); g.step(30); g.press(2); g.step(174);
  deepEqual(s.wheelFields.map(f=>[f.born,f.expires]),[[84,444],[204,564]]);
  parity(g);
  g.step(240);
  equal(s.wheelFields.length,1);
  equal(s.wheelFields[0].expires,564);
  equal(s.swordDamage,130);
  g.step(120);
  equal(s.swordDamage,140);
  const ticks=events(g,'wheel_field_tick');
  deepEqual(ticks.map(e=>e.clock),[144,204,264,324,384,444,504,564]);
  equal(s.targets[0].burn,null);
  equal(s.wheelFields.length,0);
  parity(g);
});
test('a mixed pool can keep a sword burn and a later wheel field on separate schedules', () => {
  const g=bladeTrial(), s=g.state;
  g.configure({weights:{blaze:50,wheel:50}});
  ok(g.place(394,232));
  const t=s.targets[0];
  // Seed 7 selects the slash, then an ordinary punch, then the wheel.
  g.press(2); g.step(105); g.press(1); g.step(586);
  equal(s.swords,null);
  const expiry=t.burn.expires;
  g.press(2); g.step(144);
  deepEqual(starts(g).map(e=>e.outcomeId),['blaze','punch','wheel']);
  equal(t.burn.expires,expiry);
  equal(t.burn.stacks,1);
  equal(t.wheelExposure.next,895);
  deepEqual(events(g,'wheel_field_tick').map(e=>e.clock),[835]);
  parity(g);
  g.step(expiry-s.clock);
  equal(t.burn,null);
  equal(t.wheelExposure.ticks,42);
  deepEqual(events(g,'burn_tick').map(e=>e.clock),[277,397,517,637,757,877]);
  equal(events(g,'burn_detonated').length,0);
  parity(g);
});
test('partial final field periods are prorated even with a sub-period lifetime', () => {
  const field=skill('wheel').hit.field, original=field.life;
  try {
    for (const life of [30,125]) {
      field.life=life;
      const g=wheelTrial();
      ok(g.place(445,232));
      g.press(2); g.step(84+life);
      deepEqual(events(g,'wheel_field_tick').map(e=>e.ticks),life===30 ? [30] : [60,60,5]);
      equal(g.state.swordDamage,(50*60+life*5)/60);
      equal(g.state.wheelFields.length,0);
      equal(g.state.targets[0].wheelExposure,null);
      parity(g);
    }
  } finally { field.life=original; }
});
test('changing fire selection stops a pull and removes old fields without cancelling the live impact', () => {
  for (const delay of [25,120]) {
    const g=wheelTrial(), s=g.state;
    ok(g.place(445,232));
    g.press(2); g.step(delay);
    equal(s.wheelFields.length,delay<84?0:1);
    g.configure(A.blazeTrial(true));
    equal(s.wheelFields.length,0);
    equal(s.targets[0].wheelExposure,null);
    deepEqual(s.action.pullTargets,[]);
    g.step(450);
    equal(events(g,'wheel_impact').length,1);
    equal(events(g,'wheel_field_tick').length,0);
    equal(s.swordDamage,50);
    parity(g);
  }
  const g=wheelTrial();
  const id=g.place(445,232);
  g.press(2); g.step(90);
  ok(g.remove(id));
  ok(g.place(445,232));
  g.step(15); g.resetTargets();
  equal(g.state.wheelFields.length,0);
  g.step(400);
  equal(g.state.swordDamage,50);
  parity(g);
});
test('wheel and blaze route bindings require their own tier and fire mastery', () => {
  const row={schema:'arena-route/1',id:'element-drive',name:'Fixture',description:'Elemental upgrade',
    path:['dash','fire'],trial:false,requirements:{tier:3,story:true,awakened:true,proficiency:0,mastery:60}};
  try {
    for (const [outcome,tier,mastery] of [['blaze',2,30],['wheel',3,60]]) {
      const requirements={...row.requirements,tier,mastery};
      throws(()=>A.loadRoutes([{...row,outcome,requirements:{...requirements,tier:tier-1}}]));
      throws(()=>A.loadRoutes([{...row,outcome,requirements:{...requirements,mastery:mastery-1}}]));
      A.loadRoutes([{...row,outcome,requirements}]);
      const g=newGame({...growth,slots:fire,tier,mastery});
      ok(g.gate(row.id).ok);
      press(g,row.path); g.step(165);
      equal(starts(g).at(-1).routeId,row.id);
      equal(starts(g).at(-1).outcomeId,outcome);
      parity(g);
      A.loadRoutes([]);
    }
  } finally { A.loadRoutes([]); }
});
test('a pursuit arriving after recast input ignites once, subsequent volleys cannot change the burn', () => {
  const g=bladeTrial(), s=g.state;
  ok(g.place(394,232));
  g.press(2); g.step(105); g.press(1); g.step(6);
  equal(s.flights[0].volley,false);
  g.press(2); g.step(51);
  const burn=s.targets[0].burn;
  equal(burn.stacks,1);
  const before=clone(burn);
  equal(events(g,'burn_detonated').length,1);
  const burst=events(g,'burn_detonated')[0];
  deepEqual([burst.volleyCount,burst.multiplier],[2,1.25]);
  ok(events(g,'burn_applied')[0].clock>starts(g).at(-1).clock);
  equal(s.flights.length,2);
  ok(s.flights.every(f=>f.volley));
  parity(g);
  g.step(45);
  deepEqual(s.targets[0].burn,before);
  equal(events(g,'burn_applied').length,1);
  equal(hits(g).filter(e=>e.damageKind==='volley').length,2);
  parity(g);
});
test('blaze is a K2 fire-pool upgrade and leaves the creative defaults intact', () => {
  const g = newGame({...growth,slots:fire,mastery:100,weights:fixed});
  equal(clip('blaze').code,'M-0025');
  deepEqual([A.defaults().weights.spray,A.defaults().weights.blaze,A.defaults().weights.wheel],[100,0,0]);
  const ready = {...growth,tier:2,mastery:30};
  for (const patch of [{tier:1},{mastery:29},{fire:false},{awakened:false},{story:false}]) {
    g.configure({...ready,...patch,weights:{spray:0,blaze:100}});
    ok(!A.blazeReady(g.config) && !g.gate('blaze').ok);
    equal(g.config.weights.blaze,0);
    equal(g.config.weights.spray,100);
  }
  g.configure(ready);
  ok(A.blazeReady(g.config) && g.gate('blaze').ok);
  g.applyRules({elements:['fire'],weights:{...C.policy.weights,...fixed}});
  ok(g.activeOutcomes().includes('blaze') && !g.activeOutcomes().includes('spray'));
  ok(!g.gate('ember').ok);
  for (const t of [...g.state.targets]) g.remove(t.id);
  ok(g.place(394,232));
  press(g,['fire','attack']);
  g.step(54);
  equal(g.state.action.outcomeId,'blaze');
  g.step(126);
  deepEqual(starts(g).map(e=>e.outcomeId),['blaze','punch']);
  equal(events(g,'swords_ready')[0].tick,88);
  equal(events(g,'sword_launch').length,1);
  g.configure({mastery:29});
  equal(g.state.swords,null);
  equal(g.config.weights.spray,100);
  parity(g);
});
test('growth keeps chosen spray, K2 recasts through a conflicting fire recipe on the current slot', () => {
  const conflict={schema:'arena-route/1',id:'flame-link',name:'Fixture',description:'Fire suffix',
    path:['attack','fire'],outcome:'ember',trial:false,
    requirements:{tier:2,story:true,awakened:true,proficiency:0,mastery:30}};
  try {
    A.loadRoutes([conflict]);
    for (const fireChoice of ['spray','blaze']) {
      const recast=fireChoice==='blaze';
      const g=newGame({...growth,fireChoice,slots:fire,mastery:30,weights:fixed});
      ok(g.gate(conflict.id).ok);
      g.press(2); g.step(155);
      equal(starts(g)[0].outcomeId,fireChoice);
      equal(!!g.state.swords,recast);
      g.configure({slots:['fire','attack','dash']});
      press(g,['attack','fire']);
      const edge=g.state.queue.at(-1);
      equal(edge.routeId,recast ? null : conflict.id);
      equal(edge.blazeStage,recast ? 2 : undefined);
      g.step(185);
      equal(starts(g).at(-1).outcomeId,recast ? 'blaze' : 'ember');
      equal(events(g,'swords_ready').length,recast ? 1 : 0);
      parity(g);
    }
  } finally { A.loadRoutes([]); }
});
test('an extension ending on attack cannot restart a pending opening or steal an active recast', () => {
  const extension={schema:'arena-route/1',id:'flame-fan',name:'Fixture',description:'Attack suffix',
    path:['fire','attack'],outcome:'blaze',trial:false,
    requirements:{tier:3,story:true,awakened:true,proficiency:0,mastery:60}};
  try {
    A.loadRoutes([extension]);
    // Same-clock queue, windup, split buffer and a fully formed guard.
    for (const delay of [0,10,82,155]) {
      const g=newGame({...growth,tier:3,fireChoice:'blaze',slots:fire,mastery:60,weights:fixed,window:240}), s=g.state;
      for (const t of [...s.targets]) g.remove(t.id);
      ok(g.place(394,232));
      equal(g.gate(extension.id).ok,false);
      equal(A.blazeBusy(s),false);
      ok(g.press(2)); g.step(delay);
      ok(A.blazeBusy(s));
      ok(g.press(1));
      const edge=s.queue.at(-1);
      equal(edge.routeId,null);
      equal(edge.outcomeId,'punch');
      equal(s.cooldowns[extension.id],undefined);
      g.step(240);
      deepEqual(starts(g).map(e=>e.outcomeId),['blaze','punch']);
      equal(s.swords.castId,starts(g)[0].castId);
      equal(s.swords.born,91);
      equal(events(g,'swords_expired').length,0);
      deepEqual(s.swords.slots,[1,2]);
      ok(g.press(2)); g.step(70);
      ok(A.blazeBusy(s));
      equal(s.action.blazeStage,2);
      equal(s.flights.filter(f=>f.volley).length,2);
      g.step(60);
      equal(A.blazeBusy(s),false);
      parity(g);
    }
    // Fire can still be spray in a creative build. The extension then owns
    // a legitimate opening and its guard grants a single fire-key recast.
    const g=newGame({slots:fire,weights:{...fixed,spray:100,blaze:0},routes:{[extension.id]:true}});
    press(g,extension.path,10);
    equal(g.state.queue.at(-1).routeId,extension.id);
    g.step(220);
    deepEqual(starts(g).map(e=>e.outcomeId),['spray','blaze']);
    equal(g.state.swords.castId,starts(g)[1].castId);
    ok(g.press(2)); g.step(120);
    equal(starts(g).at(-1).blazeStage,2);
    parity(g);
  } finally { A.loadRoutes([]); }
});
test('blaze opens with one independently timed arc, splits once and waits for a second press', () => {
  const g=bladeTrial(), s=g.state;
  for (const [stage,start,end,duration] of [[1,42,53,96],[2,38,49,78]]) {
    ok(g.press(2));
    for (let n=1;n<=duration;n++) {
      g.step();
      equal(s.shape?.slash || 0,n>=start && n<=end ? stage : 0,'stage '+stage+' tick '+n);
      if (s.shape) {
        equal(s.shape.angle,40);
        ok(s.shape.reach>0 && s.shape.reach<=95);
        if (n===end) equal(s.shape.reach,95);
      }
      if (stage===1) equal(s.swords?.slots.length || 0,n>=88 ? 3 : 0);
      if (stage===2) equal(s.fx.some(f=>f.type==='blazeScar'),n>=54);
    }
    equal(s.action,null);
    equal(s.hits,0);
    equal(events(g,'swords_ready').length,1);
    parity(g);
  }
  equal(s.swords,null);
  equal(events(g,'sword_launch').length,0);
  deepEqual(starts(g).map(e=>e.blazeStage),[1,2]);

  // The target has radius ten. A circle can graze the rim or a radial side.
  for (const stage of [1,2]) for (const [range,degrees,n] of [
    [42,0,1],[100,0,1],[104.9,0,1],[105.1,0,0],[80,46,1],[80,48,0],[40,180,0]]) {
    const play=bladeTrial(), angle=degrees*Math.PI/180;
    if (stage===2) { play.press(2); play.step(145); }
    const id=play.place(360+range*Math.cos(angle),232+range*Math.sin(angle));
    ok(id);
    play.press(2); play.step(65);
    const damage=stage===1 ? 18 : 24;
    deepEqual(hits(play).map(e=>[e.targetId,e.slash,e.damage]),[[id,stage,damage]].slice(0,n));
    equal(play.state.swordDamage,n*damage);
    equal(play.state.targets[0].swordDamage,n*damage);
    equal(events(play,'mastery_contribution').length,0);
    parity(play);
  }
});
test('blaze takes one new edge near formation, prioritizes it over a route, rejects repeats', () => {
  const g=bladeTrial(), s=g.state;
  ok(g.press(2));
  equal(g.press(2),false);
  g.step(75);
  equal(g.press(2),false);
  g.step();
  ok(g.press(2));
  equal(g.press(2),false);
  g.step(12);
  ok(s.swords.reserved);
  parity(g);
  g.step();
  equal(s.action.blazeStage,2);
  equal(s.action.duration,78);
  equal(g.press(2),false);
  g.step(130);
  deepEqual(starts(g).map(e=>e.blazeStage),[1,2]);
  parity(g);
  g.press(2); g.step(150);
  press(g,['dash','attack','fire']);
  equal(s.queue.at(-1).routeId,null);
  equal(s.queue.at(-1).blazeStage,2);
  equal(g.press(2),false);
  g.step(220);
  equal(starts(g).at(-1).blazeStage,2);
  parity(g);
});
test('each blaze press locks its own direction and checks cover and immunity', () => {
  for (const stage of [1,2]) {
    const g=bladeTrial();
    if (stage===2) { g.press(2); g.step(145); }
    ok(g.place(349,128));
    g.move(0,-1); g.press(2); g.move(0,1); g.step(145);
    equal(g.state.hits,0);
    equal(starts(g).at(-1).dy,-1);
    equal(events(g,'sword_launch').length,0);
    parity(g);
  }
  const g=bladeTrial();
  const front=g.place(396,232,{'tag:invulnerable':1}), back=g.place(324,232);
  ok(front && back);
  g.press(2); g.step(76);
  equal(events(g,'potential_contact').length,1);
  equal(g.state.swordDamage,0);
  g.tag(front,'tag:invulnerable',0); g.step(76);
  equal(hits(g).length,0);
  g.move(-1,0); g.press(2); g.move(1,0); g.step(78);
  deepEqual(hits(g).map(e=>[e.targetId,e.slash,e.damage]),[[back,2,24]]);
  ok(g.state.flights.length===3 && g.state.flights.every(f=>f.targetId===back));
  parity(g);
});
test('only direct punches, kicks and sweeps trigger a pursuit, including remapped attack slots', () => {
  for (const [ability,id] of [['dash','rush'],['dash','slide'],['jump','jump'],['wind','gust'],
      ['thunder','bolt'],['attack','punch'],['attack','kick'],['attack','sweep']]) {
    const config=A.fireTrial('blaze',true);
    config.slots=ability==='attack' ? ['attack','dash','fire'] : [ability,'attack','fire'];
    const family=C.abilities.find(row=>row.id===ability);
    for (const key of family.outcomes) config.weights[key]=key===id ? 100 : 0;
    const g=newGame(config), s=g.state;
    for (const t of [...s.targets]) g.remove(t.id);
    g.press(2); g.step(135);
    ok(g.place(s.player.x+36,s.player.y));
    ok(g.press(0)); g.step(129);
    equal(starts(g).at(-1).outcomeId,id);
    if (ability!=='jump') equal(hits(g)[0].outcomeId,id);
    const count=ability==='attack' ? 1 : 0;
    equal(events(g,'sword_launch').length,count);
    equal(s.swords.slots.length,3-count);
    equal(s.targets[0].burn?.stacks || 0,count);
    equal(s.swordDamage,12*count);
    parity(g);
  }
});
test('a recipe that finishes on Attack and reuses punch still leaves all three swords ready', () => {
  const row={schema:'arena-route/1',id:'punch-link',name:'Fixture',description:'Reuse a punch',
    path:['attack','dash','attack'],outcome:'punch',trial:false,
    requirements:{tier:3,story:true,awakened:true,proficiency:0,mastery:0}};
  try {
    A.loadRoutes([row]);
    const g=bladeTrial(), s=g.state;
    g.configure({routes:{[row.id]:true}});
    g.press(2); g.step(135);
    press(g,row.path);
    for (let i=0;i<70 && s.action?.routeId!==row.id;i++) g.step();
    equal(s.action.routeId,row.id);
    ok(g.place(s.player.x+30,s.player.y));
    g.step(100);
    deepEqual(hits(g).map(e=>[e.routeId,e.outcomeId]),[[row.id,'punch']]);
    equal(events(g,'sword_launch').length,0);
    deepEqual(s.swords.slots,[0,1,2]);
    equal(s.targets[0].burn,null);
    parity(g);
  } finally { A.loadRoutes([]); }
});
test('one pursuit per confirmed cast, no recursive chain, no retargeting', () => {
  const g=bladeTrial(), s=g.state;
  g.press(2); g.step(145);
  g.press(1); g.step(30); // whiff
  const immune=g.place(s.player.x+30,232,{'tag:invulnerable':1});
  ok(immune); g.press(1); g.step(30); g.remove(immune);
  deepEqual(s.swords.slots,[0,1,2]);
  g.configure({weights:{punch:0,sweep:100}});
  for (let n=0;n<4;n++) {
    const near=g.place(s.player.x+26,220), far=g.place(s.player.x+26,244);
    ok(near && far);
    g.press(1); g.step(12);
    equal(s.flights.length,n<3 ? 1 : 0);
    if (n<3) {
      equal(s.flights[0].targetId,near);
      equal(s.flights[0].slot,n);
      equal(s.swordDamage,n*12);
      parity(g);
    }
    g.step(52);
    equal(s.swordDamage,Math.min(n+1,3)*12);
    equal(s.flights.length,0);
    g.remove(near); g.remove(far);
  }
  deepEqual(s.swords.slots,[]);
  const follow=hits(g).filter(e=>e.isSecondary);
  equal(follow.length,3);
  equal(hits(g).length,11);
  for (const effect of follow) {
    const source=hits(g).find(e=>e.hit_id===effect.trigger_hit_id);
    equal(source.cast_id,effect.linked_cast_id);
    equal(effect.tick-source.tick,42);
    equal(effect.targetId,source.targetId);
    equal(effect.damage,12);
    ok(!effect.masteryEligible && !effect.volley);
  }
  parity(g);
});
test('guard lifetime starts at formation, pause freezes time, switches and reset cancel protection', () => {
  const g=bladeTrial(), s=g.state;
  g.press(2); g.step(145);
  equal(s.swords.born,88);
  equal(s.swords.expires,688);
  equal(s.swords.slots.length,3);
  equal(events(g,'sword_launch').length,0);
  g.configure({slots:['jump','attack','fire']});
  g.press(0); g.step(140);
  equal(s.swords.slots.length,3);
  g.pause(true); g.step(1000); g.pause(false);
  equal(s.clock,285);
  g.step(402);
  equal(s.swords.slots.length,3);
  g.step();
  equal(s.swords,null);
  equal(s.fx.filter(f=>f.type==='swordFade').length,3);
  g.press(2); g.step(20); g.configure({mode:'growth'}); g.step(150);
  equal(s.swords,null);
  parity(g);
  g.reset();
  equal(g.state.swords,null);
  deepEqual(g.state.flights,[]);
  equal(g.state.swordDamage,0);
});
test('window end is exclusive, the accepted finisher survives expiry, later input opens a new cast', () => {
  for (const gap of [599,600]) {
    const g=bladeTrial(), s=g.state;
    g.press(2); g.step(88+gap);
    ok(g.place(390,232));
    ok(g.press(2)); g.step(120);
    deepEqual(starts(g).map(e=>e.blazeStage),[1,gap===599 ? 2 : 1]);
    equal(s.swordDamage,gap===599 ? 60 : 18);
    parity(g);
  }
  const g=bladeTrial(), s=g.state;
  g.press(2); g.step(88+598);
  ok(g.place(390,232));
  g.press(1); g.step(); g.press(2);
  ok(s.swords.reserved);
  g.step(20);
  ok(s.clock>s.swords.expires);
  equal(events(g,'sword_launch').length,0);
  g.step(120);
  equal(events(g,'sword_launch').filter(e=>e.volley).length,3);
  parity(g);
});
test('a finishing volley follows three distinct paths and deals only direct damage', () => {
  const g=bladeTrial(), s=g.state;
  const id=g.place(394,232), t=s.targets[0];
  equal(t.swordHp,1000);
  g.press(2); g.step(145);
  equal(t.swordHp,982);
  g.press(2); g.step(75);
  equal(t.swordHp,958);
  equal(t.burn,null);
  equal(s.flights.length,3);
  equal(new Set(s.flights.map(f=>f.y-f.z)).size,3);
  for (const f of s.flights) {
    ok(f.volley && f.targetId===id && f.path.length===16);
    ok(Math.abs(Math.hypot(f.dx,f.dy)-1)<1e-7);
    deepEqual(f.path.at(-1),{x:f.x,y:f.y-f.z});
  }
  equal(g.press(2),false);
  parity(g);
  g.step(40);
  equal(s.swordDamage,78);
  equal(t.swordHp,922);
  equal(t.burn,null);
  equal(events(g,'burn_applied').length,0);
  equal(events(g,'burn_detonated').length,0);
  deepEqual(hits(g).map(e=>[e.damage,e.swordHpBefore,e.swordHp]),
    [[18,1000,982],[24,982,958],[12,958,946],[12,946,934],[12,934,922]]);
  equal(new Set(hits(g).map(e=>e.hit_id)).size,5);
  equal(events(g,'mastery_contribution').length,0);
  parity(g);
  g.step(720);
  equal(events(g,'burn_tick').length,0);
  equal(t.burn,null);
  equal(t.swordHp,922);
  equal(s.swordDamage,78);
  parity(g);
  // Thirteen volleys deplete one local gauge and refill on the next hit.
  for (let round=2;round<=13;round++) {
    g.press(2); g.step(145); g.press(2); g.step(150);
  }
  equal(t.swordHp,988);
  equal(t.swordDamage,13*78);
  equal(s.swordDamage,t.swordDamage);
  parity(g);
  g.reset({keepTargets:true});
  equal(g.state.targets[0].swordHp,1000);
  equal(g.state.targets[0].swordDamage,0);
  equal(g.state.targets[0].burn,null);
});
test('four seconds left pay 25 for two swords and one stack, 40 for one sword and two stacks', () => {
  for (const n of [1,2]) {
    const g=bladeTrial(), s=g.state;
    const id=g.place(394,232), t=s.targets[0];
    g.press(2); g.step(145);
    for (let i=0;i<n;i++) { g.press(1); g.step(185); }
    equal(t.burn.stacks,n);
    const contact=t.burn.expires-480;
    g.step(contact-s.clock-38);
    ok(g.press(2)); g.step(38);
    equal(s.clock,contact);
    equal(t.burn.expires-contact,240);
    const burst=events(g,'burn_detonated');
    equal(burst.length,1);
    deepEqual([burst[0].targetId,burst[0].damage,burst[0].remaining,burst[0].stacks],[id,n===1?25:40,480,n]);
    equal(burst[0].volleyCount,3-n);
    equal(burst[0].multiplier,n===1?1.25:1);
    equal(s.action.volleyTargetId,id);
    equal(s.flights.length,3-n);
    equal(s.swords,null);
    parity(g);
    g.step(45);
    equal(t.burn.stacks,n);
    equal(events(g,'burn_applied').length,n);
    equal(t.burn.expires,contact+240);
    equal(events(g,'burn_detonated').length,1);
    equal(hits(g).filter(e=>e.damageKind==='volley').length,3-n);
    equal(hits(g).filter(e=>e.damageKind==='sword').length,n);
    g.step(195);
    equal(t.burn,null);
    equal(t.swordDamage+t.swordHp,1000);
    parity(g);
  }
});
test('no ready sword leaves the burn and its ordinary pulse clock intact', () => {
  const g=bladeTrial(), s=g.state;
  ok(g.place(394,232));
  const t=s.targets[0];
  g.press(2); g.step(105);
  for (let i=0;i<3;i++) { g.press(1); g.step(185); }
  deepEqual(s.swords.slots,[]);
  equal(t.burn.stacks,2);
  const before=clone(t.burn);
  ok(g.press(2)); g.step(38);
  equal(events(g,'burn_detonated').length,0);
  equal(s.action.volleyCount,0);
  equal(s.action.volleyTargetId,null);
  deepEqual(t.burn,before);
  equal(t.burn.expires-s.clock,549);
  equal(hits(g).find(e=>e.slash===2).damage,24);
  equal(events(g,'sword_launch').length,3);
  g.step(548); ok(t.burn);
  g.step();
  equal(t.burn,null);
  equal(events(g,'burn_expired')[0].expires,before.expires);
  equal(s.swordDamage,(78*120+185*5+(185+720)*10)/120);
  parity(g);
});
test('a fresh formation can spend three swords on a two-stack burn from the last opening', () => {
  const g=bladeTrial(), s=g.state;
  const id=g.place(394,232), t=s.targets[0];
  ok(id);
  g.press(2); g.step(130);
  for (const gap of [205,205,100]) { g.press(1); g.step(gap); }
  equal(t.burn.stacks,2);
  const oldExpiry=t.burn.expires;
  g.step(s.swords.expires-s.clock);
  equal(s.swords,null);
  g.press(2); g.step(96);
  deepEqual(s.swords.slots,[0,1,2]);
  equal(t.burn.expires,oldExpiry);
  g.step(oldExpiry-s.clock-480-38);
  ok(g.press(2)); g.step(38);
  const hit=events(g,'burn_detonated')[0];
  deepEqual([hit.targetId,hit.remaining,hit.stacks,hit.volleyCount,hit.multiplier,hit.damage],[id,480,2,3,1.5,60]);
  equal(t.burn.expires,s.clock+240);
  const fx=s.fx.find(f=>f.type==='detonateHit');
  deepEqual([fx.volleyCount,fx.multiplier,fx.damage],[3,1.5,60]);
  equal(s.flights.filter(f=>f.volley).length,3);
  parity(g);
  g.step(45);
  equal(events(g,'burn_applied').length,3);
  equal(hits(g).filter(e=>e.volley).length,3);
  parity(g);
});
test('a trapped sword contributes no multiplier and an ordinary flight cannot be reassigned', () => {
  const g=bladeTrial(), s=g.state;
  g.move(1,0); g.step(6); g.move(0,1); g.step(66);
  g.move(1,0); g.press(2); g.move(0,0); g.step(150);
  const id=g.place(337,331);
  ok(id);
  g.move(-1,0); g.press(2); g.move(0,0); g.step(45);
  equal(s.action.volleyCount,2);
  equal(s.action.volleyTargetId,id);
  equal(events(g,'sword_missed')[0].reason,'起剑受阻');
  equal(events(g,'sword_launch').length,2);
  parity(g);
  const live=bladeTrial(), a=live.state;
  ok(live.place(394,232));
  live.press(2); live.step(105);
  for (const gap of [185,185,8]) { live.press(1); live.step(gap); }
  equal(a.flights.length,1);
  equal(a.swords.slots.length,0);
  live.press(2); live.step(88);
  equal(events(live,'burn_applied').length,3);
  equal(events(live,'burn_detonated').length,0);
  equal(events(live,'sword_launch').filter(e=>e.volley).length,0);
  equal(a.targets[0].burn.expires,events(live,'burn_applied').at(-1).expires);
  parity(live);
});
test('stack changes bank their elapsed fraction, preserve the pulse clock and refresh six seconds', () => {
  const g=bladeTrial(), s=g.state;
  ok(g.place(394,232));
  const t=s.targets[0];
  g.press(2); g.step(145); g.press(1); g.step(106);
  const first=t.burn.expires-720;
  g.press(1); g.step(66);
  equal(s.clock,first+120);
  equal(t.burn.expires,first+108+720);
  equal(events(g,'burn_tick')[0].damage,5.5); // 0.9 s at one stack plus 0.1 s at two
  const before=clone(t.burn);
  g.pause(true); g.step(1200); g.pause(false);
  deepEqual(t.burn,before);
  g.step(t.burn.expires-s.clock);
  equal(t.burn,null);
  deepEqual(events(g,'burn_tick').map(e=>e.damage),[5.5,10,10,10,10,10,9]);
  equal(t.swordDamage,18+24+4.5+60);
  equal(t.swordHp+t.swordDamage,1000);
  parity(g);
  const half=bladeTrial();
  ok(half.place(394,232));
  half.press(2); half.step(145); half.press(1); half.step(374); half.press(2); half.step(38);
  const pulse=half.state.targets[0].burn;
  equal(pulse.expires-half.state.clock,180);
  half.step(180);
  equal(half.state.targets[0].burn,null);
  equal(events(half,'burn_tick').at(-1).damage,2.5); // last 0.5 s at one stack
  parity(half);
});
test('only the one target assigned the volley settles its existing burn', () => {
  const g=bladeTrial();
  const first=g.place(384,221), second=g.place(384,243);
  g.press(2); g.step(145);
  for (const sign of [-1,1]) {
    g.move(1,.6*sign); g.press(1); g.move(0,0); g.step(120);
  }
  g.step(14); g.move(1,0); g.press(2); g.move(0,0); g.step(114);
  deepEqual(events(g,'burn_detonated').map(e=>[e.targetId,e.damage]),[[first,20]]);
  equal(g.state.targets.find(t=>t.id===second).burn.expires,1037);
  deepEqual(hits(g).filter(e=>e.volley).map(e=>e.targetId),[first]);
  equal(events(g,'sword_launch').length,3);
  parity(g);
});
test('a cold volley recipient cannot settle a burning bystander struck by the same cut', () => {
  const g=bladeTrial(), s=g.state;
  const far=g.place(394,232);
  g.press(2); g.step(105); g.press(1); g.step(65);
  const near=g.place(389,239);
  ok(near);
  const old=clone(s.targets[0].burn);
  g.press(2); g.step(58);
  deepEqual(s.action.confirmedTargets,[near,far]);
  equal(s.action.volleyTargetId,near);
  equal(s.action.volleyCount,2);
  deepEqual(s.targets[0].burn,old);
  equal(events(g,'burn_detonated').length,0);
  g.step(43);
  equal(s.targets[1].burn,null);
  equal(s.targets[0].burn.expires,old.expires);
  parity(g);
});
test('a failed pursuit returns to its own active formation, stale burns and shots never transfer', () => {
  for (const action of ['remove','tag','resetTargets','mode','unequip']) {
    for (const wait of [10,60]) {
      const g=bladeTrial(), s=g.state;
      g.press(2); g.step(145);
      const id=g.place(390,232);
      ok(id); g.press(1); g.step(wait);
      equal(s.flights.length,wait===10 ? 1 : 0);
      if (action==='mode') g.configure({mode:'growth'});
      else if (action==='unequip') g.configure({slots:basic});
      else if (action==='tag') g.tag(id,'tag:invulnerable',1);
      else if (action==='remove') g.remove(id);
      else g.resetTargets();
      equal(s.flights.length,0);
      if (action==='mode' || action==='unequip') equal(s.swords,null);
      else deepEqual(s.swords.slots,wait===10 ? [0,1,2] : [1,2]);
      g.step(750);
      equal(s.swordDamage,wait===10 ? 0 : 12);
      equal(events(g,'sword_missed').length,wait===10 ? 1 : 0);
      equal(events(g,'sword_launch').length,1);
      parity(g);
    }
  }
});
test('volley misses on late immunity, no transfer or detonation on a whiff', () => {
  const g=bladeTrial(), s=g.state;
  const id=g.place(394,232);
  g.press(2); g.step(145); g.press(2); g.step(73);
  equal(s.flights.length,3);
  ok(g.tag(id,'tag:invulnerable',1));
  ok(g.place(427,250));
  g.step(860);
  equal(events(g,'sword_missed').length,3);
  equal(s.swordDamage,42);
  ok(s.targets.every(t=>!t.burn));
  parity(g);
  const b=bladeTrial();
  ok(b.place(394,232));
  b.press(2); b.step(145); b.press(1); b.step(75);
  const expires=b.state.targets[0].burn.expires;
  b.move(-1,0); b.press(2); b.move(0,0); b.step(112);
  equal(events(b,'burn_detonated').length,0);
  equal(b.state.targets[0].burn.expires,expires);
  equal(b.state.swords,null);
  parity(b);
});
test('guard expiry uses the input clock and an already-launched sword finishes its arc', () => {
  for (const gap of [599,600]) {
    const g=bladeTrial(), s=g.state;
    g.press(2); g.step(88);
    ok(g.place(386,232));
    g.step(gap-6); g.press(1); g.step(6);
    equal(s.clock,88+gap);
    equal(s.flights.length,gap===599 ? 1 : 0);
    ok(s.stop>0);
    g.step(s.stop);
    equal(s.swords,null);
    g.step(7);
    if (gap===599) {
      const f=s.flights[0];
      equal(f.age,7);
      equal(f.path.length,8);
      ok(f.z>45 && Math.abs(Math.hypot(f.dx,f.dy)-1)<1e-7);
      deepEqual(f.path.at(-1),{x:f.x,y:f.y-f.z});
      g.pause(true); g.step(80); g.pause(false);
      equal(f.age,7);
      parity(g);
    }
    g.step(35);
    equal(s.swordDamage,gap===599 ? 12 : 0);
    parity(g);
  }
});
test('a valid punch never lets an obstructed companion blade pass through cover', () => {
  const g=bladeTrial();
  g.move(1,0); g.step(6);
  g.move(0,1); g.step(66);
  g.move(1,0); g.press(2); g.move(0,0); g.step(150);
  // Stand west of the bollard. Turning left puts the blade inside its footprint.
  ok(g.place(337,331));
  g.move(-1,0); g.press(1); g.move(0,0); g.step(60);
  equal(hits(g).length,1);
  equal(hits(g)[0].outcomeId,'punch');
  equal(events(g,'sword_missed')[0].reason,'路径受阻');
  deepEqual(g.state.swords.slots,[0,1,2]);
  equal(g.state.swordDamage,0);
  parity(g);
});
test('movement turns over time, jump travel is linear and low barriers stay solid on foot', () => {
  const g = A.create({mapId:'open-lane'}), s = g.state;
  g.move(-1,0);
  g.step();
  ok(s.player.fx > 0 && Math.abs(s.player.fy) > 0);
  g.step(10);
  ok(s.player.fx < -.99);
  g.reset();
  g.move(1,0);
  g.press(2);
  g.step(8);
  const p = g.state.player, x = p.x;
  g.step(20);
  const d = p.x-x;
  g.step(20);
  ok(Math.abs((p.x-x)-2*d) < 1e-8 && p.z > 40);
  g.move(0,0);
  g.step(80);
  equal(p.z,0);
  g.reset();
  g.move(1,0);
  g.step(75);
  ok(g.state.player.x <= 312 + 1e-6);
  g.reset();
  for (const t of [...g.state.targets]) g.remove(t.id);
  g.move(1,0); g.step(120); g.move(0,-1); g.step(120);
  ok(g.state.player.y >= 162 - 1e-6);
  g.step(500);
  ok(g.state.player.y >= 162 - 1e-6);
});
test('pause, replay at command boundaries, stop and reject malformed recordings', () => {
  const g = A.create({seed:0});
  g.move(-1,-0);
  g.step(3);
  parity(g);
  g.reset();
  g.move(-1,1); g.step(2);
  g.pause(true);
  const held = clone(g.state);
  g.step(1000);
  equal(g.press(0),false);
  deepEqual(g.state,held);
  g.move(0,0); g.pause(false);
  press(g,route('falling').path,12);
  g.step(11);
  g.configure({mode:'growth',routes:{drive:false}});
  parity(g);
  const tape = g.tape(), other = A.create();
  other.replay(tape);
  equal(other.press(1),false);
  other.step(6); other.pause(true); other.step(20);
  equal(other.state.clock,6);
  other.stopReplay(); other.pause(false);
  ok(other.press(1));
  const bad = [{...tape,rules:'older'}, {...tape,seed:-1}, {...tape,commands:[{type:'reset',at:0}]},
    {...tape,config:{...tape.config,tier:42}}, {...tape,map:{...tape.map,props:[null]}},
    {...tape,commands:[{type:'configure',at:0,patch:{slots:['dash','dash','attack']}}]},
    {...tape,commands:[{type:'configure',at:0,patch:{routes:{unknown:true}}}]},
    {...tape,commands:[{type:'configure',at:0,patch:{masteries:{wind:101}}}]},
    {...tape,setup:[null]},
    {...tape,commands:[{type:'press',slot:9,at:0}]}, {...tape,commands:[{type:'press',slot:1,at:-1}]}];
  for (const raw of bad) {
    const snap = clone(g.state);
    throws(() => g.replay(raw));
    deepEqual(g.state,snap);
  }
  const zero = newGame();
  zero.press(1);
  parity(zero);
});
test('renderer and every preview run on finite coordinates without mutating a frame', () => {
  let depth = 0, calls = 0;
  const ctx = new Proxy({globalAlpha:1}, {
    get(obj,k) {
      if (k in obj) return obj[k];
      return (...args) => {
        calls++;
        for (const v of args) if (typeof v === 'number') ok(Number.isFinite(v),String(k));
        if (k === 'save') depth++;
        if (k === 'restore') ok(--depth >= 0);
        if (k === 'ellipse') ok(args[2] >= 0 && args[3] >= 0);
        if (k === 'createRadialGradient' || k === 'createLinearGradient') return {addColorStop() {}};
      };
    }
  });
  const canvas = {width:800,height:450,getContext:() => ctx};
  canvas.ownerDocument = {createElement:() => ({...canvas})};
  for (const m of C.motions) for (const phase of [0,.1,.3,.5,.7,.9,1])
    A.preview(canvas,m.id,phase);
  for (const phase of [0,.1,.3,.5,.7,.9,1]) A.preview(canvas,'motion.blaze',phase,2);
  for (const [config,path] of [[{slots:fire},route('vortex').path],
      [{slots:fire,weights:{spray:0,blaze:100}},['fire','attack']]]) {
    const g = newGame(config);
    press(g,path);
    for (let n=0;n<110;n+=3) {
      g.step(3);
      const snapshot = structuredClone(g.state);
      A.draw(canvas,g,{debug:true});
      deepEqual(g.state,snapshot);
    }
  }
  const play=bladeTrial();
  ok(play.place(394,232));
  for (const [slot,steps] of [[2,145],[1,254],[2,300]]) {
    ok(play.press(slot));
    for (let n=0;n<steps;n+=7) {
      play.step(Math.min(7,steps-n));
      const snapshot=structuredClone(play.state);
      A.draw(canvas,play,{debug:true});
      deepEqual(play.state,snapshot);
    }
  }
  equal(events(play,'burn_detonated')[0].damage,25);
  parity(play);
  ok(calls > 1000);
  equal(depth,0);
});
console.log('Arena core passed ' + checks + ' groups, ' + scenarios + ' route and replay scenarios, ' +
  C.motions.length + ' stable motion slots, ' + C.tags.length + ' tag definitions.');
