// node Arena/tide-test.cjs · manual slot inputs, live water, isolated revision and old takes.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^"]+)"/g),m=>m[1]);
function load(stage=false) {
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for (const src of scripts) {
    if (src.startsWith('ui/')) break;
    vm.runInContext(read(src),ctx,{filename:src});
    // Exercise the pre-admission comparison in memory only.
    if (stage && src==='content/library/approved.js') {
      const water=ctx.Arena.approvedSkills.find(row=>row.id==='tide');
      Object.assign(water,{acceptedRevision:0,pendingRevision:true});
    }
  }
  assert.deepEqual(Array.from(ctx.Arena.skillLibrary.errors),[]);
  return ctx.Arena;
}
const A=load(), B=load(true), order=['tidecall','dash','jump'];
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b);
const hits=g=>Array.from(g.state.events).filter(e=>e.type==='resolved_damage_or_control');
const press=(g,id)=>g.press(g.config.slots.indexOf(id));
const cast=(g,count)=>order.slice(0,count).forEach(id=>assert(press(g,id),id));
function fresh(api=A,config={}) {
  const g=api.create({seed:309,config:{guided:true,mode:'free',tier:3,slots:order,focus:false,...config}});
  for (const t of g.state.targets.slice()) assert(g.remove(t.id));
  assert(!g.state.trialId && !g.state.practiceId);
  return g;
}
function replay(g) {
  const tape=JSON.parse(JSON.stringify(g.tape())),copy=A.create();
  copy.replay(tape);
  copy.step(tape.duration);
  assert.deepEqual(copy.state,g.state);
  assert.deepEqual(copy.config,g.config);
  assert.deepEqual(copy.tape(),g.tape());
}
function mark(g,along,side=0,dx=1,dy=0,tags) {
  const id=g.place(360+dx*along-dy*side,232+dy*along+dx*side,tags);
  assert(id,'bad placement '+[along,side,dx,dy]);
  return id;
}

// K2 solo, K3 drop and full path. Run each against both libraries and pin the
// earlier comparison's missed wave, with the same placements and press clocks.
assert(A.skillLibrary.combo('tide').acceptedRevision>0 && A.skillLibrary.ability('tidecall').acceptedRevision>0);
assert(!A.trials.list().some(row=>row.id==='tide'));
for (const [count,x,y,expected,legacy] of [
  [1,125,0,78,78],[2,125,0,78,0],[3,145,24,102,114],[3,145,32,150,0]
]) {
  const config=count===1?{tier:2}:{};
  const live=fresh(A,config),prior=fresh(B,config);
  const session=B.createTrial(prior,B.trials.prepare('tide',count===1?'tidecall':'tide'));
  try {
    for (const g of [live,prior,session.game]) {
      const id=mark(g,x,y);
      cast(g,count);
      g.step(230);
      const tick=g===prior?legacy:expected;
      assert.deepEqual(hits(g).map(e=>[e.tick,e.targetId]),tick?[[tick,id]]:[]);
      if (g!==prior) assert.equal(hits(g)[0].outcomeId,count===3?'tide':'tidecall');
    }
    replay(live);
    // Frozen v12 skill signatures from the previous ordinary loadout.
    const tape=live.tape(),old=A.create();
    tape.rules=tape.rules.replace(/^\[13,/,'[12,');
    delete tape.skills['skill.breaker'];
    tape.skills.tidecall='5372-c20d67b3';
    if (count!==1) tape.skills['skill.tide']='8215-386b40ac';
    old.replay(tape);old.step(tape.duration);
    assert.deepEqual(hits(old).map(e=>e.tick),legacy?[legacy]:[]);
    near(old.state.player.x,prior.state.player.x);
    assert.deepEqual(old.tape(),tape);
  } finally { session.dispose(); }
}

// The second action is M-0005 from the end of the scoop. Verify every
// displacement sample against a real standalone slide, then steer into a
// different action while the single continues to its original mark.
for (const [dx,dy] of [[1,0],[-1,0],[.96,.28],[-.96,.28]]) {
  const g=fresh(A,{slots:['jump','tidecall','dash']}), s=g.state;
  const dash=fresh(A,{weights:{rush:0,slide:100}});
  const target=mark(g,220,0,dx,dy);
  g.move(dx,dy);dash.move(dx,dy);
  assert(press(g,'tidecall'));g.step(40);
  assert(press(g,'dash'));g.move(-dy,dx);g.step(9);
  const start={...s.player};
  assert(press(dash,'dash'));
  for (let i=1;i<=A.motionById('motion.slide').duration;i++) {
    g.step();dash.step();
    near(s.player.x-start.x,dash.state.player.x-360);
    near(s.player.y-start.y,dash.state.player.y-232);
    assert.equal(s.player.z,0);
    if (i===37) assert(!press(g,'jump'));
  }
  near(Math.hypot(s.player.x-start.x,s.player.y-start.y),88);
  assert(!s.practiceCast && s.tails.length===1 && s.tails[0].sequence.id==='tidecall');
  assert(press(g,'jump'));g.step(170);
  assert.deepEqual(hits(g).map(e=>[e.outcomeId,e.targetId,e.tick]),[['tidecall',target,110]]);
  assert(!s.tails && !s.events.some(e=>e.type==='route'));
  replay(g);
}

// Last legal jump, expiry, early wrong input and reconfiguration while the
// water is already moving. No additional time or input is spent on a fallback.
for (const at of [48,49]) {
  const g=fresh(),s=g.state;
  mark(g,125);
  cast(g,1);g.step(at);
  assert.equal(press(g,'dash'),at===48);
  g.step(140);
  const solo=A.arts.tidecall.study;
  near(s.player.x,at===48?434:360+A.sequence.rootAt(solo,72).x-solo.x[0][1]);
  assert.deepEqual(hits(g).map(e=>[e.tick,e.outcomeId]),[[78,'tidecall']]);
  assert(!s.tails && !s.events.some(e=>e.type==='route'));
  replay(g);
}
for (const action of ['jump','expire','wrong','edit','commitEdit']) for (const focus of [false,true]) {
  const g=fresh(A,{focus,slots:['jump','dash','tidecall']}),s=g.state;
  mark(g,180);
  assert(press(g,'tidecall'));g.step(37);
  assert.equal(g.offer().rate,1);
  assert(press(g,'dash'));g.step(30);
  assert.equal(s.clock,s.tick);
  assert.equal(g.offer().rate,focus?10/72:1);
  assert.deepEqual(Array.from(g.offer().keys),[0]);
  g.pause(true);g.step(15);assert(!press(g,'jump'));assert.equal(s.clock,67);g.pause(false);
  if (action==='wrong') assert(!press(g,'tidecall'));
  else if (action==='edit' || action==='commitEdit') {
    if (action==='commitEdit') assert(press(g,'jump'));
    g.configure({slots:['jump','attack','dash']});
    assert.equal(s.tails.length,1);
    assert.equal(s.tails[0].sequence.id,action==='edit'?'tidecall':'tide');
  }
  else {
    g.step(g.offer().left-(action==='jump'?1:0));
    assert.equal(press(g,'jump'),action==='jump');
  }
  assert(!g.offer());
  g.step(240);
  assert.deepEqual(hits(g).map(e=>[e.outcomeId,e.routeId]),
    action==='jump' || action==='commitEdit'?[['tide','skill.tide']]:[['tidecall',null]]);
  assert(!s.practiceCast && !s.tails && !s.player.z);
  replay(g);
}

// A struck prefix and the final ride share one hit ledger. A newly arriving
// body still meets the current after the first hit, without a second cast.
{
  const g=fresh(), first=mark(g,45,20),last=mark(g,190);
  cast(g,2);g.step(70);assert.equal(hits(g).length,1);
  assert(press(g,'jump'));g.step(200);
  assert.deepEqual(hits(g).map(e=>e.targetId),[first,last]);
  assert.equal(new Set(hits(g).map(e=>e.cast_id)).size,1);
  assert(!g.state.events.some(e=>e.type==='miss'));
  replay(g);
}
for (const dx of [-1,1]) for (const side of [-1,1]) {
  const g=fresh(),s=g.state;
  const close=mark(g,45,side*19,dx), fan=mark(g,145,side*32,dx);
  const far=mark(g,220,0,dx);
  mark(g,145,-side*36,dx);
  mark(g,95,-side*20,dx,0,{'tag:invulnerable':1});
  g.move(dx,0);cast(g,3);g.move(0,0);g.step(170);
  assert.deepEqual(hits(g).map(e=>e.targetId),[close,far,fan]);
  const actor=s.targets.find(t=>t.id===fan);
  assert((actor.x-360)*dx>145 && actor.stun>0);
  assert(hits(g)[0].tick<113 && hits(g).at(-1).tick>113);
  g.step(100);replay(g);
}
for (const dx of [.96,-.96]) {
  const g=fresh(A,{slots:['jump','dash','tidecall']}),dy=.28;
  const ids=[-32,32].map(side=>mark(g,145,side,dx,dy));
  g.move(dx,dy);cast(g,3);g.move(-dx,-dy);
  g.step(149);
  assert.equal(g.state.hits,0);
  g.step();
  assert.deepEqual(hits(g).map(e=>e.targetId),ids);
  assert.equal(g.state.stop,2);
  g.step(165);replay(g);
}
// Sweep across a narrow leading edge between steps, then test a covered
// target, empty water, range cutoff and a target arriving on a spent trail.
{
  const g=fresh();mark(g,73,52);cast(g,3);g.step(72);
  const t=g.state.targets[0];
  A.street.move(g.state,t,0,-104);g.step();
  assert.deepEqual(hits(g).map(e=>e.targetId),[t.id]);
}
{
  const g=fresh();
  mark(g,125);cast(g,3);
  g.state.targets[0].z=37;
  g.step(244);
  assert(!g.state.hits);
}
for (const count of [1,2,3]) for (const test of ['wall','empty','outside','late']) {
  const g=fresh();
  if (test==='wall') {assert(g.place(330,116));g.move(-1,-4);}
  if (test==='outside') mark(g,count===3?245:239);
  cast(g,count);g.move(0,0);g.step(125);
  if (test==='late') mark(g,38);
  g.step(130);
  assert(!g.state.hits && !g.state.tails);
  assert.equal(g.state.events.filter(e=>e.type==='miss').length,1);
  replay(g);
}
// Each shoulder owns a clipped raster span. Redrawing a paused frame must
// produce the same colored pixel runs, even after a neighboring slice.
for (const [dx,dy] of [[1,0],[-1,0],[.6,.8]]) {
  const g=A.create({mapId:'open-lane',seed:7,config:{
    guided:true,mode:'free',tier:2,slots:['dash','attack','tidecall']
  }}),s=g.state;
  for (const t of s.targets.slice()) g.remove(t.id);
  g.move(dx,dy);assert(g.press(2));g.move(0,0);
  function paint() {
    const runs=[],ctx={save(){},restore(){},fillRect(...args){runs.push([this.fillStyle,...args]);}};
    for (const front of [false,true]) A.direction.studyPass(ctx,A.projected(s.player),s,front);
    assert(runs.length);
    return runs;
  }
  for (const t of [55,56,57,58,59,60]) {
    g.step(t+1-s.clock);
    assert.equal(s.sequence.t,t);
    g.pause(true);
    const first=paint();
    g.step(12);
    assert.deepEqual(paint(),first,'paused tidecall at '+t+' facing '+[dx,dy]);
    g.pause(false);
  }
}

// Keep new water geometry in modern replay validation. The older captures
// above continue to use their original frontAt samples.
{
  const tape=fresh().tape(),art=A.arts.tide,original=art.waterAt;
  try {
    art.waterAt=t=>t===113?[]:original(t);
    assert.throws(()=>A.validateTape(tape));
  } finally {art.waterAt=original;}
  A.validateTape(tape);
}
console.log('Arena tide passed solo, slide, ride, moving contacts, landing fans, cover, remap, pause, focus, trial and legacy replay.');
