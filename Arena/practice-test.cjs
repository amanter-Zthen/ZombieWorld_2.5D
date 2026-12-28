// node Arena/practice-test.cjs — street controls, contacts and Canvas calls.
// Uses the actual classic script order. No browser, host or network required.
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const index = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for (const [,src] of index.matchAll(/<script src="([^"]+)"/g)) {
  if (src.startsWith('ui/')) break;
  require(path.join(__dirname,src));
}
const A = globalThis.Arena;
const ids = ['rising','falling','drive','orb','briar','thunder','tide'];
assert.deepEqual(A.practice.list.map(row=>row.id),ids);
for(const row of A.artLibrary.filter(row=>!ids.includes(row.id))){
  assert(!A.practice.find(row.id));
  const game=A.create({config:{guided:true,tier:5}});
  const before=game.tape();
  assert(!game.practice(row.id));
  assert.deepEqual(game.tape(),before);
}
// The old preset commands remain readable in v5 tapes. Ordinary browser
// input, loadouts and automatic recognition are exercised by slot-test.cjs.
const near = (actual,expected) => assert(Math.abs(actual-expected)<1e-6,actual+' vs '+expected);
const events = (g,type) => g.state.events.filter(e=>e.type===type);
const resolved = g => events(g,'resolved_damage_or_control');
function until(g,predicate,max=400) {
  for (let n=0;n<max && !predicate();n++) g.step();
  assert(predicate(),'condition not reached for '+g.state.practiceId+' at '+g.state.clock);
}
function street(id,config={},empty=true,mapId='city-07') {
  const g=A.create({mapId,seed:17,config:{guided:true,tier:4,...config}});
  if (empty) for (const t of g.state.targets.slice()) assert(g.remove(t.id));
  assert(g.practice(id),id);
  return g;
}
function cast(g,keys=A.practice.find(g.state.practiceId).keys) {
  for (const slot of keys) assert(g.press(slot),'slot '+slot);
}
function replay(g) {
  const tape=JSON.parse(JSON.stringify(g.tape())), r=A.create();
  r.replay(tape); r.step(tape.duration);
  assert.deepEqual(r.state,g.state);
  assert.deepEqual(r.config,g.config);
  assert.deepEqual(r.tape(),tape);
}

// Count real geometry operations inside the production draw passes. A bare
// function call, zero layers or an off-street cut cannot pass these checks.
let commands=0;
const stack=[], ctx = new Proxy({globalAlpha:1},{
  get(obj,key) {
    if (key in obj) return obj[key];
    return (...args)=>{
      for (const n of args) if (typeof n==='number') assert(Number.isFinite(n),String(key));
      if (key==='save') stack.push(obj.globalAlpha);
      if (key==='restore') { assert(stack.length); obj.globalAlpha=stack.pop(); }
      if (['fill','stroke','fillRect','drawImage'].includes(key)) commands++;
      if (key==='createRadialGradient'||key==='createLinearGradient') return {addColorStop(){}};
    };
  }
});
const canvas={width:800,height:450,getContext:()=>ctx,ownerDocument:{createElement:()=>({getContext:()=>ctx})}};
let calls={};
function instrument(obj,names) {
  const wrapped={...obj};
  for (const name of names) wrapped[name]=(...args)=>{
    const before=commands, value=obj[name](...args);
    calls[name]=(calls[name]||0)+commands-before;
    return value;
  };
  return wrapped;
}
A.wind=instrument(A.wind,['front','behind']);
A.direction=instrument(A.direction,['draw','studyPass','accents']);
A.performance=instrument(A.performance,['draw','hand']);
A.diveFX=instrument(A.diveFX,['wave','floor','foreground']);
const paint=g=>{ A.draw(canvas,g); assert.equal(stack.length,0); };
const watched = {rising:'front',drive:'accents',falling:'floor',orb:'front',briar:'studyPass',briarbind:'studyPass'};
const contacts={rising:100,falling:82,drive:69,orb:108,briar:62,briarbind:28};
const offsets={rising:95,falling:83,drive:82,orb:0,briar:17,briarbind:-16};
// Every archived kit must still equip, run and round-trip at its own tier.
// The six visual fixtures below also pin exact historical motion samples.
for (const preset of A.practice.list) {
  assert(!preset.error,preset.error);
  const {id,keys,minimum}=preset;
  assert.deepEqual(keys,A.sequence.studyFor(id).inputs.map(([key])=>key-1));
  const game=street(id,{tier:minimum});
  assert.equal(game.state.practiceId,id);
  for (const [index,slot] of keys.entries()) {
    if (index) until(game,()=>game.offer()?.keys.includes(slot),A.sequence.studyFor(id).end+1);
    assert(game.press(slot));
  }
  until(game,()=>game.state.sequence?.id===id,A.sequence.studyFor(id).end+1);
  until(game,()=>!game.state.practiceCast,A.sequence.studyFor(id).end+game.config.window+1);
  assert(game.practice(null));
  replay(game);
}
for (const id of Object.keys(contacts)) {
  const parent=id==='briarbind'?'briar':id, row=A.practice.find(parent), study=A.sequence.studyFor(id);
  assert(!row.error,row.error);
  assert.deepEqual(row.keys,A.sequence.studyFor(parent).inputs.map(([key])=>key-1));
  const g=street(parent,{tier:row.minimum}), s=g.state, p=s.player, map=s.map;
  // Reach an arbitrary point on foot and face west. Neither the standard
  // rehearsal mark nor targets[0] can supply the contact for this shot.
  g.move(0,1); g.step(22); g.move(-1,0); g.step(18); g.move(0,0);
  const x=p.x,y=p.y;
  assert.equal(x,333); assert.equal(y,265);
  assert(g.place(x+110,y+69));
  const target=g.place(x-(id==='briarbind' ? 32 : 110),y);
  assert(target);
  const t=s.targets.find(t=>t.id===target);
  cast(g,id==='briarbind'?[1]:row.keys);
  calls={};
  let maxHeight=0,earlyRelease=false;
  A.direction.apply(id,{effects:[]}); // a private viewer draft cannot hide the street
  for (let n=0;n<study.end+study.hold+4;n++) {
    g.step();
    assert.equal(s.map,map); assert.equal(s.player,p); assert.equal(s.targets.length,2);
    maxHeight=Math.max(maxHeight,p.z);
    if (s.sequence) {
      assert.equal(s.sequence.id,id);
      assert.equal(s.sequence.live,true);
      near(s.sequence.dx,-1);
      near(p.y,y);
      if (s.sequence.t<contacts[id]) assert.equal(s.hits,0);
      if (s.sequence.t===contacts[id]) {
        assert.equal(s.hits,1,id);
        assert.equal(resolved(g)[0].targetId,target);
        assert.equal(s.stop,Math.max(0,study.hold-(n-contacts[id])));
      }
      if (id==='orb' && s.sequence.t===86) {
        const h=A.performance.hand(p,s.sequence);
        near(s.sequence.projectile.x,h.x); near(s.sequence.projectile.y,h.y);
      }
      if (id==='orb' && s.sequence.t===100) {
        assert(s.sequence.projectile.x<x-40);
        assert.equal(s.sequence.projectile.trail.length,12);
      }
      if (id==='falling' && s.sequence.t===89) {
        near(s.sequence.impactX,x-84); near(s.sequence.impactY,y);
      }
    }
    if (!s.sequence && t.control==='bound') {
      earlyRelease=true;
      assert(s.vines?.length);
    }
    if (n%4===0 || s.sequence?.t===contacts[id] || s.sequence?.t===study.peak) paint(g);
  }
  assert.equal(A.direction.read(id).effects.length,0);
  A.direction.apply(id,null);
  assert(calls[watched[id]]>20,id+' missing visible '+watched[id]);
  assert.equal(earlyRelease,id.startsWith('briar'));
  assert.equal(t.control,undefined); assert.equal(s.vines,undefined);
  assert.equal(s.practiceCast,undefined);
  assert.equal(events(g,'mastery_contribution').length,0);
  assert.equal(s.hits,1);
  near(p.x,x-offsets[id]); near(p.z,0);
  if (id==='rising' || id==='falling') assert(maxHeight>=45);
  if (study.response.push) assert(t.x<x-110);
  assert.equal(s.targets[0].reaction,undefined);
  // Below K3 only the preset is enrolled. At K3+ the same body slots sign vault.
  if(row.minimum<3)assert(g.tape().rules.startsWith('[11,'));
  else{
    assert(g.tape().rules.startsWith('[13,'));
    assert.deepEqual(Object.keys(g.tape().skills),['skill.vault']);
  }
  replay(g);
}

// The stock encounter itself is in reach. Also exercise an empty second
// map, a vertical heading, a late change in held movement and full recovery.
for (const id of Object.keys(contacts).filter(id=>id!=='briarbind')) {
  const g=street(id,{},false);
  cast(g);g.step(270);
  assert(g.state.hits>0,id+' must work from the default spawn');
  const miss=street(id,{},true,'open-lane');
  miss.move(0,1);cast(miss);miss.move(-1,0);
  until(miss,()=>!miss.state.practiceCast);
  assert.equal(events(miss,'miss').length,1);
  assert.equal(miss.state.hits,0);
  assert.equal(miss.state.targets.length,0);
  assert(!miss.state.fx.some(f=>f.type==='impact'));
  near(miss.state.player.y,232+offsets[id]);
  miss.step(8); near(miss.state.player.x,198);
  replay(miss);
}

// A locked shot cannot acquire another actor after removal. Check immunity,
// cover, a narrow lateral miss, and the boundary of the close single.
for (const [id,slot] of [['orb',1],['briar',1]]) {
  const distance=id==='orb'?94:31;
  const g=street(id), first=g.place(360+distance,232), second=g.place(360+distance+23,232);
  assert(first && second);
  cast(g,[slot]);until(g,()=>g.state.practiceCast.aim);
  assert.equal(g.state.practiceCast.aim.targetId,first);
  assert(g.remove(first));g.step(170);
  assert.equal(g.state.hits,0);
  const immune=street(id);
  assert(immune.place(360+distance,232,{'tag:invulnerable':1}));
  cast(immune,[slot]);immune.step(220);
  assert.equal(immune.state.hits,0);
  assert.equal(immune.state.targets[0].control,undefined);
  assert(events(immune,'evasion_or_spatial_immune').some(e=>e.immune));
}
for (const [side,hits] of [[15.99,1],[16.01,0]]) {
  const g=street('briar');assert(g.place(390,232+side));cast(g,[1]);g.step(130);
  assert.equal(g.state.hits,hits);
}
{
  const g=street('orb');
  g.move(-1,0);g.step(30);g.move(0,-1);g.step(23);
  assert(g.place(315,110));
  cast(g);g.move(0,0);g.step(100);
  assert(g.state.practiceCast.aim.end.y>=157);g.step(160);
  assert.equal(g.state.hits,0);
  const wall=street('drive');
  wall.move(-1,0);wall.step(195);cast(wall);wall.move(0,0);wall.step(180);
  assert(wall.state.player.x>=wall.state.map.bounds.x+wall.state.player.r);
}

// Last legal prompt, focus-off timing, dropped and wrong keys, independent
// component skills, interrupted landings, cooldown isolation and retries.
for (const focus of [true,false]) {
  const g=street('rising',{focus,window:73});
  cast(g,[0]);
  for (const [index,key] of [1,2].entries()) {
    until(g,()=>g.offer());
    const offer=g.offer(), total=focus && index===1 ? 73 : 12, tick=g.state.tick;
    assert.deepEqual(offer,{keys:[key],left:total,total,rate:12/total});
    g.pause(true); g.step(20); assert.deepEqual(g.offer(),offer); assert(!g.press(key));
    g.pause(false);
    for (let n=1;n<total;n++) {
      g.step();assert.equal(g.offer().left,total-n);
      assert.equal(g.state.tick,tick+Math.floor(n*12/total));
    }
    assert(g.press(key));assert.equal(g.offer(),null);
  }
  g.step(260);assert.equal(events(g,'route').length,1);replay(g);
  const late=street('drive',{focus});
  cast(late,[0]);until(late,()=>late.offer());
  assert.deepEqual(late.offer(),{keys:[1],left:12,total:12,rate:1});
  late.step(late.offer().total);
  assert(!late.offer());cast(late,[1]);late.step(125);
  assert.equal(events(late,'route').length,0);
  assert.equal(events(late,'finish').at(-1).outcomeId,'windpunch');
}
{
  const g=street('rising');cast(g,[0]);assert(!g.press(2));g.step(130);
  assert.equal(events(g,'route').length,0);
  cast(g,[0,1]);g.step(300);
  assert.equal(events(g,'finish').at(-1).outcomeId,'orb');
  assert(g.practice('falling'));cast(g,[0,1]);g.step(180);
  assert(!g.state.player.z && !g.state.sequence);assert.equal(g.state.hits,0);
  cast(g,[2]);g.step(120);assert.equal(events(g,'finish').at(-1).outcomeId,'quake');
  cast(g);g.step(40);assert(g.state.player.z>0);
  assert(g.practice(null));assert(!g.state.player.z && !g.state.sequence && !g.offer());
  g.step();replay(g);
}
{
  const g=street('briar',{cooldown:400},false);cast(g);g.step(120);
  const t=g.state.targets.find(t=>t.control==='bound');
  assert(t); const x=g.state.player.x;
  g.move(-1,0);g.step(9); assert(g.state.player.x<x);assert.equal(t.control,'bound');
  cast(g,[0]);g.step(26);assert.equal(g.offer(),null);
  assert(g.practice(null));assert(!g.state.vines && !t.control && !t.stun);
  replay(g);
}
{
  const g=street('orb');
  assert(!g.practice('briarbind'));assert(!g.practice('thunder'));
  g.reset({keepTargets:true});assert.equal(g.state.practiceId,'orb');
  g.configure({tier:0});assert(!g.state.practiceId && !g.practice('orb'));
  g.configure({mode:'growth',tier:5});assert(!g.practice('drive'));
  const forged=g.tape();forged.commands[0].id='thunder';assert.throws(()=>A.validateTape(forged));
  replay(g);
}

// A tape follows its own street binding, root and linked solo. Changing an
// unrelated move leaves the same recording valid. Exercise real import.
{
  const g=street('rising');
  cast(g);g.step(43);
  const tape=g.tape(), row=tape.commands.find(c=>c.type==='practice');
  assert(row.signature && row.signature.length<24);
  const preset=A.practice.find('rising');
  row.signature=A.practice.signature({...preset,street:['start','jump','orb']});
  assert.throws(()=>A.validateTape(tape));
  for (const id of ['rising','orb','drive']) {
    const study=A.sequence.studyFor(id), original=study.x[1][1];
    try {
      study.x[1][1]+=1;
      if (id==='drive') replay(g);
      else assert.throws(()=>A.validateTape(g.tape()));
    } finally { study.x[1][1]=original; }
  }
  replay(g);
}

console.log('Arena legacy practice passed archived inputs, geometry, VFX, misses, control and replay.');
