// node tools/production-test.cjs · the CLI, private submissions and real street input.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {loadArena,moves}=require('./guide.cjs'),{batch}=require('./production.cjs');
const {scripts}=require('../Arena/fixture-catalog.cjs');
const order='orb rising briarbind stratalift metalform metalcut cindercoat cinderjump tide windstep'.split(' ');
const ids=report=>report.items.map(item=>item.branchId);

function cli(args,status=0,input){
  const run=spawnSync(process.execPath,[path.join(__dirname,'guide.cjs'),...args,'--json'],
    {input,encoding:'utf8',timeout:15000,windowsHide:true});
  if(run.error)throw run.error;
  assert.equal(run.status,status,run.stderr||run.stdout.slice(0,500));
  return JSON.parse(run.stdout);
}

const example=cli(['plan','--example']);
assert.equal(cli(['plan','-'],0,JSON.stringify(example)).presses,2);
// Trial examples are inspected against their own private catalog. Ordinary
// admission and a proposed new path still use the normal lookup.
{
  const ref=cli(['plan','--example','updraft']);
  const view=cli(['plan','-'],0,JSON.stringify(ref));
  const live=loadArena();
  assert.equal(view.reference.origin,live.skillLibrary.combo('updraft')?'approved':'candidate');
  assert.equal(view.reference.aimLock,'takeoff');
  assert(view.reference.features.includes('hover'));
  assert(!cli(['plan','-'],1,JSON.stringify({...ref,mode:undefined})).ok);
  assert(!cli(['plan','-'],1,JSON.stringify({...ref,aim:'self'})).ok);
  const ground=cli(['plan','--example','geyser']);
  assert(ground.contact.detached);
  assert(cli(['plan','-'],0,JSON.stringify(ground)).reference.detached);
  const claimed={...example,element:'E-03',path:['dash','tidecall']};
  const duplicate=cli(['plan','-'],1,JSON.stringify(claimed));
  assert(!duplicate.ok && duplicate.errors.some(e=>e.includes('breaker')));
}
assert(!cli(['plan','-'],1,'{').ok);
assert(!cli(['plan','-'],1,JSON.stringify({...example,stops:[]})).ok);
const designs=Array.from({length:10},(_,i)=>({...example,id:'palm-'+i,path:['palm-'+i],stops:[]}));
const beforeArt=(plans,status=0)=>cli(['plan','-'],status,JSON.stringify(plans));
assert.equal(beforeArt(designs).total,10);
const conflict=beforeArt([example,designs[0],{...example,id:'second-jab'}],1);
assert.deepEqual(conflict.items.map(row=>row.ok),[false,true,false]);
assert.match(conflict.items[0].errors.join(' '),/second-jab/);
assert.match(conflict.items[2].errors.join(' '),/current-jab/);
const sameId=beforeArt([example,{...designs[0],id:example.id,path:[example.id]}],1);
assert(sameId.items.every(row=>!row.ok&&row.errors.some(error=>error.includes(example.id))));
assert(!cli(['plan','-'],1,'[]').ok);
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'arena-plan-'));
try{
  const file=path.join(dir,'input plan.json');
  const text='\uFEFF'+JSON.stringify(cli(['plan','--example','metalcut']));
  fs.writeFileSync(file,text);
  const report=cli(['plan',file]);
  assert.deepEqual([report.presses,report.focusAfter,report.heldPresses],[3,2,2]);
  assert.equal(fs.readFileSync(file,'utf8'),text);
}finally{fs.rmSync(dir,{recursive:true,force:true});}

function verifyTen(report){
  assert(report.ok,JSON.stringify(report.items.filter(row=>row.errors.length)));
  assert.equal(report.total,10);
  assert.deepEqual(ids(report),order);
  for(const item of report.items){
    const {standard,remap,drop,opener}=item.checks;
    if(item.path.length>1 && item.path[0]==='attack'){
      assert.deepEqual(Object.keys(item.checks.approach),['punch','kick','sweep']);
      for(const run of Object.values(item.checks.approach)){
        assert(run.cues[0].stop>0);
        assert.deepEqual(run.routes,standard.routes);
      }
    }else assert(!item.checks.approach);
    if(item.path.length===3){
      assert.deepEqual(opener.keys,standard.keys.slice(0,1));
      assert.equal(opener.cues.length,1);
      assert.equal(opener.cues[0].rate,1);
      assert.equal(opener.movedAt,opener.release+1);
      assert(!opener.routes.includes('skill.'+item.branchId));
    }else assert(!opener);
    assert.notDeepEqual(standard.keys,remap.keys);
    assert.equal(standard.release,remap.release);
    assert.equal(standard.movedAt,standard.release+1);
    if(item.path.length===1)assert(!drop);
    else{
      assert.deepEqual(drop.keys,standard.keys.slice(0,-1));
      assert(!drop.routes.includes('skill.'+item.branchId));
      assert(drop.movedAt>drop.cues.at(-1).at);
      assert.equal(standard.cues[0].rate,1);
      if(item.path.length===3)assert(standard.cues[1].rate<1);
    }
  }
}
const ordinary=cli(['batch','--approved',...order,'--check']);
verifyTen(ordinary);
const assisted=cli(['batch','--approved','wake','thorn','--check']);
assert(assisted.ok);
for(const item of assisted.items)for(const kind of ['punch','kick','sweep']){
  const run=item.checks.approach[kind];
  assert(run.cues[0].stop>0);
  assert.deepEqual(run.routes,item.checks.standard.routes);
}
// Check every selected live decision with the actual slots, rotated slots
// and dropped final edge. An empty submission list is also a valid build.
const pending=batch(loadArena(),['--check']);
assert(pending.ok,JSON.stringify(pending.items.filter(item=>item.errors.length)));
assert.equal(pending.items.length,pending.total);
assert.equal(new Set(ids(pending)).size,pending.total);
const missing=cli(['batch','--approved','orb','no-such-skill','orb','tide','--check'],1);
assert.deepEqual(ids(missing),['orb','no-such-skill','tide']);
assert(missing.items[0].checks.remap&&missing.items[1].errors.length&&missing.items[2].checks.drop);

// These edits exist only in the VM which receives the source strings.
function fixture(inject,partial=false){
  return loadArena({partial,read(file){
    if(file==='index.html')return scripts.map(src=>'<script src="'+src+'"></script>').join('\n');
    const source=fs.readFileSync(path.join(__dirname,'../Arena',file),'utf8');
    return inject(file,source);
  }});
}
const families=[...new Set(ordinary.items.map(item=>item.familyId))];
const staged=fixture((file,source)=>file==='content/library/approved.js'?
  source+'\nfor(const row of Arena.approvedSkills)row.pendingRevision='+JSON.stringify(families)+'.includes(row.id);':source);
const mixed=batch(staged,[...order,'--check']);
verifyTen(mixed);
assert(mixed.items.every(item=>item.revision));
assert.equal(new Set(mixed.items.map(item=>item.familyId)).size,8);
staged.reviewOrder=order;
assert.deepEqual(ids(batch(staged)),order);
staged.reviewOrder=[];
const empty=batch(staged,['--check']);
assert(empty.ok&&empty.total===0&&!empty.items.length);
const damaged=fixture((file,source)=>file==='content/library/approved.js'?
  source+'\nArena.approvedSkills.find(r=>r.id==="metal").combos.find(r=>r.id==="metalcut").title="broken";':source,true);
const regression=batch(damaged,['--approved','--check']);
assert.deepEqual(regression.items.filter(row=>row.errors.length).map(row=>row.branchId),['metalcut']);
assert(regression.items.find(row=>row.branchId==='metalstrike').checks.remap);

function stage(A){
  const base=id=>A.artLibrary.flatMap(row=>row.abilities).find(def=>def.id===id);
  function add(id,element,tier,inputSources,inputs){
    A.arts[id]={id,title:id,tier,element,kind:inputs.length===1?'single':'combo',ready:12345,
      source:'Arena/samples/fixture.js',inputSources,
      study:{inputs,x:[[0,360],[16,402],[32,435],[52,435]],z:[[0,0],[52,0]],
        beats:[[0,'start'],[32,'hit'],[52,'end']],join:26,contact:32,peak:33,fade:45,end:52,hold:2,dust:[],
        strike:'punch',tint:'#abc123',response:{push:8,span:14,lift:0,hang:0}},
      poses(h){return [h.ready(0),h.load(16),h.push(33),h.ready(52)];},
      layers:[{id:'step',name:'step',at:16}],draw(){}};
  }
  for(let n=10;n>=0;n--){
    const id='fixture-'+n;
    add(id,'E-03',2,[{key:1,single:id,tier:2,detail:'single'}],[[1,id,0]]);
  }
  const dash=A.catalog.abilities.find(a=>a.id==='dash').name;
  const jump=A.catalog.abilities.find(a=>a.id==='jump').name;
  const attack=A.catalog.abilities.find(a=>a.id==='attack').name;
  const rush={key:2,branch:'rush',detail:'dash'};
  add('fixture-pair','E-03',3,[rush,{key:1,ability:'tidecall',detail:'tide'}],
    [[2,dash,0],[1,base('tidecall').name,16]]);
  add('fixture-body','E-08',3,[rush,{key:1,branch:'punch',detail:'attack'},{key:3,branch:'jump',detail:'jump'}],
    [[2,dash,0],[1,attack,16],[3,jump,24]]);
  for(const key of ['metalform','stratalift','stratabreak','cindercoat','windstepbase']){
    const {name,tier}=base(key),{element}=A.artLibrary.find(r=>r.abilities.some(def=>def.id===key));
    add('bad-'+key,element,tier,[{key:1,ability:key,detail:'borrow'},rush,{key:3,branch:'jump',detail:'jump'}],
      [[1,name,0],[2,dash,12],[3,jump,24]]);
  }
}

// Both private probes reuse real orders. Withhold their ordinary owners only in this VM.
const A=fixture((file,source)=>file==='content/library/approved.js'?
  source+'\nArena.approvedSkills=Arena.approvedSkills.filter(r=>!["vault","breaker"].includes(r.id));':
  file==='samples/performance.js'?'('+stage+')(Arena);\n'+source:source);
const bad=['metalform','stratalift','stratabreak','cindercoat','windstepbase'];
const singles=Array.from({length:11},(_,i)=>'fixture-'+i);
const candidates=[...singles,'fixture-pair','fixture-body',...bad.map(id=>'bad-'+id)];
const first=batch(A,candidates),next=batch(A,[...candidates,'--page','1']);
assert.deepEqual([...ids(first),...ids(next)],candidates);
assert.equal(first.items.length,10);
assert.equal(next.pages,2);
const report=batch(A,[...candidates,'--check']);
assert(!report.ok&&report.items.length===candidates.length);
assert(report.items.slice(0,singles.length+2).every(item=>!item.errors.length&&item.checks.remap));
const body=report.items.find(item=>item.branchId==='fixture-body');
assert.deepEqual([...body.path],['dash','attack','jump']);
assert.deepEqual(body.checks.drop.keys,body.checks.standard.keys.slice(0,2));
assert(!A.skillLibrary.combo(body.branchId));
for(const key of bad){
  const id='bad-'+key;
  assert.equal(A.artInputs.inspectCut(id).status,'complete');
  const blocked=report.items.find(item=>item.branchId===id);
  assert(!blocked.checks&&blocked.errors.some(error=>error.includes(key)));
  const {tier,element}=A.arts[id];
  const plan=A.authoring.template({...example,id:'pre-'+id,tier,element,path:[key,'dash','jump'],stops:undefined});
  assert(A.authoring.inspect(plan).needsEngine);
}
assert(!A.skillLibrary.ability('fixture-0')&&!A.skillLibrary.combo('fixture-pair'));

// A separate revision ID must gate and render its stable target, including
// when another draft for the same target has a broken clock.
const original=A.arts,library=A.skillLibrary;
let paints=0;
A.revisions=[{id:'fx-reach',revises:'briarbind',ready:50,change(base){
  base.study.x[1][1]+=6;
  return {draw(){paints++;}};
}},{id:'fx-broken',revises:'briarbind',ready:51,change(base){base.study.end++;}},
  {id:'fx-blade',revises:'metalcut',ready:52,change(){return {draw(){}};}}];
const host=A.create({config:{guided:true,mode:'free',tier:2,slots:['briarbind','attack','dash']}});
assert(host.press(0));host.step(7);host.pause(true);
const p=A.trials.prepare('fx-reach');assert(p.ok,p.errors.join('/'));
const {game,dispose}=A.createTrial(host,p);
try{
  assert(game.press(0));game.step(7);
  assert.notEqual(host.state.player.x,game.state.player.x);
  const context=new Proxy({globalAlpha:1},{get:(o,k)=>o[k]??(()=>({addColorStop(){}}))});
  const canvas={width:800,height:450,getContext:()=>context};
  A.draw(canvas,game);
  const seen=paints;
  assert(seen>0);
  A.draw(canvas,host);
  assert.equal(paints,seen);
}finally{dispose();}
assert.equal(A.arts,original);
assert.equal(A.skillLibrary,library);
const before=JSON.stringify([host.state,host.config,host.tape()]);
const result=batch(A,['fx-broken','fx-reach','fixture-pair','fx-blade','--check'],host);
assert(!result.ok&&result.items[0].errors.length);
assert.equal(result.items[1].targetId,'briarbind');
assert(result.items[1].checks.remap&&result.items[2].checks.drop);
assert.deepEqual([...result.items[3].checks.remap.routes],['skill.metalcut']);
assert.equal(JSON.stringify([host.state,host.config,host.tape()]),before);
assert.equal(moves(A).find(row=>row.id==='fx-reach').source,library.ability('briarbind').source);
console.log('Production guide passed · plan input, 10 ordered decisions, 2 fixture pages, 5 incompatible handlers, isolated revisions and',pending.total,'live decisions.');
