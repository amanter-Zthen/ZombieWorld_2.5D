// node Arena/hover-test.cjs. Only the isolated VM projects these test studies.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const base='probe-flame',id='probe-hover',element='E-04',order=['jump',base,'dash'];
function install(A,along){
  const jump=A.motionById('motion.jump'),top=A.motionSample(jump,44).z;
  const ground={id:base,title:base,tier:2,kind:'single',ready:12201,element,source:'Arena/samples/fixture.js',
    inputSources:[{key:1,single:base,tier:2,detail:'base'}],
    study:{inputs:[[1,base,0]],join:9,contact:18,peak:19,hold:1,fade:32,recoverAt:36,end:44,
      x:[[0,360],[44,360]],z:[[0,0],[44,0]],beats:[[0,'start'],[18,'hit'],[44,'end']],
      strike:'spray',tint:'#ab4311',response:{push:4,span:8,lift:0,hang:0},dust:[]},
    plan:{id:base,tier:2,element,delivery:'strike',path:[base],aim:'manual',commit:9,
      contact:{at:18,strike:'spray'},release:36,tail:44,stops:[],focusAfter:null},
    poses(h){return [h.ready(0),h.push(18),h.ready(44)];},layers:[{id:'base',name:'base',at:18}],draw(){}};
  A.arts[base]=ground;
  const air=Array.from({length:45},(_,t)=>A.motionSample(jump,t));
  const zones=Array.from({length:180},(_,i)=>({shape:'disc',at:i+44,anchor:i+44,until:i+44,
    reach:28,group:1,side:0,along:along(i)}));
  const body=key=>A.catalog.abilities.find(a=>a.id===key).name;
  A.arts[id]={id,title:id,tier:3,kind:'combo',ready:12202,element,source:'Arena/samples/fixture.js',
    inputSources:[{key:1,branch:'jump',detail:'jump'},{key:2,ability:base,detail:'fire'},
      {key:3,branch:'rush',detail:'steer'}],
    study:{inputs:[[1,body('jump'),0],[2,base,24],[3,body('dash'),44]],decisionSpan:[32,44],
      join:44,contact:44,peak:78,hold:0,fade:240,recoverAt:258,end:290,strike:'spray',tint:'#ff7c31',
      hover:{from:44,until:223,speed:1.65},airFallback:{until:66,land:95,release:98},
      x:[...air.map(({distance},t)=>[t,360+distance]),[223,490],[290,490]],
      z:[...air.map(({z},t)=>[t,z]),[223,top],[255,0],[290,0]],
      beats:[[0,'start'],[24,'aim'],[44,'strike'],[223,'cut'],[255,'land'],[290,'end']],
      response:{push:2,span:6,lift:0,hang:0},dust:[]},
    plan:{id,tier:3,element,delivery:'strike',path:order,trialBases:[base],aim:'manual',steer:true,
      commit:44,contact:{at:44,strike:'spray',zones},release:258,tail:290,focusAfter:2,
      stops:[{actions:['jump'],steer:true},{actions:['jump',base],steer:true}]},
    poses(h){return [h.ready(0),h.push(44),h.push(223),h.ready(258),h.ready(290)];},
    variantPoses:[h=>[h.ready(0),h.push(44),h.load(66),h.ready(98),h.ready(290)]],
    layers:[{id:'fire',name:'fire',at:44}],draw(){}};
}
function schedule(art,period){
  art.study.hover.pulseEvery=period;
  for(const [i,z] of art.plan.contact.zones.entries())z.group=1+Math.floor(i/period);
}
function load(admit=false,along=()=>0,lock=false,period){
  const ctx=vm.createContext({structuredClone});ctx.window=ctx;
  for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
    if(file.startsWith('ui/'))break;
    if(file==='samples/performance.js'){
      install(ctx.Arena,along);
      if(lock)ctx.Arena.arts[id].study.hover.aimLock='takeoff';
      if(period!==undefined)schedule(ctx.Arena.arts[id],period);
    }
    vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
    if(admit&&file==='content/library/approved.js')ctx.Arena.approvedSkills.push(
      {id:base,title:base,tier:2,kind:'single',element,path:[base],street:[base,'rush','jump'],
        abilities:[{id:base,name:base,tier:2,description:base}],source:'fixture',extras:[]},
      {id,title:id,tier:3,kind:'combo',element,path:order,street:['jump',base,'rush'],source:'fixture',extras:[]});
  }
  return ctx.Arena;
}
const A=load(),plan=A.trials.prepare(id);
assert(plan.ok,plan.errors.join('/'));
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
function play(check,options={}){
  const session=A.createTrial(A.create({mapId:'city-07'}),plan),g=session.game,s=g.state,p=s.player;
  try{
    g.configure({focus:false,...options});
    for(const t of [...s.targets])g.remove(t.id);
    const press=i=>assert(g.press(g.config.slots.indexOf(order[i])),id+' rejected '+(i+1));
    const place=(x,y)=>{const key=g.place(x,y);assert(key);return s.targets.find(t=>t.id===key);};
    function until(done,watch=()=>{}){
      for(let n=0;n<550;n++){if(done())return;g.step();watch();}
      assert.fail('timed out at '+s.clock+' study '+s.sequence?.t);
    }
    const at=t=>until(()=>s.sequence?.t===t);
    const idle=()=>!s.practiceCast&&!s.action&&!s.queue.length&&!s.stop&&!p.flight;
    check({g,s,p,press,place,until,at,idle});
    until(idle);
    assert(!s.shapes&&!s.shape&&!s.sequence&&!s.jumpId&&!p.z);
  }finally{session.dispose();}
}
const jump=A.motionById('motion.jump'),events=(s,type)=>s.events.filter(e=>e.type===type);
const samples=s=>A.direction.space(s.player,s.sequence);

// Jump alone, an expired second edge, and the independent ground attack.
play(({g,s,p,press,place,until,idle})=>{
  g.move(1,0);press(0);g.step(13);
  assert.equal(g.offer().rate,1);
  g.step(12);assert(!g.offer()&&!g.press(1));
  const before=p.x;
  g.move(0,0);g.step(20);
  near(p.z,A.motionSample(jump,45).z);
  assert(p.x>before&&!s.practiceCast);
  until(idle);
  assert.equal(events(s,'land').length,1);
  place(p.x+32,p.y);
  press(1);g.step();
  assert.equal(s.sequence.id,base);
  until(idle);
  assert.equal(s.hits,1);
  assert.equal(events(s,'potential_contact')[0].outcomeId,base);
  assert(!events(s,'route').length);
});

// Buffer all edges, take the first cue, or use both final legal ticks
// with slots moved mid-jump. The neutral branch must stay in place.
for(const mode of ['queued','first','last'])play(({g,s,p,press,place,until,idle,at})=>{
  const origin=p.x,target=place(origin,p.y+29);
  press(0);
  if(mode!=='queued'){
    g.step(13);
    assert.equal(g.offer().rate,1);
    assert.equal(g.offer().left,12);
    if(mode==='last')g.step(11);
  }
  press(1);
  if(mode!=='queued'){
    at(30);
    g.configure({slots:['dash','jump',base]});
    assert(!g.offer());
    g.step(2);
    assert.equal(g.offer().left,72);
    assert.equal(g.offer().rate,1/6);
    if(mode==='last'){
      g.step(71);assert.equal(g.offer().left,1);
      assert.equal(s.sequence.t,43);
    }
  }
  press(2);
  assert(!g.offer());
  at(44);
  assert.equal(s.tick,44);
  assert.equal(s.sequence.committed,true);
  assert(!Object.hasOwn(s.sequence,'variant')&&!s.sequence.airFallback);
  assert(!p.flight && s.jumpId===null);
  const z=A.motionSample(jump,44).z;
  for(let t=44;t<=223;t++){
    if(t!==44)g.step();
    assert.equal(s.sequence.t,t);
    near(p.z,z);near(p.x,origin);
    assert.equal(s.shape.reach,28);
    near(s.shape.x,p.x);near(s.shape.y,p.y);
    assert.equal(s.sequence.corrections.at(-1).at,t);
    assert.equal(s.stop,0);
  }
  assert.equal(s.hits,1);
  assert.equal(s.sequence.hits[0].targetId,target.id);
  assert.equal(events(s,'status_applied').length,1);
  assert(!target.stun);
  g.step();assert(!s.shape&&!s.shapes);
  at(255);near(p.z,0);assert.equal(events(s,'land').length,1);
  at(258);g.step();
  assert(idle() && s.tails?.[0]?.sequence.detached);
  assert.equal(events(s,'route').length,1);
  assert.equal(events(s,'route')[0].routeId,'skill.'+id);
  const y=p.y;
  g.move(0,1);g.step();
  assert(p.y>y);
  press(1);g.step();
  assert.equal(s.sequence.id,base);
  assert(s.tails.some(t=>t.sequence.id===id));
},{focus:true});

// A late dash cannot cancel the shorter fire or cause a second hit.
play(({g,s,p,press,place,until,idle,at})=>{
  const victim=place(p.x+28,p.y);
  press(0);press(1);at(32);
  const flight=p.flight;
  g.step(72);
  assert.equal(s.sequence.t,44);
  assert(s.practiceCast.airFallback && s.sequence.airFallback && !s.sequence.committed);
  assert.equal(s.sequence.variant,0);
  assert.equal(s.practiceCast.variant,0);
  assert(!g.offer()&&!g.press(2));
  assert.equal(p.flight,flight);
  for(let t=44;t<=98;t++){
    if(t===67){g.move(0,-1);place(p.x-30,p.y);}
    if(t===82)g.move(0,0);
    if(t!==44)g.step();
    near(p.z,A.motionSample(jump,t).z);
    assert.equal(!!s.shape,t<=66);
    assert.equal(s.sequence.variant,0);
  }
  assert(p.y<218);
  assert.equal(s.hits,1);
  const [hit]=events(s,'potential_contact');
  assert.deepEqual([hit.abilityId,hit.outcomeId,hit.targetId,hit.routeId],[base,base,victim.id,null]);
  assert(!events(s,'route').length && !Object.hasOwn(s.cooldowns,'skill.'+id));
  assert.equal(s.inputSeq,2);
  assert.equal(events(s,'land')[0].clock,155);
  g.step();
  assert(idle() && s.idleReturn.airFallback && s.tails[0].sequence.airFallback);
  assert.equal(s.idleReturn.variant,0);
  assert.equal(s.tails[0].sequence.variant,0);
  press(1);g.step();
  assert.equal(s.sequence.id,base);
  assert(s.tails[0].sequence.airFallback);
},{focus:true});

// Native steering until commitment, then independent ground-plane motion.
// Changing direction and stopping preserve every earlier scorch position.
play(({g,s,p,press,place,at})=>{
  g.move(1,0);press(0);press(1);at(24);
  const prior={x:p.x,y:p.y};
  g.move(0,1);at(43);
  assert(p.y>prior.y+10);
  const facing=[p.fx,p.fy],x=p.x,y=p.y;
  const first=place(x+52,y),second=place(x,y-51);
  const shield=place(x+24,y+21);
  assert(g.tag(shield.id,'tag:invulnerable',1));
  press(2);g.move(1,0);g.step(35);
  near(p.x,x+35*1.65);near(p.y,y);
  const mark={t:s.sequence.t,x:p.x,y:p.y};
  g.move(-1,0);g.step(35);near(p.x,x);
  g.move(0,-1);g.step(33);
  g.move(0,0);g.step(8);
  near(p.y,y-33*1.65);
  near(p.vx,0);near(p.vy,0);
  g.move(-3,4);g.step();near(p.vx,-.99);near(p.vy,1.32);
  g.move(0,0);at(223);
  near(p.fx,facing[0]);near(p.fy,facing[1]);
  const space=samples(s);
  near(space.root(24).x,prior.x);near(space.root(24).y,prior.y);
  near(space.root(mark.t).x,mark.x);near(space.root(mark.t).y,mark.y);
  assert.deepEqual(Array.from(s.sequence.hits,h=>h.targetId),[first.id,second.id]);
  assert.equal(events(s,'status_applied').length,2);
});

// High crates block movement without pinning the next direction. The wall
// correction from the blocked tick must also survive the turn back out.
play(({g,s,p,press,at})=>{
  press(0);press(1);press(2);at(44);
  g.move(0,-1);g.step(62);
  g.move(1,0);at(221);
  near(p.x,547);near(p.vx,0);
  g.move(-1,0);g.step();
  near(p.x,547-1.65);
  near(samples(s).root(221).x,547);
  near(s.shape.x,p.x);
  g.move(0,0);
});

// Fly over a low barrier or a tight group. Clear the landing space before
// collision resumes, without a snap to the other side or a reset to spawn.
for(const crowded of [false,true])play(({g,s,p,press,place,until,at,idle})=>{
  if(crowded){
    for(const [dx,dy] of [[-20,0],[20,0],[0,-20],[0,20],[0,0]])place(p.x+66+dx,p.y+dy);
  }else{
    g.move(-1,0);until(()=>p.x<=315);g.move(0,0);
    place(p.x,124);
  }
  press(0);press(1);press(2);at(44);
  if(crowded){g.move(1,0);g.step(40);}
  else {g.move(0,-1);g.step(50);assert(!s.shape&&!s.hits);}
  g.move(0,0);at(223);
  until(idle,()=>{
    assert(Math.hypot(p.vx,p.vy)<3.1);
    assert(Math.abs(p.vz)<3);
  });
  for(const t of s.targets)assert(Math.hypot(t.x-p.x,t.y-p.y)>=t.r+p.r-1e-6);
  if(!crowded)assert((p.y<=135 || p.y>=165)&&!s.hits);
});

for(const tick of [33,57,123])play(({g,s,p,press,until,at,idle})=>{
  press(0);press(1);
  if(tick===123)press(2);
  at(tick);
  const flight=p.flight,z=p.z;
  g.configure({slots:['jump',base,'attack']});
  assert(!s.practiceCast && !s.sequence && !s.shape && !s.shapes);
  near(p.z,z);
  if(tick===123)assert(p.flight?.descent!==undefined);
  else assert.equal(p.flight,flight);
  until(idle);
  assert.equal(events(s,'land').length,1);
});

// Check the same rules through trial validation, the admitted capability,
// and the production tape path. Every variant is scoped to this VM.
{
  const art=A.arts[id],original=art.study;
  for(const override of [
    {hover:null},{airFallback:undefined},{hover:{...original.hover,speed:0}},
    {aimLock:'takeoff'},{pulseEvery:24},
    ...[true,null,undefined,0,-1,NaN,Infinity,'24',24.5].map(pulseEvery=>({hover:{...original.hover,pulseEvery}})),
    {hover:Object.defineProperty({...original.hover},'pulseEvery',{value:24})},
    {hover:{...original.hover,get pulseEvery(){return 24;}}},
    ...[true,false,null,undefined,1,'jump','Takeoff','tracking',{}].map(aimLock=>({hover:{...original.hover,aimLock}})),
    {hover:Object.defineProperty({...original.hover},'aimLock',{value:'takeoff'})},
    {hover:{...original.hover,get aimLock(){return 'takeoff';}}},
    {hover:{...original.hover,from:43}},{hover:{...original.hover,until:224}},
    {airFallback:{...original.airFallback,until:95}},{airFallback:{...original.airFallback,land:94}},
    {airFallback:{...original.airFallback,release:94}},{decisionSpan:[23,44]},
    {hold:2},{join:45},{z:[[0,0],[290,0]]}
  ]){
    art.study={...original,...override};
    assert(!A.trials.prepare(id).ok,JSON.stringify(override));
  }
  art.study=original;
  const {contact}=art.plan,zones=contact.zones,zone=zones[70];
  for(const along of [0,.5,50,58]){
    contact.zones[70]={...zone,along};
    assert(A.trials.prepare(id).ok);
  }
  for(const patch of [{at:113},{anchor:113},{until:115},{group:2},{side:1},{shape:'lane',width:12},
      {along:-.01},{along:NaN},{along:Infinity},{along:'50'},{along:undefined}]){
    contact.zones[70]={...zone,...patch};
    assert(!A.trials.prepare(id).ok);
  }
  contact.zones[70]=zone;
  for(const layout of [zones.slice(0,-1),[...zones,zones.at(-1)],zones.with(70,zones[69])]){
    contact.zones=layout;
    assert(!A.trials.prepare(id).ok);
  }
  contact.zones=zones;
  assert(A.trials.prepare(id).ok);
}
// The admitted jet changes its forward reach every tick. Both the short
// burst and the full hover follow the live root and miss the old foot mark.
const jet=i=>50+i%9,admitted=load(true,jet);
assert(admitted.skillLibrary.combo(id),admitted.skillLibrary.errors.join('/'));
assert(admitted.authoring.inspect(id).ok);
for(const complete of [false,true]){
  const g=admitted.create({config:{mode:'free',tier:3,guided:true,focus:true,slots:order}});
  for(const target of [...g.state.targets])g.remove(target.id);
  assert(g.place(360,264));
  const ahead=g.place(414,232);assert(ahead);
  assert(g.press(0));g.step(23);assert(g.press(1));g.step(8);
  g.configure({slots:[base,'dash','jump']});
  g.step(72);
  assert.equal(g.offer().left,1);
  if(complete)assert(g.press(1));
  g.step();assert.equal(!!g.state.sequence.airFallback,!complete);
  for(let t=44;t<=(complete?223:66);t++){
    const {sequence:q,player:p,shape,shapes}=g.state;
    assert.equal(q.t,t);
    assert.equal(shapes.length,1);
    near(shape.x,p.x+q.dx*jet(t-44));near(shape.y,p.y+q.dy*jet(t-44));
    if(t===44)g.move(1,0);
    if(t===62)g.move(0,-1);
    if(t===65)g.move(0,0);
    g.step();
  }
  assert(!g.state.shape&&!g.state.shapes);
  while(g.state.practiceCast && g.state.clock<400)g.step();
  const tape=g.tape(),replay=admitted.create();
  assert(!g.state.practiceCast && g.state.hits===1);
  assert.equal(events(g.state,'potential_contact')[0].targetId,ahead);
  replay.replay(tape);replay.step(tape.duration);
  assert.equal(JSON.stringify(replay.state),JSON.stringify(g.state));
  const field=admitted.arts[id].study[complete?'hover':'airFallback'];
  field.until--;
  assert.throws(()=>admitted.create().replay(tape));
  field.until++;
}
// The jump edge stores the aim even if the palm is pressed after a full
// reversal. Until that palm is accepted, the native jump still faces travel.
const locked=load(true,jet,true),trial=load(false,jet,true);
const options={mapId:'open-lane',config:{mode:'free',tier:3,guided:true,focus:true,slots:order}};
assert(locked.authoring.inspect(id).ok);
for(const api of [locked,trial])for(const complete of [false,true])
for(const [second,x,y,neutral] of [[0,1,0],[13,-3,4],[24,-1,0],[24,0,1,true]]){
  const session=api===trial && api.createTrial(api.create(options),api.trials.prepare(id));
  const g=session?session.game:api.create(options),s=g.state,p=s.player;
  const free=locked.create(options),native=free.state.player;
  const press=i=>assert(g.press(g.config.slots.indexOf(order[i])));
  const d=Math.hypot(x,y),dx=x/d,dy=y/d;
  for(const game of [g,free]){
    for(const t of [...game.state.targets])assert(game.remove(t.id));
    game.move(x,y);
    if(neutral){game.step(12);game.move(0,0);}
    assert(game.press(0));
    const edge=game.state.queue[0];
    assert.equal(edge.directed,!neutral);
    near(edge.dx,dx);near(edge.dy,dy);
    game.move(-x,-y);
  }
  const start=s.tick;
  let last={dx:p.fx,dy:p.fy},front,rear;
  for(let t=1;t<=44;t++){
    if(t===second+1){
      if(second===24)assert.equal(g.offer().left,1);
      press(1);
      if(complete&&!second)press(2);
    }
    if(t===11)g.configure({slots:[base,'dash','jump']});
    if(t===44){
      if(second||!complete){
        g.step(5);
        assert.equal(g.offer().left,1);
        if(complete)press(2);
      }
      front=g.place(p.x+dx*50,p.y+dy*50);
      rear=g.place(p.x-dx*50,p.y-dy*50);
      assert(front&&rear);
    }
    for(let i=0;i<6&&s.tick<start+t;i++)g.step();
    free.step();
    assert.equal(s.tick,start+t);
    if(t<44||!complete){
      near(p.x,native.x);near(p.y,native.y);near(p.z,native.z);
    }
    if(t<=second){near(p.fx,native.fx);near(p.fy,native.fy);}
    if(!second){near(p.fx,dx);near(p.fy,dy);}
    const pose=s.sequence?api.performance.frame(p,s.sequence):api.nativePose(p,s.action,s.tick);
    assert(pose.dx*last.dx+pose.dy*last.dy>.85,'abrupt turn at '+t);
    last=pose;
    if(t>=37){
      near(p.fx,dx);near(p.fy,dy);near(pose.dx,dx);near(pose.dy,dy);
    }
  }
  assert(native.fx*dx+native.fy*dy<-.99,'a plain jump still turns around');
  assert.equal(s.hits,1);
  assert.equal(s.sequence.hits[0].targetId,front);
  assert(g.remove(rear));
  const origin={x:p.x,y:p.y},until=complete?223:66;
  for(let t=44;t<=until;t++){
    const q=s.sequence;
    assert.equal(q.t,t);
    near(q.dx,dx);near(q.dy,dy);near(p.fx,dx);near(p.fy,dy);
    near(s.shape.x,p.x+jet(t-44)*dx);near(s.shape.y,p.y+jet(t-44)*dy);
    if(t===44)g.move(3,4);
    if(t===45){
      if(complete){near(p.vx,.99);near(p.vy,1.32);}
      g.move(0,0);
    }
    g.step();
  }
  assert(!s.shapes&&!s.shape);
  g.step((complete?258:98)-until);
  const q=s.tails[0].sequence,mark=q.corrections.find(r=>r.at===44);
  assert(!s.practiceCast&&!s.action&&q.detached);
  near(q.dx,dx);near(q.dy,dy);
  near(mark.strikeX,origin.x+50*dx);near(mark.strikeY,origin.y+50*dy);
  g.move(0,-1);press(2);g.step();
  assert.equal(s.action.abilityId,'dash');
  near(s.action.dx,0);near(s.action.dy,-1);
  near(q.dx,dx);near(q.dy,dy);
  if(session)session.dispose();
  else{
    const tape=JSON.parse(JSON.stringify(g.tape())),copy=locked.create();
    copy.replay(tape);copy.step(tape.duration);
    assert.equal(JSON.stringify(copy.state),JSON.stringify(s));
    assert.throws(()=>admitted.validateTape(tape),'missing takeoff lock in playback');
  }
}
// The same synthetic study without the opt-in keeps its original steering.
for(const complete of [false,true]){
  const g=admitted.create(options);
  g.configure({focus:false});
  g.move(1,0);assert(g.press(0));g.move(-1,0);assert(g.press(1));
  if(complete)assert(g.press(2));
  g.step(44);
  near(g.state.sequence.dx,-1);near(g.state.shape.x,g.state.player.x-50);
  assert.throws(()=>locked.validateTape(g.tape()),'unexpected takeoff lock in playback');
}

// A clocked hover must give the short burst one group and the sustained
// jet at least two. A shifted or skipped group is never a second schedule.
const pulses=load(true,()=>60,true,24),draft=load(false,()=>60,true,24);
{
  const art=draft.arts[id],zones=art.plan.contact.zones;
  for(const period of [1,22,180,24.5]){
    schedule(art,period);
    assert(!draft.trials.prepare(id).ok,'invalid pulse interval '+period);
  }
  for(const period of [23,179,24]){
    schedule(art,period);
    assert(draft.trials.prepare(id).ok,'valid pulse interval '+period);
  }
  for(const [i,group] of [[0,2],[23,2],[24,1],[48,4],[179,7]]){
    const prior=zones[i].group;
    zones[i].group=group;
    assert(!draft.trials.prepare(id).ok,'wrong group on tick '+zones[i].at);
    zones[i].group=prior;
  }
  delete art.study.hover.pulseEvery;
  assert(!draft.trials.prepare(id).ok,'multiple groups require an interval');
  schedule(art,24);
  assert(pulses.authoring.inspect(id).ok);
}
function replayPulses(g,api=pulses){
  const tape=JSON.parse(JSON.stringify(g.tape())),copy=api.create();
  copy.replay(tape);copy.step(tape.duration);
  assert.equal(JSON.stringify(copy.state),JSON.stringify(g.state));
  return tape;
}
// One body enters on the last tick of a group. Another enters on the
// first tick of the next group. Their pressure clocks are independent.
for(const api of [draft,pulses])for(const full of [false,true]){
  const session=api===draft && api.createTrial(api.create(options),api.trials.prepare(id));
  const g=session?session.game:api.create(options),s=g.state,p=s.player;
  g.configure({focus:false});
  for(const t of [...s.targets])assert(g.remove(t.id));
  const first=g.place(p.x+60,p.y),x=p.x+60,y=p.y;
  assert(first&&g.press(0)&&g.press(1));
  if(full)assert(g.press(2));
  let late,fresh;
  g.step(43);
  for(let t=44;t<=223;t++){
    if(t===67){late=g.place(x,y-21);assert(late);}
    if(t===68){fresh=g.place(x,y+21);assert(fresh);}
    g.step();
    assert.equal(s.tick,t);
    assert.equal(s.stop,0);
    if(full||t<=66){
      assert.equal(s.shapes.length,1);
      assert.equal(s.shape.group,1+Math.floor((t-44)/24));
    }else assert(!s.shape&&!s.shapes);
    if(t===68)assert.equal(s.hits,full?4:1);
  }
  const q=full?s.sequence:s.tails[0].sequence;
  const times=key=>Array.from(q.hits.filter(h=>h.targetId===key),h=>h.at);
  assert.deepEqual(times(first),full?[44,68,92,116,140,164,188,212]:[44]);
  assert.deepEqual(times(late),full?[67,91,115,139,163,187,211]:[]);
  assert.deepEqual(times(fresh),full?[68,92,116,140,164,188,212]:[]);
  assert.deepEqual([...q.confirmedTargets],full?[first,late,fresh]:[first]);
  assert.equal(s.hits,full?22:1);
  assert.equal(new Set(q.hits.map(h=>h.hitId)).size,s.hits);
  assert.equal(events(s,'resolved_damage_or_control').length,s.hits);
  assert(q.hits.every(h=>h.group===1+Math.floor((h.at-44)/24)));
  if(full)near(s.targets[0].x,x+16);
  g.step(68);
  assert(!s.practiceCast&&!s.tails&&!s.shape&&!s.shapes);
  assert.equal(s.hits,full?22:1);
  assert.equal(events(s,'miss').length,0);
  if(session)session.dispose();
  else{
    const tape=replayPulses(g),art=api.arts[id];
    art.study.hover.pulseEvery=25;
    assert.throws(()=>api.validateTape(tape));
    art.study.hover.pulseEvery=24;
    art.plan.contact.zones[24].group=1;
    assert.throws(()=>api.validateTape(tape));
    schedule(art,24);
  }
}
// Immunity spends the current group without creating hit evidence. A
// real barrier or leaving the disc can also end the pressure entirely.
for(const mode of ['immune','wall','retreat']){
  const g=pulses.create(options),s=g.state,p=s.player;
  for(const t of [...s.targets])assert(g.remove(t.id));
  if(mode==='wall'){
    g.move(0,-1);g.step(60);g.move(1,0);g.step(72);g.move(0,0);
  }
  const target=g.place(p.x+60,p.y+(mode==='wall'?24:0));
  assert(target&&g.press(0)&&g.press(1)&&g.press(2));
  if(mode==='immune')assert(g.tag(target,'tag:invulnerable',1));
  g.step(67);
  if(mode==='immune'){
    assert.equal(s.hits,0);
    assert.equal(events(s,'potential_contact').length,1);
    assert(g.tag(target,'tag:invulnerable',0));
  }
  if(mode==='retreat'){g.move(-1,0);g.step(40);g.move(0,0);}
  g.step(223-s.sequence.t);
  if(mode==='wall')assert(!s.shape&&!s.shapes);
  if(mode==='retreat'){near(s.sequence.dx,1);near(s.shape.x,p.x+60);}
  assert.equal(s.hits,mode==='immune'?7:mode==='wall'?0:2);
  g.step(68);
  assert.equal(events(s,'miss').length,Number(mode==='wall'));
  replayPulses(g);
}
// A final-tick renewal leaves a long interval outstanding. It belongs to
// this cast alone, even when the next cast touches the very same target.
{
  const api=load(true,()=>60,true,179),g=api.create(options),s=g.state;
  for(const t of [...s.targets])assert(g.remove(t.id));
  const target=g.place(s.player.x+60,s.player.y);
  assert(target);
  for(let i=0;i<2;i++){
    assert(g.press(0)&&g.press(1)&&g.press(2));
    g.step(223);
    assert.deepEqual(Array.from(s.sequence.hits,h=>[h.targetId,h.at]),[[target,44],[target,223]]);
    g.step(110);
    assert(!s.practiceCast&&!s.tails);
  }
  replayPulses(g,api);
}
console.log('Hover passed native buffering, takeoff lock, short and sustained jets, pressure intervals, steering, cover, clearance, edits and replay.');
