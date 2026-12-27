// Run with node Arena/guided-test.cjs. Only public game commands drive the simulation.
'use strict';
const {ok, equal, deepEqual, throws} = require('node:assert/strict');
const {createHash} = require('node:crypto');
for (const file of ['../Lab/stage','./content/tags','./samples/catalog','./content/routes',
  './content/field','./core/logic','./core/world','./core/game']) require(file + '.js');
const A = globalThis.Arena;
const events = (g,type) => g.state.events.filter(e => e.type === type);
const starts = g => events(g,'attack_start');
const ids = g => A.activeRoutes(g.config).map(r => r.id);
const game = (patch={}) => A.create({config:{guided:true,...patch}});
const clone = data => JSON.parse(JSON.stringify(data));
function press(g,keys) {
  for (const key of keys) ok(g.press(key), 'unavailable key ' + key);
}
function open(g) {
  for (let n=0; n<180; n++) {
    const offer = g.offer();
    if (offer) return offer;
    const {tick,stop} = g.state;
    g.step();
    equal(g.state.tick,tick + (stop ? 0 : 1),'unexpected slowdown outside the window');
  }
  throw Error('no offer');
}
function replay(g) {
  const tape = clone(g.tape()), other = A.create();
  other.replay(tape);
  if (tape.duration) other.step(tape.duration+1);
  deepEqual(other.tape(),tape);
  deepEqual(other.state,g.state);
  deepEqual(other.config,g.config);
  deepEqual(other.offer(),g.offer());
}
const routes = [
  {mode:'free',prefix:[0,2],id:'rising',outcome:'uppercut'},
  {mode:'free',prefix:[2,0],id:'falling',outcome:'slam'},
  {mode:'free',prefix:[0],id:'drive',outcome:'punch'},
  {mode:'growth',prefix:[0],id:'drive',outcome:'punch'}
];

// Check both inclusive edges, the actual cast rather than just the advertised
// outcome, the complete outgoing movement and replay from the real city spawn.
let cases = 0;
for (const {mode,prefix,id,outcome} of routes) for (const focus of [true,false])
  for (const slide of [false,true]) for (const last of [false,true]) {
    const weights = {rush:slide ? 0 : 100,slide:slide ? 100 : 0,punch:0,kick:100,sweep:0};
    const g = game({mode,focus,weights}), s = g.state;
    press(g,prefix);
    equal(g.offer(),null);
    const budget = focus && prefix.length===2 ? 72 : 12, initial = open(g);
    deepEqual(initial,{keys:[1],left:budget,total:budget,rate:12/budget});
    initial.keys.length = 0;
    deepEqual(g.offer().keys,[1],'offer must be detached');
    const join = slide ? 25 : 20;
    equal(s.action.age,id === 'rising' ? 13 : join);
    if (id !== 'drive') {
      equal(s.action.transition.age,id === 'rising' ? join : 13);
      ok(s.player.z > 0);
    }
    const start = s.tick;
    if (last) {
      for (let i=1; i<budget; i++) {
        g.step();
        equal(g.offer().left,budget-i);
        equal(s.tick-start,Math.floor(i*12/budget));
      }
    }
    const {tick,player,action} = s, prior = {...player};
    if (id !== 'rising') equal(action.lastShape.reach,A.outcomeById(action.outcomeId).hit.reach);
    ok(g.press(1));
    equal(g.offer(),null);
    equal(s.queue[0].routeId,id);
    g.step();
    equal(s.tick,tick+1);
    const event = starts(g).at(-1), transition = s.action.transition;
    equal(event.routeId,id);
    equal(event.outcomeId,outcome);
    equal(event.branchId,'branch.' + outcome);
    equal(event.motionId,'motion.' + outcome);
    equal(event.air,id !== 'drive');
    equal(transition.tick,tick);
    equal(transition.age,action.age);
    for (const [k,v] of Object.entries(transition.player)) equal(v,prior[k]);
    if (id === 'drive') ok(events(g,'route').at(-1).text.includes('位移接直拳'));
    g.step(150);
    equal(s.player.z,0);
    equal(s.action,null);
    if (id !== 'drive') ok(events(g,'resolved_damage_or_control').some(e => e.routeId === id));
    replay(g);
    cases++;
  }

for (const {mode,prefix} of routes) for (const focus of [true,false]) {
  const make = () => { const g = game({mode,focus}); press(g,prefix); return g; };
  const late = make(), offer = open(late);
  const first = late.state.clock;
  late.step(offer.total);
  equal(late.offer(),null);
  const early = make(), buffered = make();
  early.step(first-1);
  for (const g of [buffered,early,late]) {
    equal(g.offer(),null);
    ok(g.press(1));
    equal(g.state.queue.at(-1).routeId,null);
    g.step(200);
    equal(events(g,'route').length,0);
    equal(starts(g).length,prefix.length+1);
    replay(g);
  }
  const wrong = make();
  open(wrong);
  wrong.press(2); // A new jump is blocked while airborne.
  equal(wrong.offer(),null);
  ok(wrong.press(1));
  wrong.step(200);
  equal(events(wrong,'route').length,0);
}

// Expiring a window resumes the original arc. A completed dash cannot be
// borrowed by a later jump even if its old keydown would still fit the gap.
for (const focus of [true,false]) {
  const g = game({focus});
  g.press(2);
  g.step(95);
  equal(g.state.tick,95);
  equal(events(g,'land')[0].clock,95);
  g.reset();
  press(g,[0,2]);
  g.step(240);
  equal(events(g,'land')[0].tick - starts(g)[1].tick,94);
  equal(g.state.player.z,0);
  equal(events(g,'route').length,0);
  replay(g);
}
{
  const g = game({focus:false});
  g.press(0);
  g.step(42);
  equal(g.state.action,null);
  g.press(2);
  g.step(13);
  equal(g.offer(),null);
  ok(g.press(1));
  equal(g.state.queue[0].routeId,null);
}
for (const focus of [true,false]) {
  const g = game({focus,weights:{slide:0}});
  g.press(0);
  g.step(open(g).left-1);
  ok(g.press(2)); // Last ordinary-speed dash frame can still feed a jump.
  open(g);
  ok(g.press(1));
  equal(g.state.queue[0].routeId,'rising');
  replay(g);

  // The last airborne frame has just one physical tick left. At landing,
  // even the overlapping two-key suffix must stay closed.
  for (const missed of [true,false]) {
    g.reset();
    g.press(2);
    g.step(74);
    g.press(0);
    const offer = open(g);
    equal(g.state.player.flight.age,94);
    equal(offer.total,focus ? 6 : 1);
    g.step(offer.left - (missed ? 0 : 1));
    equal(!!g.offer(),!missed);
    ok(g.press(1));
    equal(g.state.queue[0].routeId,missed ? null : 'falling');
    g.step(150);
    equal(g.state.player.z,0);
    replay(g);
  }
}

// Neither a frame observer nor a pause advances the rational world clock.
for (const window of [1,7,13,23,71,72,240]) {
  const g = game({window});
  press(g,[0,2]);
  const offer = open(g), tick = g.state.tick;
  equal(offer.total,window);
  g.step(window-1);
  equal(g.offer().left,1);
  equal(g.state.tick-tick,Math.min(12,window)-1);
  g.pause(true);
  const frozen = structuredClone(g.state);
  g.step(500);
  equal(g.press(1),false);
  deepEqual(g.state,frozen);
  g.pause(false);
  replay(g);
  g.step();
  equal(g.offer(),null);
}
{
  const g = A.create();
  g.configure({guided:true,focus:true});
  press(g,[2,0]);
  open(g);
  g.step(7);
  const tick = g.state.tick;
  g.configure({focus:false});
  equal(g.offer().rate,1);
  equal(g.offer().left,11);
  g.step(3);
  equal(g.state.tick,tick+3);
  g.configure({focus:true});
  equal(g.offer().left,47);
  ok(g.press(1));
  g.step(1);
  equal(g.state.action.routeId,'falling');
  replay(g);
  g.reset();
  equal(g.offer(),null);
  equal(g.state.clock,0);
}

// Restoring a former tier, mode, binding or switch cannot revive the old dash.
for (const [disable,restore] of [
  [{tier:0},{tier:1}],
  [{mode:'growth'},{mode:'free'}],
  [{routes:{drive:false}},{routes:{drive:true}}],
  [{slots:[null,'attack','jump']},{slots:['dash','attack','jump']}],
  [{weights:{rush:0,slide:0}},{weights:{rush:55,slide:45}}]
]) {
  const g = game();
  g.press(0);
  g.step(open(g).left-1);
  equal(g.offer().left,1);
  g.configure(disable);
  g.configure(restore);
  equal(g.offer(),null);
  g.press(1);
  equal(g.state.queue[0].routeId,null);
  replay(g);
}

// Cooldown follows real input time. Use a clear lane to isolate exact ticks.
for (const cooldown of [60,61,120]) {
  const g = game({cooldown,weights:{slide:0}});
  for (const target of g.state.targets.slice()) g.remove(target.id);
  g.press(0);
  open(g);
  g.press(1);
  const committed = g.state.clock;
  g.step(40);
  g.press(0);
  g.step(20);
  equal(g.state.clock-committed,60);
  equal(!!g.offer(),cooldown === 60);
  if (cooldown === 61) { g.step(); ok(g.offer()); }
  g.press(1);
  equal(g.state.queue[0].routeId,cooldown === 120 ? null : 'drive');
  replay(g);
}

const retired = ['breakthrough','flying','vortex','wings','ember','storm'];
for (const mode of ['free','growth']) for (const tier of [0,1,2,3,4,5]) {
  const g = game({mode,tier,routes:Object.fromEntries(retired.map(id => [id,true]))});
  const expected = !tier ? [] : mode === 'growth' ? ['drive'] : ['rising','falling','drive'];
  deepEqual(ids(g),expected);
  deepEqual(A.catalog.routes.filter(r => A.guidedRoute(r,g.config)).map(r => r.id),expected);
  for (const id of retired) ok(!g.config.routes[id] && !g.gate(id).ok);
  if (!tier) {
    g.configure({slots:['dash','attack','fire']});
    equal(g.gate('fire').ok,false);
    equal(g.press(2),false);
    g.press(0);
    g.step(50);
    equal(g.state.action,null);
    equal(g.offer(),null);
  }
  replay(g);
}

// Optional recipes use their own eligible tier, resolved slot and selected outcome.
{
  const extra = {schema:'arena-route/1',id:'test-turn',name:'Turn',description:'Test order',
    trial:false,path:['attack','dash'],outcome:'ram',
    requirements:{tier:2,story:true,awakened:true,proficiency:0,mastery:0}};
  const repeat={...extra,id:'test-repeat',path:['attack','attack','dash'],outcome:'drive',
    requirements:{...extra.requirements,tier:3}};
  A.loadRoutes([extra,{...extra,id:'test-hop',path:['attack','jump'],outcome:'uppercut'},repeat]);
  try {
    const g = game({mode:'growth',story:true,slots:['jump','dash','attack']});
    equal(g.gate(extra.id).ok,false);
    g.configure({tier:2});
    ok(g.gate(extra.id).ok);
    g.press(2);
    deepEqual(open(g).keys,[0,1]);
    equal(g.offer().rate,1);
    g.press(1);
    equal(g.state.queue[0].routeId,extra.id);
    g.step(80);
    replay(g);
    // The same last action and available keys can end a short route or a
    // longer one. Only an accepted, eligible two-attack prefix can slow it.
    for (const enabled of [true,false]) {
      const h=game({mode:'growth',tier:3,story:true,slots:['jump','dash','attack'],
        window:73,weights:{punch:0,kick:100,sweep:0},routes:{[repeat.id]:enabled}});
      for (const target of h.state.targets.slice()) h.remove(target.id);
      press(h,[2]);
      deepEqual(open(h),{keys:[0,1],left:12,total:12,rate:1});
      h.step(11);equal(h.offer().left,1);equal(h.state.tick,h.state.clock);
      press(h,[2]);
      const total=enabled ? 73 : 12;
      deepEqual(open(h),{keys:[0,1],left:total,total,rate:12/total});
      h.step(total-1);
      equal(h.offer().left,1);
      press(h,[1]);
      equal(h.state.queue[0].routeId,enabled ? repeat.id : extra.id);
      h.step(80);
      replay(h);
    }
  } finally { A.loadRoutes([]); }
}

// Independent golden digests from the pre-guidance version 3 engine. Include
// same-tick inputs and the former drive branch to catch unintended migrations.
{
  const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
  const legacy = A.create();
  equal(legacy.config.guided,false);
  equal(legacy.config.focus,true);
  press(legacy,[0,2,1]);
  legacy.step(130);
  legacy.configure({mode:'growth',tier:1,story:true});
  press(legacy,[0,1]);
  legacy.step(90);
  const tape = clone(legacy.tape());
  equal(digest(tape),'b22ac596c1cc13f28e649779806a2fb5de12f2f8bec401877f62d4fee93a8140');
  const g = game();
  g.replay(tape);
  g.step(tape.duration);
  equal(g.config.guided,false);
  equal(digest(g.state.events),'0a0346667bb30e4cc67b2f9ae0bb3f649dc5b5869f0773227ced8c64a146f2ce');
  deepEqual(g.tape(),tape);
  equal(starts(g).at(-1).outcomeId,'drive');
  throws(() => A.validateTape({...tape,commands:[{at:0,type:'configure',patch:{guided:true}}]}));
  throws(() => A.validateTape({...tape,rules:tape.rules.replace('[3,','[4,')}));
  g.configure({guided:true,focus:false});
  equal(JSON.parse(g.tape().rules)[0],10);
  replay(g);
}
console.log('Arena guided passed',cases,'edge replays, timing, misses, cooldowns, tiers, extensions and legacy imports.');
