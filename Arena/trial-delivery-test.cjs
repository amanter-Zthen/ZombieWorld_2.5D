// node Arena/trial-delivery-test.cjs — real temporary games, no browser or host.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
  if(src.startsWith('ui/'))break;
  require(path.join(__dirname,src));
}
const A=globalThis.Arena;
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' vs '+y);
const families=['windstep','strata','metal','cinder'];
const range={windstep:128,windstepbase:128,strata:104,stratalift:104,stratabreak:55,
  metal:110,metalform:null,metalcut:98,metalstrike:98,
  cinder:132,cindercoat:null,cinderdash:98,cinderjump:null,cinderstrike:34};
const ids=A.trials.list().filter(x=>families.includes(x.id)).flatMap(f=>f.branches.map(b=>b.id));
assert.deepEqual(ids.sort(),Object.keys(range).sort());
assert(!A.trialDelivery.has('orb') && !A.trialDelivery.has('constructor'));
function sandbox(id,focus=true){
  const plan=A.trials.prepare(A.arts[id].parent??id,id);
  assert(plan.ok,plan.errors.join(' / '));
  const live=A.create({mapId:'open-lane',config:{guided:true,mode:'free',tier:5,focus}});
  for(const t of live.state.targets.slice())assert(live.remove(t.id));
  const untouched=JSON.stringify(live.state),{game:g,dispose}=A.createTrial(live,plan);
  const s=g.state;
  const press=key=>g.press(g.config.slots.indexOf(key));
  const play=(n=plan.path.length)=>plan.path.slice(0,n).forEach(k=>assert(press(k),id+' '+k));
  const close=()=>{dispose();assert.equal(JSON.stringify(live.state),untouched);};
  return {g,s,plan,press,play,close};
}
function until(g,predicate,n=420){
  for(let i=0;i<n && !predicate();i++)g.step();
  assert(predicate(),'timeout at '+g.state.tick+' / '+g.state.sequence?.id);
}
const tail=(s,id)=>s.tails?.find(t=>t.trialDelivery && t.sequence.id===id)?.sequence;
const events=(s,type)=>s.events.filter(e=>e.type===type);

// Real work starts on the configured slots, even after a reversal. These
// directed distances exercise the authored first contact on the open road.
for(const id of ids)for(const side of [1,-1]){
  const {g,s,plan,play,close}=sandbox(id);
  const x=side<0?610:210;
  s.player.x=x;
  if(side<0)g.configure({slots:plan.slots.slice().reverse()});
  assert(g.place(505,340));
  const target=g.place(x+side*(range[id]??110),232);
  assert(target);
  g.move(side,0);play();
  assert.deepEqual(s.history.map(e=>e.abilityId),plan.path);
  let first,seen=false,peak=0;
  const study=A.arts[id].study;
  for(let n=0;n<study.end+22;n++){
    assert(!g.offer() || g.offer().rate===1,id+' early commit');
    g.step();
    const q=s.sequence??tail(s,id);
    if(!q)continue;
    assert(q.live && q.trial && q.id===id);
    assert.equal(q.dx,side);
    seen=true;
    if(q.detached)assert(!s.practiceCast);
    peak=Math.max(peak,s.player.z);
    if(q.hits.length){
      first??=q.hits[0];
      assert.deepEqual(q.confirmedTargets,[target]);
      assert.deepEqual([q.targetId,q.impactAt,q.impactX,q.impactY],
        [target,first.at,first.x,first.y]);
    }
  }
  assert(seen && !s.practiceCast && !s.tails && !s.player.z,id);
  assert.equal(s.hits,range[id]?1:0,id);
  if(range[id])assert.equal(first?.at,study.contact,id+' contact');
  else assert(!events(s,'miss').length && !first,id+' utility');
  if(id==='windstep')assert(peak>=95);
  if(id==='windstepbase'||id==='cinderjump')near(peak,A.motionById('motion.jump').height);
  close();
}
// Empty streets produce no target data. Each ending yields to movement
// and an immediately requested physical action while the world FX finish.
for(const id of ids){
  const {g,s,play,close}=sandbox(id);
  play();until(g,()=>!s.practiceCast);
  const q=tail(s,id);
  if(q)assert(!q.hits.length && q.targetId===null && q.impactX===undefined);
  assert.equal(s.hits,0);assert.equal(s.player.z,0);
  assert(s.tick<A.arts[id].study.end,id+' locked through the final hold');
  const y=s.player.y;g.move(0,-1);g.step();
  assert(s.player.y<y && !s.idleReturn,id+' steering');
  close();
  for(const action of ['attack','dash','jump']){
    const next=sandbox(id,false);
    next.play();until(next.g,()=>!next.s.practiceCast);
    if(!next.g.config.slots.includes(action))next.g.configure({slots:['jump','attack','dash']});
    assert(next.press(action),id+' first possible '+action);
    assert(!next.s.idleReturn);
    next.close();
  }
}
// A complete two-key jump can still extend to the longer move. Spend
// the full last decision, or take the very last legal frame, on all five.
for(const id of ['windstep','strata','metal','metalcut','cinder']){
  for(const accept of [false,true]){
    const {g,s,play,plan,press,close}=sandbox(id);
    g.move(1,0);play(2);
    until(g,()=>g.offer()?.rate<1);
    const before=g.offer();
    assert.equal(before.total,g.config.window);
    assert.deepEqual(before.keys,[g.config.slots.indexOf(plan.path[2])]);
    g.step(before.total-1);assert.equal(g.offer()?.left,1);
    if(accept){
      assert(press(plan.path[2]));assert.equal(g.offer(),null);g.step();
      assert.equal(s.sequence.id,id);
      assert.equal(s.sequence.worldRate,1);
      assert.deepEqual(events(s,'route').map(e=>e.routeId),['skill.'+id]);
    }else{
      g.step();assert.equal(g.offer(),null);
      until(g,()=>!s.practiceCast && !s.action && !s.queue.length);
      assert(!s.player.z && !s.hits);
      assert.equal(s.history.length,2);
      if(id==='cinder'){
        assert(s.coat && tail(s,'cinderjump'));
        assert.deepEqual(events(s,'route').map(e=>e.routeId),['skill.cinderjump']);
      }
      if(id==='windstep')assert(tail(s,'windstepbase'));
      if(id==='strata')assert(events(s,'land').length && tail(s,'stratalift'));
      if(id==='metalcut')near(s.player.x,210+10+A.motionById('motion.rush').distance);
    }
    close();
  }
}
// Dropping the third key returns the last visible pose to the native
// action. Focus can repeat that pose for several input ticks.
for(const id of ['metalcut','metal'])for(const held of [false,true])for(const focus of [false,true]){
  for(const side of [1,-1])for(const moving of [false,true]){
    const {g,s,plan,play,press,close}=sandbox(id,focus);
    const rush=id==='metalcut',x=side>0?210:610;
    Object.assign(s.player,{x,fx:side,fy:0});
    const target=rush && moving && g.place(x+70*side,232);
    if(held){play(1);g.step(85);assert(s.saber && !s.practiceCast);}
    if(moving)g.move(side,0);
    if(held)assert(press(plan.path[1]));else play(2);
    until(g,()=>g.offer()?.left===1);
    assert.equal(g.offer().rate<1,focus && !held);
    const q=s.sequence,edge=s.history.at(-1),tick=s.tick+1,clock=s.clock+1;
    const saber={...s.saber},castId=q.castId,pose=A.performance.frame(s.player,q);
    assert(!q.committed && !q.bridge && q.settle==null);
    assert.equal(q.t,A.arts[id].study.inputs[2][2]-1);
    g.step();
    assert(!s.sequence && !s.practiceCast && !g.offer() && !s.queue.length);
    const a=s.action,age=rush?(held?6:5):37;
    assert.deepEqual(a.returnFrom,{id,t:q.t,dx:side,dy:0,variant:q.variant,trial:true,tick});
    assert.deepEqual(A.performance.frame(s.player,a.returnFrom),pose);
    assert.deepEqual([s.tick,s.clock,a.age,a.outcomeId,a.castId,a.inputId,a.slot,a.dx,a.dy,a.directed],
      [tick,clock,age,rush?'rush':'jump',castId,edge.inputId,edge.slot,side,0,moving]);
    if(!rush && moving)g.move(0,side);
    until(g,()=>s.tick===tick+8);
    assert.equal(a.age,age+8);
    if(!rush && moving)assert((s.player.y-232)*side>0);
    until(g,()=>!s.action);
    assert.equal(s.tick,tick+a.duration-age);
    assert.deepEqual(events(s,'land').map(e=>e.tick-tick),rush?[]:[58]);
    assert.deepEqual(events(s,'resolved_damage_or_control').map(e=>[e.outcomeId,e.targetId,e.tick-tick]),
      rush && moving?[['rush',target,held?2:3]]:[]);
    if(rush && !moving)near(s.player.x,x+side*(10+A.motionById('motion.rush').distance));
    assert(!s.player.flight && !s.player.z && !events(s,'route').length);
    assert.deepEqual(s.saber,saber);assert.deepEqual(s.cooldowns,{});
    assert.equal(s.inputSeq,2);assert.deepEqual(s.history.map(e=>e.abilityId),plan.path.slice(0,2));
    assert(!JSON.stringify(s).includes('returnFrom'));
    close();
  }
}
for(const id of ['metalcut','metal']){
  const {g,s,play,press,close}=sandbox(id);
  play(2);until(g,()=>!!s.action);
  const from=s.action.returnFrom;
  assert.equal(from.id,id);
  // A fresh attack can take over in the air or buffer behind the rush.
  assert(press('attack'));g.step();
  if(id==='metal'){
    assert.equal(s.action.outcomeId,'punch');assert(!s.action.returnFrom);
    assert.deepEqual(s.action.transition.returnFrom,from);
  }else assert.equal(s.queue[0].outcomeId,'punch');
  g.reset();
  assert(!JSON.stringify(s).includes('returnFrom') && !g.state.action && !g.state.saber);
  close();
}
// Follow the HUD from a native jump already in flight. Steering changes
// travel without changing the order of the physical or elemental buttons.
{
  const {g,s,press,close}=sandbox('windstep',false);
  g.move(1,0);assert(press('jump'));
  until(g,()=>!!g.offer());assert.equal(g.offer().rate,1);
  const start=s.player.x;
  assert(press('windstepbase'));g.move(0,1);
  until(g,()=>!!g.offer());
  assert.equal(g.offer().rate,1);
  assert(s.player.x>start && s.player.y>260);
  assert(press('attack'));until(g,()=>!s.practiceCast);
  assert(tail(s,'windstep'));close();
}
// A blocked or mistimed extension cannot turn a short jump into a bird.
for(const wrong of [false,true]){
  const {g,s,play,press,close}=sandbox('cinder');
  if(!wrong)g.configure({learnedRoutes:{cinder:false}});
  play(2);
  if(wrong)assert(!press('jump'));
  while(s.practiceCast && s.tick<200){
    assert(!g.offer() || g.offer().rate===1);g.step();
  }
  assert(!s.practiceCast && tail(s,'cinderjump') && s.coat);
  assert(!events(s,'route').some(e=>e.routeId==='skill.cinder'));
  close();
}
// Early buffers and the last offered frame reach the same actual bodies.
// Blocked displacement remains clipped even when a following hit pushes.
for(const id of ['metalcut','cinderdash']){
  const readings=[];
  for(const late of [false,true]){
    const {g,s,press,plan,close}=sandbox(id);
    for(const distance of [48,86,115])assert(g.place(210+distance,232));
    assert(press(plan.path[0]));
    for(const key of plan.path.slice(1)){
      if(late)until(g,()=>g.offer()?.left===1);
      assert(press(key));
    }
    until(g,()=>!s.practiceCast);
    const q=tail(s,id);
    assert(q.corrections.length && q.hits.length);
    readings.push([s.player.x,q.hits]);
    close();
  }
  assert.deepEqual(...readings);
}
// Once the setup has yielded, there is no phantom first input. This test
// also checks that the same setup remains usable for successive attacks.
for(const id of ['metal','metalcut','cinder']){
  const {g,s,plan,press,play,close}=sandbox(id);
  play(1);g.step(80);assert(!s.practiceCast && (s.saber||s.coat));
  const carried=s.saber||s.coat;
  const x=s.player.x;g.move(1,0);
  assert(press(plan.path[1]));
  assert.notEqual(s.practiceCast.castId,carried.castId);
  until(g,()=>{
    const cue=g.offer();
    if(cue)assert.equal(cue.rate,1,id+' counted the setup again');
    return cue?.left===1;
  });
  assert(press('attack'));assert.equal(s.practiceCast.used.length,2);
  assert.deepEqual(s.practiceCast.used.map(e=>e.id),plan.path.slice(1));
  until(g,()=>!s.practiceCast);
  assert(tail(s,id));
  if(id==='metalcut')near(s.player.x-x,78);
  if(id==='cinder')assert(!s.coat);
  else {
    assert.equal(s.saber,carried);
    assert(press('attack'));
    assert.equal(s.practiceCast.id,'metalstrike');
    assert.equal(s.practiceCast.used.length,1);
    assert(!g.offer());
  }
  close();
}
// A dropped phoenix leaves the original coat clock intact. The next jump
// and attack form a new two-input cast, even with remapped keys and focus on.
{
  const {g,s,plan,play,press,close}=sandbox('cinder');
  g.configure({slots:plan.slots.slice().reverse()});
  play(2);
  until(g,()=>g.offer()?.rate<1);
  const coat=s.coat;
  assert(coat);
  until(g,()=>!s.practiceCast);
  assert.equal(s.coat,coat);
  assert(!tail(s,'cinder'));
  assert(press('jump'));
  until(g,()=>!!g.offer());
  assert.equal(g.offer().rate,1);
  assert(press('attack'));
  assert.equal(s.practiceCast.used.length,2);
  const join=A.arts.cinder.study.join;
  until(g,()=>s.practiceCast.t===join-1);
  assert.equal(s.coat,coat);
  g.step();
  assert(!s.coat && s.sequence.t===join);
  close();
}
// Expiry closes an unclaimed branch. An already accepted finish resolves.
for(const commit of [false,true]){
  const {g,s,play,press,close}=sandbox('cinder');
  play(1);g.step(80);
  g.step(s.coat.until-s.tick-10);
  assert(press('jump'));
  if(commit)assert(press('attack'));
  g.step(10);
  assert(!s.coat && !g.offer());
  until(g,()=>!s.practiceCast);
  assert(tail(s,commit?'cinder':'cinderjump'));
  assert.equal(!!tail(s,'cinder'),commit);
  close();
}
{
  const {g,s,play,press,close}=sandbox('metalform');
  play();g.step(80);assert(s.saber);
  for(const variant of [0,1,2,0]){
    const prior=s.idleReturn;
    assert(press('attack'));g.step();
    assert.equal(s.sequence.id,'metalstrike');assert.equal(s.sequence.variant,variant);
    if(prior)assert.equal(s.sequence.bridge.from.variant,prior.variant);
    until(g,()=>!s.practiceCast);
    assert.equal(s.idleReturn.variant,variant);
  }
  assert(s.saber);
  g.configure({slots:['dash','attack','jump']});
  assert(!s.saber);close();
}
// The visible handoff starts at the actual gait or interrupted idle pose.
// Check all seven guard exits and every saber arm variant on both sides.
for(const id of ['metalstrike','metalcut','metal','cinderstrike','cinderdash','cinderjump','cinder']){
  for(const variant of id==='metalstrike'?[0,1,2]:[null])for(const side of [1,-1]){
    for(const [age,moving] of [[61,false],[70,false],[85,false],[61,true],[85,true]]){
      const {g,s,plan,play,press,close}=sandbox(id);
      Object.assign(s.player,{x:side>0?210:610,fx:side,fy:0});
      if(moving)g.move(side,0);
      play(1);g.step(age);
      if(variant!=null)s.saber.variant=variant;
      const idle=s.idleReturn;
      const from=idle?{...idle,worldTick:s.tick}:null;
      const pose=from?A.performance.frame(s.player,from):A.nativePose(s.player,null,s.tick);
      const hand=A.performance.grip(s.player,{guardPose:pose});
      for(const key of plan.path.slice(1))assert(press(key));
      const {t,bridge}=s.practiceCast;
      assert(!s.idleReturn);
      assert.deepEqual(bridge.from,from);
      if(idle)assert.notEqual(bridge.from,idle);
      assert.deepEqual(bridge.pose,pose);
      assert.equal(bridge.pose.q.length,21);
      assert([...bridge.pose.q,bridge.pose.dx,bridge.pose.dy,bridge.pose.native].every(Number.isFinite));
      g.step();
      assert.equal(s.sequence.t,t+1);assert.equal(s.sequence.id,id);
      near(s.sequence.bridge.weight,8/9);
      const next=A.performance.grip(s.player,s.sequence);
      assert(Math.hypot(next.x-hand.x,next.y-hand.y)<1.5,id+' guard handoff');
      g.step(7);
      near(s.sequence.bridge.weight,1/9);
      assert.deepEqual(s.sequence.bridge.pose,pose);
      g.step();assert(!s.sequence.bridge);assert.equal(s.sequence.t,t+9);
      close();
    }
  }
}
{
  const {g,s,play,press,close}=sandbox('cindercoat');
  play();g.step(80);
  const {since,until:expiry}=s.coat;assert.equal(expiry-since,720);
  for(const key of ['dash','attack']){
    assert(press(key));until(g,()=>!s.practiceCast);assert.equal(s.coat.until,expiry);
  }
  g.step(expiry-s.tick-1);assert(s.coat);g.step();assert(!s.coat);
  assert(press('attack'));assert(!s.practiceCast);
  close();
}

// A launched projectile owns a fixed lane and a target ID. After the
// caster turns, remaps or walks away the old cast still resolves exactly once.
{
  const {g,s,play,close}=sandbox('stratalift');
  const target=g.place(314,232);assert(target);
  play();g.step(77);
  const launch={...s.sequence.launch};
  g.configure({slots:['dash','attack','jump']});
  assert(!s.practiceCast && tail(s,'stratalift'));
  g.move(0,-1);g.step(40);
  assert.deepEqual(tail(s,'stratalift').launch,launch);
  const t=s.targets[0];
  assert.equal(t.control,'pinned');assert(t.bury>15 && t.reaction.trialControl.lean>0);
  assert.equal(s.hits,1);assert(s.player.y<launch.y-20);
  g.step(90);
  assert(!t.bury && !t.control && !s.tails);
  close();
}
{
  const {g,s,play,close}=sandbox('stratalift');
  const target=g.place(314,232);play();g.step(80);
  assert(g.remove(target));assert(g.place(314,232));
  g.step(110);assert.equal(s.hits,0);close();
}
for(const id of ['cinder','strata']){
  const {g,s,play,close}=sandbox(id);
  const targets=[104,132,159,183].map(d=>g.place(210+d,232));
  g.move(1,0);play();until(g,()=>!s.practiceCast);
  const q=tail(s,id),origin={...q.launch};
  g.move(0,1);g.step(20);
  assert.deepEqual(q.launch,origin);
  assert.deepEqual(q.confirmedTargets,targets);
  assert.deepEqual(q.hits.map(h=>h.targetId),targets);
  assert(q.hits.every((h,i)=>!i || h.at>q.hits[i-1].at));
  close();
}
{
  const {g,s,play,close}=sandbox('windstep');
  assert(g.place(330,232));assert(g.place(340,254));
  g.move(1,0);play();g.step(148);
  assert.equal(s.hits,1);
  assert(s.targets[0].x>330 && s.targets[0].z>0,'rear lip of the updraft reversed the launch');
  close();
}
{
  const {g,s,play,close}=sandbox('stratalift');
  Object.assign(s.player,{x:354,y:182});
  assert(g.place(452,118));
  g.move(1,-.65);play();g.step(77);
  assert(s.sequence.endX<430 && s.sequence.endY>=154);g.step(130);
  assert.equal(s.hits,0);close();
}
{
  const {g,s,play,close}=sandbox('stratalift');
  const id=g.place(314,232,{'tag:invulnerable':1});assert(id);
  g.move(1,0);play();g.step(77);
  g.step(30);
  const q=tail(s,'stratalift');
  assert.equal(s.hits,0);assert.equal(q.hits.length,0);
  assert(q.impactAt===undefined && !s.targets[0].control && !s.targets[0].bury);
  close();
}
// The phoenix. One timing and path serve the painter and the sweep, so a far
// target is struck by the low, visible beak in every direction. The caster is
// free at the same tick and the late fire still gets its whole burn.
{
  const {flightAt,flightEnd,lastHit,study:{join,contact,end}}=A.arts.cinder,r=17.4*Math.PI/180;
  assert(contact<lastHit && lastHit<flightEnd && flightEnd<end);
  for(let t=join+1;t<=flightEnd;t++)assert(flightAt(t).distance>flightAt(t-1).distance);
  function fly(x,y,dx,dy,places,focus=false){
    const box=sandbox('cinder',focus),{g,s,play}=box;
    Object.assign(s.player,{x,y});
    const ids=places.map(([d,off=0])=>g.place(x+d*dx-off*dy,y+d*dy+off*dx));
    assert(ids.every(Boolean));
    g.move(dx,dy);play();g.move(0,0);
    until(g,()=>!s.practiceCast);assert.equal(s.tick,195);
    return {...box,ids,q:()=>tail(s,'cinder')};
  }
  for(const [x,y,dx,dy] of [[365,232,1,0],[435,232,-1,0],[365,200,Math.cos(r),Math.sin(r)],[300,80,0,1],[300,390,0,-1]]){
    const {g,s,q,ids,close}=fly(x,y,dx,dy,[[280]]),launch={...q().launch};
    // Walk back and turn. Neither moves the bird, its lane or its fire.
    g.move(-dx,-dy);until(g,()=>q().hits.length);
    const [hit]=q().hits,{projectile:beak}=q(),target=s.targets[0];
    assert(hit.at>218 && hit.at<=lastHit && beak.z<=35);
    assert(Math.hypot(beak.x-hit.x,beak.y-hit.y)<=target.r+12);
    assert.deepEqual(q().launch,launch);
    const last=hit.at+end-contact;
    assert(last>end);until(g,()=>q().t===last);g.step();
    assert(!s.tails);assert.equal(s.hits,1);assert.deepEqual(events(s,'miss'),[]);
    assert.equal(s.targets[0].id,ids[0]);close();
  }
  // Close range is unchanged. Everyone on the lane is struck once, in order.
  {
    const {g,s,q,ids,close}=fly(365,232,1,0,[[104],[132],[183],[235],[285]]);
    let seen;until(g,()=>{seen=q()??seen;return !s.tails;});
    assert.deepEqual(seen.confirmedTargets,ids);assert.equal(s.hits,5);
    assert.deepEqual(seen.hits.slice(0,3).map(h=>h.at),[178,contact,200]);
    assert(seen.hits.every((h,i)=>!i || h.at>seen.hits[i-1].at));close();
  }
  // Beyond the run, beside the lane, behind a barrier and past the map edge.
  for(const [x,y,dx,places,blocked] of [[365,232,1,[[318]],false],[365,232,1,[[230,36]],false],
    [280,147,1,[[240]],true],[640,232,1,[],true],[160,232,-1,[],true]]){
    const {g,s,q,close}=fly(x,y,dx,0,places),{bounds:b}=s.map;let seen;
    until(g,()=>{if(q()){seen=q();const p=seen.projectile;assert(p.x>=b.x && p.x<=b.x+b.w);}return !s.tails;});
    assert.equal(s.hits,0);assert.equal(!!seen.blocked,blocked);
    assert.equal(seen.t,end);assert.equal(events(s,'miss').length,1);close();
  }
  // A new coat can be lit while the last target still burns. Same inputs, same cast.
  const runs=[0,1].map(()=>{
    const {g,s,q,press,close}=fly(365,232,1,0,[[132],[280]],true),log=[];
    g.move(0,1);g.step(12);assert(press('cindercoat'));g.move(0,0);
    until(g,()=>s.coat && q().hits.length===2);
    until(g,()=>{const t=q();log.push(t?JSON.stringify([t.t,t.hits,t.projectile]):'');return !t;});
    assert(s.coat && log.length>60);assert.equal(s.hits,2);close();
    return log;
  });
  assert.deepEqual(runs[0],runs[1]);
}
console.log('Trial delivery: 14 live branches, mirrored remaps, contacts and misses, recovery, guard, expiry, fallback and detached world effects passed.');
