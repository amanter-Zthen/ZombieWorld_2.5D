// Run with node Arena/builds-test.cjs. The standalone model needs no game or DOM.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
require('./content/tags.js');
require('./samples/catalog.js');
require('./samples/tiers.js');
require('./samples/builds.js');
const {profile, choices, defaults, project, registry, passives, recommend, trial, autoPassives} = globalThis.Arena.builds;
const {equal, deepEqual, ok, throws} = assert;
const build = (tier, level, body, speed, energy) => ({tier, level, counts:{body, speed, energy}});
const panel = p => [p.axes.CON, p.axes.STR, p.axes.SPD, p.axes.SPI, p.hp, p.phys, p.den,
  p.epwr, p.res, p.dodge, p.mit, p.field];

equal(profile.id, 'balance-v4.1-proposed');
equal(profile.status, 'PROPOSED');
deepEqual(choices.map(c => c.bind), ['UPG_SPD','UPG_CON','UPG_ENE']);
ok(choices.every(c => c.row.reduce((a,b) => a+b, 0) === 180));
deepEqual(profile.tiers.map((_,i) => project(defaults(i)).budget), [0,9,19,29,39,49]);
const human = project(defaults(0));
equal(human.dodgeBase, 0.64);
deepEqual([human.hp,human.phys,human.epwr,human.ecap,human.dodge,human.field], [196,8,0,0,0,0]);
const fresh = project(build(1,1,0,0,0));
deepEqual(panel(fresh), [10,10,10,10,230,10,10,3.5,8,0.64,4.09,0]);
deepEqual([fresh.stm,fresh.ecap], [135,35]);

// Half-even midpoint checks in both directions and the UI's first +/− action.
const first = defaults(1), second = defaults(2);
deepEqual(panel(project(first)), [14.5,14.5,14.5,14.5,298,14,14.5,5.08,8.9,1.18,5.7,0]);
first.counts.speed++;
const boosted = project(first);
deepEqual([boosted.spent,boosted.remaining,boosted.points], [1,8,4]);
deepEqual(panel(boosted), [15.9,15.5,18.5,15.3,317,16,15.78,5.41,9.13,1.55,6.17,0]);
deepEqual(second, defaults(2));
first.counts.speed--;
deepEqual(first, defaults(1));
deepEqual(project({...first, tier:2}).axes, project(first).axes);
ok(project({...first, tier:2}).phys > project(first).phys);
for (const {id} of choices) {
  const max = defaults(5);
  max.counts[id] = 49;
  const p = project(max);
  equal(p.remaining, 0);
  equal(p.points, 196);
  equal(Math.round(Object.values(p.axes).reduce((a,b) => a+b) * 10), 4908);
  ok(p.axes.CON >= 103.1);
}
for (const bad of [-1, 6, 1.5, '2', null, NaN, Infinity]) throws(() => defaults(bad), RangeError);
for (const bad of [build(0,2,0,0,0), build(1,0,0,0,0), build(5,51,1,0,0),
  build(1,10,4,3,3), build(1,10,-1,1,0), build(1,10,3.1,0,0), build(1,10,NaN,0,0),
  build(1,10,1,0,Infinity), {...first, counts:{...first.counts, strength:2}}])
  throws(() => project(bad), RangeError);
for (const bad of [{fusion:[1,2,3,4]}, {fusion:[0,0,-1,0]}, {affinity:101}, {affinity:1.5}])
  throws(() => project(first,bad), RangeError);

// Fixed vectors always run even in a sparse engine checkout without Sandbox.
// Story/Sandbox/数值样本与验算.md §1, build b at Lv.10, 20 and 50.
for (const [inputs, fusion, affinity, expected] of [
  [[1,10,4,2,3], [1.2,1.5,0.9,2.4], 14, [38.7,28,30,32.1,628,30,35.49,11.88,13.15,3.97,12.56,0]],
  [[2,20,7,5,7], [3.2,4,2.4,6.4], 28, [67.5,46.7,55.9,60.7,1751,87,147.02,54.53,24.89,7.88,18.13,0]],
  [[5,50,20,12,17], [12.8,16,9.6,25.6], 70, [167.9,113.3,127.9,145.7,18260,806,2424.32,1160.79,81.58,15.86,28.2,6.64]]
]) deepEqual(panel(project(build(...inputs), {fusion,affinity})), expected);

const sample = path.join(__dirname, '../Story/Sandbox/数值样本与验算.md');
let vectors = 0;
if (fs.existsSync(sample)) {
  const lines = fs.readFileSync(sample, 'utf8').split(/\r?\n/);
  const columns = line => line.split('|').slice(1,-1).map(s => s.trim());
  const numbers = s => s.split('/').map(Number);
  const mixes = new Map();
  for (const line of lines.filter(s => /^\| [a-d] [^\s·]/.test(s))) {
    const [name,,mix] = columns(line);
    mixes.set(name[0], numbers(mix));
  }
  for (const line of lines.filter(s => /^\| [a-d] · \d+ \/ K\d+ /.test(s))) {
    const [name, counts, affinity, axes, ...rest] = columns(line);
    const [,key,lv,k] = name.match(/^([a-d]) · (\d+) \/ K(\d+)$/);
    const total = +lv === 1 ? 0 : [0,6,16,28,44,64][+k];
    const fusion = mixes.get(key).map(n => n * total / 100);
    const p = project(build(+k,+lv,...numbers(counts)), {fusion,affinity:+affinity});
    equal(p.remaining, 0, name);
    deepEqual(panel(p), [...numbers(axes), ...rest.map(Number)], name);
    vectors++;
  }
  equal(vectors, 24);
}

const active = {mode:'growth', tier:2, awakened:true, story:true, slots:['attack','dash','jump'],
  acquired:{fire:false, wind:false, thunder:false}, masteries:{fire:100,wind:100,thunder:100}};
const sampleFor = (b, id, cfg = active) => passives(b,cfg).find(row => row.bind === id);
const status = (tier, id, cfg) => sampleFor(defaults(tier),id,cfg)?.status;
const ids = new Set();
for (let tier = 0; tier < 6; tier++) {
  const items = passives(defaults(tier), active);
  ok(items.length > 0 && items.length === registry[tier].length);
  for (const row of items) {
    ok(row.name && row.condition && row.effect && row.evidence && row.reason);
    equal(row.implemented, false);
    equal(row.tier, tier);
    equal(row.id, 'K' + tier + ':' + row.bind);
    ok(!ids.has(row.id));
    ids.add(row.id);
  }
  equal(items.filter(r => r.track === '空间').length, 1);
  equal(status(tier,'PASSIVE-SPACE-00'), 'unknown');
  ok(Object.isFrozen(registry[tier][0]));
}
equal(registry[0].length, 1);
equal(status(1,'PT-ATTACH'), undefined);
equal(status(2,'PT-TRAIT-EM'), undefined);
equal(status(4,'PT-TRAIT-APEX'), undefined);
equal(status(1,'PT-BODY-POISE'), 'missing');
first.counts.body = 3;
equal(sampleFor(first,'PT-BODY-POISE').status, 'met');
equal(status(2,'PT-BODY-POISE'), 'missing');
equal(status(2,'PT-ATTACH'), 'missing');
const mixed = {...active, slots:['attack','wind','thunder'], acquired:{fire:false,wind:true,thunder:true}};
equal(status(2,'PT-ATTACH',mixed), 'unknown');
equal(status(2,'PT-ATTACH',{...mixed, acquired:active.acquired}), 'missing');
equal(status(2,'PT-ATTACH',{...active, tier:1}), 'unknown');
equal(status(2,'PT-ATTACH',{...active, mode:'free'}), 'unknown');
equal(status(3,'PT-TRAIT-GALE',{...mixed, tier:3}), 'missing');
equal(sampleFor(build(3,30,0,29,0),'PT-TRAIT-GALE',{...mixed,tier:3}).status, 'unknown');
equal(status(4,'PT-SYNERGY-COMP',{...mixed, tier:4}), 'unknown');
equal(status(5,'PT-TRAIT-APEX',{...mixed, tier:5}), 'missing');
equal(status(5,'PT-TRAIT-APEX',{...active, tier:5}), 'unknown');

// Trial-only automatic loadouts use the actual allocation and the independent
// eligibility snapshot. They cannot grant acquisition or campaign advancement.
equal(trial.status, 'TRIAL_ONLY');
ok(Object.isFrozen(trial.pools.speed));
const empty = defaults(2), one = build(2,20,0,0,1), two = build(2,20,0,0,2);
const snapshot = JSON.stringify([empty,one,two,active,mixed,project(two)]);
const standard = recommend(empty,mixed);
deepEqual(standard.elements, []);
deepEqual(standard.body, ['dash','attack','jump']);
equal(standard.weights.rush, 55);
equal(standard.profileId, trial.id);
const fast = recommend(build(2,20,0,3,1),mixed), control = recommend(build(2,20,3,1,1),mixed);
ok(fast.weights.rush > standard.weights.rush && fast.weights.punch > standard.weights.punch);
ok(control.weights.slide > standard.weights.slide && control.weights.sweep > standard.weights.sweep);
deepEqual(recommend(build(2,20,1,1,1),mixed).weights, standard.weights);
deepEqual(recommend(build(2,20,2,0,2),mixed).elements, []);
for (const prefs of [standard, fast, control, recommend(one,mixed), recommend(two,mixed)]) {
  equal(prefs.weights.rush + prefs.weights.slide, 100);
  equal(prefs.weights.punch + prefs.weights.kick + prefs.weights.sweep, 100);
  ok(prefs.reasons.length && prefs.reasons.every(Boolean));
  for (const key of ['fire','acquired','mastery','masteries','story','tier','awakened','proficiency'])
    ok(!Object.hasOwn(prefs,key));
}
equal(recommend(two,{...mixed,mode:'free'}).applicable, false);
equal(recommend(two,{...mixed,tier:1}).applicable, false);
for (const cfg of [active, {...mixed,story:false}, {...mixed,awakened:false},
  {...mixed,acquired:{unknown:true}}]) deepEqual(recommend(two,cfg).elements, []);
deepEqual(recommend(one,mixed).elements, ['wind']);
deepEqual(recommend(two,mixed).elements, ['wind','thunder']);
equal(recommend(two,mixed).body[0], 'attack');
const byMastery = {...mixed,masteries:{fire:75,wind:30,thunder:90}};
deepEqual(recommend(build(1,10,0,0,3),{...byMastery,tier:1}).elements, ['thunder']);
deepEqual(recommend(two,{...byMastery,acquired:{fire:true,thunder:true}}).elements, ['thunder']);
deepEqual(recommend(two,{...byMastery,acquired:{fire:true,wind:true,thunder:true}}).elements, ['thunder','wind']);
deepEqual(recommend(two,{...byMastery,acquired:{fire:true,wind:true}}).elements, ['fire','wind']);
deepEqual(recommend(empty,mixed), standard);
equal(JSON.stringify([empty,one,two,active,mixed,project(two)]), snapshot);

const k1 = {...active, tier:1};
const auto = (b,c) => autoPassives(b,c).map(r => r.id);
deepEqual(auto(defaults(1),k1), ['K1:PT-BODY-TANK']);
deepEqual(auto(first,k1), ['K1:PT-BODY-TANK','K1:PT-BODY-POISE']);
deepEqual(auto(first,active), []);
deepEqual(auto(first,{...k1,awakened:false}), []);
deepEqual(auto(first,{...k1,mode:'free'}), []);
for (let tier = 0; tier <= 5; tier++) {
  const b = defaults(tier), config = {...mixed,tier};
  const rows = autoPassives(b,config);
  deepEqual(rows, passives(b,config).filter(r => r.status === 'met'));
  ok(rows.every(r => r.tier === tier && r.track === '常规' && r.reason && !r.implemented));
  ok(!rows.some(r => r.bind === 'PT-ATTACH' || r.bind.startsWith('PT-TRAIT-')));
  equal(passives(b,{...config,mode:'free'}).length, registry[tier].length);
}

// Exercise the real kernel after the standalone checks. Only its resulting
// configuration is recorded, so a tape never needs another player's drafts.
for (const src of ['../Lab/stage','./samples/presets','./samples/absorption','./content/routes',
  './content/field','./content/shelf','./core/logic','./core/world','./core/game']) require(src + '.js');
const A = globalThis.Arena;
const game = A.create({seed:7, mapId:'city-07', config:{
  mode:'growth', tier:2, awakened:true, story:true, proficiency:40,
  acquired:{wind:true,thunder:true}, masteries:{wind:30,thunder:33}
}});
function apply(b) {
  const prefs = recommend(b,game.config);
  const expected = A.ruleLoadout(game.config,prefs);
  game.applyRules(prefs);
  deepEqual(game.config, expected.config);
  equal(game.applyRules(prefs).changed, false);
  deepEqual(game.config.acquired, {fire:false,wind:true,thunder:true});
  deepEqual(game.config.masteries, {fire:0,wind:30,thunder:33});
}
const initial = structuredClone(game.config);
apply(build(2,20,0,1,0));
equal(game.config.weights.rush, fast.weights.rush);
apply(build(2,20,1,0,0));
equal(game.config.weights.sweep, control.weights.sweep);
apply(one);
deepEqual([...game.config.slots].sort(), ['attack','dash','thunder']);
apply(two);
deepEqual([...game.config.slots].sort(), ['attack','thunder','wind']);
ok(game.press(game.config.slots.indexOf('wind')));
game.step(20);
ok(game.press(game.config.slots.indexOf('thunder')));
game.step(150);
deepEqual(game.state.history.map(edge => edge.outcomeId), ['gust','storm']);
apply(empty);
deepEqual(game.config, initial);
game.step(20);
const tape = game.tape(), replay = A.create();
replay.replay(tape);
replay.step(tape.duration);
deepEqual(replay.tape(), tape);
deepEqual(replay.state, game.state);

console.log('Arena allocation preview passed. Three fixed builds, ' + vectors +
  ' Story snapshots, six isolated stages, ' + ids.size + ' passive samples, rule loadouts and replay.');
