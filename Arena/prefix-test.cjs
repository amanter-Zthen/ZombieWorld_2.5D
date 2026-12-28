// node Arena/prefix-test.cjs. Only this VM learns the synthetic strike plans.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const cases=[
  ['prefix-air','E-06',['dash','jump','orb'],['rush','jump'],20,72],
  ['prefix-earth','E-05',['jump','attack','quake'],['jump','sweep'],25,65],
  ['prefix-body','E-08',['dash','attack','jump'],['rush','punch','jump'],20,38],
  // A distinct earth finisher leaves crag's path intact. The deadline
  // still cuts through the native kick's active frames.
  ['prefix-short','E-05',['dash','attack','fault'],['rush','kick'],20,31]
];
function add(A,[id,element,keys,branches,cue,due]) {
  const ability=id=>A.catalog.abilities.find(a=>a.id===id) || A.artLibrary.flatMap(a=>a.abilities).find(a=>a.id===id);
  const order=[3,1,2],inputs=keys.map((k,i)=>[order[i],ability(k).name,[0,cue,due][i]]);
  const inputSources=keys.map((k,i)=>({key:order[i],detail:'test',...(branches[i]?{branch:branches[i]}:{ability:k})}));
  const contact=due+16,end=contact+38;
  const z=branches.includes('jump') ? A.motionSample(A.motionById('motion.jump'),due-keys.indexOf('jump')*cue).z : 0;
  A.arts[id]={id,title:id,element,kind:'combo',tier:3,ready:12345,source:'Arena/samples/fixture.js',inputSources,
    study:{inputs,join:due+4,contact,peak:contact+2,fade:contact+14,end,hold:2,dust:[],decisionSpan:[due-10,due],
      beats:[[0,'start'],[cue,'press'],[due,'commit'],[contact,'contact'],[end,'end']],
      x:[[0,360],[cue,438],[due,446,1],[contact,457],[end,457]],z:[[0,0],[due,z],[contact,0],[end,0]],
      strike:'kick',tint:'#abc123',response:{push:8,span:14,lift:0,hang:0}},
    poses(h){return [h.ready(0),h.load(cue),h.push(contact),h.ready(end)];},
    layers:[{id:'step',name:'step',at:cue}],draw(){}};
}
const ctx=vm.createContext({structuredClone});
ctx.window=ctx;
for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
  if(file.startsWith('ui/'))break;
  if(file==='samples/performance.js')for(const spec of cases)add(ctx.Arena,spec);
  vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
  // The synthetic physical triple intentionally uses the real vault recipe.
  if(file==='content/library/approved.js')ctx.Arena.approvedSkills=ctx.Arena.approvedSkills.filter(r=>r.id!=='vault');
  if(file==='core/authoring.js')for(const [id,element,path] of cases){
    const a=ctx.Arena.arts[id];
    a.plan=ctx.Arena.authoring.template({id,element,path,tier:3,delivery:'strike',
      contact:{strike:a.study.strike,at:a.study.contact},release:a.study.end});
  }
}
const A=ctx.Arena;
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' != '+y);
function play(id,options,check) {
  const plan=A.trials.prepare(id,id);
  assert(plan.ok,plan.errors.join('/'));
  const session=A.createTrial(A.create({mapId:'city-07'}),plan);
  try {
    const g=session.game,s=g.state,p=s.player;
    g.configure({focus:false,weights:{rush:100,slide:0},...options});
    for(const t of [...s.targets])g.remove(t.id);
    const press=i=>assert(g.press(g.config.slots.indexOf(plan.path[i])),id+' rejected '+(i+1));
    const step=()=>g.step();
    function until(condition,observe=()=>{}){
      for(let n=0;n<500;n++){if(condition())return;step();observe();}
      assert.fail(id+' timed out at '+s.clock);
    }
    const cue=i=>until(()=>g.offer()?.keys.includes(g.config.slots.indexOf(plan.path[i])));
    const idle=()=>!s.practiceCast&&!s.action&&!p.flight&&!s.queue.length&&!s.stop;
    g.move(1,0);
    check({g,s,p,press,step,until,cue,idle});
    until(idle);
    assert.equal(s.jumpId,null);
    assert.equal(p.z,0);
    const y=p.y;
    g.move(0,1);step();
    assert(p.y>y);
  } finally { session.dispose(); }
}
function noFinish(s,id){
  assert(!s.events.some(e=>e.type==='route'||e.outcomeId===id));
  assert(!Object.hasOwn(s.cooldowns,'skill.'+id));
  assert.equal(s.inputSeq,2);
}

// Each second attack gets the declared branch at its actual native age.
// Include hit stop, a whiff at altitude, target displacement and active frames
// straddling the missing edge. Count each world frame only once.
for(const [id,,keys,branches,second,due] of cases.slice(1)){
  const branch=branches[1],motion=A.motionById(A.outcomeById(branch).motionId);
  for(const hit of [false,true])play(id,{},({g,s,p,press,until,cue,idle})=>{
    const air=keys[0]==='jump',x=p.x+(air?58:116);
    assert(g.place(x,p.y+(air||hit?0:60)));
    const target=s.targets[0];
    if(air&&hit)target.reaction={age:0,base:0,lift:52,hang:90,push:0};
    press(0);cue(1);assert.equal(g.offer().rate,1);press(1);
    let last=s.tick,expired=false;
    const clocks=[],casts=new Set();
    until(idle,()=>{
      if(s.tick===last)return;
      last=s.tick;
      if(!s.practiceCast)expired=true;
      if(s.action?.outcomeId===branch&&s.shape){
        assert.equal(s.action.inputId,2);
        assert.equal(s.shape.z,p.z);
        casts.add(s.action.castId);
        clocks.push(s.tick);
        if(!expired)assert.equal(s.sequence.t,s.tick-1);
        else assert(s.tick>due);
      }
    });
    assert.deepEqual(clocks,Array.from({length:motion.active},(_,i)=>second+motion.wind+i+1));
    assert.equal(casts.size,1);
    const contacts=s.events.filter(e=>e.type==='potential_contact');
    assert.equal(contacts.length,+hit);
    if(hit){
      assert.equal(contacts[0].outcomeId,branch);
      assert(casts.has(contacts[0].cast_id));
      assert(target.x>x);
    }
    noFinish(s,id);
  });
}

// Steer, release to coast, and turn again after expiry. The same flight stays
// airborne through the attack, the decision and the handoff back to the street.
for(const [id,,keys,,,due] of cases.slice(0,2))play(id,{},({g,s,p,press,until,cue})=>{
  press(0);cue(1);press(1);
  until(()=>s.sequence?.t===36);
  const flight=p.flight,y=p.y;
  g.move(0,1);until(()=>s.sequence?.t===49);
  assert(p.y>y+8);
  const coast=p.y;
  g.move(0,0);until(()=>s.sequence?.t===due-1);
  assert(p.y>coast+10);
  const age=flight.age;
  g.step();
  assert(!s.practiceCast&&!s.sequence);
  assert.equal(p.flight,flight);
  assert.equal(flight.age,age+1);
  assert.equal(s.jumpId,keys.indexOf('jump')+1);
  const x=p.x;
  g.move(-1,0);until(()=>!p.flight,()=>{
    near(p.z,A.motionSample(A.motionById('motion.jump'),flight.age).z);
    assert(Math.abs(p.vz)<2.3);
  });
  assert(p.x<x-12);
  assert.equal(s.events.filter(e=>e.type==='land').length,1);
  noFinish(s,id);
});

// A buffered and a last-tick finisher traverse the same live path. Slots can
// move while the branch is open. The last prompt still has all 72 input ticks.
for(const [id,,keys,,,due] of cases.slice(0,3)){
  function complete(buffered){
    const result=[];
    play(id,{focus:true},({g,s,p,press,step,until,cue})=>{
      press(0);
      if(!buffered)cue(1);
      press(1);
      g.configure({slots:[keys[2],keys[0],keys[1]]});
      if(buffered)press(2);
      until(()=>s.sequence?.t===due-18);
      const mark={x:p.x,y:p.y};
      g.move(0,1);
      if(!buffered){
        cue(2);
        const offer=g.offer(),start=s.clock;
        assert.equal(offer.left,72);
        assert(offer.rate<1);
        until(()=>g.offer()?.left===1);
        assert.equal(s.clock-start,71);
        assert.equal(s.sequence.t,due-1);
        press(2);
      } else until(()=>s.sequence?.t===due-1);
      const {x,y,z}=p,dx=p.fx,dy=p.fy;
      step();
      assert.equal(s.sequence.t,due);
      assert.equal(s.sequence.committed,true);
      near(s.sequence.dx,dx);near(s.sequence.dy,dy);
      assert(Math.hypot(p.x-x,p.y-y)<2 && Math.abs(p.z-z)<3);
      if(keys.slice(0,2).includes('jump')){
        assert(dy>.99&&p.y>mark.y+10);
        const old=A.direction.space(p,s.sequence).root(due-18);
        near(old.x,mark.x);near(old.y,mark.y);
      }
      until(()=>!s.practiceCast,()=>{
        if(s.shape)result.push([s.tick,p.x,p.y,p.z,s.shape.dx,s.shape.dy]);
      });
      assert(result.length>0);
      assert.equal(s.events.filter(e=>e.type==='route'&&e.routeId==='skill.'+id).length,1);
      assert.equal(s.events.filter(e=>e.type==='miss'&&e.outcomeId===id).length,1);
      assert.equal(s.hits,0);
    });
    return result;
  }
  assert.deepEqual(complete(false),complete(true));
}

// Dashing during a jump cannot reset the current flight with a second jump.
play('prefix-air',{},({g,s,p,press,until})=>{
  press(1);press(0);
  until(()=>s.action?.outcomeId==='rush'&&s.action.age===20);
  const flight=p.flight;
  assert(p.z>0);
  assert(!g.offer()?.keys.includes(1));
  assert.equal(g.press(1),false);
  assert(!s.practiceCast);
  assert.equal(p.flight,flight);
  assert.equal(s.jumpId,1);
});

// A native third press must never be reinterpreted as the second press of a
// different strike. The two-press drive still yields to the learned prefix.
for(const enabled of [false,true])for(const remap of [false,true]){
  const id='prefix-body',options={focus:true,learnedRoutes:{[id]:enabled}};
  if(remap)options.slots=['jump','dash','attack'];
  for(const [order,route,outcome] of [[[2,0,1],'falling','slam'],[[0,2,1],'rising','uppercut']]){
    play(id,options,({g,s,press,cue,until,idle})=>{
      press(order[0]);press(order[1]);cue(order[2]);
      assert(g.offer().rate<1);
      until(()=>g.offer()?.left===1);
      press(order[2]);
      assert.equal(s.queue[0]?.routeId,route);
      assert(!s.practiceCast);
      until(idle);
      assert.equal(s.events.filter(e=>e.type==='attack_start'&&e.outcomeId===outcome).length,1);
    });
  }
  play(id,options,({s,press,cue})=>{
    press(0);cue(1);press(1);
    if(enabled)assert.equal(s.practiceCast?.id,id);
    else assert.equal(s.queue[0]?.routeId,'drive');
  });
}

// In the live roster, the last two inputs of an airborne jump → dash →
// early attack must not start another dash → attack → jump in mid-flight.
{
  const live=require('./fixture-catalog.cjs').loadLive();
  for(const slots of [['dash','jump','attack'],['attack','dash','jump']]){
    const game=live.create({mapId:'open-lane',seed:17,config:{mode:'free',tier:3,
      focus:false,guided:true,slots,weights:{rush:100,slide:0,punch:100,kick:0,sweep:0}}});
    const s=game.state,press=id=>game.press(slots.indexOf(id));
    for(const t of [...s.targets])game.remove(t.id);
    game.move(1,0);
    assert(press('jump') && press('dash'));
    game.step(18);
    assert(s.player.z>0 && s.action.age===5 && s.action.outcomeId==='rush');
    assert.equal(game.offer(),null);
    assert(press('attack'));
    assert(!s.practiceCast);
    assert.equal(s.queue[0]?.outcomeId,'punch');
    assert.equal(press('jump'),false);
    game.step(122);
    assert.deepEqual(Array.from(s.events.filter(e=>e.type==='land'),e=>e.tick),[95]);
    assert(!s.events.some(e=>e.routeId==='skill.vault'));
    const copy=live.create();
    copy.replay(game.tape());copy.step(s.clock);
    assert.deepEqual(copy.state,s);
  }
}

console.log('Physical prefixes keep native steering, strikes, hit IDs, route priority, late decisions and recovery.');
