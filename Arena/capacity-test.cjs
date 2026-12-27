// node Arena/capacity-test.cjs [--bench]  •  Synthetic records live only in this process.
'use strict';
const {deepEqual, equal, ok, throws} = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const {routeLimits} = require('./runtime.cjs');
const sources = ['../Lab/stage','../Lab/figure','../Kinetics/poses','./content/tags',
  './samples/catalog','./samples/tiers','./samples/builds','./samples/presets','./samples/absorption',
  './content/routes','./content/field','./content/shelf','./core/logic','./core/world','./core/game'];
for (const source of sources) require(source + '.js');
const A = globalThis.Arena, C = A.catalog, builtins = C.routes.slice();
deepEqual(A.routeLimits,{maxRoutes:2048,maxFiles:2048,maxBytes:4*1024*1024});
deepEqual({...routeLimits},A.routeLimits);
const bench = process.argv.includes('--bench');
const report = (label,stats) => console.log(label,Object.entries(stats).map(([k,v]) => k+'='+v).join(' '));
const bytes = value => Buffer.byteLength(JSON.stringify(value));
const ids = rows => rows.map(r => r.id);
const order = r => r.path.join('/');
const binding = r => order(r) + ':' + r.outcome;
const group = r => [r.trial,r.requirements.tier,order(r)].join(':');
const elements = new Set(ids(C.abilities.filter(a => a.kind === 'element')));
const densePath = 'dash/attack/attack';

// Enumerate legal orders, then bind each to compatible existing finishers. Keep
// jump as a cue only. Spend the remaining slots on trial variants and competitors.
function candidates() {
  const unique = [], variants = [], seen = new Set(builtins.map(binding));
  const keys = ids(C.abilities);
  for (const a of keys) for (const b of keys) for (const c of [null,...keys]) {
    const path = c ? [a,b,c] : [a,b];
    if ((!c && a === b) || path.filter(id => id === 'jump').length > 1) continue;
    const required = new Set(path.filter(id => elements.has(id)));
    const moves = C.outcomes.filter(o => o.id !== 'jump' && o.elements.length === required.size &&
      o.elements.every(id => required.has(id)) && (o.id !== 'storm' || path.slice(-2).join('/') === 'wind/thunder'));
    moves.forEach(({id:outcome},rank) => {
      for (const trial of rank % 2 ? [true,false] : [false,true]) {
        if (trial && (!c || new Set(path).size !== 3)) continue;
        const floor = c ? 3 : 2, tier = trial ? 0 : floor + rank % (6-floor);
        const row = {path,outcome,trial,requirements:{tier,awakened:!trial,story:!trial,
          proficiency:trial ? 0 : rank*10%101,mastery:!trial && required.size ? 30 : 0}};
        // Guided drive already reserves this order's straight punch at K1.
        if (binding(row) === 'dash/attack:punch') continue;
        if (!trial && (outcome === 'blaze' || outcome === 'wheel')) {
          const {tier:minimum,mastery}=A.outcomeById(outcome).hit;
          row.requirements.tier = Math.max(tier,minimum);
          row.requirements.mastery = mastery;
        }
        if (builtins.some(r => r.trial === trial && binding(r) === binding(row))) continue;
        (seen.has(binding(row)) ? variants : unique).push(row);
        seen.add(binding(row));
      }
    });
  }
  return [...unique,...variants];
}
const pool = candidates();
const dense = [...pool,...builtins].find(r => order(r) === densePath && r.requirements.tier === 5);
function fixtures(count) {
  if (!count) return [];
  const primary = new Set(builtins.map(group));
  // Count unique bindings across the entire catalog. Fill the remaining
  // optional slots with alternatives, keeping the last choice in a dense group.
  const baseline = new Set(builtins.map(binding)).size;
  const breadth = count === 500 ? Math.max(1,count-baseline) :
    Math.min(pool.length,count-2,Math.floor(A.routeLimits.maxRoutes/2));
  return Array.from({length:count},(_,i) => {
    let row = pool[i];
    if (i >= breadth) row = i % 2 || count === 500 ? dense : pool[i*43 % pool.length];
    const alternative = primary.has(group(row));
    primary.add(group(row));
    const requirements = {...row.requirements};
    if (!row.trial && i >= breadth) requirements.proficiency = i % 101;
    return {...row,schema:'arena-route/1',id:'scale-'+i,name:'容量样本 '+i,description:'仅内存测试',alternative,requirements};
  });
}

// Independent reference evaluator. Intentionally scan every record without
// using engine indexes, cached winners or gate helpers.
function reference(c,rows,switches) {
  const usable = new Set(), outcomes = new Set(), winners = new Map();
  const elementCount = c.slots.filter(id => elements.has(id)).length;
  for (const a of C.abilities) {
    if (!c.slots.includes(a.id) || !a.outcomes.some(id => c.weights[id] > 0)) continue;
    if (c.mode === 'growth' && elements.has(a.id) && (!c.story || !c.acquired[a.id] ||
      elementCount > Math.min(c.tier,C.policy.elementCap))) continue;
    usable.add(a.id);
    for (const id of a.outcomes) if (c.weights[id] > 0) outcomes.add(id);
  }
  for (const r of rows) {
    if (!switches[r.id] || !r.path.every(id => usable.has(id))) continue;
    if (!c.weights.spray && r.path.slice(0,-1).includes('fire')) continue;
    if (c.mode==='growth' && c.fireChoice==='spray' && order(r)==='fire/attack') continue;
    const g = r.requirements;
    if (c.mode === 'growth' && (r.trial || g.tier > c.tier || (g.story && !c.story) ||
      (g.awakened && !c.awakened) || g.proficiency > c.proficiency ||
      g.elements.some(id => c.masteries[id] < g.mastery))) continue;
    const best = winners.get(order(r));
    if (!best || best.requirements.tier < g.tier) winners.set(order(r),r);
  }
  const active = rows.filter(r => winners.get(order(r)) === r &&
    (r.path.length === 2 || !winners.has(r.path.slice(0,2).join('/'))));
  for (const r of active) outcomes.add(r.outcome);
  return {active,usable,outcomes:[...outcomes]};
}

function replay(engine,game) {
  const raw = JSON.stringify(game.tape()), saved = JSON.parse(raw), other = engine.create({seed:0});
  const start = performance.now();
  other.replay(saved);
  other.step(saved.duration + 7);
  const replayMs = performance.now() - start;
  deepEqual(other.state,game.state);
  deepEqual(other.config,game.config);
  deepEqual(JSON.parse(JSON.stringify(other.tape())),saved);
  let maxCommandBytes = 0;
  for (const command of saved.commands) {
    maxCommandBytes = Math.max(maxCommandBytes,bytes(command));
    if (command.type !== 'configure') continue;
    ok(command.patch && !command.config, 'expected sparse configuration command');
    ok(Object.keys(command.patch.routes || {}).length <= 2, 'one choice may disable one peer');
  }
  ok(maxCommandBytes < 512, 'unexpected command expansion');
  return {commands:saved.commands.length,maxCommandBytes,tapeBytes:Buffer.byteLength(raw),replayMs};
}

const qualified = {mode:'growth',tier:5,story:true,awakened:true,proficiency:100,
  acquired:{fire:true,wind:true,thunder:true},masteries:{fire:100,wind:100,thunder:100}};
function exercise(game,rows) {
  let switches, mode, peakActive = 0, casts = 0, commands = 0;
  function play(patch,path) {
    // The dispatch oracle compares fresh paths. A live M-0025 recast would
    // correctly take priority over the next fixture's fire recipe.
    if (game.state.swords) game.step(game.state.swords.expires-game.state.clock);
    commands += 1 + path.length;
    const c = game.configure(patch);
    if (mode !== c.mode) {
      mode = c.mode;
      switches = Object.fromEntries(rows.map(r => [r.id,!r.alternative && r.trial === (mode === 'free')]));
    }
    for (const [id,on] of Object.entries(patch.routes || {})) {
      const changed = rows.find(r => r.id === id);
      if (on) for (const r of rows) if (group(r) === group(changed)) switches[r.id] = false;
      switches[id] = on;
    }
    const {active,usable,outcomes} = reference(c,rows,switches);
    const allowed = new Set(ids(active));
    peakActive = Math.max(peakActive,active.length);
    deepEqual(ids(A.activeRoutes(c)),ids(active));
    deepEqual(game.activeOutcomes(),outcomes);
    for (const r of rows) {
      equal(c.routes[r.id],switches[r.id],r.id);
      const gate = game.gate(r.id);
      equal(gate.ok,allowed.has(r.id),r.id);
      equal(!gate.reasons.length,gate.ok,r.id);
    }
    // Every path starts after the previous input window. A completed pair
    // consumes its edge. At the third press, a matching triple beats a suffix.
    const recent = [], expected = [], previous = game.state.inputSeq;
    for (const id of path) {
      const slot = c.slots.indexOf(id);
      ok(slot >= 0);
      equal(game.press(slot),usable.has(id),id);
      if (!usable.has(id)) continue;
      recent.push(id);
      const winner = active.find(r => order(r) === recent.join('/')) ||
        active.find(r => order(r) === recent.slice(-2).join('/'));
      const edge = game.state.queue.at(-1);
      equal(edge.routeId,winner?.id ?? null,recent.join('/'));
      if (winner) {
        equal(edge.outcomeId,winner.outcome);
        recent.length = 0;
      }
      expected.push([edge.abilityId,edge.routeId,edge.outcomeId]);
    }
    game.step(240);
    const actual = game.state.events.filter(e => e.type === 'attack_start' && e.inputId > previous);
    deepEqual(actual.map(e => [e.abilityId,e.routeId,e.outcomeId]),expected);
    casts += actual.filter(e => e.routeId).length;
    return actual.map(e => e.routeId);
  }

  const pair = ['dash','attack'], storm = ['wind','thunder'];
  deepEqual(play({...qualified,tier:1},pair),[null,'drive']);
  deepEqual(play({tier:2,proficiency:39},pair),[null,'drive']);
  deepEqual(play({proficiency:40},pair),[null,'breakthrough']);
  // A one-slot edit onto an occupied key swaps the assignments. The original
  // cue stays queued, but cannot complete a recipe with the reassigned key.
  ok(game.press(0));
  const swapped = game.configure({slots:['attack','attack','jump']});
  deepEqual(swapped.slots,['attack','dash','jump']);
  equal(game.state.history.length,0);
  ok(game.press(0));
  deepEqual(game.state.queue.map(e => [e.abilityId,e.routeId]),[['dash',null],['attack',null]]);
  game.step(240);
  commands += 3;
  deepEqual(play({story:false},pair),[null,null]);
  deepEqual(play({story:true,awakened:false},pair),[null,null]);
  const triple = play({...qualified,slots:['attack','dash','jump']},['attack','attack','dash']);
  if (rows.length > builtins.length)
    equal(order(A.routeById(triple[2])),'attack/attack/dash');
  play({weights:{rush:0,slide:0}},pair);
  play({weights:C.policy.weights,slots:['wind','thunder','attack'],tier:1},storm);
  play({tier:2,acquired:{thunder:false}},storm);
  play({acquired:{thunder:true},masteries:{wind:29}},storm);
  deepEqual(play({masteries:{wind:30}},storm),[null,'storm']);
  play({slots:['fire','attack',null],mastery:29},['fire','attack']);
  deepEqual(play({mastery:30,fireChoice:'spray'},['fire','attack']),[null,null]);
  deepEqual(play({fireChoice:'ember'},['fire','attack']),[null,'ember']);
  play({mode:'free',slots:C.policy.slots},['jump','dash','attack']);
  if (rows.length > builtins.length) {
    const last = rows.at(-1), [first,other] = rows.filter(r => group(r) === group(last));
    ok(last.alternative && group(last) === group(dense));
    equal(play({routes:{[first.id]:true}},last.path).at(-1),first.id);
    equal(play({routes:{[other.id]:true,[last.id]:true}},last.path).at(-1),last.id);
    deepEqual(play({routes:{drive:true}},last.path),[null,'drive',null]);
    equal(play({routes:{drive:false}},last.path).at(-1),last.id);
  }
  for (let n=0; n<48; n++) {
    const r = rows[(n*97+7) % rows.length];
    const slots = [...new Set([...r.path,...C.policy.slots])].slice(0,3);
    if (n % 2) slots.reverse();
    play({mode:n%4 < 2 ? 'growth' : 'free',slots,tier:n%6,proficiency:n*13%101,
      story:n%7 !== 0,awakened:n%5 !== 0,routes:{[r.id]:true}},r.path);
  }
  const {replayMs,...sizes} = replay(A,game);
  ok(sizes.commands <= commands,'a single edit or press emitted multiple commands');
  return {peakActive,casts,...sizes};
}

// Instrument both the raw array and the original records held in any index.
// Exclude bootstrap, exhaustive inspector queries, serialization and the oracle.
function hotReads(rows) {
  const touched = new Set();
  const monitored = rows.map(row => new Proxy(row,{get(target,key) {
    touched.add(target.id);
    return target[key];
  }}));
  C.routes = new Proxy(monitored,{get(target,key) {
    if (typeof key === 'string' && /^\d+$/.test(key)) touched.add(rows[key].id);
    return target[key];
  }});
  try {
    const game = A.create(), last = rows.at(-1);
    const peer = rows.find(r => group(r) === group(last));
    let max = 0;
    for (let i=0; i<16; i++) {
      touched.clear();
      const id = i%2 ? last.id : peer.id;
      game.configure({...qualified,mode:i%4 < 2 ? 'growth' : 'free',routes:{[id]:true},
        slots:i%2 ? ['attack','dash','fire'] : C.policy.slots});
      game.gate(id);
      game.activeOutcomes();
      ok(game.press(0));
      game.step(60);
      max = Math.max(max,touched.size);
    }
    ok(max < rows.length/2,'whole-catalog work during edit and press: '+max+' records');
    return max;
  } finally { C.routes = rows; }
}

// Timings are descriptive. World stepping stays outside the edit/press samples.
function benchmark(rows,loadMs) {
  const game = A.create(), times = [];
  const sequence = densePath.split('/');
  const crowd = rows.filter(r => group(r) === group(dense));
  const choices = crowd.length ? crowd : [A.routeById('drive'),A.routeById('breakthrough')];
  for (let n=0; n<500; n++) {
    const r = choices[n % choices.length];
    const routes = {[r.id]:true};
    if (!crowd.length) routes[choices[1-n%2].id] = false;
    const start = performance.now();
    game.configure({proficiency:n%101,routes});
    ok(game.gate(r.id).ok);
    // Same three edges at every size. With only built-ins the pair fires first.
    for (const id of sequence) ok(game.press(game.config.slots.indexOf(id)));
    times.push((performance.now()-start)*1000);
    equal(game.state.queue[r.path.length-1].routeId,r.id);
    game.step(160);
  }
  const {replayMs,...sizes} = replay(A,game);
  equal(sizes.commands,times.length*4);
  times.sort((a,b) => a-b);
  report('  bench', {loadMs:+loadMs.toFixed(2),edits:times.length,
    editGateThreePressP50us:+times[249].toFixed(1),editGateThreePressP95us:+times[474].toFixed(1),
    ...sizes,replayMs:+replayMs.toFixed(2)});
}

function run(count) {
  const fixturesForLoad = fixtures(count);
  ok(bytes(fixturesForLoad) <= A.routeLimits.maxBytes);
  const start = performance.now();
  const rows = A.loadRoutes(fixturesForLoad), game = A.create();
  game.activeOutcomes();
  const loadMs = performance.now()-start;
  equal(rows.length,builtins.length+count);
  const shelf = A.shelf.list('route');
  equal(shelf.length,rows.length);
  const bindings = new Set(rows.map(binding)).size;
  const paths = new Set(rows.map(order)).size;
  const denseGroup = rows.filter(r => group(r) === group(dense)).length;
  if (count) ok(bindings >= 500 && paths > 100);
  if (count === A.routeLimits.maxRoutes) {
    const overflow = {...fixturesForLoad.at(-1),id:'overflow'};
    throws(() => A.loadRoutes([...fixturesForLoad,overflow]),new RegExp(String(A.routeLimits.maxRoutes)));
    equal(C.routes,rows);
    equal(A.shelf.list('route'),shelf);
    equal(A.routeById(rows.at(-1).id),rows.at(-1));
    ok(denseGroup > 500);
  }
  const results = exercise(game,rows);
  const reads = count ? hotReads(rows) : null;
  report('Arena capacity', {builtins:builtins.length,optional:count,total:rows.length,paths,bindings,
    outcomes:new Set(rows.map(r => r.outcome)).size,alternatives:rows.filter(r => r.alternative).length,
    denseGroup,...results,maxHotRecords:reads});
  if (bench) benchmark(rows,loadMs);
}
for (const count of [0,500,1024,A.routeLimits.maxRoutes]) run(count);

// A separate catalog stresses action definitions as well as recipe count. Each
// entry has its own timing and contact parameters. All reuse one punch visual.
function expandedActions() {
  const context = vm.createContext({});
  const pairs = ['dash/attack','attack/dash','jump/attack','attack/jump','jump/dash','dash/jump'];
  const timings = new Set(), contacts = new Set(), rows = [];
  for (const source of sources) {
    const filename = path.resolve(__dirname,source+'.js');
    vm.runInContext(fs.readFileSync(filename,'utf8'),context,{filename});
    if (source !== './samples/catalog') continue;
    const catalog = context.Arena.catalog;
    const attack = catalog.abilities.find(r => r.id === 'attack');
    const cue = catalog.motions.find(r => r.id === 'motion.punch');
    const punch = catalog.outcomes.find(r => r.id === 'punch');
    for (let i=0; i<500; i++) {
      const id = 'strike-'+i, name = '测试动作 '+i;
      const wind = 3+i%10, active = 4+Math.floor(i/10)%10, distance = 4+Math.floor(i/100);
      const m = {...cue,id:'motion.'+id,role:id,code:'M-'+(1000+i),name,wind,active,
        duration:wind+active+9+distance,cancel:wind+active+3,distance};
      const hit = {...punch.hit,reach:19+i%50,push:9+Math.floor(i/50)};
      timings.add([wind,active,m.duration,m.cancel,distance].join('/'));
      contacts.add([hit.reach,hit.push].join('/'));
      catalog.motions.push(m);
      catalog.outcomes.push({...punch,id,branchId:'branch.'+id,motionId:m.id,name,hit});
      attack.outcomes.push(id);
      catalog.policy.weights[id] = 1+i%100;
      rows.push({schema:'arena-route/1',id:'bound-'+i,name,description:'独立时序与判定测试',
        path:pairs[i%pairs.length].split('/'),outcome:id,trial:false,alternative:true,
        requirements:{tier:2,awakened:true,story:true,proficiency:0,mastery:0}});
    }
  }
  const engine = context.Arena, catalog = engine.catalog;
  engine.loadRoutes(rows);
  equal(timings.size,500);
  equal(contacts.size,500);
  equal(catalog.outcomes.length,C.outcomes.length+500);
  equal(catalog.motions.length,C.motions.length+500);
  equal(catalog.visuals.length,C.visuals.length);
  const game = engine.create(), attack = catalog.abilities.find(a => a.id === 'attack');
  // Remove hit stop so the opening and closing frames can be checked precisely.
  for (const t of [...game.state.targets]) game.remove(t.id);
  for (const [i,r] of rows.entries()) {
    if (i === 250) game.configure({weights:{'strike-499':.25}});
    const c = game.configure({routes:{[r.id]:true}});
    ok(game.gate(r.id).ok);
    for (const id of r.path) ok(game.press(c.slots.indexOf(id)));
    if (r.path[0] === 'attack') {
      // Compare the optimized draw with the original linear subtraction rule.
      const sum = attack.outcomes.reduce((n,id) => n+c.weights[id],0);
      let roll = game.state.rng / 4294967296 * sum;
      const drawn = attack.outcomes.find(id => (roll -= c.weights[id]) < 0);
      equal(game.state.queue[0].outcomeId,drawn);
    }
    for (let n=0; n<48 && game.state.action?.routeId !== r.id; n++) game.step();
    const a = game.state.action, m = engine.motionById('motion.'+r.outcome);
    equal(a?.routeId,r.id);
    equal(a.outcomeId,r.outcome);
    equal(a.motionId,m.id);
    equal(a.duration,m.duration);
    game.step(m.wind-1);
    equal(game.state.shape,null);
    game.step();
    equal(game.state.shape.reach,19+i%50);
    game.step(m.active-1);
    equal(game.state.shape.reach,19+i%50);
    game.step();
    equal(game.state.shape,null);
    game.step(120);
  }
  const {replayMs,...sizes} = replay(engine,game);
  report('Arena expanded actions', {casts:rows.length,timings:timings.size,contacts:contacts.size,
    totalOutcomes:catalog.outcomes.length,totalMotions:catalog.motions.length,...sizes});
}
expandedActions();
