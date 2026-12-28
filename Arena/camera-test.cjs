// node Arena/camera-test.cjs. Inspect the real street and rehearsal Canvas passes.
'use strict';
const {ok,equal,deepEqual} = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const reduced = {matches:false};
globalThis.matchMedia = () => reduced;
const index = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for (const [,src] of index.matchAll(/<script src="([^"]+)"/g))
  if (!src.startsWith('ui/')) require(path.join(__dirname,src));
const A = globalThis.Arena, near = (a,b) => ok(Math.abs(a-b)<1e-8,a+' vs '+b);

let trace;
const stack = [], ctx = new Proxy({globalAlpha:1, matrix:null}, {
  get(o,key) {
    if (key in o) return o[key];
    return (...args) => {
      if (key==='save') stack.push({globalAlpha:o.globalAlpha,matrix:o.matrix,fillStyle:o.fillStyle});
      if (key==='restore') { ok(stack.length); Object.assign(o,stack.pop()); }
      if (key==='setTransform') { ok(args.every(Number.isFinite)); o.matrix=args; trace.world ??= args; }
      if (key==='createRadialGradient' || key==='createLinearGradient')
        return {args,stops:[],addColorStop(at,color){this.stops.push([at,color]);}};
      if (key==='fillRect' && o.fillStyle?.stops?.[0]?.[1]==='#06152600') {
        deepEqual(args,[0,0,1,1]);
        deepEqual(o.matrix,[canvas.width,0,0,canvas.height,0,0]);
        ok(o.globalAlpha>0 && o.globalAlpha<1);
        equal(++trace.layers,1);
        trace.opacity=o.globalAlpha;
        trace.gradient=o.fillStyle.args;
      }
    };
  }
});
const canvas = {width:1200,height:675,getContext:()=>ctx,ownerDocument:{createElement:()=>({getContext:()=>ctx})}};
function paint(g,options) {
  trace = {layers:0,opacity:0};
  A.draw(canvas,g,options);
  equal(stack.length,0); equal(ctx.globalAlpha,1); equal(ctx.matrix,null);
  const [sx,,,sy,tx,ty] = trace.world;
  trace.zoom = sx/1.5;
  near(sx,sy);
  ok(trace.zoom>=1 && trace.zoom<=1.040001);
  if (trace.layers) {
    const [x,y,r,cx,cy,outer] = trace.gradient;
    ok(x>0 && x<1 && y>0 && y<1 && r>0 && outer>r);
    near(cx,x); near(cy,y);
    near(sx*x*800+tx,x*canvas.width); near(sy*y*450+ty,y*canvas.height);
    near(x*800,g.state.player.x);
    ok(y*450>=30); // Keep a clear area above the projected shoulder at the north curb.
    ok(tx<=0 && ty<=0 && sx*800+tx>=canvas.width && sy*450+ty>=canvas.height);
  } else equal(trace.zoom,1);
  return trace;
}
const street = config => A.create({seed:7,config:{guided:true,tier:5,weights:{slide:0},...config}});
function open(g,key) {
  for (let n=0;n<240 && !g.offer()?.keys.includes(key);n++) g.step();
  ok(g.offer()?.keys.includes(key));
}
function rising(config) {
  const game=street(config);
  ok(game.press(0)); open(game,1);
  equal(game.offer().rate,1);
  equal(paint(game).layers,0);
  ok(game.press(2)); open(game,1);
  return game;
}
const g=rising(), first=paint(g);
g.step(4); const mid=paint(g);
g.step(6); const full=paint(g);
ok(first.zoom>1 && first.zoom<mid.zoom && mid.zoom<full.zoom);
ok(first.opacity<mid.opacity && mid.opacity<full.opacity);
near(full.zoom,1.04);
near(full.gradient[1]*450,g.state.player.y-g.state.player.z-17);
const state=structuredClone(g.state), tape=g.tape();
deepEqual(paint(g),full); deepEqual(g.state,state); deepEqual(g.tape(),tape);
const replay=street();
replay.replay(tape); replay.step(tape.duration);
deepEqual(paint(replay),full);
reduced.matches=true;
equal(paint(g).zoom,1); reduced.matches=false;
equal(paint(g,{debug:true}).layers,0);
globalThis.ArenaUI={game:g,panel:'scene'};
equal(paint(g).layers,0); delete globalThis.ArenaUI;
g.pause(true); equal(paint(g).layers,0);
g.pause(false); deepEqual(paint(g),full);
g.configure({focus:false}); equal(paint(g).layers,0);
g.configure({focus:true}); deepEqual(paint(g),full);
g.reset(); equal(paint(g).layers,0);
for (const config of [{focus:false},{window:12}]) equal(paint(rising(config)).layers,0);

// Drive's ordinary attack cue still works on its last tick in both modes.
for (const mode of ['free','growth']) {
  const game=street({mode,tier:2});
  ok(game.press(0)); open(game,1);
  equal(game.offer().rate,1);
  game.step(game.offer().left-1);
  equal(paint(game).layers,0);
  ok(game.press(1)); game.step();
  equal(game.state.action.routeId,'drive');
  equal(paint(game).layers,0);
}

// At the north curb the existing view projection softens the top of a jump.
const curb=street({slots:['jump','dash','quake']});
curb.move(0,-1); curb.step(200); curb.move(0,0);
ok(curb.press(0)); open(curb,1);
equal(paint(curb).layers,0);
ok(curb.press(1)); open(curb,2); curb.step(12);
equal(paint(curb).layers,1);
ok(curb.state.player.z>0);

// A sparse paint schedule and a per-tick observer see the same release.
for (const exit of ['commit','reject','timeout']) {
  const pair = [0,1].map(()=>rising());
  for (const [i,game] of pair.entries()) {
    paint(game);
    const wait=exit==='timeout'?game.offer().left:18;
    if (i) for (let j=0;j<wait;j++) {game.step();paint(game);}
    else game.step(wait);
    if (exit!=='timeout') equal(game.press(exit==='commit'?1:2),exit==='commit');
    game.step(6);
  }
  const out=paint(pair[0]);
  deepEqual(paint(pair[1]),out);
  ok(out.opacity>0 && out.opacity<full.opacity);
  pair[0].step(18); equal(paint(pair[0]).layers,0);
  if (exit==='timeout') {
    ok(pair[1].press(1)); // Late attack opens a fresh single without the old vignette.
    equal(pair[1].state.history.at(-1).routeId,null);
    equal(paint(pair[1]).layers,0);
  }
}

// Isolate every learned single, including the first inputs of longer paths.
for (const {id} of A.skillLibrary.abilities) {
  const game=street({slots:[null,null,id]});
  ok(game.press(2));
  for (let i=0;i<100;i+=5) {
    game.step(5);
    equal(game.offer(),null);
    equal(paint(game).layers,0);
  }
}

// Reverse the loadout so the final learned input is slot zero. Include
// physical openers, actual learned casts and their different decision spans.
const focused=[];
for (const id of ['rising','falling','drive','briar','thunder','tide']) {
  const {path}=A.skillLibrary.combo(id), slots=[...path].reverse();
  if (slots.length<3) slots.push(null);
  const game=street({slots});
  ok(game.press(slots.indexOf(path[0])));
  for (const [index,ability] of path.slice(1).entries()) {
    const key=slots.indexOf(ability), final=path.length===3 && index===1;
    open(game,key);
    equal(game.offer().rate<1,final);
    equal(paint(game).layers,Number(final));
    game.step(Math.min(12,game.offer().left-1));
    if (final) {
      ok(game.state.practiceCast?.learned && game.state.sequence.live);
      focused.push(id);
    }
    const before=structuredClone(game.state), saved=game.tape();
    equal(paint(game).layers,Number(final));
    deepEqual(game.state,before); deepEqual(game.tape(),saved);
    ok(game.press(key));
  }
  equal(game.state.practiceCast.routeId,'skill.'+id);
  game.step(24); equal(paint(game).layers,0);
}
deepEqual(focused,['rising','falling','thunder','tide']);
const cut=A.sequence.cut('rising');
const sample=cut.frames.find(f=>f.sequence.worldRate<1);
equal(paint({state:sample,config:cut.config,offer(){throw Error('rehearsal requested a street offer');}}).layers,0);
console.log('Arena camera passed physical and learned offers, screen coverage, release, isolation and replay.');
