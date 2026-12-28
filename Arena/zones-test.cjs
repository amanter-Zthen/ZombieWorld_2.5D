// node Arena/zones-test.cjs. The following plans exist only in this VM.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {loadArena}=require('../tools/guide.cjs');
const {loadFixture,loadLive}=require('./fixture-catalog.cjs');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const poseId='probe-pose',gardenId='probe-garden',fieldId='probe-field',waveId='probe-wave',samples=[];
const disc=(at,group,along,side,reach,until=at)=>({at,until,anchor:at,group,shape:'disc',along,side,reach});
const lane=(at,group,side,until=at)=>({at,until,anchor:at,group,shape:'lane',along:0,side,reach:84,width:10});
const fan=[
  lane(12,1,-14,14),lane(12,1,14,14),{...disc(12,1,56,0,20,15),anchor:6},
  {...disc(18,2,0,0,96,20),shape:'arc',angle:39,response:{push:2,span:6,lift:6,hang:10}},
  {...disc(27,3,59,0,34,28),anchor:12}
];
function install(A){
  function add(id,zones,{surge=false,tier=3,element='E-07'}={}){
    const end=surge?116:52,contact=surge?82:12,release=end-8;
    const inputs=surge?[[1,A.arts.thunderseed.title,0],[2,A.catalog.abilities.find(a=>a.id==='dash').name,40],[3,'probe-orb',70]]:[[1,id,0]];
    const inputSources=surge?[{key:1,ability:'thunderseed'},{key:2,branch:'rush'},{key:3,ability:'probe-orb'}]:[{key:1,single:id,tier}];
    const study={inputs,join:contact-5,contact,peak:contact+1,fade:release-2,recoverAt:release,end,hold:2,
      x:surge?[[0,360],[40,357],[70,477],[end,477]]:[[0,360],[12,360],[30,378],[end,378]],
      z:[[0,0],[end,0]],beats:[[0,'start'],[contact,'strike'],[end,'end']],
      strike:'punch',tint:'#aabbff',response:{push:1,span:6,lift:0,hang:0},dust:[]};
    if(surge)Object.assign(study,{surge:{along:30,width:23},decisionSpan:[58,70],dash:[40,70]});
    const plan={id,tier,element,path:surge?['thunderseed','dash','probe-orb']:[id],delivery:'strike',aim:'manual',
      contact:{at:contact,strike:study.strike,...(zones?{zones}:{})},commit:study.join,release,tail:end,
      ...(surge?{trialBases:['probe-orb']}:{}),stops:surge?[['thunderseed'],['thunderseed','dash']]:[],focusAfter:surge?2:null};
    A.arts[id]={id,title:id,element,tier,kind:surge?'combo':'single',ready:12222,
      source:'Arena/samples/fixture.js',study,plan,inputSources:inputSources.map(row=>({...row,detail:'test'})),
      layers:[{id:'one',name:'one',at:contact}],
      poses(h){return [h.ready(0),h.load(contact-5),h.push(contact),h.ready(end)];},draw(){}};
    return A.arts[id];
  }
  add('probe-fan',fan);
  add('probe-free');
  add(poseId);
  const art=A.arts[poseId];
  art.variantPoses=[art.poses,h=>[h.ready(0),h.load(12),h.ready(52)]];
  art.variantFor=castId=>{
    samples.push(castId);
    return Number(castId.slice(5))%2;
  };
  add('probe-far',[disc(12,1,115,0,9,17)]);
  add('probe-wall',[disc(12,1,112,0,26),lane(12,1,0)]);
  add('probe-orb',[disc(12,1,50,0,28)]);
  add('probe-surge',[disc(82,1,30,0,44,91)],{surge:true,tier:4});
  const runner=add('probe-strides',[disc(82,1,24,0,18)],{surge:true,tier:4});
  delete runner.study.surge;
  const track=n=>[[0,360],[40,357],[70,477],[77,477],[87,477+n],[116,477+n]];
  runner.study.x=track(12);
  runner.study.strides=[runner.study.x,track(28)];
  runner.variantPoses=[runner.poses,h=>[h.ready(0),h.load(77),h.push(82),h.ready(116)]];
  for(const id of [gardenId,'draft-garden']){
    const [zones,...alternatives]=[-36,0,36].map((side,i)=>Array.from({length:i+3},(_,j)=>({
      ...disc(12+j*(i+1),1,62+j,side,7+j,27),anchor:4+j
    })));
    const garden=add(id,zones,{tier:2,element:'E-02'});
    garden.plan.contact.zoneVariants=alternatives;
    garden.study.x=[[0,360],[52,360]];
  }
  const field=add(fieldId,[{...disc(12,1,64,0,16,15),anchor:3}]);
  field.study.x=[[0,360],[3,360],[12,378],[52,378]];
  field.study.gather={from:4,radius:52,speed:5};
  const surge=add('draft-gather',[{...disc(82,1,30,0,38,89),anchor:70}],{surge:true,tier:4});
  surge.study.gather={from:70,radius:56,speed:3};
  const wave=add(waveId,[disc(12,1,60,0,14,15),disc(12,1,-60,0,14,15),disc(12,1,0,38,14,15)],
    {element:'E-03'});
  wave.study.carry={rearScale:.45};
  wave.study.response={push:20,lift:10,span:16,hang:24};
}
const ctx=vm.createContext({structuredClone});
ctx.window=ctx;
for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
  if(file.startsWith('ui/'))break;
  if(file==='samples/performance.js')install(ctx.Arena);
  vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
  // Trial sessions disable tape recording. Project only the synthetic
  // examples into this VM's ordinary input path to exercise replay.
  if(file==='content/library/approved.js')for(const [id,element,tier] of [
    [poseId,'E-07',3],[gardenId,'E-02',2],[fieldId,'E-07',3],[waveId,'E-03',3]
  ])ctx.Arena.approvedSkills.push({
    id,title:id,tier,element,kind:'single',acceptedRevision:id===poseId?1:0,
    path:[id],street:[id,'rush','jump'],source:'fixture',extras:[],
    abilities:[{id,name:id,tier,description:id}]
  });
}
const A=ctx.Arena;
function play(id,options,check) {
  const entry=A.skillLibrary.ability(id)??A.skillLibrary.combo(id);
  const plan=entry??A.trials.prepare(id,id),order=plan.path??[id];
  if(!entry)assert(plan.ok,plan.errors.join('/'));
  const host=!entry&&A.create({mapId:'city-07'}),session=entry?null:A.createTrial(host,plan);
  try {
    const slots=[...new Set([...order,'dash','jump','attack'])].slice(0,3);
    const g=session?.game??A.create({mapId:'city-07',config:{mode:'free',guided:true,tier:entry.tier,slots}});
    const s=g.state,p=s.player;
    g.configure({focus:false,...options});
    if(entry){
      assert.equal(g.library,A.skillLibrary);
      assert(!s.trialId&&!g.config.trialId&&!s.practiceId);
      assert(g.gate(order.length===1?id:'skill.'+id).ok,id+' not equipped');
    }
    for(const t of [...s.targets])assert(g.remove(t.id));
    const key=i=>g.config.slots.indexOf(order[i]);
    const press=i=>assert(g.press(key(i)),id+' rejected '+(i+1));
    function until(condition,observe=()=>{}){
      for(let n=0;n<500;n++){if(condition())return;g.step();observe();}
      assert.fail(id+' timed out at '+s.clock);
    }
    const cue=i=>until(()=>g.offer()?.keys.includes(key(i)));
    const idle=()=>!s.practiceCast&&!s.action&&!p.flight&&!s.queue.length&&!s.stop;
    const place=(along,side=0)=>{const tid=g.place(p.x+along,p.y+side);assert(tid);return s.targets.find(t=>t.id===tid);};
    check({g,s,p,press,until,cue,idle,place,key});
    until(idle);
    assert(!s.shapes&&!s.shape);
    if(host)assert.equal(host.state.clock,0);
  } finally { session?.dispose(); }
}
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const events=(s,type)=>s.events.filter(e=>e.type===type);
const contacts=s=>events(s,'potential_contact');
const at=(s,t)=>s.sequence?.t===t;
assert(!A.skillLibrary.ability('probe-orb'));

// The outer boundary clamps airborne bodies too. Low props have a separate
// player clearance rule. A flat cover query reports props, not the map edge.
{
  const s=A.create({mapId:'open-lane'}).state,p=s.player;
  s.targets.length=0;
  const b=s.map.bounds,low=s.map.props.find(o=>o.kind==='barrier');
  const y=low.y+low.h/2;
  for(const sign of [1,-1]){
    const edge=sign>0?b.x+b.w:b.x, start=sign>0?low.x-36:low.x+low.w+36;
    const travel=sign*(low.w+72),outside={x:edge+sign*20,y:232};
    for(const z of [0,19,90]){
      Object.assign(p,{x:start,y,z});
      assert(A.street.blocked(s,p,{x:start+travel,y,z}));
      A.street.move(s,p,travel,0);
      near(p.x,z>=19?start+travel:sign>0?low.x-p.r:low.x+low.w+p.r);
      Object.assign(p,{x:edge-sign*54,y:232,z});
      assert(!A.street.blocked(s,p,outside));
      A.street.move(s,p,sign*145,0);
      near(p.x,edge-sign*p.r);
    }
  }
}

// Count the real developer guide fills with a deterministic in-memory canvas.
function guides(g) {
  const painted=[],stack=[];
  const c=new Proxy({globalAlpha:1},{get(o,k){
    if(k in o)return o[k];
    return (...args)=>{
      for(const v of args)if(typeof v==='number')assert(Number.isFinite(v),String(k));
      if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}};
      if(k==='save')stack.push({globalAlpha:o.globalAlpha,fillStyle:o.fillStyle});
      if(k==='restore')Object.assign(o,stack.pop());
      if(k==='fill'&&o.fillStyle==='#aabbff30')painted.push(o.fillStyle);
    };
  }});
  const before=JSON.stringify(g.state);
  A.draw({getContext:()=>c,width:800,height:450},g,{debug:true});
  assert.equal(JSON.stringify(g.state),before);
  assert.equal(stack.length,0);
  return painted.length;
}

// A single target lies in both parallel lanes and the disc. Group one
// resolves once, while groups two and three each resolve fresh evidence.
play('probe-fan',{},({g,s,p,place,press,until,idle})=>{
  const t=place(56),x=p.x;
  press(0);until(()=>at(s,12));
  assert.equal(s.shapes.length,3);
  assert.equal(s.shape,s.shapes[0]);
  assert.equal(guides(g),3);
  assert(s.shapes.every(area=>A.street.touches(area,t)));
  assert.equal(s.stop,2);
  const first=s.shapes;
  g.step();assert.equal(first,s.shapes);
  assert.equal(s.hits,1);
  until(()=>at(s,15));
  assert.equal(s.shapes.length,1);
  assert.equal(guides(g),1);
  near(s.shape.x,x+56);
  assert(p.x>x);
  until(()=>at(s,16));assert(!s.shape&&!s.shapes);
  assert.equal(guides(g),0);
  until(()=>at(s,18));
  assert.equal(t.reaction.lift,6);
  assert.equal(t.reaction.hang,10);
  assert.equal(s.shape.shape,'arc');
  until(()=>at(s,27));
  assert.equal(s.hits,3);
  near(s.shape.x,x+59);
  assert.deepEqual([...s.sequence.confirmedTargets],[t.id]);
  assert.equal(s.sequence.impactAt,12);
  assert.equal(s.sequence.impactX,x+56);
  const hits=s.sequence.hits;
  assert.deepEqual(Array.from(hits,h=>[h.at,h.group,h.targetId]),[[12,1,t.id],[18,2,t.id],[27,3,t.id]]);
  assert.deepEqual(Array.from(contacts(s),e=>[e.group,e.hit_id]),Array.from(hits,h=>[h.group,h.hitId]));
  assert.equal(new Set(hits.map(h=>h.hitId)).size,3);
  until(idle);
  assert.equal(s.tails[0].sequence.hits,hits);
  assert(!s.shape&&!s.shapes);
  g.move(0,1);
  const y=p.y;g.step();assert(p.y>y);
  until(()=>!s.tails);
  assert.equal(s.hits,3);
});

// Retagging between blows must not turn old confirmation into a second
// resolved hit. Immunity consumes only its own group.
play('probe-fan',{},({g,s,place,press,until})=>{
  const t=place(56);
  press(0);until(()=>at(s,15));assert.equal(s.hits,1);
  assert(g.tag(t.id,'tag:invulnerable',1));
  until(()=>at(s,18));
  assert.equal(s.sequence.hits.length,1);
  assert(g.tag(t.id,'tag:invulnerable',0));
  until(()=>at(s,28));
  assert.deepEqual(Array.from(s.sequence.hits,h=>h.group),[1,3]);
  assert.equal(contacts(s).length,3);
  assert.equal(events(s,'resolved_damage_or_control').length,2);
});
play('probe-fan',{},({g,s,p,place,press,until})=>{
  place(-90,0);
  g.move(-3,4);press(0);
  until(()=>at(s,12));
  const [a,b]=s.shapes;
  near(a.dx,-.6);near(a.dy,.8);
  near(a.x,p.x+11.2);near(a.y,p.y+8.4);
  near(b.x,p.x-11.2);near(b.y,p.y-8.4);
  g.configure({slots:['jump','dash','attack']});
  assert(!s.shapes&&!s.shape&&!s.practiceCast);
  assert.equal(contacts(s).length,0);
});

// Face north across the existing city-07 horizontal barrier. The first
// target is in the lane, the other at the blocked disc center.
function barrier(g,p,until) {
  g.move(-1,0);until(()=>p.x<=315);
  g.move(0,-1);until(()=>p.y<=185);
}
play('probe-wall',{},({g,s,p,press,place,until,idle})=>{
  barrier(g,p,until);
  const t=place(0,-65);
  place(0,-112);
  press(0);until(()=>at(s,12));
  assert.equal(s.shapes.length,1);
  assert(A.street.touches(s.shape,t) && A.street.blocked(s,s.shape,t));
  until(idle);assert.equal(contacts(s).length,0);
});
// The far disc checks root -> anchor, while the near lane checks
// anchor -> recipient. Only the cast can pass the selected obstacle.
for(const cover of ['solid','clear-low','through']){
  const contact=A.arts['probe-wall'].plan.contact;
  contact.cover=cover;
  for(const kind of ['barrier','crate'])play('probe-wall',{},({g,s,p,press,place,until,idle})=>{
    barrier(g,p,until);
    const low=s.map.props.find(o=>o.x<=p.x && o.x+o.w>=p.x && o.y<p.y && o.y>p.y-65);
    assert(low && low.kind==='barrier');
    if(kind==='crate')Object.assign(low,{kind,x:p.x-18,w:36,h:27});
    place(0,-65);place(0,-112);
    press(0);until(idle);
    const pass=cover==='through' || (kind==='barrier' && cover==='clear-low');
    assert.equal(s.hits,pass?2:0,kind+' '+cover);
    assert(p.y>=low.y+low.h+p.r-1e-6);
  });
  play('probe-wall',{},({g,s,p,press,place,until,idle})=>{
    // An off-map disc would overlap a legal target if the anchor were
    // allowed outside. The 84-pixel lane stops short of this target.
    const b=s.map.bounds;
    Object.assign(p,{x:b.x+b.w-110,y:232,fx:1,fy:0});
    place(99);
    press(0);until(()=>at(s,12));
    assert.equal(s.shapes.length,1);
    assert.equal(s.shape.shape,'lane');
    until(idle);assert.equal(s.hits,0);
  });
  delete contact.cover;
}
// A new declaration is part of the recording. Old records keep their
// exact signature until the author changes the terrain contract.
A.arts[fieldId].plan.contact.cover='solid';
play(fieldId,{},({g,s,place,press,until,idle})=>{
  const hit=A.arts[fieldId].plan.contact;
  place(58);press(0);until(idle);
  const take=g.tape(),copy=A.create();
  copy.replay(take);copy.step(take.duration);
  assert.equal(JSON.stringify(copy.state),JSON.stringify(s));
  hit.cover='through';
  assert.throws(()=>A.create().replay(take));
  delete hit.cover;
});
play('probe-fan',{},({g,s,p,press,until})=>{
  barrier(g,p,until);
  until(()=>p.y<=165.1);
  press(0);until(()=>at(s,18));
  near(s.shape.y,p.y);
  near(s.shape.y,165);
  assert(s.sequence.corrections.length>0);
});

// Unzoned skills still use the native footprint and hit ledger.
play('probe-free',{},({s,press,place,until,idle})=>{
  place(28);place(70);press(0);until(()=>at(s,12));
  assert(!s.shapes && !s.sequence.hits);
  assert.equal(s.shape.reach,A.outcomeById('punch').hit.reach);
  until(idle);assert.equal(s.hits,1);
});
play('probe-far',{},({s,place,press,until,idle})=>{
  place(28);press(0);until(()=>at(s,12));
  assert.equal(s.shape.shape,'disc');
  until(idle);
  assert.equal(contacts(s).length,0);
});

// Both elemental keys remain genuine independent singles in the derivative
// kit. The trial-only orb retains its own family and never enters the host.
for(const i of [0,2])play('probe-surge',{focus:true},({g,s,place,press,until,idle})=>{
  const id=i===0?'thunderseed':'probe-orb';
  place(i===0?130:50);
  press(i);g.step();
  assert.equal(s.sequence.id,id);
  assert.equal(s.sequence.trial,i===2 || g.library.ability(id).acceptedRevision>0);
  assert.equal(g.library.ability(id).family,i===2?id:undefined);
  until(idle,()=>{if(g.offer())assert.equal(g.offer().rate,1);});
  assert.equal(s.hits,1);
  assert.equal(contacts(s)[0].outcomeId,id);
  assert.equal(events(s,'route').length,0);
});

// The same swept victims reach the far end with and without the last
// input. A move command works immediately after a dropped rush.
for(const finish of [false,true])play('probe-surge',{focus:true},({g,s,p,press,place,cue,until,idle})=>{
  const victims=[place(63,-15),place(105,13),place(148,-18)];
  const outside=place(140,78), immune=place(129,29);
  assert(g.tag(immune.id,'tag:invulnerable',1));
  const start=p.x;
  g.move(1,0);press(0);cue(1);
  assert.equal(g.offer().rate,1);
  press(1);
  g.configure({slots:['probe-orb','thunderseed','dash']});
  cue(2);
  assert.equal(g.offer().left,72);
  assert(g.offer().rate<1 && p.x>start+65);
  const clock=s.clock;
  until(()=>g.offer()?.left===1);
  assert.equal(s.clock-clock,71);
  assert.equal(s.sequence.t,69);
  assert.equal(s.hits,0);
  const pocket=s.sequence.pull;
  near(pocket.x,p.x+30);
  assert.deepEqual(Array.from(pocket.targets,t=>t.targetId).sort(),victims.map(t=>t.id).sort());
  assert(!outside.reaction&&!immune.reaction);
  if(finish)press(2);
  g.step();
  assert(p.x>start+107);
  assert(victims.every(t=>Math.hypot(p.x+30-t.x,p.y-t.y)<24));
  if(finish){
    assert(s.sequence.committed);
    until(()=>at(s,82));
    assert.equal(s.hits,3);
    assert.equal(s.sequence.hits.length,3);
    assert.equal(events(s,'route').length,1);
    until(idle);
    assert.equal(s.hits,3);
  }else{
    assert(idle()&&!s.sequence&&!s.tails);
    assert.equal(events(s,'route').length,0);
    assert.equal(contacts(s).length,0);
    assert.equal(s.inputSeq,2);
    const y=p.y;g.move(0,1);g.step();assert(p.y>y);
    for(let j=0;j<60;j++)g.step();
    assert.equal(s.hits,0);
  }
});
play('probe-surge',{},({g,s,p,press,until,idle})=>{
  g.move(1,0);press(0);press(1);press(2);
  until(()=>at(s,43));
  const mark={x:p.x,y:p.y};
  g.move(0,1);until(()=>at(s,54));
  assert(p.y>mark.y+20);
  g.move(0,0);
  until(()=>at(s,70));
  const y=p.y;
  assert(y>mark.y+65);
  until(()=>at(s,82));
  near(s.shape.y,y+30);
  near(s.shape.x,p.x);
  const earlier=A.direction.space(p,s.sequence).root(43);
  near(earlier.x,mark.x);near(earlier.y,mark.y);
  until(idle);
  assert.equal(contacts(s).length,0);
  until(()=>!s.tails);
  assert.equal(events(s,'miss').length,1);
});
play('probe-surge',{},({g,s,p,press,place,until,idle})=>{
  barrier(g,p,until);
  const t=place(0,-65),y=t.y;
  press(0);press(1);press(2);
  until(idle,()=>assert(!s.sequence?.pull?.targets.length));
  near(t.y,y);
  assert(p.y>=165);
  assert.equal(contacts(s).length,0);
});

// A second rank of targets should not push the front rank backwards
// into the player. Arrival order in the scene file cannot set their lane.
for (const reverse of [false,true]) play('probe-surge',{},({g,s,p,press,place,until,idle})=>{
  const x=p.x;
  const points=[[42,0],[63,0],[84,0],[105,0],[126,0],[147,0]];
  const victims=(reverse?points.reverse():points).map(([a,b])=>place(a,b));
  g.move(1,0);press(0);press(1);press(2);
  until(()=>at(s,70));
  near(p.x-x,117);
  assert(victims.every(t=>Math.hypot(t.x-p.x-30,t.y-p.y)<39));
  until(idle);assert.equal(s.hits,6);
});

// Repeated presses sample once on setup. A detached effect and the idle
// pose still belong to the originating cast when the next one starts.
{
  const scene=()=>A.create({config:{guided:true,tier:3,slots:[poseId,'dash','jump']}});
  const live=scene(),art=A.arts[poseId];
  const poses=[];
  function check(game,record){
    const s=game.state,seed=s.rng;
    for(let i=0;i<3;i++){
      if(record)assert(game.press(0));
      const {castId,variant}=s.practiceCast;
      assert.equal(variant,(i+1)%2);
      assert.equal(samples.at(-1),castId);
      if(i)assert.equal(s.tails[0].sequence.variant,1-variant);
      game.step(13);
      assert.equal(s.sequence.variant,variant);
      const pose=[...A.performance.frame(s.player,s.sequence).q];
      // The same opt-in choice must render on an initial admission, even
      // without the revision flag. A trial-only replacement stays private.
      const initial={...s.sequence,trial:false};
      assert.deepEqual([...A.performance.frame(s.player,initial).q],pose);
      if(variant===1)assert.notDeepEqual([...A.performance.frame(s.player,{...initial,variant:0}).q],pose);
      if(record)poses.push(pose);
      else assert.deepEqual(pose,poses[i]);
      game.step(33);
      assert(!s.practiceCast && !s.sequence);
      assert.equal(s.idleReturn.variant,variant);
      const tail=s.tails.find(t=>t.cast.castId===castId);
      assert.equal(tail.sequence.variant,variant);
      game.step();
      assert.equal(tail.sequence.variant,variant);
      assert.equal(s.rng,seed);
    }
  }
  check(live,true);
  assert.deepEqual(samples,['cast-1','cast-2','cast-3']);
  assert.notDeepEqual(poses[0],poses[1]);
  assert.deepEqual(poses[0],poses[2]);
  const tape=live.tape(),replay=scene();
  samples.length=0;
  replay.replay(tape);
  check(replay,false);
  assert.deepEqual(samples,['cast-1','cast-2','cast-3']);
  assert.deepEqual(replay.tape(),tape);
  assert.equal(JSON.stringify(replay.state),JSON.stringify(live.state));
  // Removing the visual selector changes neither the tape nor the underlying
  // simulation. Both sessions immediately accept movement after release.
  delete art.variantFor;
  const plain=scene();
  plain.replay(tape);
  plain.step(tape.duration);
  const withoutPose=(key,value)=>key==='variant'?undefined:value;
  assert.equal(JSON.stringify(plain.state),JSON.stringify(live.state,withoutPose));
  for(const game of [live,plain]){
    const y=game.state.player.y;
    game.move(0,1);game.step();
    assert(game.state.player.y>y);
  }
  assert.deepEqual(plain.tape(),live.tape());
  for(const invalid of [-1,2,.5,'1',NaN]){
    art.variantFor=()=>invalid;
    const game=scene();
    assert(game.press(0));
    game.step();
    assert(!Object.hasOwn(game.state.practiceCast,'variant'));
    assert(!Object.hasOwn(game.state.sequence,'variant'));
  }
}

// Three, four and five seeds use distinct ground positions and emergence
// ticks. Only the chosen layout draws guides and owns contacts on this cast.
play(gardenId,{},({g,s,p,place,press,until,idle})=>{
  const art=A.arts[gardenId],{zones,zoneVariants}=art.plan.contact;
  const layouts=[zones,...zoneVariants],seed=s.rng,choices=[];
  const victims=[-36,0,36].map(side=>place(62,side));
  assert(A.skillLibrary.ability(gardenId) && !A.trials.prepare(gardenId).ok);
  const template=A.authoring.inspect(gardenId);
  assert(template.ok,template.errors.join('/'));
  template.plan.contact.zoneVariants[0][0].along++;
  assert.equal(zoneVariants[0][0].along,62);
  for(let i=0;i<6;i++){
    press(0);
    const {zoneIndex:index,castId}=s.practiceCast;
    const layout=layouts[index];
    choices.push(index);
    if(i)assert.equal(s.tails[0].sequence.zoneIndex,choices[i-1]);
    until(()=>at(s,24),()=>{
      assert.equal(s.sequence.zoneIndex,index);
      const active=layout.filter(z=>z.at<=s.sequence.t);
      assert.equal(s.shapes?.length??0,active.length);
      for(const [j,z] of active.entries()){
        near(s.shapes[j].x,p.x+z.along);
        near(s.shapes[j].y,p.y+z.side);
        assert.equal(s.shapes[j].reach,z.reach);
      }
    });
    assert.equal(guides(g),index+3);
    assert.deepEqual(Array.from(s.sequence.hits,h=>[h.at,h.targetId]),[[12,victims[index].id]]);
    until(idle);
    assert.equal(s.idleReturn.zoneIndex,index);
    assert.equal(s.tails.find(t=>t.cast.castId===castId).sequence.zoneIndex,index);
    assert.equal(s.rng,seed);
  }
  assert.equal(new Set(choices).size,3);
  assert.equal(s.hits,choices.length);
  const tape=g.tape(),replay=A.create(),again=[];
  replay.replay(tape);
  while(replay.state.replaying){
    const c=replay.state.practiceCast;
    if(c?.t===-1)again.push(c.zoneIndex);
    replay.step();
  }
  assert.deepEqual(again,choices);
  assert.equal(JSON.stringify(replay.state),JSON.stringify(s));
  zoneVariants[1][0].side++;
  assert.throws(()=>A.create().replay(tape));
  zoneVariants[1][0].side--;
});
play('draft-garden',{},({g,s,p,place,press,until,idle})=>{
  barrier(g,p,until);
  for(const side of [-36,0,36])place(side,-62);
  press(0);until(()=>at(s,24));
  assert(Number.isInteger(s.sequence.zoneIndex));
  assert(!s.shapes && !contacts(s).length);
  until(idle);
});

// Test author planning and the playable projection separately. Each extra
// layout gets the same shape, grouping, anchor and release checks.
{
  const id='draft-garden',art=A.arts[id],original=art.plan.contact;
  const propose=contact=>A.authoring.inspect({...art.plan,id:'new-garden',path:['new-garden'],contact});
  const z=original.zones[0],valid=original.zoneVariants[0];
  assert(propose(original).ok);
  const hidden=Object.defineProperty([valid],0,{get(){throw Error('unexpected getter');}});
  for(const more of [[],null,{},[null],[[]],new Array(1),hidden,[new Array(1)],[[z],[]],
      [[{...z,at:13}]],[[{...z,anchor:13}]],[[{...z,until:44}]],[[{...z,group:0}]],
      [valid,[{...z,reach:NaN}]],[valid,[{...z,shape:'arc',angle:181}]],
      [valid,[z,{...z,group:2}]],[valid,[z,{...z,response:{push:-1,span:1,lift:0,hang:0}}]]]){
    art.plan.contact={...original,zoneVariants:more};
    assert(!propose(art.plan.contact).ok);
    assert(!A.trials.prepare(id).ok);
  }
  art.plan.contact={...original,zones:undefined};
  assert(!propose(art.plan.contact).ok && !A.trials.prepare(id).ok);
  art.plan.contact={...original,zoneVariants:[[{...z,until:art.study.fade}]]};
  assert(!A.trials.prepare(id).ok);
  art.plan.contact=original;
  assert(A.trials.prepare(id).ok);
}

// A committed single can gather before join. The actor moves on, but both
// the suction and the eventual knockback originate at the planted point.
play(fieldId,{},({g,s,p,place,press,until,idle})=>{
  const x=p.x+64,y=p.y,t=place(64,20);
  press(0);until(()=>at(s,3));assert(!s.sequence.gather);
  for(let tick=4;tick<12;tick++){
    const previous=t.y;
    g.step();
    const field=s.sequence.gather;
    assert.equal(field.radius,52);
    near(field.x,x);near(field.y,y);
    assert.equal(field.targets.length,1);
    const [member]=field.targets;
    assert.equal(member.targetId,t.id);
    near(member.x,t.x);near(member.y,t.y);
    assert(member.strength>0 && member.strength<=1);
    assert(previous-t.y<=5 && t.y>y && !t.control && !t.stun);
    assert(!s.shape && !s.hits && !s.stop && !contacts(s).length);
  }
  assert(p.x>x-64 && t.y-y<3);
  g.step();
  assert(!s.sequence.gather);
  near(s.shape.x,x);near(s.shape.y,y);
  assert.equal(s.hits,1);
  near(t.dx,0);near(t.dy,1);
  until(idle);
  const tape=g.tape(),replay=A.create();
  replay.replay(tape);replay.step(tape.duration);
  assert.equal(JSON.stringify(replay.state),JSON.stringify(s));
  A.arts[fieldId].study.gather.speed++;
  assert.throws(()=>A.create().replay(tape));
  A.arts[fieldId].study.gather.speed--;
});
play(fieldId,{},({g,s,place,press,until})=>{
  const nearTarget=place(64,18),edge=place(64,-48);
  const excluded=[place(35,-12),place(92,-38),place(100,0),place(130,0)];
  assert(g.tag(excluded[0].id,'tag:invulnerable',1));
  excluded[1].control='bound';
  excluded[2].z=33;
  const unmoved=excluded.map(t=>[t.x,t.y]);
  press(0);until(()=>at(s,4));
  assert.deepEqual(excluded.map(t=>[t.x,t.y]),unmoved);
  assert.equal(s.sequence.gather.targets.length,2);
  const [inner,outer]=s.sequence.gather.targets;
  assert(inner.strength>outer.strength);
  assert(-nearTarget.vy>edge.vy && edge.vy>0);
  g.configure({slots:['attack','jump','dash']});
  assert(!s.practiceCast && !s.sequence);
  const oldY=nearTarget.y;
  g.step(12);
  near(nearTarget.y,oldY);
  assert(!s.hits && !nearTarget.control && !nearTarget.stun);
});
for(const coveredCenter of [false,true])play(fieldId,{},({g,s,p,place,press,until,idle})=>{
  g.move(-1,0);until(()=>p.x<=315);
  g.move(0,-1);
  if(coveredCenter)until(()=>p.y<=185);
  const t=place(0,120-p.y);
  press(0);until(()=>at(s,6));
  const field=s.sequence.gather;
  assert(Math.abs(t.y-field.y)<field.radius && !field.targets.length);
  until(idle);
  near(t.y,120);
  assert(!s.hits);
});
// The gather samples the same two legs as the eventual disc. Crossing
// permission belongs to the field, never to the actor being moved.
for(const cover of ['solid','clear-low','through']){
  const contact=A.arts[fieldId].plan.contact;
  contact.cover=cover;
  for(const kind of ['barrier','crate'])for(const first of [true,false])
    play(fieldId,{},({s,p,press,place,until})=>{
      const t=place(64,36),y=t.y;
      const prop=first?{x:p.x+34,y:p.y-4}:{x:p.x+60,y:p.y+14};
      s.map.props.push({kind,id:'field-cover',...prop,w:8,h:4});
      press(0);until(()=>at(s,4));
      const pass=cover==='through'||cover==='clear-low'&&kind==='barrier';
      assert.equal(s.sequence.gather.targets.length,Number(pass));
      assert.equal(t.y<y,pass);
      until(()=>at(s,12));
      if(!first)assert(t.y>=prop.y+4+t.r-1e-6);
    });
  delete contact.cover;
}
for(const complete of [false,true])play('draft-gather',{},({g,s,press,place,until,cue,idle})=>{
  const t=place(147,46),y=t.y;
  g.move(1,0);press(0);press(1);cue(2);
  until(()=>at(s,69),()=>assert(!s.sequence?.gather));
  if(complete)press(2);
  g.step();
  if(!complete){
    assert(idle() && !s.sequence && !s.hits);
    near(t.y,y);
  }else{
    assert.equal(s.sequence.gather.targets[0].targetId,t.id);
    assert(t.y<y && !s.hits);
    until(()=>at(s,82));
    assert(!s.sequence.gather && s.hits===1);
  }
});

// One water group carries the whole footprint. Only centers strictly
// behind the actor receive the reduced push and lift.
play(waveId,{},({g,s,place,press,until,idle})=>{
  const front=place(60),back=place(-60),side=place(0,38);
  press(0);until(()=>at(s,12));
  for(const t of [front,back,side]){
    const r=t.reaction;
    assert.equal(r.carry.castId,s.practiceCast.castId);
    near(r.push,t===back?9:20);
    near(r.lift,t===back?4.5:10);
    assert.equal(r.span,16);
    assert.equal(r.hang,24);
  }
  assert.equal(A.arts[waveId].study.response.push,20);
  until(idle);assert.equal(s.hits,3);
  const tape=g.tape(),replay=A.create();
  replay.replay(tape);replay.step(tape.duration);
  assert.equal(JSON.stringify(replay.state),JSON.stringify(s));
  A.arts[waveId].study.carry.rearScale=1;
  assert.throws(()=>A.create().replay(tape));
  A.arts[waveId].study.carry.rearScale=.45;
});

{
  const id='draft-gather',a=A.arts[id],s=a.study,{contact}=a.plan,{gather}=s;
  const valid=()=>A.trials.prepare(id).ok;
  for(const bad of [null,{...gather,from:69},{...gather,from:82},{...gather,from:71.5},
      {...gather,speed:0},{...gather,speed:Infinity},{...gather,radius:-1},{...gather,extra:1}]){
    s.gather=bad;
    assert(!valid());
  }
  s.gather=gather;
  const [z]=contact.zones;
  for(const change of [{zones:[]},{zones:[z,z]},{zones:[{...z,shape:'arc',angle:80}]},
      {zoneVariants:[[z]]}]){
    a.plan.contact={...contact,...change};assert(!valid());
  }
  a.plan.contact=contact;
  assert(valid());
  const wave=A.arts['draft-garden'].study;
  for(const bad of [null,{},{rearScale:0},{rearScale:2},{rearScale:NaN},{rearScale:.5,other:1}]){
    wave.carry=bad;
    assert(!A.trials.prepare('draft-garden').ok);
  }
  delete wave.carry;
}

// A physical variant owns the real post-join displacement and the same
// corrected world origin for its effects. Rebinding does not reroll it.
function strides(slots) {
  const actual=[];
  play('probe-strides',slots?{slots}:{},({g,s,p,press,until,idle})=>{
    const x=p.x,y=p.y;
    for(let n=0;n<10;n++){
      Object.assign(p,{x,y,fx:1,fy:0});
      press(0);press(1);press(2);
      until(()=>at(s,77));
      const origin=p.x,choice=s.sequence.variant;
      assert(choice===0 || choice===1);
      until(()=>at(s,87),()=>{
        const q=s.sequence;
        assert.equal(q.variant,choice);
        const root=A.direction.space(p,q).root();
        near(root.x,p.x);near(root.y,p.y);
      });
      near(p.x-origin,choice?28:12);
      actual.push(choice);
      until(idle);
    }
  });
  return actual;
}
const chosen=strides();
assert.equal(new Set(chosen).size,2);
assert.deepEqual(strides(['probe-orb','thunderseed','dash']),chosen);
{
  const sample=A.arts['probe-strides'].study,tracks=sample.strides;
  const invalid=structuredClone(tracks);
  invalid[1][1][1]+=2;
  for(const bad of [invalid,[tracks[0]],tracks.slice().reverse()]){
    sample.strides=bad;
    assert(!A.trials.prepare('probe-strides').ok);
  }
  sample.strides=tracks;
  assert(A.trials.prepare('probe-strides').ok);
}

// Both the uncommitted burst and sustained jet use the complete contact
// declaration. A turn may rebase root history, but never a burned mark.
{
  const art=A.arts.updraft,contact=art.plan.contact;
  const original=contact.cover,z=contact.zones[0],distance=z.along;
  for(const cover of ['solid','through'])for(const complete of [false,true]){
    contact.cover=cover;
    play('updraft',{},({g,s,p,press,until})=>{
      s.map.props.push({kind:'barrier',id:'jet-cover',x:p.x+22,y:p.y-4,w:8,h:8});
      press(0);press(1);if(complete)press(2);
      until(()=>at(s,44));
      assert.equal(!!s.sequence.airFallback,!complete);
      const mark=s.sequence.corrections.at(-1);
      assert.equal(!!s.shape,cover==='through');
      assert.equal(Object.hasOwn(mark,'strikeX'),!!s.shape);
      assert.equal(Object.hasOwn(mark,'strikeY'),!!s.shape);
      if(s.shape){near(mark.strikeX,s.shape.x);near(mark.strikeY,s.shape.y);}
      s.map.props.pop();
      g.step();
      const old=s.sequence.corrections.at(-1),x=s.shape.x,y=s.shape.y;
      near(old.strikeX,x);near(old.strikeY,y);
      g.move(0,-1);until(()=>at(s,55));
      const now=s.sequence.corrections.at(-1);
      near(now.strikeX,s.shape.x);near(now.strikeY,s.shape.y);
      assert(now.strikeY<y);
      near(old.strikeX,x);near(old.strikeY,y);
      g.move(0,0);
    });
  }
  contact.cover=original;
  z.along=0;
  play('updraft',{},({s,press,until})=>{
    press(0);press(1);until(()=>at(s,44));
    assert(s.shape);
    assert.deepEqual(Object.keys(s.sequence.corrections.at(-1)).sort(),['at','x','y']);
  });
  z.along=distance;
}

// The jump owns both jets. A retreat between the first two presses changes
// travel without inverting the damaging floor mark, including a dropped dash.
for(const sign of [-1,1])for(const full of [false,true]){
  play('updraft',{},({g,s,p,press,place,until,idle})=>{
    const {hover}=A.arts.updraft.study,origin=p.x;
    assert.equal(hover.aimLock,'takeoff');
    assert.equal(hover.pulseEvery,24);
    g.move(sign,0);press(0);g.step();g.move(-sign,0);press(1);if(full)press(2);
    for(const t of [24,37,43]){
      until(()=>at(s,t));
      assert((p.x-origin)*sign<0);
      near(p.fx,sign);near(s.sequence.dx,sign);
      near(A.performance.frame(p,s.sequence).dx,sign);
      assert(!s.shape&&!s.hits);
    }
    const target=place(sign*81.5),rear=place(-sign*81.5);
    g.step();
    assert.equal(!!s.sequence.airFallback,!full);
    assert(s.shape && (s.shape.x-p.x)*sign>75);
    near(s.shape.reach,34);
    g.move(0,0);
    const pulses=full?[44,68,92,116,140,164,188,212]:[44];
    for(let t=44;t<=(full?223:66);t++){
      assert.equal(s.sequence.t,t);
      near(s.sequence.dx,sign);near(p.fx,sign);
      assert.equal(s.shapes.length,1);near(s.shape.z,0);
      assert.equal(s.shape.group,1+Math.floor((t-44)/24));
      assert.equal(s.hits,s.shape.group);
      assert.equal(s.stop,0);
      if(!full||t===44)near(p.z,A.motionSample(A.motionById('motion.jump'),t).z);
      if(t>=106)assert(p.z>=66,'held jet lost its extra lift at '+t);
      g.step();
    }
    assert(!s.shapes&&!s.shape);
    assert.deepEqual(Array.from(s.sequence.hits,h=>[h.at,h.group,h.targetId,h.z]),
      pulses.map((t,i)=>[t,i+1,target.id,0]));
    for(const [i,hit] of s.sequence.hits.entries()){
      if(i)assert((hit.x-s.sequence.hits[i-1].x)*sign>0,'pulse lost its forward push');
    }
    assert(!rear.reaction);
    until(()=>at(s,full?258:98));
    assert.equal(s.hits,pulses.length);
    assert.equal(events(s,'land').length,1);
    near(p.z,0);g.step();assert(idle());
    g.move(-sign,0);press(2);g.step();
    assert.equal(s.action.abilityId,'dash');near(s.action.dx,-sign);
  });
}

// The new admissions must come from the ordinary registry even if their
// source studies would also work in an isolated trial.
for(const id of ['lance','vault','edgecall','geyser','breaker']){
  assert(A.skillLibrary.ability(id) || A.skillLibrary.combo(id),id);
  assert(!A.trials.prepare(id).ok,id+' still in trials');
}
function firstFree(g,id,release,jump=true){
  const s=g.state;
  assert.equal(s.sequence.id,id);
  assert.equal(s.sequence.t,release);
  assert(s.practiceCast&&!s.sequence.trial);
  g.move(-1,0);g.step();
  assert(!s.practiceCast&&!s.action&&!s.queue.length&&!s.player.flight&&!s.stop,id+' retained the actor');
  const tail=s.tails.find(t=>t.sequence.id===id);
  assert(tail?.sequence.detached);
  assert.equal(tail.sequence.t,release+1);
  const x=s.player.x;
  if(jump)assert(g.press(g.config.slots.indexOf('jump')));
  g.step();
  if(jump){
    assert.equal(s.action.abilityId,'jump');
    assert.equal(s.action.age,1);
    near(s.action.dx,-1);
  }else assert(s.player.x<x,id+' could not retreat immediately');
  assert.equal(tail.sequence.t,release+2);
  return tail;
}
function replayOrdinary(g,api=A){
  const tape=g.tape(),copy=api.create();
  copy.replay(tape);copy.step(tape.duration);
  assert.equal(JSON.stringify(copy.state),JSON.stringify(g.state));
  return tape;
}
play('lance',{},({g,s,press,place,until})=>{
  const target=place(100);
  press(0);until(()=>at(s,41));
  assert.equal(s.hits,1);
  assert.equal(contacts(s)[0].targetId,target.id);
  firstFree(g,'lance',41);
  replayOrdinary(g);
});

// Releasing control must not move planted seeds, cancel a crest or renew its
// hit groups. Observe the actual tail while walking or jumping in reverse.
for(const [id,release,distance,side,expected] of [
  ['geyser',26,92,0,[[1,42],[2,74]]],
  ['breaker',43,205,0,[[1,49]]],
  ['breaker',43,192,37,[[1,55]]]
]){
  for(const jump of [false,true])play(id,{weights:{rush:100,slide:0}},({s,g,p,press,place,until})=>{
    const target=place(distance,side);
    g.move(1,0);press(0);if(id==='breaker')press(1);g.move(0,0);
    until(()=>at(s,release));
    const x=p.x;
    const tail=firstFree(g,id,release,jump);
    until(()=>tail.sequence.t>expected.at(-1)[1]+1);
    assert(p.x<x-1,id+' could not retreat');
    assert(!s.shape && !s.shapes);
    assert.deepEqual(Array.from(tail.sequence.hits,h=>[h.group,h.at]),expected);
    assert(tail.sequence.hits.every(h=>h.targetId===target.id));
    assert.equal(s.hits,expected.length);
    g.move(0,0);
    replayOrdinary(g);
  });
}
{
  // Withhold only this admission, keeping its real source and dependencies.
  // Verify the positive control before each malformed plan can be rejected.
  const draft=loadFixture(rows=>{
    const i=rows.findIndex(row=>row.id==='geyser');
    assert(i>=0);rows.splice(i,1);
  });
  const art=draft.arts.geyser,c=art.plan.contact,zone=c.zoneVariants[0][0];
  assert(!draft.skillLibrary.ability('geyser') && draft.trials.prepare('geyser').ok);
  for(const [record,key,value] of [[c,'detached',false],[zone,'anchor',art.study.recoverAt+1],[art.study,'hold',1]]){
    const saved=record[key];
    try{
      record[key]=value;
      assert(!draft.trials.prepare('geyser').ok,'invalid detached '+key);
    } finally {record[key]=saved;}
    assert(draft.trials.prepare('geyser').ok);
  }
}

// The last, longer dart reaches a fresh target beyond the other eight.
// Group samples must cover the whole travelled lane with no skipped gap.
{
  const {zones}=A.arts.edgecall.plan.contact;
  const lanes=Array.from({length:9},(_,i)=>zones.filter(z=>z.group===i+1));
  for(const [i,lane] of lanes.entries()){
    for(let j=1;j<lane.length;j++){
      assert(lane[j].at>lane[j-1].at);
      near(lane[j].along,lane[j-1].along+lane[j-1].reach);
    }
    near(lane.at(-1).along+lane.at(-1).reach,i===8?260:240);
  }
  for(const distance of [270,271])play('edgecall',{},({g,press,place,until,s})=>{
    const target=place(distance);press(0);
    until(()=>at(s,99));
    assert.deepEqual(Array.from(s.sequence.hits,h=>h.group),distance===270?[9]:[]);
    assert(s.sequence.hits.every(h=>h.targetId===target.id && h.at===98));
    until(()=>at(s,100));
    firstFree(g,'edgecall',100);
    replayOrdinary(g);
  });
}

// A wheel is one press. Its hop belongs to the actor, its destination to
// the street. Steering away cannot translate the pull or a previous mark.
for(const sign of [-1,1])for(const covered of [false,true]){
  play('emberwheel',{focus:true},({g,s,p,press,place,until,idle})=>{
    const art=A.arts.emberwheel,zone=art.plan.contact.zones[0];
    const x=sign>0?280:550,y=228,mark=x+sign*zone.along;
    Object.assign(p,{x,y,fx:sign,fy:0});
    place(sign*zone.along);
    if(covered)s.map.props.push({id:'wheel-cover',kind:'crate',x:x+sign*44-5,y:y-30,w:10,h:60});
    press(0);g.step();g.move(-sign,0);
    let high=0,active=false,pulled=false;
    until(idle,()=>{
      high=Math.max(high,p.z);
      assert(!(g.offer()?.rate<1));
      if(s.sequence?.gather?.targets.length){
        pulled=true;
        near(s.sequence.gather.x,mark);near(s.sequence.gather.y,y);
      }
      if(s.shape){
        active=true;
        near(s.shape.x,mark);near(s.shape.y,y);
        assert.equal(s.sequence.t,zone.at);
      }
    });
    assert(high>0 && !p.z);
    assert.equal(active,!covered);assert.equal(pulled,!covered);
    assert.equal(s.inputSeq,1);assert.equal(s.hits,covered?0:1);
    const landed=p.x;
    g.step(2);assert((landed-p.x)*sign>0);
    g.move(0,0);
  });
}

// Isolate the pursuit parameter edits in a clean ordinary catalog.
{
  const V=loadLive(),id='vault';
  assert(V.skillLibrary.combo(id),V.skillLibrary.errors.join('/'));
  const {tier,path:order}=V.skillLibrary.combo(id);
  const art=V.arts[id],study=art.study,policy=study.pursuit;
  assert.equal(policy.gap,24);
  const finish=study.peak;
  assert.deepEqual(Array.from(art.plan.contact.zones,z=>[z.at,z.group]),
    [[39,1],[45,1],[64,2],[84,3],[105,4],[126,5],[139,6],[164,7]]);
  assert.equal(finish,164);
  // The quick right advances on every variant, followed by a longer
  // drive into the finisher. Neither recovery pulls the root back.
  for(const [i] of study.strides.entries()){
    const x=t=>V.sequence.strideAt(study,i,t);
    assert(x(139)>x(126) && x(finish)-x(139)>x(139)-x(126));
    for(let t=study.join;t<study.recoverAt;t++)assert(x(t+1)>=x(t),i+' recoiled at '+t);
  }
  function open(points=[]){
    const g=V.create({mapId:'open-lane',config:{guided:true,tier,focus:false,slots:order,weights:{rush:100,slide:0}}});
    const s=g.state,p=s.player;
    assert(g.library===V.skillLibrary && g.gate('skill.vault').ok && !s.trialId);
    for(const t of [...s.targets])assert(g.remove(t.id));
    for(const d of points)assert(g.place(p.x+d,p.y));
    g.move(1,0);for(const i of [0,1,2])assert(g.press(i));g.move(0,0);
    const reach=t=>{
      for(let i=0;i<240;i++){if(at(s,t))return;g.step();}
      assert.fail('vault missed t'+t);
    };
    return {g,s,p,reach};
  }
  // The forearm and fist debit one group. Start at the real impact tick,
  // skip all further samples of that group, and preserve the final blow.
  for(const [when,gap,allowed] of [[39,-.01,false],[39,0,true],[39,5,true],[39,24,true],[47,31,true]]){
    const {g,s,p,reach}=open();reach(when-1);
    const stride=t=>V.sequence.strideAt(study,s.sequence.variant,t);
    const dx=stride(when)-stride(when-1),key=g.place(p.x+dx+gap,p.y+23);
    assert(key);reach(when);
    const t=s.targets[0];
    assert.equal(s.sequence.hits.length,Number(allowed));
    if(!allowed){reach(finish);assert(!s.sequence.hits.length);continue;}
    const expected=Math.max(0,stride(64)-stride(when)+Math.max(-policy.cap,Math.min(policy.cap,24-gap)));
    near(t.reaction.push,expected);
    assert.equal(s.sequence.hits[0].at,when);assert(!s.pursuit);
    reach(63);assert.equal(s.sequence.hits.length,1);
    if(when===47){
      // A body that leaves the lane gets no free contact on the next step.
      V.street.move(s,t,0,60);reach(finish);assert.equal(s.sequence.hits.length,1);
    }else{
      reach(finish);assert.deepEqual(Array.from(s.sequence.hits,h=>h.group),[1,2,3,4,5,6,7]);
      near(t.reaction.push,art.plan.contact.zones.at(-1).response.push);
    }
  }

  // The gap is a per-study parameter. A very short drive cannot pull a
  // distant target back, and an immune neighbor cannot occupy a rank.
  for(const [gap,distance] of [[30,27],[5,39],[24,38]]){
    study.pursuit={gap,cap:60};
    const {g,s,p,reach}=open();reach(44);
    const stride=t=>V.sequence.strideAt(study,s.sequence.variant,t);
    const root=p.x+stride(45)-stride(44);
    if(gap===24)assert(g.place(root+18,p.y+23,{'tag:invulnerable':1}));
    assert(g.place(root+distance,p.y+23));reach(45);
    const t=s.targets.at(-1);
    near(t.reaction.push,Math.max(0,stride(64)-stride(45)+gap-distance));
    assert.equal(s.sequence.hits.length,1);assert(!s.pursuit);
  }
  study.pursuit=policy;

  // Split impacts overlap physically even though no single tick acquires
  // both targets. Compare every step, including hit stop and the full tail.
  function split(reverse,follow){
    const {g,s,p}=open(reverse?[140,120]:[120,140]),scene=[...s.targets];
    const [a,b]=reverse?[...scene].reverse():scene,track=[];
    let freeAt,checked=false;
    for(let frame=0;frame<study.end+30;frame++){
      const release=at(s,171);
      g.step();const q=s.sequence;
      assert(s.targets[0]===scene[0] && s.targets[1]===scene[1]);
      if(q?.t===39)assert(!s.pursuit);
      if(q?.t===45&&!checked){
        assert.deepEqual(Array.from(q.hits,h=>[h.at,h.group,h.targetId]),[[39,1,a.id],[45,1,b.id]]);
        assert(s.pursuit);replayOrdinary(g,V);checked=true;
      }
      if(freeAt===undefined&&!s.practiceCast){
        assert(release && s.idleReturn && s.pursuit && s.tails[0].sequence.detached);
        assert(!s.action&&!s.queue.length&&!p.flight&&!s.stop);
        freeAt=frame;
        if(follow){g.move(0,1);assert(g.press(2));}
      }else if(follow&&frame===freeAt+1){
        assert.equal(s.tails[0].sequence.t,173);
        assert.equal(s.action.abilityId,'jump');
        assert.equal(s.action.age,1);near(s.action.dy,1);
      }
      if(freeAt!==undefined)assert.equal(!!s.pursuit,a.reaction.age<a.reaction.span);
      track.push([p.x,p.y,a.x,b.x]);
    }
    assert(freeAt!==undefined&&checked&&!s.pursuit);
    near(b.x-a.x,20);if(!follow){near(a.x-p.x,111.5);near(b.x-p.x,131.5);}
    const tape=replayOrdinary(g,V);
    for(const key of ['gap','cap']){
      policy[key]++;assert.throws(()=>V.create().replay(tape));policy[key]--;
    }
    return track;
  }
  for(const follow of [false,true])assert.deepEqual(split(false,follow),split(true,follow));
  {
    const {s,reach}=open([120,210,140]);reach(45);
    const [a,unrelated,b]=s.targets;
    const ordered=V.practice.pursuitOrder(s);
    assert.deepEqual([...ordered],[b,unrelated,a]);
    assert.deepEqual([...s.targets],[a,unrelated,b]);
  }

  // An old impulse can be replaced after launch or before the next lane.
  // Clearing it must never reorder a fresh, unrelated reaction.
  for(const when of [39,45])for(const mode of ['remove','replace','reset']){
    const {s,g,reach}=open([120,140]);reach(when);
    const [a]=s.targets;
    if(mode==='remove')assert(g.remove(a.id));
    if(mode==='replace')a.reaction={...a.reaction};
    if(mode==='reset')g.resetTargets();
    reach(46);assert(!s.pursuit,mode+' at '+when);
  }
}

// Two actual ranks, then one actor pinned against a post. Keep native
// opening contacts, score choice, honest misses and both flanks observable.
const ranks=[[95,116],[105,126],[115,136],[120,142],[128,150],[140,162]];
function crowd(distances,sign,reverse,slide,score,pinned=false){
  let result;
  play('vault',{weights:{rush:slide?0:100,slide:slide?100:0}},({s,g,p,place,press,cue,until,idle})=>{
    for(let n=0;n<[9,1,4,0][score];n++){press(1);g.step(70);}
    // Walk back after the setup attacks. The pinned pair straddles city-10
    // at fixed world positions even when a walk step crosses the start mark.
    const startX=pinned?(sign>0?256:524):(sign>0?285:495);
    g.move(-sign,0);until(()=>sign*(p.x-startX)<=0);
    if(pinned){g.move(0,1);until(()=>p.y>=335);}
    const x=pinned?startX:p.x,y=p.y;
    const points=distances.flatMap(d=>(pinned?[0]:[-23,0,23]).map(side=>[sign*d,side]));
    const bodies=(reverse?points.slice().reverse():points).map(([d,side])=>place(x-p.x+d,side));
    if(reverse)bodies.reverse();
    g.move(sign,0);press(0);cue(1);press(1);cue(2);press(2);g.move(0,0);
    until(()=>at(s,38));assert.equal(s.sequence.variant,score);
    const start=p.x;
    until(()=>at(s,64));
    for(const target of bodies){
      const connected=s.sequence.hits.some(h=>h.group===2 && h.targetId===target.id);
      if(!connected)assert(!A.street.touches(s.shape,target)||A.street.blocked(s,s.shape,target));
    }
    until(()=>at(s,A.arts.vault.study.peak));
    const hits=s.sequence.hits;
    assert.equal(new Set(hits.map(h=>h.targetId+'/'+h.group)).size,hits.length);
    for(const group of [6,7])assert.equal(hits.filter(h=>h.group===group).length,pinned?1:6);
    until(idle);g.step(40);
    assert(!s.pursuit);
    const travel=(p.x-start)*sign;
    const moves=bodies.map((t,i)=>sign*(t.x-x-points[i][0]));
    if(pinned){
      near(moves[0],6);near(moves[1],0);assert(travel<11);
      assert(hits.every(h=>h.targetId===bodies[0].id));
    }else{
      assert(travel>135&&travel<170);
      for(const [i,t] of bodies.entries()){
        near(t.y,y+points[i][1]);
        near(sign*(t.x-p.x),i<3?111.5:131.5);
        assert(moves[i]>210);
      }
    }
    result={x:sign*(p.x-x),moves,count:hits.length};
  });
  return result;
}
for(const slide of [false,true])for(const sign of [1,-1]){
  crowd([109,156],sign,false,slide,1,true);
  for(const distances of ranks)for(let score=0;score<4;score++){
    const a=crowd(distances,sign,false,slide,score),b=crowd(distances,sign,true,slide,score);
    // The preceding native punch can already be clipped at the join.
    assert(Math.abs(a.x-b.x)<.11);assert.equal(a.count,b.count);
    a.moves.forEach((d,i)=>assert(Math.abs(d-b.moves[i])<.11));
  }
}

// Isolate a physical jump+attack suffix. The native dash+jump+attack must
// still win on its offered key, even if the three slots move during focus.
{
  const id='probe-rebound',row={id,title:id,tier:2,element:'E-08',kind:'combo',path:['jump','attack'],
    street:['start','kick','rush'],source:'fixture',extras:[]};
  function register(A,row){
    const {id,title,tier,element,path}=row,jump=A.motionById('motion.jump');
    const air=Array.from({length:25},(_,t)=>A.motionSample(jump,t)),end=76,along=360+air[24].distance;
    const zone={shape:'disc',at:42,until:44,anchor:42,along:32,side:0,reach:10,group:1};
    const inputs=path.map((key,i)=>[i+1,A.catalog.abilities.find(a=>a.id===key).name,i*24]);
    const study={inputs,join:24,contact:42,peak:45,hold:2,fade:54,recoverAt:62,end,strike:'kick',tint:'#abc123',
      x:[...air.map((v,t)=>[t,360+v.distance]),[42,along+15],[end,along+15]],
      z:[...air.map((v,t)=>[t,v.z]),[42,0],[end,0]],beats:[[0,'jump'],[24,'kick'],[42,'hit'],[end,'end']],
      response:{push:10,span:8,lift:0,hang:0},dust:[]};
    const plan={id,element,tier,path,aim:'manual',steer:true,commit:24,delivery:'strike',
      contact:{at:42,strike:'kick',zones:[zone]},release:62,tail:end,stops:[{actions:['jump'],steer:true}]};
    A.arts[id]={id,title,tier,element,kind:'combo',ready:12345,plan,study,source:'Arena/samples/fixture.js',
      inputSources:[{key:1,branch:'jump',detail:'jump'},{key:2,branch:'kick',detail:'kick'}],
      layers:[{id:'kick',name:'kick',at:42}],poses(h){return [h.ready(0),h.load(24),h.push(42),h.ready(end)];},draw(){}};
  }
  const B=loadArena({read(file){
    const source=read(file);
    if(file==='content/library/approved.js')return source+'\nArena.approvedSkills.push('+JSON.stringify(row)+');';
    if(file==='samples/performance.js')return '('+register+')(Arena,'+JSON.stringify(row)+');\n'+source;
    return source;
  }});
  assert(B.skillLibrary.combo(id),B.skillLibrary.errors.join('/'));
  function open(){
    const g=B.create({mapId:'open-lane',config:{guided:true,focus:true,tier:2,
      slots:['jump','attack','dash'],weights:{rush:100,slide:0}}});
    const s=g.state,p=s.player;
    for(const t of [...s.targets])assert(g.remove(t.id));
    const press=key=>assert(g.press(g.config.slots.indexOf(key)),key);
    const remap=()=>g.configure({slots:['attack','dash','jump']});
    const replay=()=>{
      const tape=g.tape(),copy=B.create();copy.replay(tape);copy.step(tape.duration);
      assert.equal(JSON.stringify(copy.state),JSON.stringify(s));
    };
    g.move(1,0);
    return {g,s,p,press,remap,replay};
  }
  for(const swapped of [false,true])for(const mode of ['first','last','drop']){
    const {g,s,p,press,remap,replay}=open();
    press('dash');press('jump');
    for(let n=0;n<60&&!g.offer()?.keys.includes(1);n++)g.step();
    assert.equal(s.action.age,13);assert.equal(g.offer().rate,1/6);
    if(swapped)remap();
    assert(g.offer().keys.includes(g.config.slots.indexOf('attack')));
    if(mode==='last')g.step(g.offer().left-1);
    if(mode!=='drop'){
      press('attack');assert.equal(s.queue[0].routeId,'rising');assert(!s.practiceCast);
    }
    g.step(200);
    assert.equal(events(s,'attack_start').filter(e=>e.outcomeId==='uppercut').length,Number(mode!=='drop'));
    assert(!s.events.some(e=>e.routeId==='skill.'+id));
    assert(!p.flight&&!s.practiceCast&&!s.action);replay();
  }
  for(const turn of [-1,1])for(const mode of ['steer','neutral','fresh']){
    const {g,s,p,press,remap,replay}=open();
    press('jump');g.step(6);g.move(0,turn);g.step(14);
    const {x,y,z}=p;
    near(p.fy,turn);assert.equal(g.offer().rate,1);
    if(mode==='neutral'){remap();g.move(0,0);}
    if(mode==='fresh')g.move(-1,0);
    const dx=mode==='fresh'?-1:0,dy=mode==='fresh'?0:turn;
    const study=B.arts[id].study;
    const d=B.sequence.rootAt(study,42).x-B.sequence.rootAt(study,20).x+32;
    const victim=g.place(x+dx*d,y+dy*d);assert(victim);assert(g.place(x+d,y));
    press('attack');g.move(1,0);g.step();
    near(s.history[0].dx,1);near(s.history.at(-1).dx,dx);near(s.history.at(-1).dy,dy);
    assert.equal(s.sequence.t,20);near(p.x,x);near(p.y,y);near(p.z,z);
    g.step(22);
    const root=B.direction.space(p,s.sequence).root(20);near(root.x,x);near(root.y,y);
    near(s.shape.dx,dx);near(s.shape.dy,dy);near(s.shape.x,x+dx*d);near(s.shape.y,y+dy*d);
    assert.equal(s.hits,1);assert.equal(s.sequence.hits[0].targetId,victim);
    g.step(70);assert.equal(events(s,'land').length,1);
    assert(!p.flight&&!s.practiceCast&&!s.action&&!s.jumpId&&!s.tails);replay();
  }
  for(const keys of [['jump'],['attack'],['jump','attack']]){
    const {s,g,press,replay}=open();
    keys.forEach(press);g.step(150);
    assert.equal(events(s,'route').filter(e=>e.routeId==='skill.'+id).length,Number(keys.length===2));
    assert(!s.practiceCast&&!s.action&&!s.player.flight);replay();
  }
}
console.log('Ground layouts, cover, gathering, water carry, jet marks, pursuit, jump handoff and replay passed.');
