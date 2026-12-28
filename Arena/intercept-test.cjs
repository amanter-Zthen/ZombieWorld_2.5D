// node Arena/intercept-test.cjs · live fixed-lane interception and recovery.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {loadArena}=require('../tools/guide.cjs');
const id='probe-vent';
const row={id,title:id,kind:'single',element:'E-05',tier:2,path:[id],street:[id,'rush','jump'],
  source:'fixture',extras:[],abilities:[{id,name:id,tier:2,description:id}]};

// No opening hit. The traveling front starts six ticks before the first
// authored contact. This isolated admission also exercises ordinary tapes.
function install(A,row){
  const {id,tier,element}=row;
  const vent={shape:'disc',at:18,until:20,anchor:12,along:56,side:0,reach:14,group:2};
  const study={inputs:[[1,id,0]],join:12,contact:18,peak:22,hold:2,fade:26,recoverAt:28,end:48,
    strike:'slam',response:{push:42,span:24,lift:14,hang:20},intercept:{group:2,from:12,width:2},
    x:[[0,360],[12,360],[28,364],[48,364]],z:[[0,0],[48,0]],tint:'#fedcba',
    beats:[[0,'start'],[12,'release'],[18,'vent'],[48,'end']]};
  const plan={id,tier,element,path:[id],delivery:'strike',aim:'lane',commit:12,release:28,tail:48,stops:[],
    contact:{at:18,strike:study.strike,cover:'solid',zones:[vent,{...vent,at:21,until:24}]}};
  A.arts[id]={id,tier,element,title:id,kind:'single',ready:12202,study,plan,
    inputSources:[{key:1,single:id,tier,detail:'probe'}],layers:[{id:'vent',name:'vent',at:18}],
    poses:h=>[h.ready(0),h.load(12),h.push(18),h.ready(48)],draw(){}};
}
const A=loadArena({read(file){
  const source=fs.readFileSync(path.join(__dirname,file),'utf8');
  if(file==='content/library/approved.js')return source+'\nArena.approvedSkills.push('+JSON.stringify(row)+');';
  if(file==='samples/performance.js')return '('+install+')(Arena,'+JSON.stringify(row)+');\n'+source;
  return source;
}});
assert(A.skillLibrary.ability(id),A.skillLibrary.errors.join('/'));
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
const hits=s=>Array.from(s.sequence.hits,h=>[h.group,h.at,h.targetId]);
function play(key,check){
  const trial=!A.skillLibrary.ability(key) && A.trials.prepare(key);
  if(trial)assert(trial.ok,trial.errors.join('/'));
  const host=A.create({mapId:'open-lane',config:{guided:true,tier:2}});
  const session=trial && A.createTrial(host,trial),g=session?.game || host,s=g.state,p=s.player;
  try{
    g.configure({slots:[key,'dash','jump'],focus:false});
    for(const t of [...s.targets])assert(g.remove(t.id));
    const x=p.x,y=p.y;
    const place=(along,side=0)=>{
      const tid=g.place(x+along,y+side);
      assert(tid,'invalid placement '+[along,side]);
      return s.targets.find(t=>t.id===tid);
    };
    const start=(dx=1,dy=0)=>{g.move(dx,dy);assert(g.press(0));g.move(0,0);};
    function until(done){
      for(let i=0;i<160;i++){if(done())return;g.step();}
      assert.fail(key+' timed out at '+s.clock);
    }
    const at=t=>until(()=>s.sequence?.t===t),idle=()=>!s.practiceCast&&!s.action&&!s.stop;
    check({g,s,p,x,y,place,start,at,until,idle});
    until(idle);
    assert(!s.sequence&&!s.shapes&&!s.shape);
    if(session)assert.equal(host.state.clock,0);
  }finally{if(session)session.dispose();}
}
function impulse(t,dx,dy){
  const push=Math.hypot(dx,dy);
  Object.assign(t,{dx:dx/push,dy:dy/push,home:{x:t.x,y:t.y},
    reaction:{age:0,base:0,push,span:1,lift:0,hang:0}});
}

play(id,({g,s,p,x,y,place,start,at,until,idle})=>{
  const t=place(28,8);
  start();at(14);
  assert(!s.shape&&!s.sequence.intercept&&!s.hits);
  at(15);
  const lock=s.sequence.intercept;
  assert.deepEqual({...lock},{group:2,at:15,x:x+28,y:y+8,along:28,side:8,targetId:t.id});
  assert.equal(s.sequence.impactAt,15);
  assert.deepEqual([...s.action.confirmedTargets],[t.id]);
  assert(!s.practiceCast.approach);
  assert.equal(s.stop,2);
  const tick=s.tick;
  g.step(2);assert.equal(s.tick,tick);assert.equal(s.hits,1);
  for(let i=15;i<=21;i++){
    if(i===16)assert(g.remove(t.id));
    if(i===21)place(28,-14);
    at(i);assert.equal(s.sequence.intercept,lock);
    assert.equal(s.shape.group,2);near(s.shape.x,lock.x);near(s.shape.y,lock.y);
  }
  assert.deepEqual(Array.from(s.sequence.hits,h=>h.at),[15,21]);
  place(28,18);
  for(let i=22;i<=28;i++){at(i);assert(!s.shape&&!s.shapes);assert.equal(s.hits,2);}
  until(idle);
  const tail=s.tails[0].sequence;
  assert(tail.detached && tail.intercept===lock);
  const oldY=p.y;g.move(0,-1);g.step(3);assert(p.y<oldY);
  assert.equal(tail.intercept,lock);near(A.direction.space(p,tail).root(12).x,x);
  const tape=g.tape(),copy=A.create();
  copy.replay(tape);copy.step(tape.duration);
  assert.equal(JSON.stringify(copy.state),JSON.stringify(s));
  const rule=A.arts[id].study.intercept;
  rule.width++;assert.throws(()=>A.create().replay(tape));rule.width--;
  until(()=>!s.tails);assert.equal(s.hits,2);
});

// Crossing order can differ from both insertion order and end-of-tick
// distance. A visible neighboring body can share the disc, once per group.
for(const reverse of [false,true])play(id,({s,place,start,at})=>{
  const positions=[[23,-10],[34,10]];
  const actors=(reverse?positions.reverse():positions).map(v=>place(...v));
  const [first,other]=reverse?actors.reverse():actors;
  start();at(14);impulse(other,-14,0);at(15);
  assert.equal(s.sequence.intercept.targetId,first.id);
  assert.equal(s.hits,2);assert(other.x<first.x);
  near(first.dx,1);near(first.dy,0);
  at(24);assert.equal(s.hits,2);
});
// An incoming body that crosses more than one front step is still seen.
play(id,({s,x,place,start,at})=>{
  const t=place(43,6);start();at(15);impulse(t,-21,0);at(16);
  const lock=s.sequence.intercept;
  assert.equal(lock.targetId,t.id);near(lock.x,x+22);near(lock.x,t.x);near(lock.y,t.y);
});
for(const replace of [false,true])play(id,({s,place,start,at})=>{
  const leaving=place(25),entrant=replace && place(46,-28);
  start();at(14);impulse(leaving,0,32);
  if(entrant)impulse(entrant,0,20);
  at(16);assert(!s.sequence.intercept&&!s.hits);
  at(17);
  if(entrant)assert.deepEqual(hits(s),[[2,17,entrant.id]]);
  else assert(!s.sequence.intercept&&!s.hits);
  at(24);assert.equal(s.hits,Number(replace));
});
// A late side entry behind the front must not be rescued by target radius.
play(id,({s,place,start,at})=>{
  const t=place(24,20);start();at(15);impulse(t,0,-18);at(24);
  assert(!s.sequence.intercept&&!s.hits);
});
for(const mode of ['rear','side','high','immune','late']){
  play(id,({s,g,place,start,at})=>{
    const t=place(mode==='rear'?-24:24,mode==='side'?12.01:0);
    if(mode==='high')t.z=33;
    if(mode==='immune'||mode==='late')assert(g.tag(t.id,'tag:invulnerable',1));
    start();at(15);
    if(mode==='late')assert(g.tag(t.id,'tag:invulnerable',0));
    at(24);assert(!s.sequence.intercept&&!s.hits,mode);
  });
}
for(const immune of [false,true])play(id,({g,s,place,start,at})=>{
  const invalid=place(22),valid=place(46);
  if(immune)assert(g.tag(invalid.id,'tag:invulnerable',1));
  else invalid.z=33;
  start();at(17);
  assert.equal(s.sequence.intercept.targetId,valid.id);
  assert.deepEqual(hits(s),[[2,17,valid.id]]);
});
for(const [dx,dy] of [[-1,0],[0,-1],[.6,.8]])play(id,({g,s,place,start,at})=>{
  const t=place(dx*28-dy*12,dy*28+dx*12);
  start(dx,dy);g.move(-dy,dx);at(15);
  const lock=s.sequence.intercept;
  near(lock.along,28);near(lock.side,12);near(lock.x,t.x);near(lock.y,t.y);
  near(t.dx,dx);near(t.dy,dy);
});

// Independently obstruct the axis, direct sightline and final lateral leg.
for(const [a,b,w,h] of [[14,-1,3,2],[14,4,3,3],[31,.5,2,1]]){
  play(id,({s,x,y,place,start,at})=>{
    s.map.props.push({kind:'post',id:'screen',x:x+a,y:y+b,w,h});
    place(32,12);start();at(17);assert(!s.sequence.intercept&&!s.hits);
  });
}
// The on-map part can still erupt even when the normal endpoint is outside.
for(const close of [false,true])play(id,({g,s,p,start,at})=>{
  p.x=s.map.bounds.x+s.map.bounds.w-38;
  if(close)assert(g.place(p.x+24,p.y));
  start();at(18);
  assert.equal(!!s.sequence.intercept,close);assert.equal(!!s.shape,close);
  assert.equal(s.hits,Number(close));
});

// Sample drawing commands in memory. A locked pillar must have the same
// age and geometry as an empty-lane pillar translated to the actual foot.
function pillar(s,p,q){
  const points=[];
  const c=new Proxy({globalAlpha:1},{get(obj,key){
    if(key in obj)return obj[key];
    return (...args)=>{if(key==='moveTo'||key==='lineTo')points.push(args);};
  }});
  A.arts.fault.drawLive(c,p,{...s,sequence:q},false,layer=>layer==='fault-pillar');
  return points;
}
const reference=new Map();
play('fault',({s,p,x,y,start,at,until,idle})=>{
  start();at(27);assert.equal(pillar(s,p,s.sequence).length,0);
  for(let i=28;i<=34;i++){
    at(i);assert(!s.sequence.intercept);assert.equal(s.shape.group,2);
    near(s.shape.x,x+60);near(s.shape.y,y);near(s.shape.reach,14);
    if(i===28)reference.set(0,pillar(s,p,s.sequence));
  }
  at(35);assert(!s.shape&&!s.shapes);
  until(idle);
  until(()=>s.tails[0].sequence.t===43);
  reference.set(15,pillar(s,s.tails[0].player,s.tails[0].sequence));
  until(()=>!s.tails);assert.equal(s.hits,0);
  assert.equal(s.events.filter(e=>e.type==='miss').length,1);
});
for(const [distance,side,tick] of [[24,0,22],[28,10,23],[32,12,23],[60,0,28]]){
  play('fault',({s,g,p,x,y,place,start,at,idle,until})=>{
    const t=place(distance,side);start();at(tick-1);
    assert(!s.sequence.intercept&&!s.hits&&!t.reaction);
    at(tick);
    const lock=s.sequence.intercept;
    assert.equal(lock.at,tick);assert.equal(lock.targetId,t.id);
    near(lock.x,x+distance);near(lock.y,y+side);near(lock.along,distance-4);near(lock.side,side);
    near(t.dx,1);near(t.dy,0);near(t.reaction.push,50);
    const compare=(player,q,age)=>{
      const points=pillar(s,player,q),base=reference.get(age);
      assert(base.length>0);assert.equal(points.length,base.length);
      for(const [i,[px,py]] of points.entries()){
        near(px-base[i][0],distance-60);near(py-base[i][1],side);
      }
    };
    compare(p,s.sequence,0);
    for(let i=tick;i<=34;i++){
      at(i);assert.equal(s.sequence.intercept,lock);
      const zones=s.shapes??[],vent=zones.find(z=>z.group===2);
      assert.equal(!!vent,i<=tick+6);
      if(vent){near(vent.x,lock.x);near(vent.y,lock.y);}
      for(const z of zones)if(z.group===1)assert(z.x<=lock.x+1e-7);
    }
    assert.deepEqual(hits(s),[[2,tick,t.id]]);
    until(idle);g.move(-1,0);
    const tail=s.tails[0];until(()=>tail.sequence.t===tick+15);
    assert.equal(tail.sequence.intercept,lock);compare(tail.player,tail.sequence,15);
    until(()=>!s.tails);assert.equal(s.hits,1);
  });
}
play('fault',({s,place,start,at})=>{
  const side=place(28,13);start();at(34);
  assert(!s.sequence.intercept);assert.deepEqual(hits(s),[[1,20,side.id]]);
  near(side.reaction.push,7);
});
play('fault',({s,place,start,at})=>{
  // A lock at along 28 still permits the original +27/+28 side samples.
  const farther=place(60),first=place(32,12);start();at(22);
  const beside=place(31,-13);at(23);
  assert.equal(s.sequence.intercept.targetId,first.id);
  assert.deepEqual(hits(s),[[2,23,first.id],[1,23,beside.id]]);
  near(first.reaction.push,50);near(beside.reaction.push,7);
  at(24);assert(s.shapes.some(z=>z.group===1));at(34);
  assert(!farther.reaction);assert.equal(s.hits,2);
});
play('fault',({s,place,start,at})=>{
  // Outside the narrow corridor, inside the full fallback disc.
  const t=place(60,18);start();at(28);
  assert(!s.sequence.intercept);assert.deepEqual(hits(s),[[2,28,t.id]]);
});
console.log('Fixed-lane sweep, cover, live fault, anchored effects, recovery and replay passed.');
