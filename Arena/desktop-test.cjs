/* No listener, browser, saved profile, publishing helper or network is used. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const {EventEmitter} = require('node:events');
const {handler, identity, checkExisting, origin, openWindow, findBrowser} = require('./desktop.cjs');
const {bundle, readRoutes, readRouteBatch, routeLimits, routeMonitor} = require('./runtime.cjs');

function call(serve, url, headers = {}, method = 'GET') {
  const result = {};
  serve({method, url, headers: {host: new URL(origin).host, ...headers}}, {
    writeHead(status, headers) { Object.assign(result, {status, headers}); },
    end(body) { result.body = body; }
  });
  return result;
}

const boot = /<script id="arena-bootstrap" type="application\/json">(.*?)<\/script>/s;
const data = response => JSON.parse(boot.exec(response.body)[1]);
const sources = html => Array.from(html.matchAll(/<script(?: nonce="([^"]+)")?>([\s\S]*?)<\/script>/g));

function manifest(root, scripts) {
  const requires=scripts.map(name=>path.posix.join('Arena',name));
  fs.writeFileSync(path.join(root,'workspaces.json'), JSON.stringify({
    schema:'zombie-workspaces/1',tasks:{engine:{requires}}
  }));
}

function client(serve, page, pathname = '/', {storage, setup} = {}) {
  let tick, hide, ready, removed = false;
  const calls = [], events = [];
  const sandbox = {
    structuredClone,
    sessionStorage: storage,
    location: {search:new URL(pathname, origin).search, replace(url) { this.next = url; }},
    history: {replaceState(a,b,url) { sandbox.location.search = new URL(url, origin).search; }},
    document: {addEventListener(type, fn, options) {
      assert.equal(type,'DOMContentLoaded');
      assert.equal(options.once,true);
      ready = fn;
    }, getElementById: () => ({
      textContent: boot.exec(page.body)[1],
      remove() { removed = true; }
    })},
    addEventListener(type, fn) { assert.equal(type, 'pagehide'); hide = fn; },
    setTimeout(fn, ms) { assert.equal(ms, 3000); tick = fn; return 1; },
    clearTimeout() { tick = undefined; },
    AbortSignal,
    async fetch(url, options) {
      const headers = Object.fromEntries(Object.entries(options.headers).map(([k, v]) => [k.toLowerCase(), v]));
      const reply = call(serve, url, headers);
      calls.push([url, reply.status]);
      const received = new Map(Object.entries(reply.headers).map(([k,v]) => [k.toLowerCase(),v]));
      return {ok: reply.status === 200, status: reply.status, json: async () => JSON.parse(reply.body),
        headers: {get: key => received.get(key)}};
    }
  };
  sandbox.window = sandbox;
  const context = vm.createContext(sandbox);
  const nonce = /script-src 'nonce-([^']+)'/.exec(page.headers['Content-Security-Policy'])[1];
  for (const [, key, js] of sources(page.body)) {
    assert.equal(key, nonce);
    vm.runInContext(js, context);
  }
  assert(removed);
  setup?.(sandbox);
  ready?.();
  sandbox.ArenaDesktop.listen(event => events.push(event));
  return {sandbox, calls, events, tick: () => tick(), hide: persisted => hide({persisted}), ended: () => !tick};
}

// Use the real engine in a disposable desktop page. Removing one decision
// here gives us a playable draft even when the shipped review list is empty.
async function checkAdmissions(root) {
  const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
  const write=(name,text)=>{
    const file=path.join(root,'Arena',name);
    assert(file.startsWith(root+path.sep),'Fixture path escaped the temporary root');
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,text);
  };
  const scripts=JSON.parse(read('../workspaces.json').replace(/^\uFEFF/,'')).tasks.engine.requires
    .filter(name=>name.endsWith('.js') && name!=='Arena/desktop-client.js')
    .map(name=>path.posix.relative('Arena',name));
  for(const name of [...scripts,'desktop-client.js'])write(name,read(name));
  scripts.push('ui/test.js');
  write('ui/test.js','');
  write('ui/test.css','body{}');
  write('index.html','<link rel="stylesheet" href="ui/test.css">'+scripts.map(src=>'<script src="'+src+'"></script>').join(''));
  for(const folder of ['Maps','Enemies','Encounters'])fs.mkdirSync(path.join(root,'Field',folder),{recursive:true});
  manifest(root,scripts);
  const location='content/library/approved.js', source=read(location);
  const rows=JSON.parse(source.slice(source.indexOf('['),source.lastIndexOf(']')+1));
  const submit=list=>write(location,'globalThis.Arena.approvedSkills = '+JSON.stringify(list)+';');
  const scan=routeMonitor(root), initial=scan(), serve=handler(null,root);
  assert(!initial.routeError,initial.routeError);
  assert.deepEqual([...initial.library.index.keys()],rows.map(row=>row.id));
  const delivery='core/trial-delivery.js', trials='core/trials.js';
  for(const [name,changes] of [[delivery,rows.filter(row=>row.delivery==='authored').map(row=>row.id)],
    ['samples/fire.js',['cinder','kiln','geyser','updraft','emberstock']],
    ['samples/emberstock.js',['emberstock']],
    ['samples/kiln.js',['kiln','updraft']],['samples/lance.js',['lance','edgecall']],['samples/metal.js',['metal']]]){
    write(name,read(name)+'\n// independent source edit');
    const edited=scan();
    assert(!edited.routeError,edited.routeError);
    assert.deepEqual([...edited.library.index].filter(([id,item])=>item.digest!==initial.library.index.get(id).digest)
      .map(([id])=>id),changes,name+' affected decisions');
    write(name,read(name));
    assert.equal(scan().routeTag,initial.routeTag);
  }
  const broken=structuredClone(rows), metal=broken.find(row=>row.id==='metal');
  const cut=metal.combos.find(recipe=>recipe.id==='metalcut');
  cut.tier=2;
  submit(broken);
  assert.match(scan().routeError,/阶位 metalform/);
  cut.tier=4;
  cut.path=metal.path;
  submit(broken);
  assert.match(scan().routeError,/顺序重复/);
  // Same tier and element alone do not make a legacy strike able to
  // consume a live equipment state. Keep the last usable set intact.
  const invalidStrike={id:'false-join',title:'试装接续',kind:'combo',element:'E-01',tier:3,
    path:['dash','metalform'],street:['start','metalform','jump'],source:'metal',extras:[]};
  submit([...rows,invalidStrike]);
  const mismatch=scan();
  assert.match(mismatch.routeError,/metalform.*false-join|false-join.*metalform/);
  assert.equal(call(serve,'/?routes='+initial.routeTag).status,204);
  assert.throws(()=>bundle(root,{verifyLibrary:true}),/metalform.*false-join|false-join.*metalform/);
  write(location,source);
  assert.equal(scan().routeTag,initial.routeTag);
  submit(rows.map(row=>row.id==='briar' ? {...row,delivery:'trial'} : row));
  assert.match(scan().routeError,/试招判定.*approved\.js/);
  write(location,source);
  const route='samples/routes/test.json';
  const example=JSON.parse(read('samples/routes/README.md').match(/\x60{3}json\s+([\s\S]*?)\x60{3}/)[1]);
  const portable=bundle(root,{verifyLibrary:true}).revision;
  for(const id of ['metal','metalform','metalcut','quake']){
    write(route,JSON.stringify({...example,id}));
    const error=scan().routeError;
    assert(error.includes(id) && error.includes(route) && error.includes(location),error);
    assert.throws(()=>readRouteBatch(root),/入库招式重复/);
  }
  assert.equal(bundle(root,{verifyLibrary:true}).revision,portable,'Desktop route leaked into the offline handout');
  write(route,'[]');
  const storage={getItem(){return this.raw;},setItem(_,value){this.raw=value;},removeItem(){delete this.raw;}};
  const open=address=>client(serve,call(serve,address),address,{storage,setup(w){
    const game=w.Arena.create({config:{mode:'free',guided:true}});
    w.ArenaUI={game,configure:game.configure,notify:assert.fail};
  }});
  const session=open('/'), A=session.sandbox.Arena;
  assert(!A.libraryError,A.libraryError);
  assert.equal(A.skillLibrary.combo('metalcut').tier,4);
  const live=session.sandbox.ArenaUI.game, slots=['attack','dash','cindercoat'];
  live.configure({tier:4,slots,learnedRoutes:{cinderdash:false}});
  assert(live.press(2));
  live.step(44);
  live.pause(true);
  const before=JSON.stringify([live.state,live.tape()]);
  for(const [name,replacement,key] of [
    [delivery,read(delivery).replace('metalcut:','removed:'),'metalcut'],
    [delivery,read(delivery).replace('step,reset,','step,'),'reset'],
    [trials,'// incomplete save',trials],
    ['samples/fire.js','','samples/fire.js'],
    [delivery,null,delivery],['samples/fire.js',null,'samples/fire.js']
  ]){
    if(replacement===null)fs.unlinkSync(path.join(root,'Arena',name));
    else write(name,replacement);
    await session.tick();
    const failure=session.events.at(-1);
    assert(!failure.changed && failure.message.includes(name) && failure.message.includes(key),failure.message);
    assert.equal(await session.sandbox.ArenaDesktop.refresh(),false);
    assert.throws(()=>bundle(root,{verifyLibrary:true}),error=>error.message.includes(name) && error.message.includes(key));
    assert.equal(call(serve,'/?routes='+initial.routeTag).status,204);
    assert.equal(JSON.stringify([live.state,live.tape()]),before);
    write(name,read(name));
    assert.equal(scan(true).routeTag,initial.routeTag);
  }
  manifest(root,scripts.filter(name=>name!==delivery));
  assert.match(scan().routeError,/workspaces.json.*trial-delivery/);
  manifest(root,scripts);
  submit(rows.filter(row=>row.id!=='metal').map(row=>row.id==='briar' ? {...row,pendingRevision:true} : row));
  await session.tick();
  const next=session.events.at(-1);
  assert(next.changed && next.summary.includes('metal') && next.summary.includes('briar'),next.message);
  assert(await session.sandbox.ArenaDesktop.refresh());
  assert(session.sandbox.ArenaDesktop.apply(next.revision));
  const address=session.sandbox.location.next;
  const draft=open(address), B=draft.sandbox.Arena;
  const restored=draft.sandbox.ArenaUI.game.config;
  assert.deepEqual(Array.from(restored.slots),slots);
  assert.equal(restored.learnedRoutes.cinderdash,false);
  assert(!B.skillLibrary.combo('metalcut') && !B.skillLibrary.ability('metalform'));
  const revision=B.trials.prepare('briar','briarbind');
  assert(revision.ok && revision.revision,revision.errors.join(' / '));
  assert(revision.library.ability('briarbind').trial && !B.skillLibrary.ability('briarbind').trial);
  const plan=B.trials.prepare('metal','metalstrike');
  assert(plan.ok,plan.errors.join(' / '));
  const street=B.create(), review=B.createTrial(street,plan), t=review.game;
  assert(t.press(0));
  for(let i=0;i<120 && !t.offer()?.keys.includes(1);i++)t.step();
  assert(t.press(1));
  assert.equal(t.state.practiceCast.routeId,'skill.metalstrike');
  assert.throws(()=>B.validateTape(t.tape()));
  review.dispose();
  assert.equal(street.library,B.skillLibrary);
  assert.equal(JSON.stringify([live.state,live.tape()]),before);
  write(route,JSON.stringify({...example,id:'metalcut'}));
  assert(!scan().routeError);
  write(location,source);
  assert.match(scan().routeError,/入库招式重复.*metalcut/);
  write(route,'[]');
  assert.equal(scan().routeTag,initial.routeTag);
  draft.hide(false);
  session.hide(false);
}

// A confirmed visual registration and its street bindings travel in the
// same revision. No authors' code runs in the poller or a live attempt.
async function checkLibrary(root) {
  const write=(name,source)=>{
    const file=path.join(root,'Arena',name);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,source);
  };
  const location='content/library/approved.js';
  const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
  const scripts=['content/tags.js','samples/catalog.js','content/routes.js',location,
    'content/art-library.js','samples/wind.js','samples/lift.js','samples/joins.js','samples/accents.js',
    'samples/performance.js','core/logic.js','core/game.js','core/view.js','core/direction.js','core/sequence.js',
    'content/skill-library.js','core/practice.js','ui/test.js'];
  for(const name of ['desktop-client.js',...scripts.slice(0,5)])write(name,read(name));
  for(const name of scripts.slice(5))write(name,'');
  write('core/logic.js',read('core/logic.js'));
  write('ui/test.css','body{}');
  manifest(root,scripts);
  const render=list=>'<link rel="stylesheet" href="ui/test.css">'+list.map(src=>'<script src="'+src+'"></script>').join('');
  write('index.html',render(scripts));
  for(const folder of ['Maps','Enemies','Encounters'])fs.mkdirSync(path.join(root,'Field',folder),{recursive:true});
  const source=read(location),rows=JSON.parse(source.slice(source.indexOf('['),source.lastIndexOf(']')+1));
  const byId=id=>rows.find(r=>r.id===id);
  const submit=(...items)=>write(location,'globalThis.Arena.approvedSkills = '+JSON.stringify(items)+';');
  submit(byId('orb'));
  const serve=handler(null,root),page=call(serve,'/'),session=client(serve,page);
  const {sandbox,events}=session;
  assert.deepEqual(Array.from(sandbox.Arena.artLibrary,r=>r.id),['orb']);
  submit(byId('orb'),byId('rising'));
  await session.tick();
  const next=events.at(-1);
  assert(next.changed);
  assert.match(next.summary,/入库招式 1 → 2[\s\S]*上勾气冲/);
  assert.equal(sandbox.Arena.artLibrary.length,1,'poll changed the current attempt');
  assert.equal(await sandbox.ArenaDesktop.refresh(),true);
  assert(sandbox.ArenaDesktop.apply(next.revision));
  const replacement=call(serve,sandbox.location.next);
  assert.equal(replacement.status,200);
  const updated=client(serve,replacement);
  assert.deepEqual(Array.from(updated.sandbox.Arena.artLibrary,r=>r.id),['orb','rising']);
  updated.hide(false);
  write('samples/lift.js','// revised effect');
  assert.equal(call(serve,sandbox.location.next).status,204,'stale library revision');
  submit(byId('orb'),{...byId('rising'),source:'missing'});
  await session.tick();
  assert.match(events.at(-1).message,/missing\.js/);
  submit(byId('orb'),{...byId('rising'),street:[]});
  await session.tick();
  assert.match(events.at(-1).message,/上勾气冲.*三个动作槽/);
  write(location,'globalThis.Arena.approvedSkills = []; throw Error("draft");');
  await session.tick();
  assert.match(events.at(-1).message,/清单格式/);
  submit(byId('orb'));
  write('samples/lift.js','');
  await session.tick();
  assert(!events.at(-1).changed && !events.at(-1).message);
  session.hide(false);

  submit(byId('orb'),byId('rising'));
  const scan=routeMonitor(root), valid=scan();
  assert(!valid.routeError,valid.routeError);
  for(const file of ['content/skill-library.js','content/art-library.js','core/logic.js','ui/test.js','samples/wind.js']){
    const original=fs.readFileSync(path.join(root,'Arena',file),'utf8');
    write(file,original+'\nthrow Error("the host must not run this");');
    const update=scan();
    assert(!update.routeError,update.routeError);
    assert.notEqual(update.routeTag,valid.routeTag,file+' must invalidate the revision');
    assert.equal(call(serve,'/?routes='+valid.routeTag).status,204);
    write(file,original);
    assert.equal(scan().routeTag,valid.routeTag);
  }
  submit(byId('orb'),{...byId('rising'),path:['dash','unknown','jump']});
  assert.match(scan().routeError,/unknown/);
  submit(byId('orb'),{...byId('rising'),path:['jump','orb','dash']});
  assert.notEqual(scan().routeTag,valid.routeTag);
  submit(byId('orb'),byId('rising'));
  const swapped=scripts.slice(), at=swapped.indexOf('content/skill-library.js');
  [swapped[at],swapped[at+1]]=[swapped[at+1],swapped[at]];
  write('index.html',render(swapped));
  assert.throws(()=>bundle(root),/skill library order/);
  const guest='samples/guest-arc.js';
  write(guest,'// independently registered study');
  write('index.html',render(scripts.toSpliced(scripts.indexOf('samples/performance.js'),0,guest)));
  assert.throws(()=>bundle(root),/Unexpected Arena script/);
  manifest(root,[...scripts,guest]);
  submit(byId('orb'),{...byId('rising'),source:'guest-arc'});
  assert(scan().library.hashes.has(guest));
  assert.equal(call(serve,'/').status,200);
  submit(byId('orb'));
  await checkTrialFiles(root,write,render,scripts,guest);
  write('index.html',render(scripts));
  manifest(root,scripts);
  submit(byId('orb'),byId('rising'));
  await checkLoadout(serve,write,submit);
}

async function checkTrialFiles(root,write,render,scripts,guest) {
  const delivery='core/trial-delivery.js', trials='core/trials.js';
  const registered=scripts.toSpliced(scripts.indexOf('samples/performance.js'),0,guest);
  registered.splice(registered.indexOf('core/practice.js')+1,0,delivery,trials);
  write(delivery,'');
  write(trials,'');
  manifest(root,registered);
  write('index.html',render(registered));
  const serve=handler(null,root), page=call(serve,'/'), session=client(serve,page);
  const {sandbox,events}=session, library=sandbox.Arena.artLibrary;
  assert.deepEqual(Array.from(library,row=>row.id),['orb']);
  const inspect=routeMonitor(root), baseline=inspect();
  assert(!baseline.routeError,baseline.routeError);
  const original=fs.readFileSync(path.join(root,'Arena',guest),'utf8');
  write(guest,'throw Error("the poller must never run pending art");');
  assert.throws(()=>bundle(root,{desktop:true,token:'fixture',nonce:'a'.repeat(24),
    routeSnapshot:baseline,confirmed:true}),/Library changed during assembly/);
  await session.tick();
  const edit=events.at(-1);
  assert(edit?.changed,'Changing a registered pending sample must produce a notice');
  assert.match(edit.summary,/样板.*samples\/guest-arc\.js/);
  assert.doesNotMatch(edit.summary,/入库招式/);
  assert.equal(sandbox.Arena.artLibrary,library);
  assert.equal(sandbox.location.next,undefined);
  assert.equal(inspect(),inspect(),'Unchanged samples reuse the validated revision');
  assert(await sandbox.ArenaDesktop.refresh());
  assert(sandbox.ArenaDesktop.apply(edit.revision));
  write(guest,'const broken = ;');
  assert.equal(call(serve,sandbox.location.next).status,204);
  await session.tick();
  assert.match(events.at(-1).message,/samples\/guest-arc\.js/);
  assert(!events.at(-1).message.includes(root));
  write(guest,original);
  await session.tick();
  assert.equal(events.at(-1).revision,baseline.routeTag);
  assert(!events.at(-1).changed && !events.at(-1).message);
  for (const file of [delivery,trials]) {
    write(file,'// changed '+file);
    await session.tick();
    assert(events.at(-1).changed);
    assert(events.at(-1).summary.includes(file));
    assert.match(events.at(-1).summary,/试招/);
    assert.doesNotMatch(events.at(-1).summary,/入库招式/);
  }
  const stale=events.at(-1).revision;
  write(guest,'// reviewed revision');
  assert.equal(call(serve,'/?routes='+stale).status,204);
  await session.tick();
  assert(events.at(-1).summary.includes(guest));
  assert(await sandbox.ArenaDesktop.refresh());
  assert(sandbox.ArenaDesktop.apply(events.at(-1).revision));
  const next=call(serve,sandbox.location.next);
  assert.equal(next.status,200);
  assert(next.body.includes('// reviewed revision'));
  const loaded=client(serve,next,sandbox.location.next);
  assert.deepEqual(Array.from(loaded.sandbox.Arena.artLibrary,row=>row.id),['orb']);
  loaded.hide(false);
  session.hide(false);
  const swapped=registered.slice(), i=registered.indexOf(delivery);
  [swapped[i],swapped[i+1]]=[swapped[i+1],swapped[i]];
  write('index.html',render(swapped));
  assert.throws(()=>bundle(root),/trial script order/);
  const deliveryOnly=registered.filter(name=>name!==trials);
  write('index.html',render(deliveryOnly));
  assert.throws(()=>bundle(root),/trial script order/);
  manifest(root,deliveryOnly);
  assert.doesNotThrow(()=>bundle(root),'An earlier delivery-only distribution is still valid');
}

// Exercise the real configuration merger with a small registry and a
// DOMContentLoaded shell. Each storage object represents a separate tab.
async function checkLoadout(serve,write,submit) {
  const storage = (raw=null) => ({
    raw, getItem(){return this.raw;}, setItem(_,value){this.raw=value;}, removeItem(){this.raw=null;}
  });
  const tab=storage();
  function open(url='/',store=tab){
    return client(serve,call(serve,url),url,{storage:store,setup(w){
      const A=w.Arena, abilities=A.artLibrary.flatMap(row=>row.abilities);
      const combos=A.artLibrary.filter(row=>row.kind==='combo');
      A.skillLibrary={combos, ability:id=>abilities.find(a=>a.id===id), combo:id=>combos.find(c=>c.id===id),
        matches:(slots,tier)=>combos.filter(c=>c.tier<=tier && c.path.every(id=>slots.includes(id)))};
      const game={state:{},config:A.settings(null,{guided:true})};
      w.ArenaUI={game,watching:false,notes:[],notify(text){this.notes.push(text);},
        configure(patch){game.config=A.settings(game.config,patch);},
        switchMode(mode){game.config=A.settings(null,{mode,guided:true});}};
    }});
  }
  async function apply(session){
    await session.tick();
    const {sandbox:w,events}=session, next=events.at(-1);
    assert(next.changed,next.message);
    assert.equal(tab.raw,null,'Polling never transfers a loadout');
    assert(await w.ArenaDesktop.refresh());
    assert(w.ArenaDesktop.apply(next.revision));
    assert(tab.raw);
    return w.location.next;
  }
  const session=open(), ui=session.sandbox.ArenaUI;
  const blocked=open('/',{...storage(),setItem(){throw Error('storage disabled');}});
  const watching=open('/',storage());
  watching.sandbox.ArenaUI.watching=true;
  const noOriginal=open('/',storage());
  noOriginal.sandbox.ArenaUI.game.config={guided:true,mode:'free',trialId:'guest'};
  ui.configure({tier:4,slots:['jump','orb','dash'],learnedRoutes:{rising:false},story:true});
  ui.reloadConfig=ui.game.config;
  ui.game.config={...ui.reloadConfig,trialId:'guest',tier:5,slots:['guest','attack','dash'],
    learnedRoutes:{guest:true,rising:true}};
  write('samples/wind.js','// change a linked effect');
  for(const other of [blocked,watching,noOriginal]){
    await other.tick();
    const revision=other.events.at(-1).revision;
    assert(await other.sandbox.ArenaDesktop.refresh());
    assert.equal(other.sandbox.ArenaDesktop.apply(revision),false);
    assert.equal(other.sandbox.location.next,undefined);
    other.hide(false);
  }
  assert.match(blocked.events.at(-1).message,/会话存储/);
  assert.match(noOriginal.events.at(-1).message,/退出试招/);
  const url=await apply(session), transfer=JSON.parse(tab.raw);
  assert(!Object.hasOwn(transfer,'story'));
  assert(!tab.raw.includes('guest') && !Object.hasOwn(transfer,'trialId'));
  assert.equal(ui.game.config.trialId,'guest','Confirmation must not mutate the running trial');
  for(const [address,raw] of [['/',tab.raw],[url,null],[url,'{'],[url,JSON.stringify({...transfer,time:0})],
    [url,JSON.stringify({...transfer,hostSession:'other'})],[url,JSON.stringify({...transfer,revision:'other'})]]){
    const unrelated=storage(raw), other=open(address,unrelated);
    assert.equal(other.sandbox.ArenaUI.game.config.tier,1);
    assert.equal(unrelated.raw,null);
    other.hide(false);
  }
  session.hide(false);
  const restored=open(url), live=restored.sandbox.ArenaUI;
  assert.equal(tab.raw,null);
  assert.equal(live.game.config.tier,4);
  assert.deepEqual([...live.game.config.slots],['jump','orb','dash']);
  assert.equal(live.game.config.learnedRoutes.rising,false);
  assert.equal(live.game.config.story,false);
  assert.equal(live.notes.length,0);
  const lower=open(url,storage(JSON.stringify({...transfer,tier:2})));
  assert.deepEqual([...lower.sandbox.ArenaUI.game.config.slots],['jump',null,'dash']);
  assert.match(lower.sandbox.ArenaUI.notes.at(-1),/第 2 键/);
  lower.hide(false);
  const repeated=open(url);
  assert.equal(repeated.sandbox.ArenaUI.game.config.tier,1);
  repeated.hide(false);
  live.configure({learnedRoutes:{rising:true}});
  write('samples/wind.js','// earlier change');
  const obsolete=await apply(restored);
  write('samples/wind.js','// later change');
  assert.equal(call(serve,obsolete).status,204);
  await restored.tick();
  assert.equal(tab.raw,null);
  assert.equal(live.game.config.slots[1],'orb');
  submit();
  const removed=open(await apply(restored));
  restored.hide(false);
  assert.deepEqual([...removed.sandbox.ArenaUI.game.config.slots],['jump',null,'dash']);
  assert.match(removed.sandbox.ArenaUI.notes.at(-1),/第 2 键.*rising/);
  removed.sandbox.ArenaUI.switchMode('growth');
  const trial=removed.sandbox.ArenaUI;
  trial.reloadConfig=trial.game.config;
  trial.game.config={guided:true,mode:'free',trialId:'guest'};
  write('content/skill-library.js','// edit the binding reader');
  const next=await apply(removed);
  assert(!Object.hasOwn(JSON.parse(tab.raw),'slots'));
  const rules=open(next);
  assert.equal(rules.sandbox.ArenaUI.game.config.mode,'growth');
  removed.hide(false);
  rules.hide(false);
}

async function checkFixtures(root) {
  const write = (name, text) => fs.writeFileSync(path.join(root, name), text);
  const html = '<link rel="stylesheet" href="ui/test.css">' +
    ['content/tags', 'samples/catalog', 'content/routes', 'core/game', 'ui/test']
      .map(name => '<script src="' + name + '.js"></script>').join('');
  for (const dir of ['Arena/ui', 'Arena/content', 'Arena/samples/routes', 'Arena/core', 'Field/Maps', 'Field/Enemies', 'Field/Encounters'])
    fs.mkdirSync(path.join(root, dir), {recursive: true});
  manifest(root,['samples/catalog.js']);
  write('Arena/index.html', html);
  write('Arena/ui/test.css', 'body { margin: 0 }');
  write('Arena/ui/test.js', 'window.paused = true;');
  write('Arena/core/game.js', '');
  for (const name of ['desktop-client.js', 'content/tags.js', 'samples/catalog.js', 'content/routes.js'])
    fs.copyFileSync(path.join(__dirname, name), path.join(root, 'Arena', name));
  const example = fs.readFileSync(path.join(__dirname, 'samples/routes/README.md'), 'utf8')
    .match(/\x60{3}json\s+([\s\S]*?)\x60{3}/)[1];
  const routeFile = 'Arena/samples/routes/counter.json';
  write(routeFile, example);
  const mapFile = 'Field/Maps/custom.json';
  const literal = '</script><script>window.injected=true</script>';
  write(mapFile, JSON.stringify({name: literal}));
  const times = [], serve = handler(ms => times.push(ms), root);
  const get = (url, headers, method) => call(serve, url, headers, method);
  assert.equal(get('/', {host: 'example.invalid'}).status, 403);
  assert.equal(get('/', {origin: 'https://example.invalid'}).status, 403);
  assert.equal(get('/', {'sec-fetch-site': 'cross-site'}).status, 403);
  assert.equal(get('/', {}, 'POST').status, 405);
  assert.equal(get('/api/field-files').status, 403);
  assert.equal(get('/favicon.ico').status, 204);
  assert.equal(times.length, 0);
  const before = identity(root);
  assert.deepEqual(JSON.parse(get('/identity').body), before);
  const page = get('/');
  assert.equal(page.status, 200);
  assert(!page.body.includes(literal));
  assert(!page.headers['Content-Security-Policy'].includes("script-src 'unsafe-inline'"));
  assert(times.at(-1) > 170000);
  const session = client(serve, page);
  const {sandbox, events, calls} = session;
  assert.equal(sandbox.injected, undefined);
  assert.equal(sandbox.ARENA_FIELD.maps[0].name, literal);
  assert.equal(sandbox.ARENA_FIELD.sources.maps[0], mapFile);
  assert(sandbox.Arena.catalog.routes.some(route => route.id === 'trial-counter' && route.extension));
  assert.deepEqual(Array.from(sandbox.ARENA_ROUTE_SOURCES), [routeFile]);
  assert.equal(sandbox.Arena.catalog.routes.find(route => route.extension).sourcePath, routeFile);
  assert(Object.isFrozen(sandbox.Arena.routeLimits) && Object.isFrozen(routeLimits));
  assert.deepEqual({...sandbox.Arena.routeLimits}, {...routeLimits});
  assert.deepEqual({...routeLimits}, {maxRoutes:2048, maxFiles:2048, maxBytes:4 * 1024 * 1024});
  assert.equal(events.length, 0);
  const key = {'x-city': data(page).token};
  assert.equal(get('/api/field-files', {'x-city': 'missing'}).status, 403);
  assert.equal(get('/../WorkspaceData/session.json', key).status, 404);
  assert.equal(get('/api/skill-files', key).status, 404);
  const field = get('/api/field-files', key);
  assert.equal(field.headers.ETag, data(page).tag);
  assert.equal(field.headers['X-Arena-Routes'], data(page).routeTag);
  assert.deepEqual(JSON.parse(field.body), data(page).field);
  await session.tick();
  assert.deepEqual(calls.at(-1), ['/api/field-files', 304]);
  assert.equal(sandbox.paused, true);
  const original = JSON.parse(example);
  const extra = 'Arena/samples/routes/extra.json';
  const routes = sandbox.Arena.catalog.routes;
  const inspect = routeMonitor(root), unchanged = inspect();
  assert.equal(inspect(), unchanged);
  assert.equal(inspect(true), unchanged, 'A matching byte check must reuse the validated batch');
  const normalOpen = fs.openSync;
  try {
    fs.openSync = (file, ...args) => {
      if (file === path.join(root, routeFile)) throw Object.assign(Error(file), {code:'EBUSY'});
      return normalOpen(file, ...args);
    };
    const fault = inspect(true);
    assert(fault.routeError.includes(routeFile) && !fault.routeError.includes(root));
  } finally { fs.openSync = normalOpen; }
  assert.equal(inspect().routeTag, unchanged.routeTag, 'A read failure must retry even without a saved edit');
  const reverse = obj => Object.fromEntries(Object.entries(obj).reverse());
  write(routeFile, JSON.stringify(reverse({...original, requirements:reverse(original.requirements)})));
  assert.equal(inspect().routeTag, unchanged.routeTag);
  await session.tick();
  assert.equal(events.length, 0, 'Formatting alone must not prompt for a restart');
  write(extra, JSON.stringify({...original, id: 'extra', alternative: true}));
  assert.equal(await session.tick(), false);
  assert.deepEqual(calls.at(-1), ['/api/field-files', 304]);
  assert.equal(events.at(-1).type, 'routes');
  assert.equal(events.at(-1).changed, true);
  assert.match(events.at(-1).summary, /新增 1 条 · extra · Arena\/samples\/routes\/extra\.json/);
  const pending = events.at(-1).revision;
  assert.notEqual(pending, data(page).routeTag);
  assert.equal(sandbox.ArenaDesktop.apply(pending), false, 'A poll cannot authorize a reload');
  assert.equal(await sandbox.ArenaDesktop.refresh(), true);
  assert.equal(events.length, 1, 'An unchanged batch prompts only once');
  assert.equal(sandbox.ArenaDesktop.apply(pending), true);
  assert.equal(sandbox.location.next, '/?routes=' + pending);
  assert.equal(sandbox.ArenaDesktop.apply(pending), false);
  write(extra, JSON.stringify({...original, id: 'extra', alternative: true, name: '备选动作'}));
  assert.equal(get(sandbox.location.next).status, 204, 'A later edit must leave the current document alive');
  assert.equal(await sandbox.ArenaDesktop.refresh(), false, 'An old confirmation cannot authorize a newer edit');
  assert.notEqual(events.at(-1).revision, pending);
  write(extra, '{"schema":"wrong"}');
  assert.equal(await session.tick(), false);
  assert.equal(events.at(-1).changed, false);
  assert.equal(events.at(-1).summary, '');
  assert.match(events.at(-1).message, /字段/);
  write(extra, '{');
  await session.tick();
  assert.match(events.at(-1).message, /extra\.json/);
  assert(!events.at(-1).message.includes(root));
  fs.unlinkSync(path.join(root, extra));
  assert.equal(await session.tick(), false);
  assert.equal(events.at(-1).revision, data(page).routeTag);
  assert.equal(events.at(-1).message, '');
  for (const duplicate of [example.replace('{', '{"id":"drive",'),
    example.replace('{', '{"\\u0069d":"drive",'), example.replace('"tier":', '"tier":3,"tier":')]) {
    write(extra, duplicate);
    assert.throws(() => readRouteBatch(root), /extra\.json · 重复字段/);
  }
  fs.unlinkSync(path.join(root, extra));
  assert.equal(events.at(-1).changed, false);
  assert.equal(sandbox.Arena.catalog.routes, routes);
  assert.equal(sandbox.paused, true);
  assert(calls.every(([url, status]) => url === '/api/field-files' && status === 304));
  const forged = {...original, alternative: true, id: 'alternate-check'};
  for (const invalid of [
    {...forged, sourcePath: 'trusted.json'}, {...forged, approved: true},
    {...forged, id: 'drive'}, {...forged, id: 'attack'}, {...forged, id: 'trial-counter'},
    {...forged, outcome: 'unknown-action'}, {...forged, path: ['jump','bad','dash']},
    {...forged, alternative: false, path: ['dash', 'jump', 'attack']}
  ]) {
    write(extra, JSON.stringify([invalid]));
    assert.equal(await session.tick(), false);
    const error = events.at(-1);
    assert.equal(error.changed, false);
    assert(error.message.includes(extra) && error.message.includes(invalid.id), error.message);
    if (invalid.id === 'trial-counter') assert(error.message.includes(routeFile), error.message);
    if (!invalid.alternative) {
      assert(error.message.includes('rising'), error.message);
      assert(error.message.includes('Arena/samples/catalog.js'), error.message);
    }
    assert.equal(sandbox.Arena.catalog.routes, routes);
    assert.equal(sandbox.ARENA_ROUTE_SOURCES[0], routeFile);
  }
  fs.unlinkSync(path.join(root, extra));
  await session.tick();
  assert.equal(events.at(-1).message, '');
  const renamed = 'Arena/samples/routes/移动招式.json';
  fs.renameSync(path.join(root, routeFile), path.join(root, renamed));
  await session.tick();
  assert.equal(events.at(-1).changed, true, 'Renamed files carry new source paths');
  assert(events.at(-1).summary.includes(routeFile + ' → ' + renamed));
  assert.deepEqual(readRouteBatch(root).sources, [renamed]);
  assert.equal(sandbox.ARENA_ROUTE_SOURCES[0], routeFile);
  assert.equal(await sandbox.ArenaDesktop.refresh(), true);
  assert.equal(sandbox.ArenaDesktop.apply(events.at(-1).revision), true);
  const newSession = client(serve, get(sandbox.location.next), sandbox.location.next);
  assert.equal(newSession.sandbox.location.search, '');
  assert.equal(newSession.sandbox.Arena.catalog.routes.find(route => route.extension).sourcePath, renamed);
  fs.renameSync(path.join(root, renamed), path.join(root, routeFile));
  await session.tick();
  assert.equal(events.at(-1).changed, false);
  assert.equal(events.at(-1).summary, '');
  await newSession.tick();
  assert(newSession.events.at(-1).summary.includes(renamed + ' → ' + routeFile));
  newSession.hide(false);
  write(routeFile, '[]');
  await session.tick();
  assert(events.at(-1).summary.includes('移除 1 条 · trial-counter · ' + routeFile));
  assert.equal(sandbox.Arena.catalog.routes, routes);
  write(routeFile, JSON.stringify([original, forged]));
  const ordered = client(serve, get('/'));
  write(routeFile, JSON.stringify([forged, original]));
  await ordered.tick();
  assert(ordered.events.at(-1).summary.includes('调整顺序 2 条 · alternate-check · ' + routeFile));
  ordered.hide(false);
  write(routeFile, example);
  await sandbox.ArenaDesktop.refresh();
  assert.equal(events.at(-1).changed, false, 'Manual checks bypass another window’s polling round');
  const prior = 'Arena/content/routes/old.json';
  fs.mkdirSync(path.dirname(path.join(root, prior)));
  write(prior, '{');
  assert.throws(() => readRouteBatch(root), /Arena\/content\/routes\/old\.json/);
  await session.tick();
  assert.equal(events.at(-1).changed, false);
  assert(events.at(-1).message.includes(prior));
  assert.equal(fs.readFileSync(path.join(root, prior), 'utf8'), '{');
  fs.unlinkSync(path.join(root, prior));
  await session.tick();
  assert.equal(events.at(-1).message, '');
  write(mapFile, '{bad');
  await session.tick();
  assert.equal(events.at(-1).type, 'error');
  assert(!events.at(-1).message.includes(root));
  write(mapFile, JSON.stringify({name: literal}));
  await session.tick();
  assert.equal(events.at(-1).type, 'ready');
  write(mapFile, JSON.stringify({name: '已编辑'}));
  await session.tick();
  assert.equal(events.at(-1).type, 'field');
  assert.equal(events.at(-1).field.maps[0].name, '已编辑');
  assert.equal(sandbox.ARENA_FIELD.maps[0].name, literal);
  assert.equal(sandbox.paused, true);
  write(routeFile, '{"schema":"wrong"}');
  const other = get('/');
  assert.notEqual(data(other).token, key['x-city']);
  const second = client(serve, other);
  assert(second.sandbox.ArenaDesktop.routeError);
  assert(!second.sandbox.Arena.catalog.routes.some(route => route.extension));
  assert(sandbox.Arena.catalog.routes.some(route => route.extension));
  assert.deepEqual(identity(root), before);
  session.hide(true);
  assert(!session.ended());
  session.hide(false);
  assert(session.ended());
  assert.equal(get('/api/field-files', key).status, 403);
  assert(times.at(-1) > 170000);
  second.hide(false);
  assert.equal(times.at(-1), 2500);
  const {maxRoutes, maxBytes} = routeLimits;
  const alternatives = Array.from({length:maxRoutes - 1}, (_, i) => ({
    ...original, id:'test-' + i, alternative:true
  }));
  write(routeFile, example);
  await checkReplacement(root, routeFile, example);
  const batch = 'Arena/samples/routes/variants.json';
  const text = '\ufeff' + JSON.stringify(alternatives);
  write(batch, text + ' '.repeat(maxBytes - Buffer.byteLength(text) - Buffer.byteLength(example)));
  const batchPath = path.join(root, batch);
  assert.equal(fs.statSync(batchPath).size + fs.statSync(path.join(root, routeFile)).size, maxBytes);
  const loaded = readRoutes(root);
  assert.equal(loaded.length, maxRoutes);
  assert.equal(loaded[0].id, 'trial-counter');
  assert.equal(loaded.at(-1).id, alternatives.at(-1).id);
  const expanded = client(serve, get('/'));
  assert.equal(expanded.sandbox.Arena.catalog.routes.length, maxRoutes + 9);
  assert.equal(expanded.sandbox.Arena.catalog.routes.filter(r => r.extension && r.alternative).length, maxRoutes - 1);
  assert(expanded.sandbox.ARENA_ROUTE_SOURCES.slice(1).every(file => file === batch));
  assert(expanded.sandbox.Arena.catalog.routes.filter(r => r.extension && r.alternative).every(r => r.sourcePath === batch));
  // A concurrent append after the size check must also be caught.
  const open = fs.openSync;
  try {
    fs.openSync = (file, ...args) => {
      if (file === batchPath) {
        fs.openSync = open;
        fs.appendFileSync(batchPath, ' ');
      }
      return open(file, ...args);
    };
    assert.throws(() => readRoutes(root), /读取时文件已变化 · .*variants\.json/);
  } finally { fs.openSync = open; }
  assert.throws(() => readRoutes(root), /4 MiB · .*variants\.json/);
  await expanded.tick();
  assert.match(expanded.events.at(-1).message, /4 MiB/);
  write(batch, JSON.stringify([...alternatives, {...forged, id:'one-too-many'}]));
  assert.throws(() => readRoutes(root), /2048 条 · .*variants\.json/);
  await expanded.tick();
  assert.match(expanded.events.at(-1).message, /2048 条/);
  assert.equal(expanded.sandbox.Arena.catalog.routes.length, maxRoutes + 9);
  expanded.hide(false);
  fs.unlinkSync(batchPath);
  checkCapacityFolder(root, alternatives);
  write(routeFile, Buffer.from([0xff]));
  write(mapFile, '{');
  const broken = get('/');
  const fallback = client(serve, broken);
  assert.equal(fallback.sandbox.ARENA_FIELD, undefined);
  assert.equal(fallback.sandbox.ARENA_ROUTES, undefined);
  assert.match(fallback.sandbox.ArenaDesktop.routeError, /UTF-8/);
  assert.equal(fallback.events.at(-1).type, 'error');
  assert(!fallback.events.at(-1).message.includes(root));
  const realNow = Date.now;
  try {
    Date.now = () => realNow() + 181000;
    assert.equal(get('/api/field-files', {'x-city': data(broken).token}).status, 403);
  } finally { Date.now = realNow; }
  write('Arena/ui/test.js', 'window.paused = false;');
  assert.notEqual(identity(root).release, before.release);
  write('Arena/index.html', html.replace('ui/test.js', '../WorkspaceData/session.js'));
  assert.throws(() => bundle(root), /Unexpected Arena script/);
  write('Arena/index.html', html.replace('ui/test.js', 'samples/injected.js'));
  assert.throws(() => bundle(root), /Unexpected Arena script/);
  write('Arena/index.html', html + '<script>1</script>');
  assert.throws(() => bundle(root), /Unexpected Arena script/);
}

// Exercise the gap between the last confirmation and the browser navigation.
// A failed navigation leaves the old client alive and polling, even on a 304.
async function checkReplacement(root, routeFile, example) {
  const serve = handler(null, root);
  const page = call(serve, '/'), session = client(serve, page);
  const peer = client(serve, call(serve, '/'));
  const {sandbox, events} = session, desktop = sandbox.ArenaDesktop;
  const live = sandbox.Arena.catalog.routes;
  const write = (name, value) => fs.writeFileSync(path.join(root, name), value);
  const read = name => fs.readFileSync(path.join(root, name), 'utf8');
  const catalog = 'Arena/samples/catalog.js', original = read(catalog);
  const conflict = original.replace("route('flying',", "route('trial-counter',");
  assert.notEqual(conflict, original);
  write(routeFile, JSON.stringify({...JSON.parse(example), name:'更新测试'}));
  await session.tick();
  await peer.tick();
  const revision = events.at(-1).revision;
  async function confirm() {
    assert.equal(events.at(-1).changed, true);
    assert.equal(events.at(-1).revision, revision);
    assert.equal(await desktop.refresh(), true);
    assert.equal(desktop.apply(revision), true);
  }
  async function preserved(reason) {
    await session.tick();
    assert.deepEqual(session.calls.at(-1), ['/api/field-files', 304]);
    assert.equal(events.at(-1).changed, false);
    assert.match(events.at(-1).message, reason);
    assert(!events.at(-1).message.includes(root));
    assert.equal(desktop.apply(revision), false);
    assert.equal(sandbox.Arena.catalog.routes, live);
    assert.equal(sandbox.paused, true);
  }
  for (const [file, broken] of [
    ['Arena/ui/test.css', '</style>'],
    ['Arena/ui/test.js', 'const broken = ;'],
    ['Arena/index.html', read('Arena/index.html').replace('<script src="content/routes.js"></script>', '')]
  ]) {
    const saved = read(file);
    await confirm();
    write(file, broken);
    assert.equal(call(serve, sandbox.location.next).status, 204, file);
    await preserved(/已保留本轮/);
    await peer.tick();
    assert.equal(peer.events.at(-1).changed, true, 'Only the navigating window saw a failure');
    write(file, saved);
    await session.tick();
  }

  await confirm();
  write(routeFile, example);
  assert.equal(call(serve, sandbox.location.next).status, 204);
  await preserved(/已还原/);
  write(routeFile, JSON.stringify({...JSON.parse(example), name:'更新测试'}));
  await session.tick();

  const mapFile = 'Field/Maps/custom.json', map = read(mapFile);
  await confirm();
  write(mapFile, '{');
  assert.equal(call(serve, sandbox.location.next).status, 204, 'A failed Field read must not reset a live attempt');
  await session.tick();
  assert.equal(events.at(-1).type, 'error');
  assert.match(events.at(-1).message, /custom\.json/);
  assert.equal(sandbox.Arena.catalog.routes, live);
  write(mapFile, map);
  await session.tick();
  assert.equal(events.at(-1).type, 'ready');
  assert.equal(events.at(-2).changed, true);

  // A cached route batch cannot mask a module edit on an ordinary poll.
  write(catalog, conflict);
  await preserved(/samples\/catalog\.js/);
  write(catalog, original);
  await session.tick();

  await confirm();
  write(catalog, conflict);
  assert.equal(call(serve, sandbox.location.next).status, 204, 'Changed catalog invalidates a reviewed batch');
  await preserved(/samples\/catalog\.js/);
  await session.tick();
  assert.match(desktop.routeError, /重新打开/);
  write(catalog, original);
  await session.tick();

  // Swap after the scan, while assembling the page. The actual inlined bytes
  // must agree with the validator even if the next poll sees the old file again.
  await confirm();
  const {readFileSync} = fs;
  try {
    fs.readFileSync = (file, ...args) => {
      if (file === path.join(root, 'Arena/index.html')) write(catalog, conflict);
      return readFileSync(file, ...args);
    };
    assert.equal(call(serve, sandbox.location.next).status, 204);
  } finally {
    fs.readFileSync = readFileSync;
    write(catalog, original);
  }
  await preserved(/已保留本轮/);
  await session.tick();
  await confirm();
  const replacement = call(serve, sandbox.location.next);
  assert.equal(replacement.status, 200);
  const loaded = client(serve, replacement, sandbox.location.next);
  assert.equal(loaded.sandbox.Arena.catalog.routes.find(r => r.extension).name, '更新测试');
  for (const current of [session, peer, loaded]) current.hide(false);
  write(routeFile, example);
}

// One JSON file per contribution, plus the original counter.json. Count
// actual file operations instead of relying on a machine-specific time limit.
function checkCapacityFolder(root, alternatives) {
  const folder = path.join(root, 'Arena/samples/routes');
  const fileFor = row => path.join(folder, row.id + '.json');
  const {maxFiles, maxBytes} = routeLimits;
  const pad = text => text + ' '.repeat(maxBytes / maxFiles - Buffer.byteLength(text));
  const counter = path.join(folder, 'counter.json');
  fs.writeFileSync(counter, pad(fs.readFileSync(counter, 'utf8')));
  for (const row of alternatives) fs.writeFileSync(fileFor(row), pad(JSON.stringify(row)));
  assert.equal(fs.readdirSync(folder).reduce((sum, name) => sum + fs.statSync(path.join(folder, name)).size, 0), maxBytes);
  const serve = handler(null, root);
  const poll = ({tag,token}) => call(serve, '/api/field-files', {'x-city':token, 'if-none-match':tag});
  const {openSync, readdirSync} = fs;
  let reads = 0, scans = 0;
  try {
    fs.openSync = (file, flags, ...args) => {
      if (typeof flags === 'number' && path.dirname(file) === folder) reads++;
      return openSync(file, flags, ...args);
    };
    fs.readdirSync = (file, ...args) => {
      if (file === folder) scans++;
      return readdirSync(file, ...args);
    };
    const first = data(call(serve, '/')), second = data(call(serve, '/'));
    assert.equal(first.routes.length, maxFiles);
    assert.equal(new Set(first.sources).size, maxFiles);
    assert.equal(reads, maxFiles, 'A second launch reuses validated sample contents');
    const opened = scans;
    assert.equal(poll(first).status, 304);
    assert.equal(poll(second).headers['X-Arena-Routes'], first.routeTag);
    assert.equal(scans, opened + 1, 'The poll round is shared');
    assert.equal(reads, maxFiles, 'An unchanged poll needs no sample reads');
    const target = alternatives.at(-1), file = fileFor(target);
    fs.writeFileSync(file, pad(JSON.stringify({...target, name:'备选冲击'})));
    const update = poll(first);
    assert.notEqual(update.headers['X-Arena-Routes'], first.routeTag);
    const summary = decodeURIComponent(update.headers['X-Arena-Route-Summary']);
    assert(summary.includes('修改 1 条 · ' + target.id + ' · Arena/samples/routes/' + target.id + '.json'));
    assert.equal(poll(second).headers['X-Arena-Route-Summary'], update.headers['X-Arena-Route-Summary']);
    assert.equal(reads, maxFiles + 1, 'Only the modified file needs reading');
    fs.writeFileSync(file, JSON.stringify({...target, id:'trial-counter'}));
    const conflict = decodeURIComponent(poll(first).headers['X-Arena-Routes']);
    assert(conflict.includes('标识重复') && conflict.includes('counter.json') && conflict.includes(path.basename(file)));
    fs.writeFileSync(file, pad(JSON.stringify(target)));
    assert.equal(poll(first).headers['X-Arena-Routes'], first.routeTag);
    const overflow = path.join(folder, 'z-overflow.json');
    fs.writeFileSync(overflow, '[]');
    assert.match(decodeURIComponent(poll(first).headers['X-Arena-Routes']), /2048 份文件 · .*z-overflow\.json/);
    assert.throws(() => readRouteBatch(root), /2048 份文件 · .*z-overflow\.json/);
    fs.unlinkSync(overflow);
    const priorReads = reads;
    assert.equal(poll(first).headers['X-Arena-Routes'], first.routeTag);
    assert.equal(reads, priorReads, 'Removing an overflow file preserves the unaffected per-file cache');
    for (const {token} of [first, second]) call(serve, '/api/detach', {'x-city':token});
  } finally {
    fs.openSync = openSync;
    fs.readdirSync = readdirSync;
  }
  console.log('Desktop route boundaries:', maxFiles, 'files,', routeLimits.maxRoutes, 'records,',
    routeLimits.maxBytes, 'bytes. Shared poll and single-file update passed.');
}

async function launchChecks() {
  const env = {ProgramFiles: '/apps', 'ProgramFiles(x86)': '/x86'};
  const edge = findBrowser(env, name => name.endsWith('msedge.exe'));
  const chrome = findBrowser(env, name => name.endsWith('chrome.exe'));
  assert(edge && chrome);
  assert.equal(findBrowser(env, () => false), undefined);
  let detached = false;
  openWindow(edge, (file, args, options) => {
    assert.equal(file, edge);
    assert.equal(args[0], '--app=' + origin + '/');
    assert.equal(options.detached, true);
    assert.equal(options.shell, false);
    return Object.assign(new EventEmitter(), {unref() { detached = true; }});
  });
  assert(detached);
  const expected = {app: 'arena/1', instance: 'fixture', release: 'validated'};
  const probe = (answer, statusCode = 200) => checkExisting(expected, (url, options, callback) => {
    assert.equal(url, origin + '/identity');
    assert.equal(options.agent, false);
    const response = Object.assign(new EventEmitter(), {statusCode, setEncoding() {}, destroy() {}});
    callback(response);
    response.emit('data', JSON.stringify(answer));
    response.emit('end');
    return new EventEmitter();
  });
  assert(await probe(expected));
  assert(!await probe({instance: expected.instance}));
  assert(!await probe({...expected, release: 'older'}));
  assert(!await probe({...expected, instance: 'other'}));
  assert(!await probe('x'.repeat(513)));
  assert(!await probe(expected, 404));
}

async function run() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'arena-host-'));
  try {
    await checkAdmissions(path.join(root,'admissions'));
    await checkLibrary(path.join(root,'library'));
    await checkFixtures(root);
    await launchChecks();
  } finally {
    fs.rmSync(root, {recursive: true, force: true});
  }
  console.log('Host, launcher, extension, ETag, pause, expiry and disconnect checks passed.');
  const {html, revision} = bundle();
  assert(!/<script\s+src=|<link\s+rel="stylesheet"|id="arena-bootstrap"/i.test(html));
  const scripts = sources(html);
  assert(scripts.length >= 12);
  for (const [, , source] of scripts) new vm.Script(source);
  console.log('Portable Arena page compiled:', revision, scripts.length, 'scripts.');
}

if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
