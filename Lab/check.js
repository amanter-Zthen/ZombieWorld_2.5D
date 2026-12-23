/* Portable, dependency-free regression cases. No browser globals required. */
(() => {
'use strict';
if(typeof require==='function'&&typeof Stage==='undefined'){
  require('./stage.js');require('./core.js');require('./layout.js');require('./records.js');
}
const S=CitySim,L=CityLayout, empty=()=>({...L.original(),props:[],target:null});
// Retain all first-release checks on the archived controller.
const archived=map=>S.create(map,S.defaults(),true);
const passed=[];
function expect(ok,name){if(!ok)throw Error(name);passed.push(name);}
function run(w,n,x=0,y=0){
  for(let i=0;i<n;i++)S.step(w,{x,y});
  return w;
}
function tap(w,ids,x=0,y=0){S.step(w,{x,y,actions:[...ids].map(id=>({id:Number(id),x,y}))});}
const a=L.original(),b=L.original();
expect(L.valid(a)&&a.props.length===13,'fixture and bounds');
a.props[0].x++;
expect(a.props[0].x!==b.props[0].x,'fixture reset isolation');
const raw=L.pack(b,S.defaults(),false),reloaded=L.unpack(raw);
expect(JSON.stringify(b)===JSON.stringify(reloaded.map)&&!reloaded.demo,'configuration round trip');
for(const f of [v=>v.map.props.push(v.map.props[0]),v=>v.schema='alien',v=>v.settings.speed=99999,
  v=>v.map.target.x=v.map.spawn.x,v=>v.map.props[0].x=800]){
  const v=JSON.parse(raw);f(v);let denied=false;try{L.unpack(JSON.stringify(v))}catch{denied=true}
  expect(denied,'reject invalid fixture '+passed.length);
}
const one=run(archived(empty()),65,1,0),diag=run(archived(empty()),65,1,-1);
const dist=w=>Math.hypot(w.p.x-b.spawn.x,w.p.y-b.spawn.y);
expect(Math.abs(dist(one)-dist(diag))<1e-6,'equal diagonal distance');
run(one,Math.ceil(one.settings.turn*S.Hz/1000),-1,0);
expect(Math.abs(one.p.vx+one.settings.speed)<.001,'timed full reversal');
run(one,Math.ceil(one.settings.brake*S.Hz/1000));
expect(one.p.speed<1e-8,'timed braking');
run(one,600,1,0);
expect(one.p.x===Stage.bounds.x+Stage.bounds.w-one.p.r,'perimeter containment');
const wall=empty();wall.props=[{x:383,y:145,w:18,h:180}];
const slide=archived(wall);slide.settings.stride=145;
tap(slide,'3',1,0);run(slide,32);
expect(slide.p.x===375,'maximum dash does not cross a wall');
run(slide,25,1,1);expect(slide.p.x===375&&slide.p.y>250,'oblique input slides along wall');
const wallHit=archived({...wall,target:{x:414,y:232,r:10}});
tap(wallHit,'2');run(wallHit,42);expect(wallHit.hits===0,'no attack through cover');
for(const seq of ['1','12','121','123']){
  const w=archived(empty());tap(w,seq);run(w,80);
  expect(w.log.map(q=>q.id).join('')===seq,'rapid keys '+seq);
  expect(seq.length===3?!!w.cooldown[seq]:Object.keys(w.cooldown).length===0,'prefix commitment '+seq);
}
const quick=archived(empty());tap(quick,'121');run(quick,60);tap(quick,'121');run(quick,35);
expect(quick.current?.id===1&&!quick.current.boost&&quick.log.length===6,'cooldown keeps base action');
run(quick,280);tap(quick,'121');run(quick,35);
expect(quick.current?.boost,'recovers from cooldown');
const late=archived(empty());tap(late,'12');run(late,140);tap(late,'3');
expect(!late.current.boost,'timeout keeps basic move');
const noCombo=archived(empty());noCombo.demo=false;tap(noCombo,'123');run(noCombo,36);
expect(!noCombo.current.boost,'base-only mode');
const dash=archived(b);tap(dash,'3');run(dash,39);
expect(dash.hits===1&&dash.p.x===452,'one hit on approach and no target overlap');
const buffered=archived(b);tap(buffered,'3');run(buffered,42);tap(buffered,'1');run(buffered,4);
expect(buffered.hitstop>0,'hit stop');tap(buffered,'2');run(buffered,42);
expect(buffered.hits===3,'buffer survives hit stop');
const edge=archived(empty());tap(edge,'1',0,-1);run(edge,4,1,0);
expect(edge.p.fx===0&&edge.p.fy===-1,'strike direction belongs to movement at press');
const w=archived(L.original());let seed=63;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let x=0,y=0;
for(let i=0;i<24000;i++){
  if(i%21===0){x=Math.floor(rnd()*3)-1;y=Math.floor(rnd()*3)-1}
  if(i%16===0)tap(w,String(1+Math.floor(rnd()*3)),x,y);
  else S.step(w,{x,y});
  const p=w.p,t=w.map.target;
  if(!Number.isFinite(p.x+p.y)||w.map.props.some(o=>S.blocked(p.x,p.y,o,p.r))||Math.hypot(p.x-t.x,p.y-t.y)<p.r+t.r-1e-4)throw Error('bad contact at step '+i);
}
expect(true,'24000 fixed steps without penetration');
// Current combat profile. Input time advances at 120 Hz, even during hit stop and easing.
const trial=(overrides={},map=empty())=>S.create(map,{...S.defaults(),...overrides});
const linked=trial({},b);
tap(linked,'123');
const hits=[],spray=[];
for(let i=0;i<189;i++){
  run(linked,1);
  for(const e of linked.events)if(e.id===3&&e.type==='hit')(e.boost?hits:spray).push(linked.clock);
}
expect(linked.log.map(e=>e.id).join('')==='123'&&linked.log[2].boost,'rapid 123 through contact pauses');
expect(spray[0]<hits[0]&&hits.length===4&&new Set(hits).size===4,'jet before four staggered contacts');
expect(linked.targets.slice(0,4).every(t=>t.spin===1&&Math.hypot(t.x-t.hx,t.y-t.hy)>12),'sweep displacement');
expect(linked.flames.some(f=>f.width>13)&&linked.p.fx>.999,'one complete turn with spreading residue');
run(linked,120);
expect(!linked.flames.length,'residue dissipates');
const sheltered=trial({formation:false},{...wall,target:{x:414,y:232,r:10}});
tap(sheltered,'123');run(sheltered,210);expect(!sheltered.hits,'fire blocked by cover');
const aimed=trial();
tap(aimed,'3',0,-1);run(aimed,10,1,0);
expect(aimed.flames.every(f=>f.fy===-1)&&aimed.flames[0].x!==aimed.p.x,'direction snapshot and world space');
const prev=JSON.parse(raw);delete prev.settings.focus;prev.settings.window=725;
const migrated=L.unpack(JSON.stringify(prev)).settings;
expect(migrated.focus===15&&migrated.window===725,'preserve prior opening window and add focus');
const primed=trial(migrated);tap(primed,'12');run(primed,20);
expect(primed.scale<1&&primed.scale>.5,'eased slowdown');
run(primed,10);const start=primed.tick;
run(primed,40);expect(primed.tick-start===6&&primed.scale===.15&&primed.chain==='12','15 percent while primed');
primed.settings.slow=false;run(primed,1);
expect(primed.scale>.15&&primed.scale<1,'ease out on switch');
run(primed,15);expect(primed.scale===1&&primed.chain==='12','switch preserves eligible prefix');
run(primed,primed.last+120-primed.clock);tap(primed,'3');run(primed,1);
expect(!primed.current.boost&&!S.remaining(primed)&&primed.result.includes('超时'),'one tick late spends nothing');
for(const focus of [10,15,20]){
  const edgeCase=trial({focus});tap(edgeCase,'12');run(edgeCase,135);
  expect(edgeCase.scale===focus/100&&edgeCase.clock-edgeCase.last===119,'unscaled window '+focus);
  tap(edgeCase,'3');run(edgeCase,3);
  expect((edgeCase.queue[0]?.latched||edgeCase.current?.boost)&&edgeCase.scale>focus/100&&edgeCase.scale<1,'inclusive deadline '+focus);
  run(edgeCase,20);expect(edgeCase.current.boost&&edgeCase.scale===1,'release after valid press '+focus);
}
const stopped=trial();tap(stopped,'12');run(stopped,27);stopped.hitstop=6;stopped.settings.buffer=0;
tap(stopped,'3',-1,1);expect(stopped.queue[0].latched&&stopped.scale===.15&&stopped.camera===1,'commit in frozen hit stop');
run(stopped,35);expect(stopped.current.boost,'latched fire survives zero buffer');
const missed=trial();tap(missed,'12');run(missed,137);
expect(!missed.chain&&missed.scale>.15,'timeout starts recovery');run(missed,15);
expect(missed.scale===1&&!S.remaining(missed),'timeout fully recovers');
const moving=trial();tap(moving,'1',1,-1);run(moving,20,1,-1);tap(moving,'2',-1,1);
run(moving,30,-1,1);run(moving,4);tap(moving,'3',1,0);run(moving,26,1,0);
expect(moving.current.boost&&moving.current.fx===1&&!moving.hits,'turn, release and re-aim through misses');
const trace=trial({slow:false});tap(trace,'123',1,0);run(trace,32,1,0);
const speeds=[];
for(let age=0;age<111;age++){
  speeds.push(trace.p.speed/trace.settings.speed);run(trace,1,1,0);
}
expect(speeds[6]>.96&&Math.abs(speeds[42]-.44)<.005&&speeds[75]>.68&&speeds[75]<.76&&speeds[109]>.999,'steered spin brakes then recovers');
expect(speeds.slice(7,43).every((v,i)=>v<=speeds[i+6]+1e-6)&&speeds.slice(43).every((v,i)=>v>=speeds[i+42]-1e-6),'continuous asymmetric speed curve');
expect(linked.flames.length===0&&trace.flames.some(f=>f.wall&&f.front>130&&f.tail>100),'hollow expanding band');
const locked=S.create(empty(),S.defaults(),false,'fire-2');tap(locked,'123');run(locked,32);
expect(S.remaining(locked)===360,'three second cooldown starts on fire');
tap(locked,'123');run(locked,170);
expect(locked.log.slice(3).every(e=>e.basic&&!e.boost)&&locked.log.length===6&&!locked.chain&&locked.scale===1,'follow ups during cast stay independent');
run(locked,S.remaining(locked)-2);tap(locked,'12');run(locked,18);
expect(!locked.chain&&!S.remaining(locked)&&locked.scale===1,'buffer cannot carry prefix across cooldown');
tap(locked,'3');run(locked,30);expect(!locked.current.boost,'no rollover burst');
tap(locked,'123');run(locked,40);expect(locked.current.boost,'fresh chain after cooldown');
const free=trial({slow:false,cooldown:false});
tap(free,'12');run(free,50);expect(free.scale===1&&free.chain==='12','normal speed setup');
tap(free,'3');run(free,120);tap(free,'123');run(free,40);
expect(free.log.filter(e=>e.boost).length===2&&!S.remaining(free),'repeat without cooldown');
// Both recipes reach full pressure even when all three edges arrive together.
for(const route of S.routes){
  for(const delay of [0,5,90]){
    const v=trial({buffer:delay?200:0});
    if(delay){
      tap(v,route.slice(0,2));run(v,16+delay-1);
    }
    let peak=0,minimum=1,held=0;
    const sample=()=>{peak=Math.max(peak,v.camera);minimum=Math.min(minimum,v.scale);if(v.camera===1&&v.scale===.15)held++};
    sample();tap(v,delay?'3':route);sample();
    for(let n=0;n<82;n++){run(v,1);sample()}
    expect(peak===1&&minimum===.15&&held>=(delay===90?1:5)&&v.camera===0&&v.scale===1&&v.log.at(-1).boost,'full focus and release '+route+'/'+delay);
  }
  const v=trial({slow:false});tap(v,route);run(v,40);
  const other=route==='123'?'213':'123';
  expect(S.remaining(v,route)>0&&!S.remaining(v,other)&&v.camera===0,'per-route spend '+route);
  tap(v,other);run(v,167);
  expect(v.log.filter(e=>e.boost).length===2&&S.routes.every(k=>S.remaining(v,k)>0),'other combo stays eligible '+other);
  const denied=trial();denied.cooldown[route]=22;tap(denied,route);run(denied,40);
  expect(denied.log.length===3&&!denied.log.some(e=>e.boost)&&denied.camera===0&&!denied.chain,'no cooldown rollover '+route);
}
const wing=trial({},b);tap(wing,'213');const contacts=[];
for(let i=0;i<122;i++){
  run(wing,1);for(const e of wing.events)if(e.type==='hit'&&e.boost)contacts.push(e);
}
expect(contacts.length>=3&&contacts.some(e=>e.y<210)&&contacts.some(e=>e.y>255)&&contacts.every(e=>e.dx===1&&e.dy===0),'forward head and both wings');
expect(contacts.length===wing.targets.filter(t=>t.wing).length,'one forward impulse per target');
expect(Math.abs(wing.p.x-wing.dash.x-190)<1e-5,'default lane clears lead dummy');
for(const stride of [35,95,145]){
  const v=trial({stride,slow:false});tap(v,'21');run(v,60);
  expect(Math.abs(v.p.x-v.dash.x-stride)<1e-6,'ordinary dash endpoint '+stride);
  tap(v,'3');run(v,72);
  expect(Math.abs(v.p.x-v.dash.x-2*stride)<1e-6,'late extension endpoint '+stride);
}
const covered=trial({formation:false},{...wall,target:{x:414,y:232,r:10}});
tap(covered,'213');run(covered,125);
expect(covered.p.x<=375&&!covered.targets[0].wing,'wing respects wall and cover');
const overlap=trial({slow:false,cooldown:false});tap(overlap,'12');run(overlap,24);tap(overlap,'13');run(overlap,50);
expect(overlap.current?.kind==='wing'||overlap.log.at(-1).boost&&overlap.wings.length,'overlap selects 213');
const tape=CityRecords.packet('check',L.pack(b,{...S.defaults(),slots:'312'},true),'scratch');
const stored=trial(tape.config.settings,b);
for(let i=0;i<148;i++){
  const input={x:0,y:0,actions:[1,17,70].includes(i)?[{id:i===1?1:i===17?2:3,x:0,y:0}]:[]};
  S.step(stored,input);CityRecords.sample(tape,input);
}
tape.end=CityRecords.summary(stored);
expect(CityRecords.replay(tape)&&tape.end.embers>0,'replay while residue and targets move');
tape.end.targets[0][0]++;
expect(!CityRecords.replay(tape),'reject divergent target result');
console.log(passed.length+' checks passed. Last fixture step '+w.tick+'.');
})();
