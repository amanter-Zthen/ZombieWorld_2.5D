// node Arena/live-vfx-test.cjs — normal slot casts, in-memory Canvas calls only.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const index=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,src] of index.matchAll(/<script src="([^"]+)"/g)){
  if(src.startsWith('ui/'))break;
  require(path.join(__dirname,src));
}
const A=globalThis.Arena;
function cast(id,x,y,dx,dy,targets=[],archived=false){
  const slots=id.startsWith('tide')?['tidecall','dash','jump']:['thunderseed','dash','thunderfall'];
  const game=A.create({mapId:'open-lane',config:{mode:'free',guided:true,tier:5,focus:false,slots}});
  for(const target of game.state.targets.slice())assert(game.remove(target.id));
  if(archived){
    const tape=game.tape();
    tape.rules=tape.rules.replace(/^\[13,/, '[12,');
    tape.skills={tidecall:'5372-c20d67b3','skill.tide':'8215-386b40ac'};
    game.replay(tape);
  }
  Object.assign(game.state.player,{x,y});
  for(const point of targets)assert(game.place(...point));
  game.move(dx,dy);
  const keys=id==='tide'||id==='thunder'?[0,1,2]:[slots.indexOf(id)];
  for(const slot of keys)assert(game.press(slot));
  game.move(-dx,-dy);
  return game;
}
function at(game,t){
  const s=game.state;
  // Each fixture fires one cast. The shot can outlive control of its caster.
  const sample=()=>s.sequence ? s : s.tails?.[0];
  for(let i=0;i<t+75 && (sample()?.sequence.t??-1)<t;i++)game.step();
  const frame=sample();
  assert.equal(frame?.sequence.t,t);
  assert.equal(frame.sequence.live,true);
  if(frame===s)return s;
  assert.equal(s.tails.length,1);
  assert.equal(frame.sequence.detached,true);
  return {...s,player:frame.player,sequence:frame.sequence};
}
function draw(s,layer){
  const ops=[],stack=[],before=JSON.stringify(s);
  const c=new Proxy({globalAlpha:1},{
    get(o,k){
      if(k in o)return o[k];
      return (...args)=>{
        for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),String(k));
        if(k==='save')stack.push(o.globalAlpha);
        if(k==='restore'){assert(stack.length);o.globalAlpha=stack.pop();}
        if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}};
        if(['fill','stroke','fillRect','translate','moveTo','lineTo','ellipse','rotate'].includes(k))ops.push([k,...args]);
      };
    }
  });
  for(const front of [false,true]){
    if(layer==='wind-front'){if(front)A.wind.front(c,s.player,s);}
    else if(layer)A.arts[s.sequence.id].draw(c,s.player,s,front,key=>key===layer);
    else A.direction.studyPass(c,s.player,s,front);
  }
  assert.equal(stack.length,0);
  assert.equal(JSON.stringify(s),before);
  if(layer!=='pulse' && layer!=='shed' && layer!=='wind-front')assert(!ops.some(([op])=>op==='rotate'),'the stage must stay upright');
  return ops;
}
const near=(ops,name,x,y,r=1e-6)=>ops.some(([op,a,b])=>op===name && Math.hypot(a-x,b-y)<r);
const wet=(ops,x,y,r=7)=>near(ops,'fillRect',x,y,r);

// The shot starts at the right fist in the actual projected pose, even
// when that arm changes depth order. Its tip respects the northern barrier.
for(const [x,y,dx,dy] of [[236,145,1,0],[600,230,-1,0],[262,180,.6,.8],[398,270,0,-1]]){
  const s=at(cast('thunderseed',x,y,dx,dy),59),q=s.sequence;
  assert.deepEqual([q.dx,q.dy],[dx,dy]);
  const hand=A.performance.hand(s.player,q),fx=draw(s,'shuttle');
  const u=hand.x+3*dx,v=hand.y+3*dy,a=q.endX-u,b=q.endY-21-v,d=Math.hypot(a,b);
  assert(near(fx,'translate',u+12*a/d,v+12*b/d),'first spill from the projected fist');
  assert(near(fx,'translate',q.endX,q.endY-21),'bolt tip');
  if(x===236)assert(q.endX<360 && q.endX>358,'clipped by the barrier');
  assert.equal(draw(s,'burst').length,0);
  assert(draw(s).length>50);
}
{
  const g=cast('thunderseed',598,235,-1,0,[[345,280],[514,235]]),s=at(g,61);
  const [bystander,target]=s.targets;
  assert.equal(s.sequence.targetId,target.id);
  const fx=draw(s,'burst');
  assert(near(fx,'moveTo',target.x,target.y-target.z-20,30));
  assert(!near(fx,'moveTo',bystander.x,bystander.y,50));
  assert(g.remove(target.id));
  assert.equal(draw(s,'burst').length,0,'no transfer to a bystander');
}

// The actor and struck target travel independently of the planted channel.
{
  const g=cast('thunder',600,234,-1,0,[[690,380],[505,234]]),s=at(g,104);
  const {x,y,targetId}=s.sequence.strikes[0],start=s.player.x;
  assert.equal(targetId,s.targets[1].id);
  assert(near(draw(s,'lance'),'translate',x,y));
  at(g,120);
  assert(s.player.x<start && s.targets[1].x<x);
  assert(near(draw(s,'lance'),'translate',x,y),'K5 foot moved with the actor');
  assert.deepEqual(draw(s),draw(s));
}
{
  const g=cast('thunder',78,234,-1,0),s=at(g,104);
  const foot=draw(s,'lance').find(([op])=>op==='translate');
  at(g,126);
  assert(s.sequence.corrections.length && !s.sequence.confirmedTargets.length);
  assert(near(draw(s,'lance'),...foot),'later collision displaced an old bolt');
}
{
  const g=cast('thunderfall',344,289,0,-1),s=at(g,18);
  // First K4 foot is 54 behind and 19 to the far side of the launch line.
  assert(near(draw(s,'lance'),'translate',325,343));
  at(g,25);
  assert(near(draw(s,'lance'),'translate',325,343));
  assert(draw(s).length>100);
}

// The last strike still lands after steering has resumed.
for(const x of [637,648,660]){
  const g=cast('thunderfall',360,232,1,0,[[x,232]]),s=at(g,51);
  assert.equal(g.state.sequence,undefined);
  assert(s.player.x>g.state.player.x);
  assert.equal(s.sequence.impactAt,51);
  assert.equal(s.sequence.strikes.at(-1).x,x);
  assert(near(draw(s,'lance'),'translate',x,232));
  const across={...s,player:{...s.player,y:s.player.y-10}};
  assert(near(draw(across,'lance'),'translate',x,232),'depth reordered a planted foot');
}

// The cast and its ground light may remain, but a new actor position
// cannot change the earlier beam, leave a body shadow or move the bolt.
for(const [id,t,layers] of [['thunderseed',71,['charge','shuttle']],
  ['thunderfall',48,['mantle','lance']],['thunder',506,['mantle','pool']]]){
  for(const dx of [-1,1]){
    const s=at(cast(id,360,232,dx,0),t);
    assert(s.sequence.detached);
    const moved={...s,player:{...s.player,x:s.player.x+36}};
    for(const layer of layers){
      const ops=draw(s,layer);
      // Keep depth fixed, since crossing a strike can reorder the two passes.
      assert.deepEqual(draw(moved,layer),ops,id+' released layer follows actor: '+layer);
      if(layer==='mantle')assert.equal(ops.length,0);
      if(layer==='shuttle'||layer==='lance')assert(ops.length>0);
    }
  }
}

// The low single passes its owner. Impact water follows the real contact
// clock and position, while an empty lane retains only the travelling water.
{
  const s=at(cast('tidecall',616,240,-1,0,[[700,337],[558,240]]),70),q=s.sequence;
  assert(q.impactAt<70 && q.targetId===s.targets[1].id);
  assert(wet(draw(s,'tide-bind'),q.impactX,q.impactY));
  const miss=at(cast('tidecall',616,240,-1,0,[[700,337]]),90);
  assert.equal(draw(miss,'tide-bind').length,0);
  const fx=draw(miss,'tide-current');
  assert(wet(fx,616-A.arts.tidecall.frontAt(90)+18,232,18));
  assert(!wet(fx,miss.player.x,miss.player.y,25));
  const later=structuredClone(miss);
  later.sequence.worldTick+=12000;
  assert.deepEqual(draw(later),draw(miss),'a late start must keep cast-relative water time');
}
assert.equal(A.arts.tidecall.frontAt(80),132);
assert(A.arts.tide.frontAt(130)>A.arts.tide.frontAt(113));
for(const [x,y,dx,dy] of [[385,245,1,0],[580,238,-1,0],[330,163,.6,.8],[496,335,0,-1],[703,234,1,0]]){
  const g=cast('tide',x,y,dx,dy),s=at(g,98),p=s.player;
  if(x===703)assert(s.sequence.corrections.length && p.x===756);
  assert(p.z>40 && wet(draw(s,'tide-breaker'),p.x,p.y-p.z),'the rider lost the crest');
  assert(wet(draw(s,'tide-wake'),x,y,14),'the road moved with the crest');
  assert(draw(s).length>100);
}
function slotCast(branch,dx,dy,dist=0,x=360){
  const row=A.skillLibrary.combo(branch) || A.skillLibrary.ability(branch);
  const path=row.path || [row.id],slots=[...path];
  while(slots.length<3)slots.push(null);
  const g=A.create({mapId:'open-lane',config:{mode:'free',guided:true,tier:row.tier,focus:false,slots}});
  for(const target of g.state.targets.slice())assert(g.remove(target.id));
  assert(!g.state.trialId && !g.config.trialId);
  Object.assign(g.state.player,{x,y:232});
  if(dist)assert(g.place(x+dist*dx,232+dist*dy));
  g.move(dx,dy);
  for(let i=0;i<path.length;i++)assert(g.press(i));
  g.move(-dx,-dy);
  return g;
}
// Both K3 pulses depart from the same point even while the fist recoils.
for(const dx of [1,-1]){
  const g=cast('thunderseed',360,232,dx,0),s=at(g,59);
  const hand=A.performance.hand(s.player,s.sequence),x=hand.x+3*dx,y=hand.y;
  const a=s.sequence.endX-x,b=s.sequence.endY-21-y,d=Math.hypot(a,b);
  for(let t=59;t<=77;t++)
    assert(near(draw(at(g,t),'shuttle'),'translate',x+12*a/d,y+12*b/d),'moving beam at '+t);

  // Admitted strikes clamp to the road. Decorative light can spill farther.
  for(const [id,t,depth] of [['thunderfall',51,213],['thunder',104,231]]){
    const game=slotCast(id,dx,0,0,dx>0?710:90);
    const frame=at(game,t),box=frame.map.bounds;
    const edge=dx>0?box.x+box.w-4:box.x+4;
    assert(frame.sequence.trial && near(draw(frame,'lance'),'translate',edge,depth));
  }
}
// The rider can stand higher on the forward wave without moving the hit plane.
for(const [dx,dy] of [[1,0],[-1,0],[.6,.8],[0,1],[0,-1]]){
  const g=slotCast('tide',dx,dy);
  const normal=at(cast('tide',360,232,dx,dy,[],true),98),s=at(g,98);
  const rider=A.performance.joints(s.player,s.sequence);
  const baseline=A.performance.joints(normal.player,normal.sequence);
  assert.deepEqual([s.player.x,s.player.y,s.player.z],[normal.player.x,normal.player.y,normal.player.z]);
  assert(baseline.pelvis.y-rider.pelvis.y>4);
  const foam=draw(s,'tide-foam');
  for(const foot of [rider.lf,rider.rf])assert(wet(foam,foot.x,foot.y,3));
  assert.equal(draw(at(g,150),'tide-heel').length,0,'miss produced a heel impact');
}
for(const dx of [1,-1]){
  const hit=slotCast('tide',dx,0,132),s=at(hit,135);
  assert.equal(s.sequence.impactAt,113);
  assert(draw(s,'tide-heel').length);
  const late=slotCast('tidecall',dx,0,220),wave=at(late,109);
  assert(wave.sequence.detached && wave.player.x!==late.state.player.x);
  assert.equal(wave.sequence.impactAt,109);
  assert.equal(wave.sequence.impactX,360+dx*220);
  const moved={...wave,player:{...wave.player,x:150,y:167}};
  assert.deepEqual(draw(wave,'tide-current'),draw(moved,'tide-current'));
}

// A completed phoenix can still burn the target after control has returned.
// Coating and impact are separate passes. An empty lane never ignites.
for(const dx of [1,-1])for(const distance of [0,132]){
  const game=slotCast('cinder',dx,0,distance);
  try {
    game.move(0,0);
    const s=at(game,215);
    assert(s.sequence.detached);
    assert.equal(s.sequence.hits.length,distance?1:0);
    if(distance)assert.equal(s.sequence.impactAt,186);
    assert.equal(draw(s,'cinder-break').length>0,!!distance);
    assert.equal(draw(s,'cinder-palm').length,0);
    assert(!game.state.coat);
  } finally {game.reset();assert(!game.state.tails && !game.state.coat);}
}
// The long flight. At the far strike the drawn beak is where the sweep is. A
// fire lit that late burns on past the authored cut and ends clean.
for(const dx of [1,-1]){
  const game=slotCast('cinder',dx,0,280,dx>0?330:470);
  try {
    game.move(0,0);
    const {lastHit,study:{end,contact}}=A.arts.cinder;
    const quiet=at(game,contact);
    assert(!quiet.sequence.hits.length && !draw(quiet,'cinder-break').length);
    let s=quiet;while(!s.sequence.hits.length)s=at(game,s.sequence.t+1);
    const {t,projectile}=s.sequence,beak=A.projected(projectile);
    assert(t<=lastHit && beak.z<=35);
    assert(near(draw(s,'cinder-kite'),'lineTo',beak.x,beak.y-beak.z,6));
    assert(t+86>end && draw(at(game,t+86),'cinder-break').length);
    assert.equal(draw(at(game,t+end-contact),'cinder-break').length,0);
    game.step();assert(!game.state.tails);
  } finally {game.reset();assert(!game.state.tails && !game.state.coat);}
}
// The north barrier clips the kick. A victim in the splash footprint on
// the far side must receive neither lift nor contact. A missed third input
// on this same loadout returns to the solo and frees the next command.
for(const complete of [true,false]){
  const slots=A.skillLibrary.combo('windstep').path;
  const game=A.create({mapId:'open-lane',config:{mode:'free',tier:3,guided:true,focus:true,slots}});
  for(const t of game.state.targets.slice())assert(game.remove(t.id));
  try{
    const s=game.state;
    Object.assign(s.player,{x:400,y:242});
    assert(game.place(400,126));
    game.move(0,-1);
    assert(game.press(0) && game.press(1));
    if(complete)assert(game.press(2));
    game.move(0,0);
    if(complete){
      const q=at(game,125).sequence;
      assert(q.endY>=154 && q.projectile.y>=154);
      assert(!q.hits.length && draw(s,'step-edge').length>0);
    }
    for(let n=0;s.practiceCast && n<300;n++)game.step();
    assert(!s.practiceCast && !s.hits && !s.player.z);
    assert.equal(s.tails[0].sequence.id,complete?'windstep':'windstepbase');
    assert(game.press(2),'attack after landing');
  } finally {game.reset();assert(!game.state.tails && !game.state.practiceCast);}
}

// Exercise the composited path as well as the short-run fallback above.
// A focused canvas must refract the street below this same world rectangle.
{
  const s=at(cast('tide',580,238,-1,0),98),p=s.player;
  const canvas={width:1600,height:900},sample=[],blit=[];
  globalThis.OffscreenCanvas=class{
    getContext(){
      return {
        createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
        clearRect(){},putImageData(){},
        drawImage(src,...args){if(src===canvas)sample.push(args);}
      };
    }
  };
  const c={canvas,save(){},restore(){},getTransform:()=>({a:2.08,d:2.08,e:-32,f:-16}),
    drawImage(src,...args){blit.push(args);}};
  try{
    A.arts.tide.draw(c,p,s,false,key=>key==='tide-breaker');
    assert.equal(blit.length,2);
    assert.deepEqual(blit[0],blit[1]);
    const [x,y,w,h]=blit[0];
    assert(x<p.x && x+w>p.x && y<p.y-p.z && y+h>p.y-p.z);
    assert(Math.abs(sample[0][0]-(x*2.08-32))<5);
    assert.equal(sample[0][1],y*2.08-16);
  }finally{delete globalThis.OffscreenCanvas;}
}
// Independent vine contacts must stay visible after release and lapse on time.
for(const [id,distance,pulses,until,end] of [['briarbind',95,[64,112,160],190,228],['briar',209,[107,175,242],275,313]]){
 const path=A.skillLibrary.combo(id)?.path || [id],slots=[...path];
 while(slots.length<3)slots.push(null);
 const g=A.create({config:{guided:true,mode:'free',tier:5,focus:false,slots,weights:{rush:1,slide:0}}}),s=g.state;
 for(const target of s.targets.slice())assert(g.remove(target.id));
 Object.assign(s.player,{x:310,y:232});assert(g.place(310+distance,247));g.move(1,0);
 for(let i=0;i<path.length;i++)assert(g.press(i));
 g.move(0,0);
 const checks=new Set([...pulses,until-1,until,end,end+1]);
 for(let tick=0;tick<450&&checks.size;tick++){
   g.step();
   const q=s.vines?.[0];
   if(!q||!checks.delete(q.t))continue;
   assert(q.detached && q.trial);
   const frame={...s,sequence:q};
   const painted=layer=>draw(frame,layer).some(([op])=>['fill','stroke','fillRect'].includes(op));
   assert(!painted('bud'));
   assert.equal(!!s.targets[0].reaction?.bind,q.t<until);
   if(pulses.includes(q.t)){
     assert.equal(s.targets[0].pulse,pulses.indexOf(q.t)+1);
     assert(painted('pulse'),'missing bind pulse '+q.t);
   }
   if(q.t>=until)assert.equal(painted('shed'),q.t<=end,'shed at '+q.t);
 }
 assert.equal(checks.size,0);
}
// A second throw must not relocate an orb that missed or lend it a hit.
{
  const g=A.create({mapId:'city-07',seed:7,config:{guided:true,mode:'free',tier:5,focus:false,slots:['orb',null,null]}});
  for(const target of g.state.targets.slice())assert(g.remove(target.id));
  g.move(1,0);assert(g.press(0));g.move(0,0);
  const first=at(g,96).sequence.castId;
  g.move(-1,0);assert(g.press(0));g.move(0,0);
  const samples=new Set([108,120,131,132]);
  for(let i=0;i<50 && samples.size;i++){
    g.step();
    const q=g.state.tails.find(t=>t.sequence.castId===first).sequence;
    if(!samples.delete(q.t))continue;
    assert.notEqual(g.state.sequence.castId,first);
    const shot=q.projectile,frame={...g.state,sequence:q};
    if(q.t===132){assert.equal(draw(frame,'wind-front').length,0);continue;}
    assert(shot.miss && shot.phase==='flight' && shot.arrival===132);
    const fx=draw(frame,'wind-front');
    assert(near(fx,'translate',Math.round(shot.x),Math.round(shot.y)));
    assert.deepEqual(fx,draw({...frame,player:{...frame.player,x:50,y:100}},'wind-front'));
  }
  assert.equal(samples.size,0);
}
// A metal strike can borrow the bolt's hit shape without also firing
// the stock lightning effect. An ordinary bolt still draws that effect.
{
  const id='fixture-silver-line';
  function register(api,id){
    api.arts[id]={id,title:id,kind:'single',element:'E-01',tier:2,ready:1,
      inputSources:[{key:1,single:id,tier:2,detail:'test'}],
      study:{inputs:[[1,id,0]],x:[[0,360],[45,360]],z:[[0,0],[45,0]],
        beats:[[0,'open'],[20,'impact'],[45,'end']],join:12,contact:20,peak:21,
        end:45,hold:2,fade:39,dust:[],strike:'bolt',tint:'#face88',
        response:{push:8,span:14,lift:0,hang:0}},
      poses:h=>[h.ready(0),h.push(21),h.ready(45)],
      layers:[{id:'silver',name:'silver',at:21}],
      draw(c,p,s,front,on){if(front && on('silver'))c.fillRect(p.x,p.y,7,.015625);}};
  }
  const api=require('../tools/guide.cjs').loadArena({read(file){
    const code=fs.readFileSync(path.join(__dirname,file),'utf8');
    return file==='samples/performance.js'?'('+register+')(Arena,"'+id+'");\n'+code:code;
  }});
  function marks(game){
    const calls=[];
    const c=new Proxy({globalAlpha:1},{get(obj,k){
      if(k in obj)return obj[k];
      return (...args)=>{
        if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}};
        if(k==='stroke'&&obj.strokeStyle==='#8463ff68')calls.push('bolt');
        if(k==='fillRect'&&args[3]===.015625)calls.push('silver');
      };
    }});
    api.draw({width:800,height:450,getContext:()=>c,ownerDocument:{createElement:()=>({getContext:()=>c})}},game);
    return calls;
  }
  const host=api.create({mapId:'open-lane',config:{mode:'free',guided:true,tier:2}});
  const session=api.createTrial(host,api.trials.prepare(id)),g=session.game;
  try{
    for(const target of g.state.targets.slice())assert(g.remove(target.id));
    g.move(1,0);assert(g.press(0));g.step(21);
    assert.equal(g.state.action.outcomeId,'bolt');
    assert(g.state.shape && !g.state.hits);
    assert.deepEqual(marks(g),['silver']);
    const state={...g.state,sequence:null,action:{...g.state.action,routeId:null}};
    assert.deepEqual(marks({state,config:g.config}),['bolt']);
  }finally{session.dispose();}
}
console.log('Live lightning, water, wind, fire and vine checks passed anchors, clipping, handoffs, pulses, material isolation and misses.');
