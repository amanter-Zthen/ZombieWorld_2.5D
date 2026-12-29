// Run from the project root with node Arena/body-motion-test.cjs
'use strict';
const {ok,equal,deepEqual}=require('node:assert/strict');
const path=require('node:path');
for(const name of require('./fixture-catalog.cjs').page){
  if(name.startsWith('ui/'))break;
  require(path.resolve(__dirname,name));
}
const A=globalThis.Arena, M=A.bodyMotion;
const view=s=>M.read(s).pose;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const joints=(s,pose)=>A.performance.joints(A.projected(s.player),{guardPose:pose});
function street(config={}){
  const g=A.create({mapId:'open-lane',config:{guided:true,focus:false,mode:'free',...config}});
  for(const t of [...g.state.targets])ok(g.remove(t.id));
  return g;
}
function replay(g,trace){
  const tape=JSON.parse(JSON.stringify(g.tape())),again=A.create();
  again.replay(tape);
  if(trace){
    for(const pose of trace){again.step();deepEqual(view(again.state),pose)}
  }else again.step(tape.duration);
  deepEqual(again.state,g.state);deepEqual(view(again.state),view(g.state));
  ok(!JSON.stringify(tape).includes('bodyFrame'));
}
// Compare the same raw gait and adapted projected ankles over complete
// uninterrupted low intervals. Count both feet, including the depth axis.
function run(x,y){
  const g=street(),s=g.state,p=s.player,feet=[{name:'rf',z:17},{name:'lf',z:20}];
  const low=[{},{}],spans=[[],[]];
  ok(g.move(x,y));
  for(let k=1;k<=84;k++){
    g.step();
    if(k<=15)continue;
    if(Math.hypot(p.vx,p.vy)<1.49)break;
    for(const [i,pose] of [A.nativePose(p,null,s.tick),view(s)].entries()){
      const j=joints(s,pose);
      for(const {name,z} of feet){
        const open=low[i][name];
        if(pose.q[z]<=1.01){
          if(!open)low[i][name]={start:k,first:j[name],last:j[name],sum:0};
          else { open.sum+=gap(open.last,j[name]);open.last=j[name]; }
        }else if(open){
          if(open.start>16 && k-open.start>=4){
            if(i)ok(open.sum<1.5,'support moved out and back '+[x,y,name,open.sum]);
            spans[i].push(gap(open.first,open.last));
          }
          delete low[i][name];
        }
      }
    }
  }
  replay(g);
  for(const track of spans)ok(track.length>=2,'missing load-bearing intervals '+[x,y,JSON.stringify(spans)]);
  return spans.map(track=>Math.max(...track));
}
const headings=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,-1],[-1,1]];
const drift=headings.map(h=>run(...h));
for(const [raw,shown] of drift)ok(shown<raw && shown<1.5,'ankle drift '+[raw,shown]);

// Measure the rendered sole rather than the requested ankle target. A toe
// alone can skim the street in flight. Only count flat support while both
// markers are low on consecutive ticks. A full cycle needs both supports.
{
  const rig=globalThis.MannequinPoses, C=A.stride.cycle;
  for(let h=0;h<64;h++){
    const angle=h*Math.PI/32,x=Math.cos(angle),y=Math.sin(angle);
    const g=street(),s=g.state,p=s.player;
    // Start in the gap between the two lines of street props. The wall
    // case below exercises blocked steps separately from steady support.
    p.x=265;
    g.move(x,y);g.step(20);
    const contacts=[0,0],previous=[null,null];
    for(let t=0;t<C;t++){
      g.step();
      const {q,dx,dy}=view(s),b=rig.solveBody(q);
      ok(Math.abs(dx*y-.56*dy*x)<1e-5,'diagonal travel alignment '+h);
      const point=v=>({x:p.x+dx*v[1]-dy*v[0],y:p.y+.53*dx*v[0]+.56*dy*v[1]-v[2]});
      for(const [i,leg] of [b.rf,b.lf].entries()){
        ok(Math.min(leg.heel[2],leg.toe[2])>=.9999,'foot penetrated street');
        const down=Math.max(leg.heel[2],leg.toe[2])<1.001;
        const pair=down && [point(leg.heel),point(leg.toe)];
        if(pair && previous[i]){
          for(let k=0;k<2;k++)ok(gap(pair[k],previous[i][k])<.01,'sole slip '+[h,i,t,k]);
          contacts[i]++;
        }
        previous[i]=pair;
      }
    }
    ok(contacts.every(n=>n>=4),'incomplete support '+[h,contacts]);
  }
}
// Full-reach pursuit catches the body before the hit ends. Only the left
// support adapts. The striking arm or kicking foot stays on its contact key.
for(const id of ['punch','kick','sweep'])for(const sign of [-1,1]){
  const g=street({weights:{punch:0,kick:0,sweep:0,[id]:100}});
  const s=g.state,p=s.player,m=A.motionById('motion.'+id);
  ok(g.place(p.x+73*sign,p.y));g.move(sign,0);ok(g.press(1));g.move(0,0);
  const plants=[];
  while(s.tick<m.wind+m.active){
    const tick=s.tick;g.step();if(s.tick===tick)continue;
    ok(s.action.approach);
    if(!s.shape)continue;
    const pose=view(s),raw=A.nativePose(p,s.action,s.tick);
    deepEqual(pose.q.slice(0,18),raw.q.slice(0,18));
    if(pose.q[20]===1)plants.push(joints(s,pose).lf);
  }
  ok(plants.length>=3 && plants.every(pt=>gap(pt,plants[0])<.65),'catch step '+[id,sign,JSON.stringify(plants)]);
  equal(s.hits,1);replay(g);
}
// Takeoff uses its preparation time and a single leading knee. Forward
// steering after landing cannot wait for the animation to finish.
for(const forward of [0,1]){
  const g=street(),s=g.state;
  g.move(forward,0);g.press(2);g.step(3);ok(view(s).q[2]<15.5);
  g.step(47);ok(view(s).q[20]-view(s).q[17]>4);
  g.step(45);const planted=joints(s,view(s)).lf;
  g.step(3);ok(view(s).q[2]<15);
  ok(gap(planted,joints(s,view(s)).lf)<.05);
  if(forward)ok(view(s).q[17]>1.2);
  replay(g);
}

// The hidden display track must play identically on skipped repaints,
// paused clocks and replay. Successive interruptions always start from
// what was just visible, even during a still incomplete stop.
{
  const g=street(),s=g.state,trace=[];
  function step(n=1){for(let k=0;k<n;k++){
    g.step();const pose=view(s);
    ok(pose.q.length===21 && pose.q.every(Number.isFinite));
    ok(Math.abs(Math.hypot(pose.dx,pose.dy)-1)<1e-6);
    trace.push(structuredClone(pose));
  }}
  step(3);
  for(const [x,y,n] of [[1,0,20],[0,0,3],[-1,0,13],[1,0,17],[0,1,12],[0,0,12]]){
    const old=view(s);ok(g.move(x,y));step();
    deepEqual(view(s).q,old.q,'first transition sample '+[x,y]);step(n-1);
  }
  const before=view(s);g.pause(true);g.step(60);equal(view(s),before);g.pause(false);
  for(const key of [2,1,0]){ok(g.press(key));step(2)}
  step(175);replay(g,trace);
  g.reset();equal(M.read(g.state),null);
}
// Native attack contact, instant follow-up, and real wall blocking.
{
  const g=street(),s=g.state;ok(g.move(1,0));g.step(20);
  const old=view(s);ok(g.press(1));g.step();
  deepEqual(view(s).q,old.q);
  let checked=0;
  for(let k=0;k<55;k++){
    if(s.action && s.shape){
      deepEqual(view(s),A.nativePose(s.player,s.action,s.tick));checked++;
    }
    g.step();
  }
  ok(checked);g.step(510);equal(M.read(s).owner,'idle');
  equal(s.player.vx,0);deepEqual(view(s),A.nativePose(s.player,null,s.tick));
  replay(g);
}

// Real attack inputs, including a repeated punch and the guided dash finish.
// Carry the strike through the next input. Relax the arms when the string ends.
{
  const g=street({tier:1,slots:['attack','dash','jump'],
    weights:{punch:34,kick:33,sweep:33,rush:100,slide:0}});
  g.reset({seed:67,keepTargets:true});
  const s=g.state,trace=[],moves=[];
  for(let i=0;i<430;i++){
    if(i===42)ok(g.move(1,0));
    if(i===95)ok(g.move(0,0));
    if([94,105,121,141,155,202].includes(i))ok(g.press(0));
    if(i===182)ok(g.press(1));
    g.step();
    const pose=view(s),a=s.action;
    trace.push(structuredClone(pose));
    if(i<40||i>=234){
      equal(M.read(s).owner,'idle');
      const b=globalThis.MannequinPoses.solveBody(pose.q);
      ok(Math.max(b.rh.end[2],b.lh.end[2])<(b.chest[2]+b.pelvis[2])/2,'arms at rest');
    }
    if(a?.age===1){
      if(moves.length)equal(a.transition?.outcomeId,moves.at(-1));
      moves.push(a.outcomeId);
      if(a.transition?.outcomeId==='punch'&&a.abilityId==='attack'){
        const b=globalThis.MannequinPoses.solveBody(pose.q);
        ok(Math.max(b.rh.end[2],b.lh.end[2])>b.pelvis[2]+6,'lost follow-through between strikes');
      }
    }
    if(s.shape)deepEqual(pose,A.nativePose(s.player,a,s.tick));
  }
  deepEqual(moves,['punch','kick','sweep','punch','punch','rush','punch']);
  replay(g,trace);
}

// A moving guard enters a held attack. Releasing the move key between two
// repaints must not drag the blade back to the old idle hand.
{
  const g=street({tier:3,slots:['metalform','attack','dash']}),s=g.state;
  ok(g.press(0));g.step(150);ok(g.move(1,0));g.step(80);
  const last=view(s);ok(g.move(0,0));ok(g.place(s.player.x+80,s.player.y));
  for(let cut=0;cut<3;cut++){
    ok(g.press(1));
    for(let k=0;k<45;k++){
      g.step();
      if(!cut&&!k)deepEqual(view(s).q,last.q);
      if(s.shape){
        const raw=A.performance.frame(s.player,s.sequence);
        deepEqual(view(s),raw);
      }
    }
  }
  deepEqual(s.events.filter(e=>e.type==='resolved_damage_or_control').map(e=>e.clock),[261,306,351]);
  replay(g);
}
// The observer advances only on new world ticks, including at the slowed
// offer. A render-only preference never enters the recording.
{
  const g=street({focus:true}),s=g.state;ok(g.press(0));ok(g.press(2));
  let repeats=0;
  for(let n=0;n<130;n++){
    const tick=s.tick,last=M.read(s)?.pose;g.step();
    if(s.tick===tick){equal(view(s),last);repeats++;}
  }
  ok(repeats>0);replay(g);
}
// The panel can seek backwards without accumulating more gait steps.
// Every branch must actually reach the chosen slot, including routes whose
// first input belongs to another action. Reactions must receive a real hit.
{
  const live=street(),before=live.tape();
  let total=0;
  for(const m of A.catalog.motions){
    const test=A.previewHandoff(m.id);
    ok(test,m.id);
    total++;
    const start=test.seek(55);
    const single=A.catalog.abilities.some(a=>a.outcomes.includes(m.role));
    if(single)
      equal(start.action.motionId,m.id);
    const pose=structuredClone(view(start));
    let seen=false;
    for(let t=0;t<=test.duration;t++){
      const s=test.seek(t),p=s.targets[0];
      if(m.visualId==='city-target'){
        if(m.role==='recoil'?p.flash:m.role==='fall'?p.vz<0:p.recover)seen=true;
      }else if(!['idle','turn','walk'].includes(m.role)){
        if(s.action?.motionId===m.id && (s.shape||m.role==='jump' && s.player.z>0))seen=true;
      }else if(m.role==='idle'?!s.player.vx && !s.player.vy:m.role==='turn'?s.player.turn:s.player.vx)seen=true;
    }
    ok(seen,'missing motion '+m.id);
    ok(!test.seek(test.duration).action);
    deepEqual(view(test.seek(55)),pose,m.id);
    const snapshot=JSON.stringify(test.seek(25));
    test.seek(2);
    equal(JSON.stringify(test.seek(25)),snapshot);
  }
  equal(total,24);
  deepEqual(live.tape(),before);
}
// Drive the actual panel through the same input fixture as the street UI.
{
  const b=require('./input-test.cjs')(),{get,ui}=b;
  require('node:vm').runInNewContext(require('node:fs').readFileSync(
    path.join(__dirname,'ui/motions.js'),'utf8'),{window:b.window});
  const ctx=new Proxy({globalAlpha:1},{get(o,k){
    return o[k]??((...args)=>{
      for(const a of args)if(typeof a==='number')ok(Number.isFinite(a));
      if(String(k).includes('Gradient'))return {addColorStop(){}};
    });
  }});
  get('#mo-canvas').getContext=()=>ctx;
  const before=JSON.stringify(ui.game.tape());
  ok(b.window.ArenaMotionTarget(ui.game,'motion.punch'));
  ui.open('motions');
  const seek=get('#mo-seek');
  equal(seek.max,24);get('#mo-link').onclick();equal(seek.max,124);
  seek.value=61;seek.oninput();get('#mo-step').onclick();
  equal(get('#mo-time').textContent,'62 / 124 步');
  get('#mo-link').onclick();equal(seek.max,24);
  get('#mo-all').onclick();
  get('#mo-bare').onclick();
  const select=get('#mo-select');
  select.onchange({target:{value:'motion.storm'}});
  equal(seek.max,A.motionById('motion.storm').duration);
  get('#mo-link').onclick();
  ok(seek.max>54+39);
  seek.value=76;seek.oninput();get('#mo-step').onclick();
  get('#mo-link').onclick();
  select.onchange({target:{value:'motion.walk'}});
  equal(seek.max,A.stride.cycle);
  get('#mo-bare').onclick();
  get('#mo-all').onclick();
  equal(JSON.stringify(ui.game.tape()),before);
}
console.log('BODY-001 ground support, turn, interruption, hit timing, blocked travel, 24 slot rehearsals and replay OK',
  drift.map(pair=>pair.map(n=>+n.toFixed(3))));
