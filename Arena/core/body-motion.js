/* One display track per live state. No saved gait phase, rendered-frame feedback
   or queue ownership. Simulation snapshots remain valid without a renderer. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const smooth=t=>t*t*(3-2*t);
  const walk='walk', brake='brake', still='idle', flight='air', returning='return';

  function between(from,to,t) {
    if (t<=0 && from.dx===to.dx && from.dy===to.dy) return from;
    if (t>=1) return to;
    const k=smooth(t),q=to.q.slice();
    for(let i=0;i<q.length;i++) q[i]=from.q[i]+(q[i]-from.q[i])*k;
    // Native facing is already rate limited in world.turn. Applying a
    // second turn curve there would stall, then whip through the middle.
    if (from.native===1 && to.native===1) return {q,dx:to.dx,dy:to.dy,native:1};
    // Follow the short arc even when a turn crosses -pi. Never lerp heading
    // components through a zero-length vector during an about-face.
    const angle=Math.atan2(from.dx*to.dy-from.dy*to.dx,from.dx*to.dx+from.dy*to.dy)*k;
    const c=Math.cos(angle),s=Math.sin(angle);
    return {q,dx:from.dx*c-from.dy*s,dy:from.dy*c+from.dx*s,native:from.native+(to.native-from.native)*k};
  }

  // Measure in completed world ticks. An active strike always uses the
  // authored pose, even when a replacement was accepted a tick ago.
  function room(s) {
    if(s.shape)return 0;
    const q=s.sequence,a=s.action;
    if(q)return q.contact>=q.t ? Math.min(6,q.contact-q.t) : 5;
    if(a){
      // Give a short anticipation its own time before takeoff. Blending
      // for the whole wind-up erased the leg load on a neutral jump.
      const m=A.motionById(a.motionId);
      // Let the first weight shift read before a short physical attack.
      // Its impact remains the pure native sample on the same tick.
      const physical=['rush','slide','punch','kick','sweep'].includes(m.role);
      const span=m.role==='jump'?2:physical?3:5;
      return Math.max(0,Math.min(span,m.wind+1-a.age));
    }
    return 6;
  }

  // A reach-assisted strike crosses more ground than the authored plant.
  // Carry its lead foot through the extra approach until the floor is in
  // reach. Measure the additional travel after collision, so a vanished
  // target or a wall cannot keep moving the foot along an imaginary path.
  function approachStep(r,a,vx,vy,target) {
    const m=A.motionById(a.motionId), end=m.wind+m.active;
    if(!m.support || a.age>end)return;
    const i=m.support==='left'?18:15;
    const delta=A.motionSample(m,a.age).distance-A.motionSample(m,a.age-1).distance;
    const gain=smooth(a.age/end)-smooth((a.age-1)/end);
    const extra=Math.max(0,Math.hypot(vx,vy)-delta);
    const remaining=extra*(1-smooth(a.age/end))/gain;
    const q=target.q, step=smooth(Math.min(1,a.age/m.wind));
    const last=r.cast===a.castId ? r.catchUp : 0;
    const lift=smooth(Math.min(1,Math.max(0,(remaining-4)/6)))*step;
    // Depart with a bent knee. Once the remaining distance fits in the
    // stride, the shoe can settle and stay in place through the strike.
    const ahead=Math.min(6*step,remaining);
    r.catchUp=Math.max(ahead,(last||0)-4);
    q[i+2]=Math.max(q[i+2],1+lift*3.2);
    const side=i===18?-3.1:3.1, lateral=q[i]-q[0]-side*Math.cos(q[6]);
    const aheadLimit=q[1]-side*Math.sin(q[6])+
      Math.sqrt(Math.max(0,18.4**2-lateral**2-(q[2]-q[i+2])**2));
    q[i+1]+=Math.min(r.catchUp,Math.max(0,aheadLimit-q[i+1]));
  }

  A.makeBodyMotion=sample=>{
    const tracks=new WeakMap();
    function read(s) {
      const r=tracks.get(s);
      return r && r.tick===s.tick && r.action===s.action && r.sequence===s.sequence ? r : null;
    }
    function step(s,oldX,oldY) {
      const p=s.player,q=s.sequence,a=s.action;
      if(!A.stride || (q && !A.performance) || s.legacyMotion)return;
      const vx=p.x-oldX,vy=p.y-oldY;
      let r=tracks.get(s);
      if(!r || r.tick+1!==s.tick) {
        const spawn=s.tick===1 ? A.nativePose(A.entity('initial',oldX,oldY,p.r,'player'),null,0) : null;
        r={gait:A.stride.create(),pose:spawn,origin:null,owner:still,skew:0};
        tracks.set(s,r);
      }
      const returningNow=s.idleReturn && !s.move.x && !s.move.y && !s.queue.length;
      // Jump returns ground steering before its recovery clip ends. Follow
      // that first real step while keeping the upper body's impact response.
      const jump=a?.motionId==='motion.jump' && !q && !p.z && A.motionById(a.motionId);
      const landed=jump && a.age>=jump.wind+jump.active;
      const free=!q && (!a || landed) && !p.z && !returningNow;
      const moving=free && Math.hypot(vx,vy)>1e-6 && !!(s.move.x || s.move.y);
      const stride=r.owner===walk || r.owner===brake;
      let owner=q ? q.id : a ? a.motionId : returningNow ? returning : p.z ? flight : moving ? walk : still;
      if(landed && (moving||stride))owner=moving?walk:brake;
      const cast=landed ? undefined : q?.castId ?? a?.castId;
      let target;
      if(free && (moving || stride)){
        // Undo the .56 forward foreshortening for a diagonal step. Ease
        // only this small correction. Combat still owns its true facing.
        const goal=moving?Math.atan2(.44*p.fx*p.fy,.56*p.fx*p.fx+p.fy*p.fy):0;
        r.skew+=Math.max(-.048,Math.min(.048,goal-r.skew));
        const c=Math.cos(r.skew),b=Math.sin(r.skew);
        const dx=c*p.fx-b*p.fy,dy=b*p.fx+c*p.fy;
        const gait=A.stride.step(r.gait,moving?vx:0,moving?vy:0,dx,dy);
        if(!moving && !r.gait.rest)owner=brake;
        if(moving || owner===brake){
          target={q:gait.slice(),dx,dy,native:1};
          if(p.recover){
            target=between(sample(s),target,1-p.recover/10);
            // This is a display copy. The contact foot belongs to the
            // step immediately, even at maximum landing compression.
            if(landed)for(let i=15;i<21;i++)target.q[i]=gait[i];
          }
        }
      }else if(stride){
        // A vault, attack or roll has its own feet. Never wake a step
        // suspended mid-swing across a whole cast or an airborne interval.
        r.gait=A.stride.create();
        r.skew=0;
      }
      target??=sample(s);
      if(!q && !p.z && a?.approach?.extra>0 && a.approach.shiftX===undefined)
        approachStep(r,a,vx,vy,target);
      else r.catchUp=0;
      const turn=moving && r.owner===walk && vx*r.vx+vy*r.vy<=0;
      const change=r.owner!==owner || r.cast!==cast;
      if(change || turn) {
        // Leave the existing authored return, dropped-key release and
        // native cancel blends alone. A free step needs its own outgoing
        // sample because the combat bridge only remembers the legacy gait.
        const handoff=a?.returnFrom || a?.transition?.returnFrom;
        const ownJoin=!stride && (q?.bridge || a?.transition);
        const skip=owner===returning || (landed && !stride) ||
          (handoff && s.tick-handoff.tick<8) || ownJoin;
        r.span=skip ? 0 : free && !turn && (stride || r.owner===still) ? 3 : room(s);
        r.origin=r.span ? r.pose : null;
        r.start=s.tick;
      }
      const age=s.tick-r.start;
      if(age>=r.span || s.shape || (q && q.t===q.contact))r.origin=null;
      r.pose=r.origin ? between(r.origin,target,age/r.span) : target;
      // The native painter uses its own shoulder sockets and depth basis,
      // even on the first free frame after an authored cast.
      if(!q && owner!==returning && r.pose.native!==1 && target.native===1)
        r.pose={...r.pose,native:1};
      r.owner=owner;r.cast=cast;r.tick=s.tick;r.vx=vx;r.vy=vy;
      r.action=a;r.sequence=q;
    }
    return Object.freeze({step,read});
  };
})();
