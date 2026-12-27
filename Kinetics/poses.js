/* Joint-posed mannequin for the skill trials. A pure function of its arguments: no physics,
   input, selection or effects. Body space is [across, along, height] in logical pixels.
   Across points to the figure's right hand, along to its facing, height up from the feet. */
(() => {
'use strict';
const ink='#0d1b26',ivory='#fff8de',mint='#71f6d1',slate='#8ba7ae',light='#eaf2ea',deep='#387477';
const TAU=2*Math.PI;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const smooth=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
const out=u=>1-(1-u)**3;
const even=u=>u;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const inner=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const unit=v=>{const n=Math.hypot(...v)||1;return [v[0]/n,v[1]/n,v[2]/n]};
const mix=(a,b,u)=>u<=0?a:u>=1?b:a.map((v,i)=>v+(b[i]-v)*u);
// Limb shades run from the far side of the body (0) to the near side (8).
const blend=(a,b,u)=>'rgb('+[1,3,5].map(i=>{
  const m=parseInt(a.slice(i,i+2),16),n=parseInt(b.slice(i,i+2),16);
  return Math.round(m+(n-m)*u);
}).join(',')+')';
const shades=Array.from({length:9},(_,i)=>[blend('#617887',slate,i/8),blend('#a6bdc0',light,i/8)]);

// A pose is 21 numbers: pelvis, six turns, right hand, left hand, right foot, left foot.
// Turns: pitch forward, roll to the right, shoulder yaw, hip yaw, head along, head height.
const RH=9,LH=12,RF=15,LF=18;
const K=(pelvis,turn,rh,lh,rf,lf)=>[...pelvis,...[0,1,2,3,4,5].map(i=>turn[i]||0),...rh,...lh,...rf,...lf];
// Key times: 0..1 wind-up, 1..2 active, 2..3 recovery. The return to locomotion is shared and
// starts after the hold fraction of recovery. low marks poses that already absorb a landing.
// hot names the parts that turn mint during exactly the active ticks. The chest mark or, from
// behind, the spine lights with them, so the active span reads from every side.
const moves={
  rush:{hot:['shoulder'],ground:[
    [1,K([0,-3,14.5],[.2,0,-.5,-.3],[4,3,18],[-8,-3,18],[4.5,-7,1],[-4.5,5,1])],
    [1.15,K([0,6,13],[.55,0,-1.25,-.6,-3,-1],[-3,12,16],[-9,-5,15],[3.5,13,1],[-4.5,-12,1.5]),out],
    [2,K([0,5,13],[.5,0,-1.15,-.6,-3,-1],[-3,11,16],[-9,-4,15],[3.5,12,1],[-4.5,-11,1])]
  ],air:[
    [1,K([0,-1,17],[.3,0,-.5,-.3],[4,3,19],[-8,-3,20],[3.5,-4,6],[-3.5,3,8])],
    [1.15,K([0,5,16.5],[.66,0,-1.25,-.5,-5,0],[-4,11,13],[-9,-6,20],[3.5,-12,12],[-3.5,-7,6]),out],
    [2,K([0,5,16.5],[.6,0,-1.15,-.5,-5,0],[-4,10,13],[-9,-5,20],[3.5,-11,11],[-3.5,-7,6])]
  ]},
  slide:{hot:['rf','lf'],ground:[
    [1,K([0,-1,12],[-.25],[8,-3,19],[-8,-3,17],[3,9,1.5],[-4,-4,1])],
    [1.25,K([0,1,5.5],[-1,0,.15,0,2,1.5],[10,-3,17],[-9,-12,2.5],[2.5,19,3.5],[-4,11,1.5]),out],
    [2,K([0,1,5.5],[-.9,0,.1,0,2,1.5],[10,-2,16],[-9,-11,2.5],[2.5,18.5,3],[-4,10,1.5])]
  ],air:[
    [1,K([0,0,17],[-.2],[9,-2,24],[-9,-2,22],[3,8,10],[-3,6,8])],
    [1.2,K([0,0,15],[-1.05,0,.1,0,2,1],[10,-9,20],[-10,-10,17],[2.6,18,18],[-2.6,17,15]),out],
    [2,K([0,0,15],[-.95,0,.1,0,2,1],[10,-8,20],[-10,-9,17],[2.6,17.5,16],[-2.6,16.5,13])]
  ]},
  // Straight strikes leave the chamber during the wind-up and are nearly full on the first active tick.
  punch:{hot:['rh'],ground:[
    [.5,K([0,-2,16],[0,0,.7,.35],[7,-4,23],[-4,9,24],[5,-6,1],[-4.5,5,1])],
    [1.15,K([0,4,15.2],[.3,0,-.8,-.5],[3,28,26],[-7,1,21],[5,-9,1.5],[-4,9,1])],
    [2,K([0,3.5,15.4],[.27,0,-.7,-.45],[3,25.5,25.5],[-7,2,21],[5,-8.5,1.5],[-4,8.5,1])]
  ],air:[
    [.5,K([0,-1,18],[-.1,0,.7,.3],[7,-5,25],[-4,9,25],[4,-4,8],[-4,5,10])],
    [1.15,K([0,3,17.5],[.55,0,-.8,-.4],[3,28,21],[-8,-2,22],[4,-12,9],[-4,3,9])],
    [2,K([0,2.5,17.5],[.5,0,-.7,-.4],[3,25.5,21],[-8,-1,22],[4,-11,9],[-4,3,9])]
  ]},
  kick:{hot:['rf'],ground:[
    [.5,K([0,-1,17],[-.1,0,.2],[7,4,23],[-5,8,24],[3,7,13],[-3.5,-2,1])],
    [1.15,K([0,3,17.5],[-.5,0,-.2,-.35],[9,-4,19],[-8,6,22],[2.5,20,28],[-3,0,1])],
    [2,K([0,2.5,17.3],[-.42,0,-.15,-.3],[9,-3,19],[-8,6,22],[2.5,18.5,25],[-3,0,1])]
  ],air:[
    [.5,K([0,-1,18],[.05,0,.2],[8,3,25],[-6,8,25],[3,6,13],[-3.5,-4,9])],
    [1.15,K([0,2,18],[-.4,0,-.3,-.35],[9,-7,22],[-9,5,24],[2.5,21,22],[-3,-4,11])],
    [2,K([0,2,18],[-.35,0,-.25,-.3],[9,-6,22],[-9,5,24],[2.5,19.5,20],[-3,-4,10])]
  ]},
  // Both arms form one turning bar. The leading hand travels from the left to the right.
  sweep:{hot:['rh'],ground:[
    [1,K([0,-1,14.5],[.1,-.1,-1.1,-.5],[-11,3,24],[-8,-6,22],[6.5,-4,1],[-6.5,5,1])],
    [1.2,K([0,1,14],[.2,-.05,-.75,-.4],[-10,17,24],[-10,-7,22],[6.5,-5,1],[-6.5,6,1]),even],
    [1.45,K([0,2,13.5],[.22,0,-.25,-.1],[6,22,23],[-13,-6,22],[7,-5,1],[-7,6,1]),even],
    [1.75,K([1,1,13.5],[.15,.1,.35,.15],[20,9,22],[-14,-2,22],[7,-4,1],[-7,5,1]),even],
    [2,K([1,0,14],[.1,.12,.8,.3],[17,-6,22],[-9,8,22],[7,-3,1],[-7,4,1]),out]
  ],air:[
    [1,K([0,0,17.5],[.1,-.1,-1.1,-.6],[-11,3,27],[-8,-6,25],[6,-6,7],[-6,5,9])],
    [1.2,K([0,1,17.5],[.25,-.05,-.75,-.3],[-10,17,26],[-10,-7,26],[7,-5,8],[-7,4,9]),even],
    [1.45,K([0,1,17.5],[.3,0,-.25,.1],[6,22,24],[-13,-6,26],[8,-3,9],[-8,1,9]),even],
    [1.75,K([0,1,17.5],[.25,.1,.35,.4],[20,9,23],[-14,-2,26],[7,2,9],[-7,-4,8]),even],
    [2,K([0,0,17.5],[.15,.1,.8,.5],[17,-6,23],[-9,8,25],[6,4,9],[-6,-6,7]),out]
  ]},
  // Dive with the arms overhead, so both fists meet the street on the first active tick.
  slam:{hot:['rh','lh'],low:true,hold:.35,ground:[
    [0,K([0,-2,16.5],[-.25],[6,-8,44],[-6,-8,44],[6,-5,1],[-6,4,1])],
    [.5,K([0,0,16],[.12],[7,10,43],[-7,10,43],[6.5,-5,1],[-6.5,2,1]),even],
    [.85,K([0,2,12],[.7],[8,20,17],[-8,20,17],[7.5,-5,1],[-7.5,-2,1]),even],
    [1,K([0,1,9.5],[.95,0,0,0,-1,1],[9.5,18,2.5],[-9.5,18,2.5],[8,-5,1],[-8,-4,1]),even],
    [1.4,K([0,1,8.6],[1,0,0,0,-1,1],[10,17.5,2.5],[-10,17.5,2.5],[8.5,-5,1],[-8.5,-4,1]),out],
    [2,K([0,1,9.4],[.94,0,0,0,-1,1],[10,17.5,2.5],[-10,17.5,2.5],[8.5,-5,1],[-8.5,-4,1])],
    [2.35,K([0,-3,12.5],[.2,0,0,0,-1,0],[12,8,15],[-12,8,15],[8,-5,1],[-8,-4,1]),out],
    [3,K([0,-1,14.5],[.15],[10,6,16],[-10,6,16],[7,-4,1],[-7,-1,1])]
  ],air:[
    [0,K([0,0,18],[-.35],[6,-9,45],[-6,-9,45],[4,-8,8],[-4,-6,9])],
    [.5,K([0,1,18],[.3],[7,14,43],[-7,14,43],[4.5,-11,13],[-4.5,-9,12]),even],
    [.85,K([0,3,16.5],[.9,0,0,0,-1,1],[8,20,19],[-8,20,19],[6,-10,13],[-6,-9,13]),even],
    [1,K([0,2,14],[1,0,0,0,-1,1],[9.5,19,5],[-9.5,19,5],[7,-6,8],[-7,-5,8]),even],
    [2,K([0,2,14],[.95,0,0,0,-1,1],[10,18.5,5],[-10,18.5,5],[7,-5,7],[-7,-4,7])]
  ]},
  // The fist scoops low and forward before it climbs, then the whole body hangs off it.
  uppercut:{hot:['rh'],hold:.15,ground:[
    [0,K([0,-1,14],[.25,.05,.35,.2],[9,0,13],[-6,8,22],[5.5,-5,1],[-5,5,1])],
    [1,K([0,-1,10.5],[.5,.2,.7,.35],[9,-3,8],[-5,9,20],[5.5,-7,1.3],[-5,5,1])],
    [1.1,K([0,2,12],[.4,.1,.2,.1],[7,16,8],[-7,5,20],[5.5,-7,1.8],[-4.5,5,1]),even],
    [1.25,K([0,4,17],[.05,0,-.5,-.25],[4,19,28],[-9,-1,19],[4.5,-5,2],[-4,3,1]),even],
    [1.45,K([0,3,19],[-.22,-.05,-.9,-.4],[2.5,7,46],[-9,-5,17],[4,-3,2.5],[-4,1,1.5]),out],
    [2,K([0,2.5,18.6],[-.18,-.05,-.8,-.35],[2.5,6,44],[-9,-4,17],[4,-3,2],[-4,1,1.2])]
  ],air:[
    [0,K([0,-1,16.5],[.25,.05,.35,.2],[9,0,15],[-6,8,24],[4,-3,6],[-4,3,7])],
    [1,K([0,-1,14.5],[.5,.2,.7,.35],[9,-3,11],[-5,9,23],[4.5,-3,6],[-4,4,7])],
    [1.1,K([0,1,15.5],[.4,.1,.2,.1],[7,16,11],[-7,5,22],[4.5,-1,7],[-4,1,4]),even],
    [1.25,K([0,3,18],[.05,0,-.5,-.25],[4,19,30],[-9,-1,21],[4,6,10],[-4,-3,2]),even],
    [1.45,K([0,3,19],[-.22,-.05,-.9,-.4],[2.5,7,46],[-9,-5,18],[3.5,8,12],[-3.5,-5,2]),out],
    [2,K([0,2.5,18.8],[-.18,-.05,-.8,-.35],[2.5,6,44],[-9,-4,18],[3.5,7,11],[-3.5,-5,2])]
  ]}
};
const rise=K([0,0,17.5],[.1,0,.1],[9,5,25],[-9,-1,23],[3.5,6,9],[-3.5,-5,4]);
const float=K([0,0,18],[.05],[12.5,2,23],[-12.5,2,23],[4,4,10],[-4,-2,9]);
const fall=K([0,0,17],[.12],[12,1,31],[-12,1,30],[5,4,3],[-5,-3,1.5]);

function locomotion(p,t){
  const d=clamp(p.walk||0,0,1),s=Math.sin(p.cycle||0)*d,k=Math.cos(p.cycle||0);
  const breath=Math.sin(t*.032)*(1-d)*.56,hand=16+2.5*d+breath;
  const step=(side)=>[side*4.5,side*(s*9+4.7-3*d),1+Math.max(0,k*side)*d*4];
  return K([0,0,17+Math.abs(k)*d*1.6+breath],[.03+.21*d,0,s*.25,-s*.2],
    [7.6,3-s*7,hand+Math.max(0,-s)*2],[-7.6,3+s*7,hand+Math.max(0,s)*2],step(1),step(-1));
}
function sample(track,phase){
  let i=1;
  while(i<track.length-1&&phase>track[i][0])i++;
  const [from,a]=track[i-1],[to,b,ease=smooth]=track[i];
  return mix(a,b,ease(clamp((phase-from)/(to-from),0,1)));
}
// Optional local offsets, measured in the same body space as the base track.
// The two implicit zero keys join locomotion at both ends of the clip.
function offset(q,keys,phase){
  if(!keys?.length)return q;
  const j=keys.findIndex(k=>k.at>=phase);
  const lo=j<0?keys.at(-1):keys[j-1]||{at:0},hi=j<0?{at:3}:keys[j];
  const u=smooth((phase-lo.at)/(hi.at-lo.at)),out=q.slice();
  for(const [part,i] of [['rh',RH],['lh',LH],['rf',RF],['lf',LF]]){
    for(let d=0;d<3;d++)out[i+d]+=(1-u)*(lo[part]?.[d]||0)+u*(hi[part]?.[d]||0);
  }
  out[3]+=(1-u)*(lo.lean||0)+u*(hi.lean||0);
  out[5]+=(1-u)*(lo.turn||0)+u*(hi.turn||0);
  return out;
}
function pose(p,a,t,move){
  const z=Math.max(0,p.z||0),lift=p.air?smooth(z/10):0;
  // vz shares the px/s scale of the actor's vx and vy.
  const u=clamp((p.vz||0)/140,-1,1);
  let q=mix(locomotion(p,t),u>0?mix(float,rise,smooth(u)):mix(float,fall,smooth(-u)),lift);
  let weight=0;
  if(move){
    const age=Math.max(0,a.age),end=a.wind+a.active;
    const phase=age<a.wind?age/a.wind:age<end?1+(age-a.wind)/a.active:2+(age-end)/Math.max(1,a.duration-end);
    const lead=clamp(a.wind,2,4),late=end+(move.hold||0)*(a.duration-end);
    const turn=Math.max(a.wind+1,Math.min(late,a.duration-6));
    weight=smooth((age+1)/(lead+1))*(1-smooth((age-turn)/Math.max(1,a.duration-turn)));
    const keys=a.animation?.keys;
    q=mix(q,mix(offset(sample(move.ground,phase),keys,phase),
      offset(sample(move.air,phase),a.animation?.airKeys,phase),lift),weight);
  }
  q=q.slice();
  // Trailing feet follow the vertical speed. Landing compresses the hips over planted feet.
  q[RF+2]-=u*lift;q[LF+2]-=u*lift;
  const n=clamp(p.land||0,0,10),give=move?.low?1-weight*.85:1;
  const squash=n&&!p.air?Math.min(1,.5+(10-n)*.25)*smooth(n/8)*give:0;
  if(squash){
    q[2]=Math.max(Math.min(q[2],5.5),q[2]-5.5*squash);q[3]+=.3*squash*(1-weight*.6);
    for(const i of [RH,LH]){q[i]+=(i===RH?2.5:-2.5)*squash*(1-weight);q[i+2]=Math.max(2,q[i+2]-4*squash)}
  }
  return {q,weight};
}
// Equal bones. The middle joint bends toward pole. An overlong target stretches both bones a
// little and then clamps, so the limb always starts at its socket and ends at its cap.
function limb(root,target,bone,poleOf,limit){
  const v=add(target,root,-1),length=Math.hypot(...v),dir=length>.01?unit(v):[0,0,-1];
  const d=clamp(length,2,bone*2*limit),end=add(root,dir,d),pole=poleOf(dir);
  const flat=add(pole,dir,-inner(pole,dir)),b=Math.max(bone,d/2);
  return {root,mid:add(add(root,dir,d/2),unit(flat),Math.sqrt(Math.max(0,b*b-d*d/4))),end};
}
function dot(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
}
function line(c,a,b,width,color,dx=0,dy=0){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(a[0]+dx,a[1]+dy);c.lineTo(b[0]+dx,b[1]+dy);c.stroke();
}
function bone(c,a,b,width,[base,top]){
  line(c,a,b,width+2.8,ink);line(c,a,b,width,base);line(c,a,b,width*.64,top,-.6,-.9);
}
function motion(a){
  const name=a?.animation?.pose??a?.id;
  return Object.hasOwn(moves,name)?moves[name]:null;
}
function sampleBody(p,a,t){
  const result=pose(p,a,t,motion(a)),old=a?.transition;
  if(old&&a.age<old.blend){
    const from=pose(p,old,t,motion(old));
    result.q=mix(from.q,result.q,smooth((a.age+1)/(old.blend+1)));
  }
  return result;
}
// Drawing and equipment trails share the same shoulder frame, reach constraints
// and foreshortening. Sampling a socket needs neither a canvas nor a prior draw.
function skeleton(p,a,t,attachment){
  const move=motion(a);
  const aim=a&&(a.fx||a.fy)?a:p,size=Math.hypot(aim.fx,aim.fy);
  const fx=size?aim.fx/size:1,fy=size?aim.fy/size:0;
  const active=!!move&&a.age>=a.wind&&a.age<a.wind+a.active;
  const {q,weight}=sampleBody(p,a,t);
  // Optional equipment can guide this drawing's body-space targets before IK.
  // The archived clips and the sampled simulation pose stay untouched.
  if(attachment?.pose)attachment.pose(q);
  const hot=part=>active&&move.hot.includes(part);
  // Strikes toward or away from the camera open outward past the torso and head.
  const open=(fy<0?5:2)*Math.abs(fy)*weight;
  for(const [name,i,side] of [['rh',RH,1],['lh',LH,-1],['rf',RF,1],['lf',LF,-1]]){
    if(!move?.hot.includes(name))continue;
    const far=clamp((q[i+1]-10)/10,0,1);
    q[i]+=side*open*far;
    if(a.boost)q[i+1]+=3*far*weight;
  }
  const limit=a?.boost?1.32:1.2;
  const sx=-fy,sy=fx;
  const at=v=>[sx*v[0]+fx*v[1],sy*v[0]*.53+fy*v[1]*.56-v[2]];
  const near=v=>sy*v[0]+fy*v[1];
  const depth=v=>near(v)*.83+v[2]*.55;
  const halfway=(a,b)=>depth(add(a,b))*.5;

  // Torso frame: yaw first, then the shortest tilt onto the leaning spine.
  const pelvis=q.slice(0,3),lean=Math.hypot(q[3],q[4]),k=lean?Math.sin(lean)/lean:1;
  const up=[q[4]*k,q[3]*k,Math.cos(lean)];
  const tilt=v=>add(v,add([0,0,1],up),-inner(v,up)/(1+up[2]));
  const right=tilt([Math.cos(q[5]),-Math.sin(q[5]),0]),front=tilt([Math.sin(q[5]),Math.cos(q[5]),0]);
  const hipRight=[Math.cos(q[6]),-Math.sin(q[6]),0],hipFront=[Math.sin(q[6]),Math.cos(q[6]),0];
  const chest=add(pelvis,up,10);
  const head=add(add(add(chest,unit(add(up,[0,0,.5])),9),front,1),[0,q[7],q[8]]);
  function solveArm(side){
    const shoulder=add(chest,right,side*6),i=side>0?RH:LH;
    return limb(shoulder,q.slice(i,i+3),7.4,
      d=>add(add(add(front.map(v=>v*d[2]),[0,0,1],-inner(d,front)),right,side*.5),[0,-.25,-.3]),limit);
  }
  const world=v=>({x:p.x+sx*v[0]+fx*v[1],y:p.y+sy*v[0]*.53+fy*v[1]*.56,z:Math.max(0,p.z||0)+v[2]});
  return {q,active,hot,at,near,depth,halfway,limit,hipRight,hipFront,pelvis,chest,head,right,front,solveArm,world};
}
function sampleGrip(p,a,t,attachment){
  const {solveArm,world}=skeleton(p,a,t,attachment),arm=solveArm(1);
  return {hand:world(arm.end),elbow:world(arm.mid)};
}
function draw(c,p,a,t,attachment){
  const {q,active,hot,at,near,depth,halfway,limit,hipRight,hipFront,pelvis,chest,head,right,front,solveArm}=
    skeleton(p,a,t,attachment);
  const shade=v=>shades[Math.round(8*clamp(1+near(add(v[0],v[1],-1))/5,0,1))];
  const parts=[];
  const put=(z,fn)=>parts.push({z,fn});

  for(const side of [-1,1]){
    const hip=add(pelvis,hipRight,side*3.1),name=side>0?'rf':'lf',i=side>0?RF:LF;
    const leg=limb(hip,q.slice(i,i+3),9.2,
      d=>add(add(hipFront.map(v=>-v*d[2]),[0,0,1],inner(d,hipFront)),hipRight,side*.18),limit);
    const tone=shade([hip,pelvis]),h=at(hip),m=at(leg.mid),e=at(leg.end);
    // The sole is flat on the street and square to the shin once the leg is lifted.
    const shin=unit(add(leg.end,leg.mid,-1)),raised=Math.max(smooth((leg.end[2]-2)/5),smooth(inner(shin,hipFront)*1.6-.6));
    const square=add(hipFront.map(v=>-v*shin[2]),[0,0,1],inner(shin,hipFront));
    const toe=at(add(leg.end,unit(mix(hipFront,square,raised)),3.4));
    const lit=hot(name);
    put(halfway(hip,leg.mid),()=>{
      bone(c,h,m,5.3,tone);
    });
    put(halfway(leg.mid,leg.end),()=>{
      bone(c,m,e,4.3,tone);
      line(c,e,toe,lit?6.8:5.8,ink);
      if(lit){dot(c,...e,4.9,4.9,ink);dot(c,e[0]-.2,e[1]-.4,3.6,3.6,mint)}
      line(c,e,toe,lit?4.2:3.1,lit?mint:tone[1],0,-.4);
      dot(c,...m,2.5,2.2,ink);
    });
  }
  for(const side of [-1,1]){
    const arm=solveArm(side),shoulder=arm.root,name=side>0?'rh':'lh';
    const tone=shade([shoulder,chest]),s=at(shoulder),m=at(arm.mid),e=at(arm.end);
    const lit=hot(name),lead=side>0&&hot('shoulder'),grow=lit?1+(a.boost?.8:0):0;
    put(halfway(shoulder,arm.mid),()=>{
      bone(c,s,m,4.6,tone);
      if(lead){dot(c,...s,6,6,ink);dot(c,s[0]-.3,s[1]-.4,4.6,4.6,mint)}
      else dot(c,...s,3.5,3.5,tone[1]);
    });
    put(halfway(arm.mid,arm.end),()=>{
      bone(c,m,e,4.2,tone);
      // Use the solved wrist, including reach limits, landing and projection.
      // The cap closes over the grip, at this arm's actual depth.
      if(side>0&&attachment?.grip)attachment.grip(c,e,m);
      dot(c,...e,3.4+grow,3.5+grow,ink);dot(c,e[0]-.4,e[1]-.5,2.1+grow,2.2+grow,lit?mint:ivory);
    });
  }
  const w=at(pelvis),b=at(chest);
  put(halfway(pelvis,chest),()=>{
    const l=at(add(chest,right,-5)),r=at(add(chest,right,5));
    line(c,w,b,13.5,ink);line(c,l,r,8.6,ink);dot(c,...b,7.8,6.8,ink);
    line(c,w,b,9.6,slate);line(c,l,r,5.6,slate,0,-.4);dot(c,b[0],b[1]-.8,6.7,5.5,light);
    const dx=b[0]-w[0],dy=b[1]-w[1],n=Math.hypot(dx,dy);
    const belt=n>2?[-dy/n*5,dx/n*5]:[5,0];
    line(c,[w[0]-belt[0],w[1]-belt[1]],[w[0]+belt[0],w[1]+belt[1]],3.4,ink);
    if(near(front)>-.3){
      const mark=add(chest,front,3.6);
      line(c,at(add(mark,right,-2.6)),at(add(mark,right,2.6)),2.2,active?mint:deep,0,1);
    }else line(c,b,[b[0]+(w[0]-b[0])*.55,b[1]+(w[1]-b[1])*.55],active?2.2:1.8,active?mint:slate);
  });
  // A raised weapon can cross behind the head during its overhead wind-up.
  put(attachment?.behindHead ? Infinity : depth(head),()=>{
    const [x,y]=at(head),yaw=q[5]*.3,face=[Math.sin(yaw),Math.cos(yaw),0];
    dot(c,x,y+.4,7.2,7.9,ink);dot(c,x,y-.4,6,6.6,slate);dot(c,x-1,y-1.5,5.1,5.3,ivory);
    if(near(face)>-.8){
      const g=at(face),u=x+g[0]*2.5,v=y+near(face)*2.7+.5;
      dot(c,u,v,4.5,2.7,ink);line(c,[u-2,v-.5],[u+2,v-.5],1.3,mint);
    }else line(c,[x-2,y+2],[x+2,y+2],1.6,'#386c77');
  });

  c.save();
  c.translate(p.x,p.y-Math.max(0,p.z||0));c.lineCap='round';c.lineJoin='round';
  parts.sort((m,n)=>m.z-n.z);
  for(const part of parts)part.fn();
  c.restore();
}
globalThis.MannequinPoses={draw,sampleBody,sampleGrip};
})();
