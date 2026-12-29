/* Original secondary tornado disturbances. World XY + elevation Z, actual
   continuous parcels, shared radial/axial flow, no screen-space ring. */
'use strict';
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},rnd=(i,k)=>{let v=Math.imul(i+17,374761393)^Math.imul(k+99,668265263);v=Math.imul(v^(v>>>13),1274126177);return ((v^(v>>>16))>>>0)/4294967296};
const len=(x,y,z=0)=>Math.hypot(x,y,z),mix=(a,b,u)=>a+(b-a)*u;
function velocity(p,anchor,age,power,dir=1){
 const rx=p.x-anchor.x,ry=p.y-anchor.y,z=p.z-anchor.z,r=Math.hypot(rx,ry),nx=rx/Math.max(r,2),ny=ry/Math.max(r,2);
 const h=clamp(z/125),core=13+43*h**.86,edge=59+8*h,near=Math.exp(-(((r-core)/34)**2)),inside=smooth((edge-r+15)/43);
 // Narrow radial entry at low/mid heights, coherent co-rotation, updraft.
 // High material is gently released and thinned, not trapped on one orbit.
 const influx=clamp((r-core)*.045,-.44,1.5)*(1-.42*smooth((h-.70)/.28));
 const tang=Math.min(5.1,r*(.064+.034*smooth(1-h)))*(.75+.25*near);
 const vz=(.68+1.65*inside)*(1-.30*smooth((h-.86)/.14));
 const drift=.20*Math.sin(age*.086+z*.027+Math.atan2(ry,rx)*2)+.10*Math.sin(p.seed*.9+age*.19);
 const radial=(influx+drift)*power,twist=tang*power*dir;
 return {x:-nx*radial-ny*twist,y:-ny*radial+nx*twist,z:vz*power};
}
function seedParcel(id,t,anchor,heading,releaseAge){
 const lane=id%4,group=Math.floor(id/4),phase=(lane*TAU/4)+heading+.23*Math.sin(group*.69+lane*.9);
 const high=(group%5===3||group%5===4),z=high?38+41*rnd(id,2):3+15*rnd(id,3);
 const r=high?35+17*rnd(id,4):47+11*rnd(id,4);
 const a=phase+(rnd(id,6)-.5)*.36;
 const x=anchor.x+r*Math.cos(a),y=anchor.y+r*Math.sin(a);
 return {id,seed:id,x,y,z:anchor.z+z,vx:0,vy:0,vz:0,history:[[x,y,anchor.z+z]],birth:t,life:27+Math.floor(13*rnd(id,9))+(high?4:5),width:.68+1.12*rnd(id,11),alpha:.16+.18*rnd(id,12),high,releaseAge};
}
function createClock({seed=17,dir=1}={}){
 let firstControlled=false,particles=[],last=null,first=null,lastAnchor=null,release=null,next=0,lastPlan=null,log={births:[],deaths:[]};
 function push({t,anchor,heading=0,gather=false,sustain=false,releaseNow=false,enabled=true}){
  if(!Number.isFinite(t))throw Error('actual monotonic t required');if(last===t)return lastPlan;
  if(last!==null&&t!==last+1)throw Error('complete world tick stream required');last=t;
  if(anchor){if(![anchor.x,anchor.y,anchor.z].every(Number.isFinite))throw Error('finite world anchor');lastAnchor={...anchor}}
  if(enabled&&(gather||sustain)&&first==null)first=t;if(enabled&&releaseNow&&release==null)release=t;if(sustain)firstControlled=true;
  const age=first==null?0:t-first,relAge=release==null?null:t-release;
  let amplitude=enabled&&gather?smooth(age/12)*.88:enabled&&sustain?.96+.09*Math.sin(t*.047):relAge!=null&&relAge<55?(1-smooth(relAge/55))*.7:0;
  // Emit phase-offset cohorts with several smaller particles in a common lane.
  // Every birth owns its own lifetime, position, velocity and history.
  let emit=lastAnchor&&enabled&&(gather||sustain||relAge!=null&&relAge<26&&!firstControlled);
  if(emit&&amplitude>.08){
   for(let lane=0;lane<4;lane++){
    const gap=[7,9,8,11][lane];
    if((t+lane*3+seed)%gap!==0)continue;
    let id=(next++*4)+lane;
    let p=seedParcel(id,t,lastAnchor,heading,relAge);particles.push(p);log.births.push({id,t,lane,high:p.high,world:[p.x,p.y,p.z]});
   }
  }
  const rows=[];
  for(let i=particles.length-1;i>=0;i--){
   let p=particles[i],u=t-p.birth,cut=u>=p.life||p.z>(lastAnchor?.z??0)+132;
   if(cut){log.deaths.push({id:p.id,t});particles.splice(i,1);continue}
   const f=lastAnchor?velocity(p,lastAnchor,t,amplitude,dir):{x:0,y:0,z:0};
   const response=p.high?.23:.29;
   p.vx=mix(p.vx,f.x,response);p.vy=mix(p.vy,f.y,response);p.vz=mix(p.vz,f.z,response);
   p.x+=p.vx;p.y+=p.vy;p.z+=p.vz;p.history.push([p.x,p.y,p.z]);if(p.history.length>7)p.history.shift();
   const fade=smooth(u/5)*(1-smooth((u-p.life*.63)/(p.life*.37)))*(1-smooth((p.z-(lastAnchor?.z??0)-120)/12))*(enabled?1:.55);
   if(fade<.008||p.history.length<3)continue;
   const tail=p.history.slice(-Math.min(p.history.length,3+p.seed%4)),speed=len(p.vx,p.vy,p.vz);
   if(speed<.14)continue;
   rows.push({id:p.id,kind:'microflow',world:[p.x,p.y,p.z],velocity:[p.vx,p.vy,p.vz],points:tail,width:p.width*(.8+.22*Math.min(2,speed)),alpha:p.alpha*fade,shade:p.seed%4,depth:p.y,anchorY:lastAnchor.y,high:p.high,age:u,life:p.life});
  }
  rows.sort((a,b)=>a.depth-b.depth||a.id-b.id);lastPlan={t,rows,anchor:lastAnchor?{...lastAnchor}:null,release,first};return lastPlan;
 }
 return {push,logs:()=>structuredClone(log)};
}
function demo({anchor={x:430,y:232,z:0},heading=0,until=300}={}){
 const c=createClock(),frames=[];for(let t=0;t<=until;t++)frames.push(c.push({t,anchor,heading,gather:t<55,sustain:t>=55&&t<235,releaseNow:t===235}));
 return {frames,log:c.logs()};
}
function fromNative(states){
 const c=createClock(),frames=[];let lastAnchor=null;for(const s of states){let q=s.sequence,t=q?.worldTick??s.tick;
  let actual=q?.id==='rising'&&q.committed===true;
  const gather=!!(actual&&q.pull&&q.t<91);
  const releaseNow=!!(actual&&q.t>=91&&s.action?.motionId==='motion.uppercut'&&s.action.castId===q.castId);
  if(gather)lastAnchor={x:q.pull.x,y:q.pull.y,z:0};
  if(releaseNow&&q.t===91&&q.pull)lastAnchor={x:q.pull.x,y:q.pull.y,z:0};
  frames.push(c.push({t,anchor:lastAnchor,heading:Math.atan2(q?.dy??0,q?.dx??1),gather,releaseNow,enabled:true}));
 }return {frames,log:c.logs()};
}
// A compact three-dimensional tapered parcel from its actual recent path.
// No full circular outline or additive core; near/far split by ground depth.
function drawRows(c,rows,{front=null,project=(x,y,z)=>[x,y-z],alpha=1}={}){
 for(const row of rows){if(front!==null&&(row.depth>=row.anchorY)!==front)continue;
  const ps=row.points.map(p=>project(...p)),a=ps[0],b=ps.at(-1),dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);if(n<.6)continue;
  const m=ps[Math.floor(ps.length/2)];const w=row.width,cx=-dy/n*w,cy=dx/n*w;
  c.save();c.globalAlpha*=alpha*row.alpha*(front===false?.72:1);c.fillStyle=['#b6c5c5','#9db8ba','#d6d9ce','#839fa5'][row.shade];
  c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(m[0]+cx,m[1]+cy);c.lineTo(b[0]+cx*.24,b[1]+cy*.24);c.lineTo(b[0]-cx*.24,b[1]-cy*.24);c.lineTo(m[0]-cx*.56,m[1]-cy*.56);c.closePath();c.fill();c.restore()
 }
}
class Microflow {
 constructor(A,{center={x:430,y:232,z:0},start=0,stop=235,seed=71,dir=1,heading=0}={}){this.center={...center};this.start=start;this.stop=stop;this.heading=heading;this.clock=createClock({seed,dir});this.frame=null}
 push(worldTick){const t=typeof worldTick==='number'?worldTick:worldTick?.tick;const age=t-this.start;
  this.frame=this.clock.push({t,anchor:this.center,heading:this.heading,gather:age>=0&&age<55,sustain:age>=55&&t<this.stop,releaseNow:t===this.stop});return this.frame}
 rows(state){if(!this.frame)return [];const center=this.center,project=(x,y,z)=>[x,center.y+.53*(y-center.y)-(z-center.z)];
 return this.frame.rows.map(row=>({id:row.id,kind:row.kind,depth:center.y+.53*(row.depth-center.y),world:row.world,velocity:row.velocity,paint:c=>drawRows(c,[row],{project})})) }
}
module.exports={velocity,createClock,demo,fromNative,drawRows,Microflow};
