// node Arena/revisions-test.cjs · in-memory submissions, actual street input and draw calls.
'use strict';
const assert=require('node:assert/strict');
const {loadFixture,loadLive,scripts}=require('./fixture-catalog.cjs');
assert(scripts.indexOf('core/revisions.js')>scripts.indexOf('core/trials.js'));
assert.equal(scripts.filter(s=>s==='core/revisions.js').length,1);
const A=loadFixture(), arts=A.arts, library=A.skillLibrary, decisions=A.artLibrary;
const signatures=()=>JSON.stringify([A.artLibrary,A.skillLibrary,A.arts,
  ...library.abilities.map(a=>A.practice.skillSignature(a.id)),
  ...library.combos.map(a=>A.practice.skillSignature('skill.'+a.id))]);
const pristine=signatures();
assert.equal(A.trials.batch().total,0);
assert.equal(A.revisionPlans.prepare('unclaimed'),undefined);
const scene=(api=A)=>api.create({mapId:'open-lane',config:{mode:'free',guided:true,tier:5,
  slots:['stratalift','attack','dash'],focus:false}});
const live=scene(), snapshot=g=>JSON.stringify([g.state,g.config,g.tape()]);
const before=snapshot(live);
function until(g,done,limit=700){
  for(let i=0;i<limit && !done();i++)g.step();
  assert(done(),'deadline for '+g.state.trialId+' at '+g.state.tick);
}

// Recognize the test painter by its own fractional rectangle. Keep all
// original passes, including the actual joints, prop occlusion and effects.
function paint(api,game){
  const marks=[],stack=[];
  const c=new Proxy({globalAlpha:1},{get(obj,key){
    if(key in obj)return obj[key];
    return (...args)=>{
      for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),String(key));
      if(key==='save')stack.push(obj.globalAlpha);
      if(key==='restore'){assert(stack.length);obj.globalAlpha=stack.pop();}
      if(key==='createLinearGradient' || key==='createRadialGradient')return {addColorStop(){}};
      if(key==='fillRect' && args[3]===.03125)marks.push(args);
    };
  }});
  const state=JSON.stringify(game.state);
  api.draw({width:800,height:450,getContext:()=>c,ownerDocument:{createElement:()=>({getContext:()=>c})}},game);
  assert.equal(stack.length,0);
  assert.equal(JSON.stringify(game.state),state);
  return marks;
}
function mark(base,width){
  return function(c,p,s,front,on){
    (base.drawLive || base.draw)(c,p,s,front,on);
    if(front)c.fillRect(p.x,p.y-p.z,width,.03125);
  };
}
const draft=(revises,n)=>({id:'test-'+revises,revises,ready:n,
  change:base=>({drawLive:mark(base,n)})});
function play(api,host,plan){
  assert(plan.ok,plan.errors.join(' / '));
  const session=api.createTrial(host,plan),g=session.game;
  const slots=[plan.slots[2],plan.slots[0],plan.slots[1]];
  g.configure({slots});assert.deepEqual([...g.config.slots],slots);
  const id=plan.targetId || plan.branchId;
  assert(g.gate(plan.path.length===1?id:'skill.'+id).ok,id);
  for(const key of plan.path)assert(g.press(slots.indexOf(key)),id+' '+key);
  return session;
}

// Paging through a large submission list only compiles visible work.
{
  const compiled=[];
  A.revisions=Array.from({length:1000},(_,i)=>({id:'page-'+i,revises:'briarbind',ready:i+1,
    change(base){compiled.push(i);return {drawLive:mark(base,i+1)};}
  }));
  const page=A.trials.batch({page:77});
  assert.equal(page.total,1000);assert.equal(page.pages,100);
  assert.deepEqual(compiled,Array.from({length:10},(_,i)=>770+i));
  assert(A.trials.prepare('page-771').ok);
  assert.equal(compiled.length,10);
}

// A submitted parent, related single, or linked combo occupies exactly
// one decision. Each trial uses the original key even after a slot remap.
const registered=Object.keys(arts);
A.revisions=registered.map((id,i)=>draft(id,i+1));
assert.equal(A.trials.batch().total,registered.length);
for(const [i,entry] of A.revisions.entries()){
  const {id,revises:key}=entry,plan=A.trials.prepare(id,id);
  assert(plan.ok,plan.errors.join(' / '));
  assert(plan.revision && plan.targetId===key && plan.branchId===id);
  assert.equal(plan.library,A.trials.library(id));
  assert(Object.isFrozen(plan) && Object.isFrozen(plan.library) && Object.isFrozen(plan.path));
  const rows=[...plan.library.abilities,...plan.library.combos];
  assert.deepEqual(rows.filter(row=>row.trial).map(row=>row.id),[key]);
  for(const row of rows)if(row.id!==key)assert.equal(row,library.combo(row.id)||library.ability(row.id));
  assert(!plan.library.combo(id) && !plan.library.ability(id));
  const {game:g,dispose}=play(A,live,plan);
  try{
    assert.equal(g.state.trialId,id);assert.equal(g.library,plan.library);
    assert.equal(g.tape().schema,'arena-trial/1');
    assert.throws(()=>g.replay(live.tape()));
    until(g,()=>g.state.sequence?.id===key);
    assert.deepEqual(paint(A,g).map(r=>r[2]),[i+1]);
    assert.equal(A.arts,arts);
    assert(!JSON.stringify(g.state.history).includes(id));
  }finally{dispose();}
  assert.equal(snapshot(live),before);
}

// Two distinct versions inherit the same source, aim and release clock.
// Their private root curves move the real player and launch point.
const normal=scene(),control=scene(),liftHost=scene();
for(const g of [normal,control,liftHost]){
  for(const t of [...g.state.targets])assert(g.remove(t.id));
  assert(g.place(316,232));assert(g.place(345,232));
}
function lift(id,dx,width){
  return {id,revises:'stratalift',ready:1,change(base){
    for(const key of base.study.x.slice(1))key[1]+=dx;
    return {study:base.study,drawLive:mark(base,width)};
  }};
}
const left=lift('lift-left',-10,11),right=lift('lift-right',12,22);
A.revisions=[right,left];
assert.deepEqual(Array.from(A.trials.batch().items,item=>item.branchId),[left.id,right.id]);
const first=A.trials.prepare(left.id),second=A.trials.prepare(right.id);
assert.notEqual(first.library,second.library);
assert.throws(()=>A.createTrial(live,{...first,library:second.library}));
assert.throws(()=>A.createTrial(live,{...first,library}));
const one=play(A,liftHost,first),two=play(A,liftHost,second);
const games=[one.game,normal,two.game],expected=[200,210,222];
try{
  assert(normal.press(0) && control.press(0));
  // Subsequent author edits must be visible to new preparations only.
  left.change=lift('future',3,33).change;
  assert.notEqual(A.trials.prepare(left.id).library,first.library);
  A.revisions=[];
  const step=n=>{for(const g of [...games,control])g.step(n);};
  step(75);
  for(const [i,g] of games.entries()){
    const s=g.state;
    assert.equal(s.player.x,expected[i]);assert.equal(s.sequence.projectile.x,expected[i]);
    assert.equal(s.practiceCast.aimId,s.targets[0].id);
    assert.equal(s.sequence.id,'stratalift');
    const drawn=paint(A,g);
    if(g===normal)assert.deepEqual(drawn,[]);
    else {
      assert.deepEqual(drawn,[[expected[i],232,i?22:11,.03125]]);
      assert.deepEqual(paint(A,{state:s,config:g.config}),drawn);
      assert.deepEqual(paint(A,{state:structuredClone(s),config:g.config}),[]);
    }
    g.pause(true);g.step(15);
    assert.equal(s.tick,75);assert.deepEqual(paint(A,g),drawn);g.pause(false);
  }
  step(7);
  for(const g of games){
    assert(!g.state.practiceCast && g.state.tails?.[0].sequence.detached);
    assert(g.press(g.config.slots.indexOf('dash')));
  }
  assert(control.press(2));
  step(5);
  for(const [i,g] of games.entries()){
    const s=g.state,q=s.tails[0].sequence;
    assert.equal(s.hits,1);assert.equal(q.id,'stratalift');
    assert.deepEqual([...q.confirmedTargets],[s.targets[0].id]);
    assert.equal(q.hits[0].at,q.contact);
    assert.deepEqual(paint(A,g).map(r=>r[2]),g===normal?[]:[i?22:11]);
  }
  step(140);
  for(const g of games){
    assert(!g.state.tails && !g.state.targets[0].control);
    assert.deepEqual(paint(A,g),[]);
  }
  assert.equal(snapshot(normal),snapshot(control));
  const replay=scene();replay.replay(normal.tape());replay.step(normal.tape().duration);
  assert.deepEqual(replay.state,normal.state);
}finally{one.dispose();two.dispose();}
assert(!one.game.press(0));one.dispose();

// Use the live pose compiler, including a second draw after sampling the
// ordinary pose of the same cut. The private hand anchor must follow suit.
{
  const pose=draft('briarbind',1);
  pose.change=base=>({
    poses(h){
      const keys=h.original(base.id);
      for(const key of keys)key.q[10]+=5;
      return keys;
    },
    drawLive(c,p,s,front,on){
      base.draw(c,p,s,front,on);
      if(front){
        const hand=A.performance.hand(p,s.sequence);
        c.fillRect(hand.x,hand.y,7,.03125);
      }
    }
  });
  A.revisions=[pose];
  const {game:g,dispose}=play(A,live,A.trials.prepare(pose.id));
  try{
    g.step(14);
    const {player,sequence}=g.state;
    const [first]=paint(A,g),plain=A.performance.hand(player,sequence);
    assert(Math.hypot(first[0]-plain.x,first[1]-plain.y)>1);
    assert.deepEqual(paint(A,g),[first]);
  }finally{dispose();}
}

// A held item, its expiry, a reset and disposal stay inside the same session.
A.revisions=[draft('metalform',9)];
{
  const plan=A.trials.prepare('test-metalform');
  const {game:g,dispose}=play(A,live,plan);
  try{
    g.step(90);const s=g.state;
    assert(s.saber && !s.sequence);assert.deepEqual(paint(A,g).map(r=>r[2]),[9]);
    g.step(s.saber.until-s.tick);
    assert(!s.saber && s.saberBreak);assert.deepEqual(paint(A,g),[]);
    g.reset();assert(g.press(g.config.slots.indexOf('metalform')));g.step(45);
    assert.deepEqual(paint(A,g).map(r=>r[2]),[9]);
  }finally{dispose();}
  assert(!g.state.saber && !g.state.sequence);
}

// Bad declarations and dependencies are local diagnostics, never approvals.
const bad=(id,change,revises='stratalift')=>({id,change,revises,ready:3});
const good=draft('stratabreak',2);
A.revisions=[good,bad('duplicate',()=>({})),bad('duplicate',()=>({})),
  bad('attack',()=>({})),bad('metal',()=>({})),bad('identity',()=>({id:'strata'})),
  bad('parent',()=>({parent:'windstep'})),bad('layers',()=>({layers:[]})),
  bad('timing',a=>{a.study.contact=-1;}),bad('topology',a=>{a.study.inputs.push([2,'跳跃',9]);}),
  bad('flight',a=>{a.study.z.at(-1)[1]=14;}),bad('invalid',a=>{a.study.x[1][1]=NaN;}),
  bad('poses',()=>({trialPoses:()=>[]})),bad('legacy',()=>({}),'orb'),bad('plan',base=>({
    plan:{...A.authoring.template('stratalift'),path:['attack']},drawLive:mark(base,1)
  })),
  bad('unregistered',()=>({}),'absent'),bad('async',async()=>({})),bad('exception',()=>{throw Error('broken');})];
const broken=A.trials.list();
assert.equal(broken.length,A.revisions.length-1);
for(const group of broken){
  const plan=A.trials.prepare(group.id);
  if(group.id===good.id){assert(plan.ok);continue;}
  assert(!plan.ok && !plan.library && !A.trials.library(group.id),group.id);
  assert(plan.errors.length && /[\u4e00-\u9fff]/.test(plan.errors[0]));
  assert.deepEqual(plan.errors,group.branches[0].errors);
  assert.throws(()=>A.createTrial(live,plan));
}
assert(!A.trials.prepare(good.id,'stratabreak').ok);
assert.equal(A.arts,arts);
const source=arts.stratabreak;
try{
  arts.stratabreak=undefined;
  assert(!A.trials.prepare(good.id).ok);
}finally{arts.stratabreak=source;}
assert(A.trials.prepare(good.id).ok);

// A direct callback failure and a nested ordinary draw must both restore
// the outside registry. Releasing a failed session is safe and idempotent.
const nested=scene();assert(nested.press(0));nested.step(12);
A.revisions=[bad('draw-error',()=>({drawLive(){
  assert.notEqual(A.arts,arts);
  assert.deepEqual(paint(A,nested),[]);
  assert.notEqual(A.arts,arts);
  throw Error('test draw failure');
}}))];
{
  const {game:g,dispose}=play(A,live,A.trials.prepare('draw-error'));
  try{
    g.step(12);assert.throws(()=>paint(A,g),/test draw failure/);
    assert.equal(A.arts,arts);assert.deepEqual(paint(A,live),[]);
  }finally{dispose();dispose();}
}

// Only the two tracks that predate the art registry use the old switch.
const mix=loadFixture(rows=>{
  for(const row of rows)if(row.id==='rising'||row.id==='orb')row.pendingRevision=true;
}),mixedLive=scene(mix);
const order=['orb','rising','briarbind','stratalift','metalform','metalcut','cindercoat','cinderjump','tide','windstep'];
mix.revisions=order.slice(2).map((id,i)=>draft(id,i+1));
const requested=order.map((id,i)=>i<2?id:'test-'+id);
const batch=mix.trials.batch({order:requested});
assert.equal(mix.trials.batch().total,10);
assert.equal(batch.total,10);assert.equal(batch.pages,1);
assert.deepEqual(Array.from(batch.items,item=>item.targetId||item.branchId),order);
for(const item of batch.items){
  const plan=mix.trials.prepare(item.familyId,item.branchId),id=plan.targetId || plan.branchId;
  const {game:g,dispose}=play(mix,mixedLive,plan);
  try{
    until(g,()=>g.state.sequence?.id===id);
    assert.equal(paint(mix,g).length,plan.targetId?1:0);
    until(g,()=>!g.state.practiceCast && !g.state.sequence);
  }finally{dispose();}
}
A.revisions=[];
assert.equal(A.trials.batch().total,0);
assert.equal(A.arts,arts);assert.equal(A.skillLibrary,library);assert.equal(A.artLibrary,decisions);
assert.equal(snapshot(live),before);
assert.equal(signatures(),pristine);
// The live page can contain independent submissions alongside the approved
// targets. A draft may be played, but cannot yet serve as a revision base.
{
  const api=loadLive(), pending=api.trials.list().filter(group=>!group.revision);
  const candidates=pending.flatMap(group=>group.branches.map(branch=>branch.id));
  api.revisions=[...(api.revisions || []),...candidates.map((id,i)=>draft(id,i+1))];
  for(const group of pending)for(const {id} of group.branches){
    assert(api.trials.prepare(group.id,id).ok,id);
    const rejected=api.trials.prepare('test-'+id);
    assert.equal(rejected.targetId,id);
    assert(!rejected.ok&&!rejected.library&&rejected.errors.length,id+' is not an approved revision base');
  }
}
console.log('Arena revisions passed',registered.length,'registered targets, 10 mixed decisions, private movement, aim, tails, expiry, pause, replay and restoration.');
