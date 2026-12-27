// Exercise the same typed sample inventory used by the browser, without a DOM.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {ok,equal,deepEqual,throws} = assert;
for (const name of ['../Lab/stage','../Lab/figure','../Kinetics/poses','./content/tags',
  './samples/catalog','./samples/tiers','./samples/builds','./samples/presets','./samples/absorption',
  './content/routes','./content/field','./content/shelf','./core/logic','./core/world','./core/game','./core/view'])
  require(name+'.js');
const A=globalThis.Arena, C=A.catalog, S=A.shelf;
const copy = v => JSON.parse(JSON.stringify(v));
const root = path.dirname(__dirname);
const actual = file => fs.statSync(path.join(root,file)).isFile();
const exist = (kind,key) => {
  const item=S.find(kind,key);
  ok(item,'missing ' + kind + ':' + key);
  equal(S.get(item.id),item);
  equal(item.id,kind+':'+key);
  return item;
};
const initial=S.items;
equal(S.title,'智能体实验样板');
equal(S.categories.flatMap(group=>S.list(group.id)).length,S.items.length);
equal(new Set(S.items.map(row=>row.id)).size,S.items.length);
ok(Object.isFrozen(S) && Object.isFrozen(S.items));
for (const item of S.items) {
  equal(item.status,'sample');
  equal(item.approved,false);
  ok(Object.isFrozen(item) && Object.isFrozen(item.upstream) && Object.isFrozen(item.dependencies));
  ok(actual(item.owner) && item.upstream.length);
  for (const ref of item.upstream) ok(actual(ref.source),ref.source);
  for (const dep of item.dependencies) ok(S.get(dep),dep);
  if (item.kind==='motion') ok(/毫秒.*逻辑帧/.test(item.description));
}
for (const [kind,rows] of Object.entries({ability:C.abilities,outcome:C.outcomes,route:C.routes,
  motion:C.motions,visual:C.visuals,bridge:C.bridges,passive:A.builds.registry.flat(),field:A.maps})) {
  equal(S.list(kind).length,rows.length);
  for (const row of rows) exist(kind,row.id);
}
equal(S.list('passive').length,25);
ok(exist('passive','K1:PT-BODY-TANK').id !== exist('passive','K2:PT-BODY-TANK').id);
equal(exist('profile',A.absorptionProfile.id).owner,'Arena/samples/absorption.js');
equal(exist('proposal','water.ice.start').tier,3);
equal(exist('pair','F2-07').name,'风 × 雷');
equal(exist('field','city-07').owner,'Field/Maps/city-07.json');
ok(exist('route','storm').dependencies.includes('outcome:storm'));
ok(exist('outcome','storm').dependencies.includes('motion:motion.storm'));
ok(exist('motion','motion.storm').dependencies.includes('visual:visual.storm'));
ok(exist('policy','weights').dependencies.includes('ability:thunder'));
throws(()=>{ initial[0].approved=true; });
for (const folder of ['catalog','builds','tiers']) ok(!fs.existsSync(path.join(__dirname,'content',folder+'.js')));

let rejected=0;
function invalid(change) {
  const before=S.items, old=A.catalog;
  A.catalog=copy(old);
  try {
    change(A.catalog);
    throws(()=>S.refresh());
    equal(S.items,before);
    rejected++;
  } finally { A.catalog=old; }
}
const motion=(c,key)=>c.motions.find(m=>m.role===key);
const route=(c,key)=>c.routes.find(r=>r.id===key);
invalid(c=>{ c.abilities[0].approved=true; });
invalid(c=>{ c.routes[0].status='APPROVED'; });
invalid(c=>{ c.motions[0].duration=-1; });
invalid(c=>{ c.motions[1].code=c.motions[0].code; });
invalid(c=>{ motion(c,'rush').wind=motion(c,'rush').duration; });
invalid(c=>{ motion(c,'drive').poseKeys=[[0,0],[.8,.5],[.5,.9],[1,1]]; });
invalid(c=>{ motion(c,'punch').visualId='missing'; });
invalid(c=>{ c.visuals[0].file='missing.js'; });
invalid(c=>{ c.visuals.push({...c.visuals[0],id:'unused'}); });
invalid(c=>{ c.bridges.push({...c.bridges[0],id:'unused'}); });
invalid(c=>{ c.outcomes[0].motionId='missing'; });
invalid(c=>{ c.outcomes[0].hit.reach=-1; });
const blaze=c=>c.outcomes.find(o=>o.id==='blaze').hit;
invalid(c=>{ blaze(c).cuts[1].start--; });
invalid(c=>{ blaze(c).recast.cancel=blaze(c).recast.duration; });
invalid(c=>{ blaze(c).recast.buffer=motion(c,'blaze').cancel; });
invalid(c=>{ blaze(c).swords.flight=0; });
invalid(c=>{ blaze(c).burn.limit=0; });
invalid(c=>{ blaze(c).burn.period=0; });
invalid(c=>{ blaze(c).recast.ground=1; });
invalid(c=>{ blaze(c).recast.multipliers[0]=1; });
invalid(c=>{ blaze(c).recast.multipliers[2]=NaN; });
invalid(c=>{ blaze(c).recast.multipliers.pop(); });
const wheel=c=>c.outcomes.find(o=>o.id==='wheel').hit;
invalid(c=>{ wheel(c).release=motion(c,'wheel').wind+1; });
invalid(c=>{ wheel(c).damage=0; });
invalid(c=>{ wheel(c).radius=-1; });
invalid(c=>{ wheel(c).pull.speed=0; });
invalid(c=>{ wheel(c).pull.reach=wheel(c).reach-1; });
invalid(c=>{ wheel(c).pull.rest=-1; });
invalid(c=>{ wheel(c).field.life=c.policy.Hz*3+1; });
invalid(c=>{ wheel(c).field.period=0; });
invalid(c=>{ wheel(c).field.damage=0; });
invalid(c=>{ wheel(c).range=0; });
invalid(c=>{ motion(c,'wheel').active=2; });
equal(exist('outcome','blaze').tier,2);
equal(exist('outcome','wheel').tier,3);
ok(!S.list('proposal').some(row=>row.name==='赤焰坠轮'));
invalid(c=>{ c.outcomes[1].branchId=c.outcomes[0].branchId; });
invalid(c=>{ c.abilities.find(a=>a.id==='wind').outcomes=['spray']; });
invalid(c=>{ route(c,'rising').path=['dash','jump','dash']; });
invalid(c=>{ route(c,'rising').requirements.story=true; });
invalid(c=>{ route(c,'drive').requirements.story=false; });
invalid(c=>{ route(c,'ember').requirements.fire=false; });
invalid(c=>{ route(c,'storm').path.reverse(); });
invalid(c=>{ const same=copy(route(c,'breakthrough')); same.id='clone'; same.requirements.tier=4; c.routes.push(same); });
invalid(c=>{ const same=copy(route(c,'breakthrough')); same.id='guided-clone'; same.outcome='punch';
  same.requirements.tier=3; c.routes.unshift(same); });
invalid(c=>{ const jump=copy(route(c,'rising')); jump.id='double-jump'; jump.outcome='jump';
  jump.alternative=true; c.routes.push(jump); });
invalid(c=>{ c.policy.window=0; });
invalid(c=>{ delete c.policy.weights.rush; });
const presets=A.presets;
try {
  A.presets=copy(presets);
  A.presets.kits[0].slots=['jump','jump','dash'];
  throws(()=>S.refresh());
  equal(S.items,initial);
  rejected++;
} finally { A.presets=presets; }

const example=JSON.parse(fs.readFileSync(path.join(__dirname,'samples/routes/README.md'),'utf8')
  .split('```json')[1].split('```')[0]);
const sources=['Arena/samples/routes/试验.json'];
A.loadRoutes([example],sources);
equal(exist('route',example.id).owner,sources[0]);
equal(S.items.length,initial.length+1);
const accepted=S.items, routes=C.routes;
for (const [rows,files] of [
  [[example,example],[...sources,...sources]],
  [[{...example,id:'rising'}],sources],
  [[{...example,path:['dash','jump','attack']}],sources],
  [[{...example,approved:true}],sources],
  [[{...example,sourcePath:'forged.json'}],sources],
  [[example],['Arena/content/routes/legacy.json']],
  [[example],['Arena/samples/routes/../escape.json']]
]) {
  throws(()=>A.loadRoutes(rows,files));
  equal(S.items,accepted);
  equal(C.routes,routes);
  rejected++;
}
const raw={sources:{}};
for (const dir of ['Maps','Enemies','Encounters']) {
  const folder=path.join(root,'Field',dir), key=dir.toLowerCase();
  const files=fs.readdirSync(folder).filter(file=>file.endsWith('.json'));
  raw[key]=files.map(file=>JSON.parse(fs.readFileSync(path.join(folder,file),'utf8')));
  raw.sources[key]=files.map(file=>'Field/'+dir+'/'+file);
}
const city=raw.maps.find(m=>m.id==='city-07');
city.name='Changed fixture';
A.loadField(raw);
equal(exist('field',city.id).name,city.name);
equal(exist('route',example.id).owner,sources[0]);
const live=S.items, maps=A.maps, origins=A.fieldOrigins;
const broken=copy(raw);
const encounter=broken.encounters.find(e=>e.mapId==='city-07');
ok(encounter?.entities.length,'city-07 needs a placement for the out-of-bounds test');
encounter.entities[0].x=-10;
throws(()=>A.loadField(broken),/人偶越界/);
equal(S.items,live);
equal(A.maps,maps);
equal(A.fieldOrigins,origins);
// Validation of an unrelated source can fail after a successful parse. Neither
// loader may publish just half of its update in that case.
const before=C.motions[0].duration;
try {
  C.motions[0].duration=0;
  throws(()=>A.loadField(raw));
  throws(()=>A.loadRoutes([]));
  equal(A.maps,maps);
  equal(A.fieldOrigins,origins);
  equal(C.routes,routes);
  equal(S.items,live);
} finally { C.motions[0].duration=before; }
A.loadRoutes([]);
equal(S.find('route',example.id),undefined);
equal(S.items.length,live.length-1); // Remove the single extension, retaining all loaded Field maps.

for (const mode of ['free','growth']) {
  const game=A.create({config:{mode,tier:2,story:true,awakened:true,proficiency:40}});
  if (mode==='growth') game.applyRules(A.builds.recommend(A.builds.defaults(2),game.config));
  for (const i of mode==='growth' ? [0,1] : [0,2,1]) ok(game.press(i));
  game.step(180);
  const final=game.state.events.filter(e=>e.type==='attack_start').at(-1);
  equal(final.routeId,mode==='growth' ? 'breakthrough':'rising');
  ok(game.state.hits>0);
  const replay=A.create();
  replay.replay(game.tape());
  replay.step(180);
  deepEqual(replay.state,game.state);
  ok(S.items.every(r=>r.status==='sample' && !r.approved));
}
console.log('Arena shelf passed '+S.items.length+' samples, '+S.categories.length+
  ' categories, '+rejected+' invalid definitions and records, atomic field and route reloads, both modes.');
