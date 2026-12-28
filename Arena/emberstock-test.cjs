// node Arena/emberstock-test.cjs · isolated candidate and admitted street, canvas and replay.
'use strict';
const assert=require('node:assert/strict');
const {loadFixture,loadLive}=require('./fixture-catalog.cjs');
const id='emberstock',state={field:'emberStock',at:47,ticks:600};
const arc={at:29,shape:'arc',reach:66,angle:62.5};
const plain=x=>JSON.parse(JSON.stringify(x));
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' vs '+y);
const weights=outcome=>({punch:0,kick:0,sweep:0,[outcome]:100});
function register(A){
  const title='试斩',element='E-04',tier=3;
  A.arts[id]={id,title,element,tier,kind:'single',ready:1800000000000,
    inputSources:[{key:1,single:id,tier,detail:'挥刃'}],
    plan:{id,element,tier,path:[id],delivery:'authored',aim:'manual',state,release:47,tail:80,
      contact:{...arc}},
    study:{inputs:[[1,title,0]],x:[[0,350],[29,361],[35,361],[47,360],[80,360]],z:[[0,0],[80,0]],
      beats:[[0,'起手'],[29,'斩'],[47,'收势']],join:19,contact:29,peak:31,hold:3,end:80,
      response:{push:18,span:18,lift:3,hang:15}},
    layers:[{id:'cut',name:'挥斩',at:30}],poses:h=>[h.ready(0),h.load(29),h.ready(80)],
    variantPoses:[,h=>[h.ready(0),h.push(29),h.ready(80)]],draw(){}};
}
function until(g,done){
  for(let i=0;i<180 && !done();i++)g.step();
  assert(done(),'timed out at world tick '+g.state.tick);
}
function trial(A,run){
  const plan=A.trials.prepare(id),admitted=!!A.skillLibrary.ability(id),slots=[id,'attack','dash'];
  assert.equal(plan.ok,!admitted,plan.errors.join(' / '));
  if(!admitted)assert.deepEqual(plain(plan.slots),slots);
  assert(!A.skillLibrary.combo(id));
  const live=A.create({mapId:'open-lane',config:{guided:true,focus:true}});
  const before=JSON.stringify([live.state,live.config,live.tape()]);
  const {game:g,dispose}=admitted ? {game:A.create({mapId:'open-lane',config:{guided:true,focus:true,tier:3,slots}})} :
    A.createTrial(live,plan),s=g.state;
  const clear=()=>{for(const t of [...s.targets])assert(g.remove(t.id));};
  const place=(x,y,tags)=>{
    const key=g.place(s.player.x+x,s.player.y+y,tags);
    assert(key,'invalid placement '+[x,y]);return s.targets.find(t=>t.id===key);
  };
  const press=key=>g.press(g.config.slots.indexOf(key));
  const open=()=>{
    const start=s.tick;
    assert(press(id));until(g,()=>!s.practiceCast);
    assert.equal(s.tick-start,48);assert.equal(s.emberStock.stock,3);
  };
  try{
    clear();
    assert(!A.learnedCombos(g.config).some(row=>row.path.includes(id)));
    if(!admitted)assert.throws(()=>live.replay(g.tape()));
    run({g,s,clear,place,press,open});
  }finally{dispose?.();}
  if(admitted)return;
  assert(!s.emberStock && !s.emberSpends && s.practiceCast?.id!==id && !s.tails?.some(t=>t.sequence.id===id));
  assert(g.state!==s && g.state.paused && !g.state.practiceCast && !g.state.tails && !g.state.emberStock && !g.state.emberSpends);
  // The retired snapshot can still describe an unrelated shot. Trap any
  // use of that shot by the disposed game's input, simulation or renderer.
  const orb=s.tails?.find(t=>t.sequence.id==='orb');
  if(orb){
    const original=Object.getOwnPropertyDescriptor(orb,'sequence'),snapshot=JSON.stringify([s,g.state]);
    Object.defineProperty(orb,'sequence',{get(){assert.fail('read a retired orb after disposal');}});
    try{g.pause(false);assert(!g.press(0));g.step(120);paint(A,g,false);g.pause(true);}
    finally{Object.defineProperty(orb,'sequence',original);}
    assert.equal(JSON.stringify([s,g.state]),snapshot);
  }
  assert.equal(JSON.stringify([live.state,live.config,live.tape()]),before);
}

// Exercise the actual view order with and without a reserve painter. Inspect
// the two calls and canvas balance without retaining a frame in the simulation.
function paint(A,g,expected){
  const art=A.arts[id],reserve=art.reserve,calls=[],stack=[],s=g.state;
  let inReserve=false,marks=0;
  const c=new Proxy({globalAlpha:1},{get(o,k){
    if(k in o)return o[k];
    return (...args)=>{
      for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),String(k));
      if(k==='save')stack.push(o.globalAlpha);
      if(k==='restore'){assert(stack.length);o.globalAlpha=stack.pop();}
      if(inReserve && (k==='fill'||k==='stroke'||k==='fillRect'))marks++;
      if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}};
    };
  }});
  const canvas={width:800,height:450,getContext:()=>c,ownerDocument:{createElement:()=>({getContext:()=>c})}};
  const before=JSON.stringify(s);
  if(!reserve && expected)A.draw(canvas,g);
  art.reserve=function(args,bank){
    assert.equal(args.c,c);assert.equal(args.s,s);assert.deepEqual(args.p,A.projected(s.player));
    assert.equal(bank,s.emberStock??null);
    calls.push(args.front);
    inReserve=true;
    try{reserve?.call(this,args,bank);}finally{inReserve=false;}
  };
  try{A.draw(canvas,g);}finally{if(reserve)art.reserve=reserve;else delete art.reserve;}
  assert.deepEqual(calls,expected?[false,true]:[]);
  assert.equal(stack.length,0);assert.equal(JSON.stringify(s),before);
  return marks;
}

function exercise(A){
  assert(A.trialDelivery.has(id));
  const study=A.arts[id].study;
  const stride=t=>A.sequence.rootAt(study,t).x-study.x[0][1];
  const tail=s=>s.tails?.find(t=>t.sequence.id===id);
  // Holding a perpendicular direction cannot replace either authored step.
  // A detached tail stays behind when steering resumes on the next tick.
  trial(A,({g,s,press})=>{
    const p=s.player;
    for(const variant of [0,1]){
      const side=variant?-1:1,{x,y}=p;
      g.move(side,0);assert(press(id));g.move(0,1);
      assert(!s.emberStock && !press(id));
      for(let t=0;t<47;t++){
        g.step();
        assert.equal(s.sequence.t,t);assert.equal(s.sequence.variant,variant);
        assert.equal(s.sequence.worldRate,1);assert(!g.offer());
        near(p.x,x+side*stride(t));near(p.y,y);
        assert.equal(!!s.shape,t>=29 && t<=35);
        if(s.shape)assert.deepEqual([s.shape.shape,s.shape.reach,s.shape.angle,s.shape.dx],
          [arc.shape,arc.reach,arc.angle,side]);
        if(t===29)paint(A,g,false);
      }
      assert(!press(id) && !s.emberStock);
      g.step();
      const effect=tail(s),q=effect.sequence;
      assert(q.detached && !s.practiceCast && !s.sequence && !s.hits);
      assert.equal(q.t,47);near(p.x,x+side*stride(47));near(p.y,y);
      if(!variant){
        assert.deepEqual(plain(s.emberStock),{castId:q.castId,since:s.tick,until:s.tick+600,stock:3});
        g.configure({slots:['dash','attack',id]});
      }else{
        assert(!s.emberStock);assert.equal(q.stock,3);assert.equal(q.stockTargetId,null);
      }
      g.step();near(p.y,y+A.catalog.policy.stepSpeed);near(effect.player.y,y);assert.equal(q.t,48);
      paint(A,g,!variant);
    }
    g.step(study.end);assert(!s.tails && !s.emberStock && !s.hits);
    assert.equal(s.events.filter(e=>e.type==='miss').length,2);
  });

  // Measure the tip from the farthest active step, including the target's
  // 10-unit radius. The submitted foot can keep moving after first contact.
  const advance=Math.max(...Array.from({length:7},(_,i)=>stride(arc.at+i)));
  const tip=arc.reach+10;
  const cases=[[72,0,0,1],[tip,0,32,1],[tip+.01,0,0,0],[34,0,32.01,0],[-38,0,0,0],
    ...[71,76].map((a,i)=>[55*Math.cos(a*Math.PI/180),55*Math.sin(a*Math.PI/180),0,1-i])];
  for(const side of [-1,1])for(const variant of [0,1])for(const [x,y,z,hits] of cases){
    trial(A,({g,s,open,press,place})=>{
      g.move(side,0);
      if(variant)open();
      const target=place(side*(advance+x),y),start=s.tick;
      target.z=z;
      assert(press(id));g.move(0,1);
      assert(!s.emberStock);
      until(g,()=>s.sequence?.t===46);assert(!press(id));g.step();
      const q=tail(s).sequence;
      assert.equal(s.tick-start,48);assert.equal(q.t,47);assert.equal(q.variant,variant);
      assert.equal(s.hits,hits,[side,variant,x,y,z].join(','));
      assert.equal(q.hits.length,hits);assert.equal(q.targetId,hits?target.id:null);
      if(hits)assert.equal(target.reaction.push,study.response.push+variant*24);
      else assert(!target.reaction);
      if(variant){
        assert(!s.emberStock);assert.equal(q.stock,3);assert.equal(q.stockTargetId,q.targetId);
      }else assert.equal(s.emberStock.stock,3);
      const feet=s.player.y;g.step();near(s.player.y,feet+A.catalog.policy.stepSpeed);
    });
  }

  // The earlier roster entry is farther. An even closer immune body cannot
  // take the bonus. Removing the victim cannot redirect it to a late arrival.
  trial(A,({g,s,open,press,place})=>{
    open();
    const far=place(66,4),immune=place(35,15,{'tag:invulnerable':1}),close=place(44,-16);
    assert(press(id));g.step(30);
    const q=s.sequence;
    assert.equal(s.hits,2);assert(!immune.reaction);assert.equal(q.stock,3);
    assert.equal(q.stockTargetId,close.id);assert.equal(q.hits[0].targetId,close.id);
    assert.equal(close.reaction.push,study.response.push+24);assert.equal(far.reaction.push,study.response.push);
    paint(A,g,false);
    assert(g.remove(close.id));const late=place(25,-17);
    until(g,()=>!s.practiceCast);
    assert.equal(s.hits,3);assert.equal(late.reaction.push,study.response.push);
    const out=tail(s).sequence;
    assert.equal(out.stock,3);assert.equal(out.stockTargetId,close.id);assert(!s.emberStock);
    g.step(4);assert.equal(out.stockTargetId,close.id);paint(A,g,false);
  });

  // A missed opener keeps its sword. Its linked punch and a delayed
  // learned projectile each spend once, including after player release.
  trial(A,({g,s,open,press,place,clear})=>{
    open();g.configure({weights:{rush:100,slide:0}});
    assert(press('dash'));until(g,()=>g.offer()?.keys.includes(1));assert(press('attack'));
    until(g,()=>s.action?.routeId==='drive');assert.equal(s.action.outcomeId,'punch');
    assert.equal(s.emberStock.stock,3);
    const hit=place(26,0);until(g,()=>s.hits===1);
    assert.equal(s.emberSpends[0].targetId,hit.id);assert.equal(s.emberStock.stock,2);
    until(g,()=>!s.action);clear();
    g.configure({slots:[id,'attack','orb']});
    const orb=place(70,0);assert(press('orb'));until(g,()=>s.hits===2);
    assert(s.tails?.some(t=>t.sequence.id==='orb'));
    assert.equal(s.emberSpends[0].targetId,orb.id);assert.equal(s.emberStock.stock,1);
  });

  for(const outcome of ['rush','slide'])trial(A,({g,s,open,press,place})=>{
    open();g.configure({weights:{rush:0,slide:0,[outcome]:100}});
    const target=place(42,0);
    assert(press('dash'));until(g,()=>s.hits===1);
    assert.equal(s.action.outcomeId,outcome);
    assert.equal(s.emberStock.stock,2);assert.equal(s.emberSpends[0].targetId,target.id);
    if(outcome==='rush'){
      until(g,()=>g.offer()?.keys.includes(1));assert(press('attack'));
      until(g,()=>s.hits===2);
      assert.equal(s.action.routeId,'drive');assert.equal(s.emberStock.stock,1);
      assert.deepEqual(Array.from(s.emberSpends,e=>e.slot),[2,1]);
      assert.equal(new Set(s.emberStock.firedBy).size,2);
    }
  });

  // There is no early bonus during the original recoil. The flash and
  // six collision-resolved steps belong to the sword's actual arrival.
  trial(A,({g,s,open,press,place})=>{
    open();g.configure({weights:weights('punch')});
    const target=place(32,0);
    assert(press('attack'));until(g,()=>s.hits===1);
    const e=s.emberSpends[0],{arriveAt}=A.trialDelivery.emberFlight;
    until(g,()=>s.tick===e.at+arriveAt-1);
    assert(!e.impact && !target.flash && !s.action);
    const x=target.x,y=target.y;
    g.step();assert(e.impact && target.flash && !s.stop);
    near(e.impact.x,x);near(e.impact.y,y);
    g.step(6);near(target.x,x+8);near(target.y,y);
    assert.equal(s.hits,1);assert.equal(s.emberStock.stock,2);
    assert.equal(s.events.filter(e=>e.type==='resolved_damage_or_control').length,1);
  });

  for(const outcome of ['punch','kick','sweep'])trial(A,({g,s,open,press,place})=>{
    open();const untilTick=s.emberStock.until;
    g.configure({weights:weights(outcome)});
    const first=place(28,-12),second=place(28,12),{x,y}=first;
    assert(press('attack'));until(g,()=>s.hits===2);
    assert.equal(s.action.outcomeId,outcome);assert.equal(s.emberStock.stock,2);
    const at=s.tick,p=s.player;
    assert.deepEqual(plain(s.emberSpends),[{at,slot:2,targetId:first.id,x:p.x,y:p.y,z:p.z,dx:1,dy:0}]);
    assert.equal(s.emberStock.firedBy.length,1);paint(A,g,true);
    g.step(s.stop);assert.equal(s.tick,at);
    g.step(6);
    const u=6/A.motionById('motion.recoil').duration,base=first.reaction.push*u*(2-u);
    near(first.x,x+first.dx*base);near(first.y,y+first.dy*base);
    assert.equal(s.emberStock.until,untilTick);
    until(g,()=>!s.action);assert.equal(s.emberStock.stock,2);
    if(outcome==='punch'){
      assert(press(id));assert(!s.emberStock);assert.equal(s.practiceCast.stock,2);
      until(g,()=>s.sequence?.t===29);assert.equal(s.sequence.stock,2);
      assert.equal(s.targets.find(t=>t.id===s.sequence.stockTargetId).reaction.push,study.response.push+16);
      until(g,()=>s.tick===at+A.trialDelivery.emberSpendTicks-1);
      assert.equal(s.emberSpends.length,1);paint(A,g,true);
      g.step();assert(!s.emberSpends);paint(A,g,false);
    }
  });
}

const omit=rows=>{const index=rows.findIndex(r=>r.id===id);assert(index>=0);rows.splice(index,1);};
const bare=loadFixture(omit,undefined,runtime=>{delete runtime.arts[id];});
assert(!bare.trialDelivery.has(id) && !bare.trials.prepare(id).ok);
const empty=loadFixture(rows=>{rows.length=0;},undefined,runtime=>{
  register(runtime);runtime.arts[id].ready=0;
});
assert(!empty.skillLibrary.abilities.length && !empty.trialDelivery.has(id) && !empty.trials.prepare(id).ok);
const A=loadFixture(omit,undefined,register);
exercise(A);

// A smaller plan in an isolated fixture must also shrink real contact.
// Invalid footprints never enter a playable trial.
const contact=A.arts[id].plan.contact;
try{
  Object.assign(contact,{reach:58,angle:40});
  trial(A,({g,s,press,place})=>{
    place(11+72,0);place(11+25,43);
    assert(press(id));g.step(30);
    assert.equal(s.shape.reach,58);assert.equal(s.shape.angle,40);
    g.step(18);assert(!s.hits && s.emberStock.stock===3);
  });
  for(const invalid of [{shape:'disc'},{reach:Infinity},{reach:0},{angle:NaN},{angle:181}]){
    Object.assign(contact,arc,invalid);
    assert(!A.trialDelivery.has(id) && !A.trials.prepare(id).ok);
  }
}finally{Object.assign(contact,arc);}
trial(A,({g,s,press,place})=>{
  Object.assign(s.player,{x:400,y:192});place(0,-70);g.move(0,-1);assert(press(id));g.step(48);
  assert(!s.hits && s.emberStock.stock===3);
});
trial(A,({g,s,press,place})=>{
  assert(press(id));g.step(35);const last=place(34,0);g.step();
  assert.equal(s.sequence.hits[0].at,35);assert.equal(s.sequence.targetId,last.id);
  place(33,25);g.step(30);assert.equal(s.hits,1);
});

// Zero remains a live return, distinct from expiry. An empty attack, an
// immune contact and then a fourth ordinary punch cannot change the timer.
trial(A,({g,s,open,press,place,clear})=>{
  open();const end=s.emberStock.until;g.configure({weights:weights('punch')});
  assert(press('attack'));g.step(30);place(25,0,{'tag:invulnerable':1});
  assert(press('attack'));g.step(30);assert(!s.hits && !s.emberSpends && s.emberStock.stock===3);
  for(const n of [2,1,0,0]){
    clear();place(28,0);assert(press('attack'));g.step(6);
    assert.equal(s.emberStock.stock,n);assert.equal(s.emberStock.until,end);
    // A removed body takes its flight with it. The fourth strike is dry.
    assert.deepEqual(Array.from(s.emberSpends??[],e=>e.slot),s.hits===4?[]:[n]);
    paint(A,g,true);
    g.step(25);
  }
  clear();const target=place(42,0);assert(press(id));g.step(30);
  assert.equal(s.sequence.variant,1);assert.equal(s.sequence.stock,0);
  assert.equal(target.reaction.push,18);until(g,()=>!s.practiceCast);assert(!s.emberStock);
  assert(press(id));assert.equal(s.practiceCast.variant,0);
});
for(const age of [599,600])trial(A,({g,s,open,press})=>{
  open();g.pause(true);g.step(650);assert.equal(s.tick,s.emberStock.since);g.pause(false);
  g.step(age);assert.equal(!!s.emberStock,age===599);
  assert(press(id));g.step(3);assert.equal(s.sequence.variant,age===599?1:0);
  assert.equal(s.sequence.stock,age===599?3:undefined);
});
trial(A,({g,s,open,press,place})=>{
  open();g.configure({weights:weights('punch')});g.step(594);place(26,0);
  assert(press('attack'));g.step(6);assert(s.hits && !s.emberStock && !s.emberSpends);
});

// Remap the active slot, try the air gate, remove the kit, cancel an
// accepted return and reset. Each fresh opening must start unarmed.
trial(A,({g,s,open,press,place})=>{
  open();g.configure({slots:['jump',id,'attack']});
  assert(press('jump'));g.step(20);assert(s.player.z && !press(id) && s.emberStock.stock===3);
  until(g,()=>!s.action);g.configure({weights:weights('punch')});
  place(28,0);assert(press('attack'));g.step(6);assert(s.emberSpends);
  g.configure({slots:['jump',null,'attack']});assert(!s.emberStock && !s.emberSpends);
  until(g,()=>!s.action);g.configure({slots:['jump',id,'attack']});open();
  assert(press(id));g.step(4);g.configure({tier:2});
  assert(!s.practiceCast && !s.emberStock && !s.tails && !press(id));
  g.configure({tier:3});assert(press(id));assert.equal(s.practiceCast.variant,0);
  g.step(65);assert(s.emberStock);g.reset();assert(!s.emberStock && !g.state.emberStock);
});

const ordinary=runtime=>{
  const g=runtime.create({mapId:'open-lane',config:{guided:true,slots:['attack','dash','jump'],weights:weights('punch')}});
  assert(g.place(238,232));assert(g.press(0));g.step(45);
  assert(g.state.hits && !g.state.emberStock && !g.state.emberSpends);
  const copy=runtime.create();copy.replay(g.tape());copy.step(45);
  assert.deepEqual(plain(copy.state),plain(g.state));return plain([g.tape(),g.state]);
};
assert.deepEqual(ordinary(A),ordinary(bare));
console.log('Emberstock fixture passed: both cuts, steering, bank, contacts, expiry, view, cleanup and ordinary replay.');
const street=loadLive();
assert.equal(street.skillLibrary.ability(id)?.tier,3);
assert(!street.trials.list().some(r=>r.id===id));
const broken=loadFixture(undefined,undefined,runtime=>{delete runtime.arts[id].reserve;});
assert(!broken.skillLibrary.ability(id) && broken.skillLibrary.errors.some(e=>e.includes('焰刃储备')));
// Normal play can record and remap the bank. Trial tapes remain private.
{
  const slots=[id,'attack','dash'],config={guided:true,tier:3,slots,weights:{rush:100,slide:0}};
  const low=street.create({config:{...config,tier:2}});
  assert(!low.gate(id).ok && !low.press(0));
  const g=street.create({mapId:'open-lane',config}),s=g.state;
  for(const t of [...s.targets])assert(g.remove(t.id));
  assert(g.press(0));g.step(48);assert.equal(s.emberStock.stock,3);
  g.configure({slots:['dash',id,'attack']});
  assert(g.place(s.player.x+42,s.player.y));assert(g.press(0));g.step(70);
  assert.equal(s.emberStock.stock,2);
  assert(g.press(1));g.step(95);assert(!s.emberStock && !s.emberSpends);
  const tape=g.tape(),copy=street.create();
  assert(tape.skills[id]);copy.replay(tape);copy.step(213);assert.deepEqual(plain(copy.state),plain(s));
  const damaged=plain(tape);damaged.skills[id]+='-changed';
  assert.throws(()=>street.validateTape(damaged));
}
for(const live of [loadFixture(omit),street]){
  exercise(live);
  // Isolate the departing sword by spending the rest on a return cut.
  // Its own draw pass must survive the return. No second hit is awarded
  // when the tip reaches its recipient, and removal clears the trail.
  for(const removed of [false,true])trial(live,({g,s,open,press,place})=>{
    open();g.configure({weights:weights('punch')});
    const target=place(28,0);
    assert(press('attack'));until(g,()=>s.hits===1);
    const start=s.tick;
    until(g,()=>!s.action);
    assert(press(id));assert(!s.emberStock);
    if(removed)assert(g.remove(target.id));
    const {arriveAt,trailEnd,burnTicks}=live.trialDelivery.emberFlight;
    const end=arriveAt+burnTicks;
    assert.equal(end,live.trialDelivery.emberSpendTicks);
    for(const age of [25,32,42,49,arriveAt-1,arriveAt,trailEnd-1,trailEnd+16,end-8]){
      until(g,()=>s.tick===start+age);
      assert.equal(s.hits,removed || age<48?1:2);
      assert.equal(!!s.emberSpends?.[0]?.impact,!removed && age>=arriveAt);
      assert.equal(paint(live,g,!removed)>0,!removed,'sword flight or fire at '+age);
    }
    until(g,()=>s.tick===start+end);
    assert(!s.emberSpends);paint(live,g,false);
  });
  // Multiple detached contact groups from a single cast still cost one.
  trial(live,({g,s,open,press,place})=>{
    open();g.configure({slots:[id,'geyser','jump']});
    place(39,0);place(83,0);place(121,0);
    assert(press('geyser'));g.step(125);
    assert(s.hits>=3);assert.equal(s.emberStock.stock,2);
    assert.equal(s.emberSpends.length,1);assert(s.emberSpends[0].impact);
  });
  // The same detached spell started before the grant still hits, but
  // cannot borrow the reserve retroactively.
  trial(live,({g,s,press,place})=>{
    g.configure({slots:[id,'geyser','dash']});
    place(100,0);place(138,0);place(166,0);
    assert(press('geyser'));g.step();until(g,()=>!s.practiceCast);
    assert(press(id));until(g,()=>s.emberStock);
    const before=s.hits;g.step(100);
    assert(s.hits>before && !s.emberSpends);assert.equal(s.emberStock.stock,3);
  });
  // A blade already in flight finishes even when the reserve expires.
  trial(live,({g,s,press,place,open})=>{
    open();g.step(580);place(32,0);assert(press('attack'));
    until(g,()=>s.emberSpends);const e=s.emberSpends[0];
    until(g,()=>!s.emberStock);assert(!e.impact);
    until(g,()=>e.impact);assert.equal(s.tick,e.at+live.trialDelivery.emberFlight.arriveAt);
    assert.equal(s.hits,1);assert(paint(live,g,true)>0);
  });
  // A new obstacle between the original departure and the victim blocks
  // ignition. Moving the player across the wall cannot rescue the shot.
  trial(live,({g,s,press,place,open})=>{
    open();const target=place(33,0);assert(press('attack'));
    until(g,()=>s.emberSpends);const e=s.emberSpends[0];
    until(g,()=>s.tick===e.at+live.trialDelivery.emberFlight.arriveAt-1);
    s.map={...s.map,props:[{kind:'barrier',id:'cover',x:e.x+19,y:e.y-20,w:2,h:40}]};
    g.step();assert(!s.emberSpends && !target.flash && !e.impact);
    assert.equal(s.emberStock.stock,2);
  });
  // Immunity at arrival cancels the shot permanently, even when another
  // body is in reach and the original target later loses its immunity.
  trial(live,({g,s,open,press,place})=>{
    open();const t=place(33,0);place(96,0);assert(press('attack'));
    until(g,()=>s.hits===1);const e=s.emberSpends[0];
    until(g,()=>s.tick===e.at+live.trialDelivery.emberFlight.arriveAt-1);
    t.tags['tag:invulnerable']=1;g.step();delete t.tags['tag:invulnerable'];g.step(7);
    assert(!s.emberSpends && !t.flash && !e.impact);
    assert.equal(s.emberStock.stock,2);assert.equal(s.hits,1);
  });
  console.log('Emberstock passed via '+(live===street?'ordinary slots':'isolated trial')+'.');
}
