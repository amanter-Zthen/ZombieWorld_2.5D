/* Browser-independent fixed-step simulation. All times except user settings are ticks. */
(() => {
'use strict';
const Hz = 120, dt = 1 / Hz;
const clamp = (n,a,b) => Math.min(b,Math.max(a,n));
const tune = {
  speed:   ['跑动速度', 85, 290, 5, 180, ' px/s'],
  accel:   ['起步时间', 0, 300, 5, 70, ' ms'],
  brake:   ['停步时间', 0, 250, 5, 45, ' ms'],
  turn:    ['反向时间', 0, 260, 5, 65, ' ms'],
  stride:  ['冲刺距离', 35, 145, 5, 95, ' px'],
  buffer:  ['提前输入', 0, 320, 10, 200, ' ms'],
  window:  ['起手衔接', 300, 1300, 25, 800, ' ms'],
  focus:   ['凝时速度', 10, 20, 1, 15, '%'],
  stop:    ['命中停顿', 0, 95, 5, 35, ' ms'],
  delay:   ['喷火后转身', 50, 350, 10, 150, ' ms'],
  spin:    ['旋转一周', 400, 1200, 20, 760, ' ms'],
  linger:  ['余焰滞留', 250, 1300, 25, 800, ' ms'],
  force:   ['扫火击退', 25, 155, 5, 95, ' px']
};
const defaults = () => ({...Object.fromEntries(Object.keys(tune).map(k=>[k,tune[k][4]])),slow:true,cooldown:true,formation:true,slots:'123'});
const actions=[
  {name:'冲刺',kind:'dash',wind:1,active:17,duration:29,cancel:16,reach:26,dot:.24,lunge:0,power:.95},
  {name:'横扫',kind:'sweep',wind:5,active:16,duration:34,cancel:16,reach:57,dot:-.32,lunge:5,power:1.24},
  {name:'喷火',kind:'fire',wind:0,active:34,duration:47,cancel:22,reach:158,dot:.95,lunge:0,power:1}
];
const examples={
  '123':{name:'旋焰横扫',kind:'fire',reach:158,power:1.75,cd:3*Hz},
  '213':{name:'燕翼冲焰',kind:'wing',reach:310,power:1.9,cd:3*Hz}
};
const routes=['123','213'];
const focusSteps=30; // +3 for 83 ms in, -2 for 125 ms out.
const frames=ms=>Math.round(ms*Hz/1000);
// The first release's action table is used only when checking its archived input tapes.
const oldActions = [
  {name:'直击', wind:4, active:10, duration:25, cancel:13, reach:40, dot:.37, lunge:6, power:1},
  {name:'横扫', wind:8, active:14, duration:34, cancel:20, reach:50, dot:-.30, lunge:4, power:1.28},
  {name:'突进', wind:2, active:16, duration:32, cancel:22, reach:28, dot:.18, lunge:0, power:1.15}
];
const oldExamples = {
  '121': {name:'回身重击',reach:59,dot:-.7,power:1.9,cd:240},
  '123': {name:'贯步冲击',reach:42,dot:-.05,power:2,cd:300}
};
function actor(pos) {
  return {x:pos.x,y:pos.y,r:8,fx:1,fy:0,vx:0,vy:0,speed:0,walk:0,cycle:0,turning:false};
}
function targets(map,formation,flanks){
  if(!map.target)return [];
  const {x,y}=map.target,b=map.bounds;
  const list=[];
  function add(x,y){
    if(x<b.x+10||x>b.x+b.w-10||y<b.y+10||y>b.y+b.h-10||
        Math.hypot(x-map.spawn.x,y-map.spawn.y)<19||map.props.some(o=>blocked(x,y,o,10))||
        list.some(t=>Math.hypot(x-t.x,y-t.y)<24))return;
    list.push({x,y,hx:x,hy:y,r:10,vx:0,vy:0,flash:0,dx:0,dy:0,wait:0,fire:-1,spin:-1});
  }
  add(x,y);
  if(formation){add(x+21,y+66);add(x-83,y+29);add(x-49,y-70);
    if(flanks){add(x+153,y-49);add(x+153,y+49)}
  }
  return list;
}
function create(map,settings = defaults(),legacy=false,profile='fire-3'){
  const classic=legacy||profile!=='fire-3',fire1=profile==='fire-1';
  return {map,settings,legacy,classic,fire1,targets:targets(map,!legacy&&settings.formation,!classic),
    wings:[],camera:0,peak:0,release:-1,flames:[],cast:0,clock:0,slow:0,phase:0,scale:1,result:'',until:0,
    p:actor(map.spawn),tick:0,queue:[],current:null,hitstop:0,chain:'',last:-200,
    cooldown:{},hits:0,events:[],log:[],demo:true,flash:0,shakeX:0,shakeY:0,info:'准备就绪',infoTick:0};
}
function resetInputs(w){w.queue=[];w.chain='';w.last=-200;w.result='';w.until=0;w.camera=w.peak=w.slow=0;w.release=-1;w.scale=1;}
function inside(x,y,o,r=0){return x>=o.x-r&&x<=o.x+o.w+r&&y>=o.y-r&&y<=o.y+o.h+r;}
function blocked(x,y,rect,r) {
  return Math.hypot(x-clamp(x,rect.x,rect.x+rect.w),y-clamp(y,rect.y,rect.y+rect.h)) < r-.00001;
}
function crosses(a,b,r) {
  let lo=0,hi=1;
  for(const axis of ['x','y']){
    const delta=b[axis]-a[axis], min=r[axis], max=min+(axis==='x'?r.w:r.h);
    if(Math.abs(delta)<1e-8){
      if(a[axis]<min||a[axis]>max)return false;
    }else{
      const l=(min-a[axis])/delta,h=(max-a[axis])/delta;
      lo=Math.max(lo,Math.min(l,h));hi=Math.min(hi,Math.max(l,h));
      if(lo>hi)return false;
    }
  }
  return true;
}
function nudge(p,x,y,min){
  let dx=p.x-x,dy=p.y-y;
  const d=Math.hypot(dx,dy);
  if(d>=min||!d)return;
  dx/=d;dy/=d;
  p.x+=dx*(min-d);p.y+=dy*(min-d);
  const normal=Math.min(0,p.vx*dx+p.vy*dy);
  p.vx-=dx*normal;p.vy-=dy*normal;
}
function move(p,x,y,map,others){
  // Keep substeps smaller than the foot radius, including during a dash.
  const n=Math.max(1,Math.ceil(Math.hypot(x,y)/3));
  const b=map.bounds;
  for(let i=0;i<n;i++){
    const safeX=p.x,safeY=p.y;
    p.x+=x/n;p.y+=y/n;
    for(let j=0;j<3;j++){
      for(const o of map.props){
        if(inside(p.x,p.y,o,p.r)) nudge(p,clamp(p.x,o.x,o.x+o.w),clamp(p.y,o.y,o.y+o.h),p.r);
      }
      for(const t of others)if(p!==t)nudge(p,t.x,t.y,p.r+t.r);
      p.x=clamp(p.x,b.x+p.r,b.x+b.w-p.r);p.y=clamp(p.y,b.y+p.r,b.y+b.h-p.r);
    }
    if(map.props.some(o=>blocked(p.x,p.y,o,p.r)) || others.some(t=>p!==t&&Math.hypot(p.x-t.x,p.y-t.y)<p.r+t.r-.0001)){
      p.x=safeX;p.y=safeY;
    }
  }
}
function remaining(w,route='123'){
  return w.settings.cooldown?Math.max(0,(w.cooldown[route]||0)-w.clock):0;
}
function routeOf(chain){return chain.startsWith('2')?'213':'123'}
function allowed(w,q,route){
  return w.demo&&!q.basic&&!q.blocked?.includes(route)&&!remaining(w,route);
}
function windowTicks(w){
  return !w.fire1&&w.chain.length===2?Hz:frames(w.settings.window);
}
function focusAmount(w){
  const u=w.slow/focusSteps;
  return u*u*(3-2*u);
}
function focusing(w){
  return w.demo&&w.settings.slow&&w.chain.length===2&&(!w.queue.length||(!w.classic&&w.queue[0].latched));
}
function advanceClock(w){
  const first=w.queue[0];
  if(w.chain&&(!w.demo||remaining(w,routeOf(w.chain))||(first?.pressed??w.clock)-w.last>windowTicks(w))){
    w.chain='';feedback(w,'未衔接 · 已超时');
  }
  if(!w.classic&&w.chain.length===2&&first?.id===3&&allowed(w,first,w.chain+'3'))first.latched=true;
  if(!w.classic&&w.chain.length===1&&first&&w.queue[1]?.id===3){
    const route=w.chain+first.id+'3';
    if(examples[route]&&allowed(w,first,route)&&allowed(w,w.queue[1],route))first.paired=true;
  }
  const active=focusing(w);
  if(w.fire1){
    // Archived fire-1 tapes used a half-speed ramp and a shared window.
    w.slow=clamp(w.slow+(active?1:-1),0,18);
    w.phase+=11664-w.slow**2*(54-2*w.slow);
    if(w.phase<11664)return false;
    w.phase-=11664;return true;
  }
  // A valid third edge owns the next transition, regardless of hit stop or buffer tuning.
  if(w.classic&&w.chain==='12'&&first?.id===3&&!first.basic)first.latched=true;
  // Latch on input time. Finish the existing ramp and hold its peak for five steps.
  // Simulation resumes first so cancel frames and hit stops can finish under the lens.
  const compress=active&&(!first?.latched||w.peak<5);
  w.slow=clamp(w.slow+(compress?3:-2),0,focusSteps);
  if(active){
    w.release=-1;
    if(w.slow===focusSteps)w.peak++;
    w.camera=w.peak?1:focusAmount(w);
  }else{
    w.peak=0;
    if(w.release>=0){
      const u=clamp(++w.release/24,0,1);
      w.camera=(1+8*u)*Math.exp(-8*u)*(1-u*u);
      if(u===1)w.release=-1;
    }else w.camera=focusAmount(w);
  }
  w.scale=(100-(100-w.settings.focus)*focusAmount(w))/100;
  // Exactly 0.10..0.20 at full focus; accumulate in integral substeps.
  const unit=100*focusSteps**3;
  w.phase+=unit-(100-w.settings.focus)*w.slow**2*(3*focusSteps-2*w.slow);
  if(w.phase<unit)return false;
  w.phase-=unit;return true;
}
function feedback(w,text){
  w.result=text;w.until=w.clock+Hz;
}
function enqueue(w,id,x,y){
  if(!Number.isInteger(id)||!actions[id-1])return;
  if(w.queue.length>=3){w.info='输入队列已满';w.infoTick=w.tick;return;}
  const len=Math.hypot(x,y);
  const face=w.queue.at(-1)||{x:w.p.fx,y:w.p.fy};
  w.queue.push({id,x:len?x/len:w.legacy?0:face.x,y:len?y/len:w.legacy?0:face.y,
    time:w.tick,pressed:w.clock,blocked:routes.filter(k=>remaining(w,k)),
    basic:!w.demo||(w.classic?remaining(w)>0:routes.every(k=>remaining(w,k)))});
}
function begin(w,q){
  const p=w.p, t=w.tick, spec=(w.legacy?oldActions:actions)[q.id-1];
  if(q.x||q.y){p.fx=q.x;p.fy=q.y}
  let recipe,boost;
  if(w.legacy){
    const digits=(w.chain+q.id).slice(-3);
    recipe=w.demo?oldExamples[digits]:null;
    boost=recipe&&(w.cooldown[digits]||0)<=t;
    if(boost)w.cooldown[digits]=t+recipe.cd;
    w.chain=recipe?'':digits.endsWith('12')?'12':digits.endsWith('1')?'1':'';
    w.last=t;
  }else if(!w.classic){
    const prior=w.chain,full=prior+q.id;
    recipe=examples[full]&&allowed(w,q,full)?examples[full]:null;
    boost=!!recipe;
    w.chain='';
    if(boost){
      if(w.settings.cooldown){
        w.cooldown[full]=w.clock+recipe.cd;
        for(const pending of w.queue)pending.blocked.push(full);
      }
      if(w.settings.slow&&w.camera===1)w.release=0;
      feedback(w,'已衔接 · '+recipe.name);
    }else{
      // Retain only the longest eligible suffix. 121 can become 21, and vice versa.
      for(const length of [2,1]){
        const prefix=full.slice(-length),route=routeOf(prefix);
        if(route.startsWith(prefix)&&allowed(w,q,route)){
          if(prefix.length===2&&w.previous?.blocked.includes(route))continue;
          w.chain=prefix;break;
        }
      }
      if(w.chain.length===2){
        const next=w.queue[0];
        if(next?.id===3&&allowed(w,next,w.chain+'3'))next.latched=true;
      }else if(prior)feedback(w,'衔接中断');
      else if(w.until<=w.clock)feedback(w,'独立施放');
    }
    w.previous=q;w.last=w.clock;
  }else{
    // A key pressed inside cooldown stays independent even if it executes after expiry.
    const eligible=w.demo&&!q.basic&&!remaining(w);
    const digits=eligible?w.chain+q.id:'';
    recipe=examples[digits];boost=!!recipe;
    if(boost){
      if(w.settings.cooldown){
        w.cooldown['123']=w.clock+recipe.cd;
        for(const pending of w.queue)pending.basic=true;
      }
      feedback(w,'已衔接 · 旋焰横扫');
    }else if(w.chain&&digits!=='12')feedback(w,'衔接中断');
    else if(!w.chain&&w.until<=w.clock)feedback(w,'独立施放');
    w.chain=digits==='12'?'12':digits.endsWith('1')?'1':'';
    w.last=w.clock;
  }
  const m=boost?{...spec,...recipe}:spec;
  w.log.push({id:q.id,time:t,clock:w.clock,boost:!!boost,basic:q.basic});if(w.log.length>6)w.log.shift();
  w.current={...m,id:q.id,age:0,fx:p.fx,fy:p.fy,hit:false,boost:!!boost,
    travel:w.legacy?(q.id===3?w.settings.stride*(boost?1.2:1):m.lunge):m.kind==='dash'?w.settings.stride:m.lunge};
  const a=w.current;
  if(a.kind==='dash')w.dash={x:p.x,y:p.y,fx:p.fx,fy:p.fy,speed:0,length:a.travel};
  if(a.kind==='wing')launchWing(w,a);
  if(a.kind==='fire'){
    a.cast=++w.cast;a.start=Math.atan2(p.fy,p.fx);
    if(boost){
      a.delay=frames(w.settings.delay);a.spin=frames(w.settings.spin);
      a.active=a.delay+a.spin+1;a.duration=a.active+12;a.cancel=a.active;
    }
  }
  w.info=m.name+(!w.legacy&&!boost&&!w.chain?' · 独立':'');
  w.infoTick=t;
  w.events.push({type:'start',id:q.id,boost:!!boost});
}
function exertion(a){
  const peak=a.delay+a.spin*.26;
  const u=clamp(a.age<peak?a.age/peak:(a.delay+a.spin-a.age)/(a.delay+a.spin-peak),0,1);
  return u*u*(3-2*u);
}
function step(w,input){
  const {p,map,settings:s}=w;
  w.events.length=0;
  let x=input.x||0,y=input.y||0;
  const magnitude=Math.hypot(x,y);
  if(magnitude>1){x/=magnitude;y/=magnitude}
  w.clock++;
  if(!w.legacy&&!s.cooldown)for(const k of routes)delete w.cooldown[k];
  for(const z of input.actions||[])enqueue(w,z.id,z.x,z.y);
  if(!w.legacy&&!advanceClock(w))return;
  if(w.hitstop>0){w.hitstop--;return;}
  w.tick++;
  w.flash=Math.max(0,w.flash-1);
  if(w.legacy&&(w.tick-w.last)*1000>Hz*s.window)w.chain='';
  if(w.current&&++w.current.age>=w.current.duration)w.current=null;
  // The committed turn owns the actor. Keep follow-ups visible and buffered until release.
  if(w.current?.boost&&w.current.age<w.current.cancel&&w.queue.length&&!w.legacy)w.queue[0].time=w.tick;
  while(w.queue.length && !w.queue[0].latched && !w.queue[0].paired && (w.tick-w.queue[0].time-1)*1000>Hz*s.buffer){
    w.queue.shift();
    if(!w.legacy){w.chain='';feedback(w,'未衔接 · 输入过期');}
    w.info='提前输入已过期';w.infoTick=w.tick;
  }
  const latch=w.queue[0]?.latched&&!w.classic;
  const ready=!latch||!s.slow||w.peak>=5;
  const blend=latch&&w.chain==='21'&&w.current?.kind==='dash'&&w.current.age>=4;
  if(w.queue.length&&ready&&(blend||!w.current||w.current.age>=w.current.cancel)){
    begin(w,w.queue.shift());
    // The next edge now owns the buffer. It never expires behind a valid earlier edge.
    if(w.queue.length)w.queue[0].time=w.tick;
  }
  const a=w.current, oldX=p.x,oldY=p.y;
  if(!a&&magnitude){p.fx=x/Math.hypot(x,y);p.fy=y/Math.hypot(x,y)}
  const dash=a&&(w.legacy?a.id===3:a.kind==='dash'||a.kind==='wing')&&a.age<a.wind+a.active;
  if(a?.boost&&a.kind==='fire'){
    const u=clamp((a.age-a.delay)/a.spin,0,1);
    const angle=a.start+2*Math.PI*(u-.055*Math.sin(u*2*Math.PI));
    a.fx=p.fx=Math.cos(angle);a.fy=p.fy=Math.sin(angle);
    if(a.age===a.delay)w.events.push({type:'whirl'});
  }
  const powered=a?.boost&&a.kind==='fire'&&!w.fire1;
  const factor=dash ? 0 : powered ? 1-.56*exertion(a) : a&&a.age<a.cancel ? .52 : 1;
  const gx=x*s.speed*factor, gy=y*s.speed*factor;
  const dx=gx-p.vx,dy=gy-p.vy;
  if(!magnitude||dash)p.turning=false;
  else if(gx*p.vx+gy*p.vy<0)p.turning=true;
  const time=!magnitude?s.brake:p.turning?s.turn:s.accel;
  const gain=time===0||dash?1:Math.min(1,s.speed*(p.turning?2:1)*1000*dt/time/(Math.hypot(dx,dy)||1));
  if(gain===1)p.turning=false;
  p.vx+=dx*gain;p.vy+=dy*gain;
  let mx=p.vx*dt,my=p.vy*dt;
  const active=a&&a.age>=a.wind&&a.age<a.wind+a.active;
  if(active&&a.kind==='wing'){
    const d=w.dash,u=(a.age+1)/a.active;
    // Cubic Hermite joins the measured dash velocity to a zero-speed endpoint.
    const desired=a.left*u*u*(3-2*u)+a.tangent*u*(1-u)**2;
    const delta=clamp(desired-((p.x-a.x)*d.fx+(p.y-a.y)*d.fy),0,12);
    mx+=delta*d.fx;my+=delta*d.fy;
  }else if(active){
    const i=a.age-a.wind;
    const dist=a.travel*(2*(a.active-i)-1)/(a.active*a.active);
    mx+=dist*a.fx;my+=dist*a.fy;
  }
  move(p,mx,my,map,w.targets);
  const distance=Math.hypot(p.x-oldX,p.y-oldY);
  if(w.dash&&a?.kind!=='wing')w.dash.speed=a?.kind==='dash'?Math.max(0,(p.x-oldX)*w.dash.fx+(p.y-oldY)*w.dash.fy):0;
  p.speed=distance*Hz;
  p.walk+=(Math.min(1,p.speed/s.speed)-p.walk)*.34;
  p.cycle+=distance*.153;
  if(!w.legacy){combat(w,a,active);return;}
  const target=map.target;
  if(target&&active&&!a.hit){
    const tx=target.x-p.x,ty=target.y-p.y,d=Math.hypot(tx,ty);
    if(d<=a.reach+target.r && tx*a.fx+ty*a.fy>=a.dot*d && !map.props.some(o=>crosses(p,target,o))){
      a.hit=true;w.hits++;w.flash=22;
      w.hitstop=Math.round(s.stop*Hz*.001*a.power);
      w.shakeX=tx/d*a.power;w.shakeY=ty/d*a.power;
      w.events.push({type:'hit',id:a.id,boost:a.boost,power:a.power,x:target.x,y:target.y,dx:tx/d,dy:ty/d});
      w.info=a.name+' · 命中'; w.infoTick=w.tick;
    }
  }
}
// Cast rays stay in world space. An advancing front and widening residue share one envelope.
function limitRay(map,x,y,fx,fy,reach){
  const b=map.bounds;
  let d=reach;
  for(const [q,u,min,max] of [[x,fx,b.x,b.x+b.w],[y,fy,b.y,b.y+b.h]]){
    if(Math.abs(u)>1e-8)d=Math.min(d,((u>0?max:min)-q)/u);
  }
  for(const o of map.props){
    let lo=0,hi=d;
    for(const [q,u,start,end] of [[x,fx,o.x,o.x+o.w],[y,fy,o.y,o.y+o.h]]){
      if(Math.abs(u)<1e-8){if(q<start||q>end){hi=-1;break}continue}
      const a=(start-q)/u,z=(end-q)/u;
      lo=Math.max(lo,Math.min(a,z));hi=Math.min(hi,Math.max(a,z));
    }
    if(hi>=lo)d=lo;
  }
  return d;
}
function emit(w,a){
  const {x,y}=w.p,fx=a.fx,fy=a.fy;
  const sweep=a.boost&&a.age>=a.delay;
  const reach=limitRay(w.map,x,y,fx,fy,a.reach);
  if(reach<9)return;
  const wall=sweep&&!w.fire1;
  const ignition=a.boost&&!sweep&&!w.fire1;
  const life=frames(w.settings.linger);
  w.flames.push({x,y,fx,fy,age:0,life:ignition?Math.min(39,life):life,reach,sweep,wall,power:wall?exertion(a):0,
    cast:a.cast,seed:w.tick,front:0,tail:0,width:0});
}
function impact(w,t,a,force){
  const origin=a.origin||w.p;
  const x=t.x-origin.x,y=t.y-origin.y,d=Math.hypot(x,y)||1;
  t.dx=a.forward?a.fx:x/d;t.dy=a.forward?a.fy:y/d;t.flash=23;
  if(force>0){
    t.vx=t.dx*force*6;t.vy=t.dy*force*6;t.wait=178;
  }
  w.hits++;
  w.events.push({type:'hit',id:a.id,power:a.power,boost:a.boost,x:t.x,y:t.y,dx:t.dx,dy:t.dy});
  if(w.current?.id===a.id) {w.info=w.current.name+' · 命中';w.infoTick=w.tick;}
  if(a.kind!=='fire'&&!a.forward)w.hitstop=Math.max(w.hitstop,Math.round(w.settings.stop*Hz*.001*a.power));
}
function launchWing(w,a){
  const d=w.dash,p=w.p;
  const travelled=(p.x-d.x)*d.fx+(p.y-d.y)*d.fy;
  a.x=p.x;a.y=p.y;a.left=Math.max(0,2*d.length-travelled);
  a.active=clamp(Math.ceil(a.left/4.8),22,56);
  a.tangent=Math.min(2.5*a.left,d.speed*a.active);
  a.duration=a.active+10;a.cancel=a.active;
  a.cast=++w.cast;
  w.wings.push({x:p.x,y:p.y,fx:a.fx,fy:a.fy,reach:a.reach,age:0,cast:a.cast,
    duration:42,life:clamp(frames(w.settings.linger*.45),20,60),trail:[],hit:new Set()});
}
// Flanks are swept continuously in the cast's own forward/lateral coordinates.
// The same sampled curves drive drawing and contact. Occluded spans split the ribbon.
function wingCurve(w,v){
  const u=v.age/v.duration,tip=14+(v.reach-14)*u*(1.18-.18*u);
  const span=5+114*(1-(1-u)**2);
  const nodes=[],b=w.map.bounds;
  for(let i=-28;i<=28;i++){
    const k=Math.abs(i)/28,side=span*i/28;
    const back=span*(.72*k+.26*k*k+.095*Math.sin(k*Math.PI*1.8));
    const along=tip-back;
    const x=v.x+v.fx*along-v.fy*side,y=v.y+v.fy*along+v.fx*side;
    const node={x,y};
    nodes.push(x<b.x||x>b.x+b.w||y<b.y||y>b.y+b.h||w.map.props.some(o=>crosses(v,node,o))?null:node);
  }
  return nodes;
}
function nearSegment(t,a,b){
  if(!a||!b)return false;
  const dx=b.x-a.x,dy=b.y-a.y;
  const u=clamp(((t.x-a.x)*dx+(t.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);
  return Math.hypot(t.x-a.x-u*dx,t.y-a.y-u*dy)<=t.r+6;
}
function advanceWings(w){
  for(let i=w.wings.length-1;i>=0;i--){
    const v=w.wings[i];
    v.age++;
    if(v.age>v.duration+v.life){w.wings.splice(i,1);continue}
    while(v.trail.length&&v.trail[0].age<=v.age-v.life)v.trail.shift();
    if(v.age>v.duration)continue;
    const nodes=wingCurve(w,v);
    for(const t of w.targets){
      if(v.hit.has(t)||w.map.props.some(o=>crosses(v,t,o)))continue;
      if(!nodes.some((p,j)=>p&&(nearSegment(t,p,nodes[j-1]||p)||nearSegment(t,p,v.nodes?.[j]))))continue;
      v.hit.add(t);t.wing=v.cast;
      impact(w,t,{id:3,kind:'wing',forward:true,boost:true,power:1.9,fx:v.fx,fy:v.fy},w.settings.force*1.6);
    }
    v.nodes=nodes;
    if(v.age%3===0||v.age===1)v.trail.push({nodes,age:v.age});
  }
}
function combat(w,a,active){
  const p=w.p,others=[p,...w.targets];
  for(const t of w.targets){
    t.flash=Math.max(0,t.flash-1);
    if(t.wait){
      t.wait--;
      move(t,t.vx*dt,t.vy*dt,w.map,others);
      t.vx*=.95;t.vy*=.95;
    }else{
      const d=Math.hypot(t.hx-t.x,t.hy-t.y);
      if(d>.01){
        const s=Math.min(1,85*dt/d);
        move(t,(t.hx-t.x)*s,(t.hy-t.y)*s,w.map,others);
      }
    }
    if(!active||a.kind==='fire'||a.kind==='wing')continue;
    const x=t.x-p.x,y=t.y-p.y,d=Math.hypot(x,y);
    if(d>a.reach+t.r||a.fx*x+a.fy*y<a.dot*d||w.map.props.some(o=>crosses(p,t,o)))continue;
    if(!a.contacts)a.contacts=new Set();
    if(a.contacts.has(t))continue;
    a.contacts.add(t);impact(w,t,a,a.kind==='sweep'?14:0);
  }
  if(w.wings.length)advanceWings(w);
  if(active&&a.kind==='fire'&&(a.age%2===0||a.age===a.delay||a.age===a.active-1))emit(w,a);
  for(let i=w.flames.length-1;i>=0;i--){
    const f=w.flames[i];
    if(++f.age>f.life){w.flames.splice(i,1);continue}
    const q=f.age/f.life;
    if(f.wall){
      // Each slice peels away from its emission point. The rendered crest and contact
      // band use the same radius, including the stop at the nearest solid.
      const travel=18+140*(1-Math.exp(-f.age/16));
      f.front=Math.min(f.reach,travel);
      f.tail=Math.max(9,f.front-18-7*(1-q));
      f.width=8+q*12;
    }else{
      f.front=Math.min(f.reach,19+f.age*7.2);
      f.tail=Math.min(f.front,10+Math.max(0,f.age-5)*.87);
      f.width=(f.sweep?6:8)+q*17;
    }
    for(const t of w.targets){
      const key=f.sweep?'spin':'fire';
      if(t[key]>=f.cast||q>.84||f.front<=f.tail)continue;
      const ox=t.x-f.x,oy=t.y-f.y,u=ox*f.fx+oy*f.fy,side=Math.abs(ox*f.fy-oy*f.fx);
      if(u<f.tail-t.r||u>f.front+t.r||side>f.width+t.r+Math.max(u,0)*.07)continue;
      if(w.map.props.some(o=>crosses(f,t,o)))continue;
      t[key]=f.cast;
      impact(w,t,{id:3,origin:f,kind:'fire',name:f.sweep?'旋焰横扫':'喷火',power:f.sweep?1.9:.82,boost:f.sweep},f.sweep?w.settings.force:7);
    }
  }
}
globalThis.CitySim={Hz,dt,defaults,tune,actions,examples,routes,routeOf,remaining,windowTicks,focusAmount,focusing,clamp,blocked,inside,create,step,resetInputs};
})();
