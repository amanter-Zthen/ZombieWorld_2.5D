// node Arena/handback-data-test.cjs · isolated three-element routes and their second single.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {loadArena}=require('../tools/guide.cjs');
const {batch}=require('../tools/production.cjs');
const keys=['fixture-point','fixture-line','fixture-plane'],id='fixture-volley',middle=keys[1];
const singles=keys.map((key,i)=>({id:key,title:key,tier:i+2,element:'E-01',source:key,extras:['catalog'],
  kind:'single',path:[key],street:[key,'rush','jump'],
  abilities:[{id:key,name:key,tier:i+2,description:'试演单招'}]}));
const combo={id,title:id,tier:5,element:'E-01',source:id,extras:['catalog',...keys],
  kind:'combo',path:keys,street:keys};

// In the second single the contact is at 32. In the combo the third cue
// is at 44 and the first contact is at 56. These are independent clocks.
function register(A,rows){
  for(const [i,{id,element,tier,path,kind,title}] of rows.entries()){
    const full=kind==='combo',at=full?56:32,end=at+28,join=at-6,release=at+10;
    const plan={id,element,tier,path,delivery:'strike',aim:'manual',commit:join,release,tail:end,
      contact:{at,strike:'punch'},stops:path.slice(1).map((_,j)=>path.slice(0,j+1)),
      ...(full?{trialBases:path.slice()}:{})};
    A.arts[id]={id,title,kind,tier,element,ready:1900000000000+i,plan,
      inputSources:path.map((key,j)=>({key:j+1,detail:'独立出掌',...(full?{ability:key}:{single:key,tier})})),
      study:{inputs:path.map((key,j)=>[j+1,key,[0,20,44][j]]),beats:[[0,'起手'],[at,'落掌'],[end,'收势']],
        x:[[0,360],[end,360]],z:[[0,0],[end,0]],contact:at,peak:at+1,join,end,hold:0,fade:at+8,
        recoverAt:release,strike:'punch',response:{push:2,span:10,lift:0,hang:0},
        ...(full?{handback:{at:18}}:{})},
      layers:[{id:'hand',name:'掌',at}],poses:h=>[h.ready(0),h.push(at),h.ready(end)],draw(){}};
  }
}
function load(approvals=[],edit=''){
  return loadArena({partial:true,read(file){
    const source=fs.readFileSync(path.join(__dirname,file),'utf8');
    if(file==='content/library/approved.js')return source+'\nArena.approvedSkills.push(...'+JSON.stringify(approvals)+');';
    if(file==='samples/performance.js')return '('+register+')(Arena,'+JSON.stringify([...singles,combo])+');\n'+edit+'\n'+source;
    return source;
  }});
}

const A=load(),art=A.arts[id],second=A.arts[middle],study=art.study;
const draft=()=>A.trials.prepare(id);
const proposal=handback=>A.authoring.inspect({...art.plan,id:'fixture-new',handback});
const original=JSON.stringify(A.skillLibrary);
assert(!A.libraryError,A.libraryError);
assert(draft().ok,draft().errors.join(' / '));
for(const at of [1,18,31]){
  study.handback={at};
  assert(draft().ok && proposal({at}).ok);
}
for(const value of [undefined,null,[],{},0,1,{at:0},{at:-1},{at:2.5},{at:'1'},{at:NaN},{at:Infinity},
    {at:32},{at:40},{at:18,other:true},Object.create({at:1}),{get at(){throw Error('read getter');}}]){
  study.handback=value;
  const result=draft();
  assert(!result.ok && !result.library && !A.trials.library(id),'invalid handback admitted');
  assert.match(result.errors.join(' '),/回接/);
  assert(!proposal(value).ok);
}
study.handback={at:18};
art.plan.handback={at:19};
assert(!draft().ok);
art.plan.handback={at:18};
delete study.handback;
assert(!draft().ok,'a plan cannot stand in for a live clock');
delete art.plan.handback;
study.handback={at:18};

// A previously successful lookup must not authorize a removed or damaged single.
for(const replacement of [undefined,{ready:0},{layers:[]},{kind:'combo'},{parent:id},
    {study:{...second.study,inputs:[[1,middle,0],[2,middle,1]]}},{study:{...second.study,strike:'jump'}},
    {study:{...second.study,dash:[20,40]}},{trialPoses:h=>[h.ready(0)]}]){
  if(replacement)A.arts[middle]={...second,...replacement};else delete A.arts[middle];
  assert(!draft().ok && !proposal({at:18}).ok);
}
A.arts[middle]=second;
assert(draft().ok && !A.skillLibrary.combo(id));
assert.equal(JSON.stringify(A.skillLibrary),original);

// Importing an ordinary single still requires a stand-alone strike. A
// finish-only projection may point into the middle of a different combo.
const admitted=[combo,...singles],B=load(admitted);
// The production check must actually observe the handback and contact tick.
// A silent return to neutral would also avoid the full combo's cooldown.
for(const [runtime,terms] of [[A,[]],[B,['--approved']]]){
  const args=[...terms,id,'--check'];
  const result=batch(runtime,args);
  assert(result.ok,result.items[0].errors.join('/'));
  const changed=Object.create(runtime);
  changed.sequence={...runtime.sequence,studyFor(key){
    const s=runtime.sequence.studyFor(key);
    return key===id?{...s,handback:{at:1}}:s;
  }};
  assert.match(batch(changed,args).items[0].errors.join('/'),/回接第二招/);
}
assert(!B.libraryError,B.libraryError);
assert(B.skillLibrary.combo(id) && B.authoring.inspect(id).ok);
const inspect=B.authoring.template(id);
assert.equal(inspect.handback.at,18);
inspect.handback.at=32;
assert(!B.authoring.inspect(inspect).ok);
assert.equal(B.arts[id].study.handback.at,18);
for(const invalid of [{finish:true},{studyId:keys[0]},{delivery:'bind'},{airStep:true},{state:'held'}]){
  const resolve=key=>key===middle?{...B.skillLibrary.ability(key),...invalid}:B.skillLibrary.ability(key);
  assert.match(B.authoring.checkCut(B.skillLibrary.combo(id),B.arts[id],resolve),/回接/);
}
for(const path of [['dash',middle,keys[2]],[keys[0],'attack',keys[2]],[keys[0],middle,'jump'],[keys[0],middle]]){
  const plan=B.authoring.template({...B.arts[id].plan,id:'fixture-short',trialBases:undefined,
    path,stops:undefined,handback:{at:1}});
  assert.match(B.authoring.inspect(plan).errors.join(' '),/回接/);
}

// Unplanned legacy mixed paths remain playable. Omitting the plan cannot
// silently let a new all-element branch consume two keys without a result.
for(const edit of ['delete a.study.handback','a.study.handback.at=32','delete a.plan','delete a.plan;delete a.study.handback']){
  const change="(a=>{"+edit+"})(Arena.arts['"+id+"']);";
  const preview=load(singles,change),live=load(admitted,change);
  assert(!preview.trials.prepare(id).ok && !live.skillLibrary.combo(id),edit);
  assert(live.skillLibrary.errors.some(e=>e.includes(id) && /回接/.test(e)),edit);
  assert.deepEqual(Array.from(live.skillLibrary.combos,c=>c.id),Array.from(A.skillLibrary.combos,c=>c.id));
  assert(keys.every(k=>live.skillLibrary.ability(k)));
}
console.log('Arena handback data passed independent clocks, malformed and missing inputs, private trials and ordinary admission.');
