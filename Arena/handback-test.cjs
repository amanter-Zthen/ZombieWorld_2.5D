// node Arena/handback-test.cjs. Project synthetic metal singles and their
// shared route in an isolated VM. No dependency on unfinished sample files.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const first='probe-tip',second='probe-line',last='probe-row',combo='probe-formation';
const keys=[first,second,last],element='E-01',due=36,joinAt=11;
function register(A){
  function add(id,tier,contact,x,reach){
    const full=id===combo,order=full?keys:[id],end=contact+26,release=contact+9,join=contact-5;
    const inputs=order.map((label,i)=>[full?[3,1,2][i]:1,label,[0,14,due][i]]);
    const zones=[{shape:'lane',at:contact,until:contact+2,anchor:contact-2,along:0,side:0,width:7,reach,group:1}];
    const plan={id,tier,element,path:order,delivery:'strike',aim:'manual',commit:join,
      contact:{at:contact,strike:'punch',zones},release,tail:end,focusAfter:full?2:null,
      stops:full?[[first],[first,second]]:[],...(full?{trialBases:keys}:{})};
    A.arts[id]={id,title:id,kind:full?'combo':'single',tier,element,ready:1950000000000+contact,
      source:'Arena/samples/fixture.js',plan,
      inputSources:inputs.map(([key,label])=>({key,detail:'fixture',...(full?{ability:label}:{single:id,tier})})),
      study:{inputs,x:[...x,[end,x.at(-1)[1]]],z:[[0,0],[end,0]],join,contact,peak:contact+1,hold:2,
        fade:contact+7,recoverAt:release,end,beats:[[0,'start'],[contact,'strike'],[end,'end']],
        ...(full?{decisionSpan:[24,due],handback:{at:joinAt}}:{}),
        strike:'punch',tint:'#ddaa33',response:{push:3,span:7,lift:0,hang:0},dust:[]},
      poses(h){return [h.ready(0),h.load(join),h.push(contact),h.ready(end)];},
      layers:[{id:'track',name:'track',at:contact}],draw(){}};
  }
  add(first,2,24,[[0,360],[14,364],[24,366]],72);
  add(second,3,19,[[0,100],[joinAt,140],[19,144]],76);
  add(last,4,22,[[0,270],[22,278]],82);
  add(combo,5,50,[[0,320],[14,328],[35,344],[36,350],[50,361]],110);
}
function load(admit=false){
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
    if(file.startsWith('ui/'))break;
    if(file==='samples/performance.js')register(ctx.Arena);
    vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
    if(admit && file==='content/library/approved.js'){
      for(const [i,id] of keys.entries())ctx.Arena.approvedSkills.push({
        id,title:id,tier:i+2,kind:'single',element,path:[id],street:[id,'rush','jump'],source:'fixture',extras:[],
        abilities:[{id,name:id,tier:i+2,description:id}]});
      ctx.Arena.approvedSkills.push({id:combo,title:combo,tier:5,kind:'combo',element,path:keys,
        street:keys,source:'fixture',extras:[]});
    }
  }
  return ctx.Arena;
}
const A=load(),plan=A.trials.prepare(combo);
assert(plan.ok,plan.errors.join('/'));
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const events=(s,type)=>s.events.filter(e=>e.type===type);
function play(check,options={}){
  const session=A.createTrial(A.create({mapId:'city-07'}),plan),g=session.game,s=g.state,p=s.player;
  try{
    g.configure({focus:false,...options});
    for(const t of [...s.targets])g.remove(t.id);
    const key=i=>g.config.slots.indexOf(keys[i]);
    const press=i=>assert(g.press(key(i)),'rejected '+keys[i]);
    const idle=()=>!s.practiceCast&&!s.action&&!s.stop&&!s.queue.length&&!p.flight;
    function until(done,watch=()=>{}){
      for(let n=0;n<350;n++){if(done())return;g.step();watch();}
      assert.fail('timeout at '+s.clock+' '+s.sequence?.id+' '+s.sequence?.t);
    }
    check({g,s,p,press,key,until,idle});
    until(idle);
    assert(!s.shapes&&!s.shape&&!s.sequence);
  }finally{session.dispose();}
}

// The first single is still an independent cast. Any unclaimed second
// prompt runs at normal speed and never steals its release or its tail.
play(({g,s,p,press,until,idle})=>{
  assert(g.place(p.x+70,p.y));
  press(0);
  until(()=>g.offer());
  assert.equal(g.offer().rate,1);
  until(idle,()=>{if(s.sequence)assert.equal(s.sequence.id,first);});
  assert.equal(s.tick,A.arts[first].study.recoverAt+2);
  assert.equal(s.tails[0].sequence.id,first);
  assert.equal(s.inputSeq,1);
  assert.deepEqual(Array.from(events(s,'potential_contact'),e=>e.outcomeId),[first]);
  assert(!events(s,'route').length);
},{focus:true});

// Omission consumes the original inputs exactly once. The second single
// starts at its own mark even if the user moves or remaps before expiry.
for(const focus of [false,true])play(({g,s,p,press,key,until,idle})=>{
  const dx=focus?-.6:1,dy=focus ? .8 : 0;
  const target=g.place(p.x+dx*70,p.y+dy*70);
  assert(target && g.place(p.x+dx*70-dy*36,p.y+dy*70+dx*36));
  g.move(dx,dy);press(0);
  if(focus)g.step(9);
  press(1);
  g.configure({slots:[last,first,second]});
  until(()=>g.offer()?.keys.includes(key(2)));
  const {left,rate}=g.offer();
  assert.equal(left,focus?72:12);
  assert.equal(rate,focus?1/6:1);
  g.step(left-1);
  assert.equal(s.sequence.t,due-1);
  assert.equal(g.offer().left,1);
  const {x,y,z}=p,pose=A.performance.frame(p,s.sequence);
  const {castId,inputId}=s.practiceCast,history=JSON.stringify(s.history),tick=s.tick;
  g.move(-dx,-dy);g.step();
  const c=s.practiceCast,q=s.sequence,study=A.arts[second].study;
  assert.equal(s.tick,tick+1);
  assert.equal(c.id,second);
  assert.equal(c.castId,castId);
  assert.equal(c.inputId,inputId);
  assert.equal(s.castSeq,1);
  assert.equal(s.inputSeq,2);
  assert.equal(JSON.stringify(s.history),history);
  assert.deepEqual(Array.from(c.used,k=>[k.id,k.slot]),[[first,1],[second,2]]);
  assert(!c.routeId&&!c.combo&&!g.offer()&&c.closed);
  assert(q.trial && q.committed && q.t===joinAt && q.id===second);
  assert.equal(q.bridge.id,combo);
  assert.deepEqual(q.bridge.pose,pose);
  assert(q.bridge.weight>0 && q.bridge.weight<=1);
  const weight=q.bridge.weight**2*(3-2*q.bridge.weight);
  const own=A.performance.frame(p,{...q,bridge:null});
  A.performance.frame(p,q).q.forEach((n,i)=>near(n,own.q[i]+weight*(pose.q[i]-own.q[i])));
  near(p.x,x);near(p.y,y);near(p.z,z);near(q.dx,dx);near(q.dy,dy);
  assert(!s.shape && !g.press(key(2)));
  g.move(0,0);
  g.configure({learnedRoutes:{[combo]:false}});
  until(()=>s.shape);
  assert.equal(s.sequence.t,study.contact);
  assert.equal(s.tick,tick+1+study.contact-joinAt);
  const zone=A.arts[second].plan.contact.zones[0];
  const travel=A.sequence.rootAt(study,zone.anchor).x-A.sequence.rootAt(study,joinAt).x;
  near(s.shape.x,x+dx*travel);near(s.shape.y,y+dy*travel);
  near(s.shape.dx,dx);near(s.shape.dy,dy);
  assert.equal(s.shape.reach,zone.reach);
  until(idle);
  assert.equal(s.tick,tick+2+study.recoverAt-joinAt);
  assert.equal(s.hits,1);
  const [hit]=events(s,'potential_contact');
  assert.deepEqual([hit.abilityId,hit.outcomeId,hit.targetId,hit.cast_id,hit.routeId],[second,second,target,castId,null]);
  assert.equal(s.tails.length,1);
  assert.equal(s.tails[0].sequence.id,second);
  assert.equal(s.tails[0].sequence.t,study.recoverAt+1);
  assert.equal(s.idleReturn.id,second);
  assert(!Object.hasOwn(s.cooldowns,'skill.'+combo) && !events(s,'route').length);
  assert(!s.events.some(e=>e.skillId===combo || e.outcomeId===combo));
  const freeY=p.y;
  g.move(0,1);g.step();assert(p.y>freeY);
  press(2);g.step();
  assert.equal(s.sequence.id,last);
  assert.equal(s.tails[0].sequence.id,second);
  assert.equal(s.inputSeq,3);
  assert(!events(s,'route').length);
},{focus});

// A missed shot uses the second single's own miss clock. A wrong key
// closes the branch without discarding the already accepted second action.
play(({g,s,press,key,until})=>{
  press(0);press(1);
  assert(!g.press(key(0)));
  until(()=>s.sequence?.id===second);
  assert.equal(s.sequence.t,joinAt);
  until(()=>!s.practiceCast&&!s.tails);
  assert.equal(s.hits,0);
  assert.deepEqual(Array.from(events(s,'miss'),e=>e.outcomeId),[second]);
  assert.equal(s.inputSeq,2);
});

// The final legal press and an immediately buffered third input still
// commit the complete route on the original timeline.
for(const delayed of [false,true])play(({g,s,p,press,until,idle})=>{
  assert(g.place(p.x+98,p.y));
  press(0);press(1);
  if(delayed)until(()=>g.offer()?.left===1);
  press(2);
  until(idle,()=>{if(s.sequence)assert.equal(s.sequence.id,combo);});
  assert.equal(s.tick,A.arts[combo].study.recoverAt+2);
  assert.equal(events(s,'route').length,1);
  assert.equal(events(s,'route')[0].routeId,'skill.'+combo);
  assert.equal(events(s,'potential_contact')[0].outcomeId,combo);
  assert.equal(s.hits,1);
  assert.equal(s.tails[0].sequence.id,combo);
},{focus:true});


// A very short decision can expire while still blending from the opener.
// Handback uses the visible channels and an independent single clock.
{
  const track=A.arts[combo].study;
  track.inputs[2][2]=16;
  track.decisionSpan=[14,16];
  track.handback.at=18;
  assert(A.trials.prepare(combo).ok);
  play(({g,s,p,press})=>{
    press(0);g.step(14);press(1);g.step(2);
    assert(s.sequence.bridge && s.sequence.t===15);
    const pose=A.performance.frame(p,s.sequence);
    g.step();
    assert.equal(s.sequence.id,second);
    assert.equal(s.sequence.t,18);
    assert.deepEqual(s.sequence.bridge.pose,pose);
    assert(!s.shape);
    g.step();assert.equal(s.shape.reach,76);
  });
  track.inputs[2][2]=due;
  track.decisionSpan=[24,due];
  track.handback.at=joinAt;
}

// A single without custom zones must retain the native strike footprint.
{
  const track=A.arts[combo].study,contact=A.arts[second].plan.contact,{zones}=contact;
  delete contact.zones;
  track.handback.at=1;
  play(({g,s,p,press,until,idle})=>{
    assert(g.place(p.x+84,p.y));
    press(0);press(1);g.step(due+1);
    assert.equal(s.sequence.t,1);
    until(()=>s.shape);
    assert(!s.shapes);
    assert.equal(s.shape.reach,A.outcomeById(contact.strike).hit.reach);
    until(idle);
    assert.equal(s.hits,1);
    assert.equal(events(s,'potential_contact')[0].abilityId,second);
  });
  track.handback.at=joinAt;
  contact.zones=zones;
}

// A clipped parent root stays on the curb. Historical offsets from its
// longer track cannot leak into the shorter single's earlier tick numbers.
play(({g,s,p,press,until})=>{
  const edge=s.map.bounds.x+s.map.bounds.w-p.r;
  g.move(1,0);until(()=>p.x>=edge-12);g.move(0,0);
  const origin=p.x;
  press(0);press(1);g.step(due);
  near(p.x,edge);
  assert(s.sequence.corrections.length);
  g.step();near(p.x,edge);
  const space=A.direction.space(p,s.sequence);
  near(space.root(0).x,origin);
  near(space.root(joinAt).x,edge);
  until(()=>s.shape);
  near(s.shape.x,edge);
  assert.equal(s.hits,0);
});

// With a planted mark, clipping the actor must leave the original lane
// fixed. Exercise both a buffered press and the final eligible second key.
{
  const zone=A.arts[second].plan.contact.zones[0],saved={...zone};
  try{
    Object.assign(zone,{anchor:0,along:72});
    for(const sign of [-1,1])for(const late of [false,true]){
      play(({g,s,p,press,until})=>{
        const x=p.x,y=p.y;
        assert(g.place(x+26*sign,y));
        const recipient=g.place(x+94*sign,y);
        assert(recipient);
        g.move(sign,0);press(0);
        if(late)until(()=>g.offer()?.left===1);
        press(1);g.move(0,0);
        until(()=>s.sequence?.id===second);
        assert(Math.abs(p.x-x)<20);
        near(A.direction.space(p,s.sequence).root(0).x,x);
        near(A.direction.space(p,s.sequence).root(joinAt).x,p.x);
        until(()=>s.shape);
        near(s.shape.x,x+72*sign);
        near(s.shape.y,y);
        assert.equal(events(s,'potential_contact')[0].targetId,recipient);
      });
    }
  }finally{Object.assign(zone,saved);}
}

const admitted=load(true);
assert(admitted.skillLibrary.combo(combo),admitted.skillLibrary.errors.join('/'));
assert(!A.skillLibrary.combo(combo)&&!A.skillLibrary.ability(second));
for(const complete of [false,true]){
  const g=admitted.create({config:{mode:'free',guided:true,focus:true,tier:5,slots:keys}});
  for(const t of [...g.state.targets])g.remove(t.id);
  assert(g.place(438,232));
  assert(g.press(0));g.step(10);assert(g.press(1));
  g.configure({slots:[last,first,second]});
  g.step(15);
  assert.equal(g.offer().left,72);
  g.step(71);
  if(complete)assert(g.press(0));
  g.step();
  assert.equal(g.state.sequence.id,complete?combo:second);
  assert.equal(g.state.sequence.trial,false);
  const live=JSON.stringify(g.state.sequence),clock=g.state.clock;
  g.step(30);
  assert.equal(g.state.hits,1);
  const tape=g.tape(),replay=admitted.create();
  replay.replay(tape);replay.step(clock);
  assert.equal(JSON.stringify(replay.state.sequence),live);
  replay.step(tape.duration-clock);
  assert.equal(JSON.stringify(replay.state),JSON.stringify(g.state));
  admitted.arts[combo].study.handback.at++;
  assert.throws(()=>admitted.create().replay(tape));
  admitted.arts[combo].study.handback.at--;
}
console.log('Elemental handback passed single, drop, final cue, remap, pose, lane, release, tail and replay.');
