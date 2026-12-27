// node Arena/tail-view-test.cjs — real street casts and in-memory canvas traces.
'use strict';
const {ok,equal,deepEqual,notDeepEqual}=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
for(const [,src] of fs.readFileSync(path.join(__dirname,'index.html'),'utf8').matchAll(/<script src="([^"]+)"/g)){
  if(!src.startsWith('ui/'))require(path.resolve(__dirname,src));
}
const A=globalThis.Arena,P=A.performance,D=A.direction;
const stack=[];
let ops;
const c=new Proxy({globalAlpha:1},{
  get(o,key){
    if(key in o)return o[key];
    return (...args)=>{
      for(const n of args)if(typeof n==='number')ok(Number.isFinite(n),String(key));
      if(key==='save')stack.push(o.globalAlpha);
      if(key==='restore'){ok(stack.length);o.globalAlpha=stack.pop();}
      if(key==='createLinearGradient')ops.push([key,o.globalAlpha,...args]);
      if(key==='createRadialGradient'||key==='createLinearGradient')return {addColorStop(){}};
      if(['setTransform','translate','rotate','ellipse','fillRect','rect','moveTo','lineTo'].includes(key))
        ops.push([key,o.globalAlpha,...args]);
    };
  }
});
const canvas={width:800,height:450,getContext:()=>c,ownerDocument:{createElement:()=>({getContext:()=>c})}};
function record(fn){
  ops=[];fn();equal(stack.length,0);equal(c.globalAlpha,1);return ops;
}
function paint(game){
  const state=JSON.stringify(game.state),trace=record(()=>A.draw(canvas,game));
  equal(JSON.stringify(game.state),state,'render mutated simulation state');
  return trace;
}
function bodyCount(trace){
  return trace.filter(([op,alpha,,,r,h])=>op==='ellipse' && alpha===1 && r===7.2 && h===7.9).length;
}
function street(slots=['attack','dash','jump']){
  const game=A.create({mapId:'open-lane',config:{mode:'free',tier:5,guided:true,slots,focus:false}});
  for(const e of [...game.state.targets])ok(game.remove(e.id));
  return game;
}
function until(game,done,max=300){
  for(let i=0;i<max&&!done();i++)game.step();
  ok(done(),'street did not reach expected state');
}
paint(street()); // Cache only the static street.

// A rehearsal painter can assume a scripted partner. With that partner
// missing, the player can still be drawn and no substitute target appears.
for(const id of ['briar','metalstrike','thunderseed','cinderstrike']){
  const cut=A.sequence.cut(id),state={...cut.frames[cut.contact],targets:[]};
  equal(bodyCount(paint({state,reviewId:id,config:cut.config})),1,id);
  equal(state.targets.length,0);
}

// Rehearsal and ordinary play keep their approved tracks even after a
// trial compiles replacement keys. The wind provider registers late.
for(const id of ['tide','rising']){
  const saved=A.arts[id],wind=A.wind,p={x:360,y:232,z:0},q={id,t:0};
  const base=record(()=>P.draw(c,p,q)), original=P.hand(p,q);
  let calls=0;
  function build(helpers){
    calls++;
    const keys=helpers.original(id);
    keys[0].q[10]+=6;
    return keys;
  }
  try{
    if(saved)A.arts[id]={...saved,trialPoses:build};
    else A.wind={...wind,trialPoses:{[id]:build}};
    deepEqual(P.hand(p,{...q,trial:1}),original);
    equal(calls,0);
    const variant=P.hand(p,{...q,live:true,trial:true});
    notDeepEqual(variant,original);
    notDeepEqual(record(()=>P.draw(c,p,{...q,trial:true})),base);
    deepEqual(P.hand(p,{id:'orb',t:20,trial:true,bridge:{id,t:0,weight:1}}),variant);
    equal(calls,1);
    deepEqual(record(()=>P.draw(c,p,q)),base);
    deepEqual(P.hand(p,{...q,live:true,trial:false}),original);
  }finally{if(saved)A.arts[id]=saved;A.wind=wind;}
}

{
  // The outgoing cut keeps its own arm path even after the next strike
  // advances the selector. Rehearsals ignore all the variant builders.
  const id='metalstrike',saved=A.arts[id],p={x:360,y:232,z:0},q={id,t:0,trial:true};
  const base=P.hand(p,{id,t:0}),calls=[0,0,0];
  const build=i=>helpers=>{
    calls[i]++;
    const keys=helpers.original(id);
    keys[0].q[10]+=(i+1)*3;
    return keys;
  };
  try{
    A.arts[id]={...saved,trialPoses:build(0),variantPoses:[,build(1),build(2)]};
    const first=P.hand(p,{...q,variant:1}),second=P.hand(p,{...q,variant:2});
    notDeepEqual(first,second);
    deepEqual(P.hand(p,{...q,variant:2,bridge:{id,t:0,variant:1,weight:1}}),first);
    deepEqual(P.hand(p,{...q,variant:2,settle:0}),second);
    deepEqual(P.hand(p,{...q,variant:0}),P.hand(p,q));
    deepEqual(P.hand(p,{id,t:0,variant:1}),base);
    deepEqual(calls,[1,1,1]);
  }finally{A.arts[id]=saved;}
}

// Attacking with a drawn saber interrupts the actual standing, returning
// or moving guard. The old pose must survive the next variant selection.
for(const dx of [1,-1]){
  const plan=A.trials.prepare('metal','metalstrike');
  const {game,dispose}=A.createTrial(street(),plan),s=game.state,p=s.player;
  const dash=street();
  ok(dash.press(1));dash.step();
  const {action,player,tick:dashTick}=dash.state;
  ok(action);
  const press=key=>ok(game.press(plan.slots.indexOf(key)),key);
  try{
    Object.assign(p,{x:dx<0?610:210,fx:dx});
    press('metalform');until(game,()=>!s.practiceCast);
    for(const [variant,mode] of [[0,'rest'],[1,'return'],[2,'walk'],[0,'immediate']]){
      if(mode==='rest')until(game,()=>!s.idleReturn);
      if(mode==='return')game.step(9);
      if(mode==='walk'){game.move(dx,0);game.step(12);}
      const idle=s.idleReturn,pose=idle?P.frame(p,{...idle,worldTick:s.tick}):A.nativePose(p,null,s.tick);
      if(mode==='return')ok(pose.native>0 && pose.native<1);
      else equal(pose.native,1);
      const old=P.hand(p,{guardPose:pose}),target=game.place(p.x+dx*54,p.y);
      ok(target);
      const tick=s.tick,hits=s.hits;
      press('attack');game.step();
      const q=s.sequence,first=P.hand(p,q);
      equal(q.id,'metalstrike');equal(q.variant,variant);equal(q.dx,dx);
      deepEqual(q.bridge.pose,pose);
      ok(Math.hypot(first.x-old.x,first.y-old.y)<1,'guard jumped on '+mode+' re-entry');
      // An explicit snapshot wins over both clip fallbacks. A current
      // return to idle still takes precedence over the outgoing bridge.
      const bridge={...q.bridge,action,player,tick:dashTick,weight:1};
      deepEqual(P.frame(p,{...q,bridge}),pose);
      deepEqual(P.frame(p,{...q,settle:1}),A.nativePose(p,null,q.worldTick));
      for(let step=0;step<8;step++){
        equal(bodyCount(paint(game)),1);
        deepEqual(s.sequence.bridge.pose,pose);
        game.step();
      }
      ok(!s.sequence.bridge);
      until(game,()=>s.hits>hits);
      equal(s.sequence.t,90);
      deepEqual(P.hand(p,s.sequence),P.hand(p,{id:q.id,t:90,trial:true,dx,dy:0,variant}));
      equal(s.sequence.hits[0].targetId,target);
      until(game,()=>!s.practiceCast);
      equal(s.hits,hits+1);
      equal(s.tick-tick,45);
      ok(game.remove(target));
    }
  }finally{dispose();}
}

// Read the live painter's first blade gradient. It runs from the collar to
// the far end of the spine. Remove root travel from both the tip and palm.
function saberSample(game){
  const s=game.state,p=A.projected(s.player),id=s.sequence?.id??'metalform',art=A.arts[id];
  let q,tip;
  try{
    A.arts[id]={...art,drawLive(c,p,state,front,on){
      q=state.sequence;
      const start=ops.length;
      art.drawLive(c,p,state,front,on);
      tip??=ops.slice(start).find(([key])=>key==='createLinearGradient');
    }};
    const trace=paint(game);
    equal(bodyCount(trace),1);
    const hand=P.hand(p,q),x=hand.x-p.x,y=hand.y-p.y+p.z;
    ok(trace.some(([op,alpha,u,v,r])=>op==='ellipse' && alpha===1 && (r===3.4 || r===4.4) &&
      Math.hypot(u-x,v-y)<1e-7),'saber and drawn hand separated');
    ok(tip,'missing saber');
    return {palm:[x,y],tip:[tip[4]-p.x,tip[5]-p.y+p.z],from:q.from,pose:q.guardPose};
  }finally{A.arts[id]=art;}
}

// Re-entering a cut must also inherit the previous blade angle. Checking
// only the palm missed a 78 px tip jump between the first two variants.
for(const dx of [-1,1])for(const [delay,walk] of [[0,false],[7,false],[27,false],[27,true]]){
  const plan=A.trials.prepare('metal','metalstrike'),{game,dispose}=A.createTrial(street(),plan);
  const s=game.state,finish=()=>until(game,()=>!s.practiceCast&&!s.action);
  try{
    Object.assign(s.player,{x:dx<0?610:210,fx:dx});
    game.move(dx,0);ok(game.press(0));game.move(0,0);finish();
    for(const variant of [0,1,2]){
      if(walk)game.move(dx,0);
      game.step(delay);
      const old=saberSample(game),start=s.tick;
      ok(game.press(1));game.step();
      const current=saberSample(game);
      equal(s.sequence.variant,variant);
      const delta=key=>Math.hypot(...current[key].map((v,i)=>v-old[key][i]));
      ok(delta('palm')<1 && delta('tip')<5,'saber re-entry '+[dx,delay,walk,variant]);
      game.move(0,0);finish();
      equal(s.tick-start,45,'guard transition changed control timing');
    }
  }finally{dispose();}
}

// Drop the attack during formation or after drawing earlier. An immediate
// physical follow-up can interrupt the return in air, while a rush finishes
// its normal travel before accepting the buffered follow-up.
for(const id of ['metal','metalcut'])for(const dx of [1,-1])
for(const held of [false,true])for(const interrupt of [false,true]){
  const plan=A.trials.prepare('metal',id),{game,dispose}=A.createTrial(street(),plan);
  const s=game.state,press=key=>ok(game.press(plan.slots.indexOf(key)),key);
  try{
    Object.assign(s.player,{x:dx<0?610:210,fx:dx});
    press('metalform');
    if(held)game.step(88);
    press(plan.path[1]);
    until(game,()=>game.offer()?.left===1);
    const outgoing=s.sequence,old=saberSample(game),weapon=s.saber;
    ok(!outgoing.bridge && !outgoing.committed);
    game.step();
    const resumed=s.action,from=resumed.returnFrom,tick=s.tick;
    equal(from.t,outgoing.t);equal(from.id,id);equal(from.tick,tick);
    const handoff=Math.max(0,A.handoff(A.motionById(resumed.motionId))-resumed.age)+1;
    equal(s.history.length,2);equal(resumed.abilityId,plan.path[1]);
    const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
    let prev=old;
    for(let i=0;i<=8;i++){
      const sample=saberSample(game);
      equal(sample.from?.settle,i<8?i/8:undefined);
      const hand=gap(prev.palm,sample.palm),tip=gap(prev.tip,sample.tip);
      if(!i)ok(hand<1e-7 && tip<1e-7,'snap on the first resumed tick');
      else if(i===8){
        deepEqual(sample.pose,A.nativePose(s.player,s.action,s.tick));
        ok(hand<2 && tip<10,'late snap on native return');
      }else{
        // A new punch can extend the arm sharply on its own contact beat.
        const punching=s.action.abilityId==='attack';
        ok(hand<(punching?15:6) && tip<40,'discontinuous saber return');
      }
      prev=sample;
      if(!i && interrupt)press('attack');
      if(i<8)game.step();
    }
    if(interrupt){
      until(game,()=>s.action!==resumed);
      equal(s.action.abilityId,'attack');
      equal(s.tick-s.action.age+1-tick,handoff,'visual return delayed the native action');
      if(id==='metal')deepEqual(s.action.transition.returnFrom,from);
      else ok(!Object.hasOwn(s.action.transition,'returnFrom'));
    }
    until(game,()=>!s.action && !s.player.z);
    equal(s.saber,weapon);equal(s.hits,0);
    equal(s.events.filter(e=>e.type==='land').length,id==='metal'?1:0);
    equal(s.history.length,interrupt?3:2);
    ok(!s.cooldowns['skill.'+id] && !s.events.some(e=>e.type==='route'));
  }finally{dispose();}
}

{
  // Handed local lateral axis, independent height, historic corrections and
  // the unrotated rehearsal all use the same marks.
  const p={x:315,y:248,z:3},q={id:'orb',t:92,live:true,originX:300,originY:240,dx:0,dy:-1,
    corrections:[{at:36,x:2,y:-1},{at:70,x:8,y:4}]};
  const space=D.space(p,q);
  deepEqual(space.point(375,237,8,15),{x:305,y:225,z:8});
  deepEqual(space.point(375,237,8,36),{x:307,y:224,z:8});
  deepEqual(space.offset(15,5,8),{x:313,y:229,z:8});
  deepEqual(space.project(space.offset(15,5,8)),{x:313,y:221});
  deepEqual(space.project({x:302,y:240}),{x:302,y:240});
  deepEqual(D.space(p,{id:'orb',t:30}).point(381,247,9),{x:381,y:247,z:9});
  deepEqual(D.space(p,{...q,dx:-1,dy:0}).offset(20,-5,11,0),{x:280,y:245,z:11});
  const original=space.root(36);
  p.x+=42;p.y-=13;
  deepEqual(D.space(p,q).root(36),original);
  const old={id:'thunderseed',t:45,dx:-1,dy:0};
  for(const weight of [0,.25,.5,.75,1]){
    const s={...q,bridge:{...old,weight}};
    equal(bodyCount(record(()=>P.draw(c,p,s))),1);
    for(const side of [-1,1]){
      const g=P.grip(p,s,side);
      deepEqual(g.palm,P.hand(p,s,side));
      deepEqual(g.palm,P.joints(p,s)[side>0?'rh':'lh']);
      equal(g.side,side);equal(g.front,g.depth>=0);
      ok(Math.abs(Math.hypot(g.forearm.x,g.forearm.y)-1)<1e-9);
      if(weight===1)deepEqual(g.palm,P.hand(p,old,side));
      if(weight===0)deepEqual(g.palm,P.hand(p,q,side));
    }
  }
}

{
  // Follow a released shot across steering and a new input, while an idle
  // return can paint a single body only until the player takes control.
  const game=street(['orb','dash','jump']),s=game.state;
  ok(game.press(0));until(game,()=>s.tails?.length);
  const tail=s.tails[0], q=tail.sequence, anchor=structuredClone(tail.player);
  ok(q.live && q.detached && q.projectile && s.idleReturn);
  equal(record(()=>P.draw(c,anchor,q)).length,0);
  game.step(3);
  const idle=paint(game);
  equal(bodyCount(idle),1);
  notDeepEqual(idle,paint({state:{...s,idleReturn:null},config:game.config}));
  const bare=paint({state:{...s,tails:[]},config:game.config});
  notDeepEqual(idle,bare,'released wind disappeared');
  deepEqual(idle.filter(([op])=>op==='setTransform'),bare.filter(([op])=>op==='setTransform'));
  const x=q.projectile.x;
  game.move(-1,0);
  ok(!s.idleReturn);game.step(2);
  ok(q.projectile.x>x);deepEqual(tail.player,anchor);
  ok(game.press(1));game.step();
  ok(s.action && s.tails.includes(tail));deepEqual(tail.player,anchor);
  const next=paint(game);
  equal(bodyCount(next),1);
  deepEqual(paint(game),next);
  until(game,()=>q.t>=q.contact);
  equal(q.confirmedTargets.length,0);
  equal(s.hits,0);
  equal(q.projectile.phase,'spent');
  deepEqual(paint(game),paint({state:{...s,tails:[]},config:game.config}),'miss generated impact feedback');
  until(game,()=>!s.tails?.length);
}
{
  const g=street(['orb','dash','jump']),s=g.state;
  ok(g.place(304,232));ok(g.press(0));
  until(g,()=>s.tails?.length);
  const tail=s.tails[0],q=tail.sequence;
  g.move(0,1);until(g,()=>q.confirmedTargets.length);
  ok(s.hits && q.projectile.phase==='impact');
  ok(s.player.y!==tail.player.y);
  notDeepEqual(paint(g),paint({state:{...s,tails:[]},config:g.config}));
}

// K4 repaints the rear props through a clip after the actors. Test a
// player entering and leaving the gate, a future hit, and a bystander
// who is never struck even though another dummy is hit in the same cast.
for(const [x,y,marks] of [[300,172,[]],[400,172,[]],[330,178,[[400,166]]],
                         [300,172,[[400,166],[202,172]]]]){
  const live=street(['thunderseed','dash','thunderfall']);
  const trial=marks.length===2 && A.createTrial(live,A.trials.prepare('thunder','thunderfall'));
  const game=trial?trial.game:live,s=game.state,art=A.arts.thunderfall;
  let active=0,released=0,free=0,blocked=0,anchor,planted=false;
  try{
    Object.assign(s.player,{x,y});
    const ids=marks.map(point=>game.place(...point));ok(ids.every(Boolean));
    A.arts.thunderfall={...art,drawLive(c,p,state,front,on){
      deepEqual(state.targets.map(t=>t.id),state.sequence.confirmedTargets);
      art.draw(c,p,state,front,on);
    }};
    game.move(-1,0);ok(game.press(game.config.slots.indexOf('thunderfall')));game.move(0,0);
    for(let i=0;i<150;i++){
      game.step();
      const tail=s.tails?.[0],q=s.sequence??tail?.sequence;
      if(!q)break;
      if(q.detached)game.move(1,0);
      const trace=paint(game);
      const clip=(x,y,w,h)=>trace.some(([op,,a,b,u,v])=>op==='rect' && a===x && b===y && u===w && v===h);
      ok(clip(624,105,36,44),'unobstructed crate lost its light');
      const gate=clip(360,128,80,26);
      if(marks.length)ok(!gate,'light painted over the dummy');
      if(q.detached){
        released++;
        anchor??=structuredClone(tail.player);
        deepEqual(tail.player,anchor);
        equal(bodyCount(trace),1);
        if(!marks.length){
          if(s.player.x>=360 && s.player.x<=440){blocked++;ok(!gate,'light painted over the player');}
          if(s.player.x<330 || s.player.x>470){free++;ok(gate,'stale cast blocked the gate');}
        }
      }else active++;
      if(marks.length===2 && q.t===51){
        planted=true;
        deepEqual(q.confirmedTargets,[ids[1]]);
        ok(trace.some(([op,,x,y])=>op==='translate' && x===202 && y===172),'strike left its original footprint');
      }
    }
    ok(active && released && !s.sequence && !s.tails);
    if(!marks.length)ok(free && blocked);
    if(marks.length===2)ok(planted);
    equal(s.hits,marks.length?1:0);
  }finally{A.arts.thunderfall=art;if(trial)trial.dispose();}
}

// The real falling and punch residua keep their own action. No target is
// needed for ground displacement or the pressure wake. The body stays free.
for(const key of ['quake','windpunch','tidecall','thunderseed','thunderfall']){
  const game=street([key,'dash','jump']),s=game.state;
  ok(game.press(0));until(game,()=>s.tails?.length);
  game.move(0,1);
  const tail=s.tails[0],anchor=structuredClone(tail.player);
  ok(tail.sequence.detached);
  const full=paint(game),empty=paint({state:{...s,tails:[]},config:game.config});
  equal(bodyCount(full),1,key);
  notDeepEqual(full,empty,key+' no independent effects');
  equal(full.filter(([op])=>op==='setTransform').length,1);
  game.step(3);deepEqual(tail.player,anchor);
  equal(s.hits,0);
  equal(bodyCount(paint(game)),1);
}

{
  // Observe the public art callback. No fixture changes the actual target
  // table, persistent equipment or the saved rehearsal layer mask.
  const g=street(),s=g.state,hand=[],guard=A.arts.metalform;
  const old=A.arts.metalform;
  try{
    A.arts.metalform={...guard,drawLive(c,p,state,front){
      const q=state.sequence;
      equal(state.targets.length,0);
      ok(q.live && q.guard && q.trial);
      equal(q.from?.variant,s.idleReturn?.variant);
      if(q.from)deepEqual(P.hand(p,q),P.hand(p,q.from));
      hand.push([front,P.grip(p,q).palm]);
    }};
    s.saber={since:s.tick,castId:'armed',variant:1};
    g.move(0,-1);g.step(6);
    const trace=paint(g);
    equal(bodyCount(trace),1);
    deepEqual(hand.map(row=>row[0]),[false,true]);
    deepEqual(hand[0][1],hand[1][1]);
    const p=s.player,h=hand[0][1];
    ok(trace.some(([op,,x,y,r])=>op==='ellipse' && r===3.4 &&
      Math.hypot(p.x+x-h.x,p.y-p.z+y-h.y)<1e-7),'guard did not attach to walking body');
    g.move(0,0);
    s.idleReturn={id:'metalstrike',t:104,trial:true,variant:2,settle:.3,dx:1,dy:0};
    equal(bodyCount(paint(g)),1);
    equal(hand.length,4);
  }finally{A.arts.metalform=old;}
  const mark={id:'hit',tags:{}},other={id:'bystander',tags:{}};
  const hit={targets:[other,mark],sequence:{live:true,confirmedTargets:['hit'],t:30}};
  deepEqual(D.confirmed(hit),[mark]);mark.tags['tag:invulnerable']=1;
  deepEqual(D.confirmed(hit),[]);delete mark.tags['tag:invulnerable'];
  hit.targets.pop();deepEqual(D.confirmed(hit),[]);
  hit.sequence.targetId=other.id;deepEqual(D.confirmed(hit),[],'aim alone is not contact');
}
// The pinned target keeps its authored lean after ordinary recoil stops.
// Left mirrors the pile while either vertical lane exposes the right side.
for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const plan=A.trials.prepare('strata','stratalift');
  const {game,dispose}=A.createTrial(street(),plan),s=game.state;
  try{
    Object.assign(s.player,{x:dx<0?610:210,y:dy<0?311:232});
    ok(game.place(s.player.x+dx*104,s.player.y+dy*104));
    game.move(dx,dy);
    for(const key of plan.path)ok(game.press(plan.slots.indexOf(key)));
    until(game,()=>s.targets[0].control==='pinned' && !s.targets[0].flash);
    const t=s.targets[0],pose=A.arts.stratalift.react(t.reaction.age,{x:0,y:0});
    const lean=(dx<0?-1:1)*pose.dx*.21*pose.flash/23;
    deepEqual([t.dx,t.dy,t.flash],[dx,dy,0]);
    ok(t.bury>0 && Math.abs(lean)>.1);
    ok(paint(game).some(([op,,r])=>op==='rotate' && Math.abs(r-lean)<1e-9));
  }finally{dispose();}
}

// Drive the pending sandbox through real key edges on an empty street.
// No performer may depend on a rehearsal dummy or replay a second body
// when a passive weapon and a detached strike coexist.
let branches=0;
for(const family of A.trials.list()){
  if(family.revision)continue;
  for(const branch of family.branches){
    const plan=A.trials.prepare(family.id,branch.id);
    ok(plan.ok,branch.id+' '+plan.errors.join(' / '));
    const live=street(),before=JSON.stringify(live.state);
    const {game,dispose}=A.createTrial(live,plan),s=game.state;
    try{
      for(const key of plan.path)ok(game.press(plan.slots.indexOf(key)),branch.id);
      const study=A.sequence.studyFor(branch.id);
      let released=false;
      for(let i=0;i<=study.end+2;i++){
        game.step();
        const q=s.sequence ?? s.tails?.[0]?.sequence;
        const exit=!released && !s.sequence && (s.tails?.length || s.saber || s.coat);
        if(exit){released=true;game.move(0,1);}
        if(exit || q?.t===study.join || q?.t===study.contact || q?.t===study.peak || i===study.end)
          equal(bodyCount(paint(game)),1,branch.id+' body at '+i);
      }
      equal(s.hits,0);
      branches++;
    }finally{dispose();}
    equal(JSON.stringify(live.state),before);
  }
}
console.log('Arena tail view passed fixed anchors, lightning prop masks, one-body handoffs, idle exit, 16 saber returns, hits, misses, steering and '+branches+' pending branches.');
