/* Ground gait for BODY-001. Display only: the caller supplies the travel that
   survived collision and the visible heading, once per world tick. A planted
   foot is carried by exactly that travel. Between plants it swings to the spot
   where the next support is due. Nothing here is read by the simulation. */
(() => {
  'use strict';
  const A = globalThis.Arena ??= {};
  const TAU = Math.PI*2;
  // Ground axes of the native projection in Kinetics/poses.js.
  const ACROSS = .53, ALONG = .56;
  // Full speed, and the ticks of one complete two-step cycle at that speed.
  const PACE = 1.5, CYCLE = 48;
  // Furthest support sweep in body units, and the longest share of a cycle.
  // Travel into the depth axis covers more body space per tick, so the support
  // gets shorter there. The cadence and the leg length stay the same.
  const SWEEP = 20, SPREAD = 7.4, SUPPORT = .5;
  const LEG = 18.4, HIP = 3.1, REACH = 11.9, INSIDE = 1.2, LANE = 3.3;
  // Shortest visible step, and the ticks in which a disturbed foot rejoins its
  // planned swing.
  const HOP = 6, BEND = 10, ASIDE = 6;
  // Ankle clearance, the share of ground speed a landing foot already has, and
  // how far a free foot swings on behind and ahead of its support.
  const FLIGHT = 5.8, MEET = .5, TRAIL = 2.6, AHEAD = 1.2;
  const REST=globalThis.MannequinPoses.rest;
  const clamp = (x,a,b) => x<a ? a : x>b ? b : x;
  // Signed distance from a foot's middle of support, in cycles.
  const wrap = p => p-Math.floor(p+.5);

  const foot = side => ({side,x:REST[side>0?15:18],y:REST[side>0?16:19],z:1,vx:0,vy:0,vz:0,
    down:true,cut:false,left:0,t:0,top:1});
  // Plain data. A copy continues the same steps. rest is true once both feet
  // stand in the resting stance and the body has settled over them.
  function create() {
    return {phase:0,drive:0,rest:true,still:2,hurry:false,vx:0,vy:0,slowX:0,slowY:0,tiltX:0,tiltY:0,
      fx:1,fy:0,right:foot(1),left:foot(-1),q:REST.slice()};
  }

  function lift(f,ticks,t,height) {
    f.down=false; f.left=ticks; f.t=t; f.top=1+height*Math.min(1,.25+ticks/32);
  }

  // Planned swing of n ticks on one ground axis, t ticks after leaving p. The
  // foot leaves with the street's speed v, trails for a ticks, passes under the
  // body, hangs ahead for b ticks and meets the street at e with speed w.
  function path(t,n,a,b,p,v,e,w) {
    if (t<=0) return p+v*t;
    if (t<a) { const k=1-t/a; return p+v*a/3*(1-k*k*k); }
    if (t>n-b) { const k=1-(n-t)/b; return e-w*b/3*(1-k*k*k); }
    const k=(t-a)/(n-a-b), from=p+v*a/3;
    return from+(e-w*b/3-from)*k*k*(3-2*k);
  }
  // The heel peels off at once, is highest just before the legs pass, and comes
  // down in one unhurried fall.
  function height(t,n,top) {
    if (t<=0) return 1;
    const peak=.36*n;
    if (t<peak) { const k=t/peak; return 1+(top-1)*k*k*(3-2*k)+.06*(top-1)*peak*k*(1-k)*(1-k); }
    const k=(t-peak)/(n-peak);
    return top-(top-1)*k*k*(3-2*k)+.06*(top-1)*(n-peak)*k*k*(1-k);
  }
  // One tick toward a moving plan. Whatever separates the foot from the plan, in
  // place and in speed, fades over m ticks. An undisturbed foot follows exactly.
  function follow(x,v,was,at,next,m) {
    const r=x-at, u=v-at+was;
    return next+r+u-(3*r+2*u*m)/(m*m)+(2*r+u*m)/(m*m*m);
  }
  function fly(f,n,m,span,a,b,px,vx,ex,wx,py,vy,ey,wy) {
    const h=(1-f.t)/n*span, t=f.t*span, {x,y,z} = f;
    f.x=follow(x,f.vx,path(t-h,span,a,b,px,vx,ex,wx),path(t,span,a,b,px,vx,ex,wx),path(t+h,span,a,b,px,vx,ex,wx),Math.min(m,ASIDE));
    f.y=follow(y,f.vy,path(t-h,span,a,b,py,vy,ey,wy),path(t,span,a,b,py,vy,ey,wy),path(t+h,span,a,b,py,vy,ey,wy),m);
    // A free foot stays visibly clear of the street.
    f.z=Math.max(1.05,follow(z,f.vz,height(t-h,span,f.top),height(t,span,f.top),height(t+h,span,f.top),m));
    f.vx=f.x-x; f.vy=f.y-y; f.vz=f.z-z;
    f.t+=(1-f.t)/n; f.left=n-1;
  }
  function land(f,x,y) {
    f.vx=x-f.x; f.vy=y-f.y; f.vz=0; f.x=x; f.y=y; f.z=1;
    f.down=true; f.cut=false; f.left=0;
  }

  // Carry a support through this tick's travel and any turn of the body.
  function carry(f,s,dx,dy,fx,fy,det) {
    const x=s.fx*f.y-s.fy*f.x-dx, y=ACROSS*s.fx*f.x+ALONG*s.fy*f.y-dy;
    const u=f.x, v=f.y;
    f.x=(fx*y-ALONG*fy*x)/det; f.vx=f.x-u;
    f.y=(ACROSS*fx*x+fy*y)/det; f.vy=f.y-v;
  }
  // Another tick like this one would cross the legs or leave their reach.
  const strained = f => f.side*(f.x+f.vx)<INSIDE ||
    Math.hypot(f.x+f.vx-f.side*HIP,f.y+f.vy)>REACH;

  function step(s,dx,dy,fx,fy) {
    const {right,left,q} = s, pace=Math.hypot(dx,dy);
    if (!fx && !fy) { fx=s.fx; fy=s.fy; }
    // The street turns a body by at most 18 degrees a tick. Anything much larger
    // means an action owned the body meanwhile, so bring the feet along.
    if (fx*s.fx+fy*s.fy<.8) { s.fx=fx; s.fy=fy; }
    const det=ACROSS*fx*fx+ALONG*fy*fy;
    if (right.down) carry(right,s,dx,dy,fx,fy,det);
    if (left.down) carry(left,s,dx,dy,fx,fy,det);
    s.fx=fx; s.fy=fy;

    const resting=s.still>1;
    s.still=pace>1e-6 ? 0 : Math.min(2,s.still+1);
    const walking=s.still<2;
    // Reversing or leaving a rest takes the new travel at once. A small change
    // of course is eased, so a grazed corner does not rearrange the steps.
    const seed=walking && pace>1e-6 && (resting || dx*s.vx+dy*s.vy<-.2*pace*Math.hypot(s.vx,s.vy));
    const ease=seed ? 1 : .35;
    s.vx+=(dx-s.vx)*ease; s.vy+=(dy-s.vy)*ease;

    if (walking) gait(s,Math.hypot(s.vx,s.vy)/PACE,det,seed);
    else settle(s,!resting);
    pose(s,q);
    return q;
  }

  function gait(s,speed,det,seed) {
    const {right,left,fx,fy} = s;
    const period=clamp(CYCLE*Math.pow(Math.max(speed,.05),-.45),.8*CYCLE,1.7*CYCLE);
    // Travel in body axes. Diagonals include a sideways part, because the two
    // ground axes are foreshortened by different amounts.
    const vx=(fx*s.vy-ALONG*fy*s.vx)/det, vy=(ACROSS*fx*s.vx+fy*s.vy)/det;
    const half=Math.max(2,.5*Math.min(SUPPORT*period,(SWEEP+2.5*Math.min(0,fy))/Math.max(.01,Math.abs(vy)),SPREAD/Math.max(.01,Math.abs(vx))));
    const edge=half/period, wide=Math.max(LANE,INSIDE+.9+Math.abs(vx)*half);
    // Middle of a support, a little behind the hips. Heading north the trailing
    // foot rises toward the camera. Keep it closer there, or the painter lays
    // the shin and its dark knee over the thigh.
    const home=-.9-(fy<0 ? 2.1 : .8)*fy;

    if (seed) {
      // Keep weight on the foot that is further along the new course. Its place
      // under the body decides the phase, and the trailing foot leaves first.
      // With both in the air, the next landing stays due and brakes the turn.
      const r=(right.x-wide)*vx+(right.y-home)*vy, l=(left.x+wide)*vx+(left.y-home)*vy;
      const both=right.down===left.down, onRight=!both ? right.down :
        right.down ? r>=l : right.left<=left.left;
      const p=right.down || left.down ?
        clamp(-(onRight ? r : l)/((vx*vx+vy*vy)*period),-edge*.95,edge*.6) :
        -edge-HOP/period;
      s.phase=onRight ? p : p-.5;
      right.cut=left.cut=false;
    }
    let rate=1/period;
    const before=s.phase, swing=period-2*half;
    // A turn can take the support away early. Catch the body with a quick step.
    if (right.down || left.down) s.hurry=false;
    else {
      const wait=Math.min(due(right,wrap(before),edge,rate),due(left,wrap(before+.5),edge,rate));
      const most=s.hurry ? 7 : .5*period-2*half+1;
      if (wait>most) rate*=Math.min(2.2,wait/most);
    }
    s.phase=wrap(before+rate);
    const fast=Math.hypot(vx,vy), a=Math.min(.3*swing,3*(TRAIL+1.8*Math.min(0,fy))/fast), b=Math.min(.3*swing,3*AHEAD/(MEET*fast));
    for (let i=0;i<2;i++) {
      const f=i ? left : right, was=wrap(before+i*.5), p=wrap(s.phase+i*.5);
      if (f.down) {
        // A support that is about to begin anyway keeps its early contact.
        const over=p+.5*rate>=edge || p<-edge-.1, bad=strained(f);
        if (!over && !bad) continue;
        f.cut=Math.abs(p)<edge;
        if (p+2*rate<edge && !(i ? right : left).down) s.hurry=true;
        // Do not fling the foot aside when the course turns away from the heading.
        f.vx=clamp(f.vx,-.7,.7);
        f.left=HOP+1;
        lift(f,due(f,p,edge,rate),clamp((p-edge)*period/swing,0,.1),FLIGHT*(.4+.6*Math.min(1,speed)));
        continue;
      }
      if (f.cut && Math.abs(was)>=edge) f.cut=false;
      const n=due(f,was,edge,rate);
      if (n<=1.5) {
        // Touch down up to half a tick early. A foot skimming the street for one
        // last frame would show as a slide.
        land(f,f.side*wide-vx*p*period,home-vy*p*period);
        continue;
      }
      // A new course can postpone a landing that has already begun. Go back to
      // the part of the swing that still fits, so the foot rises again.
      if ((1-f.t)*swing<n-4) f.t=Math.min(f.t,Math.max(.3,1-n/swing));
      // Commit to a sideways landing late. Early in a turn the heading is still
      // on its way, and aiming with it would splay the free leg.
      const k=clamp(1-(n-1)/BEND,0,1), x=f.side*(LANE+(wide-LANE)*k), at=wrap(was+n*rate)*period;
      fly(f,n,Math.min(n,BEND),swing,a,b,
        x-vx*half*k,-vx*k,x-vx*at*k,-MEET*vx*k, home-vy*half,-vy,home-vy*at,-MEET*vy);
    }
  }
  // Ticks until this foot can take weight. The support span may widen under a
  // foot in flight, or open just after an early release. Come down over a few
  // ticks then, unless most of that support would already be spent.
  function due(f,p,edge,rate) {
    const wait=(-edge-p)/rate, soon=Math.min(HOP,f.left);
    if (wait>=soon) return wait;
    if (!f.cut && p+soon*rate<.5*edge) return Math.max(wait,soon);
    return wait+1/rate;
  }

  // Finish the open step, then bring back one foot at a time.
  function settle(s,first) {
    const {right,left} = s;
    for (let i=0;i<2;i++) {
      const f=i ? left : right, other=i ? right : left;
      const x=REST[i ? 18 : 15], y=REST[i ? 19 : 16], far=Math.hypot(f.x-x,f.y-y);
      // Land soon when nothing carries the body.
      const ticks=clamp(4+far,HOP+2,other.down ? 16 : HOP+3);
      if (f.down) {
        if (far<.6 || (!other.down && !strained(f))) continue;
        f.vx=f.vy=0;
        lift(f,ticks,0,3.2);
      } else if (first) { f.left=ticks; f.t=.36; f.top=Math.max(2.5,f.z); }
      if (f.left<=1.5) land(f,x,y);
      else fly(f,f.left,f.left,16,1,1,x,0,x,0,y,0,y,0);
    }
  }

  // Body channels ease from the resting pose into the gait by its drive d. extra
  // carries weight shifts, which also show while starting and stopping.
  const aim=(q,i,x,d,extra)=>{ q[i]+=(REST[i]+(x-REST[i])*d+extra-q[i])*.34; };
  function pose(s,q) {
    const {right,left,fx,fy} = s;
    const speed=Math.min(1,Math.hypot(s.vx,s.vy)/PACE);
    s.drive+=(speed-s.drive)*.16;
    if (s.drive<.01 && s.still>1) s.drive=0;
    // Weight lags behind a start, a turn or a stop. Two filters let the lean
    // build and release without a corner on the first tick.
    s.slowX+=(s.vx-s.slowX)*.12; s.slowY+=(s.vy-s.slowY)*.12;
    s.tiltX+=((s.vx-s.slowX)/PACE-s.tiltX)*.3;
    s.tiltY+=((s.vy-s.slowY)/PACE-s.tiltY)*.3;
    const push=s.tiltX*fx+s.tiltY*fy, side=s.tiltY*fx-s.tiltX*fy;
    const course=clamp((s.vx*fx+s.vy*fy)/PACE,-.4,1), load=Math.hypot(push,side);

    // Stances D3 run to ready 20–144, with the lower-body catch of Walks
    // E4 quick advance 77–159. Preserve the planted soles from resolved
    // travel. Shoulder and wrist follow the legs at different delays.
    const d=s.drive, w=TAU*(s.phase+2/CYCLE), c=Math.cos(w);
    const bounce=2*c*c-1, reach=-Math.sin(w-.1), hand=Math.sin(w-.47);
    aim(q,0,.8*c,d,.28*side);
    aim(q,1,.25,d,-.32*push);
    aim(q,2,17-.72*bounce,d,-1.08*load);
    aim(q,3,.155*course,d,.19*push);
    aim(q,4,.036*c,d,.14*side);
    aim(q,5,.34*reach,d,.11*side);
    aim(q,6,.19*Math.sin(w+.13),d,-.04*side);
    aim(q,7,-.77,d,-.28*push);
    aim(q,8,-.29+.27*bounce,d,0);
    for (let i=0;i<2;i++) {
      // The hand at the front folds toward the ribs. The other forearm
      // opens past the hip. Let it swing through its low point naturally.
      const j=i ? 12 : 9, u=i ? -hand : hand, out=6.9-1.3*u-.7*u*u;
      aim(q,j,i ? -out : out,d,.52*side);
      aim(q,j+1,3.3+7.2*u+.45*u*u,d,-1.25*push);
      aim(q,j+2,15.9+2.4*u+2.35*u*u-.32*bounce,d,-.56*load);
    }

    // Bend the hips to keep a support in reach, including on its last tick
    // before lifting. A free foot gives way instead.
    const cos=Math.cos(q[6])*HIP, sin=Math.sin(q[6])*HIP;
    for (let i=0;i<2;i++) {
      const f=i ? left : right, x=f.x-q[0]-f.side*cos, y=f.y-q[1]+f.side*sin;
      if (f.z===1) q[2]=Math.min(q[2],f.z+Math.sqrt(LEG*LEG-Math.min(170,x*x+y*y)));
    }
    // Keep free feet on their own side of the body and of each other.
    let rx=right.x, lx=left.x;
    const rf=right.z!==1, lf=left.z!==1;
    if (rf) rx=Math.max(rx,1.2);
    if (lf) lx=Math.min(lx,-1.2);
    const near=3-rx+lx;
    if (near>0 && (rf || lf)) {
      if (rf) rx+=lf ? near/2 : near;
      if (lf) lx-=rf ? near/2 : near;
    }
    for (let i=0;i<2;i++) {
      const f=i ? left : right, j=i ? 18 : 15, foot=i ? lx : rx;
      const x=foot-q[0]-f.side*cos, y=f.y-q[1]+f.side*sin, rise=q[2]-f.z;
      const most=Math.sqrt(Math.max(1,LEG*LEG-rise*rise-x*x));
      q[j]=foot; q[j+1]=f.z!==1 ? f.y-y+clamp(y,-most,most) : f.y; q[j+2]=f.z;
    }
    s.rest=s.still>1 && !d && right.down && left.down &&
      Math.hypot(right.x-REST[15],right.y-REST[16])<.6 && Math.hypot(left.x-REST[18],left.y-REST[19])<.6;
  }

  A.stride = Object.freeze({create,step,cycle:CYCLE});
})();
