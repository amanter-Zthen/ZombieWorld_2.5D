// Grounded native melee, legal handoffs and pre-assist recordings.
'use strict';
const assert=require('node:assert/strict');
const A=require('./fixture-catalog.cjs').loadLive();
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
const plain=v=>JSON.parse(JSON.stringify(v));
const body=['attack','dash','jump'];
function setup(kind='punch',slots=body,tier=2){
  const g=A.create({mapId:'open-lane',seed:17,config:{slots,guided:true,tier,mode:'free',
    weights:{kick:0,punch:0,sweep:0,[kind]:100,slide:0,rush:100}}});
  for(const t of g.state.targets.slice())assert(g.remove(t.id));
  return g;
}
function place(g,x,y=0,tags){
  const p=g.state.player,id=g.place(p.x+x,p.y+y,tags);
  assert(id);return id;
}
function replay(g){
  const tape=plain(g.tape()),copy=A.create();
  copy.replay(tape);copy.step(tape.duration);
  assert.deepEqual(plain(copy.state),plain(g.state));assert.deepEqual(plain(copy.tape()),tape);
  return tape;
}
const reach=A.approachRange('attack',8,10);
assert.equal(reach,73);
for(const [kind,natural] of [['punch',48],['kick',49],['sweep',55]]){
  const m=A.motionById(A.outcomeById(kind).motionId);
  for(const [x,y] of [[1,0],[-1,0],[0,-1],[0,1],[.6,.8],[-.6,-.8]]){
    for(const distance of [natural-4,natural,natural+4,natural+8,reach,reach+.1]){
      const g=setup(kind),s=g.state,p=s.player,from={...p};
      place(g,x*distance,y*distance);
      g.move(x,y);assert(g.press(0));g.move(0,0);
      const assisted=distance>natural && distance<=reach;
      g.step();assert.equal(!!s.action.approach,assisted);
      let travel=0;
      for(let i=0;i<m.duration+12 && s.action;i++){
        g.step();
        const d=x*(p.x-from.x)+y*(p.y-from.y);
        assert(d+1e-6>=travel);travel=d;
        if(s.action){near(s.action.dx,x);near(s.action.dy,y);}
      }
      assert(!s.action);assert.equal(s.hits,Number(distance<=reach));
      if(assisted)assert(travel>m.distance && travel<=36+1e-6);
      else near(travel,m.distance);
      near(s.tick,m.duration);
      const tape=replay(g);
      assert(tape.rules.startsWith(assisted?'[18,':'[10,'));
      if(assisted){
        const old=A.create();old.replay({...tape,rules:tape.rules.replace(/^\[18,/,'[10,')});
        old.step(tape.duration);assert(!old.state.hits);
        near(old.state.player.x,from.x+x*m.distance);near(old.state.player.y,from.y+y*m.distance);
        const prior=A.create();prior.replay({...tape,rules:tape.rules.replace(/^\[18,/,'[15,')});
        prior.step(tape.duration);assert.equal(prior.state.hits,Number(distance<=natural+8));
        const stride=m.distance+(distance<=natural+8?Math.min(8,distance-natural+1):0);
        near(prior.state.player.x,from.x+x*stride);near(prior.state.player.y,from.y+y*stride);
      }
    }
  }
}
for(const side of [-1,1]){
  const g=setup(),s=g.state,y=s.player.y;
  place(g,38,side*23);assert(g.press(0));g.step(40);
  assert((s.player.y-y)*side>0);assert.equal(s.hits,1);
  replay(g);
}
for(const [x,y,tags] of [[-51,0],[38,52],[18,32],[53,0,{'tag:invulnerable':1}]]){
  const g=setup(),p=g.state.player,from={...p};
  place(g,x,y,tags);assert(g.press(0));g.step(40);
  near(p.x,from.x+8);near(p.y,from.y);assert.equal(g.state.hits,0);
}
{
  const g=setup(),p=g.state.player,x=p.x;
  place(g,53);place(g,29);
  assert(g.press(0));g.step(40);near(p.x,x+8);assert.equal(g.state.hits,1);
}
{
  const g=setup(),s=g.state;
  const id=place(g,53);place(g,48,31);
  assert(g.press(0));g.step(3);
  const chosen=s.action.approach.id;
  assert(g.remove(chosen));g.step(40);
  assert(!s.hits,'never switch to a new opponent after choosing a step');
  assert.equal(chosen,id);assert(s.targets.some(t=>t.id!==chosen));replay(g);
}
{
  const g=setup(),s=g.state,p=s.player;
  place(g,53);s.map={...s.map,props:[{kind:'crate',id:'cover',x:p.x+26,y:p.y-20,w:4,h:40}]};
  assert(g.press(0));g.step(40);assert(!s.hits);assert(g.tape().rules.startsWith('[10,'));
}
// Every roll gets the same first press. A second press can arrive while
// the first target still moves, without steering or a walk command.
for(const opener of ['punch','kick','sweep'])for(const next of ['punch','kick','sweep']){
  for(const queued of [false,true]){
    const g=setup(opener),s=g.state;
    place(g,reach);
    for(let i=0;i<6;i++){
      const kind=i%2?next:opener;
      g.configure({weights:{punch:0,kick:0,sweep:0,[kind]:100}});
      assert(g.press(0));
      if(queued)g.step();
      else g.step(48);
    }
    g.step(220);
    assert.equal(s.hits,6,[opener,next,queued].join(' / '));
    const x=s.player.x;g.step(60);near(s.player.x,x);replay(g);
  }
}
// Include the diagonal dummy on the default street while holding forward.
for(const kind of ['punch','kick','sweep'])for(const directed of [false,true]){
  const g=A.create({config:{guided:true,weights:{punch:0,kick:0,sweep:0,[kind]:100}}});
  if(directed)g.move(1,0);
  assert(g.press(1));g.step(44);assert(g.state.hits>0,kind+' on default street');replay(g);
}
for(const kind of ['punch','kick','sweep'])for(const side of [-1,1]){
  for(const manual of [false,true]){
    const edge=setup(kind),angle=(manual?48:52)*Math.PI/180;
    place(edge,reach*Math.cos(angle),side*reach*Math.sin(angle));
    if(manual)edge.move(1,0);
    assert(edge.press(0));edge.move(0,0);edge.step(48);assert.equal(edge.state.hits,1);
  }
  const g=setup(kind);place(g,44,side*53);
  assert(g.press(0));g.step(48);assert.equal(g.state.hits,1);
  replay(g);
  const manual=setup(kind);place(manual,44,side*53);manual.move(1,0);
  assert(manual.press(0));manual.step(48);assert.equal(manual.state.hits,0);
}
{
  const g=setup(),s=g.state;
  place(g,71);assert(g.press(0));g.step(2);assert(s.action.approach);
  g.move(-1,0);g.step();assert(!s.action.approach);
  g.step(40);assert(!s.hits);replay(g);
}
// The added hit stop can cover the exact old second-key timing. Accept
// every such input once, finish the first action's handoff and play both.
for(const [id,key] of [['wake','tidecall'],['thorn','briarbind']]){
  const close=setup('punch',['attack',key,'dash'],3);
  place(close,30);assert(close.press(0));close.step(6);
  assert(close.state.stop && !close.state.action.approach);
  assert(close.press(1));close.step(150);
  assert(close.state.events.some(e=>e.routeId==='skill.'+id));
  assert(replay(close).rules.startsWith('[20,'));
  for(const kind of ['punch','kick','sweep']){
    for(let at=0;at<A.outcomeById(kind).hit.stop;at++){
      const g=setup(kind,['attack',key,'dash'],3),s=g.state;
      place(g,reach);assert(g.press(0));
      for(let n=0;n<40 && !s.stop;n++)g.step();
      g.step(at);assert(s.stop>0);
      assert(g.press(1));g.step(150);
      assert.equal(s.events.filter(e=>e.type==='route' && e.routeId==='skill.'+id).length,1);
      assert.equal(s.hits,2);assert(!s.practiceCast && !s.action);
      assert(replay(g).rules.startsWith('[20,'));
    }
  }
}
{
  const g=setup('punch',['attack','tidecall','dash'],3),s=g.state;
  place(g,43,25);place(g,47,-58);
  assert(g.press(0));g.step(14);assert(g.press(1));g.step(120);
  assert.equal(s.events.filter(e=>e.type==='resolved_damage_or_control' && e.routeId==='skill.wake').length,2);
}
{
  const g=setup('punch',['attack',null,null],5);
  place(g,53);assert(g.press(0));g.step(45);
  assert(g.practice('rising'));assert(replay(g).rules.startsWith('[19,'));
  assert(g.practice(null));g.configure({slots:['attack','orb','dash']});
  assert(replay(g).rules.startsWith('[20,'));
}
console.log('Ground melee passed: shared opening reach, repeated pursuit, steering, cover, handoffs and replay.');
