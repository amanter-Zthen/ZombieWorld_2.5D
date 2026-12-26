// Run with node Arena/input-test.cjs. Drive the real UI handlers between controlled frames.
'use strict';
const {equal,deepEqual,ok,match} = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
for (const file of ['../Lab/stage','./content/tags','./samples/catalog','./samples/tiers','./samples/builds',
  './samples/presets','./content/routes','./content/field','./core/logic','./core/world','./core/game'])
  require(file+'.js');
const A = globalThis.Arena;
const scripts = ['icons','recipes','tiers','skills','records','arena'].map(name => {
  const filename = path.join(__dirname,'ui',name+'.js');
  return new vm.Script(fs.readFileSync(filename,'utf8'),{filename});
});

function browser(storage = new Map()) {
  let now = 100, frame;
  const nodes = new Map();
  const listen = function(type,fn) { this['on'+type] = fn; };
  function element(id) {
    const node = {id,dataset:{},style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
      addEventListener:listen,children:[],append(child){this.children.push(child);},replaceChildren(){this.children=[];},
      querySelector:get,querySelectorAll(){return this.children;},setAttribute(){},insertAdjacentHTML(){},
      contains:()=>false,matches:()=>false,focus(){},showModal(){this.open=true;},close(){this.open=false;},setPointerCapture(){},
      clientWidth:800,clientHeight:450,getBoundingClientRect:()=>({width:800,height:450,left:0,top:0}),
      getContext:()=>({drawImage(){}})};
    node.firstElementChild = {parentNode:node,style:{},querySelector:get,querySelectorAll:()=>[]};
    return node;
  }
  function get(id) {
    if (!nodes.has(id)) nodes.set(id,element(id));
    return nodes.get(id);
  }
  const window = {addEventListener:listen,ArenaIcon:()=>'',clearTimeout(){},setTimeout(){},
    Arena:{...A,draw(){},shelf:{title:'Samples'},
      buildPanel:{create:()=>({buildFor:tier=>A.builds.defaults(tier),render(){},close(){}})}}};
  const context = vm.createContext({window,performance:{now:()=>now},requestAnimationFrame:fn=>frame=fn,
    matchMedia:()=>({matches:false}),ResizeObserver:class {observe(){}},
    document:{getElementById:get,createElement:()=>element(''),addEventListener:listen,activeElement:get('stage')},
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}});
  for (const script of scripts) script.runInContext(context);
  function key(code,down=true,up=true) {
    if (down) window.onkeydown({code,target:get('stage'),preventDefault(){}});
    if (up) window.onkeyup({code});
  }
  return {ui:window.ArenaUI,window,get,key,storage,wait(ms){now+=ms;},draw(lag=0){frame(now-lag);}};
}

// Reuse the same real device handlers and deterministic frame clock for street practice.
if (require.main !== module) { module.exports = browser; return; }

// A 50 ms hold always moves for six ticks. Include a split at a fractional tick,
// a frame immediately before release and a stale frame delivered after release.
for (const device of ['keyboard','pad','street']) for (const split of [0,20,50]) {
  const {ui,window,get,key,wait,draw} = browser(), g = ui.game, start = g.state.player.x;
  const surface = get(device==='pad'?'movePad':'stage');
  const pointer = {currentTarget:surface,button:0,pointerId:7,clientX:420,clientY:225,preventDefault(){}};
  if (device==='street') surface.onpointerdown({...pointer,clientX:400});
  wait(25);
  if (device==='keyboard') key('KeyD',true,false);
  else if (device==='pad') surface.onpointerdown(pointer);
  else surface.onpointermove(pointer);
  if (split) { wait(split); draw(); }
  wait(50-split);
  if (device==='keyboard') key('KeyD',false,true);
  else if (device==='pad') window.onpointerup(pointer);
  else window.onpointercancel(pointer);
  draw(10);
  wait(25); draw();
  equal(g.state.clock,12);
  equal(g.state.player.x-start,9);
  deepEqual(g.tape().commands,[{at:3,type:'move',x:1,y:0},{at:9,type:'move',x:0,y:0}]);
}

{
  const {ui,key,wait,draw} = browser(), g = ui.game;
  ui.configure({slots:['dash','attack',null],weights:{slide:0}});
  ui.reset(); key('Digit1');
  for (let n=0;n<60 && !g.offer();n++) g.step();
  const offer = g.offer(), before = g.tape();
  ok(offer);
  key('Space'); key('Digit3'); wait(50); draw();
  deepEqual(g.tape(),before);
  deepEqual(g.offer(),offer);
  key('Space'); key('Digit3');
  equal(ui.panel,'skills');
  equal(g.offer(),null);
  equal(g.state.action.abilityId,'dash');
  key('Digit2');
  equal(g.state.queue[0].routeId,null);
  deepEqual(g.tape().commands.map(c=>c.slot),[0,2,1]);
  const replay = A.create();
  replay.replay(g.tape()); replay.step(g.state.clock);
  deepEqual(replay.state,g.state);
  ui.switchMode('growth'); ui.reset(); key('Digit1');
  for (let n=0;n<60 && !g.offer();n++) g.step();
  key('Digit2');
  equal(g.state.queue[0].routeId,'drive');
}

// A rejected edge preserves queued actions and the legacy matching policy.
for (const guided of [true,false]) {
  const {ui,key} = browser(), g = ui.game;
  g.configure({guided,slots:['dash','attack',null],routes:{drive:true}});
  key('Digit1'); key('Digit3'); key('Digit2');
  deepEqual(g.state.queue.map(e=>e.abilityId),['dash','attack']);
  equal(g.state.queue[1].routeId,guided?null:'drive');
}

{
  const {ui,key,wait,draw,get} = browser(), live = ui.game;
  key('F8'); key('Digit2'); key('F8');
  ui.open('records'); get('#watchSaved').onclick();
  ok(ui.watching && ui.paused);
  key('Digit3'); wait(50); draw(); ui.step();
  equal(ui.game.state.clock,0);
  equal(ui.game.state.action,null);
  deepEqual(ui.game.state.queue,live.state.queue);
  key('Space');
  equal(ui.game,live);
  live.step(3); ui.play(live.tape());
  ok(!ui.paused && ui.game.state.replaying);
  wait(50); draw();
  equal(ui.game.state.clock,3);
  ok(ui.paused && !ui.game.state.replaying);
}

// The first two guided actions can join across a gap longer than the final offer.
for (const guided of [true,false]) {
  const {ui,get} = browser(), g = ui.game;
  g.configure({guided,window:1,weights:{slide:0}});
  for (const t of g.state.targets.slice()) g.remove(t.id); // Isolate the handoff from hit stop.
  g.press(2); g.step(60); g.press(0); g.step(20);
  equal(g.offer()?.left,guided?1:undefined);
  g.press(1);
  equal(g.state.queue[0].routeId,guided?'falling':null);
  ui.open('skills');
  get('panelBody').firstElementChild.onclick({target:{closest:()=>({dataset:{timing:''}})}});
  match(get('tuneBody').innerHTML,guided?/末键衔接/:/按键间隔上限/);
}
console.log('Arena input passed movement cadence, guided interruptions, pause, timing and replay endpoints.');
