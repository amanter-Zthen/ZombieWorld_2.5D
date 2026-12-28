// node Arena/library-test.cjs · promote a contributor's move entirely in memory.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const source='samples/guest-arc.js',registry='content/library/approved.js';
const row={id:'guest-arc-47',title:'试演弧步',tier:2,element:'E-03',kind:'combo',
  source:'guest-arc',extras:['catalog','tide'],path:['dash','tidecall'],street:['tidecall','rush','start']};
const {id}=row;
const fixture=require('./fixture-catalog.cjs');
assert(!fixture.page.includes(source));
const scripts=fixture.scripts.slice();
scripts.splice(scripts.indexOf('samples/performance.js'),0,source);
const projection='content/skill-library.js';
assert(scripts.indexOf('core/sequence.js')<scripts.indexOf(projection) &&
  scripts.indexOf(projection)<scripts.indexOf('core/practice.js'));

// A classic sample script. No catalog entry or route named after this art.
function register(A,ready) {
  const id='guest-arc-47';
  if(Object.hasOwn(A.arts,id))throw Error('Fixture ID already in use');
  A.arts[id]={
    id,title:'试演弧步',tier:2,element:'E-03',kind:'combo',ready,source:'Arena/samples/guest-arc.js',
    idea:'移步引潮，落地出拳',scale:'近身',poseNote:'起跳后沉肩',
    inputSources:[{key:3,branch:'rush',detail:'横冲起步'},{key:1,ability:'tidecall',detail:'借潮出拳'}],
    study:{
      inputs:[[3,'位移',0],[1,'引潮',16]],beats:[[0,'起步'],[16,'起跳'],[32,'落拳'],[52,'收势']],
      x:[[0,360],[16,402],[32,435],[52,435]],z:[[0,0],[16,0],[23,12],[30,0],[52,0]],
      join:26,contact:32,peak:33,fade:45,end:52,hold:2,dust:[],
      strike:'punch',tint:'#bada55',response:{push:8,span:14,lift:0,hang:0}
    },
    poses(h){return [h.ready(0),h.load(16),h.push(33),h.ready(52)];},
    layers:[{id:'step',name:'步痕',at:16}],
    draw(c,p,s,front,on){
      if(front && on('step') && s.sequence.t===16)c.fillRect(p.x,p.y,7,3);
    }
  };
}
function physical(api){
  const art=api.arts[id];
  art.element='E-08';
  art.inputSources[1]={key:1,branch:'jump',detail:'跃起落地'};
  art.study.inputs[1]=[1,'跳跃',16];
}
function boot(ready,{approval,damage,author,edit}={}) {
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for(const file of scripts) {
    if(file==='ui/arena.js')break; // DOM bootstrap
    const code=file===source?'('+register+')(Arena,'+ready+');':read(file);
    if(file===projection && damage)damage(ctx.Arena);
    vm.runInContext(code,ctx,{filename:file,timeout:3000});
    if(file===source && author)author(ctx.Arena);
    // Reuse the fixture with a purely physical second key for tape migration.
    if(file===source && approval?.element==='E-08')physical(ctx.Arena);
    if(file===registry){
      // Replay the guest's original dash → tidecall proposal before the
      // competing breaker decision. Check today's winner separately below.
      ctx.Arena.approvedSkills=ctx.Arena.approvedSkills.filter(r=>r.id!=='breaker');
      if(approval)ctx.Arena.approvedSkills.push(approval);
      if(edit)edit(ctx.Arena.approvedSkills);
    }
    if(file==='core/trials.js' && damage)break;
  }
  return ctx;
}
function load(ready,approval,damage,author) {
  const ctx=boot(ready,{approval,damage,author});
  if(damage)return ctx.Arena.skillLibrary;
  assert(!ctx.Arena.libraryError,ctx.Arena.libraryError);
  assert.deepEqual([...ctx.Arena.skillLibrary.errors],[]);
  const entries=tier=>ctx.ArenaRecipes({mode:'free',guided:true,tier}).learned.byId;
  assert(!entries(1).has('skill.'+id));
  assert.equal(entries(2).has('skill.'+id),!!approval);
  assert(entries(2).has('tidecall') && !entries(2).has('skill.tide') && entries(3).has('skill.tide'));
  // Capture the real picker's first write before it creates any controls.
  const stop=Symbol('navigation');
  let menu;
  ctx.document={createElement:()=>({set innerHTML(html){menu=html;throw stop;}})};
  try{ctx.ArenaReview({tune(_,build){build({append(){}});}},id);}
  catch(err){if(err!==stop)throw err;}
  finally{delete ctx.document;}
  assert.equal(menu.includes('data-study="'+id+'"'),!!ready && !approval);
  assert.equal(menu.includes('data-library="'+id+'"'),!!approval);
  return ctx.Arena;
}
const stamp=1798312975880;
const draft=load(0),pending=load(stamp),A=load(stamp,row);
const list=api=>Array.from(api.artLibrary,r=>r.id);
for(const api of [draft,pending]){
  assert(!list(api).includes(id));
  assert.equal(api.skillLibrary.combo(id),undefined);
}
assert.equal(draft.artInputs.inspect(id).status,'invalid');
// Registering the study is enough for a private trial. Approval moves it
// out of the trial queue and into the ordinary learned library.
assert(!draft.trials.prepare(id).ok && !A.trials.prepare(id).ok);
{
  const plan=pending.trials.prepare(id),route='skill.'+id;
  assert(plan.ok && !plan.revision && !pending.trialDelivery.has(id));
  assert.deepEqual([...plan.path],row.path);
  assert.deepEqual([...plan.slots],['dash','tidecall','attack']);
  assert.equal(plan.library.combo(id).delivery,'strike');
  assert.equal(plan.library.combo(id).source,'Arena/'+source);
  assert.equal(plan.library.ability('tidecall'),pending.skillLibrary.ability('tidecall'));
  const live=pending.create({mapId:'city-07',config:{weights:{rush:100,slide:0}}});
  const before=JSON.stringify(live.state), {game,dispose}=pending.createTrial(live,plan);
  game.configure({slots:['tidecall','attack','dash']});
  assert(game.gate(route).ok && game.press(2) && game.press(0));
  game.step(25);
  assert.equal(game.state.sequence?.id,id);
  assert(game.state.sequence.trial && !game.state.practiceId);
  game.step(80);
  assert(!game.state.sequence && !game.state.practiceCast);
  assert.throws(()=>pending.validateTape(game.tape()));
  dispose();
  assert.equal(JSON.stringify(live.state),before);
  assert(!pending.practice.skillSignature(route) && !pending.skillLibrary.combo(id));
}
const report=pending.artInputs.inspect(id);
assert.equal(report.status,'complete',report.issues.join(' / '));
assert.deepEqual(Array.from(report.rows,r=>[r.key,r.kind,r.label]),[[3,'body','位移'],[1,'element','引潮']]);
assert.match(report.rows[0].source,/BP-DASH .*branch\.rush .*motion\.rush .*M-0004/);
assert.match(report.rows[1].source,/E-03 .*tidecall .*K2 .*Arena\/samples\/tide\.js/);
assert.deepEqual(list(A),[...list(pending),id]);
assert.deepEqual(Array.from(A.skillLibrary.abilities,b=>b.id),Array.from(pending.skillLibrary.abilities,b=>b.id));
assert.equal(A.artLibrary.at(-1).source,'Arena/'+source);
assert.equal(JSON.stringify(A.catalog),JSON.stringify(draft.catalog));
assert(!A.outcomeById(id) && !A.routeById(id));
const art=A.arts[id],cut=A.rehearsal(id),library=A.skillLibrary;
assert.equal(A.artInputs.inspect(id).status,'complete');
// Promotion adds a route switch to the configuration only.
const performance=({config:{learnedRoutes,...config},...cut})=>JSON.stringify({config,...cut});
assert(performance(cut)===performance(pending.rehearsal(id)),'promotion changed the performance');
assert.equal(cut.frames.length,art.study.end+1);
assert.equal(cut.frames[cut.contact-1].targets[0].flash,0);
assert(cut.frames[cut.contact].targets[0].flash>0);
assert.deepEqual([...library.combo(id).path],row.path);
assert.equal(library.combo(id).delivery,'strike');
assert(Object.isFrozen(library) && Object.isFrozen(library.abilities) && Object.isFrozen(library.combos));
const shipped=fixture.loadLive(),admitted=new Set(shipped.artLibrary.flatMap(r=>[r.id,...(r.linked||[])]));
assert.deepEqual([...shipped.skillLibrary.errors],[]);
const expected={
  orb:[3,'E-06','orb'],quake:[3,'E-05','falling'],windpunch:[3,'E-06','drive'],
  briarbind:[2,'E-02','briarbind'],thunderseed:[3,'E-07','thunderseed'],
  thunderfall:[4,'E-07','thunderfall'],tidecall:[2,'E-03','tidecall'],
  stratalift:[3,'E-05','stratalift'],stratabreak:[3,'E-05','stratabreak'],
  metalform:[3,'E-01','metalform'],cindercoat:[4,'E-04','cindercoat'],windstepbase:[3,'E-06','windstepbase'],
  reed:[2,'E-02','reed'],kiln:[2,'E-04','kiln'],fault:[2,'E-05','fault'],stormorb:[3,'E-07','stormorb'],
  lance:[2,'E-01','lance'],edgecall:[3,'E-01','edgecall'],geyser:[3,'E-04','geyser']
};
for(const [key,values] of Object.entries(expected)){
  const b=shipped.skillLibrary.ability(key);
  assert.deepEqual([b.tier,b.storyId,b.studyId],values,key);
  assert(Object.isFrozen(b) && b.name && b.description && b.source && b.kind==='element');
}
for(const [key,tier,...path] of [
  ['rising',4,'dash','orb','jump'],['falling',3,'jump','dash','quake'],
  ['drive',3,'dash','windpunch'],['briar',2,'dash','briarbind'],
  ['thunder',5,'thunderseed','dash','thunderfall'],['tide',3,'tidecall','dash','jump'],
  ['strata',4,'stratalift','jump','stratabreak'],['metal',3,'metalform','jump','attack'],
  ['metalstrike',3,'metalform','attack'],['metalcut',4,'metalform','dash','attack'],
  ['cinder',4,'cindercoat','jump','attack'],['cinderjump',4,'cindercoat','jump'],
  ['cinderstrike',4,'cindercoat','attack'],['cinderdash',4,'cindercoat','dash'],
  ['windstep',3,'jump','windstepbase','attack'],
  ['wake',2,'attack','tidecall'],['thorn',2,'attack','briarbind'],
  ['pulse',4,'thunderseed','dash','stormorb'],['crag',4,'dash','attack','quake'],
  ['rootrun',3,'dash','reed'],['vault',3,'dash','attack','jump'],['breaker',3,'dash','tidecall'],
  ['updraft',3,'jump','kiln','dash'],
  [id,2,'dash','tidecall']
]){
  const book=key===id?library:shipped.skillLibrary;
  const c=book.combo(key),slots=path.slice().reverse();
  if(slots.length===2)slots.splice(1,0,null);
  assert(Object.isFrozen(c) && Object.isFrozen(c.path) && c.name && c.source && c.description);
  assert.deepEqual([c.tier,...c.path],[tier,...path]);
  assert(book.matches(slots,tier).includes(c));
  assert(!book.matches(slots,tier-1).includes(c));
  assert(!book.matches(slots.slice(1),5).includes(c));
}
assert.equal(library.matches(['dash','dash','orb'],5).length,0);
assert.deepEqual(list(shipped).slice(11,19),['reed','wake','thorn','pulse','kiln','fault','crag','stormorb']);
assert.equal(list(shipped)[19],'rootrun');
assert.equal(shipped.skillLibrary.ability('reed').ownerId,'reed');
assert(shipped.artLibrary[19].dependencies.includes(shipped.skillLibrary.ability('reed').source));
assert(!shipped.trials.prepare('rootrun').ok);
const wave=['lance','vault','edgecall','geyser','breaker'];
assert.deepEqual(list(shipped).slice(20,25),wave);
for(const key of wave)assert(!shipped.trials.prepare(key).ok,key);
for(const [key,base] of [['edgecall','lance'],['geyser','fire'],['breaker','tide'],
  ['updraft','catalog'],['updraft','fire'],['updraft','kiln']]){
  const dependency='samples/'+base+'.js',index=fixture.scripts.indexOf(dependency);
  assert(index>=0 && index<fixture.scripts.indexOf('samples/'+key+'.js'),key);
  assert(shipped.artLibrary.find(r=>r.id===key).dependencies.includes('Arena/'+dependency),key);
}
{
  const jet=shipped.skillLibrary.combo('updraft'),input=shipped.artInputs.inspect('updraft');
  assert.equal(shipped.artLibrary[25].id,jet.id);
  assert.deepEqual([jet.name,jet.element,jet.delivery],['双焰凌空','E-04','strike']);
  assert.equal(input.status,'complete',input.issues.join(' / '));
  assert.deepEqual(Array.from(input.rows,r=>[r.key,r.abilityId]),[[1,'jump'],[2,'kiln'],[3,'dash']]);
  assert.equal(typeof shipped.fire.flame,'function');
  for(const fn of ['sockets','feed','relight'])assert.equal(typeof shipped.arts.kiln.palmFire[fn],'function',fn);
  // Loading the artwork alone cannot grant the required K2 fire single.
  const missing=fixture.loadFixture(rows=>rows.splice(rows.findIndex(r=>r.id==='kiln'),1));
  assert(missing.arts.kiln && !missing.skillLibrary.ability('kiln') && !missing.skillLibrary.combo(jet.id));
  assert.match(missing.skillLibrary.errors.join(' / '),/updraft.*kiln/);
  assert(missing.skillLibrary.ability('geyser') && missing.skillLibrary.combo('breaker'));
}
{
  const collision=fixture.loadFixture(rows=>rows.push(row),null,api=>register(api,stamp));
  assert.match(collision.libraryError,/连招按键顺序重复/);
  assert(!collision.skillLibrary.combo(id) && collision.skillLibrary.combo('breaker'));
  assert(collision.skillLibrary.ability('tidecall') && collision.skillLibrary.combo('tide'));
}
for(const a of Object.values(shipped.arts))if(!admitted.has(a.id))
  assert(!shipped.skillLibrary.combo(a.id)&&!shipped.skillLibrary.ability(a.id),a.id+' leaked from the review queue');

// A bad declaration or missing study can invalidate its dependants only.
{
  const partial=load(stamp,row,api=>{delete api.arts.reed;});
  assert(!partial.ability('reed') && !partial.combo('rootrun'));
  assert(partial.errors.some(message=>message.includes('rootrun') && message.includes('reed')));
  assert(partial.combo('briar') && partial.combo('thorn') && partial.ability('briarbind'));
}
for(const damage of [
  api=>{delete api.arts.thunderseed;},
  api=>{api.arts.thunderseed.tier=5;},
  api=>{api.arts.thunderseed.layers=[];}
]){
  const partial=load(stamp,row,damage);
  assert(partial.errors.length && !partial.ability('thunderseed') && !partial.combo('thunder'));
  assert(partial.ability('thunderfall') && partial.combo('tide') && partial.combo(id));
}
for(const [approval,damage] of [
  [{...row,delivery:'unknown'},()=>{}],
  [{...row,path:['dash','jump']},()=>{}],
  [row,api=>{api.arts[id].study.strike='jump';}],
  [row,api=>{api.arts[id].study.x=[[0,360],[0,412]];}],
  [row,api=>{delete api.arts.tidecall.frontAt;}],
  [row,api=>{delete api.arts.tidecall;}]
]){
  const partial=load(stamp,approval,damage);
  assert(partial.errors.length && !partial.combo(id));
  assert(partial.ability('thunderseed') && partial.combo('thunder'));
}

// A root single declares its own input. It can be tried, remapped and
// admitted without a dummy parent, a physical alias or an engine patch.
{
  const solo={...row,kind:'single',path:[id],street:[id,'rush','jump'],extras:['catalog'],
    abilities:[{id,name:row.title,tier:row.tier,description:row.title}]};
  const author=api=>{
    const a=api.arts[id];
    a.kind='single';
    a.inputSources=[{key:1,single:id,tier:a.tier,detail:'独立出拳'}];
    a.study.inputs=[[1,a.title,0]];
  };
  // Isolate the projection clock from the separate authoring checks on
  // detached zone geometry. Only a single strike may release at planting.
  for(const single of [true,false]){
    const api=boot(stamp,{author:single?author:undefined}).Arena,a=api.arts[id],s=a.study;
    const cut=(delivery='strike')=>api.skillProjection.cut({element:a.element,delivery},id,a.kind,a.title,a.tier);
    const timing=/命中、受击与收招时机/;
    s.recoverAt=s.join;
    assert.throws(()=>cut(),timing);
    for(const detached of [false,1,'true',true]){
      a.plan={contact:{detached}};
      if(single && detached===true)assert.equal(cut().study,s);
      else assert.throws(()=>cut(),timing);
    }
    assert.throws(()=>cut('authored'),timing);
    for(const at of [s.join-1,s.join+.5,s.end+1]){
      s.recoverAt=at;
      assert.throws(()=>cut(),timing);
    }
    delete a.plan;
    s.recoverAt=s.contact;
    assert.equal(cut().study,s);
  }
  for(const approval of [null,solo]){
    const api=boot(stamp,{approval,author}).Arena,plan=api.trials.prepare(id);
    assert.deepEqual([...api.skillLibrary.errors],[]);
    assert.deepEqual([...api.artInputs.children(id)],[]);
    assert.equal(api.artInputs.inspect(id).rows[0].abilityId,id);
    assert.equal(plan.ok,!approval);
    assert.equal(!!api.skillLibrary.ability(id),!!approval);
    assert(!api.skillLibrary.combo(id));
    const live=api.create({mapId:'city-07',config:{mode:'free',guided:true,tier:2}});
    const trial=approval?null:api.createTrial(live,plan),g=trial?.game || live;
    g.configure({slots:['attack','dash',id]});
    for(const t of g.state.targets.slice())g.remove(t.id);
    const target=g.place(g.state.player.x+100,g.state.player.y);
    assert(g.gate(id).ok && g.press(2));
    g.step(33);
    assert.equal(g.state.sequence.id,id);
    assert.deepEqual([...g.state.action.confirmedTargets],[target]);
    g.step(75);
    assert(!g.state.sequence && !g.state.practiceCast && !g.state.practiceId);
    if(trial)trial.dispose();
    else {
      const tape=g.tape(),replay=api.create();
      assert(tape.skills[id]);
      replay.replay(tape);replay.step(tape.duration);
      assert.deepEqual(replay.state,g.state);
    }
  }
  for(const source of [{single:'another',tier:2},{single:id,tier:1},{branch:'rush'},{ability:'tidecall'}]){
    const api=boot(stamp,{author:a=>{
      author(a);a.arts[id].inputSources=[{key:1,detail:'独立出拳',...source}];
    }}).Arena;
    assert(!api.trials.prepare(id).ok && api.artInputs.inspect(id).status==='invalid');
  }
}

// The gate used to admit a route whose first and second inputs were
// consumed by different handlers. Verify both directions and both slots.
function borrowedCut(key,first,delivery='strike'){
  const basic=library.ability(key),{tier,element}=basic;
  const path=first ? [key,'dash'] : ['dash',key];
  if(first && key==='cindercoat')path.splice(1,0,'attack'); // avoid the existing dash recipe
  const approval={...row,element,tier,path,delivery,street:[key,'rush','jump']};
  const author=api=>{
    const a=api.arts[id];
    a.element=element;a.tier=tier;
    if(delivery==='authored')delete a.study.strike;
    a.inputSources=path.map((k,i)=>({key:i+1,detail:'试演',
      ...(k===key ? {ability:key} : {branch:k==='attack'?'punch':'rush'})}));
    a.study.inputs=path.map((k,i)=>[i+1,k===key?basic.name:k==='attack'?'攻击':'位移',i*8]);
  };
  return {author,approval};
}
for(const key of ['metalform','stratalift','stratabreak','cindercoat','windstepbase']){
  for(const first of [true,false]){
    const {author,approval}=borrowedCut(key,first);
    const api=boot(stamp,{author}).Arena,plan=api.trials.prepare(id);
    assert(!plan.ok && plan.errors.some(e=>e.includes(key) && e.includes('处理器')),key);
    const approved=boot(stamp,{author,approval}).Arena.skillLibrary;
    assert(!approved.combo(id) && approved.ability(key) && approved.combo('tide'));
    assert(approved.errors.some(e=>e.includes(key) && e.includes('处理器')),key);
  }
}
for(const key of ['orb','tidecall']){
  const special=borrowedCut(key,true,'authored'),lib=boot(stamp,special).Arena.skillLibrary;
  assert(!lib.combo(id) && lib.errors.some(e=>e.includes(key) && e.includes('处理器')));
  const {author,approval}=borrowedCut(key,true);
  const api=boot(stamp,{author,approval}).Arena;
  const game=api.create({config:{mode:'free',guided:true,tier:approval.tier,slots:['dash',null,key]}});
  assert(game.gate('skill.'+id).ok && game.press(2) && game.press(0));
  game.step(25);
  assert.equal(game.state.sequence.id,id);
}
for(const key of ['windpunch','quake']){
  const {author,approval}=borrowedCut(key,true);
  assert.match(boot(stamp,{author}).Arena.trials.prepare(id).errors.join(' '),/第二键时机过早/);
  assert(!boot(stamp,{author,approval}).Arena.skillLibrary.combo(id));
}
{
  const {author,approval}=borrowedCut('windpunch',true);
  const api=boot(stamp,{approval,author:a=>{
    author(a);
    a.arts[id].study.inputs[1][2]=32; // exactly the finish entry tick
  }}).Arena;
  const g=api.create({config:{mode:'free',guided:true,tier:3,slots:['windpunch','dash',null]}});
  assert(g.gate('skill.'+id).ok && g.press(0) && g.press(1));
  g.step();
  assert.equal(g.state.sequence.id,id);
}

// The same handoff check runs before a study exists. An attached plan
// additionally binds its declared stops and timing to the loaded study.
{
  const plan={id,element:row.element,tier:2,delivery:'strike',path:row.path,stops:[['dash']],
    aim:'forward',contact:{strike:'punch',at:32},release:52};
  const idea={...plan,id:'guest-proposal'};
  assert(draft.authoring.inspect(idea).ok);
  for(const key of ['metalform','stratalift','stratabreak','cindercoat','windstepbase']){
    const {element,tier}=library.ability(key);
    const result=draft.authoring.inspect({...idea,element,tier,path:['dash',key]});
    assert(!result.ok && result.needsEngine && result.errors.some(e=>e.includes(key)),key);
  }
  for(const candidate of [plan,{...plan,release:51},{...plan,stops:[]},null]){
    const author=api=>{api.arts[id].plan=candidate;};
    const draft=boot(stamp,{author}).Arena,approved=boot(stamp,{approval:row,author}).Arena;
    const ok=candidate===plan;
    assert.equal(draft.trials.prepare(id).ok,ok);
    assert.equal(!!approved.skillLibrary.combo(id),ok);
    // A new admission plays through equipped slots. Only historical kits
    // can enter the fixed-key preset adapter.
    const g=approved.create({config:{mode:'free',guided:true,tier:2,slots:['dash','tidecall',null]}});
    assert(!g.practice(id));
    assert.equal(g.gate('skill.'+id).ok,ok);
    assert(g.press(0));
    g.press(1);
    assert.equal(g.state.practiceCast?.routeId==='skill.'+id,ok);
    assert.equal(approved.skillLibrary.errors.length,ok?0:1);
    assert(approved.skillLibrary.combo('tide') && approved.skillLibrary.ability('tidecall'));
  }
}

// Correct only one branch of a family. Every other learned signature,
// including the parent's, remains valid. Explicit zero overrides a parent.
{
  const initial=boot(0).Arena;
  const change=(family,branch,revision)=>boot(0,{edit:rows=>{
    const owner=rows.find(r=>r.id===family);
    [...owner.abilities,...(owner.combos || [])].find(r=>r.id===branch).acceptedRevision=revision;
  }}).Arena;
  const keys=[...initial.skillLibrary.abilities.map(s=>s.id),...initial.skillLibrary.combos.map(c=>'skill.'+c.id)];
  const changed=api=>keys.filter(key=>initial.practice.skillSignature(key)!==api.practice.skillSignature(key));
  const single=change('tide','tidecall',0),combo=change('metal','metalcut',1);
  assert.deepEqual([...changed(single)],['tidecall']);
  assert.deepEqual([...changed(combo)],['skill.metalcut']);
  assert.equal(single.skillLibrary.combo('tide').acceptedRevision,1);
  assert.equal(single.skillLibrary.ability('tidecall').acceptedRevision,0);
  for(const api of [initial,single]){
    const g=api.create({config:{mode:'free',guided:true,tier:3,slots:['tidecall','dash','jump']}});
    assert(g.press(0));g.step();
    assert.equal(g.state.sequence.trial,api===initial);
  }
  for(const second of ['jump','dash']){
    const g=initial.create({config:{mode:'free',guided:true,tier:4,slots:['metalform',second,'attack']}});
    assert(g.press(0) && g.press(1) && g.press(2));
    g.step(180);
    const tape=JSON.parse(JSON.stringify(g.tape()));
    if(second==='dash')assert.throws(()=>combo.validateTape(tape));
    else {
      const replay=combo.create();
      replay.replay(tape);replay.step(tape.duration);
      assert.equal(JSON.stringify(replay.state),JSON.stringify(g.state));
    }
  }
  const invalid=change('metal','metalcut',-1).skillLibrary;
  assert(!invalid.combo('metalcut') && invalid.combo('metal') && invalid.combo('metalstrike'));
  assert(invalid.errors.some(e=>e.includes('metalcut')));
  const failed=change('thunder','thunderseed','2').skillLibrary;
  assert(!failed.ability('thunderseed') && !failed.combo('thunder') && failed.ability('thunderfall'));
}

// Exercise the actual body and layer draw paths, including a private review
// mask which must not suppress the same layer during a live cast.
function draw(game){
  let marks=0;
  const c=new Proxy({globalAlpha:1},{
    get(obj,key){
      if(key in obj)return obj[key];
      return (...args)=>{
        if(key==='createLinearGradient'||key==='createRadialGradient')return {addColorStop(){}};
        if(key==='fillRect' && args[0]===game.state.player.x && args[1]===232 && args[2]===7 && args[3]===3)marks++;
      };
    }
  });
  A.draw({width:800,height:450,getContext:()=>c,ownerDocument:{createElement:()=>({getContext:()=>c})}},game);
  return marks;
}
const frame={state:cut.frames[16],config:cut.config,reviewId:id};
assert.equal(draw(frame),1);
A.direction.apply(id,{effects:[]});
assert.equal(draw(frame),0);

// The rehearsal uses 3 → 1. The same move plays on 2 → 3 through the normal
// player slots, reusing an already learned elemental single and body strike.
for(const mode of ['hit','miss','drop']){
  const g=A.create({mapId:'city-07',config:{mode:'free',guided:true,tier:2,focus:false,weights:{rush:100,slide:0}}});
  const s=g.state,initial=[...g.config.slots],route='skill.'+id;
  g.configure({slots:['jump','dash','tidecall']});
  assert.deepEqual([...g.config.slots],['jump','dash','tidecall']);
  assert(g.gate('tidecall').ok && g.gate(route).ok);
  assert(A.learnedCombos(g.config).includes(library.combo(id)));
  g.configure({learnedRoutes:{[id]:false}});
  assert(!g.gate(route).ok && !A.learnedCombos(g.config).includes(library.combo(id)));
  g.configure({learnedRoutes:{[id]:true}});
  assert(g.gate(route).ok && !s.practiceId);
  const config=JSON.stringify(g.config);
  for(const t of [...s.targets])assert(g.remove(t.id));
  // The native dash now completes its physical sweep. Put this target
  // outside that sweep so a hit proves contact from the authored punch.
  const target=g.place(s.player.x+140,s.player.y+(mode==='hit'?0:60));
  assert(target && g.press(1));
  if(mode!=='drop'){
    assert(g.press(2));
    assert(s.practiceCast.transfer && !s.sequence);
    for(let n=0;n<48 && !s.sequence;n++)g.step();
    assert.equal(s.sequence.id,id);
    assert(s.sequence.live);
    assert.equal(s.sequence.t,16);
    assert.equal(s.player.x,438);
    assert.equal(draw(g),1);
    g.step(art.study.contact-s.sequence.t-1);
    assert.equal(s.hits,0);
    g.step();
    assert.equal(s.sequence.t,art.study.contact);
    assert.equal(s.action.motionId,'motion.punch');
    assert.deepEqual([...s.action.confirmedTargets],mode==='hit'?[target]:[]);
    assert.equal(draw(g),0);
  }else{
    for(let n=0;n<48 && !g.offer();n++)g.step();
    assert(g.offer()?.keys.includes(2));
  }
  g.step(art.study.end+16);
  const events=type=>s.events.filter(e=>e.type===type);
  assert.equal(events('route').length,mode==='drop'?0:1);
  if(mode!=='drop')assert.equal(events('route')[0].routeId,route);
  assert.equal(s.hits,mode==='hit'?1:0);
  assert.equal(events('miss').length,mode==='miss'?1:0);
  assert.deepEqual(Array.from(events('resolved_damage_or_control'),e=>e.targetId),mode==='hit'?[target]:[]);
  assert(!s.practiceCast && !s.sequence && !s.action && !s.shape && !s.player.z && !g.offer());
  assert(!s.practiceId);
  assert.equal(JSON.stringify(g.config),config);
  g.configure({slots:initial});
  assert(!g.gate(route).ok);
  assert.equal(events('mastery_contribution').length,0);
  const replay=A.create(),tape=JSON.parse(JSON.stringify(g.tape()));
  assert(tape.rules.startsWith('[13,') && tape.skills[route] && tape.skills.tidecall && !tape.commands.some(c=>c.type==='practice'));
  replay.replay(tape);replay.step(tape.duration);
  assert.deepEqual(replay.state,s);
  assert.throws(()=>pending.validateTape(tape));
}

// A newly approved physical path can match old loadouts without a single
// new slot ID. Record its signature going forward. Preserve historical
// dispatch for takes made before the same keys acquired a learned branch.
{
  const preview=load(stamp,null,null,physical),plan=preview.trials.prepare(id);
  assert(plan.ok && !preview.skillLibrary.combo(id));
  assert.deepEqual([...plan.path],['dash','jump']);
  const trial=preview.createTrial(preview.create(),plan);
  assert(trial.game.press(0) && trial.game.press(1));
  trial.game.step(25);
  assert.equal(trial.game.state.sequence?.id,id);
  assert(trial.game.state.sequence.trial);
  trial.dispose();
  const body=load(stamp,{...row,element:'E-08',extras:['catalog'],
    path:['dash','jump'],street:['jump','rush','start']});
  const key='skill.'+id, config={mode:'free',tier:2,guided:true,slots:['dash','jump',null]};
  function play(game){
    assert(game.press(0) && game.press(1));
    game.step(90);
    return JSON.parse(JSON.stringify(game.tape()));
  }
  const current=body.create({config}), tape=play(current);
  assert(current.gate(key).ok && current.state.events.some(e=>e.type==='route' && e.routeId===key));
  assert(tape.rules.startsWith('[13,') && tape.skills[key],'physical-only learned path must be signed');
  assert.throws(()=>pending.validateTape(tape),'missing physical-only route');
  assert.throws(()=>A.validateTape(tape),'same ID with a different path');
  const same=body.create();
  same.replay(tape);same.step(tape.duration);
  assert.deepEqual(same.state,current.state);
  // The earlier learned format signed this same study before the native
  // dash handoff. Pin the old checksum independently of the current writer.
  for(const version of [6,9]){
    const old={...tape,rules:tape.rules.replace(/^\[13,/, '['+version+','),skills:{[key]:'284-adac8712'}};
    const replay=body.create();
    replay.replay(old);replay.step(17);
    assert.equal(replay.state.sequence?.t,16);
    assert.equal(replay.state.player.x,402);
    replay.step(old.duration-17);
    assert.equal(replay.state.player.x,435);
    assert(replay.state.events.some(e=>e.type==='route' && e.routeId===key));
    assert.throws(()=>pending.validateTape(old));
  }
  const v12={...tape,rules:tape.rules.replace(/^\[13,/, '[12,'),skills:{[key]:'259-f75e83a'}};
  const prior=body.create();
  prior.replay(v12);prior.step(v12.duration);
  assert.deepEqual(prior.state,current.state);
  assert.throws(()=>pending.validateTape(v12));
  for(const version of [3,4,5,7,8,10,11]){
    const original=pending.create({config:{...config,guided:version!==3}});
    if([5,8,11].includes(version))assert(original.practice('briar') && original.practice(null));
    const old=play(original), replay=body.create();
    // Compare the same historical motion protocol before and after approval.
    // Newer guidance records air steering even when the stick is centred.
    if([4,5,7,8].includes(version))old.rules='['+version+old.rules.slice(old.rules.indexOf(','));
    assert(old.rules.startsWith('['+version+','));
    const baseline=pending.create();
    baseline.replay(old);baseline.step(old.duration);
    assert(!baseline.state.events.some(e=>e.type==='route' && e.routeId===key));
    if(version===3 || version>=10)assert.deepEqual(baseline.state,original.state);
    replay.replay(old);replay.step(old.duration);
    assert.deepEqual(JSON.parse(JSON.stringify(replay.state)),JSON.parse(JSON.stringify(baseline.state)),
      'new physical route changed v'+version+' playback');
  }
}

// The syntax reader can run before any sample script. Source and link
// checks resolve the actual loaded records, even after a prior good result.
for(const patch of [{id:'../escape'},{source:'x.js'},{linked:[id]},{street:['start','jump']},
  {acceptedRevision:-1},{acceptedRevision:'1'},{pendingRevision:1},
  {abilities:[{id:'guest',name:'测试',tier:2,description:'测试',airStep:true}]},
  {path:['dash','dash']},{path:['dash','jump','attack','orb']},{path:['dash','../escape']},
  {abilities:[{id:'guest',tier:6,name:'测试',description:'测试'}]}]){
  assert.throws(()=>A.compileLibrary([{...row,...patch}]));
}
assert.throws(()=>A.compileLibrary([row,row]));
const {arts,artInputs}=pending,main=arts[id],[dash,basic]=main.inputSources;
const borrowed=arts.tidecall;
delete arts.tidecall;
assert.match(pending.trials.prepare(id).errors.join(' '),/tidecall/);
arts.tidecall=borrowed;
assert(pending.trials.prepare(id).ok);
function invalid(key){
  const result=artInputs.inspect(key);
  assert.equal(result.status,'invalid',key);
  assert(result.issues.length);
}
for(const key of [null,'__proto__','constructor','../escape','unknown-id'])invalid(key);
for(const inputSources of [undefined,[],[null,basic],[dash,dash],[basic,dash],
    [{...dash,key:4},basic],[{...dash,branch:'jump'},basic],[{...dash,branch:'unknown'},basic],
    [{...dash,branch:'spray'},basic],[{...dash,legacy:'跳跃'},basic],[dash,{...basic,detail:' '}],
    [dash,{...basic,ability:'absent'}],[dash,{...basic,ability:'thunderfall'}]]){
  arts[id]={...main,inputSources};
  invalid(id);
  assert(!pending.trials.prepare(id).ok);
}
// A proposed combo cannot capture an existing approved sequence. The
// blocked draft has no projected library and the ordinary winner survives.
const originalBriar=pending.skillLibrary.combo('briar');
arts[id]={...main,element:'E-02',inputSources:[dash,{...basic,ability:'briarbind'}],
  study:{...main.study,inputs:[[3,'位移',0],[1,'缠藤',16]]}};
assert.equal(artInputs.inspect(id).status,'complete');
assert.match(pending.trials.prepare(id).errors.join(' '),/重复 briar/);
assert.equal(pending.trials.library(id),undefined);
assert.equal(pending.skillLibrary.combo('briar'),originalBriar);
assert(!pending.skillLibrary.combo(id));
const standard=pending.create({config:{guided:true,mode:'free',tier:2,slots:['dash','briarbind',null]}});
assert(pending.learnedCombos(standard.config).includes(originalBriar));
arts[id]={...main,study:{...main.study,strike:'jump'}};
assert.match(pending.trials.prepare(id).errors.join(' '),/命中动作/);
arts[id]={...main,study:{...main.study,strike:undefined}};
assert.match(pending.trials.prepare(id).errors.join(' '),/判定处理器.*guest-arc-47/);
for(const inputs of [[[3,'位移',1],[1,'引潮',16]],[[3,'位移',0],[1,'引潮',0]],[[3,'位移',0],[1,'引潮',99]]]){
  arts[id]={...main,study:{...main.study,inputs}};
  invalid(id);
}
const single='guest-spark',label=pending.outcomeById('spray').name;
function link(api,includeSingle){
  const root=api.arts[id];
  api.arts[id]={...root,element:'E-04',study:{...root.study,inputs:[[3,'位移',0],[1,label,16]]},
    inputSources:[root.inputSources[0],{key:1,single,branch:'spray',tier:1,detail:'引火'}]};
  if(includeSingle)api.arts[single]={...api.arts[id],id:single,parent:id,tier:1,kind:'single',title:label,
    inputSources:undefined,layers:[...root.layers],study:{...root.study,inputs:[[1,label,0]]}};
}
// A new self-described single and its parent have no delivery table,
// approval, icon or route entry. Both use the existing body strike.
{
  const api=load(stamp,null,null,a=>link(a,true)),live=api.create({mapId:'city-07'});
  for(const key of [id,single]){
    const plan=api.trials.prepare(id,key);
    assert(plan.ok,plan.errors.join(' / '));
    assert.deepEqual([...plan.path],key===id?['dash',single]:[single]);
    assert.equal(plan.library.ability(single).delivery,'strike');
    assert.equal(plan.library.combo(id).delivery,'strike');
    const {game,dispose}=api.createTrial(live,plan);
    assert(game.press(0));
    if(key===id)assert(game.press(1));
    game.step(25);
    assert.equal(game.state.sequence?.id,key);
    assert(game.state.sequence.trial);
    dispose();
  }
  assert(!api.skillLibrary.ability(single) && !api.skillLibrary.combo(id));
}
link(pending,false);
invalid(id); // A catalog branch alone cannot substitute for the linked performance.
arts[id]=main;
link(pending,true);
assert.equal(artInputs.inspect(single).status,'complete');
assert.match(artInputs.inspect(id).rows[1].source,/E-04 .*motion\.spray .*M-0010 .*guest-spark .*K1/);
assert.equal(artInputs.inspect(id).status,'complete');
arts[single].tier=2;
invalid(id);
delete arts[single];
invalid(id);
arts[id]=main;
assert.equal(artInputs.inspect(id).status,'complete');
const briar=arts.briar;
arts.briar={...briar,inputSources:main.inputSources,study:{...briar.study,inputs:main.study.inputs}};
invalid('briar'); // Self-description cannot replace a pinned contract.
arts.briar=briar;
console.log('Arena library OK · standalone singles, handler and timing checks, isolated branch revisions, hit/miss/drop and v3–13 replay.');
