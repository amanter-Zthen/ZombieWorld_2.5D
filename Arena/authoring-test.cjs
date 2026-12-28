// node Arena/authoring-test.cjs. Synthetic studies exist only in this VM.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=src=>fs.readFileSync(path.join(__dirname,src),'utf8');
const files=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
assert(files.includes('core/authoring.js') && files.indexOf('core/authoring.js')<files.indexOf('content/skill-library.js'));
function load(art=[],decisions=[]) {
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for (const file of files) {
    if (file.startsWith('ui/')) break;
    if (file==='samples/performance.js') for (const a of art) ctx.Arena.arts[a.id]=a;
    vm.runInContext(read(file),ctx,{filename:file});
    if (file==='content/library/approved.js') ctx.Arena.approvedSkills.push(...decisions);
  }
  return ctx.Arena;
}
const A=load(), {inspect,template}=A.authoring;
for(const row of [...A.skillLibrary.abilities,...A.skillLibrary.combos]){
  const source=A.arts[row.studyId]?.plan;
  if(source?.aim)assert.equal(template(row.id).aim,source.aim,row.id+' must retain its aim policy');
}
const jab={id:'current-jab',element:'E-01',tier:3,path:['dash','lance'],delivery:'strike',
  stops:[['dash']],aim:'forward',contact:{strike:'punch',at:32},release:44};
const palm={...jab,id:'fresh-palm',tier:2,path:['fresh-palm'],stops:[]};
const mixed=['orb','rising','briarbind','stratalift','metalform','metalcut','cindercoat','cinderjump','tide','windstep'];
const live=A.create({config:{guided:true,tier:5,slots:['jump','windstepbase','attack']}});
const snapshot=()=>JSON.stringify([live.state,live.tape(),A.artLibrary,A.skillLibrary.abilities,
  A.skillLibrary.combos,A.trials.list()]);
const before=snapshot();
const ok=p=>{const r=inspect(p);assert(r.ok,JSON.stringify(r.errors)+' '+JSON.stringify(p));return r;};
function blocked(p,pattern,engine=false) {
  const r=inspect(p);
  assert(!r.ok && r.errors.length && r.errors.every(e=>typeof e==='string' && /[\u4e00-\u9fff]/.test(e)));
  assert.match(r.errors.join(' / '),pattern);
  if (engine) assert(r.needsEngine);
}

assert.deepEqual(mixed.map(id=>ok(id).plan.id),mixed);
for (const row of [...A.skillLibrary.combos,...A.skillLibrary.abilities]) {
  const p=template(row.id),r=ok(JSON.parse(JSON.stringify(p)));
  assert.equal(r.presses,row.path?.length ?? 1);
  assert.equal(r.focusAfter,r.presses===3?2:null);
  assert.equal(r.heldPresses,row.setupId?r.presses-1:null);
  assert.equal(p.stops.length,r.presses-1);
}
assert.equal(template('absent-id'),null);
assert.equal(snapshot(),before);
assert.equal(ok(jab).presses,2);
assert.equal(ok(jab).approach,undefined,'borrowing punch geometry keeps the authored movement');
for(const id of ['wake','thorn']){
  const result=ok(id);
  assert.deepEqual({...result.approach},{opener:'attack',...A.approachFor('attack')});
  assert(result.warnings.some(w=>w.includes('补步')));
}
assert.equal(ok('vault').approach,undefined);
blocked({...jab,approach:'step-in'},/补步/,true);
blocked({...jab,contact:{...jab.contact,approach:true}},/补步/,true);
ok(palm);
ok({...jab,path:['dash','orb'],element:'E-06'});
const linked={...jab,id:'new-pair',path:['dash','new-hand'],single:{id:'new-hand',tier:2}};
ok(linked);
blocked({...linked,single:{id:'new-hand',tier:4}},/新单招/);
blocked({...jab,id:'constructor'},/标识/);
blocked({...jab,id:'orb'},/占用/);
blocked({...jab,path:['dash','dash']},/不同/);
blocked({...jab,path:['dash','missing']},/missing/);
blocked({...jab,path:['dash','orb']},/元素/);
blocked({...jab,tier:1},/K2/);
blocked({...jab,path:['tidecall','dash','jump']},/重复/);
assert(!inspect(jab,{plans:[{...jab,id:'another-jab'}]}).ok);
blocked({...palm,path:['orb']},/自身/);
blocked({...jab,delivery:'homing'},/引擎/,true);
blocked({...jab,stops:[]},/前缀/);
blocked({...jab,stops:[['tidecall']]},/第1键/);
blocked({...jab,stops:[{actions:['dash'],focusAfter:1}]},/减速/);
blocked({...jab,focusAfter:2},/减速/);
blocked({...jab,aim:'target'},/打击/,true);
blocked({...jab,aim:'tracking'},/追踪/,true);
blocked({...jab,commit:40},/确认/);
blocked({...jab,contact:{strike:'jump',at:32}},/打击/);
blocked({...jab,contact:{...jab.contact,width:40}},/范围/,true);
blocked({...jab,effect:{shape:'disc'}},/范围/);
blocked({...jab,release:20},/放行/);
blocked({...jab,tail:39},/结束/);
assert(ok({...jab,tail:44}).warnings.some(w=>w.includes('尾帧')));
assert(ok(jab).warnings.some(w=>w.includes('撤退')));
assert(ok({...jab,tier:4}).warnings.some(w=>w.includes('铺垫招式')));
assert(!ok(palm).warnings.some(w=>w.includes('铺垫招式')||w.includes('撤退')));
for(const key of ['gather','surge','hover','airFallback','carry','intercept','strides','pursuit','recoverAt'])
  blocked({...jab,[key]:{}},new RegExp('study\\.'+key));
const water=template('tide'),wind=template('windstep'),coat=template('cinder');
assert.equal(water.release,166);
assert.equal(water.projectile.launch,56);
assert.equal(water.projectile.lastHit,160);
assert.equal(water.commit,84);
blocked({...water,stops:[['tidecall'],['tidecall','dash']]},/保留 tidecall/);
blocked({...water,stops:[['tidecall'],['dash']]},/第2键/);
blocked({...water,projectile:{...water.projectile,once:false}},/单次命中/);
blocked({...template('tidecall'),projectile:{launch:56,lastHit:127,once:true,detached:false}},/存续/);
blocked({...template('tidecall'),commit:60},/离手/);
blocked({...wind,steer:false},/转向/);
blocked({...wind,stops:[['jump'],['jump','windstepbase']]},/二次腾空/);
blocked({...wind,stops:[['jump'],{actions:['jump','windstepbase'],airStep:true}]},/二次腾空/);
blocked({...coat,heldFocusAfter:2},/减速/);
blocked({...coat,state:{...coat.state,ticks:1}},/状态/);
blocked({...template('cindercoat'),effect:{shape:'disc'}},/范围/);
blocked({...coat,stops:[['cindercoat'],['cindercoat','jump']]},/cinderjump/);
assert.deepEqual([...ok(coat).plan.stops[1].actions],['cinderjump']);
blocked({...jab,path:['tidecall','dash','attack'],stops:[['tidecall'],
  {actions:['tidecall','dash'],retain:['tidecall']}]},/释放/,true);

// Both the preflight and the live projection must use the same handler
// boundary, even if a contributor omitted the optional plan altogether.
function fixture(plan) {
  const {id,tier,element,path}=plan,solo=path.length===1;
  const own=solo ? plan : plan.single;
  const input=own ? {key:1,single:own.id,tier:own.tier,detail:'单招'} : {key:1,ability:path[1],detail:'借用单招'};
  const label=own?'试掌':A.skillLibrary.ability(path[1]).name;
  return {id,tier,element,kind:solo?'single':'combo',ready:100,title:solo?label:'试招',plan,
    inputSources:solo?[input]:[{key:3,branch:'rush',detail:'位移'},input],
    study:{inputs:solo?[[1,label,0]]:[[3,'位移',0],[1,label,16]],beats:[[0,'起手'],[32,'命中']],
      x:[[0,360],[16,401],[52,410]],z:[[0,0],[52,0]],join:26,contact:32,peak:33,fade:40,
      recoverAt:44,end:52,hold:2,strike:'punch',response:{push:8,lift:0,hang:0,span:14}},
    layers:[{id:'check',name:'测试',at:32}],poses:({ready})=>[ready(0),ready(52)],draw(){}};
}
const incompatible=['metalform','stratalift','stratabreak','cindercoat','windstepbase'].map(key=>{
  const {element,tier}=A.skillLibrary.ability(key);
  const p={...jab,id:'test-'+key,element,tier,path:['dash',key]};
  blocked(p,/判定处理器/,true);
  const a=fixture(p);
  delete a.plan;
  return a;
});
const bad=fixture({...jab,id:'stale-plan',release:43});
const premature=fixture({...jab,id:'early-commit',commit:12});
premature.study.join=12;
assert.match(A.authoring.checkCut(premature.plan,premature,A.skillLibrary.ability),/确认不能早于/);
const hand={...palm,id:'new-hand',path:['new-hand']};
const rival={...linked,id:'other-pair',element:'E-05',path:['attack',hand.id],stops:[['attack']]};
for(const [p,q] of [[linked,rival],[rival,linked],[linked,{...hand,tier:3}],[{...hand,tier:3},linked]])
  assert.match(inspect(p,{plans:[q]}).errors.join(' / '),/归属冲突 new-hand/);
for(const [p,q] of [[linked,hand],[hand,linked],[jab,{...jab,id:'borrow',path:['attack','lance']} ]])
  assert(inspect(p,{plans:[q]}).ok);
for(const [second,third] of [['jump','lance'],['dash','lance'],['lance','dash']]){
  const p={...jab,id:'lost-second',path:['attack',second,third],stops:[['attack'],['attack',second]]};
  blocked(p,/漏按第三键/,true);
  assert.match(A.skillProjection.routeIssue(p),/漏按第三键/);
}
const short={...jab,id:'rush-jab',element:'E-08',path:['dash','attack']};
const warnings=ok(short).warnings.join(' / ');
assert.match(warnings,/drive/);assert.match(warnings,/vault/);
const paired=fixture(jab);
Object.assign(paired,{id:short.id,plan:short,element:short.element,inputSources:A.arts.vault.inputSources.slice(0,2)});
paired.study.inputs=[[1,'位移',0],[2,'攻击',16]];
const local=load([paired]),prepared=local.trials.prepare(short.id);
assert(prepared.ok,prepared.errors.join(' / '));
assert.deepEqual([...prepared.slots],['dash','attack',null]);
const pairSession=local.createTrial(local.create({config:{guided:true,tier:3}}),prepared);
try{
  const g=pairSession.game;
  assert(g.press(0));g.step(16);assert(g.press(1));g.step();
  assert.equal(g.state.practiceCast?.routeId,'skill.'+short.id);
}finally{pairSession.dispose();}
const trial=load([fixture(jab),fixture(palm),fixture(linked),{...fixture(hand),parent:linked.id},bad,...incompatible]);
for (const {id} of incompatible) {
  const r=trial.trials.prepare(id);
  assert(!r.ok && !r.library);
  assert.match(r.errors.join(' '),/判定处理器/);
}
assert.match(trial.trials.prepare(bad.id).errors.join(' '),/放行/);
const groups=trial.trials.list();
for (const p of [jab,palm,linked,hand]) {
  const family=groups.find(f=>f.branches.some(b=>b.id===p.id));
  assert.equal(family.id,p===hand ? linked.id : p.id);
  const prepared=trial.trials.prepare(family.id,p.id);
  assert(prepared.ok,prepared.errors.join(' / '));
  assert(!trial.skillLibrary.combo(p.id) && !trial.skillLibrary.ability(p.id));
  const host=trial.create({config:{guided:true,tier:p.tier,weights:{slide:0}}}),saved=host.tape();
  const session=trial.createTrial(host,prepared);
  try {
    const g=session.game;
    g.configure({slots:[...prepared.slots].reverse()});
    const key=p.path.length===1?p.id:'skill.'+p.id;
    assert(g.gate(key).ok);
    for (const id of p.path) assert(g.press(g.config.slots.indexOf(id)));
    g.step(26);
    assert.equal(g.state.sequence.id,p.id);
    assert(!g.state.practiceId && g.state.practiceCast.learned);
    g.step(90);
    assert(!g.state.practiceCast);
    assert.throws(()=>trial.validateTape(g.tape()));
  } finally {session.dispose();}
  assert.deepEqual(host.tape(),saved);
}
const admitted=load([bad,fixture(jab)],[bad,jab].map(({id})=>({
  id,tier:3,title:'试招',kind:'combo',element:'E-01',source:'lance',extras:[],
  path:jab.path,street:['lance','jump','rush']
})));
assert(!admitted.skillLibrary.combo(bad.id));
assert(admitted.skillLibrary.errors.some(e=>e.includes(bad.id) && e.includes('放行')));
assert(admitted.skillLibrary.combo(jab.id));
assert.equal(snapshot(),before);
console.log('Arena authoring passed registered examples, stops, control, state, air steps, geometry, incompatible imports, isolated trials and admission.');
