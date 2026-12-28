// node Arena/seven-test.cjs [--available] · trusted classic scripts, no DOM or host.
'use strict';
const {ok,equal,deepEqual,notDeepEqual}=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const partial=process.argv.includes('--available');
const mains={windstep:'E-06',strata:'E-05',metal:'E-01',briar:'E-02',thunder:'E-07',tide:'E-03',cinder:'E-04'};
// These are source IDs, independent of the artist's choice of beat names.
const slots={
  briar:['slide','briarbind'],strata:['stratalift','jump','stratabreak'],
  windstep:['jump','windstepbase','kick'],tide:['tidecall','slide','jump'],
  thunder:['thunderseed','rush','thunderfall'],metal:['metalform','jump','sweep'],
  cinder:['cindercoat','jump','sweep']
};
const physical={slide:'BP-DASH',rush:'BP-DASH',jump:'BP-JUMP',sweep:'BP-ATK',kick:'BP-ATK',punch:'BP-ATK'};
const children={
  cinderjump:{parent:'cinder',keys:[1,2]},
  cinderstrike:{parent:'cinder',keys:[1,3]},
  cinderdash:{parent:'cinder',keys:[1,2],slotOverrides:{2:'rush'}},
  metalcut:{parent:'metal',keys:[1,2,3],slotOverrides:{2:'rush'}},
  metalstrike:{parent:'metal',keys:[1,3]}
};
for(const [parent,refs] of Object.entries(slots))refs.forEach((id,index)=>{
  if(!physical[id])children[id]={parent,keys:[index+1]};
});
const wanted=[...Object.keys(mains),...Object.keys(children)];
const files=Object.keys(mains).map(id=>'samples/'+id+'.js');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
const registry='content/art-library.js',start=scripts.indexOf(registry);
ok(start>=0 && start<scripts.indexOf('samples/performance.js'));
for(const file of files){
  const at=scripts.indexOf(file);
  ok(at>start && at<scripts.indexOf('samples/performance.js'),file+' must register before pose tracks');
  equal(scripts.lastIndexOf(file),at,file+' loaded twice');
}
const writes=[];
const ctx=vm.createContext({structuredClone,localStorage:{
  getItem:()=>null,setItem:k=>writes.push(k),removeItem:k=>writes.push(k),clear:()=>writes.push('*')
}});
ctx.window=ctx;
let catalog,street,baseline;
const snapshot=()=>JSON.stringify([street.state,street.config,street.tape()]);
const owners=new Map();
for(const src of scripts){
  if(src.startsWith('ui/') && !['ui/recipes.js','ui/review.js'].includes(src))continue;
  if(partial && files.includes(src) && !fs.existsSync(path.join(__dirname,src)))continue;
  if(src===registry){
    catalog=JSON.stringify(ctx.Arena.catalog);
    street=ctx.Arena.create({config:{mode:'free',guided:true,tier:2}});
    ok(street.press(0));street.step(2);
    baseline=snapshot();
  }
  const before={...ctx.Arena?.arts};
  vm.runInContext(read(src),ctx,{filename:src,timeout:3000});
  for(const [id,record] of Object.entries(before))equal(ctx.Arena.arts[id],record,src+' replaced '+id);
  for(const id of Object.keys(ctx.Arena?.arts||{}))if(!Object.hasOwn(before,id)){
    const at=scripts.indexOf(src);
    ok(src.startsWith('samples/') && at>start && at<scripts.indexOf('samples/performance.js'),id+' registration order');
    equal(scripts.lastIndexOf(src),at,src+' loaded twice');
    owners.set(id,src);
  }
}
const A=ctx.Arena,D=A.direction;
const decisions=['rising','falling','drive','orb','briar','thunder','tide'],approved=Array.from(A.artLibrary,r=>r.id);
ok(Object.isFrozen(A.artLibrary));
deepEqual(approved.slice(0,decisions.length),decisions);
const authored=['strata','metal','cinder','windstep'];
// The next eight decisions use the ordinary strike path. Their external
// inputs keep their own owners, including stormorb later in this list.
const admittedStrikes={
  reed:['E-02',2,'reed'],
  wake:['E-03',2,'attack','tidecall'],
  thorn:['E-02',2,'attack','briarbind'],
  pulse:['E-07',4,'thunderseed','dash','stormorb'],
  kiln:['E-04',2,'kiln'],
  fault:['E-05',2,'fault'],
  crag:['E-05',4,'dash','attack','quake'],
  stormorb:['E-07',3,'stormorb'],
  rootrun:['E-02',3,'dash','reed'],
  lance:['E-01',2,'lance'],
  vault:['E-08',3,'dash','attack','jump'],
  edgecall:['E-01',3,'edgecall'],
  geyser:['E-04',3,'geyser'],
  breaker:['E-03',3,'dash','tidecall'],
  updraft:['E-04',3,'jump','kiln','dash']
};
if(!partial){
  deepEqual(approved,[...decisions,...authored,...Object.keys(admittedStrikes),'emberstock']);
  authored.push('emberstock');
  deepEqual([...A.skillLibrary.errors],[]);
  for(const row of A.artLibrary){
    const id=row.id;
    ok(!row.pendingRevision && !A.trials.prepare(id).ok,id+' still in comparison');
    const linked=Object.keys(children).filter(key=>children[key].parent===id);
    deepEqual([...(row.linked||[])].sort(),linked.sort(),id+' missing a child');
    if(['rising','orb','briar','thunder','tide'].includes(id))ok(row.acceptedRevision>0,id+' missing revision');
    const strike=admittedStrikes[id];
    if(!strike && !authored.includes(id))continue;
    const delivery=strike?'strike':'authored';
    equal(row.delivery,delivery);
    if(strike){
      deepEqual([row.element,row.tier,...row.path],strike,id+' admitted path');
      equal(row.kind,strike.length===3?'single':'combo',id+' admitted kind');
      equal(A.arts[id].kind,row.kind,id+' study kind');
    }
    for(const key of [id,...linked]){
      const art=A.arts[key],action=art.kind==='combo'?A.skillLibrary.combo(key):A.skillLibrary.ability(key);
      ok(action,key+' missing from ordinary play');
      deepEqual([action.ownerId,action.studyId,action.delivery,action.element,action.title,action.tier],
        [id,key,delivery,strike?.[0]??(id==='emberstock'?'E-04':mains[id]),art.title,art.tier]);
      deepEqual([...(action.path||[key])],Array.from(A.artInputs.inspect(key).rows,r=>r.abilityId),key);
    }
  }
}
const wood=A.artLibrary[4];
deepEqual([wood.title,wood.tier,wood.element,wood.kind,wood.source],['游藤绞缚',2,'E-02','combo','Arena/samples/briar.js']);
ok(Object.isFrozen(wood.linked));
deepEqual([...wood.linked],['briarbind']);
equal(A.arts.briarbind.parent,wood.id);
equal(A.arts.briar.ready,1798312975879);
ok(!approved.includes('briarbind'),'the linked single has no separate visual approval');
for(const [index,title,tier,element,linked] of [
  [5,'紫霄雷庭',5,'E-07',['thunderseed','thunderfall']],
  [6,'踏浪翻踢',3,'E-03',['tidecall']]
]){
  const row=A.artLibrary[index];
  deepEqual([row.title,row.tier,row.element,...row.linked],[title,tier,element,...linked]);
  for(const key of linked){
    equal(A.arts[key].parent,row.id);
    equal(A.skillLibrary.ability(key)?.ownerId,row.id,key+' missing from the learned singles');
  }
}
equal(new Set(approved).size,approved.length,'duplicate library entry');
for(const row of A.artLibrary){
  ok(Object.isFrozen(row) && Object.isFrozen(row.dependencies));
  equal(row.scope,'visual');equal(row.status,'approved');equal(row.approved,true);
  ok(row.title && row.element && (row.tier || !decisions.includes(row.id) && row.tier===0) && row.kind);
  if(owners.has(row.id))equal('Arena/'+owners.get(row.id),row.source,row.id+' source');
  for(const file of [row.source,...row.dependencies])ok(scripts.includes(path.posix.relative('Arena',file)),row.id+' needs '+file);
  ok(A.sequence.cut(row.id)?.frames.length && D.layers(row.id)?.length,row.id+' unavailable');
}
// Keep independent expectations for the original seven. Discover all other
// performances from their actual scripts, including unapproved studies.
const installed=Object.keys(A.arts);
const missing=[...new Set([...wanted,...installed])].filter(id=>!A.arts[id]?.ready);
if(!partial)deepEqual(missing,[],'Unfinished performances. Use --available during authoring.');
const reviewQueue=library=>Object.values(A.arts).filter(a=>a.ready>0 && !a.parent && !library.includes(a.id))
  .sort((a,b)=>a.ready-b.ready).map(a=>a.id);
const queue=reviewQueue(approved);
if(!partial){
  const groups=A.trials.list();
  deepEqual(Array.from(groups.filter(g=>!g.revision),g=>g.id).sort(),[...queue].sort(),'missing or stale street studies');
  deepEqual(Array.from(groups.filter(g=>g.revision),g=>g.id).sort(),
    Array.from(A.revisions||[]).filter(r=>r.ready!==0).map(r=>r.id).sort(),'unregistered comparisons');
  for(const group of groups)for(const branch of group.branches){
    deepEqual([...branch.errors],[],branch.id+' · '+branch.errors.join(' / '));
    ok(!A.skillLibrary.ability(branch.id)&&!A.skillLibrary.combo(branch.id),branch.id+' appears in ordinary play');
  }
}
for(const id of Object.keys(mains))equal(queue.includes(id),A.arts[id]?.ready>0 && !approved.includes(id),id);
for(const id of Object.keys(children))ok(!queue.includes(id),id+' appeared as a main card');
const incomplete=new Set(missing.map(id=>children[id]?.parent||A.arts[id]?.parent||id));
const inspect=id=>A.artInputs.inspect(id);
function checkInputs(id){
  const a=A.arts[id],parent=children[id]?.parent||a.parent||id;
  const report=inspect(id);
  if(partial && incomplete.has(parent) && report.status!=='complete'){
    ok(report.issues.length && !approved.includes(id));
    console.log('Incomplete bindings:',id,report.issues.join(' / '));
    return;
  }
  equal(report.status,'complete',id+' '+report.issues.join(' / '));
  equal(report.issues.length,0);
  const {rows,counts}=report;
  const original=wanted.includes(id);
  const keys=original ? children[id]?.keys||slots[id].map((_,i)=>i+1) : Array.from(a.study.inputs,step=>step[0]);
  deepEqual(Array.from(rows,r=>r.key),keys);
  equal(counts.total,keys.length);
  equal(counts.total,counts.body+counts.element);
  function expected(k){
    if(!original)return A.arts[parent].inputSources.find(s=>s.key===k);
    const source=children[id]?.slotOverrides?.[k] ?? slots[parent][k-1];
    return physical[source]?{branch:source}:{single:source};
  }
  equal(counts.element,keys.filter(k=>expected(k).single || expected(k).ability).length);
  for(const [i,row] of rows.entries()){
    const {branch,single,ability}=expected(keys[i]);
    equal(row.status,'complete');
    equal(row.key,a.study.inputs[i][0]);
    ok(row.detail && row.label && row.source);
    if(ability){
      let basic=A.skillLibrary.ability(ability);
      if (!basic) {
        ok(a.plan?.trialBases?.includes(ability),id+' has an undeclared draft input '+ability);
        const trial=A.trials.prepare(parent,id);
        ok(trial.ok,id+' unavailable draft projection: '+trial.errors.join(' / '));
        basic=trial.library.ability(ability);
        ok(basic?.trial && basic.id===ability,id+' lost its draft input '+ability);
        ok(row.source.includes('待审核单招'),id+' missing draft provenance');
      }
      equal(row.kind,'element');
      equal(row.label,basic.name);
      ok(row.source.includes(ability) && row.source.includes(basic.source));
    }else if(!single){
      equal(row.kind,'body');
      ok(row.source.includes(physical[branch]) && row.source.includes('motion.'+branch));
      equal(row.label,A.catalog.abilities.find(b=>b.storyId===physical[branch]).name);
    }else{
      equal(row.kind,'element');
      ok(row.source.includes(single) && row.source.includes(original?mains[parent]:a.element));
      equal(row.label,A.arts[single].study.inputs[0][1]);
      if(single==='cindercoat'){
        equal(row.label,'火焰附身');
        ok(row.source.includes('K4') && !row.source.includes('motion.spray'));
        equal(A.motionById(A.outcomeById('spray').motionId).code,'M-0010');
      }
    }
  }
}
for(const id of installed)checkInputs(id);
// A readable word or a cached positive lookup must not validate a stale
// record. All mutations below are confined to this disposable VM.
function invalidFixtures(){
  equal(inspect('missing').status,'invalid');
  equal(inspect('__proto__').status,'invalid');
  const parent=Object.keys(mains).find(id=>!incomplete.has(id));
  if(!parent)return;
  const main=A.arts[parent], single=slots[parent].find(id=>!physical[id]), base=A.arts[single];
  const verify=()=>equal(inspect(parent).status,'invalid');
  try{
    for(const patch of [{id:'wrong'},{parent:'missing'},{element:'E-99'},{tier:6},{kind:'combo'},
      {ready:0},{ready:base.ready+1},{layers:[]},{draw:null},{poses:null},{title:{}},
      {study:{...base.study,inputs:[[4,base.title,0]]}},{study:{...base.study,inputs:[null]}},
      {study:{...base.study,inputs:[[1,'握拳蓄力',0]]}},{study:{inputs:base.study.inputs}}]){
      A.arts[single]={...base,...patch};verify();
    }
    delete A.arts[single];verify();
    A.arts[single]=base;
    const inputs=main.study.inputs, rest=inputs.slice(1);
    for(const list of [null,[],[null,...rest],[[4,inputs[0][1],0],...rest],[[1,'未知',Symbol()],...rest],
      [[1,'握拳蓄力',0],...rest],[inputs[0],[1,inputs[1][1],12],...inputs.slice(2)],
      [...inputs,[4,'收势',main.study.end]],[[1,{},0],...rest]]){
      A.arts[parent]={...main,study:{...main.study,inputs:list}};verify();
    }
  }finally{A.arts[parent]=main;A.arts[single]=base;}
  const catalog=A.catalog, branch=slots[parent].find(id=>physical[id]);
  const family=catalog.abilities.find(v=>v.storyId===physical[branch]);
  for(const [list,id] of [['abilities',family.id],['outcomes',branch],['motions','motion.'+branch]]){
    const source=catalog[list].find(v=>v.id===id);
    try{
      A.catalog={...catalog,[list]:catalog[list].filter(v=>v!==source)};verify();
      A.catalog={...catalog,[list]:[...catalog[list],source]};verify();
    }finally{A.catalog=catalog;}
  }
  equal(inspect(parent).status,'complete');
  if(!incomplete.has('metal')){
    const cut=A.arts.metalcut,armed=A.arts.metalstrike,base=A.arts.metal;
    try{
      const rename=(a,key,name)=>({...a,study:{...a.study,inputs:a.study.inputs.map(
        ([k,label,t])=>[k,key===k?name:label,t])}});
      for(const label of ['跳跃','攻击','横冲']){
        A.arts.metalcut=rename(cut,2,label);
        equal(inspect('metalcut').status,'invalid');
        equal(inspect('metal').status,'invalid');
      }
      A.arts.metalcut=cut;
      A.arts.metalstrike=rename(armed,3,'位移');
      equal(inspect('metalstrike').status,'invalid','undeclared override');
      A.arts.metalstrike=armed;
      A.arts.metal=rename(base,2,'位移');
      equal(inspect('metalcut').status,'invalid','parent must retain jump');
      A.arts.metal=base;
      A.catalog={...catalog,motions:catalog.motions.filter(m=>m.id!=='motion.rush')};
      equal(inspect('metalcut').status,'invalid','missing override motion');
      equal(inspect('metalstrike').status,'complete');
    }finally{A.arts.metalcut=cut;A.arts.metalstrike=armed;A.arts.metal=base;A.catalog=catalog;}
  }
}
invalidFixtures();

// Stop at the first sheet assignment. This exercises the real review picker
// including the uncapped list, independent library and linked buttons.
function picker(id,library=approved,pending=queue){
  let nav,sheet;
  const done={},badge={};
  const element={set innerHTML(html){sheet=html;throw done;}};
  const root={set innerHTML(html){nav=html;},querySelector:()=>element,querySelectorAll:()=>[],
    closest:()=>({querySelector:()=>badge})};
  ctx.document={createElement:tag=>tag==='div'?root:{}};
  ctx.MutationObserver=class{observe(){}};
  try{
    ctx.ArenaReview({game:street,tune(title,build){
      equal(title,'招式监制');build({append(){},closest:()=>({addEventListener(){}})});
    }},id);
  }catch(err){if(err!==done)throw err;}
  finally{delete ctx.document;delete ctx.MutationObserver;}
  ok(sheet,'review failed to open '+id);
  const count=A.sequence.studyFor(id).inputs.length;
  equal(sheet.includes('data-focus-toggle'),count===3,id+' focus control');
  ok(sheet.includes('data-play') && sheet.includes('data-speed'),id+' playback controls');
  equal(Array.from(sheet.matchAll(/data-input="/g)).length,count,id+' manual cues');
  if(library.includes(id))equal(badge.textContent,'已入库');
  if(pending.includes(A.arts[id]?.parent || id))equal(badge.textContent,'待监制');
  if(library.includes(A.arts[id]?.parent) && !library.includes(id)){
    equal(badge.textContent,A.arts[id].kind==='single'?'关联单招':'关联连招');
    ok(sheet.includes('data-parent="'+A.arts[id].parent+'"'),'missing return to the approved parent');
  }
  equal(nav.includes('class="rv-pending"'),pending.length>0);
  deepEqual(Array.from(nav.matchAll(/data-study="([^"]+)"/g),m=>m[1]),pending);
  deepEqual(Array.from(nav.matchAll(/data-library="([^"]+)"/g),m=>m[1]),library);
  if(A.arts[id]){
    const report=inspect(id);
    ok(sheet.includes('data-input-status="'+report.status+'"'),id+' source visibility');
    deepEqual(Array.from(sheet.matchAll(/data-input="([123])"/g),m=>+m[1]),Array.from(report.rows,row=>row.key));
    const text=sheet.replace(/<[^>]*>/g,'');
    for(const row of report.rows)ok(text.includes(row.label) && text.includes(row.source),id+' source '+row.key);
    if(report.status==='complete'){
      ok(text.includes('体术 '+report.counts.body) && text.includes('元素 '+report.counts.element),id+' slot counts');
    }
    if(A.arts[id].study.contact<0)ok(!sheet.includes('data-hit'),id+' spurious hit button');
  }
  return Array.from(sheet.matchAll(/data-base="([^"]+)"/g),m=>m[1]);
}
function checkLinks(parent){
  const linked=Object.values(A.arts).filter(a=>a.parent===parent && a.ready>0 && !approved.includes(a.id)).map(a=>a.id);
  for(const id of [parent,...linked])deepEqual(picker(id).sort(),[...linked].sort());
}
for(const id of ['rising','falling','drive','orb'])checkLinks(id);
for(const id of installed)if(A.arts[id].ready && !A.arts[id].parent)checkLinks(id);
// Reopen the actual picker against a smaller decision list in this VM.
// A first future submission and its linked buttons must remain reachable.
if(!partial){
  const saved=A.artLibrary;
  try{
    A.artLibrary=saved.filter(row=>row.id!=='metal');
    const library=approved.filter(id=>id!=='metal');
    for(const id of ['metal','metalform','metalcut'])
      deepEqual(picker(id,library,reviewQueue(library)).sort(),['metalcut','metalform','metalstrike']);
  }finally{A.artLibrary=saved;}
  picker('metal');
}

// Record paint calls and geometry only when comparing frames. The exhaustive
// pass still rejects bad coordinates, unbalanced state and invisible solos.
const stack=[],paint=new Set(['fill','stroke','fillRect','strokeRect','drawImage','fillText','strokeText']);
let trace=null,marks=0,layerCount=0,frameCount=0;
const c=new Proxy({globalAlpha:1},{
  get(obj,k){
    if(k in obj)return obj[k];
    return (...args)=>{
      for(const n of args)if(typeof n==='number')ok(Number.isFinite(n),String(k));
      if(k==='save')stack.push(obj.globalAlpha);
      if(k==='restore'){ok(stack.length);obj.globalAlpha=stack.pop();}
      if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}};
      if(paint.has(k) && obj.globalAlpha>0)marks++;
      if(trace)trace.push([k,obj.globalAlpha,...args.filter(v=>typeof v==='number')]);
    };
  }
});
const canvas={width:800,height:450,getContext:()=>c,ownerDocument:{createElement:()=>({getContext:()=>c})}};
function record(fn){
  trace=[];fn();equal(stack.length,0);
  const result=trace;trace=null;return result;
}

// Keep the reaction contract independent of a particular artist's timing.
// This synthetic combo deliberately touches the mark with its second
// action while the final input is pending. Shorter paths use normal time.
function checkReaction(){
  const ages=[],probe=Symbol('reaction probe');
  A.arts[probe]={
    study:{join:1,contact:2,peak:4,end:6,hold:2,focus:[1,2,4,5,.6],
      beats:[[0,'probe']],inputs:[[3,'start',0],[1,'hit',1],[2,'finish',5]],x:[[0,360]],z:[[0,0]],
      response:{push:0,span:12,lift:0,hang:0},dust:[]},
    react(age,base){
      ages.push(age);
      deepEqual([base.x,base.y,base.z,base.flash],[458,232,0,0]);
      if(age===0)return {control:'spin',x:460,y:234,z:8,roll:1.5};
      if(age<1)return {control:'pinned',bury:18,flash:4};
      return {};
    }
  };
  let cut;
  try{
    const study=A.arts[probe].study, path=study.inputs;
    for(const inputs of [[[3,'solo',0]],[[1,'start',0],[3,'finish',5]]]){
      study.inputs=inputs;
      const short=A.sequence.cut(probe,{window:72});
      deepEqual(ages.splice(0),[0,1,2,3,4]);
      deepEqual([...short.timeline],[0,1,2,2,2,3,4,5,6]);
      ok(short.frames.every(f=>f.sequence.worldTick===f.tick && f.sequence.worldRate===1));
    }
    study.inputs=path;
    cut=A.sequence.cut(probe,{window:72});
  }
  finally{delete A.arts[probe];}
  deepEqual(ages,[0,.5,1,2,3]);
  deepEqual(Array.from(cut.frames,f=>f.sequence.worldRate),[1,1,.5,.5,.5,1,1]);
  const [spin,pin,free]=cut.frames.slice(2,5).map(f=>f.targets[0]);
  deepEqual([spin.flash,spin.vx,spin.vy,spin.vz],[23,2,2,8]);
  deepEqual([pin.flash,pin.roll,pin.vx,pin.vy,pin.vz],[4,undefined,-2,-2,-8]);
  deepEqual([free.bury,free.control,free.flash],[undefined,undefined,22]);
  const state=A.sequence.cut('rising').frames[0];
  const draw=target=>record(()=>A.draw(canvas,{state:{...state,targets:[target]},config:cut.config}));
  const rotated=draw(spin), turn=rotated.findIndex(([key,,r])=>key==='rotate' && r===spin.roll);
  ok(turn>0);
  deepEqual(rotated[turn-1].slice(2),[0,-9]);
  deepEqual(rotated[turn+1].slice(2),[0,9]);
  const buried=draw(pin), edge=buried.findIndex(([key])=>key==='clip');
  ok(edge>0);
  deepEqual(buried[edge-1].slice(2),[0,0,800,pin.y]);
  deepEqual(buried[edge+1].slice(2),[0,pin.bury]);
}
checkReaction();

function checkBriar(id,cut,off,pose){
  const single=id==='briarbind',release=single?136:204;
  const {frames,contact}=cut, at=t=>frames[t].targets[0], ticks=[];
  equal(frames[0].player.x,single?425:360,'wood rehearsal starting range');
  ok(frames.every(f=>f.player.z===0 && f.player.x<=(single?427:395)));
  if(single){
    const main=A.sequence.cut('briar').frames;
    const palm=f=>A.performance.hand(f.player,f.sequence);
    const close=palm(frames[cut.join]),far=palm(main[A.arts.briar.study.join]);
    ok(Math.abs(close.y-far.y)<.01 && Math.abs(close.x-far.x-32)<.01,'shared planted hand');
    ok(at(0).x-close.x<21 && at(0).x-far.x>50,'different runner reach');
  }
  for(const [t,f] of frames.entries()){
    const d=at(t);
    equal(f.targets.length,1);
    equal(d.z,0,'briar must remain grounded');
    ok(Math.abs(d.x-458)<2 && d.y===232);
    if(t<contact)continue;
    equal(d.control,t<release?'bound':null);
    equal(d.pulse,off.frames[t].targets[0].pulse);
    ok(Number.isInteger(d.pulse));
    if(d.pulse>(at(t-1).pulse||0))ticks.push(t);
  }
  deepEqual(ticks,single?[52,84,116]:[92,137,182]);
  deepEqual(pose(ticks[0]+16),pose(0),'caster returns to guard before the last two pulses');
  const solo=(layer,t)=>record(()=>{
    const f=frames[t];
    for(const front of [false,true])A.arts[id].draw(c,f.player,f,front,key=>key===layer);
  });
  for(const t of ticks){
    ok(at(t).flash>0 && !at(t-1).flash && at(t+1).x!==at(t).x);
    ok(solo('pulse',t).length && !solo('pulse',t-1).length);
    ok(!solo('drain',t-1).length && solo('drain',t+5).length && !solo('drain',t+20).length,
      'brief drain at each squeeze');
  }
  equal(at(release).stun,0);
  for(const layer of D.layers(id))equal(solo(layer.id,frames.length-1).length,0);
}
// The full jump should feed the same plant as the single's intrinsic hop.
function checkWind(){
  const main=A.sequence.cut('windstep'),solo=A.sequence.cut('windstepbase');
  const jump=A.motionById('motion.jump'),call=main.inputs[1].at,plant=main.inputs[2].at;
  const pose=f=>record(()=>A.performance.draw(c,{x:0,y:0,z:0},f.sequence));
  const effects=(cut,t)=>record(()=>{
    const f=cut.frames[t];
    for(const front of [false,true])A.arts[f.sequence.id].draw(c,f.player,f,front,()=>true);
  });
  deepEqual(Object.keys(A.arts).filter(id=>A.arts[id].parent==='windstep'),['windstepbase']);
  equal(A.arts.windstep.tier,3);equal(A.arts.windstepbase.tier,3);
  equal(main.join,plant);equal(solo.inputs[0].key,2);
  ok(main.frames[call].player.z>0 && solo.frames[solo.join].player.z>0);
  for(let t=0;t<=plant;t++){
    const f=main.frames[t],expected=A.motionSample(jump,t);
    ok(Math.abs(f.player.x-main.frames[0].player.x-expected.distance)<1e-7);
    ok(Math.abs(f.player.z-expected.z)<1e-7);
    if(t<call)equal(effects(main,t).length,0,'wind before key 2');
  }
  for(const cut of [main,solo]){
    const starts=cut.frames.filter((f,t)=>f.player.z>0 && !cut.frames[t-1].player.z);
    equal(starts.length,1,'one takeoff per cut');
    ok(effects(cut,cut.join).length && cut.contact>cut.join);
  }
  deepEqual(pose(main.frames[plant]),pose(solo.frames[solo.join]));
  ok(solo.frames[solo.contact+6].targets[0].x>458 && main.frames[plant+18].targets[0].x===458);
  const push=A.arts.windstepbase.react;
  ok(push(6,{x:360,y:232}).x<360 && push(6,{x:458,y:232}).x>458);
  ok(main.frames[main.contact].player.vx<0 && main.frames.some(f=>f.targets[0].z>0 && f.targets[0].roll>=4*Math.PI));
}
if(!incomplete.has('windstep'))checkWind();

// The shared draw is planted. Compare archived aerial travel relative to
// its handoff, independently of where the rehearsal puts the first mark.
function checkMetal(){
  const air=A.sequence.cut('metal'),ground=A.sequence.cut('metalcut');
  const form=A.sequence.cut('metalform'),attack=A.sequence.cut('metalstrike');
  const follow=A.arts.metalform.followUp;
  deepEqual([follow.id,follow.key,follow.at],['metalstrike',3,attack.join]);
  const {curves,clockHz}=JSON.parse(read('content/motion-curves.json'));
  equal(clockHz,120);
  const oldAir=curves.heavyOverhead.arenaBeforeRevision;
  const oldGround=curves.groundSweep.arenaBeforeRevision;
  deepEqual([oldGround.markers.contact,oldGround.markers.hold,oldGround.markers.end],[105,4,182]);
  deepEqual(Array.from(air.inputs,i=>i.at),oldAir.inputTicks);
  const study=A.arts.metal.study;
  for(const k of ['join','contact','hold','peak','end'])equal(study[k],oldAir.markers[k]);
  equal(follow.at,60);
  for(const cut of [air,form,attack,ground]){
    const mark=cut.frames[0].player;
    for(const f of cut.frames.slice(0,follow.at+1)){
      deepEqual([f.player.x,f.player.y,f.player.z],[mark.x,mark.y,0],cut.frames[0].sequence.id+' planted draw '+f.tick);
    }
  }
  const afterDraw=(rows,at)=>Array.from(rows).filter(([t])=>t>follow.at)
    .map(([t,x,...rest])=>[t,x-at,...rest]);
  deepEqual(afterDraw(study.x,air.frames[follow.at].player.x),
    afterDraw(oldAir.x,oldAir.x.find(([t])=>t===follow.at)[1]));
  deepEqual(Array.from(study.z,row=>[...row]),oldAir.z);
  ok(air.frames[air.contact].player.z>0);
  // The two-input prefix keeps the existing load and approach. The
  // completed cut adds travel only from the third action onward.
  const push=84,carry=119;
  const rush=A.motionById('motion.rush'),x=t=>ground.frames[t].player.x;
  equal(rush.code,'M-0004');
  ok(ground.inputs[1].at<push && push<ground.join && ground.contact<carry);
  equal(ground.join,94);
  for(const [t,offset] of [[71,-7],[80,-14],[84,-14],[88,-11],[91,-3],[93,6.488888889]]){
    ok(Math.abs(x(t)-x(follow.at)-offset)<1e-6,'pre-commit stride '+t);
  }
  equal(x(carry)-x(follow.at),2*rush.distance,'double rush measured from the planted root');
  ok(x(ground.contact)-x(ground.inputs[1].at)>30,'advance before blade contact');
  ok(x(ground.join)>x(push)+20 && x(ground.contact)>x(ground.join)+30);
  ok(ground.frames.slice(push+1,carry+1).every(f=>f.player.vx>0),'drive continues through follow-through');
  ok(ground.contact>ground.join && attack.contact<ground.contact);
  const hand=t=>A.performance.hand(ground.frames[t].player,ground.frames[t].sequence);
  const level=ground.frames.slice(ground.join,ground.peak+1).map(f=>hand(f.tick).y);
  ok(Math.max(...level)-Math.min(...level)<6,'low, level crossing');
  equal(attack.frames.length,attack.timeline.length,'basic follow-through moves without a freeze');
  ok(attack.frames[71].player.x<attack.frames[attack.join].player.x &&
    attack.frames[attack.contact].player.x-attack.frames[71].player.x>=20 &&
    attack.frames[attack.contact+9].player.x>attack.frames[attack.contact].player.x,'load, step and carry');
  function weapon(f,tier=4){
    f={...f,sequence:{...f.sequence,metalTier:tier}};
    return record(()=>{
      A.performance.draw(c,f.player,f.sequence);
      for(const front of [false,true])A.arts[f.sequence.id].draw(c,f.player,f,front,()=>true);
    });
  }
  for(const t of [0,14,26,32,40,44,49,54,follow.at]){
    const expected=weapon(form.frames[t]);
    for(const cut of [ground,attack])deepEqual(weapon(cut.frames[t]),expected,'one-handed formation '+t);
  }
  notDeepEqual(weapon(air.frames[follow.at]),weapon(form.frames[follow.at]),'aerial pickup is independent');
  for(const t of [follow.at,87,form.frames.length-1]){
    const held=form.frames[t],start=attack.frames[follow.at];
    deepEqual(held.player,start.player);
    deepEqual(weapon(held),weapon({...start,sequence:{...start.sequence,lightTick:t}}),'held saber '+t);
  }

  // Exercise live tier selection on an ordinary loadout. Compare the blade
  // alone so a change in the player's pose or the HUD cannot pass this test.
  const art=A.arts.metalform,profiles=new Set();
  const painted=calls=>calls.some(([op,alpha])=>paint.has(op) && alpha>0);
  for(const tier of [3,4,5]){
    const game=A.create({mapId:'open-lane',config:{guided:true,mode:'free',tier,focus:false,slots:['metalform','attack','dash']}});
    const s=game.state,p=A.projected(s.player);
    equal(game.library,A.skillLibrary);ok(!s.trialId);
    for(const e of [...s.targets])ok(game.remove(e.id));
    const blade=()=>record(()=>{
      for(const front of [false,true])art.drawLive(c,p,s,front,key=>key==='metal-blade');
    });
    const fragments=event=>record(()=>{
      for(const front of [false,true])art.drawBreak(c,A.projected(event),event,s.tick-event.at,front);
    });
    D.apply('metalform',{effects:[]});
    try{
      ok(game.press(0));game.step(50);
      const raised=blade();
      ok(painted(raised),'missing raised K'+tier+' blade');
      profiles.add(JSON.stringify(raised));
      game.step(11);ok(game.press(0));game.step(28);
      ok(painted(blade()),'blade must reach the stab');
      game.step();
      const q=s.sequence,event=s.saberBreak;
      ok(q.dismiss && q.t===28 && event.manual);
      notDeepEqual(A.performance.frame(p,q).q,A.performance.frame(p,{...q,variant:0}).q,
        'dismissal must have its own pose');
      ok(!painted(blade()),'dismissal still paints a second blade after the break');
      game.step(6);ok(painted(fragments(event)),'missing stab fragments');
      game.step(4);ok(game.press(0));game.step(61);
      game.step(s.saber.until-s.tick+6);
      ok(!s.saber && !s.saberBreak.manual && painted(fragments(s.saberBreak)),'missing expiry fragments');
    }finally{D.apply('metalform',null);}
  }
  equal(profiles.size,3,'K3, K4 and K5 must draw distinct blade profiles');
}
if(!incomplete.has('metal'))checkMetal();

function checkCinder(){
  const main=A.sequence.cut('cinder'),hop=A.sequence.cut('cinderjump'),coat=A.sequence.cut('cindercoat');
  const turn=main.inputs[2].at,at=main.contact,pose=f=>record(()=>A.performance.draw(c,f.player,f.sequence));
  equal(coat.contact,-1);equal(hop.contact,-1);
  equal(A.arts.cinderjump.followUp.id,'cinder');
  equal(A.arts.cinderjump.followUp.at,turn);
  for(let t=0;t<=turn;t++){
    deepEqual(main.frames[t].player,hop.frames[t].player);
    deepEqual(pose(main.frames[t]),pose(hop.frames[t]));
    if(t<=main.inputs[1].at)deepEqual(pose(main.frames[t]),pose(coat.frames[t]));
  }
  ok(main.frames[turn].player.vx>0 && main.frames[main.join].player.vx<0,'air step reverses travel');
  ok(main.frames[main.join].player.z>0 && main.frames.at(-1).player.x<main.frames[0].player.x);
  ok(hop.frames.at(-1).player.x>hop.frames[0].player.x && hop.frames.at(-1).player.z===0);
  const paints=(id,t,layer)=>{
    const f=(id==='cinder'?main:hop).frames[t];
    return record(()=>{for(const front of [false,true])
      A.arts[id].draw(c,f.player,f,front,key=>key===layer);}).some(([op])=>paint.has(op));
  };
  ok(paints('cinder',main.join,'cinder-pressure') && paints('cinder',main.join,'cinder-palm'));
  ok(!paints('cinder',at,'cinder-palm') && paints('cinder',at,'cinder-kite'));
  ok(!paints('cinderjump',at,'cinder-kite') && paints('cinderjump',at,'cinder-palm'));
  ok(!paints('cinder',at-1,'cinder-break') && paints('cinder',at,'cinder-break'));
  for(let dt=1;dt<=A.arts.cinder.study.hold+1;dt++)
    ok(paints('cinder',at+dt,'cinder-break'),'missing target ignition at '+(at+dt));
  ok(paints('cinder',at+60,'cinder-break') && !paints('cinder',main.frames.length-1,'cinder-break'));
}
if(!incomplete.has('cinder'))checkCinder();

function check(art){
  const {id,element,kind,tier,study:s,layers}=art;
  const original=wanted.includes(id);
  if(original){
    equal(owners.get(id),'samples/'+(art.parent||id)+'.js');
    equal(element,mains[art.parent||id]);
    equal(art.parent,children[id]?.parent);
  }
  if(art.parent){
    const parent=A.arts[art.parent];
    equal(owners.get(id),owners.get(art.parent),id+' linked source');
    equal(element,parent.element);
    if(original)equal(kind,children[id].keys.length===1?'single':'combo');
    equal(art.ready,parent.ready);
    ok(s!==parent.study && layers!==parent.layers);
    // A required opener or a shorter prefix must be usable at its parent's tier.
    // A sibling with a different physical input can have a higher gate of its own.
    if(tier>parent.tier){
      equal(kind,'combo',id+' higher-tier dependency');
      const spec=children[id];
      ok(spec?.keys.some(key=>spec.slotOverrides?.[key] &&
        physical[spec.slotOverrides[key]]!==physical[slots[art.parent][key-1]]),
        id+' must be an independent physical route');
      equal(inspect(id).status,'complete',id+' alternate input contract');
    }
  }
  ok(['combo','single'].includes(kind) && Number.isInteger(tier) && tier>=(original?1:0) && tier<=5,id);
  ok(Number.isSafeInteger(art.ready) && (art.ready===0 || art.ready>=1e12),id+' readiness');
  for(const field of ['title','idea','scale','poseNote'])ok(art[field]?.trim(),id+' '+field);
  const {join,contact,peak,end,hold}=s;
  ok([join,peak,end,hold].every(n=>Number.isInteger(n)&&n>=0) && Number.isInteger(contact),id+' timing');
  if(contact===-1){
    deepEqual([join,hold,s.response],[0,0,null],id+' non-striking setup');
    ok(peak>0 && peak<end);
  }else ok(join<=contact && contact<=peak && peak<end,id+' release order');
  if(id==='metalform')equal(contact,-1);
  if(original)ok(!('strike' in s || 'air' in s || 'dash' in s) && !s.dust.length,id+' must own its effects');
  else if(s.strike){
    ok(A.outcomeById(s.strike)?.hit,id+' needs a catalog contact');
    ok(Number.isInteger(s.fade) && contact>=0 && s.fade>contact && s.fade<=end,id+' strike fade');
  }
  if(s.focus){
    const timing=s.focus.slice(0,4);
    ok(timing.length===4 && timing.every((n,i)=>n>=0 && n<=end && (!i||n>=timing[i-1])),id+' focus');
  }
  for(const keys of [s.beats,s.x,s.z]){
    equal(keys[0][0],0);
    ok(keys.every(([at],i)=>Number.isInteger(at) && at<=end && (!i || at>keys[i-1][0])),id+' track order');
  }
  ok(s.inputs.length<=3 && (kind==='single'?s.inputs.length===1:s.inputs.length>=2));
  ok(s.inputs.every(([k,label,t],i)=>[1,2,3].includes(k) && label && Number.isInteger(t) &&
    t<=end && (i?t>s.inputs[i-1][2]:t===0)),id+' inputs');
  const cut=A.sequence.cut(id),off=A.sequence.cut(id,{focus:false}),{frames,timeline,config}=cut;
  // Flank hits can precede the centre dummy, even on a cut with hitstop.
  // Test the anchored footprints in time order, independently of art.react.
  const zones=art.plan?.contact?.zones, mark=frames[0].targets[0];
  let centreContact=contact;
  if(zones?.length){
    const overlap=[...zones].sort((a,b)=>a.at-b.at).find(z=>{
      const p=frames[z.anchor].player;
      return A.street.touches({...z,x:p.x+z.along,y:p.y+z.side,dx:1,dy:0},mark);
    });
    ok(overlap,id+' sweep never reaches the rehearsal dummy');
    centreContact=overlap.at;
  }
  const clean=JSON.stringify(cut);
  if(!partial || art.ready>0){
    const review=A.rehearsal(id,{focus:false});
    ok(review && JSON.stringify(review)===JSON.stringify(off),id+' review binding');
  }
  deepEqual([cut.join,cut.contact,cut.peak,frames.length],[join,contact,peak,end+1]);
  deepEqual(Array.from(cut.inputs,i=>[i.key,i.label,i.at]),Array.from(s.inputs,i=>[...i]));
  const triple=s.inputs.length===3;
  const [from,to]=triple && s.decisionSpan || [0,0];
  if(to)ok(from>=s.inputs[1][2] && to<=s.inputs[2][2],id+' final decision span');
  const extra=to ? Math.max(0,config.window-(to-from)) : 0;
  if(extra){
    deepEqual(timeline.slice(0,from),off.timeline.slice(0,from));
    deepEqual(timeline.slice(to+extra),off.timeline.slice(to));
    for(let i=0;i<config.window;i++)equal(timeline[from+i],from+Math.floor(i*(to-from)/config.window));
  }else deepEqual(timeline,off.timeline);
  equal(timeline.length,frames.length+hold+extra);
  const draw=f=>A.draw(canvas,{state:f,config,reviewId:id});
  function pose(t){
    const trace=record(()=>A.performance.draw(c,{x:0,y:0,z:0},frames[t].sequence));
    // Cubic interpolation can round the last guard key by ~1e-15 px.
    // Preserve exact comparisons for every original choreography.
    return original?trace:trace.map(call=>call.map(v=>typeof v==='number'?Math.round(v*1e9)/1e9:v));
  }
  if(id==='metalform')deepEqual(pose(art.followUp.at),pose(end),'single holds its armed guard');
  else deepEqual(pose(0),pose(end),id+' guard recovery');
  // In a planted cast the body is already free at the effect peak.
  // Check the actual throw and make sure it never calls for a second pose.
  if(art.plan?.contact?.detached && s.recoverAt<contact){
    notDeepEqual(pose(0),pose(s.recoverAt),id+' static throw');
    deepEqual(pose(0),pose(peak),id+' forced gesture after releasing the throw');
  }else notDeepEqual(pose(0),pose(peak),id+' static pose');
  if(id==='briar' || id==='briarbind')checkBriar(id,cut,off,pose);
  const rate=Math.min(...frames.map(f=>f.sequence.worldRate));
  ok(rate>0 && rate<=1);
  if(!triple){
    equal(rate,1,id+' short path must stay at normal speed');
    deepEqual(frames,off.frames,id+' short path changed with focus');
  }else if(original)ok(rate<1,id+' missing last-key decision');
  equal(frames[0].player.vx,0,id+' initial mark');
  for(const [t,f] of frames.entries()){
    const {player:p,sequence:q,targets:[target]}=f,normal=off.frames[t];
    equal(q.id,id);equal(q.t,t);equal(q.contact,contact);equal(q.peak,peak);ok(q.phase);
    equal(off.timeline[t+(contact>=0 && t>contact?hold:0)],t);
    equal(f.action,null);equal(f.shape,null);equal(f.fx.length,0);
    equal(normal.sequence.worldTick,t);equal(normal.sequence.worldRate,1);
    deepEqual(p,normal.player);
    if(!triple || t<s.inputs[1][2] || t>=s.inputs[2][2])equal(q.worldRate,1,id+' unexpected focus at '+t);
    if(to){
      equal(q.worldTick,t);
      equal(q.worldRate,t>=from && t<to ? (to-from)/(to-from+extra) : 1);
    }else ok(Math.abs(q.worldTick-(t?frames[t-1].sequence.worldTick+q.worldRate:0))<1e-8);
    const bounds=D.reviewFrame(id);
    ok(q.worldRate>0 && q.worldRate<=1 && p.z>=0);
    ok(p.x>=bounds.x && p.x<bounds.x+bounds.width,id+' outside its rehearsal crop at '+t);
    if(id==='vault')ok(target.x-target.r>=bounds.x && target.x+target.r<=bounds.x+bounds.width,
      'vault target outside its rehearsal crop at '+t);
    const hand=A.performance.hand(p,q);
    ok(Number.isFinite(hand.x) && Number.isFinite(hand.y),id+' palm '+t);
    if(contact<0 || t<centreContact)deepEqual([target.x,target.y,target.z,target.flash],[458,232,0,0]);
    if(contact<0)deepEqual(target,frames[0].targets[0],id+' setup moved the dummy');
    if(t===centreContact)ok(target.flash>0,id+' missing contact');
    // Check the mantle alone in stage coordinates. The peak of the flame
    // can occur after the body starts descending, on either jump branch.
    if((id==='cinderjump' || id==='cinder') && p.z>0){
      const crop=D.reviewFrame(id);
      const mantle=record(()=>{
        for(const front of [false,true])art.draw(c,p,f,front,key=>key==='cinder-palm');
      });
      for(const [op,,x,y,w,h] of mantle)if(op==='rect' || op==='fillRect')
        ok(x>=crop.x && x+w<=crop.x+crop.width && y>=crop.y && y+h<=crop.y+crop.height,
          id+' flame outside rehearsal at tick '+t+' ('+x+', '+y+')');
    }
    draw(f);equal(stack.length,0);frameCount++;
  }
  if(contact>=0)ok(timeline.slice(contact+extra,contact+extra+hold+1).every(n=>n===contact));
  equal(frames[end].player.z,0);
  if(id==='metalcut'||id==='metalstrike')ok(frames.every(f=>f.player.z===0),'grounded cut');
  if(id==='thunder'){
    equal(tier,5);
    ok(frames.some(f=>f.player.z>0 && f.player.vx>0),'forward airborne travel');
  }
  if(original)ok(layers.length>=3 && layers.length<=8);
  else ok(layers.length,id+' needs an inspectable layer');
  equal(new Set(layers.map(l=>l.id)).size,layers.length);
  deepEqual(D.layers(id),layers);
  const initial=D.read(id);
  deepEqual(initial.effects,layers.map(l=>l.id));
  const full=record(()=>draw(frames[peak]));
  for(const layer of layers){
    const f=frames[layer.at];
    ok(layer.id && layer.name && Number.isInteger(layer.at) && f,id+' solo beat');
    D.apply(id,{effects:[]});
    const bare=record(()=>draw(f));
    marks=0;
    for(const front of [false,true])art.draw(c,f.player,f,front,()=>false);
    equal(stack.length,0);equal(marks,0,id+' disabled layer leak');
    equal(D.apply(id,{effects:['unknown',layer.id]}).effects.join(),layer.id);
    marks=0;
    for(const front of [false,true])D.studyPass(c,f.player,f,front);
    equal(stack.length,0);ok(marks>0,id+' invisible '+layer.id);
    notDeepEqual(record(()=>draw(f)),bare,id+' missing '+layer.id+' in scene');
    layerCount++;
  }
  deepEqual(D.apply(id,null),initial);
  deepEqual(record(()=>draw(frames[peak])),full,id+' seek changed the peak');
  ok(clean===JSON.stringify(cut),id+' mutated a frame');
}
for(const id of installed){equal(id,A.arts[id].id);check(A.arts[id]);}
ok(catalog===JSON.stringify(A.catalog),'street catalog changed');
ok(baseline===snapshot(),'street state, configuration or recording changed');
deepEqual(writes,[]);
console.log('Arena visual studies:',frameCount,'frames,',layerCount,'solos,',approved.length,'approved. Pending mains:',
  queue.filter(id=>!incomplete.has(id) && inspect(id).status==='complete').join(', ')||'none');
if(missing.length)console.log('Draft or absent:',missing.join(', '));
