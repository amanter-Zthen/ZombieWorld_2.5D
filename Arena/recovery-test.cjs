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
  old.rules=old.rules.replace(/^\[10,/, '[7,').replace(/^\[12,/, '[9,');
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
    assert(g.place(506,232));
    cast(g,id,2);g.step(end+(focus?extra:0));
    assert.equal(s.tick,end);assert(!s.practiceCast && !g.offer());near(s.player.z,0);
    g.move(0,1);assert(press(g,'dash'));g.step(160);
    assert.deepEqual(hits(g).map(e=>e.outcomeId),id==='rising'?['orb']:[]);
    replay(g);
  }
}

// Trial plans and ordinary records can coexist. Remapping and retrying the
// isolated game must not mutate the saved kit, controls or public registry.
function trial(live,id,branch=id) {
  const plan=A.trials.prepare(id,branch);
  assert(plan.ok,plan.errors.join(' / '));
  const session=A.createTrial(live,plan),{game}=session;
  assert.equal(game.library,plan.library);
  assert.equal(A.libraryFor(game.config),plan.library);
  assert.deepEqual(game.config.slots,plan.slots);
  assert.equal(game.config.trialId,id);
  assert.throws(()=>A.validateTape(game.tape()));
  assert.throws(()=>game.replay(live.tape()));
  return session;
}
{
  const live=fresh('rising',{weights:{rush:0,slide:0}}), original=live.tape();
  assert(live.place(480,232));
  const before=live.tape(), session=trial(live,'rising'), g=session.game;
  assert(g.gate('skill.rising').ok);
  assert(!live.gate('skill.rising').ok);
  assert.equal(g.state.targets[0].x,480);
  g.configure({slots:['jump','orb','dash'],focus:true});
  g.reset({keepTargets:true});
  assert.equal(g.config.trialId,'rising');
  assert.deepEqual(g.config.slots,['jump','orb','dash']);
  cast(g,'rising');g.step(70);assert(g.state.sequence.trial);
  session.dispose();session.dispose();
  assert(!g.state.sequence && !g.state.tails && !g.press(0));
  assert.deepEqual(live.tape(),before);
  assert.equal(live.library,L);
  assert(!original.config.trialId);
}
{
  const live=fresh('rising');
  for (const [x,y] of [[470,254],[470,281],[496,161]]) assert(live.place(x,y));
  const {game:g}=trial(live,'rising');
  for (const game of [g,live]) cast(game,'rising');
  g.step(27);live.step(27);
  const strengths=g.state.sequence.pull.targets.map(t=>t.strength);
  assert(strengths.length===3 && strengths[0]>strengths[1] && strengths[1]>strengths[2] && strengths[2]>0);
  assert(!live.state.sequence.pull);
  g.step(145);live.step(145);
  assert.equal(hits(g).length,3);assert.equal(hits(live).length,1);
  assert(g.state.player.x>live.state.player.x);
  replay(live);
}
for (const [id,range,duration] of [['briarbind',90,162],['briar',193,213]]) {
  const live=fresh(id);assert(live.place(360+range,232));
  const {game:g}=trial(live,'briar',id);
  for (const game of [g,live]) cast(game,id);
  const s=g.state,t=s.targets[0];
  for (let i=0;i<100 && !t.control;i++)g.step();
  assert.equal(t.control,'bound');const hit=s.tick;
  g.step(s.stop+duration-1);assert.equal(t.control,'bound');
  assert(s.vines[0].detached);g.step();
  assert.equal(s.tick-hit,duration);assert(!t.control && !t.stun);
  g.step(100);assert(!s.vines);
  live.step(300);assert.equal(live.state.hits,0);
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
  const live=fresh('orb'), {game:g}=trial(live,'rising','orb');
  cast(live,'orb');cast(g,'orb');g.step(128);live.step(128);
  const q=g.state.tails[0].sequence,base=live.state.tails[0].sequence;
  assert(q.projectile.miss && q.projectile.phase==='flight');
  assert.equal(q.projectile.arrival,132);
  assert.equal(base.projectile.phase,'spent');
  assert(q.projectile.x>base.projectile.x+45);
  assert.equal(g.state.hits,0);
}
for (const remove of [true,false]) {
  const {game:g}=trial(fresh('orb'),'rising','orb');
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
  for (const field of ['frontAt','react']) {
    const fn=art[field];
    try {
      art[field]=(...args)=>{
        const result=fn(...args);
        return field==='frontAt' ? (result || 0)+1 : {...result,x:result.x+1};
      };
      assert.throws(()=>A.validateTape(tape));
    } finally { art[field]=fn; }
  }
  A.validateTape(tape);
}
console.log('Arena recovery passed native transfers, steering, delayed contacts, trials, drop paths and replay.');
