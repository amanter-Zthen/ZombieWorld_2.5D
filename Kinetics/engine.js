/* The controller binds input edges once. Selection, motion and drawing
   have distinct contracts and do not depend on a particular keyboard. */
(() => {
'use strict';
const C=CitySim,Hz=C.Hz,AIR=96,APEX=46;
const point=(x,y)=>({x,y});
function unit(x,y){const n=Math.hypot(x,y)||1;return point(x/n,y/n)}
// Practice options are fixed for a whole run. The defaults leave every rule unchanged.
const standard=Object.freeze({focus:false,focusPercent:15,combos:true,cooldown:true,physicalWindow:72});
function tuning(raw){
  const given=raw??{},out={...standard,...given};
  const integer=(n,low,high)=>Number.isInteger(n)&&n>=low&&n<=high;
  if(typeof given!=='object'||Array.isArray(given)||Object.keys(out).length!==Object.keys(standard).length||
    ['focus','combos','cooldown'].some(k=>typeof out[k]!=='boolean')||
    !integer(out.focusPercent,10,50)||!integer(out.physicalWindow,24,120))throw new RangeError('无效练习设置');
  return Object.freeze(out);
}
const recipes=(catalog,kit,practice)=>practice.combos?catalog.available(kit):[];
function create({catalog=BodyKit,kit=catalog.defaults(),seed=1,layout=null,practice=null,scene=null}={}){
  const rules=tuning(practice);
  if(scene!==null)scene=CityField.validate(scene);
  const w=CityBodyPort.create(layout,scene);
  w.demo=false;
  Object.assign(w.p,{z:0,vz:0,air:false,land:0});
  for(const [index,t] of w.targets.entries())Object.assign(t,{index,damage:0,z:0,flight:null});
  const cfg=catalog.normalize(kit);
  return {catalog,kit:cfg,scene,practice:rules,rate:1,focus:{armed:false,level:0,phase:0},
    available:recipes(catalog,cfg,rules),seed,random:catalog.streams(seed),w,clock:0,tick:0,freeze:0,
    flight:null,safe:point(w.p.x,w.p.y),action:null,queue:[],chain:[],dash:null,
    cooldown:{},serial:0,events:[],trail:[],counts:{},stats:{actions:0,jumps:0,hits:0,damage:0,
      airborne:0,finishers:0,launches:0}};
}
function emit(g,type,info={}){g.events.push({type,at:g.clock,...info})}
function configure(g,kit){
  const next=g.catalog.normalize(kit);
  if(next.slots.some((k,i)=>k!==g.kit.slots[i])){
    // No smuggling a pending fourth skill through a rebind. Existing attacks
    // finish normally, including residuals. Cooldown belongs to the recipe.
    g.chain=[];g.queue=[];g.available=recipes(g.catalog,next,g.practice);
    emit(g,'rebind');
  }else if((next.disabledRoutes||[]).join()!==(g.kit.disabledRoutes||[]).join()){
    // Retain ordinary actions and unrelated routes. An in-flight move finishes.
    g.available=recipes(g.catalog,next,g.practice);
    g.queue=g.queue.filter(e=>!e.route||g.available.includes(e.route));
    emit(g,'rebind');
  }
  g.kit=next;
}
function remaining(g,key){return Math.max(0,(g.cooldown[key]||0)-g.clock)}
function pendingJump(g){return g.queue.some(e=>e.spec.effect==='jump')}
// Focus slows the scene, never the input clock. Integer phases keep replays exact.
const RAMP=30,UNIT=100*RAMP**3; // +3 per step reaches full focus in 83 ms, -2 leaves it in 125 ms.
const ramp=(level,armed)=>armed?Math.min(RAMP,level+3):Math.max(0,level-2);
const share=(g,level)=>UNIT-(100-g.practice.focusPercent)*level**2*(3*RAMP-2*level);
// Advance the ramp once per input step. The result says whether the scene moves too.
// A prefix still waiting in the queue plays at full speed before the lens closes on it.
function pace(g){
  if(!g.practice.focus)return true;
  const f=g.focus;
  f.armed=!g.queue.length&&offers(g).length>0;
  f.level=ramp(f.level,f.armed);
  const part=share(g,f.level);
  g.rate=part/UNIT;f.phase+=part;
  if(f.phase<UNIT)return false;
  f.phase-=UNIT;return true;
}
// Input steps until the current jump lands, looking no further than the given limit.
// Under focus this runs the same ramp forward, including any contact pause in progress.
function landing(g,limit,armed){
  let n=AIR-g.flight.age,steps=0;
  if(!g.practice.focus)return n;
  let {level,phase}=g.focus;
  for(n+=g.freeze;n>0&&steps<=limit;steps++){
    level=ramp(level,armed);phase+=share(g,level);
    if(phase>=UNIT){phase-=UNIT;n--}
  }
  return steps;
}
function progress(g,key){
  const r=g.catalog.routes[key];
  if(!r||!g.available.includes(key)||g.queue.some(e=>e.route===key))return null;
  // Re-evaluate only a short suffix, permitting 121 -> 21 and shared starts.
  for(let n=Math.min(r.path.length-1,g.chain.length);n>0;n--){
    const offset=g.chain.length-n;
    if(g.chain[offset].at<(g.cooldown[key]||0))continue;
    let good=true;
    for(let j=0;j<n;j++){
      const e=g.chain[offset+j];
      if(e.family!==r.path[j]||j&&e.at-g.chain[offset+j-1].at>r.open){good=false;break}
    }
    if(!good)continue;
    const tuned=r===BodyKit.routes[key]&&!r.element,last=tuned?g.practice.physicalWindow:r.window;
    const ready=n===r.path.length-1,span=ready?last:r.open;
    let left=g.chain.at(-1).at+span-g.clock;
    if(r.air&&r.path.slice(0,n).includes('jump')){
      if(g.flight?.kind==='jump')left=Math.min(left,landing(g,left,ready?!g.queue.length:g.focus.armed));
      else if(!pendingJump(g))continue;
      else if(tuned)left=Math.min(left,AIR); // A queued jump cannot outlast one full arc.
    }
    if(left>=0)return {key,count:n,ready,left,span,next:r.path[n]};
  }
  return null;
}
function offers(g){return g.available.map(k=>progress(g,k)).filter(p=>p?.ready).sort((a,b)=>b.count-a.count)}
function accept(g,q){
  const {kit,catalog:K}=g,k=kit.slots[q.slot-1];
  if(k===null)return;
  if(k==='jump'&&(g.w.p.air||pendingJump(g))){emit(g,'reject',{reason:'air'});return}
  if(g.queue.length>=3){emit(g,'reject',{reason:'queue'});return}
  // Every valid finisher consumes exactly its last edge. A delayed execution
  // cannot reroll, steal a new skill or turn an expired input into a route.
  const offer=offers(g).find(p=>p.next===k);
  const route=offer?.key||'';
  const id=route?K.routes[route].move:K.choose(kit,k,g.random);
  const spec=K.moves[id];
  const prev=g.queue.findLast(e=>e.spec.effect!=='jump')||g.w.p;
  const dir=q.x||q.y?unit(q.x,q.y):point(prev.fx,prev.fy);
  g.queue.push({id,spec,family:k,slot:q.slot,fx:dir.x,fy:dir.y,pressed:g.clock,route});
  if(route){g.chain=[];emit(g,'commit',{route})}
  else{
    g.chain.push({family:k,at:g.clock});
    if(g.chain.length>4)g.chain.shift();
  }
}
function begin(g,edge){
  const {spec}=edge,p=g.w.p,serial=++g.serial;
  if(spec.effect==='jump'){
    g.flight={kind:'jump',age:0};p.air=true;p.land=0;g.stats.jumps++;
    emit(g,'jump');
  }else{
    const prev=g.action;
    const a=g.action={...edge,age:0,serial,wind:spec.wind,active:spec.active,
      cancel:spec.cancel,duration:spec.duration,boost:!!edge.route,hit:new Set()};
    // Keep just the outgoing pose for the view. No queues, hit sets or linked history.
    if(prev?.spec.effect==='strike'&&(prev.spec.animation||spec.animation)&&spec.effect==='strike'){
      a.transition={id:prev.spec.pose,animation:prev.spec.animation,age:prev.age,wind:prev.wind,
        active:prev.active,duration:prev.duration,blend:spec.animation?.blend??4};
    }
    p.fx=a.fx;p.fy=a.fy;
    if(a.family==='dash'&&!a.boost)CityBodyPort.captureDash(g,a);
    if(a.boost){
      if(g.practice.cooldown)g.cooldown[a.route]=g.clock+g.catalog.routes[a.route].cooldown;
      g.stats.finishers++;
      if(spec.motion==='dive'||spec.motion==='rise')
        g.flight={kind:spec.motion,age:0,base:p.z,wind:a.wind};
    }
  }
  g.stats.actions++;g.counts[edge.id]=(g.counts[edge.id]||0)+1;
  const event={serial,slot:edge.slot,id:edge.id,family:edge.family,name:spec.name,air:p.air,at:g.clock,route:edge.route};
  g.trail.push(event);if(g.trail.length>6)g.trail.shift();
  emit(g,'start',event);
}
function runQueue(g){
  while(g.queue.length){
    const e=g.queue[0],a=g.action;
    if(e.spec.effect==='jump'){
      if(a?.boost&&a.age<a.cancel)return;
    }else{
      const lateDive=e.spec.motion==='dive'&&g.flight?.kind==='jump'&&g.flight.age>=AIR-12&&a?.age>=3;
      if(a&&a.age<a.cancel&&!lateDive)return;
      if(e.route&&g.flight?.kind==='jump'&&g.flight.age<(e.spec.motion==='dive'?20:6))return;
    }
    g.queue.shift();begin(g,e);
  }
}
function arc(u){return 4*u*(1-u)}
function flight(g){
  const p=g.w.p,f=g.flight;
  if(!f){if(p.land)p.land--;return}
  const old=p.z;
  let landed=false;
  if(f.kind==='jump'){
    // If a dive was already committed in the air, keep its last airborne
    // pose until the buffered dash hands over. A missed input never hovers.
    const reserved=g.queue.some(e=>e.spec.motion==='dive');
    if(!reserved||f.age<AIR-1)f.age++;
    p.z=APEX*arc(f.age/AIR);landed=f.age>=AIR;
  }else if(f.kind==='dive'){
    p.z=f.base*(1-(f.age/f.wind)**2.5);landed=f.age>=f.wind;f.age++;
  }else{
    // Redirect an existing jump only after the attack edge. The fist rises
    // through the group, followed by a gentler coast to the floor.
    const load=Math.min(1,f.age/f.wind),base=f.base*.82;
    if(f.age<f.wind)p.z=f.base*(1-.18*load);
    else{
      const u=Math.min(1,(f.age-f.wind)/69);
      p.z=base*(1-u)+62*arc(u);landed=u>=1;
    }
    f.age++;
  }
  p.vz=(p.z-old)*Hz;
  if(landed){
    p.z=p.vz=0;p.air=false;p.land=10;g.flight=null;
    if(!pendingJump(g))g.chain=g.chain.slice(g.chain.findLastIndex(e=>e.family==='jump')+1);
    emit(g,'land',{kind:f.kind});
  }
}
function lineOpen(w,a,b){
  return !w.map.props.some(o=>{
    let lo=0,hi=1;
    for(const [from,to,l,h] of [[a.x,b.x,o.x,o.x+o.w],[a.y,b.y,o.y,o.y+o.h]]){
      const d=to-from;
      if(!d){if(from<l||from>h)return false;continue}
      const t1=(l-from)/d,t2=(h-from)/d;
      lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));
    }
    return lo<=hi;
  });
}
const active=a=>!!a&&a.age>=a.wind&&a.age<a.wind+a.active;
// Displacement is the difference of two points on an authored distance curve.
// Changing the timing of a pose cannot change total dash travel.
function impulse(a,stride){
  if(!a||a.spec.effect!=='strike')return point(0,0);
  const {motion,distance=stride}=a.spec;
  if(motion==='dive'&&a.age<a.wind){
    const delta=distance*(2*a.age+1)/(a.wind*a.wind);
    return point(delta*a.fx,delta*a.fy);
  }
  if(!active(a))return point(0,0);
  const u=(a.age-a.wind)/a.active,v=u+1/a.active;
  const smooth=t=>t*t*(3-2*t),brake=t=>1-(1-t)**2;
  const curve={advance:smooth,launch:brake,decelerate:brake,lunge:brake,rise:brake}[motion];
  const span=curve?distance*(curve(v)-curve(u)):0;
  return point(a.fx*span,a.fy*span);
}
function travel(g,x,y){
  const {w,action:a}=g,p=w.p,settings=w.settings,props=w.map.props;
  // Only low fences and posts can be cleared. Preserve a valid landing footprint.
  const low=o=>o.kind==='post'||o.kind==='barrier';
  const blocked=()=>props.some(o=>C.blocked(p.x,p.y,o,p.r));
  const clear=p.z>=19;
  if(!clear&&blocked()){p.x=g.safe.x;p.y=g.safe.y}
  const planted=a?.spec.effect==='strike'&&a.age<a.cancel;
  const factor=planted?a.spec.steer:1;
  const kick=impulse(a||null,settings.stride);
  const len=Math.max(1,Math.hypot(x,y));
  const vx=x/len*factor*settings.speed+kick.x*Hz;
  const vy=y/len*factor*settings.speed+kick.y*Hz;
  const fixed=planted||kick.x||kick.y;
  // The old mover shares one obstacle list. Exempt only a nearby obstacle
  // under the jumper and keep a rollback point for every ground target.
  const over=clear?props.filter(o=>low(o)&&C.blocked(p.x,p.y,o,p.r+18)):[];
  const prior=over.length?w.targets.map(t=>point(t.x,t.y)):null;
  if(prior)w.map.props=props.filter(o=>!over.includes(o));
  // The adapter runs legacy collision, movement, previous casts and target recoil once.
  try{CityBodyPort.step(g,x,y,fixed,vx,vy)}
  finally{w.map.props=props}
  if(prior)for(const t of w.targets)if(over.some(o=>C.blocked(t.x,t.y,o,t.r))){
    t.x=prior[t.index].x;t.y=prior[t.index].y;t.vx=t.vy=0;
  }
  if(fixed){p.vx=x/len*factor*settings.speed;p.vy=y/len*factor*settings.speed}
  if(a&&planted){p.fx=a.fx;p.fy=a.fy}
  if(!blocked())g.safe=point(p.x,p.y);
}
function lift(g,t,a,spec){
  const old=t.z;
  t.flight={age:0,base:old,duration:spec.hang,height:spec.lift};
  g.stats.launches++;
  emit(g,'launch',{target:CityBodyPort.targetId(t),route:a.route,x:t.x,y:t.y});
}
function fall(g){
  for(const t of g.w.targets){
    const f=t.flight;
    if(!f)continue;
    const u=++f.age/f.duration;
    t.z=f.base*(1-u)+f.height*arc(u);
    if(u>=1){t.z=0;t.flight=null;emit(g,'drop',{x:t.x,y:t.y,target:CityBodyPort.targetId(t)})}
  }
}
function impact(g,t,a,spec){
  const p=g.w.p,dir=a.spec.motion==='rise'?point(a.fx,a.fy):unit(t.x-p.x,t.y-p.y);
  t.dx=dir.x;t.dy=dir.y;t.wait=148;
  t.vx=dir.x*spec.push*6;t.vy=dir.y*spec.push*6;
  t.flash=23;
  // Pre-studio tapes have a numeric checksum that includes the legacy counters.
  if(g.legacyValues){t.damage+=spec.damage;g.stats.damage+=spec.damage}
  g.stats.hits++;if(p.air)g.stats.airborne++;
  if(spec.lift)lift(g,t,a,spec);
  g.freeze=Math.max(g.freeze,a.boost?6:2);
  emit(g,'hit',{serial:a.serial,id:a.id,family:a.family,route:a.route,
    target:CityBodyPort.targetId(t),air:p.air,x:t.x,y:t.y-t.z,dx:dir.x,dy:dir.y});
}
function combat(g){
  const {w,action:a}=g,p=w.p;
  if(!active(a)||a.spec.effect!=='strike')return;
  const spec=a.spec,cos=Math.cos(spec.angle*Math.PI/180);
  // The uppercut's follow-through is visible but cannot scoop late entrants.
  if(a.age<spec.contactStart||a.age>spec.contactEnd)return;
  const reach=spec.motion==='dive'?spec.reach*Math.sqrt((a.age-a.wind+1)/a.active):spec.reach;
  for(const t of w.targets){
    const id=CityBodyPort.targetId(t);
    if(a.hit.has(id))continue;
    const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy);
    if(spec.pose==='sweep'){
      const angle=Math.atan2(a.fx*dy-a.fy*dx,a.fx*dx+a.fy*dy);
      const tip=-1.75+3.5*(a.age-a.wind)/(a.active-1);
      if(Math.abs(angle-tip)>.54)continue;
    }
    const dz=a.boost?0:Math.max(0,Math.abs(p.z-t.z)-22);
    if(spec.motion==='dive'&&t.z>16)continue;
    if(Math.hypot(d,dz)>reach+t.r||dx*a.fx+dy*a.fy<cos*d-1e-6||!lineOpen(w,p,t))continue;
    a.hit.add(id);impact(g,t,a,spec);
  }
}
function step(g,input={}){
  const {x=0,y=0,edges=[],kit}=input;
  const axis=n=>n===-1||n===0||n===1;
  if(!axis(x)||!axis(y)||!Array.isArray(edges)||edges.length>8||edges.some(e=>!e||
     ![1,2,3].includes(e.slot)||!axis(e.x??x)||!axis(e.y??y)))throw new RangeError('无效体术输入');
  g.events.length=0;
  if(kit)configure(g,kit);
  g.clock++;
  for(const edge of edges)accept(g,{slot:edge.slot,x:edge.x??x,y:edge.y??y});
  if(!pace(g))return g;
  if(g.freeze){g.freeze--;return g}
  g.tick++;
  if(g.action&&++g.action.age>=g.action.duration)g.action=null;
  runQueue(g);flight(g);fall(g);
  travel(g,x,y);combat(g);
  return g;
}
globalThis.BodySim=Object.freeze({create,configure,step,remaining,offers,progress,active,impulse,lineOpen,Hz,AIR,APEX});
})();
