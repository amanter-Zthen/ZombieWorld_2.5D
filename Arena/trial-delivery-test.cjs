// node Arena/trial-delivery-test.cjs — ordinary learned slots, no browser or host.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
  if(src.startsWith('ui/'))break;
  require(path.join(__dirname,src));
}
const A=globalThis.Arena;
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' vs '+y);
const cutX=t=>A.sequence.rootAt(A.arts.metalcut.study,t).x;
const rushDistance=A.motionById('motion.rush').distance;
const range={emberstock:55,windstep:128,windstepbase:128,strata:104,stratalift:104,stratabreak:55,
  metal:110,metalform:null,metalcut:Math.floor(cutX(100)-cutX(60)+82+10),metalstrike:88,
  cinder:132,cindercoat:null,cinderdash:98,cinderjump:null,cinderstrike:34};
const authored=[...A.skillLibrary.abilities,...A.skillLibrary.combos].filter(row=>row.delivery==='authored');
const ids=authored.map(row=>row.id);
assert.deepEqual(A.skillLibrary.errors,[]);
assert.deepEqual(ids.sort(),Object.keys(range).sort());
assert(!A.trialDelivery.has('orb') && !A.trialDelivery.has('constructor'));
function street(slots,tier=5,focus=true){
  const g=A.create({mapId:'open-lane',config:{guided:true,mode:'free',tier,focus,slots}});
  assert.equal(g.library,A.skillLibrary);
  assert.deepEqual(g.config.slots,slots);
  assert(!g.state.trialId && !g.state.practiceId);
  for(const t of g.state.targets.slice())assert(g.remove(t.id));
  return g;
}
function sandbox(id,focus=true){
  const row=A.skillLibrary.ability(id)??A.skillLibrary.combo(id);
  assert.equal(row.studyId,id);assert.equal(row.delivery,'authored');
  assert(A.trialDelivery.has(id) && Number.isInteger(A.trialDelivery.releaseFrame(id)));
  // Keep the two-key jump playable by itself, with no third attack equipped.
  const path=row.path??[id],extra=id==='cinderjump'?['dash']:['attack','dash','jump'];
  const slots=[...new Set([...path,...extra])].slice(0,3);
  const plan={path,slots,tier:row.tier},g=street(slots,row.tier,focus);
  const s=g.state;
  const press=key=>g.press(g.config.slots.indexOf(key));
  const play=(n=plan.path.length)=>plan.path.slice(0,n).forEach(k=>assert(press(k),id+' '+k));
  const close=()=>{
    g.reset();
    assert(!g.state.saber && !g.state.coat && !g.state.tails && !g.state.practiceCast && !g.state.saberBreak);
  };
  return {g,s,plan,press,play,close};
}
function until(g,predicate,n=420){
  for(let i=0;i<n && !predicate();i++)g.step();
  assert(predicate(),'timeout at '+g.state.tick+' / '+g.state.sequence?.id);
}
const tail=(s,id)=>s.tails?.find(t=>t.trialDelivery && t.sequence.id===id)?.sequence;
const events=(s,type)=>s.events.filter(e=>e.type===type);
function replay(g,protocol=13){
  const copy=A.create(),tape=JSON.parse(JSON.stringify(g.tape()));
  assert.equal(JSON.parse(tape.rules)[0],protocol);
  copy.replay(tape);copy.step(tape.duration);
  assert.deepEqual(copy.state,g.state);assert.deepEqual(copy.config,g.config);
  assert.deepEqual(copy.tape(),tape);
}

// Each cut gates at its own rank, including a linked recipe whose
// minimum differs from that of its parent or equipped opener.
for(const row of authored){
  const slots=row.path?.slice()??[row.id];
  while(slots.length<3)slots.unshift(null);
  const g=street(slots,row.tier-1),key=row.path?'skill.'+row.id:row.id;
  assert(!g.gate(key).ok);
  if(!row.path)assert(!g.press(2) && !g.state.practiceCast);
  g.configure({tier:row.tier});assert(g.gate(key).ok);
  if(row.path){
    g.configure({learnedRoutes:{[row.id]:false}});assert(!g.gate(key).ok);
  }
}

// Use the most recently activated eligible state. A kit with both
// openers has only one spare slot, so a metal dash cannot steal a fire
// dash. An unrelated learned skill still uses its original handler.
for(const last of ['metalform','cindercoat'])for(const key of ['attack','dash','jump','orb']){
  const first=last==='metalform'?'cindercoat':'metalform';
  const g=street([key,first,last]),s=g.state;
  for(const slot of [1,2]){assert(g.press(slot));until(g,()=>!s.practiceCast);}
  const saber=s.saber,coat=s.coat;
  assert(saber && coat);
  const opener=key==='orb'?undefined:key==='attack'?last:'cindercoat';
  const id=key==='orb'?'orb':key==='attack'?(last==='metalform'?'metalstrike':'cinderstrike'):'cinder'+key;
  assert.equal(A.trialDelivery.heldOpener(s,A.learnedCombos(g.config),key),opener);
  assert(g.press(0));assert.equal(s.practiceCast.id,id);
  assert.equal(s.practiceCast.delivery,key==='orb'?'orb':'trial');
  assert.deepEqual(s.practiceCast.used.map(e=>e.id),[key]);assert(!g.offer());
  until(g,()=>!s.practiceCast);
  assert.equal(s.saber,saber);assert.equal(s.coat,coat);
  assert.equal(events(s,'route').length,key==='orb'?0:1);
  replay(g);
}
{
  const g=street(['metalform','cindercoat','attack']),s=g.state;
  g.configure({cooldown:220});
  for(const slot of [0,1,2]){assert(g.press(slot));until(g,()=>!s.practiceCast);}
  assert.equal(events(s,'route').at(-1).routeId,'skill.cinderstrike');
  assert(g.press(2));assert.equal(s.practiceCast.id,'metalstrike');
  until(g,()=>!s.practiceCast);
  assert(g.press(2));assert(!s.practiceCast && s.queue[0].abilityId==='attack');
  g.step(60);replay(g);
}
// Removing the opener while paused invalidates a held jump even if the
// jump button stayed put. Interrupted flight cannot leave the body aloft.
for(const preset of [false,true]){
  const g=street(['cindercoat','jump','attack']),s=g.state;
  assert(g.press(0));g.step(61);assert(g.press(1));g.step(22);
  assert(s.player.z>0 && s.coat && s.practiceCast.skip===1);
  g.pause(true);const clock=s.clock;g.step(80);assert.equal(s.clock,clock);assert(!g.press(2));
  const {z}=s.player;
  if(preset)assert(g.practice('briar'));
  else g.configure({slots:['metalform','jump','attack']});
  assert(!s.practiceCast && s.player.flight && !s.coat && !s.sequence && !g.offer());
  g.step(90);near(s.player.z,z);
  g.pause(false);g.step();assert(s.player.z>0 && s.player.z<z);
  until(g,()=>!s.player.z);assert.equal(events(s,'land').length,1);replay(g,14);
}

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
    assert(q.live && q.trial);
    assert.equal(q.id,id.startsWith('metal') && q.t<60?'metalform':id);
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
      if(id==='metalcut')near(s.player.x,210+rushDistance);
    }
    close();
  }
}
// All four openings share the same planted draw, even when the player
// changes direction and buffers the entire action before the first tick.
for(const id of ['metalform','metalstrike','metalcut','metal'])for(const early of [false,true]){
  const {g,s,plan,press,play,close}=sandbox(id);
  g.move(-1,0);play(early?plan.path.length:1);g.move(1,0);
  for(let t=0;t<60;t++){
    g.step();
    const q=s.sequence;
    assert.deepEqual([q.id,q.t,q.dx,q.dy,q.metalTier,q.worldRate],['metalform',t,-1,0,plan.tier,1]);
    assert.deepEqual([s.player.x,s.player.y,s.player.z,s.player.vx,s.player.vy],[210,232,0,0,0]);
    assert.equal(!!s.saber,t>=40);
    if(t===40){
      assert(!press('metalform'));
      assert.deepEqual([s.saber.since,s.saber.until,s.saber.tier],[41,1241,plan.tier]);
    }
  }
  if(!early && plan.path.length>1){
    assert.equal(g.offer().left,1);
    assert(press(plan.path[1]));
  }
  g.step();
  assert.equal(s.player.x,210);
  if(id==='metalform')assert(!s.practiceCast);
  else assert.equal(s.sequence.id,id);
  assert.equal(s.saber.until,1241);close();
}
// The short pulse is a separate movement, even on the same target as
// the buffered attack. It grants no hit, stun, freeze or route credit.
{
  const {g,s,play,close}=sandbox('metalstrike');
  const target=g.place(264,232);
  assert(target && g.place(210,178) && g.place(155,232) && g.place(210,270,{'tag:invulnerable':1}));
  play();g.step(47);
  assert.deepEqual(s.targets.map(t=>[t.x,t.y]),[[270,232],[210,172],[155,232],[210,270]]);
  assert(s.targets.every(t=>!t.z && !t.stun && !t.flash));
  const [one,two]=s.targets.map(t=>t.reaction?.pulseId);
  assert(one && two && one!==two);
  assert(!s.stop && !s.hitSeq && !s.hits && !events(s,'mastery_contribution').length);
  assert.deepEqual(s.practiceCast.hitIds,{});assert.deepEqual(s.sequence.confirmedTargets,[]);
  until(g,()=>!s.practiceCast);
  assert.deepEqual(tail(s,'metalstrike').confirmedTargets,[target]);
  assert.equal(s.hits,1);assert.equal(s.hitSeq,1);close();
}
for(const [y,ty,end] of [[176,127,127],[205,166,164]]){
  const {g,s,play,close}=sandbox('metalform');
  Object.assign(s.player,{x:400,y});assert(g.place(400,ty));
  play();g.step(55);near(s.targets[0].y,end);assert(!s.hits);close();
}
// A second deliberate press stabs once and releases at t38. The pieces
// stay at the stab even while a new input moves or turns the caster.
for(const tier of [3,4,5]){
  const {g,s,play,press,close}=sandbox('metalform');
  g.configure({tier});play();g.step(61);
  const held=s.saber;
  assert.equal(held.tier,tier);assert.equal(held.until-held.since,10*A.Hz);
  g.configure({tier:tier===5?4:5});
  g.move(-1,0);
  const guard=A.nativePose(s.player,null,s.tick);
  assert(press('metalform'));assert(!press('metalform'));
  assert.equal(s.practiceCast.name,'碎刃');
  assert(!press('attack'));g.move(1,0);
  const at=s.tick+29;
  for(let t=0;t<38;t++){
    g.step();const q=s.sequence;
    assert.deepEqual([q.id,q.dismiss,q.variant,q.t,q.metalTier],['metalform',true,3,t,tier]);
    if(!t){assert.deepEqual(q.bridge.pose,guard);near(q.bridge.weight,8/9);}
    assert(!g.offer() && !s.hits && !s.player.z && !q.hits.length);
    assert.equal(s.player.x,210);assert.equal(q.saber,t<28?held:undefined);
    assert.equal(s.saber,q.saber);assert.equal(!!s.saberBreak,t>=28);
  }
  const pieces=s.saberBreak;
  assert.deepEqual(pieces,{at,x:210,y:232,z:0,dx:-1,dy:0,tier,manual:true});
  g.step();assert(!s.practiceCast && !s.sequence && !s.saber && !s.idleReturn);
  assert.equal(s.inputSeq,2);assert.deepEqual(s.cooldowns,{});
  assert(press('dash'));assert(!s.practiceCast);
  g.step(27);assert(s.player.x>210 && s.saberBreak===pieces && pieces.x===210);
  g.step();assert(!s.saberBreak);close();
}
// Natural expiry is independent of the native queue and flight clock.
for(const mode of ['idle','walking','queued','air','dismiss']){
  const {g,s,play,press,close}=sandbox('metal');
  g.configure({learnedRoutes:{metal:false}});play(1);g.step(61);
  const {until:expiry}=s.saber;
  g.step(expiry-s.tick-(mode==='air'?30:1));
  if(mode==='air'){assert(press('jump'));g.step(29);assert(s.player.z>0);}
  if(mode==='queued')assert(press('jump'));
  if(mode==='dismiss')assert(press('metalform'));
  if(mode==='walking')g.move(-1,0);
  assert(s.saber && !s.saberBreak);
  const {x,y,z,fx,fy}=s.player;
  g.step();
  if(mode==='dismiss'){
    assert(s.saber && !s.saberBreak);g.step(28);
    assert(!s.saber && s.saberBreak.manual && s.saberBreak.at===expiry+28);
  }else{
    assert(!s.saber);
    assert.deepEqual(s.saberBreak,{at:expiry,x,y,z,dx:fx,dy:fy,tier:3,manual:false});
    if(mode==='idle'){assert(press('attack'));assert(!s.practiceCast);}
    else if(mode==='walking')assert(s.player.x<x);
    else assert.equal(s.action.outcomeId,'jump');
    if(mode==='air')assert(z>0 && s.player.flight);
  }
  g.reset();assert(!s.saberBreak && !g.state.saber && !g.state.saberBreak);close();
}
// The last valid input commits its cut. An unclaimed offer expires with
// the original weapon and still finishes the accepted physical movement.
for(const id of ['metalstrike','metalcut','metal'])for(const commit of [false,true]){
  if(!commit && id==='metalstrike')continue;
  const {g,s,plan,play,press,close}=sandbox(id);
  play(1);g.step(61);g.step(s.saber.until-s.tick-1);
  if(commit)assert(g.place(210+range[id],232));
  g.move(1,0);assert(press(plan.path[1]));
  if(commit && plan.path.length===3)assert(press('attack'));
  g.step();assert(!g.offer());
  if(commit){
    assert(s.saber && !s.saberBreak);
    until(g,()=>!s.practiceCast);
    assert.equal(s.hits,1);assert.equal(s.saberBreak.at,s.tick);
    assert(!s.saber && !s.saberBreak.manual && tail(s,id));
    g.step(38);assert(!s.saberBreak && !s.saber);
  }else{
    assert(!s.saber && s.saberBreak.at===s.tick && !press('attack'));
    until(g,()=>!!s.action);assert(!s.hits && !events(s,'route').length);
    assert.equal(s.action.abilityId,plan.path[1]);
    until(g,()=>!s.action);assert(!s.saber && !s.saberBreak);
    if(id==='metalcut')near(s.player.x,210+rushDistance);
  }
  close();
}
// A full cut uses the art's loaded-foot curve. Both entries travel two
// rushes, with the moving arc active only from t94 through t113.
near(cutX(119)-cutX(60),2*rushDistance);
for(const held of [false,true])for(const [dx,dy] of [[1,0],[-1,0],[.6,.8]]){
  const {g,s,play,press,close}=sandbox('metalcut');
  const x=dx<0?610:210;
  s.player.x=x;
  if(held){g.configure({tier:5});play(1);g.step(61);}
  g.move(dx,dy);
  if(held){assert(press('dash'));assert(press('attack'));}else play();
  g.move(-dx,-dy);
  const active=[];
  until(g,()=>{
    const q=s.sequence;
    if(!q)return !s.practiceCast;
    assert.equal(q.metalTier,held?5:4);assert.equal(s.player.z,0);
    if(s.shape){
      const {x,y,reach,angle}=s.shape;
      assert.deepEqual([x,y,reach,angle],[s.player.x,s.player.y,82,155]);
      active.push(q.t);
    }
    return false;
  });
  assert.deepEqual(active,Array.from({length:20},(_,i)=>94+i));
  near(s.player.x-x,dx*2*rushDistance);near(s.player.y-232,dy*2*rushDistance);
  const light=tail(s,'metalcut');
  assert.equal(light.t,119);assert.equal(light.metalTier,s.saber.tier);
  assert(!light.saber);close();
}
const edge=cutX(113)-cutX(60)+82+10;
for(const [d,off,at] of [[98,0,94],[edge,0,113],[edge+1,0,null],[-60,36,94],[-63,0,null]]){
  const {g,s,play,close}=sandbox('metalcut');
  assert(g.place(210+d,232+off));play();until(g,()=>!s.practiceCast);
  const q=tail(s,'metalcut');
  assert.equal(q.impactAt??null,at);assert.equal(s.hits,at?1:0);
  assert.equal(events(s,'miss').length,0);
  g.step(70);assert.equal(events(s,'miss').length,at?0:1);
  close();
}
{
  const {g,s,play,close}=sandbox('metalcut');
  Object.assign(s.player,{x:400,y:176});assert(g.place(400,127));
  g.move(0,-1);play();until(g,()=>!s.practiceCast);
  near(s.player.y,154+s.player.r);near(s.targets[0].y,127);
  assert(tail(s,'metalcut').corrections.length && !s.hits);close();
}
// Unequipping the opener removes any armed approach or break, even when
// the physical input stays in its original slot. Released light can fade.
for(const mode of ['approach','shatter','light']){
  const {g,s,play,press,close}=sandbox('metalcut');
  play(1);g.step(61);
  if(mode==='approach'){assert(press('dash'));g.step(5);assert(s.sequence.saber);}
  if(mode==='shatter'){assert(press('metalform'));g.step(29);assert(s.saberBreak);}
  if(mode==='light'){assert(press('attack'));until(g,()=>!s.practiceCast);}
  g.configure({slots:['jump','dash','attack']});
  assert(!s.practiceCast && !s.sequence && !s.saber && !s.saberBreak && !s.idleReturn);
  if(mode==='light')assert(tail(s,'metalstrike') && !tail(s,'metalstrike').saber);
  g.step(90);assert(!s.saber && !s.saberBreak && !s.tails && !s.hits);close();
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
    const travel=(s.player.x-x)*side;
    assert(!q.committed && !q.bridge && q.settle==null);
    assert.equal(q.t,A.arts[id].study.inputs[2][2]-1);
    g.step();
    assert(!s.sequence && !s.practiceCast && !g.offer() && !s.queue.length);
    const a=s.action,age=rush?a.age:37;
    if(rush){
      const m=A.motionById('motion.rush');
      // Join on the very next native sample after the authored loading step.
      assert(A.motionSample(m,age-1).distance<=travel && travel<A.motionSample(m,age).distance);
      near((s.player.x-x)*side,A.motionSample(m,age).distance);
    }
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
      rush && moving?[['rush',target,9-age]]:[]);
    if(rush && !moving)near(s.player.x,x+side*rushDistance);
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
// The button plants at the real airborne height, from the first rising
// sample to the last one before landing. The kick requires a third press.
{
  const jump=A.motionById('motion.jump'),end=jump.wind+jump.active;
  const {second}=A.arts.windstepbase,full=A.arts.windstep.study,call=full.inputs[1][2];
  assert.equal(call,56);assert.equal(full.join,66);
  function windPath(age,mode,side){
    const missing=mode==='two',kick=mode==='kick'||mode==='late',eligible=!missing && mode!=='off';
    const g=street([missing?null:'attack','jump','windstepbase'],3),s=g.state;
    if(mode==='off')g.configure({learnedRoutes:{windstep:false}});
    g.move(side,0);assert(g.press(1));g.step(age);
    const {x,y,z}=s.player,pose=age && A.nativePose(s.player,s.action,s.tick);
    if(age){
      const cue=g.offer();
      assert.deepEqual(cue.keys,[2]);assert.equal(cue.rate,1);assert.equal(cue.left,end-age);
    }
    assert(g.press(2));
    const midair=age>jump.wind,q=s.sequence;
    assert(q.airborne && q.second && q.variant===1 && q.trial);
    assert.equal(q.t,midair?call:age);
    if(age)assert.deepEqual(A.performance.frame(s.player,q),pose);
    if(midair)assert.deepEqual([q.plant.x,q.plant.y,q.plant.z],[x,y,z]);
    else until(g,()=>s.sequence.t===call);
    const plant=s.sequence.plant,track=kick?full:second;
    const target=g.place(plant.x+(side||1)*54,plant.y);assert(target);
    if(eligible){
      assert.deepEqual(g.offer(),{keys:[0],left:g.config.window,total:g.config.window,rate:10/g.config.window});
    }else assert(!g.offer());
    if(mode==='kick')assert(g.press(0));
    const start=s.tick,log=[];
    for(let i=0;s.practiceCast && i<300;i++){
      const cue=g.offer();
      if(!eligible)assert(!cue);
      if(mode==='late' && cue?.left===1)assert(g.press(0));
      const tick=s.tick,prev=s.player.z;g.step();
      if(tick===s.tick)continue;
      const current=s.sequence??tail(s,kick?'windstep':'windstepbase'),p=s.player;
      assert.equal(current.plant,plant);assert.equal(current.heights[current.t],p.z);
      if(current.t<=full.join)assert.deepEqual([p.x,p.y,p.z],[plant.x,plant.y,plant.z]);
      if(!side)assert.deepEqual([p.x,p.y],[x,y]);
      if(s.practiceCast)assert(p.z>0,'grounded between wind arcs');
      assert(Math.abs(p.z-prev)<6,'vertical discontinuity');
      log.push([p.x,p.y,p.z]);
    }
    const light=tail(s,kick?'windstep':'windstepbase');
    assert.equal(s.tick-start,track.recoverAt-call);assert.equal(s.player.z,0);
    assert.equal(!!light.second,!kick);
    assert.deepEqual(light.confirmedTargets,[target]);
    if(kick)assert.equal(light.impactAt,full.contact);
    else {near(light.launch.x,plant.x+(side||1)*7);assert(light.impactAt<full.contact);}
    assert.equal(s.hits,1);assert.equal(events(s,'land').length,1);
    assert.equal(events(s,'route').length,kick?1:0);
    assert.equal(s.inputSeq,kick?3:2);
    const peak=Math.max(...log.map(r=>r[2]));
    assert(peak>plant.z+40 && peak<=2*jump.height);
    if(age===50 || !midair)assert(peak>1.85*jump.height);
    assert(g.press(1));g.step();assert(s.action && !s.practiceCast);
    replay(g);
    return log;
  }
  for(const side of [0,1,-1]){
    assert.deepEqual(windPath(0,'drop',side),windPath(jump.wind,'two',side));
    for(const age of [6,25,50,75,end-1]){
      const drop=windPath(age,'drop',side);
      assert.deepEqual(windPath(age,'two',side),drop);
      assert.deepEqual(windPath(age,'off',side),drop);
      assert.deepEqual(windPath(age,'kick',side),windPath(age,'late',side));
    }
  }
  const g=street(['jump','windstepbase','attack'],3),s=g.state;
  g.move(1,0);assert(g.press(0));g.step(end);
  const a=s.action;
  assert(!g.offer() && !g.press(1));assert(s.action===a && !s.practiceCast);
  until(g,()=>!s.action);assert(!s.player.z && !s.tails && !s.hits);
  assert.equal(events(s,'land').length,1);replay(g);
}
// Rebinding a live native opener, then its airborne continuation, must
// preserve the handoff and the exact final-key budget. A repeated step
// cannot consume an input or purchase another decision interval.
for(const age of [6,94])for(const focus of [false,true])for(const late of [false,true]){
  const g=street(['jump','windstepbase','attack'],3,focus),s=g.state;
  assert(g.press(0));g.step(age);
  const initial=g.offer();
  g.configure({slots:['attack','jump','windstepbase']});
  assert.deepEqual(g.offer(),{...initial,keys:[2]});
  assert(g.press(2));
  const plant=s.sequence.plant,total=focus?72:10;
  assert.deepEqual(g.offer(),{keys:[0],left:total,total,rate:10/total});
  if(late)g.step(total-1);
  const cue=g.offer(),phase=s.practiceCast.phase;
  assert(!g.press(2));assert.deepEqual(g.offer(),cue);
  g.pause(true);g.configure({slots:['windstepbase','attack','jump']});g.step(90);
  assert.deepEqual(g.offer(),{...cue,keys:[1]});
  assert.equal(s.sequence.plant,plant);
  assert.equal(s.practiceCast.phase,phase);
  assert.deepEqual(s.practiceCast.used.map(e=>e.slot),[2,0]);
  assert.deepEqual(s.history.map(e=>e.slot),[0,2]);
  g.pause(false);assert(!g.press(0));assert.equal(s.inputSeq,2);
  assert.equal(g.offer().left,late?1:total);
  assert(g.press(1));assert(!g.offer());
  until(g,()=>!s.practiceCast);
  assert.equal(events(s,'land').length,1);
  assert.equal(events(s,'route').length,1);
  assert.equal(s.inputSeq,3);replay(g,14);
}
// Replacing an unclaimed attack while paused closes its prompt. Restoring
// the slot cannot revive it, delay the planted rise or add a phantom kick.
{
  const g=street(['jump','windstepbase','attack'],3),s=g.state;
  assert(g.press(0));g.step(50);assert(g.press(1));g.step(8);
  const {tick}=s,plant=s.sequence.plant;
  assert(g.offer().rate<1);g.pause(true);
  for(const third of ['orb','attack']){
    g.configure({slots:['jump','windstepbase',third]});
    assert(!g.offer() && s.sequence.plant===plant && s.player.z===plant.z);
  }
  g.pause(false);g.step();assert.equal(s.tick,tick+1);assert(!g.press(2));
  until(g,()=>!s.practiceCast);
  assert(tail(s,'windstepbase').second && !s.player.z && !events(s,'route').length);
  replay(g);
}
// Releasing the stick at the instant of the step cancels the native
// jump's horizontal momentum. A jump without the step still coasts.
for(const age of [6,50,94])for(const side of [-1,1])for(const kick of [false,true]){
  const {g,s,press,close}=sandbox('windstep',false);
  g.move(side,0);assert(press('jump'));g.step(age);
  const {x,y}=s.player;assert((x-210)*side>0);
  g.move(0,0);assert(press('windstepbase'));
  if(kick)assert(press('attack'));
  until(g,()=>{near(s.player.x,x);near(s.player.y,y);return !s.practiceCast;});
  assert(!s.player.z);replay(g);close();
}
{
  const g=street(['jump','windstepbase',null],3);
  g.move(1,0);assert(g.press(0));g.step(50);g.move(0,0);g.step(45);
  near(g.state.player.x,210+A.motionById('motion.jump').distance);
}
// A direction change during the plant steers the second flight. The
// same physical jump cannot be used again to claim a third ascent.
for(const kick of [false,true]){
  const {g,s,press,close}=sandbox('windstep',false);
  g.move(1,0);assert(press('jump'));g.step(36);
  const {x,y}=s.player;
  assert(press('windstepbase'));g.move(0,1);
  assert.equal(g.offer().rate,1);
  if(kick)assert(press('attack'));
  g.step(10);near(s.player.x,x);near(s.player.y,y);
  g.step(29);assert(s.player.y>y+10);
  assert(!press('windstepbase') && !press('jump'));
  until(g,()=>!s.practiceCast);
  assert(tail(s,kick?'windstep':'windstepbase'));replay(g);close();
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
  if(id==='metalcut')near(s.player.x-x,2*rushDistance);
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
// Remove just the wind decision in a private page load. The pending
// library must still run its own two cuts and a different approved family
// without changing the real street, recording or installed catalog.
{
  const ctx=vm.createContext({structuredClone});
  for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
    if(src.startsWith('ui/'))break;
    vm.runInContext(fs.readFileSync(path.join(__dirname,src),'utf8'),ctx,{filename:src});
    if(src==='content/library/approved.js')
      ctx.Arena.approvedSkills=ctx.Arena.approvedSkills.filter(row=>row.id!=='windstep');
  }
  const D=ctx.Arena,live=D.create({mapId:'open-lane',config:{guided:true,tier:5}});
  for(const t of live.state.targets.slice())assert(live.remove(t.id));
  const before=JSON.stringify([live.state,live.config,live.tape()]);
  assert(!D.skillLibrary.ability('windstepbase'));
  for(const kick of [false,true]){
    const plan=D.trials.prepare('windstep');
    assert(plan.ok,plan.errors.join(' / '));
    const {game:g,dispose}=D.createTrial(live,plan),s=g.state;
    try{
      assert.equal(g.library.ability('windstepbase').delivery,'trial');
      assert(g.press(0));g.step(55);assert(g.press(1));
      const left=g.offer().left;
      g.configure({slots:['attack','windstepbase','jump']});
      assert(!g.press(1));assert.equal(g.offer().left,left);
      assert.deepEqual([...g.offer().keys],[0]);
      if(kick)assert(g.press(0));
      until(g,()=>!s.practiceCast);
      assert(tail(s,kick?'windstep':'windstepbase'));
      g.configure({slots:['attack','metalform','jump']});
      assert.equal(g.library.ability('metalform').delivery,'authored');
      assert(g.press(1));assert(g.press(0));g.step(61);
      assert(s.saber && s.sequence.id==='metalstrike');
    }finally{dispose();}
    assert.equal(JSON.stringify([live.state,live.config,live.tape()]),before);
  }
  delete D.arts.windstepbase.second;
  assert(!D.trialDelivery.has('windstep') && !D.trials.prepare('windstep').ok);
  assert(A.trialDelivery.has('windstep') && A.skillLibrary.combo('windstep'));
}
console.log('Authored delivery: 14 ordinary cuts, mixed states, airborne wind, remaps, drops, replay and isolated pending delivery passed.');
