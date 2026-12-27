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
    assert(g.tape().rules.startsWith('[6,'));
    if (['rising','falling','drive','briar','thunder','tide'].includes(row.id))
      assert(hits(g).some(e=>e.routeId===id),'default encounter miss · '+row.id);
    replay(g);layouts++;
  }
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
  wait(g,()=>!g.state.practiceCast);
  if (mark) assert(hits(g).some(e=>e.targetId===mark && e.outcomeId===row.id));
  assert(!routes(g).length);
  g.configure({mode:'growth'});
  assert(!g.gate(row.id).ok && !g.press(2));
  assert(!g.config.story && !g.config.awakened);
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
  wait(g,()=>g.state.sequence?.t===m.contact);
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
  assert.equal(g.state.sequence.targetId,mark);
  assert(g.state.sequence.impactAt<80);g.step(36);
  assert(g.state.targets[0].x>512);replay(g);
}

// Only signatures for the enrolled slots and their available combos enter a
// v6 take. A pure physical attempt keeps v4. Validate mid-attempt swaps too.
{
  const g=make(['jump','attack','dash']);
  assert(g.tape().rules.startsWith('[4,'));
  g.configure({slots:['jump','orb','dash']});keys(g,['dash','orb','jump']);g.step(44);
  const tape=g.tape();
  assert.deepEqual(Object.keys(tape.skills).sort(),['orb','skill.rising']);
  const bad=structuredClone(tape);bad.skills.orb='stale';assert.throws(()=>A.validateTape(bad));
  for (const id of ['rising','orb','briar']) {
    const track=A.sequence.studyFor(id),before=track.contact;
    try {
      track.contact++;
      if (id==='briar') replay(g);else assert.throws(()=>A.validateTape(tape));
    } finally {track.contact=before;}
  }
  g.configure({slots:['dash','jump','orb']});assert(!g.state.practiceCast);replay(g);
}

// Imported public takes preserve their own fire weights, guided route table
// and skill signatures, including acquired fire outside the equipped slots.
for (const slots of [['dash','attack','jump'],['orb','jump','attack'],['dash','attack','fire']]) {
  for (const guided of [false,true]) {
    const settings={mode:'growth',guided,tier:5,story:true,awakened:true,fire:true,mastery:90,slots};
    const tape=A.create({config:settings}).tape();
    const base=A.create({config:{guided,tier:5,slots:slots.includes('fire')?['dash','attack','jump']:slots}});
    tape.rules=base.tape().rules;
    delete tape.config.fireChoice;
    delete tape.config.weights.blaze;
    delete tape.config.weights.wheel;
    tape.config.weights.spray=87;
    tape.commands=[{at:0,type:'press',slot:2},{at:13,type:'press',slot:1}];
    tape.duration=200;
    const g=A.create();
    g.replay(tape);g.step(200);
    assert.deepEqual(g.tape(),tape);
    assert.equal(g.config.weights.spray,87);
    if (slots.includes('fire')) {
      const casts=g.state.events.filter(e=>e.type==='attack_start');
      assert.equal(casts[0].outcomeId,'spray');
      assert.equal(casts[1].routeId,guided?null:'ember');
    }
    replay(g);
  }
}

// v5 practice, learned v6 and local fire v7 can all occur before a mixed
// v8 take. Focus and authored practice may skip world ticks, but the fire
// field must expire on the same input tick in every case.
for (const order of ['focus','learned','practice','learned-first','practice-first']) {
  const first=order.endsWith('-first'), preset=order.startsWith('practice');
  const initial={...A.fireTrial('wheel',true),guided:true,tier:5};
  initial.routes.drive=true;
  if (order==='learned') initial.slots[0]='orb';
  if (first) {
    initial.slots=[preset?'dash':'orb','attack','jump'];
    initial.weights={...A.catalog.policy.weights};
  }
  const g=A.create({config:initial}), s=g.state;
  for (const t of [...s.targets]) g.remove(t.id);
  assert(g.place(445,232));
  if (first) {
    if (preset) { assert(g.practice('briar'));g.step(6);assert(g.practice(null));g.step(10); }
    else { assert(g.press(0));g.step(240); }
    assert.equal(JSON.parse(g.tape().rules)[0],preset?5:6);
    g.configure(A.fireTrial('wheel',true));
  }
  const start=s.clock;
  assert(g.press(2));g.step(145);
  if (order==='practice') assert(g.practice('briar'));
  if (!first) assert(g.press(0));
  g.step(100);
  if (order==='learned') assert.equal(s.practiceCast.id,'orb');
  if (order==='focus') assert(s.clock-s.tick>8);
  const mid=g.tape(), copy=A.create();
  copy.replay(mid);copy.step(mid.duration);
  assert.deepEqual(copy.state,s);
  assert.equal(JSON.parse(mid.rules)[0],order==='focus'?7:8);
  if (order!=='focus') {
    const broken=structuredClone(mid);
    delete broken.skills;
    assert.throws(()=>A.validateTape(broken));
  }
  g.step(199);
  assert.equal(s.swordDamage,80);
  assert.equal(s.wheelFields.length,0);
  assert.deepEqual(s.events.filter(e=>e.type==='wheel_field_tick').map(e=>e.clock-start),
    [144,204,264,324,384,444]);
  const final=g.tape(), restored=A.create();
  restored.replay(final);restored.step(final.duration);
  assert.deepEqual(restored.state,s);
  assert.deepEqual(restored.tape(),final);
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
