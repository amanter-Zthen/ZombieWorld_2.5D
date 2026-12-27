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

// Independent copy of the previous wire format, including the supplied order
// of extension requirements and the two fields added during route loading.
function originalRules(routes=C.routes) {
  return JSON.stringify([3,C.policy,C.abilities.map(a => [a.id,a.kind,a.outcomes]),
    routes.map(r => [r.id,r.path,r.outcome,r.trial,r.requirements,!!r.alternative]),
    C.tags.map(t => [t.id,t.default,t.player,t.target]), C.outcomes.map(o => [o.id,o.motionId,o.hit,o.elements]),
    C.motions.map(m => [m.id,m.duration,m.wind,m.active,m.cancel,m.travel,m.distance,m.height])]);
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
  tape.commands.push({type:'configure',at:0,config:A.defaults('growth')});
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
// Identical inputs have different outcomes across the timing revision.
// Catalog deduplication must keep both clocks through a save and reload.
async function timingHistory() {
  const store=storage(), live=A.create({config:{guided:true,weights:{slide:0},window:73}});
  for (const target of live.state.targets.slice()) live.remove(target.id);
  live.press(0);live.step(60);live.press(1);live.step(99);
  const fresh=live.tape(), old={...fresh,rules:fresh.rules.replace(/^\[10,/, '[4,')};
  ok(fresh.rules.startsWith('[10,'));
  const previous=A.create();
  previous.replay(old);previous.step(old.duration);
  ok(panel(store,previous).save());
  ok(panel(store,live).save());
  equal(JSON.parse(store.raw).catalogs.length,2);
  const library=panel(store,live);
  for (const [index,tape] of [fresh,old].entries()) {
    library.select(index);
    deepEqual((await library.export()).tape,tape);
    const replay=library.watch();
    equal(replay.state.tick,index===0 ? 159 : 125);
    equal(replay.state.events.some(e=>e.type==='route' && e.routeId==='drive'),index===1);
    deepEqual(replay.tape(),tape);
  }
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
  reordered();
  await history();
  await timingHistory();
  for (const size of [1024,2048]) await capacity(size);
  console.log('Arena recordings passed local history, legacy files, round trips, limits and rejection checks.');
})().catch(error => { console.error(error); process.exitCode=1; });
