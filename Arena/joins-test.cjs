// node Arena/joins-test.cjs — real simulation, BODY-001 rig and canvas commands.
'use strict';
const {ok, equal, deepEqual, notDeepEqual} = require('node:assert/strict');
for (const file of ['../Lab/stage','../Lab/figure','../Kinetics/poses','./content/tags',
  './samples/catalog','./samples/tiers','./samples/builds','./samples/presets','./samples/absorption',
  './content/routes','./content/field','./content/shelf','./samples/joins',
  './core/logic','./core/world','./core/game','./core/view']) require(file + '.js');
const A = globalThis.Arena, J = A.joins, rig = globalThis.MannequinPoses;
const catalog = structuredClone(A.catalog), rigDraw = rig.draw;
const paths = {rising:[0,2], falling:[2,0], drive:[0]};
const finals = {rising:'uppercut', falling:'slam', drive:'punch'};
let seams = 0, image, trace;

// Keep sampling inside the drawing call, including the renderer's live pose
// retiming, projection and transitions. The main actor follows any ghosts.
rig.draw = (c,p,a,t) => {
  image = {q:rig.sampleBody(p,a,t).q, p, a, t};
  rigDraw(c,p,a,t);
};
const stack = [];
const ctx = new Proxy({globalAlpha:1,x:0,y:0}, {
  get(obj,key) {
    if (key in obj) return obj[key];
    return (...args) => {
      for (const n of args) if (typeof n === 'number') ok(Number.isFinite(n),String(key));
      if (key === 'save') stack.push({globalAlpha:obj.globalAlpha,x:obj.x,y:obj.y});
      if (key === 'restore') { ok(stack.length); Object.assign(obj,stack.pop()); }
      if (key === 'translate') { obj.x += args[0]; obj.y += args[1]; }
      if (key === 'createRadialGradient' || key === 'createLinearGradient') return {addColorStop() {}};
      if (key === 'quadraticCurveTo' || key === 'ellipse' || key === 'rotate')
        trace.push([key,obj.globalAlpha,obj.x,obj.y,...args]);
    };
  }
});
const canvas = {width:800,height:450,getContext:() => ctx,
  ownerDocument:{createElement:() => ({getContext:() => ctx})}};
function draw(g) {
  trace = [];
  image = null;
  A.draw(canvas,g);
  equal(stack.length,0);
  ok(image.q.length === 21 && image.q.every(Number.isFinite));
  return {...image,trace};
}
draw(A.create()); // Cache the empty street before comparing frames.

function checkSeam(g,previous) {
  const {player,action} = g.state, current = draw(g);
  deepEqual(current.q,previous.q,'first frame must retain every outgoing rig component');
  equal(current.p.fx,player.fx);
  equal(current.p.fy,player.fy);
  ok(Math.abs(current.p.y - current.p.z - (player.y - player.z)) < 1e-8);
  equal(current.p.x,player.x);
  ok(action.age === 1 && action.transition && !g.state.shape);
  ok(current.a.age < current.a.wind);
  seams++;
}

function prepare(id, slide=false, focus=true) {
  const g = A.create({config:{guided:true,focus,weights:{rush:+!slide,slide:+slide}}});
  for (const target of [...g.state.targets]) g.remove(target.id);
  for (const k of paths[id]) ok(g.press(k));
  let contacts = 0, previous;
  for (let n=0; n<120 && !g.offer(); n++) {
    g.step();
    const {action:a,shape} = g.state;
    if (a.age === 1 && a.transition) checkSeam(g,previous);
    if (shape) contacts++;
    previous = draw(g);
  }
  const offer = g.offer(), slow = focus && paths[id].length === 2;
  ok(offer);
  equal(offer.total,slow ? g.config.window : 12);
  equal(offer.rate,12/offer.total);
  equal(contacts,A.motionById(slide ? 'motion.slide' : 'motion.rush').active);
  return g;
}

function finish(g,id) {
  const previous = draw(g);
  ok(g.press(1));
  g.step();
  equal(g.state.action.routeId,id);
  equal(g.state.action.outcomeId,finals[id]);
  checkSeam(g,previous);
}

for (const id of Object.keys(paths)) {
  const row = J.byId(id), m = A.motionById('motion.' + finals[id]), initial = J.read(id);
  equal(row.approved,false);
  equal(row.status,'sample');
  equal(row.body.at(-1),m.code);
  ok(row.body.every(code => A.catalog.motions.some(move => move.code === code)));
  deepEqual(row.fx.map(f => f.id),initial.effects);
  const edit = J.preview(id,{blend:20,effects:['impact','unknown','impact']});
  deepEqual(edit,{blend:14,effects:['impact']});
  edit.effects.length = 0;
  deepEqual(J.read(id).effects,['impact']);
  deepEqual(J.preview(id,null),initial);
  for (const slide of [false,true]) for (const focus of [false,true]) for (const late of [false,true]) {
    const g = prepare(id,slide,focus), s = g.state;
    if (late) {
      g.step(g.offer().left - 1);
      equal(g.offer().left,1);
      g.move(-1,0);
    }
    finish(g,id);
    const keys = J.keyframes(m.id);
    for (let age=1; age<=keys.last+1; age++) {
      if (age > 1) g.step();
      const {a,q} = draw(g), active = age >= keys.first && age <= keys.last;
      equal(!!s.shape,active);
      equal(a.age >= a.wind && a.age < a.wind + a.active,active);
      if (age === 3 || age === keys.first) {
        J.preview(id,{blend:3});
        const quick = draw(g);
        J.preview(id,{blend:14});
        const long = draw(g);
        if (age === 3) notDeepEqual(quick.q,long.q);
        else {
          deepEqual(quick.q,q);
          deepEqual(long.q,q);
          equal(long.a.transition,undefined);
          ok(Math.abs(long.p.fx - (late ? -1 : 1)) < 1e-8);
          if (id === 'falling') ok(s.player.z === 0 && s.player.recover && q[11] < 4 && q[14] < 4);
          if (id === 'rising') ok(s.player.z > 0 && s.player.vz > 0);
          if (id === 'drive') ok(!s.player.z && q[10] > 25);
        }
        J.preview(id,null);
      }
    }
    ok(!s.hits && s.fx.every(f => f.type !== 'impact'),'a miss must never emit hit sparks');
  }
}

// A moving dive must leave the old dash in place. Delaying the press spends
// part of the same lifetime. A late press never resurrects an expired stroke.
for (const delay of [0,3,9]) {
  const g = prepare('falling',false,false);
  g.step(delay);
  const {x,y,z} = g.state.action.lastShape;
  finish(g,'falling');
  for (let t=1; t<=J.fade; t++) {
    if (t > 1) g.step();
    const full = draw(g), age = t + delay;
    const tail = full.trace.find(([op,alpha,tx,ty]) => op === 'quadraticCurveTo' &&
      tx === x && ty === y - z - 18 && alpha === 1 - age/J.fade);
    equal(!!tail,age < J.fade);
    J.preview('falling',{effects:[]});
    const stripped = draw(g);
    deepEqual(stripped.q,full.q);
    if (age < J.fade) notDeepEqual(stripped.trace,full.trace);
    else deepEqual(stripped.trace,full.trace);
    J.preview('falling',null);
  }
}

for (const id of Object.keys(paths)) {
  const g = prepare(id), s = g.state;
  ok(g.place(s.player.x+36,s.player.y));
  finish(g,id);
  g.step(A.motionById(s.action.motionId).wind);
  ok(s.stop && s.shape && s.fx.some(f => f.type === 'impact' && f.routeId === id));
  const state = structuredClone(s), tape = g.tape(), full = draw(g);
  deepEqual(draw({state}).trace,full.trace,'a review snapshot needs no live game methods');
  const show = effects => { J.preview(id,{effects}); return draw(g); };
  const bare = show([]);
  for (const effect of ['strike','impact']) {
    const one = show([effect]);
    notDeepEqual(one.trace,bare.trace);
    notDeepEqual(one.trace,full.trace);
    deepEqual(one.q,full.q);
  }
  if (id === 'falling') notDeepEqual(show(['land']).trace,bare.trace);
  deepEqual(s,state);
  deepEqual(g.tape(),tape);
  J.preview(id,null);
  g.step(s.stop);
  deepEqual(draw(g).trace,full.trace);
  g.pause(true); g.step(10); g.pause(false);
  deepEqual(draw(g).trace,full.trace);
  // Let a new action begin while the punch spark or uppercut flight is live.
  if (id !== 'falling') {
    ok(g.press(1));
    g.step(id === 'drive' ? 10 : 37);
    equal(s.action.routeId,null);
    const layer = id === 'drive' ? 'impact' : 'land';
    ok(s.fx.some(f => f.type === layer && f.routeId === id));
    notDeepEqual(show([layer]).trace,show([]).trace);
    if (id === 'drive') notDeepEqual(show(['strike']).trace,show([]).trace);
    J.preview(id,null);
  }
  const replay = A.create();
  replay.replay(g.tape());
  replay.step(s.clock);
  deepEqual(replay.state,s);
  deepEqual(draw(replay).trace,draw(g).trace);
}

const immune = prepare('drive');
ok(immune.place(immune.state.player.x + 36,immune.state.player.y,{'tag:invulnerable':1}));
finish(immune,'drive');
immune.step(A.motionById('motion.punch').wind);
ok(immune.state.fx.some(f => f.type === 'immune'));
ok(!immune.state.hits && !immune.state.fx.some(f => f.type === 'impact'));
J.preview('drive',{effects:[]});
const shield = draw(immune);
J.preview('drive',{effects:['impact']});
deepEqual(draw(immune).trace,shield.trace);
J.preview('drive',null);

// Bare-module hosts and rules-v3 playback retain the original drawing path.
const legacy = A.create({config:{routes:{drive:true},weights:{rush:100,slide:0}}});
legacy.press(0); legacy.press(1); legacy.step(12);
equal(legacy.state.action.outcomeId,'drive');
const original = draw(legacy);
J.preview('drive',{blend:14,effects:[]});
deepEqual(draw(legacy),original);
delete A.joins;
deepEqual(draw(legacy),original);
ok(draw(immune).q.every(Number.isFinite));
A.joins = J;
J.preview('drive',null);
deepEqual(A.catalog,catalog);

// Native movement, including a north-facing strike's palm opening, must
// meet the incoming rig at weight one. Draw a single solid head throughout.
require('./samples/performance.js');
const P=A.performance;
for(const [x,y] of [[1,0],[-1,0],[0,-1],[.6,.8]]){
  const g=A.create({config:{guided:true,weights:{punch:100,kick:0,sweep:0}}});
  g.move(x,y);g.step(16);ok(g.press(1));g.step(8);
  const {player,action,tick}=g.state;
  const native=draw(g).trace;
  const q={id:'rising',t:44,live:true,dx:x,dy:y,worldTick:tick,bridge:{action,player,tick,weight:1}};
  const h=P.hand(player,q);
  ok(native.some(([op,,tx,ty,u,v,r])=>op==='ellipse' && (r===3.4 || r===4.4) &&
    Math.hypot(tx+u-h.x,ty+v-h.y)<1e-7),'native hand and bridge must coincide');
  for(const weight of [1,.75,.5,.25,0]){
    q.bridge.weight=weight;trace=[];
    P.draw(ctx,player,q);
    equal(trace.filter(([op,alpha,,,,,r])=>op==='ellipse' && alpha===1 && r===7.2).length,1);
    const hand=P.hand(player,q);
    ok(trace.some(([op,,tx,ty,u,v,r])=>op==='ellipse' && r===3.4 &&
      Math.hypot(tx+u-hand.x,ty+v-hand.y)<1e-7));
  }
  equal(stack.length,0);
}
rig.draw = rigDraw;
console.log('Arena joins passed ' + seams + ' BODY-001 seams, four native handoffs, contact, cue, replay and legacy checks.');
