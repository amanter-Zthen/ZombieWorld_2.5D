// node Arena/cover-policy-test.cjs · isolated terrain policies, interceptions and pursuit.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {loadArena}=require('../tools/guide.cjs');
const layouts='fixture-layouts',line='fixture-lane',legacy='fixture-legacy';
const rows=[layouts,line,legacy].map(id=>({id,title:id,tier:2,element:'E-05',source:id,extras:['catalog'],
  kind:'single',path:[id],street:[id,'rush','jump'],abilities:[{id,name:id,tier:2,description:'试演单招'}]}));
const chase='fixture-pursuit';
rows.push({id:chase,title:chase,tier:3,element:'E-08',source:chase,extras:['catalog'],
  kind:'combo',path:['dash','attack','jump'],street:['rush','punch','jump']});

function install(A,rows){
  for(const [i,{id,element,tier,path,kind,title}] of rows.entries()){
    if(kind==='combo'){
      const lane={shape:'lane',at:45,until:48,anchor:45,along:0,side:0,reach:34,width:12,group:1};
      const zones=[{...lane,side:-8},{...lane,side:8},{...lane,at:64,until:67,anchor:64,group:2}];
      const stride=x=>[[0,360],[38,360],[45,369],[64,x],[86,x]],strides=[stride(380),stride(384)];
      const poses=h=>[h.ready(0),h.push(45),h.push(64),h.ready(86)];
      A.arts[id]={id,kind,title,element,tier,ready:1900000000000+i,poses,variantPoses:[poses,poses],
        inputSources:['rush','punch','jump'].map((branch,j)=>({key:j+1,branch,detail:'追击'})),
        study:{inputs:[[1,'位移',0],[2,'攻击',20],[3,'跳跃',38]],beats:[[0,'起手'],[45,'出拳'],[86,'收势']],
          x:strides[0],strides,pursuit:{gap:24,cap:8},z:[[0,0],[86,0]],strike:'punch',
          join:38,contact:45,peak:64,fade:69,hold:0,recoverAt:72,end:86,response:{push:8,span:10,lift:0,hang:0}},
        plan:{id,tier,element,path,delivery:'strike',aim:'manual',commit:38,release:72,tail:86,
          contact:{at:45,strike:'punch',zones},stops:[['dash'],['dash','attack']]},
        layers:[{id:'step',name:'追击',at:45}],draw(){}};
      continue;
    }
    const disc={shape:'disc',at:12,until:12,anchor:12,along:8,side:0,reach:9,group:1};
    const last={...disc,along:56,reach:13,group:2,at:18,until:19};
    const contact={at:12,strike:'slam'};
    if(!i)Object.assign(contact,{zones:[disc],zoneVariants:[[{...disc,side:5}]],cover:'clear-low'});
    if(i===1)Object.assign(contact,{zones:[disc,last,{...last,at:20,until:22}],cover:'solid'});
    const plan={id,tier,element,path,delivery:'strike',aim:i===1?'lane':'manual',contact,
      commit:10,release:28,tail:44,stops:[]};
    const study={inputs:[[1,id,0]],beats:[[0,'起手'],[12,'落脚'],[44,'收势']],x:[[0,360],[44,360]],
      z:[[0,0],[44,0]],strike:'slam',join:10,contact:12,peak:20,fade:26,hold:0,recoverAt:28,end:44,
      response:{push:2,span:10,lift:0,hang:0}};
    if(i===1)study.intercept={group:2,from:12,width:2};
    A.arts[id]={id,kind,title,element,tier,ready:1900000000000+i,study,plan,
      inputSources:[{key:1,single:id,tier,detail:'试演'}],layers:[{id:'one',name:'落脚',at:12}],
      poses:h=>[h.ready(0),h.push(12),h.ready(44)],draw(){}};
  }
}
function load(admit=false,edit=''){
  return loadArena({partial:true,read(file){
    const source=fs.readFileSync(path.join(__dirname,file),'utf8');
    // The pursuit fixture takes the same input order as vault.
    if(file==='content/library/approved.js')return source+
      '\nArena.approvedSkills=Arena.approvedSkills.filter(row=>row.id!=="vault");'+
      (admit?'Arena.approvedSkills.push(...'+JSON.stringify(rows)+');':'');
    if(file==='samples/performance.js')return '('+install+')(Arena,'+JSON.stringify(rows)+');\n'+edit+'\n'+source;
    return source;
  }});
}
const A=load(),art=A.arts[layouts],plan=art.plan,c=plan.contact,[z]=c.zones;
const proposal=p=>A.authoring.inspect({...p,id:'draft-wall',path:['draft-wall']});
const trial=id=>A.trials.prepare(id);
function check(p,ok){
  art.plan=p;
  const report=proposal(p),result=trial(layouts);
  assert.equal(report.ok,ok,report.errors.join(' / '));
  assert.equal(result.ok,ok,result.errors.join(' / '));
  if(!ok)assert(!result.library && !A.trials.library(layouts));
}
for(const cover of ['solid','clear-low','through']){
  check({...plan,contact:{...c,cover}},true);
  check({...plan,contact:{at:12,strike:'slam',zones:[z],cover}},true);
}
const plain={at:12,strike:'slam'};
check({...plan,contact:plain},true);
check({...plan,contact:{...plain,zones:[z]}},true);
for(const cover of [undefined,null,true,1,{},[],()=>true,'','clearLow','through ','Through','legacy','toString'])
  check({...plan,contact:{...c,cover}},false);
for(const contact of [
  {...plain,cover:'through'},{...c,zones:[]},{...c,zones:undefined},{...c,covre:'solid'},
  {...plain,zones:[z],coverPolicy:'solid'},{...c,zones:[{...z,cover:'solid'}]},
  {...c,zoneVariants:[[{...z,cover:'solid'}]]},{...c,get cover(){throw Error('read getter');}},
  Object.assign(Object.create({cover:'through'}),plain,{zones:[z]}),
  Object.defineProperty({...plain,zones:[z]},'cover',{value:'through'})
])check({...plan,contact},false);
check({...plan,cover:'through'},false);
check({...plan,effect:{cover:'through'}},false);
art.plan=plan;
for(const owner of [art,art.study]){
  owner.cover='through';
  assert(!trial(layouts).ok);
  delete owner.cover;
}
assert(trial(layouts).ok);

// A single interval or adjacent intervals may describe the final group.
// The stamp and the independent pop can have a different footprint.
const pillar=A.arts[line],track=pillar.study,original=pillar.plan,rule=track.intercept;
const [pop,first,last]=original.contact.zones;
function intercept(ok,{zones=[pop,first,last],modifier=rule,contact={},study={},aim='lane'}={}){
  pillar.study={...track,intercept:modifier,...study};
  pillar.plan={...original,aim,contact:{...original.contact,zones,...contact}};
  const result=trial(line);
  assert.equal(result.ok,ok,result.errors.join(' / '));
  if(!ok)assert(!result.library);
}
intercept(true);
intercept(true,{zones:[pop,first],modifier:{...rule,width:0}});
intercept(true,{zones:[{...first,at:12,anchor:8}],modifier:{...rule,from:8,width:1.5}});
for(const modifier of [null,{},[],{...rule,group:1},{...rule,group:0},{...rule,group:3},{...rule,group:'2'},
    {...rule,from:18},{...rule,from:12.5},{...rule,from:-1},{...rule,width:NaN},{...rule,width:Infinity},
    {...rule,width:-1},{...rule,width:'2'},{...rule,chase:true}])intercept(false,{modifier});
for(const other of [{side:1},{along:0},{along:62},{reach:9},{shape:'lane',width:5},{group:3},{anchor:11},
    {at:21},{at:19}])intercept(false,{zones:[pop,first,{...last,...other}]});
for(const along of [0,-5])intercept(false,{zones:[pop,{...first,along}]});
intercept(false,{zones:[pop,{...first,anchor:10}]});
intercept(false,{zones:[pop,{...first,at:12}],modifier:{...rule,from:12}});
intercept(false,{zones:[pop,{...first,anchor:18}],modifier:{...rule,from:18}});
intercept(false,{aim:'manual'});
intercept(false,{contact:{zoneVariants:[[pop,first]]}});
for(const cover of ['clear-low','through'])intercept(false,{contact:{cover}});
intercept(false,{study:{hover:{from:12,until:22,speed:1}}});
intercept(false,{study:{gather:{from:8,radius:52,speed:5}}});
pillar.study=track;
pillar.plan={...original,contact:{...original.contact}};
delete pillar.plan.contact.cover;
assert(!trial(line).ok);
delete pillar.plan;
assert(!trial(line).ok);
pillar.plan=original;
assert(trial(line).ok);

// Two lanes share the first blow. Only a later group supplies a next stride.
const runner=A.arts[chase],footwork=runner.study,route=runner.plan,host=A.create();
const {pursuit:spacing,strides}=footwork,{zones}=route.contact,[left,right,finish]=zones;
function pursuit(ok){
  const result=trial(chase);
  assert.equal(result.ok,ok,result.errors.join(' / '));
  if(ok)assert(result.library.combo(chase));
  else{
    assert(!result.library && !A.trials.library(chase));
    assert.throws(()=>A.createTrial(host,result));
  }
}
const maxGap=Math.max(...A.maps.map(m=>Math.hypot(m.bounds.w,m.bounds.h)));
for(const gap of [.5,23,24,25,maxGap])for(const cap of [0,.5,8]){
  footwork.pursuit={gap,cap};
  pursuit(true);
}
for(const value of [undefined,null,[],{},false,{gap:24},{cap:1},{...spacing,extra:0},
    ...[-1,0,maxGap+1,NaN,Infinity,'24',null].map(gap=>({...spacing,gap})),
    ...[-1,NaN,Infinity,'8',null].map(cap=>({...spacing,cap})),
    Object.create(spacing),{gap:24,get cap(){throw Error('read getter');}}]){
  footwork.pursuit=value;
  pursuit(false);
}
footwork.pursuit=spacing;
for(const bad of [undefined,[],[strides[0]],[strides[0],[[0,360],[86,NaN]]]]){
  footwork.strides=bad;
  pursuit(false);
}
footwork.strides=strides;
runner.element=route.element='E-05';
pursuit(false);
runner.element=route.element='E-08';
for(const bad of [undefined,[],[left,right],[left,{...finish,group:1}],
    [left,right,{...finish,at:48,anchor:48}],[left,{...finish,until:72}]]){
  route.contact.zones=bad;
  pursuit(false);
}
route.contact.zones=zones;
route.contact.zoneVariants=[[left,right]];
pursuit(false);
route.contact.zoneVariants=[[left,{...right,at:49,until:50},finish]];
pursuit(true);
delete route.contact.zoneVariants;
delete route.contact.zones;
pursuit(false);
route.contact.zones=zones;
delete runner.plan;
pursuit(false);
delete footwork.pursuit;
pursuit(true); // Legacy stride records may omit the entire plan.
runner.plan=route;
footwork.pursuit=spacing;
pursuit(true);
const session=A.createTrial(host,trial(chase));
try{assert.deepEqual([...session.game.config.slots],[...route.path]);}
finally{session.dispose();}

// Exported examples and visual revisions retain the exact admitted policy.
const B=load(true);
assert(!B.libraryError,B.libraryError);
assert(B.skillLibrary.combo(chase));
for(const row of [...B.skillLibrary.abilities,...B.skillLibrary.combos]){
  const exported=JSON.parse(JSON.stringify(B.authoring.template(row.id)));
  const report=B.authoring.inspect(exported);
  assert(report.ok,row.id+' '+report.errors.join(' / '));
  if(row.id===layouts){
    assert.equal(exported.contact.cover,'clear-low');
    exported.contact.cover='through';
    assert(!B.authoring.inspect(exported).ok);
    exported.contact.zoneVariants[0][0].side=42;
    assert.equal(B.arts[row.id].plan.contact.zoneVariants[0][0].side,5);
  }else if(row.id===line){
    assert.equal(exported.aim,'lane');
    assert.equal(exported.contact.cover,'solid');
  }else if(row.id===legacy)assert(!Object.hasOwn(exported.contact,'cover'));
}
const water=B.authoring.template('tide');
water.contact.cover='solid';water.contact.zones=[z];
assert(!B.authoring.inspect(water).ok);
const revision=(id,edit)=>({id,revises:layouts,ready:1900000010000,change(base){
  assert.equal(base.plan.contact.cover,'clear-low');
  edit(base);
  return {drawLive(){}};
}});
B.revisions=[revision('wall-visual',()=>{}),revision('wall-change',a=>{a.plan.contact.cover='through';}),
  revision('wall-strip',a=>{delete a.plan.contact.cover;}),revision('wall-remove',a=>{delete a.plan;})];
for(const {id} of B.revisions)assert.equal(B.trials.prepare(id).ok,id==='wall-visual',id);
assert.equal(B.arts[layouts].plan.contact.cover,'clear-low');

// A broken declaration with or without a plan cannot poison its siblings.
for(const edit of ["a.plan.contact.cover='thru'","delete a.plan.contact.zones",
    "delete a.plan; a.study.cover='through'","a.plan.cover='solid'"]){
  const C=load(true,"(a=>{"+edit+"})(Arena.arts['"+layouts+"']);");
  assert(!C.skillLibrary.ability(layouts) && C.skillLibrary.errors.some(e=>e.includes(layouts)),edit);
  assert(C.skillLibrary.ability(legacy) && C.skillLibrary.ability(line));
}
const badLane=load(true,"Arena.arts['"+line+"'].study.intercept.group=1;");
assert(!badLane.skillLibrary.ability(line) && badLane.skillLibrary.ability(layouts));
assert(badLane.skillLibrary.errors.some(e=>e.includes(line) && e.includes('截击')));
for(const edit of ['delete a.plan','a.study.pursuit.cap=-1','a.plan.contact.zones.pop()']){
  const C=load(true,"(a=>{"+edit+"})(Arena.arts['"+chase+"']);");
  assert(!C.skillLibrary.combo(chase) && C.skillLibrary.ability(line) && C.skillLibrary.ability(legacy),edit);
  assert(C.skillLibrary.errors.some(e=>e.includes(chase) && e.includes('追击')),edit);
}
console.log('Arena cover policy passed direct plans, alternatives, lane interception, pursuit, revision isolation and JSON round trips.');
