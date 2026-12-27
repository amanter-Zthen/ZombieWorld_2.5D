// node Arena/focus-test.cjs. Load the actual drawing order without a DOM.
'use strict';
const {ok,equal,deepEqual,notDeepEqual,throws} = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const index = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for (const [,src] of index.matchAll(/<script src="([^"]+)"/g))
  if (!src.startsWith('ui/')) require('./'+src);
const A = globalThis.Arena;
const near = (a,b) => ok(Math.abs(a-b)<1e-9, a+' should match '+b);

// Record canvas geometry, including the street outside the actor masks.
let commands;
const stack = [];
const c = new Proxy({globalAlpha:1}, {
  get(obj,key) {
    if (key in obj) return obj[key];
    return (...args) => {
      if (key === 'save') stack.push(obj.globalAlpha);
      if (key === 'restore') obj.globalAlpha=stack.pop();
      if (key.startsWith('create')) return {addColorStop(){}};
      if (['fillRect','ellipse','lineTo','arc','stroke','fill'].includes(key)) commands.push([key,...args]);
    };
  }
});
const canvas = {width:800,height:450,getContext:()=>c,ownerDocument:{createElement:()=>({getContext:()=>c})}};
function draw(state,config) {
  commands = [];
  A.draw(canvas,{state,config});
  equal(stack.length,0);
  return commands;
}
const options={config:{mode:'free',guided:true,focus:true,window:72}};
const early=A.create(options);
ok(early.press(0));
for(let i=0;i<90 && !early.offer();i++) early.step();
equal(early.offer().rate,1);
equal(early.offer().total,12);
const start=early.state.tick;
early.step(5);equal(early.state.tick,start+5);
ok(early.press(1),'ordinary-speed second input is still accepted');

const street=A.create(options);
draw(street.state,street.config); // Cache static scenery.
ok(street.press(0));
ok(street.press(2)); // The buffered jump leaves the last key of a triple open.
for(let i=0;i<90 && !street.offer();i++) street.step();
equal(street.offer().rate,A.focusRate(street.config));
const still=draw(street.state,street.config);
street.step(5);
deepEqual(draw(street.state,street.config),still);
street.step();
notDeepEqual(draw(street.state,street.config),still);
street.pause(true);
const paused=draw(street.state,street.config);
street.step(20);
deepEqual(draw(street.state,street.config),paused);
street.pause(false);
const tape=street.tape(), replay=A.create();
replay.replay(tape);replay.step(tape.duration+1);
deepEqual(draw(replay.state,replay.config),paused);

const rates = [];
for (const id of ['rising','falling','drive','orb']) {
  const make=options=>A.sequence.cut(id,options);
  const on=make(), off=make({focus:false});
  equal(on.config.focus,true); equal(off.config.focus,false);
  deepEqual(on.timeline,off.timeline);
  deepEqual(on.inputs,off.inputs);
  equal(on.frames.length,off.frames.length);
  const min=cut=>Math.min(...cut.frames.map(f=>f.sequence.worldRate));
  const low=min(on), triple=on.inputs.length===3;
  rates.push(low);
  equal(min(make({window:1})),1);
  equal(min(make({window:12})),1);
  equal(min(make({window:240,focus:false})),1);
  if(triple){
    ok(low>0 && low<.5);
    ok(min(make({window:24}))>low);
    ok(min(make({window:240}))<low);
  }else{
    equal(low,1);
    deepEqual(on.frames,off.frames);
    deepEqual(make({window:240}).frames,off.frames);
  }
  for (const [t,f] of on.frames.entries()) {
    const q=f.sequence, normal=off.frames[t], prev=on.frames[t-1];
    equal(q.t,t);
    equal(normal.sequence.worldTick,t); equal(normal.sequence.worldRate,1);
    ok(q.worldRate>0 && q.worldRate<=1);
    if(!triple || t<on.inputs[1].at || t>=on.inputs[2].at)equal(q.worldRate,1,id+' frame '+t);
    near(q.worldTick,prev?prev.sequence.worldTick+q.worldRate:0);
    if(prev) ok(Math.abs(q.worldRate-prev.sequence.worldRate)<.15);
    deepEqual(f.player,normal.player);
    deepEqual(f.action,normal.action);
    if(t<=on.contact) deepEqual([f.targets[0].x,f.targets[0].y],[458,232]);
    if(t>=on.contact) equal(q.worldRate,1);
    if(t===on.contact) equal(f.targets[0].flash,23);
    if(t<on.contact) equal(f.targets[0].flash,0);
    if(t>0 && q.worldRate<1) {
      for(const cue of f.fx) if(cue.age>0)
        ok(prev.fx.some(old=>old.x===cue.x && Math.abs(old.age+q.worldRate-cue.age)<1e-9));
    }
  }
  if(!triple)continue;
  const t=on.frames.findLastIndex(f=>f.sequence.worldRate===low);
  const frame=on.frames[t];
  ok(t>2 && t<on.contact);
  const third=on.inputs[2].at;
  ok(on.frames[third].sequence.worldTick<third-5);
  notDeepEqual(A.performance.hand(frame.player,frame.sequence),
    A.performance.hand(on.frames[t-3].player,on.frames[t-3].sequence));
  // All layers muted. Only swap the world clock, keeping the pose unchanged.
  A.direction.apply(id,{effects:[]});
  const bare=draw(frame,on.config);
  notDeepEqual(draw({...frame,sequence:{...frame.sequence,worldTick:t}},on.config),bare);
  deepEqual(draw(frame,on.config),bare);
  A.direction.apply(id,null);
  deepEqual(make().frames[t],frame);
}
near(rates[0],A.focusRate(street.config));
equal(new Set(rates).size,3);

// The earth decision plays ten grounded poses over the configured budget.
// Its buffered rehearsal cues never open a second live input window.
function checkDecision() {
  const make=options=>A.sequence.cut('strata',options);
  const study=A.arts.strata.study,off=make({focus:false}),on=make();
  const [start,end]=study.decisionSpan,span=end-start;
  deepEqual([start,end,on.join,on.contact],[64,74,74,129]);
  deepEqual(on.inputs.map(i=>[i.key,i.at]),[[1,0],[2,start],[3,end]]);
  equal(on.frames.findIndex(f=>f.player.z>0),76);
  equal(on.frames[121].player.z,0);
  equal(off.timeline.length,off.frames.length+study.hold);
  const elapsed=cut=>cut.timeline.indexOf(end)-cut.timeline.indexOf(start);
  near(elapsed(on)/A.Hz,.6);
  near(elapsed(off)/A.Hz,10/120);
  for(const [cut,total] of [[on,72],[off,10],[make({window:37}),37],[make({window:240}),240],
    [make({window:12}),12],[make({window:10}),10],[make({window:4}),10],[make({focus:false,window:240}),10]]){
    const {timeline,frames,contact}=cut, extra=total-span;
    equal(elapsed(cut),total);
    deepEqual(timeline.slice(0,start),off.timeline.slice(0,start));
    deepEqual(timeline.slice(start+total),off.timeline.slice(end));
    for(let i=0;i<total;i++)equal(timeline[start+i],start+Math.floor(i*span/total));
    equal(timeline.indexOf(76),76+extra);
    equal(timeline.indexOf(contact),contact+extra);
    equal(timeline.lastIndexOf(contact),contact+extra+study.hold);
    for(const [t,f] of frames.entries()){
      equal(f.sequence.worldTick,t);
      equal(f.sequence.worldRate,t>=start && t<end ? span/total : 1);
      deepEqual(f.player,off.frames[t].player);
      deepEqual(f.targets,off.frames[t].targets);
    }
  }
  const map=A.sequence.remapCursor;
  for(const [a,b] of [[on,off],[off,on]]){
    for(let i=0;i<a.timeline.length;i++)for(const part of [0,.5,1-1e-14]){
      const cursor=i+part,mapped=map(a,b,cursor);
      equal(b.timeline[Math.floor(mapped)],a.timeline[Math.floor(cursor)]);
      near(map(b,a,mapped),cursor);
    }
  }
  near(map(on,off,68),64.5); // halfway through the first eight samples
  near(map(on,off,on.timeline.indexOf(on.contact)+3.25),off.contact+3.25);
  for(const id of ['stratalift','stratabreak']){
    equal(A.arts[id].study.decisionSpan,undefined);
    deepEqual(A.sequence.cut(id).timeline,A.sequence.cut(id,{focus:false}).timeline);
  }
  const probe=Symbol('invalid decision');
  try{
    // Inherited timing data cannot grant focus to a short branch. A reordered
    // three-input path gets its own window, even when its final key is 1.
    for(const inputs of [[[3,'solo',0]],[[1,'start',0],[3,'finish',74]]]){
      A.arts[probe]={study:{...study,inputs}};
      const short=A.sequence.cut(probe);
      deepEqual(short.timeline,off.timeline);
      ok(short.frames.every(f=>f.sequence.worldRate===1 && f.sequence.worldTick===f.tick));
    }
    const inputs=[[3,'start',0],[2,'next',66],[1,'finish',73]];
    A.arts[probe]={study:{...study,inputs}};
    const clipped=A.sequence.cut(probe);
    equal(clipped.timeline.indexOf(66),66);
    equal(clipped.timeline.indexOf(73),66+72);
    for(const {sequence:q} of clipped.frames)equal(q.worldRate,q.t>=66 && q.t<73?7/72:1);
    A.arts[probe]={study:{...study,inputs,decisionSpan:[5,17]}};
    const outside=A.sequence.cut(probe);
    deepEqual(outside.timeline,off.timeline);
    ok(outside.frames.every(f=>f.sequence.worldRate===1));
    for(const decisionSpan of [null,[64],[64,74,75],[-1,74],[64,64],[74,64],[64,74.5],[64,130],[64,232]]){
      A.arts[probe]={study:{...study,decisionSpan}};
      throws(()=>A.sequence.cut(probe),/decisionSpan/);
    }
  }finally{delete A.arts[probe];}
}
checkDecision();
const b=A.sequence.cut('falling');
for (const id of ['mass','light','sparks','strike','dive-cracks','dive-crown','dive-rubble','dive-dust']) {
  const t=b.peak+(id==='dive-dust'?7:0);
  const solo=(at,mask)=>{
    A.direction.apply('falling',{effects:mask});
    return draw(b.frames[at],b.config);
  };
  deepEqual(solo(b.contact-1,[id]),solo(b.contact-1,[]));
  notDeepEqual(solo(t,[id]),solo(t,[]),id+' is invisible');
  deepEqual(solo(130,[id]),solo(130,[]));
}
A.direction.apply('falling',null);
console.log('Arena focus passed: ordinary early cues, final decisions, pause, replay, earth budgets, cursor remapping, bare rendering and B contact layers.');
