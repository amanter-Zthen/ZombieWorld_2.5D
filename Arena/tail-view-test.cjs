// node Arena/tail-view-test.cjs — real street casts and in-memory canvas traces.
'use strict';
const {ok,equal,deepEqual,notDeepEqual}=require('node:assert/strict');
const path=require('node:path'),{page,loadFixture}=require('./fixture-catalog.cjs');
const scripts=page.filter(src=>!src.startsWith('ui/'));
for(const src of scripts)require(path.resolve(__dirname,src));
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
      if(key==='beginPath')ops.push([key]);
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
function paint(game,runtime=A){
  const state=JSON.stringify(game.state),trace=record(()=>runtime.draw(canvas,game));
  equal(JSON.stringify(game.state),state,'render mutated simulation state');
  return trace;
}
function bodyCount(trace){
  return trace.filter(([op,alpha,,,r,h])=>op==='ellipse' && alpha===1 && r===7.2 && h===7.9).length;
}
function street(slots=['attack','dash','jump'],tier=5){
  const game=A.create({mapId:'open-lane',config:{mode:'free',tier,guided:true,slots,focus:false}});
  for(const e of [...game.state.targets])ok(game.remove(e.id));
  return game;
}
function ordinary(id,reverse=false){
  const action=A.skillLibrary.combo(id) || A.skillLibrary.ability(id);
  ok(action,id+' missing from learned skills '+A.skillLibrary.errors.join(' / '));
  const slots=[...(action.path||[id])];
  for(const key of ['attack','dash','jump'])if(slots.length<3 && !slots.includes(key))slots.push(key);
  const game=street(reverse?slots.reverse():slots,action.tier);
  equal(game.library,A.skillLibrary);ok(!game.state.trialId);
  deepEqual([...game.config.slots],slots,id+' learned slots');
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

// Rehearsal and older recordings keep their original tracks even after
// a revised cut compiles replacement keys. The wind provider registers late.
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
  const game=ordinary('metalstrike',dx<0),s=game.state,p=s.player;
  const dash=street();
  ok(dash.press(1));dash.step();
  const {action,player,tick:dashTick}=dash.state;
  ok(action);
  const press=key=>ok(game.press(game.config.slots.indexOf(key)),key);
  D.apply('metalstrike',{effects:[]});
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
  }finally{D.apply('metalstrike',null);}
}

// Isolate the steel pass. The longest straight stroke crossing the palm
// is the hilt. Measure reach along that axis using the actual painted
// vertices so the bevel and the moving highlight cannot move the socket.
function bladeGeometry(art,p,state,hand){
  const draw=art.drawLive??art.draw;
  const points=record(()=>{
    for(const front of [false,true])draw(c,p,state,front,key=>key==='metal-blade');
  }).filter(([op])=>op==='beginPath'||op==='moveTo'||op==='lineTo')
    .map(([op,,x,y])=>op==='beginPath'?{op}:{op,x:x-hand.x,y:y-hand.y});
  if(!points.some(v=>v.op==='lineTo'))return null;
  let length=0,axis;
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i];
    if(a.op==='beginPath'||b.op!=='lineTo'||a.x*b.x+a.y*b.y>=0||Math.abs(a.x*b.y-a.y*b.x)>1e-5)continue;
    const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy);
    if(n>length){length=n;axis=[dx/n,dy/n];}
  }
  ok(axis,'missing straight grip through the drawn palm');
  const along=points.filter(v=>v.op!=='beginPath').map(v=>v.x*axis[0]+v.y*axis[1]);
  const far=Math.max(...along),back=-Math.min(...along);
  if(back>far)axis=axis.map(v=>-v);
  const reach=Math.max(far,back);
  return {tip:[hand.x+axis[0]*reach,hand.y+axis[1]*reach],axis,reach};
}
function angleGap({axis:[x,y]},{axis:[u,v]}){
  return Math.abs(Math.atan2(x*v-y*u,x*u+y*v))*180/Math.PI;
}
function saberSample(game){
  const s=game.state,id=s.sequence?.id??'metalform',art=A.arts[id];
  let state,player;
  try{
    A.arts[id]={...art,drawLive(c,p,local,front,on){
      // The unmodified simulation player intentionally has no visual gait.
      // Exercise the same pose and socket that both actual paint passes see.
      if(!local.sequence.detached){
        if(player)equal(player,p);
        player=p;
        state=local;
      }
      art.drawLive(c,p,local,front,on);
    }};
    const trace=paint(game);
    equal(bodyCount(trace),1);
    const p=player,q=state.sequence,hand=P.hand(p,q),x=hand.x-p.x,y=hand.y-p.y+p.z;
    const projected=A.projected(s.player);
    deepEqual([p.x,p.y,p.z],[projected.x,projected.y,projected.z]);
    if(p.bodyFrame)deepEqual(hand,P.joints(p,{guardPose:p.bodyFrame.pose}).rh);
    ok(trace.some(([op,alpha,u,v,r])=>op==='ellipse' && alpha===1 && (r===3.4 || r===4.4) &&
      Math.hypot(u-x,v-y)<1e-7),'saber and drawn hand separated');
    const blade=bladeGeometry(art,p,state,hand);
    ok(blade && blade.reach>15,'missing blade beyond the guard');
    const {tip,axis,reach}=blade;
    return {palm:[x,y],tip:[tip[0]-p.x,tip[1]-p.y+p.z],axis,reach,tier:q.metalTier,from:q.from,pose:q.guardPose};
  }finally{A.arts[id]=art;}
}

// A carried weapon shares the player's depth. With a dummy on either
// side of that depth, the gate must still cover a blade passing behind it.
for(const dx of [-1,1]){
  const game=street(),s=game.state,art=A.arts.metalform;
  const x=dx>0?320:480,mark=x+22*dx;
  Object.assign(s.player,{x,y:150,fx:dx});
  ok(game.place(mark,125));ok(game.place(mark,166));
  s.saber={since:0,until:1200,tier:4,castId:'held',variant:0};
  try{
    A.arts.metalform={...art,drawLive(c,p,state,front,on){
      ops.push(['saber',front]);
      art.drawLive(c,p,state,front,on);
    }};
    const trace=paint(game);
    const at=(x,y)=>trace.findIndex(([op,,u,v])=>op==='translate' && u===x && v===y);
    const blade=trace.filter(([op])=>op==='saber');
    deepEqual(blade,[['saber',false],['saber',true]]);
    const back=trace.indexOf(blade[0]),front=trace.indexOf(blade[1]);
    ok(at(mark,125)>=0 && at(mark,125)<back && bodyCount(trace.slice(back,front))===1);
    ok(front<at(360,140) && at(360,140)<at(mark,166));
  }finally{A.arts.metalform=art;}
}

// The triangle yields to the overhead draw. A shatter has its own clock
// and depth after the player is free to cross in front of or behind it.
function triangle(trace){
  return trace.find(([op,,x,y],i)=>op==='moveTo' && x===-5 && y===-2 &&
    trace[i+1]?.[0]==='lineTo' && trace[i+1][2]===0 && trace[i+1][3]===3)?.[1]??0;
}
for(const dx of [-1,1])for(const tier of [3,4,5])for(const manual of [false,true]){
  const game=ordinary('metalform');
  const s=game.state,p=s.player,art=A.arts.metalform;
  try{
    Object.assign(p,{x:dx<0?610:210,fx:dx});
    game.configure({tier});
    equal(triangle(paint(game)),1);
    game.move(dx,0);ok(game.press(0));game.move(0,0);
    game.step(19);
    const fading=triangle(paint(game));ok(fading>0 && fading<1);
    game.step(6);
    for(let t=24;t<=49;t++){
      equal(s.sequence.t,t);
      equal(triangle(paint(game)),0);
      game.step();
    }
    game.step(11);
    ok(!s.sequence && s.saber);
    equal(triangle(paint(game)),1);
    const {until:expiry}=s.saber;
    equal(expiry-s.saber.since,1200);
    game.configure({tier:tier===5?3:5});
    if(manual)game.step(tier===3?0:tier===4?7:27);
    else game.step(expiry-s.tick-1);
    const guard=saberSample(game);
    equal(guard.tier,tier);ok(guard.axis[0]*dx>0);
    if(manual){
      ok(game.press(0));game.step();
      equal(s.sequence.variant,3);ok(s.sequence.dismiss);
      equal(triangle(paint(game)),1);
      const entering=saberSample(game);
      const shift=Math.hypot(...guard.palm.map((v,i)=>v-entering.palm[i]));
      ok(shift<1 && angleGap(guard,entering)<5,'dismissal lost the carried guard');
      game.step(27);ok(s.saber && !s.saberBreak);
    }
    game.step();
    const event=s.saberBreak;
    ok(event && !s.saber);
    deepEqual([event.at,event.tier,event.manual,event.dx],[s.tick,tier,manual,dx]);
    const origin=structuredClone(event);
    if(manual){
      equal(s.sequence.t,28);
      equal(typeof art.drawBreak,'function');
      equal(bladeGeometry(art,p,s,P.hand(p,s.sequence)),null);
    }
    A.arts.metalform={...art,drawLive(c,p,state,front,on){
      ok(!state.sequence.guard,'carried saber survived its shatter');
      art.drawLive(c,p,state,front,on);
    },drawBreak(c,at,e,age,front){
      deepEqual(e,origin);deepEqual(at,A.projected(origin));
      ops.push(['break',age,front]);
      art.drawBreak(c,at,e,age,front);
    }};
    for(let age=0;age<38;age++){
      if(age===(manual?10:0)){ok(!s.practiceCast);game.move(0,dx);}
      const trace=paint(game),head=trace.findIndex(([op,,,,r,h])=>op==='ellipse' && r===7.2 && h===7.9);
      const layers=trace.filter(([op])=>op==='break');
      deepEqual(layers,[['break',age,false],['break',age,true]]);
      equal(bodyCount(trace),1);
      const back=trace.indexOf(layers[0]),front=trace.indexOf(layers[1]);
      if(p.y===origin.y)ok(back<head && head<front);
      else if(p.y>origin.y)ok(front<head);
      else ok(head<back);
      if(!age)deepEqual(paint(game),trace);
      game.step();
    }
    ok(!s.saber && !s.saberBreak && !s.hits && p.y!==origin.y);
    ok(!paint(game).some(([op])=>op==='break'));
  }finally{A.arts.metalform=art;}
}

// An airborne break uses the street's north-curb projection. An older
// painter with no shatter pass must still render the unarmed player.
{
  const game=street(),s=game.state,art=A.arts.metalform;
  const bare=paint(game);
  const event=s.saberBreak=Object.freeze({at:0,x:320,y:64,z:48,dx:1,dy:0,tier:3,manual:false});
  try{
    A.arts.metalform={...art,drawBreak:undefined};
    deepEqual(paint(game),bare);
    const passes=[];
    A.arts.metalform={...art,drawBreak(c,p,e,age,front){
      deepEqual(p,A.projected(event));ok(p.z<e.z);
      passes.push([age,front]);
      c.globalAlpha=.1;
    }};
    deepEqual(paint(game),bare);
    deepEqual(passes,[[0,false],[0,true]]);
  }finally{A.arts.metalform=art;}
}

// Re-entering a cut must also inherit the previous blade angle. Checking
// only the palm missed a 78 px tip jump between the first two variants.
for(const dx of [-1,1])for(const [delay,walk] of [[0,false],[7,false],[27,false],[27,true]]){
  const game=ordinary('metalstrike');
  const s=game.state,finish=()=>until(game,()=>!s.practiceCast&&!s.action);
  D.apply('metalform',{effects:[]});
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
      ok(delta('palm')<1 && delta('tip')<5 && angleGap(old,current)<5,
        'saber re-entry '+[dx,delay,walk,variant]);
      game.move(0,0);finish();
      equal(s.tick-start,45,'guard transition changed control timing');
    }
  }finally{D.apply('metalform',null);}
}

// Drop the attack during formation or after drawing earlier. An immediate
// physical follow-up can interrupt the return in air, while a rush finishes
// its normal travel before accepting the buffered follow-up.
for(const id of ['metal','metalcut'])for(const dx of [1,-1])
for(const held of [false,true])for(const interrupt of [false,true]){
  const plan=A.skillLibrary.combo(id),game=ordinary(id,dx<0);
  const s=game.state,press=key=>ok(game.press(game.config.slots.indexOf(key)),key);
  D.apply(id,{effects:[]});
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
      const hand=gap(prev.palm,sample.palm),tip=gap(prev.tip,sample.tip),angle=angleGap(prev,sample);
      if(!i)ok(hand<1e-7 && tip<1e-7 && angle<1e-7,'snap on the first resumed tick');
      else if(i===8){
        deepEqual(sample.pose,A.nativePose(s.player,s.action,s.tick));
        ok(hand<2 && tip<10 && angle<10,'late snap on native return');
      }else{
        // A new punch can extend the arm sharply on its own contact beat.
        const punching=s.action.abilityId==='attack';
        ok(hand<(punching?15:6) && tip<40 && angle<40,'discontinuous saber return');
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
  }finally{D.apply(id,null);}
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
  ok(q.trial && q.projectile.miss);
  equal(q.projectile.phase,'flight');
  equal(q.projectile.arrival,132);
  notDeepEqual(paint(game),paint({state:{...s,tails:[]},config:game.config}),'long throw vanished at old range');
  until(game,()=>q.t===q.projectile.arrival);
  equal(q.confirmedTargets.length,0);equal(s.hits,0);
  equal(q.projectile.phase,'spent');
  deepEqual(paint(game),paint({state:{...s,tails:[]},config:game.config}),'miss generated impact feedback');
  until(game,()=>!s.tails?.length);
}
for(const x of [304,400]){
  const g=ordinary('orb',x===400),s=g.state;
  const target=g.place(x,232);ok(target);ok(g.press(g.config.slots.indexOf('orb')));
  until(g,()=>s.tails?.length);
  const tail=s.tails[0],q=tail.sequence;
  g.move(0,1);until(g,()=>q.confirmedTargets.length);
  equal(s.hits,1);equal(q.projectile.phase,'impact');
  deepEqual(q.confirmedTargets,[target]);
  ok(s.player.y!==tail.player.y);
  notDeepEqual(paint(g),paint({state:{...s,tails:[]},config:g.config}));
}

// K4 repaints the rear props through a clip after the actors. Test a
// player entering and leaving the gate, a future hit, and a bystander
// who is never struck even though another dummy is hit in the same cast.
for(const [x,y,marks] of [[300,172,[]],[400,172,[]],[330,178,[[400,166]]],
                         [300,172,[[400,166],[202,172]]]]){
  const game=ordinary('thunderfall',marks.length===2),s=game.state,art=A.arts.thunderfall;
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
      equal(q.trial,true);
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
  }finally{A.arts.thunderfall=art;}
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
  const g=ordinary('metalform'),s=g.state,hand=[],guard=A.arts.metalform;
  const old=A.arts.metalform;
  ok(g.press(0));until(g,()=>!s.practiceCast);ok(s.saber);
  try{
    A.arts.metalform={...guard,drawLive(c,p,state,front){
      const q=state.sequence;
      equal(state.targets.length,0);
      ok(q.live && q.guard && q.trial);
      equal(q.from?.variant,s.idleReturn?.variant);
      if(q.from)deepEqual(P.hand(p,q),P.hand(p,q.from));
      hand.push([front,P.grip(p,q).palm]);
    }};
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
// A mixed loadout keeps a held blade or burning coat attached while the
// other family owns the body. The active cut paints its own gear once.
for(const [key,other] of [['metalform','stratalift'],['cindercoat','orb'],
                         ['metalform','cindercoat'],['cindercoat','metalform']]){
  const g=street([key,other,'attack']),s=g.state,art=A.arts[key],passes=[];
  const gear=key==='metalform'?'saber':'coat';
  ok(g.press(0));g.step(90);
  const held=s[gear];ok(held);
  const mixed=other==='cindercoat' || other==='metalform';
  try{
    A.arts[key]={...art,drawLive(c,p,state,front,on){
      const q=state.sequence;
      ok(q.guard && q.live);equal(q[gear],held);deepEqual(state.targets,[]);
      deepEqual(q.guardPose,P.frame(p,s.sequence));
      deepEqual(P.hand(p,q),P.hand(p,s.sequence));
      passes.push(front);art.drawLive(c,p,state,front,on);
    }};
    ok(g.press(1));
    for(const steps of [1,24,22]){
      g.step(steps);equal(s.sequence.id,other);equal(s[gear],held);
      equal(bodyCount(paint(g)),1,key+' + '+other);
      deepEqual(passes.splice(0),[false,true],key+' hidden during '+other);
    }
    if(mixed){
      until(g,()=>!s.practiceCast);
      ok(s.saber && s.coat && g.press(2));g.step(5);
      equal(s.sequence.id,other==='metalform'?'metalstrike':'cinderstrike');
      equal(bodyCount(paint(g)),1);
      deepEqual(passes.splice(0),[false,true],key+' hidden during equipped attack');
    }
  }finally{A.arts[key]=art;}
  if(mixed){
    until(g,()=>!s.practiceCast);
    ok(s.saber && s.coat && s.tails?.[0].sequence.detached);
    equal(bodyCount(paint(g)),1);
  }
}
// The pinned target keeps its authored lean after ordinary recoil stops.
// Left mirrors the pile while either vertical lane exposes the right side.
for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const game=ordinary('stratalift',dx<0||dy<0),s=game.state;
  D.apply('stratalift',{effects:[]});
  try{
    Object.assign(s.player,{x:dx<0?610:210,y:dy<0?311:232});
    ok(game.place(s.player.x+dx*104,s.player.y+dy*104));
    game.move(dx,dy);
    ok(game.press(game.config.slots.indexOf('stratalift')));
    until(game,()=>s.targets[0].control==='pinned' && !s.targets[0].flash);
    const t=s.targets[0],pose=A.arts.stratalift.react(t.reaction.age,{x:0,y:0});
    const lean=(dx<0?-1:1)*pose.dx*.21*pose.flash/23;
    deepEqual([t.dx,t.dy,t.flash],[dx,dy,0]);
    ok(t.bury>0 && Math.abs(lean)>.1);
    ok(paint(game).some(([op,,r])=>op==='rotate' && Math.abs(r-lean)<1e-9));
  }finally{D.apply('stratalift',null);}
}

// Early water contact pushes the actual target. The heel burst waits
// for the stamp, and dropping the third key leaves the moving wave.
for(const finish of [false,true]){
  const g=ordinary('tide',finish),s=g.state,press=key=>ok(g.press(g.config.slots.indexOf(key)));
  const target=g.place(330,232),side=g.place(330,293);ok(target && side);
  press('tidecall');press('dash');
  if(finish)press('jump');
  until(g,()=>s.hits>0);
  const q=s.sequence;
  ok(q.trial && q.live);deepEqual(q.confirmedTargets,[target]);
  equal(bodyCount(paint(g)),1);
  if(finish){
    equal(q.id,'tide');ok(q.t<q.contact && q.impactX==null);
    until(g,()=>s.sequence.t===q.contact);
    const stamp=s.sequence;
    ok(Number.isFinite(stamp.impactX));equal(stamp.impactAt,q.contact);
    deepEqual(D.confirmed(s).map(t=>t.id),[target]);
    equal(bodyCount(paint(g)),1);
  }else{
    equal(q.id,'tidecall');ok(q.tideSlide);
    deepEqual(P.frame(s.player,q).q,A.nativePose(q.bridge.player,q.bridge.action,q.bridge.tick).q);
  }
  until(g,()=>s.tails?.length);
  equal(s.tails[0].sequence.id,finish?'tide':'tidecall');
  equal(s.hits,1);equal(s.targets.find(t=>t.id===side).flash,0);
  ok(!s.practiceCast && !s.action);equal(bodyCount(paint(g)),1);
}

// Preserve the real pose on the authored call and the last airborne edge.
// A jump without attack equipped still has its own second rise and landing.
for(const dx of [1,-1])for(const age of [56,94]){
  const game=age===56?ordinary('windstep',dx<0):street(['dash','windstepbase','jump'],3),s=game.state;
  const press=key=>ok(game.press(game.config.slots.indexOf(key)),key);
  const {second,variantPoses}=A.arts.windstepbase;
  ok(second && typeof variantPoses?.[1]==='function');
  Object.assign(s.player,{x:dx<0?610:210,fx:dx});
  game.move(dx,0);press('jump');game.step(age);
  const pose=A.nativePose(s.player,s.action,s.tick);
  press('windstepbase');game.move(0,0);
  deepEqual(P.frame(s.player,s.sequence),pose);
  const plant=s.sequence.plant,landing=age+second.recoverAt-s.sequence.t;
  deepEqual([plant.x,plant.y,plant.z],[s.player.x,s.player.y,s.player.z]);
  let peak=0,distinct=false;
  for(let i=0;i<300 && s.tick<landing;i++){
    const q=s.sequence;ok(q.second && q.trial && q.variant===1);equal(q.id,'windstepbase');
    if(q.t<=second.join)deepEqual([s.player.x,s.player.y,s.player.z],[plant.x,plant.y,plant.z]);
    if(q.t>=second.join){
      peak=Math.max(peak,s.player.z);
      const normal=P.frame(s.player,{...q,variant:0});
      if(P.frame(s.player,q).q.some((v,i)=>Math.abs(v-normal.q[i])>.01))distinct=true;
      if(q.t===second.join || q.t===second.contact || q.t%12===0 || q.t===second.recoverAt-1)
        equal(bodyCount(paint(game)),1,'second rise '+q.t);
    }
    game.step();
  }
  equal(s.tick,landing);ok(distinct);
  if(age===56)ok(Math.abs(peak-98.94)<1);
  else ok(peak>51 && peak<98.94);
  equal(s.player.z,0);ok(!s.practiceCast && !s.sequence);
  equal(s.idleReturn.variant,1);equal(s.tails[0].sequence.variant,1);
  equal(bodyCount(paint(game)),1);
  press(age===56?'attack':'dash');game.step();ok(s.action);equal(bodyCount(paint(game)),1);
}

// Use the public input path. A release must return control even if a
// projectile, weapon, coat or an entire visual tail is still on screen.
function exercise(runtime,game,id,keys,revised,allFrames=false){
  const s=game.state,study=runtime.sequence.studyFor(id),direction=runtime.direction;
  for(const key of keys)ok(game.press(game.config.slots.indexOf(key)),id+' input '+key);
  let active=false,released=false,deadline=study.end+2;
  for(let i=0;i<=deadline;i++){
    game.step();
    const q=s.sequence ?? s.tails?.[0]?.sequence;
    const start=!active && s.sequence?.id===id;
    if(start){
      active=true;
      // A buffered body opener may finish several native samples before
      // the new study takes over. Cover its entire remaining local clock.
      if(allFrames)deadline+=Math.max(0,i-q.t);
    }
    const exit=active && !released && !s.sequence;
    if(exit){
      released=true;
      ok(!s.practiceCast && !s.action,id+' still locked after release');
      ok(game.move(0,1));
    }
    if(q?.id===id){
      ok(q.live,id+' lost live tracking');equal(!!q.trial,revised,id+' revision');
      equal(q.worldRate,1,id+' slowed with focus off');
    }
    if(!allFrames && !start && !exit && i!==study.end && ![study.join,study.contact,study.peak].includes(q?.t))continue;
    const trace=paint(game,runtime);
    // A derived cast can still use the original lightning charge and its
    // face-lighting pass. Require the same position on both draws.
    const relight=q?.id===id && runtime.arts[id]?.element==='E-07';
    if(!q?.detached && relight && bodyCount(trace)===2){
      const heads=trace.filter(([op,a,,,r,h])=>op==='ellipse' && a===1 && r===7.2 && h===7.9);
      deepEqual(heads[0],heads[1],id+' displaced relight');
    }else equal(bodyCount(trace),1,id+' body at '+i);
    if(runtime===A){
      const tick=s.tick;
      try{
        game.pause(true);game.step(2);equal(s.tick,tick);
        direction.apply(id,{effects:[]});equal(direction.read(id).effects.length,0);
        deepEqual(paint(game),trace,id+' changed on paused redraw with hidden review layers at '+i);
      }finally{direction.apply(id,null);game.pause(false);}
    }
  }
  ok(active && released,id+' never completed its live cut');
  equal(s.hits,0);equal(s.targets.length,0);
}
const learned=[...A.skillLibrary.combos,...A.skillLibrary.abilities];
for(const row of learned)for(const reverse of [false,true]){
  const game=ordinary(row.id,reverse);
  exercise(A,game,row.studyId,row.path||[row.id],row.delivery==='authored'||row.acceptedRevision>0);
}

// Recreate the historical submissions without today's unrelated drafts.
const draft=loadFixture(rows=>{
  for(let i=rows.length-1;i>=0;i--){
    const row=rows[i];
    if(row.delivery==='authored')rows.splice(i,1);
    else if(row.acceptedRevision){
      // Rising already brings its shared orb single into comparison.
      row.acceptedRevision=0;row.pendingRevision=row.kind==='combo';
    }
  }
});
function reviewPaths(api){
  const live=api.create({mapId:'open-lane',config:{mode:'free',focus:false}});
  for(const e of [...live.state.targets])ok(live.remove(e.id));
  const snapshot=()=>JSON.stringify([live.state,live.config,live.tape()]),before=snapshot();
  const branches=new Set();
  for(const family of api.trials.list())for(const branch of family.branches){
    const plan=api.trials.prepare(family.id,branch.id);
    ok(plan.ok,branch.id+' '+plan.errors.join(' / '));
    const {game,dispose}=api.createTrial(live,plan);
    try{
      equal(game.state.trialId,family.id);
      ok(!branches.has(branch.id),branch.id+' repeated in review');
      exercise(api,game,plan.targetId||branch.id,plan.path,true,api===A);
      branches.add(branch.id);
    }finally{dispose();}
    equal(snapshot(),before);
  }
  return branches.size;
}
const historical=reviewPaths(draft);
ok(draft.trials.prepare('emberstock').ok);
equal(historical,24);
const current=reviewPaths(A);
console.log('Arena tail view passed fixed anchors, lightning prop masks, one-body handoffs, idle exit, 16 saber returns, 12 shatters, hits, misses, steering, '+learned.length+' ordinary actions in both slot orders, '+historical+' historical and '+current+' live review paths.');
