// Run with node Arena/slot-test.cjs. Real page order, ordinary slots and
// production controls, no practice preset, rehearsal cut or desktop host.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const page=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for (const [,src] of page.matchAll(/<script src="([^"]+)"/g)) {
  if (src.startsWith('ui/')) break;
  require(path.join(__dirname,src));
}
const A=globalThis.Arena, L=A.skillLibrary, browser=require('./input-test.cjs');
assert.deepEqual(L.errors,[]);
const close=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' vs '+y);
const routes=g=>g.state.events.filter(e=>e.type==='route');
const hits=g=>g.state.events.filter(e=>e.type==='resolved_damage_or_control');
const book=JSON.stringify(A.catalog);
function make(slots,tier=5,patch={},empty=true) {
  const g=A.create({seed:7,config:{guided:true,slots,tier,awakened:false,story:false,...patch}});
  assert.deepEqual(g.config.slots,slots);
  if (empty) for (const t of g.state.targets.slice()) assert(g.remove(t.id));
  return g;
}
function wait(g,fn,limit=900) {
  for (let n=0;n<limit&&!fn();n++) g.step();
  assert(fn(),'timeout at '+g.state.clock+' · '+g.config.slots);
}
function keys(g,path,prompt=false) {
  for (const [step,id] of path.entries()) {
    const slot=g.config.slots.indexOf(id);
    if (step && prompt) {
      wait(g,()=>g.offer()?.keys.includes(slot));
      const offer=g.offer();
      assert(offer.left>0 && offer.left<=offer.total);
      if(step===1)assert.equal(offer.rate,1,'second edge cannot buy focus · '+id);
      if(step===2 && g.config.focus && g.config.window>12)
        assert(offer.rate>0 && offer.rate<1,'missing final decision · '+id);
    }
    assert(g.press(slot),id+' rejected in '+g.config.slots);
    assert(!g.state.practiceId);
  }
}
function replay(g) {
  const copy=A.create(),tape=JSON.parse(JSON.stringify(g.tape()));
  assert(!tape.commands.some(e=>e.type==='practice'));
  copy.replay(tape);copy.step(tape.duration);
  assert.deepEqual(copy.state,g.state);
  assert.deepEqual(copy.config,g.config);
  assert.deepEqual(copy.tape(),tape);
}
const variants=items=>items.length===1?[items]:items.flatMap((v,i)=>
  variants(items.filter((_,j)=>i!==j)).map(rest=>[v,...rest]));
let layouts=0;
for (const row of L.combos) {
  const slots=[...row.path];while(slots.length<3)slots.push(null);
  const id='skill.'+row.id, study=A.sequence.studyFor(row.studyId);
  const staged=A.settings(null,{guided:true,slots,tier:row.tier});
  assert(A.gate(staged,id).ok);
  for (const edit of [{tier:row.tier-1},{mode:'growth'},{slots:[null,...slots.slice(1)]},
    {learnedRoutes:{[row.id]:false}}]) assert(!A.gate(A.settings(staged,edit),id).ok);
  for (const layout of variants(slots)) for (const prompt of [true,false]) {
    const g=make(layout,row.tier,{},false);
    assert(g.gate(id).ok);assert(A.learnedCombos(g.config).includes(row));
    assert(g.config.learnedRoutes[row.id]);
    const before=JSON.stringify(g.config);
    keys(g,row.path,prompt);
    assert.equal(routes(g).at(-1).routeId,id);
    assert.equal(g.state.practiceCast.id,row.studyId);
    assert.equal(g.state.history.at(-1).slot,layout.indexOf(row.path.at(-1)));
    g.step(study.end+80);
    assert(!g.state.practiceCast && !g.state.sequence);
    assert.equal(g.state.player.z,0);
    assert.equal(JSON.stringify(g.config),before);
    assert(!g.state.events.some(e=>e.type==='mastery_contribution'));
    const pursued=prompt && row.path[0]==='attack';
    assert(g.tape().rules.startsWith(pursued?'[20,':'[13,'),row.id+' '+prompt);
    assert(!g.state.trialId && !g.config.trialId && !g.state.practiceId);
    if (['rising','falling','drive','briar','thunder','tide'].includes(row.id))
      assert(hits(g).some(e=>e.routeId===id),'default encounter miss · '+row.id);
    replay(g);layouts++;
  }
}

// Reordered layouts put the second press on key 3 and the third on key 1.
// Pin the authored spans for these six fixtures only. Take the final legal
// edge of each prompt after checking every tick of both types of window.
for (const id of ['rising','falling','drive','briar','thunder','tide']) for (const window of [7,73]) {
  const {path}=L.combo(id);
  const slots=path.length===3 ? [path[2],path[0],path[1]] : [path[1],null,path[0]];
  const g=make(slots,5,{window}), s=g.state;
  keys(g,[path[0]]);
  for (let step=1;step<path.length;step++) {
    wait(g,()=>g.offer());
    assert.equal(s.clock,s.tick,id+' slowed before the final decision');
    const span=Math.min(window,step===2 && id==='tide' ? 10 : 12);
    const total=step===2 ? window : span, tick=s.tick;
    for (let n=0;n<total;n++) {
      if (n) g.step();
      assert.deepEqual(g.offer(),{keys:[slots.indexOf(path[step])],left:total-n,total,rate:span/total});
      assert.equal(s.tick-tick,Math.floor(n*span/total));
      if (s.sequence) assert.equal(s.sequence.worldRate,span/total);
    }
    keys(g,[path[step]]);
    assert.equal(g.offer(),null);
  }
  assert.equal(routes(g).at(-1).routeId,'skill.'+id);
  const tick=s.tick;
  g.step(250);
  assert.equal(s.tick,tick+250,'a consumed decision cannot slow the recovery');
  replay(g);
}

// Every learned component is individually equipable and tier-gated. Keep
// nominal ranges confined to the original fixtures, independent of new rows.
const reach={windpunch:34,quake:36,briarbind:34,orb:98,thunderseed:117,thunderfall:106,tidecall:109};
for (const row of L.abilities) {
  const slots=[null,null,row.id], g=make(slots,row.tier-1);
  assert(!g.gate(row.id).ok && !g.press(2));
  g.configure({tier:row.tier});
  assert(g.gate(row.id).ok);
  assert(g.activeOutcomes().includes(row.id));
  const mark=reach[row.id] && g.place(360+reach[row.id],232);
  keys(g,[row.id]);g.step();
  assert.equal(g.state.sequence.id,row.studyId);
  assert(!g.state.practiceId && !g.state.practiceCast.routeId);
  for (let n=0;g.state.practiceCast && n<900;n++) {
    const {tick,stop}=g.state;
    assert.equal(g.offer(),null);
    g.step();
    assert.equal(g.state.tick,tick+(stop ? 0 : 1),row.id+' only pauses for hit stop');
  }
  assert(!g.state.practiceCast);
  // The cast can finish before the released projectile reaches the target.
  if (g.state.tails) wait(g,()=>!g.state.tails?.length);
  if (mark) assert(hits(g).some(e=>e.targetId===mark && e.outcomeId===row.id));
  assert(!routes(g).length);
  g.configure({mode:'growth'});
  assert(!g.gate(row.id).ok && !g.press(2));
  assert(!g.config.story && !g.config.awakened);
  replay(g);
}

// Use a single mark on the open centerline. Count the admitted strike's
// groups separately from any physical opener, then replay the real hit.
for(const [id,along,groups] of [
  ['reed',64,[1]],['wake',72,[1]],['thorn',88,[1]],['pulse',116,[1]],
  ['kiln',76,[undefined]],['fault',36,[2]],['crag',156,[1,2,3]],['stormorb',100,[1]]
]){
  const row=L.ability(id)||L.combo(id),order=row.path||[id],slots=[...order];
  while(slots.length<3)slots.push(null);
  const g=make(slots,row.tier),p=g.state.player,mark=g.place(p.x+along,p.y);
  assert(mark,id+' target placement');
  keys(g,order,true);
  g.step(A.sequence.studyFor(id).end+80);
  const contacts=hits(g).filter(e=>e.targetId===mark && e.outcomeId===id);
  assert.deepEqual(contacts.map(e=>e.group),groups,id);
  assert(contacts.every(e=>e.routeId===(row.path?'skill.'+id:null)));
  assert(!g.state.practiceCast && !g.state.sequence && !g.state.trialId);
  replay(g);
}

// One dash, two eligible second keys. Disabling a route leaves its ability
// usable. The original physical punch still accepts the ordinary key.
{
  const g=make(['briarbind','dash','windpunch']);
  assert.deepEqual(A.learnedCombos(g.config).map(r=>r.id).sort(),['briar','drive']);
  assert(g.press(1));wait(g,()=>g.offer());
  assert.deepEqual(g.offer().keys.slice().sort(),[0,2]);
  assert(g.press(0));assert.equal(routes(g).at(-1).routeId,'skill.briar');
  g.step(150);g.configure({learnedRoutes:{briar:false}});
  keys(g,['dash']);wait(g,()=>g.offer());
  assert.deepEqual(g.offer().keys,[2]);
  g.configure({learnedRoutes:{briar:true,thunder:false}});
  assert.deepEqual(g.offer().keys,[2]);assert(g.press(2));
  assert.equal(routes(g).at(-1).routeId,'skill.drive');
  g.step(150);keys(g,['briarbind']);assert.equal(g.state.practiceCast.id,'briarbind');
  g.step(90);g.configure({learnedRoutes:{briar:true},slots:['windpunch','attack','dash']});
  keys(g,['dash']);wait(g,()=>g.offer());
  assert.deepEqual(g.offer().keys.slice().sort(),[0,1]);
  assert(g.press(1));assert.equal(g.state.queue[0].routeId,'drive');
  assert.equal(g.state.queue[0].outcomeId,'punch');assert(!g.state.practiceCast);
  g.step(160);replay(g);
}
{
  const g=make(['dash','briarbind','windpunch']);
  keys(g,['dash']);wait(g,()=>g.offer());
  g.configure({learnedRoutes:{drive:false}});
  assert.deepEqual(g.offer().keys,[1]);
  g.configure({learnedRoutes:{drive:true}});
  assert.deepEqual(g.offer().keys,[1]);assert(g.press(1));g.step(80);replay(g);
}

// A retained state is not an input. Two families can occupy the same
// loadout, and an explicit two-key sequence beats the other active guard.
for(const first of ['metalform','cindercoat'])for(const buffered of [false,true]){
  const other=first==='metalform'?'cindercoat':'metalform';
  const expected=other==='metalform'?'metalstrike':'cinderstrike';
  const g=make(['attack',first,other]),s=g.state;
  keys(g,[first]);g.step(61);
  keys(g,[other]);
  if(buffered)assert(g.press(0));
  g.step(61);
  assert(s.saber && s.coat && !s.trialId);
  if(!buffered)assert(g.press(0));
  assert.equal(s.practiceCast.id,expected);
  assert.equal(s.practiceCast.used.length,buffered?2:1);
  assert.equal(g.offer(),null);
  wait(g,()=>!s.practiceCast);
  assert.equal(s.clock,s.tick);
  assert.deepEqual(routes(g).map(e=>e.routeId),['skill.'+expected]);
  g.pause(true);g.configure({slots:[first,'attack',other],learnedRoutes:{[expected]:false}});
  assert(!g.press(1));g.pause(false);
  assert(g.press(1));
  assert.equal(s.practiceCast.id,first==='metalform'?'metalstrike':'cinderstrike');
  g.step(115);assert.equal(s.clock,s.tick);
  g.configure({slots:['dash','attack','jump']});
  assert(!s.saber && !s.coat && !s.saberBreak);
  assert(g.press(1));g.step();assert(s.action && !s.practiceCast);
  replay(g);
}

// An unavailable authored handler gives a usable diagnostic and cannot
// fall through into the generic learned or native collision path.
{
  const original=A.trialDelivery,g=make(['metalform','attack','jump']);
  try{
    A.trialDelivery=undefined;
    assert(!g.gate('metalform').ok && !g.press(0));
    assert.match(g.state.events.at(-1).text,/街区判定.*metalform/);
    assert(!g.state.practiceCast && !g.state.queue.length);
    assert(g.press(1));g.step();assert(g.state.action);
  }finally{A.trialDelivery=original;}
}

// A jump can buffer the step or plant it on any live airborne frame.
// Only a real third key opens focus, with its entire decision window.
for(const age of [0,1,5,6,13,25,49,56,75,94,95]){
  const g=make(['attack','jump','windstepbase'],3,{window:73}),s=g.state;
  const plain=make(['attack','jump',null],3,{window:73});
  for(const game of [g,plain]){
    game.move(1,0);assert(game.press(1));game.step(Math.min(12,age));
    game.move(0,1);game.step(Math.max(0,age-12));
  }
  assert.deepEqual(s.player,plain.state.player);
  assert.equal(s.clock,s.tick);
  if(age===95){
    assert(!A.airStepWindow(s,g.config) && !g.offer() && !g.press(2));
    g.step(70);plain.step(70);assert.deepEqual(s.player,plain.state.player);
    assert(!s.player.z && !s.practiceCast);
  }else{
    const window=A.airStepWindow(s,g.config);
    assert.equal(window.edge,s.action || s.queue[0]);
    assert.equal(window.airborne,age>5);
    if(age)assert.deepEqual(g.offer(),{keys:[2],left:95-age,total:95,rate:1});
    assert(g.press(2));assert(!A.airStepWindow(s,g.config));
    for(const field of ['x','y','z'])close(s.player[field],plain.state.player[field]);
    if(window.airborne){
      const {plant}=s.practiceCast;
      for(const field of ['x','y','z'])close(plant[field],plain.state.player[field]);
    }
    if(age<=5)wait(g,()=>g.offer());
    assert.deepEqual(g.offer(),{keys:[0],left:73,total:73,rate:10/73});
    g.step(72);assert.equal(g.offer().left,1);assert(g.press(0));
    assert.equal(s.practiceCast.id,'windstep');
    assert(!g.offer());
    g.step(200);assert(!s.practiceCast && !s.player.z);
  }
  replay(g);
}
{
  const g=make(['windstepbase','jump',null],3),tape=g.tape(),second=A.arts.windstepbase.second;
  assert.deepEqual(Object.keys(tape.skills),['windstepbase']);
  for(const edit of [{z:second.z.map(([t,z,...d])=>[t,z+1,...d])},
      {end:second.end+1},{recoverAt:second.recoverAt+1}]){
    try{
      A.arts.windstepbase.second={...second,...edit};
      assert.throws(()=>A.validateTape(tape));
    }finally{A.arts.windstepbase.second=second;}
  }
  A.validateTape(tape);
}
// The second rise also works without the attack slot or enabled route.
// Neutral input leaves the ground point stationary until the player steers.
for(const mode of ['no-attack','disabled'])for(const age of [6,50,94]){
  const slots=['jump','windstepbase',mode==='no-attack'?null:'attack'];
  const g=make(slots,3,mode==='disabled'?{learnedRoutes:{windstep:false}}:{}),s=g.state;
  assert(!g.gate('skill.windstep').ok && g.press(0));g.step(age);
  const {x,y,z}=s.player;
  assert(g.offer()?.keys.includes(1) && g.press(1));
  assert(!g.offer() && !g.press(1));
  let peak=z,elapsed=0;
  while(s.practiceCast && elapsed++<250){
    assert(!g.offer());g.step();
    assert.equal(s.tick,s.clock);
    if(elapsed<=18){close(s.player.x,x);close(s.player.y,y);}
    if(elapsed===18)g.move(0,1);
    peak=Math.max(peak,s.player.z);
  }
  assert(!s.practiceCast && !s.player.z && s.player.y>y && !routes(g).length);
  assert(peak>z+30 && (age!==50 || peak>90 && peak<115),'step at jump age '+age+' rose to '+peak);
  replay(g);
}

// An unclaimed physical opener keeps the original motion and displacement.
for (const [body,other] of [['dash','orb'],['jump','quake']]) {
  const slots=body==='dash'?['dash','jump',other]:['jump','dash',other];
  const g=make(slots,5,{focus:false}),base=make([slots[0],slots[1],null],5,{focus:false});
  for (const game of [g,base]) {game.move(-1,0);game.press(0);game.step(110);}
  assert.deepEqual(g.state.player,base.state.player);
  assert(!g.state.sequence && !g.state.practiceCast);assert(!routes(g).length);
}
for (const [main,solo] of [['thunder','thunderseed'],['tide','tidecall']]) {
  const row=L.combo(main),g=make(row.path),m=A.sequence.studyFor(solo);
  keys(g,[solo]);wait(g,()=>g.offer());
  g.step(g.offer().total);
  assert(!g.offer());assert.equal(g.state.sequence.id,solo);
  wait(g,()=>g.state.sequence?.t===m.contact ||
    g.state.tails?.some(t=>t.sequence.id===solo && t.sequence.t===m.contact));
  assert(!routes(g).length);g.step(200);
  keys(g,row.path.slice(0,2));wait(g,()=>g.offer());
  assert.equal(g.offer().total,72);
  close(g.offer().rate,(main==='tide'?10:12)/72);
  g.pause(true);const tick=g.state.tick;g.step(80);assert.equal(g.state.tick,tick);
  g.pause(false);g.step(100);
  assert(!g.state.sequence && !g.state.player.z && !routes(g).length);
  replay(g);
}
{
  const g=make(['orb','jump','dash']);
  keys(g,['dash','orb']);wait(g,()=>g.offer());
  g.step(g.offer().total);assert.equal(g.state.sequence.id,'orb');
  wait(g,()=>g.state.sequence?.t===86);
  const hand=A.performance.hand(g.state.player,g.state.sequence);
  close(g.state.sequence.projectile.x,hand.x);close(g.state.sequence.projectile.y,hand.y);
  assert(!routes(g).length);replay(g);
}

// A missing, disabled or interrupted third step cannot leave a slow clock.
{
  const path=L.combo('thunder').path;
  for (const edit of [{slots:[path[0],path[1],null]},{learnedRoutes:{thunder:false}}]) {
    const g=make(edit.slots || path,5,edit);
    keys(g,[path[0]]);
    for (let n=0;n<180;n++) {assert.equal(g.offer(),null);g.step();}
    assert.equal(g.state.tick,180);
    replay(g);
  }
  for (const edit of [{learnedRoutes:{thunder:false}},{tier:4},{focus:false}]) {
    const g=make(path,5,{window:73});
    keys(g,path.slice(0,2));wait(g,()=>g.offer());
    assert.equal(g.offer().rate,12/73);
    g.step(7);g.configure(edit);
    if (edit.focus===false) assert.deepEqual(g.offer(),{keys:[2],left:11,total:12,rate:1});
    else assert.equal(g.offer(),null);
    const tick=g.state.tick;
    g.step(40);
    assert.equal(g.state.tick,tick+40);
    replay(g);
  }
}

// Canvas geometry in both production passes on off-axis, relocated actors.
// Empty scenes must still have an effect and no fabricated contact.
let ink=0;
const stack=[],ctx=new Proxy({globalAlpha:1},{get(o,k){
  if(k in o)return o[k];
  return (...args)=>{
    for(const n of args) if(typeof n==='number')assert(Number.isFinite(n),String(k));
    if(k==='save')stack.push(o.globalAlpha);
    if(k==='restore'){assert(stack.length);o.globalAlpha=stack.pop();}
    if(k==='stroke'||k==='fill'||k==='fillRect')ink++;
    if(k==='createLinearGradient'||k==='createRadialGradient')return {addColorStop(){}};
  };
}});
const canvas={width:800,height:450,getContext:()=>ctx,ownerDocument:{createElement:()=>({getContext:()=>ctx})}};
const paint=g=>{A.draw(canvas,g);assert(!stack.length);};
const original=A.direction;
let artInk=0;
A.direction={...original,studyPass(...args){const prior=ink;original.studyPass(...args);artInk+=ink-prior;}};
for (const id of ['thunder','thunderseed','thunderfall','tide','tidecall']) {
  const row=L.combo(id)||L.ability(id),path=row.path || [id],g=make(row.path || [null,id,null]);
  g.move(0,1);g.step(21);g.move(-1,0);g.step(23);g.move(0,-1);keys(g,path);g.move(0,0);
  artInk=0;
  const s=g.state,origin={x:s.player.x,y:s.player.y};
  do {
    g.step();const q=s.sequence;
    assert(!s.targets.length && !s.hits);
    if (!q) continue;
    assert.equal(q.originX,origin.x);assert.equal(q.originY,origin.y);
    assert.equal(q.dx,0);assert.equal(q.dy,-1);assert.equal(q.targetId,null);
    if(q.t%24===0 || q.t===q.peak || q.t===q.contact)paint(g);
  } while(s.practiceCast && s.clock<700);
  assert(artInk>20,id+' did not draw');
  assert(!s.practiceCast && !s.player.z && !s.targets.length);
  replay(g);
}
A.direction=original;

// A moving field can catch a later actor. Prior strike anchors stay fixed.
{
  const g=make(['thunderfall','thunderseed','dash']);
  const first=g.place(453,232),late=g.place(569,232),outside=g.place(470,294);
  assert(first&&late&&outside);
  keys(g,L.combo('thunder').path);g.step(150);
  const s=g.state, t=s.targets[0], pin={...s.sequence.strikes[0]};
  assert.equal(pin.targetId,first);assert.equal(pin.at,104);
  assert(t.control && t.z>10 && t.stun>0 && t.x>453);
  assert(!s.sequence.confirmedTargets.includes(late));paint(g);
  g.configure({focus:false,learnedRoutes:{briar:false}});
  assert(s.practiceCast);wait(g,()=>s.sequence?.confirmedTargets.includes(late));
  assert.deepEqual(s.sequence.strikes[0],pin);
  assert(!s.sequence.confirmedTargets.includes(outside));paint(g);replay(g);
  g.configure({learnedRoutes:{thunder:false}});
  assert(!s.sequence && !s.practiceCast);assert(s.targets.every(actor=>!actor.control));
  g.step(24);assert(s.targets.every(actor=>actor.z===0));replay(g);
}
{
  const g=make(['thunderseed','dash','thunderfall']);
  assert(g.place(475,232,{'tag:invulnerable':1}));
  keys(g,L.combo('thunder').path);g.step(270);
  assert.equal(g.state.hits,0);assert(!g.state.targets[0].control);
  g.configure({tier:4});assert(!g.state.practiceCast);replay(g);
  g.reset({keepTargets:true});
  g.move(-1,0);g.step(30);g.move(0,-1);g.step(20);
  const behind=g.place(315,108);assert(behind);
  keys(g,['thunderseed']);g.move(0,0);g.step(61);
  assert(g.state.sequence.endY>=157);assert(!hits(g).some(e=>e.targetId===behind));
  replay(g);
}
{
  const g=make(['tidecall','jump','dash']);
  const mark=g.place(466,232);assert(mark);
  keys(g,['tidecall']);g.step(60);assert(!g.state.hits);
  wait(g,()=>g.state.hits>0);
  const wave=g.state.sequence || g.state.tails.find(t=>t.sequence.id==='tidecall').sequence;
  assert.equal(wave.targetId,mark);
  assert(wave.impactAt<80);g.step(36);
  assert(g.state.targets[0].x>512);replay(g);
}

// Only signatures for the enrolled slots and their available combos enter a
// v13 take. The K3 all-body vault is a learned recipe. K2 remains native.
{
  const g=make(['jump','attack','dash']);
  assert(make(['jump','attack','dash'],2).tape().rules.startsWith('[10,'));
  assert(g.tape().rules.startsWith('[13,'));
  assert.deepEqual(Object.keys(g.tape().skills),['skill.vault']);
  g.configure({slots:['jump','orb','dash']});keys(g,['dash','orb','jump']);g.step(44);
  const tape=g.tape();
  assert.deepEqual(Object.keys(tape.skills).sort(),['orb','skill.rising','skill.vault']);
  const bad=structuredClone(tape);bad.skills.orb='stale';assert.throws(()=>A.validateTape(bad));
  for (const id of ['rising','orb','briar']) {
    const track=A.sequence.studyFor(id),before=track.contact;
    try {
      track.contact++;
      if (id==='briar') replay(g);else assert.throws(()=>A.validateTape(tape));
    } finally {track.contact=before;}
  }
  const active=g.state.practiceCast;
  g.configure({slots:['dash','jump','orb']});
  assert.equal(g.state.practiceCast,active);
  assert.deepEqual(active.used.map(edge=>edge.slot),[0,2,1]);
  replay(g);
  g.configure({slots:['dash','jump',null]});assert(!g.state.practiceCast);replay(g);
}

// Delayed presses and observed poses from the pre-change v4/v5/v6 engine.
// Each second edge is well outside today's ordinary window. Reuse only the
// map/catalog envelope, never ask today's offer when to place an old input.
for (const {version,preset,slots,edges,cue,duration,tick,x,z=0,pose,route} of [
  {version:4,slots:['dash','attack','jump'],edges:[[0,0],[60,1]],cue:20,
    duration:159,tick:125,x:446,route:'drive'},
  {version:5,preset:'rising',slots:['dash','attack','jump'],edges:[[0,0],[65,1],[131,2]],cue:25,
    duration:230,tick:162,x:456.2825,pose:161,route:'practice.rising'},
  {version:6,slots:['dash','thunderfall','thunderseed'],edges:[[0,2],[79,0],[143,1]],cue:39,
    duration:242,tick:174,x:443.6388598313361,z:40.01817453311287,pose:173,route:'skill.thunder'},
  {version:6,slots:['windpunch','dash','jump'],edges:[[0,1],[60,0]],cue:20,
    duration:159,tick:125,x:458,route:'skill.drive'}
]) {
  const seed=make(slots,5,{weights:{slide:0},window:73});
  if (preset) assert(seed.practice(preset));
  const tape=seed.tape(), current=tape.rules;
  assert(current.startsWith('[13,'));
  // A learned all-body route did not exist on native v4/v5 tapes.
  if(version<6)delete tape.skills;
  tape.rules='['+version+current.slice(current.indexOf(','));
  for (const key of Object.keys(tape.skills || {})) tape.skills[key]=A.practice.skillSignature(key,true);
  tape.commands.push(...edges.map(([at,slot])=>({at,type:'press',slot})));
  tape.duration=duration;
  const g=A.create(), second=edges[1][1];
  g.replay(tape);g.step(cue);
  assert.deepEqual(g.offer(),{keys:[second],left:73,total:73,rate:12/73});
  g.step(39);
  assert.equal(g.offer().left,34);assert.equal(g.state.tick,cue+6);
  g.step(duration-g.state.clock);
  assert(!g.state.replaying);
  assert.equal(g.state.tick,tick);close(g.state.player.x,x);close(g.state.player.z,z);
  assert.equal(g.state.sequence?.t,pose);
  assert.deepEqual(routes(g).map(e=>e.routeId),[route]);
  assert.deepEqual(g.tape(),tape);

  // Stopping midway hands control back on the same tape. Its appended
  // commands must still round-trip against the original time base.
  g.replay(tape);g.step(cue+2);g.stopReplay();
  assert.equal(g.offer().left,71);
  g.step(38);assert(g.press(second));g.step(9);
  const resumed=g.tape();
  assert.equal(resumed.rules,tape.rules);
  const copy=A.create();copy.replay(resumed);copy.step(resumed.duration);
  assert.deepEqual(copy.state,g.state);

  // reset() and loading a modern take on the same object both restore 1x.
  g.reset({keepTargets:true});
  assert.equal(g.tape().rules,current);
  assert(g.press(edges[0][1]));g.step(cue);
  const ordinary={keys:[second],left:12,total:12,rate:1};
  assert.deepEqual(g.offer(),ordinary);
  const fresh=g.tape();
  g.replay(tape);g.step(duration);
  g.replay(fresh);g.step(cue);
  assert.deepEqual(g.offer(),ordinary);
  g.step(12);assert.equal(g.state.tick,cue+12);assert.equal(g.offer(),null);
}

// Continuing an older physical or preset recording can introduce its
// first learned key. The appended cast and its subsequent replay agree.
for (const [prior,expected] of [[4,6],[5,6],[7,9],[8,9],[10,13],[11,13]]) {
  const g=make(['dash','jump','attack']),tape=g.tape();
  delete tape.skills;
  tape.rules=tape.rules.replace(/^\[13,/, '['+prior+',');
  g.replay(tape);
  g.configure({slots:['orb','jump','attack']});
  assert(g.press(0));g.step(92);
  assert(g.tape().rules.startsWith('['+expected+','));
  assert.equal(!!g.state.practiceCast.trial,expected===13);
  replay(g);
}

// Exercise the actual desktop key, alternative key and pointer edge handlers.
{
  const {ui,key,get,wait:delay,draw}=browser(),g=ui.game;
  ui.configure({tier:4,slots:['jump','orb','dash']});
  assert.match(get('dock').children[1].title,/掌中孕风/);
  key('KeyD',true,false);delay(50);key('KeyD',false,true);draw();close(g.state.player.x,369);
  key('Digit3');wait(g,()=>g.offer());key('ArrowDown');wait(g,()=>g.offer());
  get('dock').children[0].onpointerdown({button:0,pointerId:13,preventDefault(){}});
  assert.equal(routes(g).at(-1).routeId,'skill.rising');
  assert.equal(g.config.mode,'free');assert(!g.state.practiceId);g.step(220);replay(g);
  ui.configure({tier:3,slots:['dash','jump','tidecall']});
  key('F8');key('Numpad3');key('Digit1');key('Digit2');g.step(124);key('F8');
  assert.equal(routes(g).at(-1).routeId,'skill.tide');assert(g.state.hits>0);replay(g);
}
assert.equal(JSON.stringify(A.catalog),book);
console.log('Arena ordinary slots passed',L.abilities.length,'singles,',L.combos.length,'combos,',layouts,
  'key orders with immediate or prompted input, physical starts, effects, control, misses and replay.');
