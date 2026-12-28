// node Arena/terrain-test.cjs. Run the street solver and ordinary physical
// actions directly, independent of the skill library and pending studies.
'use strict';
const assert = require('node:assert/strict');
for (const file of ['../Lab/stage','./content/tags','./samples/catalog','./content/routes',
  './content/field','./core/logic','./core/world','./core/game']) require(file + '.js');
const A = globalThis.Arena, W = A.street;
const near = (n, expected, label) => assert(Math.abs(n - expected) < 1e-7,
  label + ' expected ' + expected + ', got ' + n);
const point = (x,y) => ({x,y});
const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);

function scene(x=210, y=232, mapId='open-lane') {
  const weights = {rush:100, slide:0, punch:0, kick:100, sweep:0};
  const g = A.create({mapId, seed:7, config:{guided:true, focus:false, weights}});
  for (const t of g.state.targets.slice()) assert(g.remove(t.id));
  Object.assign(g.state.player, {x,y});
  return g;
}

const lane = scene().state, city = scene(210,232,'city-07').state;
const edges = {left:[1,0], right:[-1,0], top:[0,1], bottom:[0,-1]};
const low = {cover:'clear-low'}, through = {cover:'through'};
const policies = [undefined, {cover:'solid'}, low, through];

function surface(s, hit, id, normal=edges[id]) {
  assert(hit, 'expected contact with ' + id);
  assert.equal(hit.id, id);
  const prop = s.map.props.find(p => p.id === id);
  assert.equal(hit.kind, prop ? 'prop' : 'boundary');
  assert.equal(hit.propKind, prop?.kind);
  near(Math.hypot(hit.nx,hit.ny), 1, id + ' unit normal');
  if (normal) {
    near(hit.nx, normal[0], id + ' nx');
    near(hit.ny, normal[1], id + ' ny');
  }
}

function contact(s, a, b, id, at, normal, options) {
  const hit = W.trace(s,a,b,options);
  surface(s,hit,id,normal);
  near(hit.x, at.x, id + ' x');
  near(hit.y, at.y, id + ' y');
  near(hit.distance, distance(a,at), id + ' distance');
  near(hit.remaining, distance(at,b), id + ' remaining');
  if (hit.kind === 'boundary' || !distance(a,b)) {
    assert.equal(hit.exitDistance,undefined);
    assert.equal(hit.thickness,undefined);
  }
  return hit;
}

// At y=145 the same ray meets the gate, an eastern crate and finally the
// right edge. Elevation and body radius have no bearing on a world segment.
{
  const a = Object.freeze({x:200, y:145, z:200, r:18});
  const b = Object.freeze({x:800, y:145, z:80});
  const before = structuredClone(lane);
  for (const options of [undefined, {cover:'solid'}])
    contact(lane,a,b,'north-gate',point(360,145),[-1,0],options);
  contact(lane,a,b,'north-east',point(624,145),[-1,0],low);
  contact(lane,a,b,'right',point(764,145),undefined,through);
  contact(lane,point(700,145),a,'north-east',point(660,145),[1,0],low);
  assert.equal(W.trace(lane,a,point(700,145),through),null);
  assert.equal(W.blocked(lane,a,point(450,145)),true);
  assert.equal(W.blocked(lane,point(700,232),point(900,232)),false);
  assert.deepEqual(lane,before);
  contact(city,point(210,332),point(270,332),'city-8',point(225,332),[-1,0]);
  assert.equal(W.trace(city,point(210,332),point(270,332),low),null);
}

// Test entry from both ends of a slanted segment, parallel lines, exact
// endpoints, a single tangent point, and zero-length queries on either side.
{
  const a = point(310,125), b = point(410,165);
  const forward = contact(lane,a,b,'north-gate',point(360,145),[-1,0]);
  const reverse = contact(lane,b,a,'north-gate',point(382.5,154),[0,1]);
  for (const hit of [forward,reverse]) {
    near(hit.thickness,Math.hypot(22.5,9),'oblique thickness');
    near(hit.exitDistance,hit.distance+hit.thickness,'oblique exit');
  }
  contact(lane,point(390,100),point(390,160),'north-gate',point(390,140),[0,-1]);
  contact(lane,point(470,140),point(340,140),'north-gate',point(440,140),[1,0]);
  assert.equal(W.trace(lane,point(470,139.999),point(340,139.999)),null);
  const partial = contact(lane,point(340,147),point(360,147),'north-gate',point(360,147),[-1,0]);
  near(partial.exitDistance,100,'exit beyond query endpoint');
  near(partial.thickness,80,'full gate width');
  const tangent = contact(lane,point(340,160),point(380,120),'north-gate',point(360,140),[-1,0]);
  near(tangent.thickness,0,'tangent');
  contact(lane,point(380,120),point(340,160),'north-gate',point(360,140),[0,-1]);
  for (const p of [point(390,140),point(390,143)]) {
    contact(lane,p,p,'north-gate',p,[0,-1]);
    contact(lane,p,point(390,100),'north-gate',p,[0,-1]);
    assert.equal(W.trace(lane,p,p,low),null);
  }
  assert.equal(W.trace(lane,a,a),null);
}

// The map edge is playable, including motion along it. Once the path exits,
// no height or cover option can reach back into the map from outside.
for (const [id,edge] of Object.entries({
  left:point(36,232), right:point(764,232), top:point(262,46), bottom:point(262,424)
})) {
  const [nx,ny] = edges[id];
  const inner = point(edge.x+50*nx,edge.y+50*ny);
  const outer = point(edge.x-1000*nx,edge.y-1000*ny);
  for (const options of policies) {
    assert.equal(W.trace(lane,inner,edge,options),null);
    assert.equal(W.trace(lane,edge,edge,options),null);
    assert.equal(W.trace(lane,edge,point(edge.x-ny*20,edge.y+nx*20),options),null);
    assert.equal(W.trace(lane,edge,inner,options),null);
    contact(lane,inner,outer,id,edge,undefined,options);
    contact(lane,edge,outer,id,edge,undefined,options);
    for (const end of [inner,outer]) contact(lane,outer,end,id,outer,undefined,options);
  }
}

// Coincident surfaces must resolve deterministically. A validated crate can
// touch the boundary at its corner even when the origin is on open ground.
{
  const s = {map:A.validateMap({...lane.map,targets:[],props:[
    {id:'edge-crate',kind:'crate',x:728,y:232,w:36,h:27}
  ]})};
  const a = point(744,212), end = point(764,232);
  contact(s,a,point(784,252),'right',end);
  contact(s,a,end,'edge-crate',end,[0,-1]);
  contact(lane,point(714,374),point(814,474),'right',point(764,424));
  contact(lane,point(340,120),point(370,150),'north-gate',point(360,140),[-1,0]);
  contact(city,point(278,100),point(278,200),'city-3',point(278,143),[0,-1]);
  const reversed = {map:{...city.map,props:city.map.props.toReversed()}};
  contact(reversed,point(278,100),point(278,200),'city-4',point(278,143),[0,-1]);
}

// Independent copies of the previous sample loops. Both use the existing
// props-only predicate. The delivery loop tests one more pixel for a
// fractional budget and still returns the original fraction in open space.
function clearReach(s, origin, {dx,dy}, reach) {
  const b = s.map.bounds;
  for (let d=1; d<=reach; d++) {
    const p = {x:origin.x+d*dx, y:origin.y+d*dy};
    if (p.x<b.x || p.x>b.x+b.w || p.y<b.y || p.y>b.y+b.h || W.blocked(s,origin,p)) return d-1;
  }
  return reach;
}

function pathLimit(s, o, range) {
  const b = s.map.bounds;
  for (let d=1; d<=Math.ceil(range); d++) {
    const p = {x:o.x+d*o.dx, y:o.y+d*o.dy, z:0};
    if (p.x<b.x || p.y<b.y || p.x>b.x+b.w || p.y>b.y+b.h || W.blocked(s,o,p)) return d-1;
  }
  return range;
}

// A prop touched on an integer sample blocks that pixel. A map edge
// reached at that same sample is legal until the next pixel.
const east = {dx:1, dy:0};
assert.equal(W.limit(lane,point(320,145),east,40),39);
assert.equal(W.limit(lane,point(724,232),east,40),40);
assert.equal(W.limit(lane,point(320.25,145),east,39.875),39.875);
assert.equal(W.limit(lane,point(320.25,145),east,39.875,true),39);

let comparisons = 0;
for (const s of [lane,city]) {
  for (const [x,y] of [[36,232],[764,232],[714,232],[714.25,232],[320,145],[320.25,145],
    [360,140],[440,154],[310,125],[390,100],[278,100],[132,135],[700,145],[207.8,329.6]]) {
    for (const [u,v] of [[1,0],[-1,0],[0,1],[0,-1],[3,4],[-4,-3],[4,-3],[-1,1],[5,2],[2,5]]) {
      const d = Math.hypot(u,v), heading = {dx:u/d,dy:v/d}, origin = {x,y};
      for (const reach of [0,.75,1,8,39.875,40,50.25,73.5,272,800]) {
        const label = JSON.stringify([s.map.id,x,y,u,v,reach]);
        assert.equal(W.limit(s,origin,heading,reach),clearReach(s,origin,heading,reach),label);
        const launch = {...origin,...heading};
        assert.equal(W.limit(s,launch,launch,reach,true),pathLimit(s,launch,reach),label);
        comparisons += 2;
      }
    }
  }
}

// Read contacts from the optional output array. The same move without
// that output must leave an identical body, scene and event history.
function move(s, body, dx, dy) {
  const copy = structuredClone(s), contacts = [];
  const other = body === s.player ? copy.player : copy.targets[s.targets.indexOf(body)];
  W.move(copy,other,dx,dy);
  W.move(s,body,dx,dy,contacts);
  assert.deepEqual(s,copy);
  return contacts;
}

for (const [x,y,z,dx,dy,stopX,stopY,id,normal,mapId] of [
  [300,147,18.99,160,0,352,147,'north-gate',[-1,0]],
  [300,147,19,160,0,460,147],
  [100,130,85,100,0,132,130,'north-west',[-1,0]],
  [205,333,0,60,0,217,333,'city-8',[-1,0],'city-07'],
  [205,333,19,60,0,265,333,null,null,'city-07'],
  [60,220,88,-80,16,44,236,'left'],
  [720,220,88,120,0,756,220,'right'],
  [257,70,88,0,-90,257,54,'top'],
  [257,360,88,0,90,257,416,'bottom'],
  [332,112,0,23,23,360-8*Math.SQRT1_2,140-8*Math.SQRT1_2,'north-gate',[-Math.SQRT1_2,-Math.SQRT1_2]]
]) {
  const s = scene(x,y,mapId).state;
  const p = s.player;
  p.z = z;
  const reports = move(s,p,dx,dy);
  near(p.x,stopX,'resolved x');
  near(p.y,stopY,'resolved y');
  near(p.vx,stopX-x,'actual vx');
  near(p.vy,stopY-y,'actual vy');
  if (id) {
    assert.equal(reports.length,1);
    surface(s,reports[0],id,normal);
  } else assert.deepEqual(reports,[]);
}

// The solver can resolve both faces on the same substep. Flush contact
// alone, moving parallel to a surface and moving away produce no reports.
{
  const s = scene(740,400).state, p = s.player;
  const reports = move(s,p,36,36);
  assert.equal(reports.length,2);
  for (const id of ['right','bottom']) surface(s,reports.find(h => h.id===id),id);
  near(p.x,756,'corner x');
  near(p.y,416,'corner y');
  assert.deepEqual(move(s,p,0,0),[]);
  assert.deepEqual(move(s,p,-15,0),[]);
  assert.deepEqual(move(s,p,0,-10),[]);
}

// Unlike the jumping player, a lifted mannequin still hits low cover.
for (const [x,y,mapId,id,stop] of [
  [320,147,'open-lane','north-gate',350],
  [200,333,'city-07','city-8',215],
  [710,230,'open-lane','right',754]
]) {
  const g = scene(210,232,mapId);
  assert(g.place(x,y));
  const s = g.state, t = s.targets[0];
  t.z = 55;
  const reports = move(s,t,140,0);
  assert.equal(reports.length,1);
  surface(s,reports[0],id,[-1,0]);
  near(t.x,stop,'airborne target');
}

// The path would reach the gate without a body in the way. A collision
// with the mannequin alone must not supply a wall or obstruct the ray.
{
  const g = scene(270,147), s = g.state;
  assert(g.place(320,147));
  assert.deepEqual(move(s,s.player,130,0),[]);
  near(s.player.x,302,'body contact');
  assert.deepEqual(move(s,s.targets[0],-90,0),[]);
  near(s.targets[0].x,320,'reverse body contact');
  assert.equal(W.trace(s,s.player,point(350,147)),null);
  assert.equal(W.blocked(s,s.player,point(350,147)),false);
}

// Three touching mannequins receive the same impulse. The front body
// must vacate its space before the next one can move into it.
{
  const g = scene(), s = g.state, starts = [290,310,330];
  for (const x of starts) assert(g.place(x,232));
  for (const t of s.targets) Object.assign(t,{
    dx:1, dy:0, flash:6, reaction:{age:0,base:0,push:16,span:4,lift:0,hang:0}
  });
  s.fx.push({age:0,duration:1},{age:0,duration:5});
  const ordinary = structuredClone(s), explicit = structuredClone(s), reversed = structuredClone(s);
  const roster = Object.freeze(s.targets), opposite = Object.freeze(reversed.targets.reverse());
  const farFirst = Object.freeze(roster.toReversed());
  for (let age=1; age<=4; age++) {
    W.stepScene(ordinary);
    W.stepScene(explicit,explicit.targets);
    assert.deepEqual(ordinary,explicit);
    if (age===1) near(ordinary.targets[0].x,starts[0],'rear body blocked in roster order');

    W.stepScene(s,farFirst);
    W.stepScene(reversed,opposite);
    assert.equal(s.targets,roster);
    assert.equal(reversed.targets,opposite);
    assert.deepEqual({...s,targets:farFirst},reversed);
    assert.deepEqual(s.fx,[{age,duration:5}]);
    for (const t of roster) {
      assert.equal(t.reaction.age,age);
      assert.equal(t.flash,6-age);
    }
  }
  for (const [i,t] of roster.entries()) near(t.x,starts[i]+16,'full rank travel');
}

// Drive the normal player through the input queue. The two bodies have
// different radii. A real kick launches the target before recoil is clipped.
for (const [x,y,wall] of [[308,147,360],[88,131,140],[712,232,764],[190,232,null]]) {
  for (const action of ['walk','rush','kick']) {
    const g = scene(x,y), s = g.state, p = s.player;
    if (action === 'kick') assert(g.place(x+32,y));
    const target = s.targets[0];
    g.move(1,0);
    if (action !== 'walk') {
      assert(g.press(action === 'rush' ? 0 : 1));
      g.move(0,0);
    }
    let peak = 0;
    for (let i=0; i<60; i++) {
      g.step();
      if (wall) assert(p.x+p.r <= wall+1e-7);
      if (target) {
        peak = Math.max(peak,target.z);
        if (wall) assert(target.x+target.r <= wall+1e-7);
      }
    }
    if (target) {
      assert.equal(s.hits,1);
      assert.equal(s.events.find(e => e.type==='resolved_damage_or_control').outcomeId,'kick');
      assert(peak > 0 && target.z === 0);
      near(target.x,wall ? wall-target.r : x+32+A.outcomeById('kick').hit.push,'kick');
    } else {
      if (action === 'rush') assert(s.events.some(e => e.type==='attack_start' && e.outcomeId==='rush'));
      const travel = action === 'walk' ? 60*A.catalog.policy.stepSpeed : A.motionById('motion.rush').distance;
      near(p.x,wall ? wall-p.r : x+travel,action);
    }
  }
}

// A directed native jump crosses the low barrier. The crate and playable
// bounds still stop the airborne collision circle well before touchdown.
for (const [x,y,dx,dy,end,airMark=end] of [
  [400,99,0,1,99+A.motionById('motion.jump').distance,147],
  [155,82,0,1,114],
  [719,231,1,0,756]
]) {
  const g = scene(x,y), p = g.state.player;
  g.move(dx,dy);
  assert(g.press(2));
  g.move(0,0);
  let reachedInAir = false;
  for (let i=0; i<120; i++) {
    g.step();
    const position = dx ? p.x : p.y;
    assert(position <= end+1e-7);
    if (p.z >= 19 && position >= airMark-1e-7) reachedInAir = true;
  }
  assert(reachedInAir);
  near(dx ? p.x : p.y,end,'jump');
  assert.equal(p.z,0);
}

// Keep a clipped dash reproducible from ordinary recorded input alone.
{
  const g = scene();
  g.move(-1,0);
  g.step(80);
  assert(g.press(0));
  g.move(0,0);
  g.step(40);
  near(g.state.player.x,44,'left edge');
  const tape = g.tape(), other = A.create();
  other.replay(tape);
  other.step(tape.duration);
  assert.deepEqual(other.state,g.state);
  assert.deepEqual(other.tape(),tape);
}

console.log('Terrain traces, movement contacts, ordered reactions, dash, jump, knockback, replay and ' +
  comparisons + ' legacy reach comparisons passed.');
