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
        slots,weights:{rush,slide:100-rush},acquired:{wind:true,thunder:true},masteries:{wind:30,thunder:30}});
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
  g.configure({mastery:30});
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
  const g = newGame({slots:fire});
  press(g,route('vortex').path);
  for (let n=0;n<110;n+=3) {
    g.step(3);
    const snapshot = structuredClone(g.state);
    A.draw(canvas,g,{debug:true});
    deepEqual(g.state,snapshot);
  }
  ok(calls > 1000);
  equal(depth,0);
});
console.log('Arena core passed ' + checks + ' groups, ' + scenarios + ' route and replay scenarios, ' +
  C.motions.length + ' stable motion slots, ' + C.tags.length + ' tag definitions.');
