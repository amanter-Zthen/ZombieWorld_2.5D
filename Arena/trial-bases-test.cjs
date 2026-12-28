// node Arena/trial-bases-test.cjs · private draft imports, admission and grounded contact data.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {loadArena,moves}=require('../tools/guide.cjs'),{batch}=require('../tools/production.cjs');
const base='fixture-base',pair='fixture-pair',chain='fixture-chain';
const row={id:base,title:'试掌',tier:2,element:'E-04',source:'fixture-base',extras:['catalog'],
  kind:'single',path:[base],street:[base,'rush','jump'],
  abilities:[{id:base,name:'试掌',tier:2,description:'独立出掌'}]};
const recipe={id:pair,title:'试演二式',tier:3,element:'E-04',source:'fixture-pair',extras:['catalog','fixture-base'],
  kind:'combo',path:['dash',base],street:['start',base,'jump']};

function register(A){
  const base='fixture-base',label='试掌';
  for(const [i,id] of ['fixture-base','fixture-pair','fixture-chain'].entries()){
    const path=[['fixture-base'],['dash',base],['dash','attack',base]][i];
    const contact=i===2?78:32,end=contact+34,release=contact+14,join=contact-5;
    const zone={shape:'lane',at:contact,until:contact+2,anchor:contact-2,along:0,side:0,width:9,reach:40,group:1};
    const zones=[zone,{...zone,side:3}];
    const tier=i?3:2,element='E-04';
    const plan={id,element,tier,path,delivery:'strike',aim:'manual',commit:join,
      contact:{at:contact,strike:'punch',zones},release,tail:end,stops:path.slice(1).map((_,j)=>path.slice(0,j+1)),
      ...(i?{trialBases:[base]}:{})};
    const inputSources=path.map((key,j)=>({key:j+1,detail:'起手与收束',
      ...(key===base ? i?{ability:base}:{single:base,tier} : {branch:key==='dash'?'rush':'punch'})}));
    A.arts[id]={id,title:[label,'试演二式','试演三式'][i],tier,element,kind:i?'combo':'single',
      source:'Arena/samples/'+id+'.js',ready:1900000000000+i,plan,inputSources,
      study:{inputs:path.map((key,j)=>[j+1,key===base?label:key==='dash'?'位移':'攻击',[0,20,52][j]]),
        x:[[0,360],[end,360]],z:[[0,0],[end,0]],beats:[[0,'起手'],[contact,'落掌'],[end,'收势']],
        join,contact,peak:contact+1,hold:0,fade:contact+10,recoverAt:release,end,strike:'punch',
        response:{push:2,span:10,lift:0,hang:0},tint:'#fa0'},
      layers:[{id:'hand',name:'掌',at:contact}],poses:h=>[h.ready(0),h.push(contact),h.ready(end)],draw(){}};
  }
}
function load(approvals=[],edit=''){
  return loadArena({partial:true,read(file){
    const code=fs.readFileSync(path.join(__dirname,file),'utf8');
    if(file==='content/library/approved.js')return code+'\nArena.approvedSkills.push(...'+JSON.stringify(approvals)+');';
    if(file==='samples/performance.js')return '('+register+')(Arena);\n'+edit+'\n'+code;
    return code;
  }});
}

const A=load(),ordinary=A.skillLibrary,host=A.create({mapId:'city-07'});
assert(!A.libraryError,A.libraryError);
const snapshot=()=>JSON.stringify([host.state,host.config,host.tape(),A.artLibrary,ordinary.abilities,ordinary.combos]);
const before=snapshot(),arts=A.arts,solo=arts[base],main=arts[pair],plan=main.plan;
const propose=patch=>A.authoring.inspect({...plan,id:'fixture-next',...patch});
assert(propose().ok);
assert(!ordinary.ability(base) && !ordinary.combo(pair));
const group=A.trials.prepare(pair),single=A.trials.prepare(base);
assert(group.ok && single.ok,group.errors.join(' / '));
assert.equal(group.library.ability(base),single.library.ability(base));
assert.equal(group.library.ability(base).tier,2);
assert(!single.library.combo(pair) && !group.library.combo(chain));
const performance=A.performance;
let samples=0;
A.performance={...performance,frame(p,q){if(q.id===base)samples++;return performance.frame(p,q);}};
const page=A.trials.batch({order:[chain,pair,base]});
A.performance=performance;
assert(page.items.every(item=>!item.errors.length));
assert.equal(samples,1,'a shared single is checked once per review pass');
for(const check of [A.artInputs.inspect,A.artInputs.inspectCut]){
  const input=check(pair);
  assert.equal(input.status,'complete');
  assert.equal(input.rows[1].label,solo.title);
  assert.match(input.rows[1].source,/fixture-base.*K2.*待审核单招/);
}
const entry=moves(A).find(m=>m.id===pair);
assert.equal(entry.inputs[1],solo.title);
assert.match(entry.bindings[1],/fixture-base/);
const checked=batch(A,[chain,pair,base,'--check'],host);
assert(checked.ok,JSON.stringify(checked.items.map(i=>i.errors)));
assert.deepEqual(Array.from(checked.items,i=>i.branchId),[chain,pair,base]);
assert.deepEqual(Array.from(checked.items[0].checks.standard.cues,c=>c.rate<1),[false,true]);
assert(checked.items[0].checks.drop && checked.items[1].checks.remap);

// The base keeps its own rank and inputs even inside the higher-tier kit.
const {game,dispose}=A.createTrial(host,group),s=game.state;
for(const t of [...s.targets])assert(game.remove(t.id));
const mark=game.place(s.player.x+30,s.player.y);
game.configure({tier:2,slots:['jump','dash',base]});
assert(game.gate(base).ok && !game.gate('skill.'+pair).ok);
assert(game.press(2));game.step(5);
game.configure({slots:['jump','dash',null]});
assert(!s.practiceCast && !s.sequence && !game.press(2));
game.configure({slots:[base,'attack','dash']});
assert(game.press(0));game.step(33);
assert.equal(s.sequence.id,base);
assert(s.sequence.trial && s.shapes.length===2);
assert.deepEqual(Array.from(s.sequence.hits,h=>[h.group,h.targetId]),[[1,mark]]);
game.step(80);
assert.equal(s.hits,1);
assert(!s.shapes && !s.practiceCast);
game.configure({tier:3,slots:['jump',base,'dash']});
assert(game.gate('skill.'+pair).ok && game.press(2) && game.press(1));
game.step(30);assert.equal(s.sequence.id,pair);
assert.throws(()=>A.validateTape(game.tape()));
dispose();
assert.equal(snapshot(),before);

// Earlier successful resolution is never authority for the next click.
for(const bad of [undefined,{ready:0},{parent:'other'},{kind:'combo'},{layers:[]},{tier:4},
    {plan:{...solo.plan,release:0}},{plan:{...solo.plan,trialBases:[pair]}}]){
  if(!bad)delete arts[base];else arts[base]={...solo,...bad};
  const denied=A.trials.prepare(pair);
  assert(!denied.ok && !denied.library && !A.trials.library(pair));
  assert(denied.errors.some(e=>e.includes(base)),denied.errors.join());
  assert(!propose().ok && !batch(A,[pair,'--check']).ok);
  assert.equal(A.artInputs.inspect(pair).status,'invalid');
}
arts[base]=solo;
assert(A.trials.prepare(pair).ok);
for(const trialBases of [undefined,[],[base,base],base,[pair],['dash'],['other'],[base,'other']]){
  assert(!propose({trialBases}).ok);
  main.plan={...plan,trialBases};
  assert(!A.trials.prepare(pair).ok);
}
main.plan=plan;
assert(!propose({tier:1}).ok && !propose({element:'E-01'}).ok);

// A decision on the combo cannot admit a missing prerequisite. When
// the base is admitted first its ordinary row wins without a source edit.
const blocked=load([recipe]);
assert(!blocked.skillLibrary.combo(pair) && !blocked.skillLibrary.ability(base));
assert(blocked.skillLibrary.errors.some(e=>e.includes(base)));
const prior=load([row]),chosen=prior.trials.prepare(pair);
assert(chosen.ok && !prior.trials.prepare(base).ok);
assert.equal(chosen.library.ability(base),prior.skillLibrary.ability(base));
assert.doesNotMatch(prior.artInputs.inspect(pair).rows[1].source,/待审核/);
delete prior.arts[base];
assert(!prior.trials.prepare(pair).ok);
assert(!prior.authoring.inspect({...plan,id:'fixture-next'}).ok);
assert.equal(prior.artInputs.inspectCut(pair).status,'invalid');
const both=load([recipe,row]);
assert(!both.libraryError && both.skillLibrary.combo(pair) && !both.trials.prepare(pair).ok);
assert(batch(both,[pair,base,'--approved','--check']).ok);
const report=both.authoring.inspect(pair);
assert(report.ok,report.errors.join(' / '));
report.plan.contact.zones[0].group=9;
assert.equal(both.arts[pair].plan.contact.zones[0].group,1);
delete both.arts[base];
assert.equal(both.artInputs.inspect(pair).status,'invalid');

// Plain plan checks and registration use the same inclusive windows.
const [z]=plan.contact.zones;
const contact=zones=>({...plan.contact,zones});
for(const zones of [[],null,[null],new Array(1),[{...z,shape:'unknown'}],[{...z,width:0}],
    [{...z,reach:Infinity}],[{...z,side:NaN}],[{...z,along:1e99}],[{...z,group:0}],
    [{...z,at:z.at+1}],[{...z,anchor:z.at+1}],[{...z,until:z.at-1}],[{...z,until:plan.release}],
    [{...z,response:{push:2}}],[{...z,response:{...main.study.response,hang:-1}}],
    [z,{...z,group:2}],[{...z,response:main.study.response},{...z,response:{...main.study.response,push:3}}]]){
  assert(!propose({contact:contact(zones)}).ok);
  main.plan={...plan,contact:contact(zones)};
  assert(!A.trials.prepare(pair).ok);
}
const {width,...disc}=z;
const distinct=[{...disc,shape:'disc'},{...disc,shape:'arc',angle:50,group:2,at:z.until+1,until:z.until+4}];
assert(propose({contact:contact(distinct)}).ok);
main.plan={...plan,contact:contact(distinct)};
assert(A.trials.prepare(pair).ok);
main.plan={...plan,contact:contact([{...z,until:main.study.fade}])};
assert(!A.trials.prepare(pair).ok);
const badClock=load([row,recipe],"Arena.arts['fixture-pair'].plan.contact.zones[0].until=42;");
assert(!badClock.skillLibrary.combo(pair) && badClock.skillLibrary.ability(base));
assert(badClock.skillLibrary.errors.some(e=>e.includes('判定区')));

// The second cue spends the opener on a grounded rush. Only the final
// cue may anchor the separate hit, even when the press was buffered.
const rush=load(),cut=rush.arts[chain],source=rush.arts[base],opener=rush.arts.thunderseed;
for(const a of [cut,source])a.element=a.plan.element=opener.element;
cut.plan.path=['thunderseed','dash',base];
cut.plan.stops=[['thunderseed'],['thunderseed','dash']];
cut.inputSources[0]={key:1,ability:'thunderseed',detail:'聚雷'};
cut.inputSources[1]={key:2,branch:'rush',detail:'横冲'};
const track=cut.study;
track.inputs=[[1,opener.title,0],[2,'位移',40],[3,source.title,60]];
track.x=[[0,360],[40,357],[60,420],[track.end,420]];
track.surge={along:30,width:23};
const ready=()=>rush.trials.prepare(chain);
assert(ready().ok,ready().errors.join(' / '));
for(const surge of [null,{along:30,width:0},{along:Infinity,width:23},{along:30,width:23,run:true}]){
  track.surge=surge;
  assert(!ready().ok);
}
track.surge={along:30,width:23};
track.inputs[1][2]=opener.study.join+1;
assert(!ready().ok);
track.inputs[1][2]=40;
cut.plan.contact.zones[0].anchor=59;
assert(!ready().ok);
cut.plan.contact.zones[0].anchor=60;
assert(ready().ok);
track.x.at(-1)[1]++;
assert(!ready().ok);
track.x.at(-1)[1]--;
track.z=[[0,0],[40,0,1],[60,0],[track.end,0]];
assert(!ready().ok);
track.z=[[0,0],[50,1],[60,0],[track.end,0]];
assert(!ready().ok);
assert.equal(snapshot(),before);
console.log('Arena trial bases passed · opt-in imports, K2 remapping, dropped cues, dependency removal, admission isolation and zone validation.');
