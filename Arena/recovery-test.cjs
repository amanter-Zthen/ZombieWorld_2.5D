// Run with node Arena/recovery-test.cjs. Same player APIs and script order as the street.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for (const [,src] of html.matchAll(/<script src="([^"]+)"/g)) {
  if (src.startsWith('ui/')) break;
  require(path.join(__dirname,src));
}
const A=globalThis.Arena, L=A.skillLibrary;
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' vs '+y);
const pathOf=id=>L.combo(id)?.path || [id];
const hits=g=>g.state.events.filter(e=>e.type==='resolved_damage_or_control');
const press=(g,id)=>g.press(g.config.slots.indexOf(id));
const cast=(g,id,count)=>pathOf(id).slice(0,count).forEach(key=>assert(press(g,key),id+' / '+key));
function fresh(id,patch={}) {
  const keys=pathOf(id);
  const slots=[...new Set([...keys,'dash','jump','attack'])].slice(0,3);
  const g=A.create({seed:309,config:{tier:5,guided:true,focus:false,slots,weights:{slide:0},...patch}});
  for (const t of g.state.targets.slice()) assert(g.remove(t.id));
  return g;
}
function replay(g) {
  const tape=JSON.parse(JSON.stringify(g.tape())), other=A.create();
  other.replay(tape); other.step(tape.duration);
  assert.deepEqual(other.state,g.state);
  assert.deepEqual(other.tape(),tape);
}

// Prebuffered input clocks on a cleared lane. Probe the last locked frame,
// the first usable one, and idle return versus a real command separately.
const recovery={quake:38,windpunch:50,orb:97,briarbind:57,thunderseed:72,thunderfall:49,
  tidecall:74,rising:150,falling:98,drive:70,briar:65,thunder:507,tide:168};
for (const [id,clock] of Object.entries(recovery)) {
  for (const next of ['move','dash','attack','jump']) {
    const slots=[...new Set([...pathOf(id),next,'dash','jump','attack'])].filter(k=>k!=='move').slice(0,3);
    if (next!=='move' && !slots.includes(next)) continue;
    const g=fresh(id,{slots:slots.reverse()}), s=g.state;
    cast(g,id);
    if (next==='move') g.move(0,1);
    g.step(clock-1);
    assert(s.practiceCast,id);
    if (next!=='move') assert(!press(g,next));
    g.step();
    assert(!s.practiceCast && !s.sequence,id);
    assert.equal(s.player.z,0,id);
    if (next==='move') {
      near(s.player.y,232);
      g.step();assert(s.player.y>232);
    } else {
      assert(s.idleReturn && press(g,next));
      assert(!s.idleReturn);
      g.step();assert(s.action);
    }
    replay(g);
  }
}

// The shared authored handler gives each body back at its own marker.
// Equipment and detached effects may still be present on that frame.
for(const row of [...L.abilities,...L.combos].filter(r=>r.delivery==='authored')){
  const g=fresh(row.id,{tier:row.tier}),s=g.state;
  cast(g,row.id);
  const release=A.trialDelivery.releaseFrame(row.studyId),start=s.practiceCast.t;
  assert(Number.isInteger(release) && start<release);
  g.step(release-start-1);
  assert.equal(s.sequence.t,release-1,row.id);
  assert(!press(g,pathOf(row.id)[0]));
  g.step();
  assert(!s.practiceCast && !s.sequence && !s.player.z,row.id);
  assert(press(g,pathOf(row.id)[0]),row.id+' on first free frame');
  g.step(10);replay(g);
  g.reset();assert(!g.state.saber && !g.state.coat && !g.state.tails && !g.state.practiceCast);
}

// Both delivery handlers must keep the actual flight on a key swap.
// Losing a required move instead hands the current height to gravity.
// Include the original t86 wind and t98 tide reproductions.
for(const [id,t] of Object.entries({windstep:86,tide:98,windstepbase:50,metal:108,cinder:103,
  cinderjump:108,strata:96,rising:119,falling:44,thunder:460,thunderfall:24})){
  const start=()=>{
    const g=fresh(id);cast(g,id);
    for(let n=0;n<550 && g.state.sequence?.t!==t;n++)g.step();
    assert(g.state.sequence?.t===t && g.state.player.z>0,id);
    return g;
  };
  const base=start(),g=start(),s=g.state,castId=s.practiceCast.castId;
  const [a,b,c]=g.config.slots;
  g.pause(true);g.configure({slots:[c,a,b]});g.step(80);
  assert.equal(s.practiceCast.castId,castId);
  assert.deepEqual(s.player,base.state.player);
  g.pause(false);
  for(let n=0;n<300 && base.state.practiceCast;n++){
    base.step();g.step();
    assert.deepEqual(s.player,base.state.player,id+' at '+s.tick);
    assert.equal(s.sequence?.t,base.state.sequence?.t);
  }
  assert(!s.practiceCast && !s.player.z);
  assert(base.tape().rules.startsWith('[13,') && g.tape().rules.startsWith('[14,'));
  replay(g);

  const removed=start(),r=removed.state,p=r.player,origin={...p},clock=r.clock;
  const landed=()=>r.events.filter(e=>e.type==='land').length,prior=landed();
  removed.pause(true);removed.configure({slots:[null,b,c]});removed.step(90);
  assert.equal(r.clock,clock);
  for(const field of ['x','y','z','vx','vy','vz'])near(p[field],origin[field]);
  assert(p.flight && !r.practiceCast && !removed.offer() && !r.sequence);
  removed.pause(false);removed.move(0,1);
  for(let n=0;n<95 && p.z;n++){
    const previous=p.z;removed.step();
    assert(p.z<=previous && previous-p.z<6,id+' discontinuity at '+r.tick);
  }
  assert(!p.flight && !p.z && p.y>origin.y,id+' free landing');
  assert.equal(landed(),prior+1);
  replay(removed);
}

// Buffer during the native dash and during hit stop. Native and learned
// stages can each hit once. Neither the user's press clock nor the slot
// order can skip original travel, duplicate a stage or shorten delivery.
for (const slide of [false,true]) for (const at of [0,6,12,18,20,23,31]) {
  for (const distance of [0,110,129]) {
    const g=fresh('briar',{slots:['jump','briarbind','dash'],focus:true,
      weights:{rush:slide ? 0 : 1,slide:slide ? 1 : 0}});
    if (distance) assert(g.place(360+distance,232));
    g.move(1,0);assert(press(g,'dash'));g.move(0,0);g.step(at);
    assert(press(g,'briarbind'));
    g.step(160);
    if (!distance) near(g.state.player.x-360,slide ? 72 : 62);
    const outcomes=hits(g).map(e=>e.outcomeId);
    assert.equal(outcomes.filter(k=>k==='briar').length,distance ? 1 : 0);
    assert.equal(outcomes.length,new Set(outcomes).size);
    if (!slide && distance===110) assert.deepEqual(outcomes,['rush','briar']);
    replay(g);
  }
}
for (const at of [0,23]) {
  const g=fresh('briar'), s=g.state,p=s.player;
  g.move(-1,0);g.step(20);g.move(0,-1);g.step(18);g.move(-Math.sqrt(5),-2);g.step();
  near(p.y,204);
  assert(g.place(p.x,104));
  g.move(0,-1);assert(press(g,'dash'));g.move(0,0);g.step(at);assert(press(g,'briarbind'));
  for (let i=0;i<80 && !s.sequence?.vine;i++) g.step();
  const {from,to}=s.sequence.vine;
  near(p.y,165);assert(from.y>to.y && to.y>157);
  g.step(130);assert.equal(s.hits,0);replay(g);
}

// A bare jump accepts redirection during flight with the same apex and
// landing tick after equipping a candidate finisher. Historical v7 does not.
for (const slots of [['dash','attack','jump'],['quake','dash','jump']]) {
  const g=fresh('jump',{slots}), s=g.state;
  g.move(1,0);assert(press(g,'jump'));g.step(12);g.move(0,1);g.step(38);
  near(s.player.z,51);assert(s.player.y>256);
  g.step(45);assert.equal(s.player.z,0);assert.equal(s.events.find(e=>e.type==='land').clock,95);
  replay(g);
  const old=g.tape(), r=A.create();
  if(slots.includes('attack')){
    old.rules=old.rules.replace(/^\[13,/, '[7,');
    delete old.skills;
  }else old.rules=old.rules.replace(/^\[13,/, '[9,');
  for (const key of Object.keys(old.skills || {})) old.skills[key]=A.practice.skillSignature(key,true);
  r.replay(old);r.step(old.duration);
  near(r.state.player.x,462);near(r.state.player.y,232);
  assert.deepEqual(r.tape(),old);
}

// Detached deliveries keep time and collision evidence through motion and
// slot edits, both immediately after launch and after natural body release.
for (const [id,range,launch,contact] of [['orb',98,87,109],['tidecall',220,57,110],['thunderfall',288,12,52]]) {
  for (const edit of [false,true]) {
    const g=fresh(id), s=g.state;
    const target=g.place(360+range,232);assert(target);
    cast(g,id);
    g.step(edit ? launch : recovery[id]);
    if (edit) g.configure({slots:['jump','attack','dash']});
    assert(!s.practiceCast);
    const tail=s.tails.find(t=>t.sequence.id===id), origin={...tail.player};
    assert(tail.sequence.live && tail.sequence.detached);
    g.move(0,1);assert(press(g,'dash'));
    g.step(contact-g.state.clock);
    assert.deepEqual(hits(g).map(e=>[e.clock,e.outcomeId,e.targetId]),[[contact,id,target]]);
    assert.deepEqual(tail.player,origin);
    const frozen=tail.sequence.t;
    g.step(s.stop);assert.equal(tail.sequence.t,frozen);
    replay(g);
    g.step(200);assert(!s.tails && s.player.y>232);
    assert.equal(hits(g).length,1);replay(g);
  }
}
for (const removed of [true,false]) {
  const g=fresh('orb'), target=g.place(458,232);
  assert(target && g.place(479,232));cast(g,'orb');g.step(97);
  if (removed) assert(g.remove(target));else assert(g.tag(target,'tag:invulnerable',1));
  g.step(100);assert.equal(g.state.hits,0);
  assert.equal(g.state.events.filter(e=>e.type==='miss').length,1);
  replay(g);
}

// Dropping the third key decelerates or lands without inventing a finish.
// The gathered wind is deliberately released as the independent throw.
for (const [id,end,extra] of [['rising',85,60],['falling',84,60],['thunder',92,60],['tide',88,62]]) {
  for (const focus of [false,true]) {
    const g=fresh(id,{focus}), s=g.state;
    // Place the wave's target beyond the slide, so its two stop ticks
    // start only after the next physical input has already been accepted.
    assert(g.place(id==='tide'?580:506,232));
    cast(g,id,2);g.step(end+(focus?extra:0));
    assert.equal(s.tick,end);assert(!s.practiceCast && !g.offer());near(s.player.z,0);
    g.move(0,1);assert(press(g,'dash'));g.step(160);
    assert.deepEqual(hits(g).map(e=>e.outcomeId),id==='rising'?['orb']:id==='tide'?['tidecall']:[]);
    if(id==='tide')assert.equal(hits(g)[0].tick,110);
    replay(g);
  }
}

// Stage a future comparison in a private script context. Nothing in
// the shipped registry has to stay pending to exercise trial isolation.
{
  const vm=require('node:vm'),ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
    if(src.startsWith('ui/'))break;
    if(src==='content/art-library.js')ctx.Arena.approvedSkills.find(row=>row.id==='rising').pendingRevision=true;
    vm.runInContext(fs.readFileSync(path.join(__dirname,src),'utf8'),ctx,{filename:src,timeout:3000});
  }
  const B=ctx.Arena,plan=B.trials.prepare('rising');
  assert(plan.ok,plan.errors.join(' / '));
  const live=B.create({config:{guided:true,tier:5,slots:plan.slots,weights:{rush:0,slide:0}}});
  for(const t of live.state.targets.slice())assert(live.remove(t.id));
  assert(live.place(480,232));
  const before=live.tape(),session=B.createTrial(live,plan),g=session.game;
  assert.equal(g.library,plan.library);
  assert.equal(B.libraryFor(g.config),plan.library);
  assert.deepEqual(g.config.slots,plan.slots);
  assert.throws(()=>B.validateTape(g.tape()));
  assert.throws(()=>g.replay(live.tape()));
  assert(g.gate('skill.rising').ok);
  assert(!live.gate('skill.rising').ok);
  assert.equal(g.state.targets[0].x,480);
  g.configure({slots:['jump','orb','dash'],focus:true});
  g.reset({keepTargets:true});
  assert.equal(g.config.trialId,'rising');
  assert.deepEqual([...g.config.slots],['jump','orb','dash']);
  cast(g,'rising');g.step(70);assert(g.state.sequence.trial);
  session.dispose();session.dispose();
  assert(!g.state.sequence && !g.state.tails && !g.press(0));
  assert.deepEqual(live.tape(),before);
  assert.equal(live.library,B.skillLibrary);
  assert(!before.config.trialId);
}
// These are the installed v12 signatures. Continue a take at its last
// frame to compare old behavior and today's slots on identical inputs.
function archived(live){
  const signatures={'skill.rising':'394-14b606b9',orb:'268-85bf60fc',
    'skill.briar':'6768-8b3375c8',briarbind:'5020-198c7dc7'};
  const tape=live.tape(),old=A.create();
  assert(tape.rules.startsWith('[13,'));
  tape.rules=tape.rules.replace(/^\[13,/, '[12,');
  for(const key of Object.keys(tape.skills)){
    assert(signatures[key] && signatures[key]!==tape.skills[key]);
    tape.skills[key]=signatures[key];
  }
  old.replay(tape);old.step(tape.duration);
  assert.deepEqual(old.tape(),tape);
  return old;
}
{
  const g=fresh('rising');
  for (const [x,y] of [[470,254],[470,281],[496,161]]) assert(g.place(x,y));
  const old=archived(g);
  for (const game of [g,old]) cast(game,'rising');
  g.step(27);old.step(27);
  const strengths=g.state.sequence.pull.targets.map(t=>t.strength);
  assert(strengths.length===3 && strengths[0]>strengths[1] && strengths[1]>strengths[2] && strengths[2]>0);
  assert(!old.state.sequence.pull);
  g.step(145);old.step(145);
  assert.equal(hits(g).length,3);assert.equal(hits(old).length,1);
  assert(g.state.player.x>old.state.player.x);
  replay(g);replay(old);
  old.reset();assert(old.tape().rules.startsWith('[13,'));
  for(const t of old.state.targets.slice())assert(old.remove(t.id));
  cast(old,'rising');old.step(27);assert(old.state.sequence.pull);
}
for (const [id,range,duration] of [['briarbind',90,162],['briar',193,213]]) {
  const g=fresh(id);assert(g.place(360+range,232));
  const old=archived(g);
  for (const game of [g,old]) cast(game,id);
  const s=g.state,t=s.targets[0];
  for (let i=0;i<100 && !t.control;i++)g.step();
  assert.equal(t.control,'bound');const hit=s.tick;
  g.step(s.stop+duration-1);assert.equal(t.control,'bound');
  assert(s.vines[0].detached);g.step();
  assert.equal(s.tick-hit,duration);assert(!t.control && !t.stun);
  g.step(100);assert(!s.vines);
  old.step(300);assert.equal(old.state.hits,0);
  replay(old);replay(g);
}
{
  const g=fresh('briarbind',{slots:['briarbind','attack','dash']});
  assert(g.place(394,232));cast(g,'briarbind');g.step(60);
  assert(g.state.vines && g.state.targets[0].control==='bound');
  assert(press(g,'dash'));g.step(30);
  assert(!g.state.vines && !g.state.targets[0].control);
  g.step(140);assert(!g.state.vines);replay(g);
}
{
  const g=fresh('orb'),old=archived(g);
  cast(old,'orb');cast(g,'orb');g.step(128);old.step(128);
  const q=g.state.tails[0].sequence,base=old.state.tails[0].sequence;
  assert(q.projectile.miss && q.projectile.phase==='flight');
  assert.equal(q.projectile.arrival,132);
  assert.equal(base.projectile.phase,'spent');
  assert(q.projectile.x>base.projectile.x+45);
  assert.equal(g.state.hits,0);
  replay(old);replay(g);
}
for (const remove of [true,false]) {
  const g=fresh('orb');
  const target=g.place(458,232);
  assert(target && g.place(501,232));
  cast(g,'orb');g.step(97);
  const tail=g.state.tails[0], shot=tail.sequence;
  if (remove) assert(g.remove(target));else assert(g.tag(target,'tag:invulnerable',1));
  g.step(12);
  near(shot.projectile.x,tail.cast.aim.end.x);
  assert(shot.projectile.miss && shot.projectile.arrival===132);
  g.step(23);
  assert(shot.projectile.phase==='flight' && shot.projectile.x>501);
  g.step(40);assert.equal(g.state.hits,0);
}

// New learned signatures ignore visual-only beat edits and detect changes
// in functions which drive actual target movement and wave contact.
{
  const g=fresh('tidecall'),tape=g.tape(), art=A.arts.tidecall, original=art.study.beats[1][0];
  try {
    art.study.beats[1][0]++;
    A.validateTape(tape);
  } finally { art.study.beats[1][0]=original; }
  for (const field of ['frontAt','react','waterAt']) {
    const fn=art[field];
    try {
      art[field]=(...args)=>{
        const result=fn(...args);
        if(field==='waterAt')return result.map(part=>({...part,width:part.width+1}));
        return field==='frontAt' ? (result || 0)+1 : {...result,x:result.x+1};
      };
      assert.throws(()=>A.validateTape(tape));
    } finally { art[field]=fn; }
  }
  A.validateTape(tape);
}
console.log('Arena recovery passed native transfers, steering, delayed contacts, trials, drop paths and replay.');
