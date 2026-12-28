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
function panel(store,game=A.create(),arena=A) {
  const window = {Arena:arena};
  let nodes = {};
  const get = id => nodes[id] ||= {focus(){ui.focused=id;}};
  const host = {querySelector:selector => get(selector.slice(1))};
  let download;
  vm.runInNewContext(controls,{window,localStorage:store,Blob,
    document:{createElement:() => ({click(){}})},setTimeout:fn => fn(),
    URL:{createObjectURL(blob) { download = blob; return 'blob:test'; },revokeObjectURL(){}}
  });
  const ui = {
    game,escape:String,icon:() => '',onFrame(){},focusStage(){},
    refresh() { nodes={}; window.ArenaPanels.records(host); },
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
    get offer() { return get('previousReplay').innerHTML || ''; },
    get previous() { return get('watchPrevious').onclick; },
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

// Use the complete ordinary street after the engine-only storage tests.
// The same orb command now has a longer miss. A v12 recording keeps its
// old flight, including when continued and saved beside a v13 recording.
async function skillHistory(){
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
    if(src.startsWith('ui/'))break;
    require(path.join(__dirname,src));
  }
  const store=storage(),game=A.create({config:{guided:true,tier:5,slots:['orb',null,null]}});
  for(const t of game.state.targets.slice())ok(game.remove(t.id));
  ok(game.press(0));game.step(128);
  const fresh=game.tape(),prior=A.create();
  ok(fresh.rules.startsWith('[13,'));
  const rules=fresh.rules.replace(/^\[13,/, '[12,');
  throws(()=>A.validateTape({...fresh,rules}));
  const old={...fresh,rules,skills:{orb:'268-85bf60fc'}};
  prior.replay(old);prior.step(old.duration);
  for(const g of [prior,game])ok(panel(store,g).save());
  equal(JSON.parse(store.raw).catalogs.length,2);
  const shelf=panel(store);
  for(const [i,tape] of [fresh,old].entries()){
    shelf.select(i);
    const restored=shelf.watch();
    equal(restored.state.tails[0].sequence.projectile.phase,i?'spent':'flight');
    deepEqual(restored.tape(),tape);
    deepEqual((await shelf.export()).tape,tape);
  }
  game.configure({slots:['attack','cindercoat','metalform']});
  ok(game.press(1));game.step(61);ok(game.press(2));game.step(61);
  ok(game.state.saber && game.state.coat && game.press(0));game.step(7);
  equal(game.state.sequence.id,'metalstrike');
  const tape=game.tape();
  deepEqual(Object.keys(tape.skills).sort(),['cindercoat','metalform','orb','skill.cinderstrike','skill.metalstrike']);
  const oldBindings={...tape.skills,orb:old.skills.orb};
  throws(()=>A.validateTape({...tape,rules,skills:oldBindings}));
  ok(panel(store,game).save());
  const restored=panel(store).watch();
  deepEqual(restored.state,game.state);
  deepEqual(restored.tape(),tape);
}

// Earlier catalogs gained combos on existing loadouts. Generate both
// clocks with each catalog and opt in before replaying the original inputs.
async function admissionHistory(count,slots,route,hint){
  const prior=require('./fixture-catalog.cjs').loadFixture(rows=>rows.splice(count));
  const admission='linjiang-'+count+'/1';
  const file=value=>new Blob([JSON.stringify(value)]);
  for(const version of [13,14]){
    const initial=version===14?['tidecall','dash','jump']:route==='vault'?['orb',null,null]:slots;
    const game=prior.create({config:{mode:'free',guided:true,tier:5,slots:initial}});
    if(version===13 && route==='vault')game.configure({slots});
    for(const t of game.state.targets.slice())ok(game.remove(t.id));
    ok(game.press(0));
    if(version===14){
      ok(game.press(1));ok(game.press(2));game.step(99);
      game.configure({slots});
    }
    game.step(137);
    const tape=JSON.parse(JSON.stringify(game.tape()));
    ok(tape.rules.startsWith('['+version+','));
    throws(()=>A.validateTape(tape));
    const take={when:'before',label:'original',hits:game.state.hits,tape};
    const store=storage();
    if(version===13)store.raw=JSON.stringify([take]);
    else ok(panel(store,game).save()); // Compact dictionary and sparse switches.
    const bytes=store.raw, records=panel(store);
    function accept(source){
      equal(records.ui.playback,null);
      match(records.offer,source);
      match(records.offer,hint);
      match(records.offer,/按上一版回放/);
      equal(records.ui.focused,'watchPrevious');
      records.previous();
      equal(records.offer,'');
      const replay=records.ui.playback;
      equal(replay.tape().admission,admission);
      ok(!replay.library.combo(route) && records.ui.game.library.combo(route));
      deepEqual(JSON.parse(JSON.stringify(replay.state)),JSON.parse(JSON.stringify(game.state)));
      equal(store.raw,bytes);
    }
    equal(records.offer,'');
    records.watch();
    accept(/本机记录/);
    for(const value of [tape,take]){
      await records.read(file(value));
      accept(/文件/);
    }
    // A saved continuation carries its validated catalog and needs no
    // second choice. The original local take still exports unchanged.
    const continued=records.ui.playback, saved=storage();
    continued.step(10);ok(panel(saved,continued).save());
    const restored=panel(saved), tagged=(await restored.export()).tape;
    deepEqual(tagged,continued.tape());
    deepEqual(restored.watch().state,continued.state);
    deepEqual((await restored.read(file(tagged))).tape(),tagged);
    equal(restored.offer,'');
    deepEqual((await records.export()).tape,tape);
    throws(()=>A.validateTape(tape));

    // A new choice, damaged file or late read must not leave an older
    // interpretation attached to a different record.
    records.watch();
    const stale=records.previous;
    records.select(0);stale();
    equal(records.ui.playback,null);equal(records.offer,'');
    let resolve;
    const late=records.read({size:1,text:()=>new Promise(done=>{resolve=done;})});
    await records.read(file({...tape,duration:-1}));
    resolve(JSON.stringify(tape));await late;
    equal(records.ui.playback,null);equal(records.offer,'');
    match(records.ui.message,/有效的本版回放文件/);
    for(const invalid of [new Blob(['{']),file({...tape,skills:{}}),file({...tape,admission:'unknown'})]){
      records.watch();ok(records.offer);
      equal(await records.read(invalid),null);equal(records.offer,'');
    }
    for(const migratePreAdmissionTape of [undefined,raw=>raw]){
      const unsupported=panel(store,undefined,{...A,migratePreAdmissionTape});
      equal(unsupported.watch(),null);equal(unsupported.offer,'');
      match(unsupported.ui.message,/不兼容/);
    }
    equal(store.raw,bytes);
  }

  // A valid current tape can fail later during playback. That error must
  // never trigger a catalog probe or a suggestion to reinterpret the file.
  let probes=0;
  const ordinary=panel(storage(),undefined,{...A,migratePreAdmissionTape(){probes++;}});
  const current=A.create({config:{guided:true,tier:5,slots}}).tape();
  ok(await ordinary.read(file(current)));
  ordinary.ui.play=()=>{throw Error('playback failed');};
  equal(await ordinary.read(file(current)),null);
  equal(probes,0);equal(ordinary.offer,'');
}
// The old fixed-key adapter cannot bypass a failed primary projection,
// even when that move still has a valid linked single and preset layout.
function presetAdmission(){
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  const config={guided:true,tier:5,slots:['dash','briarbind','jump']};
  const valid=A.create({config});ok(valid.practice('briar'));
  for(const legacy of [false,true]){
    const ctx=vm.createContext({structuredClone});ctx.window=ctx;
    for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
      if(src.startsWith('ui/') || legacy && src==='core/trials.js')break;
      if(src==='content/skill-library.js'){
        if(legacy)continue;
        ctx.Arena.arts.briar.plan={id:'briar'};
      }
      vm.runInContext(fs.readFileSync(path.join(__dirname,src),'utf8'),ctx,{filename:src,timeout:3000});
    }
    const B=ctx.Arena,g=B.create({config});
    if(legacy){
      ok(!B.skillLibrary && g.practice('briar') && g.practice('orb'));
    }else{
      ok(B.skillLibrary.ability('briarbind') && !B.skillLibrary.combo('briar'));
      ok(!g.gate('skill.briar').ok && !B.practice.canEquip(g.config,'briar'));
      ok(!g.practice('briar') && !g.state.practiceId);
      equal(g.tape().commands.length,0);
      throws(()=>B.validateTape(valid.tape()));
      ok(g.practice('rising') && g.press(0));
    }
  }
}

// Identical commands under the installed v13 behavior used to cancel a
// pending kick on a repeated step and ground a rider on a slot edit.
// Keep those readings, including a stop/resume, beside corrected takes.
async function continuityHistory(){
  for(const edit of ['repeat','permute','remove']){
    const slots=edit==='repeat'?['jump','windstepbase','attack']:['tidecall','dash','jump'];
    const game=A.create({mapId:'open-lane',config:{guided:true,tier:5,slots}});
    for(const t of game.state.targets.slice())ok(game.remove(t.id));
    ok(game.press(0));
    if(edit==='repeat')game.step(50);
    ok(game.press(1));
    if(edit!=='repeat'){ok(game.press(2));game.step(99);}
    const before=game.tape(),z=game.state.player.z;
    ok(z>0 && before.rules.startsWith('[13,'));
    function change(g){
      if(edit==='repeat')ok(!g.press(1));
      else g.configure({slots:[edit==='remove'?null:'jump','dash','tidecall']});
    }
    change(game);
    const current=game.tape(),old={...current,rules:before.rules};
    ok(current.rules.startsWith('[14,'));
    deepEqual(current.skills,before.skills);
    equal(game.state.player.z,z);
    if(edit==='repeat')equal(game.offer().left,72);
    else equal(!!game.state.practiceCast,edit==='permute');
    const archived=A.create();
    archived.replay(old);archived.step(old.duration);
    if(edit==='repeat')equal(archived.offer(),null);
    else equal(archived.state.player.z,0);
    deepEqual(archived.tape(),old);
    const continued=A.create();
    continued.replay(before);continued.step(before.duration);change(continued);
    deepEqual(continued.state,archived.state);deepEqual(continued.tape(),old);
    const store=storage();
    for(const g of [archived,game])ok(panel(store,g).save());
    equal(JSON.parse(store.raw).catalogs.length,2);
    const library=panel(store);
    for(const [index,original] of [game,archived].entries()){
      library.select(index);
      const playback=library.watch();
      deepEqual(playback.state,original.state);
      deepEqual((await library.export()).tape,original.tape());
      playback.step(160);original.step(160);
      deepEqual(playback.state,original.state);
    }
    game.reset();ok(game.tape().rules.startsWith('[13,'));
  }
}
(async () => {
  reordered();
  await history();
  await timingHistory();
  for (const size of [1024,2048]) await capacity(size);
  await skillHistory();
  await admissionHistory(11,['attack','tidecall','jump'],'wake',/8 招入库前/);
  await admissionHistory(19,['dash','reed','jump'],'rootrun',/「掠地棘篱」入库前/);
  await admissionHistory(20,['dash','attack','jump'],'vault',/错步连环击.*5 招入库前/);
  await admissionHistory(20,['dash','reed','tidecall'],'breaker',/掠水卷潮.*5 招入库前/);
  await admissionHistory(25,['jump','kiln','dash'],'updraft',/「双焰凌空」入库前/);
  presetAdmission();
  await continuityHistory();
  console.log('Arena recordings passed local history, opt-in pre-admission playback, legacy files, round trips, limits and rejection checks.');
})().catch(error => { console.error(error); process.exitCode=1; });
