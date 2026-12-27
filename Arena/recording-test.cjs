// Real recording controls, local storage and file interchange without a host.
'use strict';
const {ok,equal,deepEqual,throws,match} = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
for (const source of ['../Lab/stage','../Lab/figure','../Kinetics/poses','./content/tags',
  './samples/catalog','./samples/tiers','./samples/builds','./samples/presets','./samples/absorption',
  './content/routes','./content/field','./content/shelf','./core/logic','./core/world','./core/game'])
  require(source + '.js');
const A = globalThis.Arena, C = A.catalog;
const controls = fs.readFileSync(path.join(__dirname,'ui/records.js'),'utf8');
const key = 'zw.arena.takes.v1', maxBytes = 32 * 1024 * 1024;
function storage(raw=null) {
  return {
    raw,
    getItem(id) { equal(id,key); return this.raw; },
    setItem(id,text) { equal(id,key); if (this.full) throw Error('quota'); this.raw = text; }
  };
}
function panel(store,game=A.create()) {
  const window = {Arena:A}, nodes = {};
  const get = id => nodes[id] ||= {};
  const host = {querySelector:selector => get(selector.slice(1))};
  let download;
  vm.runInNewContext(controls,{window,localStorage:store,Blob,
    document:{createElement:() => ({click(){}})},setTimeout:fn => fn(),
    URL:{createObjectURL(blob) { download = blob; return 'blob:test'; },revokeObjectURL(){}}
  });
  const ui = {
    game,escape:String,icon:() => '',onFrame(){},focusStage(){},
    refresh() { window.ArenaPanels.records(host); },
    notify(text) { ui.message = text; },
    play(tape) {
      const other = A.create();
      other.replay(tape);
      other.step(tape.duration);
      ui.playback = other;
    }
  };
  const records = window.ArenaRecords(ui);
  ui.refresh();
  return {
    ui,save:records.finish,
    select:index => get('savedTake').onchange({target:{value:index}}),
    note(value) { get('recordNote').value = value; get('recordForm').onsubmit({preventDefault(){}}); },
    watch() { ui.playback = null; get('watchSaved').onclick(); return ui.playback; },
    async export() { get('exportTape').onclick(); return JSON.parse(await download.text()); },
    async read(file) { ui.playback = null; await get('importTape').onchange({target:{files:[file]}}); return ui.playback; }
  };
}

// Independent copy of the current wire format, including the supplied order
// of extension requirements and the two fields added during route loading.
function originalRules(routes=C.routes,custom=false) {
  const data=JSON.parse(JSON.stringify([custom?7:3,C.policy,C.abilities.map(a => [a.id,a.kind,a.outcomes]),
    routes.map(r => [r.id,r.path,r.outcome,r.trial,r.requirements,!!r.alternative]),
    C.tags.map(t => [t.id,t.default,t.player,t.target]), C.outcomes.map(o => [o.id,o.motionId,o.hit,o.elements]),
    C.motions.map(m => [m.id,m.duration,m.wind,m.active,m.cancel,m.travel,m.distance,m.height])]));
  if (!custom) {
    delete data[1].weights.blaze; delete data[1].weights.wheel;
    data[2].find(a=>a[0]==='fire')[2]=['spray'];
    data[5]=data[5].filter(o=>!['blaze','wheel'].includes(o[0]));
    data[6]=data[6].filter(m=>!['motion.blaze','motion.wheel'].includes(m[0]));
  }
  return JSON.stringify(data);
}
function priorFireRecording() {
  // Simulate the exact catalog and complete configuration of protocol 3,
  // where even a fully qualified K3 fire build could only cast spray.
  const config={mode:'growth',slots:['dash','attack','fire'],story:true,fire:true,
    tier:3,mastery:99,awakened:true};
  const game=A.create({config});
  game.press(2); game.step(10); game.press(1); game.step(70);
  equal(game.state.events.find(e=>e.type==='attack_start').outcomeId,'wheel');
  const tape=game.tape(), old=JSON.parse(originalRules(C.routes,true));
  old[0]=3;
  delete old[1].weights.blaze;
  delete old[1].weights.wheel;
  old[2].find(a=>a[0]==='fire')[2]=['spray'];
  old[5]=old[5].filter(o=>!['blaze','wheel'].includes(o[0]));
  old[6]=old[6].filter(m=>!['motion.blaze','motion.wheel'].includes(m[0]));
  tape.rules=JSON.stringify(old);
  delete tape.config.weights.blaze;
  delete tape.config.weights.wheel;
  delete tape.config.fireChoice;
  tape.config.weights.spray=100;
  tape.commands.unshift({at:0,type:'configure',config:tape.config},
    {at:0,type:'configure',patch:{proficiency:50}});
  const replay=A.create();
  replay.replay(tape); replay.step(tape.duration);
  equal(replay.state.events.find(e=>e.type==='attack_start').outcomeId,'spray');
  equal(replay.state.events.filter(e=>e.type==='attack_start').at(-1).routeId,'ember');
  equal(replay.state.swordDamage,0);
  const upgraded=A.create();
  upgraded.replay(replay.tape()); upgraded.step(tape.duration);
  deepEqual(upgraded.state,replay.state);
  throws(()=>A.validateTape({...tape,rules:tape.rules.replace('"spray"','"blaze"')}));
  throws(()=>A.validateTape({...tape,commands:[{at:0,type:'configure',patch:{weights:{blaze:1}}}]}));
  throws(()=>A.validateTape({...tape,commands:[{at:0,type:'configure',patch:{weights:{wheel:1}}}]}));
  throws(()=>A.validateTape({...tape,commands:[{at:0,type:'configure',patch:{fireChoice:'wheel'}}]}));
}
async function twoStageRecording() {
  const game=A.create({config:A.blazeTrial(true)});
  for (const t of [...game.state.targets]) game.remove(t.id);
  ok(game.place(394,232));
  game.press(2); game.step(145); game.press(1); game.step(254); game.press(2); game.step(60);
  equal(game.state.events.find(e=>e.type==='burn_detonated').damage,25);
  equal(game.state.flights.length,2);
  const saved=game.tape();
  equal(JSON.parse(saved.rules)[0],7);
  const standalone=structuredClone(saved);
  delete standalone.config.guided; delete standalone.config.focus;
  const upgraded=A.create(); upgraded.replay(standalone); upgraded.step(standalone.duration);
  deepEqual(upgraded.state,game.state);
  deepEqual(upgraded.tape(),saved);

  // Earlier private fire tapes have different contact and burn behavior.
  // Public learned-slot v6 records remain supported with their skills table.
  const prior=JSON.parse(saved.rules);
  prior[0]=6;
  delete prior[5].find(o=>o[0]==='blaze')[2].recast.multipliers;
  const wheel=prior[5].find(o=>o[0]==='wheel')[2];
  wheel.radius=24;
  delete wheel.pull;
  delete wheel.field;
  delete wheel.maxHeight;
  const v6={when:'yesterday',label:'旧版横斩与坠轮',hits:4,tape:{...standalone,rules:JSON.stringify(prior)}};
  throws(()=>game.replay(v6.tape),/横斩与坠轮/);
  prior[0]=5;
  delete prior[1].weights.wheel;
  prior[2].find(a=>a[0]==='fire')[2]=['spray','blaze'];
  prior[5]=prior[5].filter(o=>o[0]!=='wheel');
  prior[6]=prior[6].filter(m=>m[0]!=='motion.wheel');
  const config=structuredClone(standalone.config);
  delete config.weights.wheel;
  delete config.fireChoice;
  const hit=prior[5].find(o=>o[0]==='blaze')[2];
  hit.tier=3;
  hit.mastery=60;
  hit.cuts=[{start:70,end:84,damage:18},{start:52,end:68,damage:24}];
  hit.recast={duration:110,wind:51,active:17,cancel:90,buffer:12};
  prior[6].find(m=>m[0]==='motion.blaze').splice(1,4,144,69,15,134);
  const older={when:'yesterday',label:'二段连携版',hits:2,tape:{...saved,config,rules:JSON.stringify(prior)}};
  throws(()=>game.replay(older.tape),/二段连携版/);
  prior[0]=4;
  delete hit.burn;
  delete hit.recast;
  hit.cuts=[{start:14,end:27,damage:18},{start:31,end:45,damage:24}];
  hit.swords.flight=15;
  hit.swords.trainingHp=100;
  prior[6].find(m=>m[0]==='motion.blaze').splice(1,4,68,13,32,52);
  const old={when:'yesterday',label:'旧版',hits:2,tape:{...saved,config,rules:JSON.stringify(prior)}};
  throws(()=>game.replay(old.tape),/旧版/);
  deepEqual(game.tape(),saved);
  const store=storage(JSON.stringify([old,older,v6])), live=panel(store,game);
  equal(live.watch(),null);
  ok(live.save());
  const restored=panel(store);
  const replay=restored.watch();
  deepEqual(replay.state,game.state);
  deepEqual(replay.tape(),saved);
  restored.select(1);
  deepEqual(await restored.export(),old);
  equal(restored.watch(),null);
  restored.select(2);
  deepEqual(await restored.export(),older);
  equal(restored.watch(),null);
  restored.select(3);
  deepEqual(await restored.export(),v6);
  equal(restored.watch(),null);
  for (const [key,field] of [['swords','flight'],['recast','duration'],['burn','period']]) {
    const edited=JSON.parse(saved.rules);
    edited[5].find(o=>o[0]==='blaze')[2][key][field]++;
    throws(()=>A.validateTape({...saved,rules:JSON.stringify(edited)}));
  }
  const edited=JSON.parse(saved.rules);
  edited[5].find(o=>o[0]==='wheel')[2].range++;
  throws(()=>A.validateTape({...saved,rules:JSON.stringify(edited)}));
  for (const [move,group,key] of [['wheel','field','life'],['wheel','pull','reach']]) {
    const other=JSON.parse(saved.rules);
    other[5].find(o=>o[0]===move)[2][group][key]++;
    throws(()=>A.validateTape({...saved,rules:JSON.stringify(other)}));
  }
  const changed=JSON.parse(saved.rules);
  changed[5].find(o=>o[0]==='blaze')[2].recast.multipliers[2]=1.3;
  throws(()=>A.validateTape({...saved,rules:JSON.stringify(changed)}));
  throws(()=>A.validateTape({...saved,commands:[{at:0,type:'configure',patch:{fireChoice:'unknown'}}]}));
}
async function capacity(size) {
  const route = C.routes.find(r => r.id === 'rising');
  const rows = Array.from({length:size},(_,i) => ({...route,schema:'arena-route/1',
    id:'r'+String(i).padStart(47,'0'),alternative:true}));
  A.loadRoutes(rows);
  const store = storage(), game = A.create(), live = panel(store,game), full = [];
  for (let i=0; i<12; i++) {
    const mode = i%2 ? 'growth' : 'free';
    game.configure({mode,routes:{[rows[i].id]:true}});
    game.reset({seed:100+i});
    game.press(1);
    game.step(7);
    game.configure({routes:{[rows.at(-i-1).id]:true}});
    game.press(0);
    game.step(5);
    const snapshot = game.localTake();
    equal(snapshot.defaults,A.routeDefaults(mode));
    ok(Object.keys(snapshot.tape.config.routes).length <= 2);
    snapshot.tape.commands.length = 0;
    ok(live.save());
    full.unshift(game.tape());
  }
  const archive = JSON.parse(store.raw);
  equal(archive.schema,'arena-takes/2');
  equal(archive.takes.length,full.length);
  equal(archive.catalogs.length,1);
  equal(archive.catalogs[0].rules,originalRules());
  ok(archive.takes.every(row => row.tape.rules===0 && Object.keys(row.tape.config.routes).length<=2));
  const expanded = archive.takes.map((row,i) => ({...row,tape:full[i]}));
  const oldBytes = Buffer.byteLength(JSON.stringify(expanded)), bytes = Buffer.byteLength(store.raw);
  ok(bytes < oldBytes/7);
  console.log('Arena recordings · '+size+' extensions, 12 takes · '+oldBytes+' → '+bytes+' UTF-8 bytes');

  const restored = panel(store);
  for (let i=0; i<full.length; i++) {
    restored.select(i);
    deepEqual(await restored.export(),expanded[i]);
  }
  restored.select(0);
  const replay = restored.watch();
  deepEqual(replay.tape(),full[0]);
  deepEqual(replay.state,game.state);
  deepEqual(replay.config,game.config);
  for (const raw of [full[0],expanded[0]]) {
    const roundTrip = await restored.read(new Blob([JSON.stringify(raw)]));
    deepEqual(roundTrip.tape(),full[0]);
  }

  // A changed binding at the same ID and catalog size must reject the tape.
  A.loadRoutes([{...rows[0],outcome:'slam'},...rows.slice(1)]);
  throws(() => A.validateTape(full[0]));
  const changed = panel(store);
  equal(changed.watch(),null);
  match(changed.ui.message,/不兼容/);
  equal(await changed.read(new Blob([JSON.stringify(expanded[0])])),null);
  changed.ui.game.press(1);
  ok(changed.save());
  equal(JSON.parse(store.raw).catalogs.length,2);
  const mixed = panel(store);
  mixed.select(1);
  deepEqual(await mixed.export(),expanded[0]);
  A.loadRoutes(rows);
  deepEqual(mixed.watch().tape(),full[0]);
  A.loadRoutes([]);
}
async function history() {
  const game = A.create();
  game.press(0);
  const tape = game.tape();
  tape.rules = originalRules();
  const priorConfig=A.defaults('growth');
  delete priorConfig.fireChoice; delete priorConfig.weights.blaze; delete priorConfig.weights.wheel;
  tape.commands.push({type:'configure',at:0,config:priorConfig});
  const old = {label:'original',when:'yesterday',hits:0,tape};
  const other = {...old,tape:{...tape,rules:'different rules'}};
  const raw = JSON.stringify([old,other]), store = storage(raw), first = panel(store);
  equal(store.raw,raw);
  deepEqual(first.watch().tape(),tape);
  first.note('updated');
  const again = panel(store);
  deepEqual(await again.export(),{...old,label:'updated'});
  again.select(1);
  deepEqual(await again.export(),other);
  equal(again.watch(),null);
  const bad = {...tape,config:{...tape.config,routes:{}}};
  throws(() => A.validateTape(bad));
  throws(() => A.validateTape({...tape,commands:Array(200001)}));
  let read = false;
  equal(await again.read({size:maxBytes+1,text() {read=true;}}),null);
  equal(read,false);
  const limit = await again.read({size:maxBytes,text:() => JSON.stringify(old)});
  equal(limit.config.mode,'growth');
  const motion = C.motions[0];
  motion.duration++;
  try {
    throws(() => A.validateTape(tape));
    A.validateTape(A.create().tape());
  } finally { motion.duration--; }
  equal(A.create().tape().rules,tape.rules);
  A.validateTape(tape);

  // A failed read, missing or incorrect dictionary, full quota or concurrent
  // writer must leave old bytes intact. New in-memory takes remain exportable.
  const corrupt = JSON.parse(store.raw);
  corrupt.catalogs[0].free.rising = false;
  for (const initial of ['{','{"schema":"future"}',JSON.stringify([old,null]),JSON.stringify(corrupt),
    JSON.stringify({schema:'arena-takes/2',catalogs:[],takes:[{...old,tape:{...tape,rules:3}}]})]) {
    const saved = storage(initial), ui = panel(saved,game);
    ok(ui.save());
    equal(saved.raw,initial);
    deepEqual((await ui.export()).tape,game.tape());
  }
  const saved = storage(raw), current = panel(saved,game), stale = panel(saved,game);
  saved.full = true;
  ok(current.save());
  equal(saved.raw,raw);
  saved.full = false;
  current.note('recovered');
  const result = saved.raw;
  ok(result!==raw);
  ok(stale.save());
  equal(saved.raw,result);
}
function reordered() {
  const base = C.routes;
  const requirements = {tier:2,story:true,awakened:true,proficiency:0,mastery:0};
  const row = {schema:'arena-route/1',id:'gate-order',name:'Example',description:'Key order',
    path:['dash','attack'],outcome:'rush',trial:false,alternative:true,requirements};
  const prior = {...row,requirements:{...requirements,elements:[],fire:false}};
  A.loadRoutes([row]);
  const game = A.create();
  game.press(0);
  const tape = {...game.tape(),rules:originalRules([...base,prior])};
  equal(game.tape().rules,tape.rules);
  A.loadRoutes([{...row,requirements:Object.fromEntries(Object.entries(requirements).reverse())}]);
  const replay = A.create();
  replay.replay(tape);
  deepEqual(replay.tape(),tape);
  const replace = change => tape.rules.replace('"story":true,"awakened":true',change);
  for (const rules of [null,{},'invalid',tape.rules.slice(1)+'!',replace('"story":true,"story":true'),
    replace('"story":true,"awakened":true,"story":true'),replace('"story":true,"awakened":false'),
    tape.rules.replace('"rush"','"slam"')]) throws(() => A.validateTape({...tape,rules}));
  A.loadRoutes([]);
}
(async () => {
  priorFireRecording();
  await twoStageRecording();
  reordered();
  await history();
  for (const size of [1024,2048]) await capacity(size);
  console.log('Arena recordings passed local history, legacy files, round trips, limits and rejection checks.');
})().catch(error => { console.error(error); process.exitCode=1; });
