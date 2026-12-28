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

function browser(storage = new Map(),desktop,smallScreen=false) {
  let now = 100, frame;
  const nodes = new Map();
  const listen = function(type,fn) { this['on'+type] = fn; };
  function element(id) {
    const classes=new Set(), timing={style:{}};
    const node = {id,dataset:{},style:{setProperty(){}},classList:{
      add:key=>classes.add(key),remove:key=>classes.delete(key),contains:key=>classes.has(key),
      toggle(key,on){if (on) classes.add(key); else classes.delete(key);}},
      addEventListener:listen,children:[],append(child){this.children.push(child);},replaceChildren(){this.children=[];},
      querySelector:key=>key==='.timing'?timing:get(key),querySelectorAll(){return this.children;},setAttribute(){},insertAdjacentHTML(){},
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
  const window = {addEventListener:listen,ArenaDesktop:desktop,ArenaIcon:()=>'',clearTimeout(){},setTimeout(){},
    Arena:{...A,draw(){},shelf:{title:'Samples'},
      buildPanel:{create:()=>({buildFor:tier=>A.builds.defaults(tier),render(){},close(){}})}}};
  const context = vm.createContext({window,performance:{now:()=>now},requestAnimationFrame:fn=>frame=fn,
    matchMedia:()=>({matches:smallScreen}),ResizeObserver:class {observe(){}},
    document:{getElementById:get,createElement:()=>element(''),addEventListener:listen,activeElement:get('stage')},
    localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)}});
  for (const script of scripts) script.runInContext(context);
  function key(code,down=true,up=true) {
    if (down) window.onkeydown({code,target:get('stage'),preventDefault(){}});
    if (up) window.onkeyup({code});
  }
  function expectCue(slot,slow) {
    frame(now);
    const ui=window.ArenaUI, offer=ui.game.offer(), button=get('dock').children[slot];
    ok(offer?.keys.includes(slot));
    equal(offer.rate<1,slow);
    ok(!get('comboOffer').hidden && get('offerKeys').textContent.includes(String(slot+1)));
    ok(button.classList.contains('next'));
    equal(get('focusToggle').classList.contains('running'),slow && !ui.paused);
    equal(get('offerGauge').hidden,!slow);
    equal(get('offerTime').hidden,!slow);
    equal(get('offerTime').textContent,slow ? (offer.left/(A.Hz*ui.speed)).toFixed(2)+' 秒' : '');
    const bar='scaleX('+(slow ? offer.left/offer.total : 0)+')';
    equal(get('offerGauge').firstElementChild.style.transform,bar);
    equal(button.querySelector('.timing').style.transform,bar);
  }
  return {ui:window.ArenaUI,window,get,key,expectCue,storage,wait(ms){now+=ms;},draw(lag=0){frame(now-lag);}};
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

// The active drag owns both axes, even on an exact cardinal heading. The
// sprite uses whole pixels, while the recorded aim retains sub-pixel angles.
for (const surface of ['movePad','stage']) {
  const {ui,get,key,window}=browser(), game=ui.game, pad=get(surface);
  const event=(x,y)=>({currentTarget:pad,button:0,pointerId:9,clientX:400+x,clientY:225+y,preventDefault(){}});
  key('KeyW',true,false);
  pad.onpointerdown(event(0,0));
  pad.onpointermove(event(100,0));
  deepEqual(game.state.move,{x:1,y:0});
  key('KeyA',true,false);
  pad.onpointermove(event(0,100));
  deepEqual(game.state.move,{x:0,y:1});
  pad.onpointermove(event(100,1.5));
  const angle=Math.atan2(1.5,100);
  ok(Math.abs(Math.atan2(game.state.move.y,game.state.move.x)-angle)<1e-12);
  key('Digit1');
  const {dx,dy}=game.state.history.at(-1);
  ok(Math.abs(Math.atan2(dy,dx)-angle)<1e-12);
  window.onpointercancel(event(100,1.5));
  equal(game.state.move.x,game.state.move.y);
  ok(game.state.move.y<0);
  key('KeyA',false,true); key('KeyW',false,true);
  deepEqual(game.state.move,{x:0,y:0});
}

// A rejected edge can depress the key but must not show accepted-cast ink,
// even if the previous success was less than 110 ms ago.
{
  const {ui,key,get,window}=browser(), game=ui.game, jump=get('dock').children[2];
  key('Digit3');
  ok(jump.classList.contains('fired'));
  game.step();
  jump.onpointerdown({button:0,pointerId:11,preventDefault(){}});
  equal(game.state.inputSeq,1);
  equal(game.state.events.at(-1).type,'rejected');
  ok(jump.classList.contains('held') && !jump.classList.contains('fired'));
  window.onpointerup({pointerId:11});
  jump.onclick({detail:1});
  equal(game.state.inputSeq,1);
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

// The immersive toggle only changes presentation, including during a
// held move, a paused attempt, and when the drawer was already closed.
{
  const {ui,key,get,window,wait,draw}=browser(),g=ui.game,root=get('arena');
  const hidden=()=>root.classList.contains('is-immersive');
  ui.open('skills');get('panelBody').scrollTop=94;
  const panel=get('panelBody').firstElementChild;
  key('KeyD',true,false);wait(20);draw();
  const before=g.tape(), x=g.state.player.x;
  key('KeyH');ok(hidden());equal(ui.panel,'');deepEqual(g.tape(),before);
  wait(50);draw();ok(g.state.player.x>x);
  window.onkeydown({code:'KeyH',repeat:true,target:get('stage'),preventDefault(){}});
  ok(hidden());
  key('KeyD',false,true);get('immersion').onclick();
  ok(!hidden());equal(ui.panel,'skills');equal(get('panelBody').scrollTop,94);
  equal(get('panelBody').firstElementChild,panel);
  for(const event of [{isComposing:true},{ctrlKey:true},{target:{matches:()=>true}}]){
    window.onkeydown({code:'KeyH',target:get('stage'),...event});
    ok(!hidden());
  }
  key('Space');get('immersion').onclick();ok(hidden());ok(ui.paused);
  key('Escape');ok(!hidden());equal(ui.panel,'skills');ok(ui.paused);
  key('Escape');equal(ui.panel,'');
  key('KeyH');key('KeyH');equal(ui.panel,'');ok(get('drawer').hidden);
}

// With the keys reversed, slot 1 is both a normal second-press hint and the
// actual third input after the jump. Toggling focus preserves that join.
{
  const {ui,key,expectCue,get}=browser(), g=ui.game;
  ui.configure({slots:['attack','jump','dash'],weights:{slide:0},window:67});
  for (const t of g.state.targets.slice()) g.remove(t.id);
  key('Digit3'); g.step(20); expectCue(0,false);
  equal(g.offer().total,12);
  key('Digit2'); g.step(13); expectCue(0,true);
  equal(g.offer().total,67);
  key('Space'); expectCue(0,true); key('Space');
  ui.toggleFocus(); expectCue(0,false);
  ui.toggleFocus(); g.step(1); expectCue(0,true);
  key('Digit1');
  equal(g.state.queue[0].routeId,'rising');
  ok(get('comboOffer').hidden && get('offerGauge').hidden && !get('focusToggle').classList.contains('running'));
}

{
  const {ui,key,wait,draw,get} = browser(), live = ui.game;
  ui.open('records');
  const list=get('panelBody');
  list.scrollTop=87;
  const fold={open:true,dataset:{panelFold:'events'}};
  list.querySelectorAll=()=>[fold];
  list.replaceChildren=()=>{fold.open=false;};
  key('F8'); equal(ui.panel,'records');
  key('Digit2'); key('F8');
  get('#watchSaved').onclick();
  equal(ui.panel,'records');
  equal(list.scrollTop,87);ok(fold.open);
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
  equal(ui.panel,'records');
  ui.leaveReplay();equal(ui.panel,'records');
  key('Escape');equal(ui.panel,'');
  key('F8');equal(ui.panel,'');key('F8');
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
  match(get('tuneBody').innerHTML,guided?/单招和两键连招保持常速。三键连招接上前两招后，只有等待第三次按键时才会放慢/:/按键间隔上限/);
}
console.log('Arena input passed movement cadence, guided interruptions, pause, timing and replay endpoints.');
