// E-04 · Fire mantle and phoenix release. All marks are sampled from the
// study's two clocks. On the street the same painters follow the live cast, the
// worn coat and every confirmed victim.
// The flame itself is the shared material in fire.js.
(() => {
  'use strict';
  const A=globalThis.Arena,arts=A.arts??={};
  const {min,max,sin,cos,exp,hypot,PI,floor}=Math;
  const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
  const ratio=(x,a,b)=>clamp((x-a)/(b-a));
  function ease(x,a,b){const u=ratio(x,a,b);return u*u*(3-2*u);}
  const gate=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
  const launch=60,choice=120,release=148,contact=186,finish=310;
  // The bird lets go of its shape at `wane`. Its beak can strike until `fade`
  // and the last feather is drawn at `gone`. The street sweeps the same path.
  const wane=230,fade=240,gone=wane+26,burn=finish-contact;
  const jump=A.motionById('motion.jump'),rush=A.motionById('motion.rush'),sweep=A.motionById('motion.sweep');
  const ignite=[1,'火焰附身',0],leap=[2,'跳跃',launch];
  const beats=[[0,'沉身'],[14,'掌心燃起'],[23,'火绕双臂'],[34,'通身起焰'],[46,'稳住火势']];
  const takeoff=[...beats,[launch,'蓄跳'],[launch+jump.wind+1,'离地'],[91,'携火前行'],[110,'跃至高处']];
  const quiet={join:0,contact:-1,hold:0,response:null};
  const common={tier:4,element:'E-04',ready:1798313190470,draw,drawLive:draw};
  const layer=(id,name,at)=>({id:'cinder-'+id,name,at});
  const coatLayers=(at,ash)=>[layer('palm','周身燃焰',at),layer('ash','将熄火星',ash),layer('light','火光映身',at)];

  // Materialise a separate, deterministic motion track for every selection.
  // Both jump variants stay identical through the final input. A lean and
  // lift at 120 lead to a backward push only after the attack is selected.
  function jumpRoot(full){
    const x=[[0,326],[launch,326]],z=[[0,0],[launch,0]];
    const last=full?choice:launch+jump.wind+jump.active;
    for(let t=launch+1;t<=last;t++){
      const sample=A.motionSample(jump,t-launch);
      x.push([t,326+sample.distance]);z.push([t,sample.z]);
    }
    if(full){
      x.push([125,393.3,.69],[130,395],[134,393,-1.2],[143,376,-2.04],
        [151,360,-1.82],[170,334,-.92],[194,317,-.42],[202,315],[225,320],[finish,320]);
      z.push([125,44,-.83],[132,36],[140,43,1.13],[151,51],[170,40,-1.12],
        [187,16,-2.07],[194,0],[finish,0]);
    }else{
      x.push([164,430],[182,427],[217,427]);z.push([217,0]);
    }
    return {x,z};
  }
  function opening({ready,key}){
    return [ready(0),
      key(8,[0,-2,13],[.34,0,.12,.19,-1],[8,5,14],[-6,6,17]),
      key(16,[0,-3,10],[.5,.03,.35,.12,-1],[6,9,11],[-5,9,12],[5,-7,1],[-5,7,1]),
      key(23,[0,0,13],[.31,-.08,.04,.06,-2],[2,10,25],[-2,11,23],[5,-8,1],[-5,8,1]),
      key(29,[0,1,17],[-.08,-.06,-.2,-.16,1],[9,8,32],[-9,11,29],[5,-8,1],[-5,8,1]),
      key(35,[0,1,18],[-.24,-.03,.05,-.04,2],[14,-7,26],[-14,8,27],[5,-8,1],[-5,8,1]),
      key(45,[0,0,15.4],[.07,.01,.22,.15],[11,-4,17],[-9,12,24],[5,-8,1],[-5,8,1]),
      key(54,[0,0,16],[.06,0,.19,.18],[9,1,19],[-7,13,24],[5,-8,1],[-5,8,1]),
      ready(launch-1),ready(launch)];
  }
  function jumpKeys(h){
    const {key}=h;
    return [...opening(h),
      key(64,[0,1,10],[.61,0,.16,.18,-1],[8,-6,13],[-7,3,14],[5,-8,1],[-5,7,1]),
      key(68,[0,2,17],[.34,-.05,-.28,-.16,1],[6,16,26],[-8,-8,17],[5,5,6],[-5,-6,1]),
      key(78,[0,1,18],[.39,-.08,-.6,-.38,1],[4,17,34],[-10,-10,20],[5,9,11],[-4,-11,5]),
      key(93,[0,1,16],[.25,-.04,-.39,-.3,1],[8,13,31],[-9,-8,16],[6,9,10],[-6,-12,8]),
      key(109,[0,1,16],[.12,0,-.12,-.08,1],[9,10,25],[-8,0,16],[5,10,11],[-6,-10,5]),
      key(choice,[0,1,15],[.23,.04,.08,.11],[10,12,21],[-7,4,17],[6,9,9],[-6,-8,3]),
      key(choice+1,[0,1,14.8],[.25,.05,.07,.1],[10,12,20],[-7,5,17],[6,9,8],[-6,-8,3])];
  }
  function mainKeys(h){
    const {key,ready}=h;
    return [...jumpKeys(h),
      key(126,[0,2,12],[.42,.12,-.08,-.13,-1],[9,13,17],[-8,9,20],[5,11,4],[-6,-8,6]),
      key(132,[0,3,9.6],[.57,.14,.22,-.22,-2],[8,13,12],[-8,17,21],[5,11,1],[-6,-4,10]),
      key(137,[1,0,15],[.04,.1,.61,.23,1],[9,-6,24],[-6,16,24],[4,4,1],[-5,7,12]),
      // Rear shoulder pulls past the pelvis. The far knee stays lifted
      // with its shin folded back. The other ankle carries the balance.
      key(143,[1,0,18],[-.46,.08,.84,.32,5],[8,-19,28],[-7,12,27],[4,-2,1],[-5,8,17]),
      key(release,[1,1,18],[-.57,.05,.92,.41,6],[6,-21,30],[-6,13,28],[4,-3,1],[-5,8,18]),
      key(153,[1,0,17],[-.24,.03,.13,.17,3],[12,3,32],[-9,14,24],[5,-5,1],[-5,9,17]),
      key(158,[0,1,17],[.22,-.09,-.84,-.32,1],[4,25,25],[-8,-9,22],[5,-8,3],[-5,10,13]),
      key(166,[0,-1,16],[-.08,-.1,-.53,-.28,2],[6,16,23],[-9,-10,18],[5,-9,4],[-4,9,9]),
      key(183,[0,-1,16],[.04,0,-.12,-.05,1],[9,9,22],[-9,5,20],[5,-9,1],[-4,7,4]),
      key(194,[0,-1,13],[.35,0,.1,.14,-1],[10,5,14],[-8,13,23],[5,-9,1],[-4,8,1]),
      key(201,[0,0,9],[.61,.09,.26,.2,-1],[9,1,9],[-7,14,18],[5,-8,1],[-4,10,1]),
      key(221,[0,1,15],[.2,-.02,.25,.2],[9,6,17],[-6,12,23]),
      ready(239),ready(finish)];
  }
  function jumpOnly(h){
    return [...jumpKeys(h),
      h.key(134,[0,2,15],[.28,-.1,.16,.28,-2],[9,3,17],[-7,14,23],[5,-6,6],[-4,11,7]),
      h.key(155,[0,2,14],[.4,-.08,.24,.26,-1],[10,1,14],[-7,15,21],[5,-8,1],[-4,9,1]),
      h.key(163,[0,1,9.8],[.59,.02,.4,.34,-2],[8,-3,12],[-7,14,19],[5,-10,1],[-4,7,1]),
      h.ready(185),h.ready(217)];
  }
  function physical(m,origin){
    const x=[[0,origin],[launch,origin]],outcome=A.outcomeById(m.role);
    let first=-1;
    for(let age=1;age<=m.duration;age++){
      const root=origin+A.motionSample(m,age).distance;
      x.push([launch+age,root]);
      const shape=A.contactShape(m,outcome,age,{x:root,y:232,z:0},{dx:1,dy:0});
      if(first<0 && shape && root+shape.reach>=448)first=launch+age;
    }
    const end=launch+m.duration+68;
    return {x,z:[[0,0],[end,0]],join:launch+1,contact:first,peak:first+4,hold:outcome.hit.stop,
      end,response:{push:outcome.hit.push,span:22,lift:outcome.hit.lift,hang:outcome.hit.hang},dust:[],
      inputs:[ignite,m===rush?[2,'位移',launch]:[3,'攻击',launch]],
      beats:[...beats,[launch,m===rush?'横冲':'拧腰横扫'],[first,'命中'],[first+4,'焰尾外翻'],
        [launch+m.duration,'收势'],[end,'余火熄灭']],focus:[38,48,56,launch,.84]};
  }
  function actionKeys(h,m,end){
    const pose=opening(h);
    for(let age=1;age<=m.duration;age++){
      const {distance}=A.motionSample(m,age),delta=distance-A.motionSample(m,age-1).distance;
      const body={walk:min(1,delta/1.4),cycle:distance*.15,air:false,z:0,vz:0};
      const clip={id:m.poseId,wind:m.wind,active:m.active,duration:m.duration,
        age:age===m.duration?age:age-.5,animation:{pose:m.poseId,keys:m.offset?A.catalog.accents[m.visualId]:undefined}};
      pose.push({t:launch+age,q:globalThis.MannequinPoses.sampleBody(body,clip,age).q});
    }
    return [...pose,h.ready(end-55),h.ready(end)];
  }

  // Fire leaves a joint and stays in the air, so every parcel asks where its
  // source was at the tick it was born. A rehearsal reads the authored track.
  // A street cast rebuilds earlier ticks from its own pose and root. The coat
  // outlives a cast, so it remembers the last second of the body it sits on.
  const F=A.fire,rehearsals=new Map(),casts=new WeakMap(),coats=new WeakMap(),memory=128;
  const points=['root','pelvis','chest','head','rh','lh','rf','lf','re','le','rk','lk'];
  // Last body tick of a released cast whose final frame was never painted.
  const cuts={cinderstrike:83,cinderdash:80,cinderjump:155,cinder:194};
  function along(keys,t){
    for(let i=1;i<keys.length;i++){
      const [end,b,vb=0]=keys[i];
      if(t>end)continue;
      const [start,a,va=0]=keys[i-1],span=end-start,u=(t-start)/span,v=1-u;
      return mix(a,b,u*u*(3-2*u))+span*u*v*(v*va-u*vb);
    }
    return keys.at(-1)[1];
  }
  function knee(a,f,face){
    const x=f.x-a.x,y=f.y-a.y,d=hypot(x,y)||1,b=.85*face*Math.sqrt(max(0,84-d*d/4));
    return {x:(a.x+f.x)/2+y/d*b,y:(a.y+f.y)/2-x/d*b};
  }
  function pose(p,q){
    const j=A.performance.joints(p,q);
    j.root={x:p.x,y:p.y};j.z=p.z||0;
    // The rig keeps its knees private, so they are solved here in the same way.
    j.re=A.performance.grip(p,q,1).elbow;j.le=A.performance.grip(p,q,-1).elbow;
    j.rk=knee(j.pelvis,j.rf,q.dx??1);j.lk=knee(j.pelvis,j.lf,q.dx??1);
    return j;
  }
  function blend(a,b,u){
    const j={z:mix(a.z,b.z,u)};
    for(const n of points)j[n]={x:mix(a[n].x,b[n].x,u),y:mix(a[n].y,b[n].y,u)};
    return j;
  }
  function rehearsed(id){
    let list=rehearsals.get(id);
    if(list)return list;
    const {x,z,end}=arts[id].study;
    list=Array.from({length:end+1},(_,t)=>pose({x:along(x,t),y:232,z:max(0,along(z,t))},{id,t}));
    rehearsals.set(id,list);
    return list;
  }
  // `exact(k)` may supply the true pose of a tick that was never drawn. At 60
  // frames a second that is every other tick, and a punch is no straight line.
  function remember(coat,w,now,p,exact){
    let h=coats.get(coat);
    const old=h?.list[h.last%memory],gap=h?w-h.last:0;
    if(!h || gap<0 || gap>24 || hypot(now.root.x-old.root.x,now.root.y-old.root.y)>20+12*gap)
      coats.set(coat,h={first:w,last:w,list:[],vx:p.vx||0,vy:p.vy||0});
    for(let k=h.last+1;k<w;k++)h.list[k%memory]=exact?.(k)??blend(old,now,(k-h.last)/(w-h.last));
    h.list[w%memory]=now;h.last=w;h.first=max(h.first,w-memory+1);
    return h;
  }
  function recall(h,w){
    if(w>=h.first)return h.list[min(w,h.last)%memory];
    // Nothing was painted that early. Assume the body kept walking.
    const j=h.list[h.first%memory],dx=h.vx*(w-h.first),dy=h.vy*(w-h.first),far={z:j.z};
    if(!dx && !dy)return j;
    for(const n of points)far[n]={x:j[n].x+dx,y:j[n].y+dy};
    return far;
  }

  // One stage per draw call. `t` is the cut, `w` the clock of the coat. `at(w)`
  // returns the joints, `air` places a point of the authored bird and `road` a
  // ground mark under its path. A rehearsal is the identity of all of them.
  function stage(p,q){
    const {id,t}=q;
    if(!q.live){
      const list=rehearsed(id);
      return {p,q,id,t,w:t,shift:0,born:0,last:Infinity,stop:Infinity,dx:1,dy:0,face:1,now:pose(p,q),
        at:w=>list[max(0,min(w,list.length-1))],air:(_,v)=>v,road:(_,x)=>({x,y:232}),turn:v=>v};
    }
    const w=q.worldTick,shift=w-t,n=hypot(q.dx,q.dy)||1,dx=q.dx/n,dy=q.dy/n,side=dx<0?-1:1;
    const S={p,q,id,t,w,shift,born:shift,last:Infinity,stop:Infinity,dx,dy,live:true,guard:!!q.guard,
      tail:!!q.detached,face:Math.abs(dx)<.2?0:side,flat:Math.abs(dy)>.85};
    if(!S.tail)S.now=pose(p,q);
    if(S.guard){
      const h=q.coat && remember(q.coat,w,S.now,p);
      S.coat=q.coat;S.at=h?k=>recall(h,k):()=>S.now;
      if(q.coat)S.born=q.coat.since-34;
      return S;
    }
    const key=q.corrections||q,space=A.direction.space(p,q);
    const rebuild=k=>pose(A.projected(space.root(k)),{...q,t:k,bridge:null,guardPose:null});
    let cast=casts.get(key);
    if(!cast)casts.set(key,cast={list:[],last:cuts[id]??t});
    if(!S.tail){
      cast.list[t]=S.now;cast.last=t;
      if(q.coat){
        // A coat from an earlier cast. This one entered at its second input.
        if(q.coat.castId!==q.castId)cast.start=launch;
        cast.coat=q.coat;cast.ring=remember(q.coat,w,S.now,p,k=>k-shift>=(cast.start??0)?cast.list[k-shift]??=rebuild(k-shift):null);
      }
    }
    S.last=cast.last;S.coat=cast.coat;
    if(S.coat)S.born=S.coat.since-34;
    const start=cast.start??0;
    S.at=k=>{
      const at=min(S.last,k-shift);
      if(at<start)return cast.ring?recall(cast.ring,k):cast.list[start]??=rebuild(start);
      return cast.list[at]??=rebuild(at);
    };
    if(id!=='cinder')return S;
    // The bird is a drawing with a real flight path. Its beak follows the
    // delivered line and the drawing turns with the aim. Aimed straight up or
    // down the street it opens both wings to the sides instead.
    const {x}=arts.cinder.study,o=q.launch,from=along(x,release),beaks=[];
    const limit=o && q.endX!=null?hypot(q.endX-o.x,q.endY-o.y):Infinity;
    if(o)for(let k=release;k<=gone;k++)if(nose(k)[0]-from>limit+.01){S.stop=k;break;}
    const place=(k,X,z)=>{
      if(!o || k<o.at)return space.project(space.point(X,232,z,k));
      const d=min(limit,X-from);
      return space.project({x:o.x+d*dx,y:o.y+d*dy,z});
    };
    S.road=(k,X)=>place(k,X,0);
    S.turn=([a,b])=>[a*dx-b*dy*side,a*dy+b*dx*side];
    S.air=(k,[X,Y])=>{
      const b=beaks[k]??=(v=>({v,at:place(k,v[0],232-v[1])}))(nose(k)),[u,v]=S.turn([X-b.v[0],Y-b.v[1]]);
      return [b.at.x+u,b.at.y+v];
    };
    return S;
  }
  // A point `u` of the way between two joints, with its velocity on screen.
  function spot(S,w,a,b=a,u=0,dx=0,dy=0){
    const i=floor(w),f=w-i,j=S.at(i),k=S.at(f?i+1:i-1),kx=mix(k[a].x,k[b].x,u),ky=mix(k[a].y,k[b].y,u);
    const x=mix(j[a].x,j[b].x,u),y=mix(j[a].y,j[b].y,u),vx=f?kx-x:x-kx,vy=f?ky-y:y-ky;
    return {x:x+f*vx+dx*S.face,y:y+f*vy+dy,vx,vy,k:1};
  }

  // Everything that burns here is a tongue from fire.js. The code below only says
  // where a root sits, how fast its gas leaves and for which ticks it is fed.
  const window_=(a,b)=>k=>ease(k,a-1,a+1.5)*(1-ease(k,b-3,b+1));
  // A blow throws the same tongue. The root stays on the moving source while it
  // is fed, so the flame is heavy at the fist and pointed ahead of it.
  function blow(S,from,[x,y],{at,to,push,size,life,seed,fans=[-.62,-.08,.34],inherit=.3,...rest}){
    if(S.w<at-1 || S.w>to+life)return;
    const fuel=window_(at,to);
    fans.forEach((f,i)=>{
      const main=Math.abs(f)<.15;if(x<0)f=-f;const v=push*(main?1:.8),u=v*(x*cos(f)-y*sin(f)),z=v*(y*cos(f)+x*sin(f));
      F.lick(k=>{const p=from(k);return {x:p.x,y:p.y,vx:(p.vx||0)*inherit+u,vy:(p.vy||0)*inherit+z,rag:.35,k:fuel(k)};},S.w,
        {seed:seed+i,size:size*(main?1:.76),life:life*(main?1:.84),beat:0,from:at-1,to,drag:.13,rise:.9,sway:3,hook:10,snap:2,tear:.07,...rest});
    });
  }

  // How much fire the body still holds. On the street that lasts until the
  // coat runs out. The bird takes it along, and a rehearsal ends clean.
  function fuel(S,w=S.w){
    const {id,coat}=S,{end}=arts[id].study;
    if(S.live && !coat && id!=='cinder' && S.t>34)return 0;
    const off=id==='cinder'?1-ease(w-S.shift,138,172):S.live?1:1-ease(w,end-42,end-12);
    return off*(coat?1-ease(w,coat.until-44,coat.until-6):1);
  }
  const bones=({now:{pelvis,chest,rh,lh,rf,lf,re,le,rk,lk}})=>({rh:[chest,re,rh],lh:[chest,le,lh],rf:[pelvis,rk,rf],lf:[pelvis,lk,lf]});
  // The body is the wick. Six roots join into one flame that is widest at the
  // hips and closes over the head. The hands add smaller tongues that curl away
  // from it. [joint, toward, share, side, size, life, beat, seed, ticks after the
  // spark at which it catches, how far its crown is drawn in]. Gas leaves to that
  // side first, so the outline swells before it closes.
  const wicks=[['pelvis','chest',.1,-1,11.2,47,25,3,24,.5],['pelvis','chest',.2,1,11.2,44,22,8,28,.5],['chest','head',.3,0,10,40,19,6,31,.4],
    ['rh','re',.4,.5,6.4,29,17,4,9,.15],['lh','le',.4,-.5,6.4,29,18,5,13,.15],['rf','rk',.5,.8,8.6,33,20,1,29,.7],['lf','lk',.5,-.8,8.6,33,21,2,30,.7]];
  // Two small tongues cross the near side, so the body stands in the fire.
  const nearby=[['rf','rk',.8,.3,4.4,23,19,11,31,.1],['pelvis','chest',.3,-.3,4.2,21,17,12,30,.1]];
  function mantle(S,front){
    const {id,t,w,born}=S;
    if(S.tail || w-born<6 || id==='cinder' && t>=182)return;
    // The bird takes the coat along. What still hangs in the air goes with it.
    const wane=id==='cinder'?1-ease(t,156,181):1;
    if(!(fuel(S,w-30)*wane>.02 || fuel(S)*wane>.02))return;
    for(const [a,b,share,side,size,life,beat,seed,late,gather] of front?nearby:wicks)F.lick(k=>{
      const e=spot(S,k,a,b,share),p=spot(S,k,'pelvis'),r=spot(S,k,'root'),x=e.vx-p.vx,y=e.vy-p.vy,own=x*S.dx+y*S.dy<0?.14:.5;
      // The whole coat swells once when the last root catches.
      const age=k-born,surge=gate(age,22,27,33,42);
      return {x:e.x+7.5*side+2.5*sin(.1*k+seed),y:e.y,vx:.74*p.vx+own*x+.85*side*(1-surge),vy:.66*p.vy+own*y,up:.9*max(0,-r.vy),
        ax:p.x,rag:ratio(hypot(p.vx,p.vy),1.8,4.5),k:k<born?0:wane*fuel(S,k)*ease(age,late,late+7)*(1+.35*surge)};
    },w,{seed,size,life,beat,from:born+late,gather,hook:gather<.5?13:9,cool:front?.5:.85,rim:front?.16:.42,tear:front||size<8?0:.2});
  }

  // Leading point of the beak. A short lift, a scooped dive, a long run just
  // above the road and a climb in which the bird comes apart.
  const line=[[128,383,170],[140,386,165],[149,391,160],[157,399,157],[165,408,165],[173,418,184],
    [180,431,202],[186,448,211],[196,486,213],[208,529,214],[220,569,212],[231,602,206],[242,631,192],[258,660,168]];
  function spline(keys,t,n){
    const last=keys.length-1;
    if(t<=keys[0][0])return keys[0][n]+(t-keys[0][0])*(keys[1][n]-keys[0][n])/(keys[1][0]-keys[0][0]);
    if(t>=keys[last][0])return keys[last][n];
    let i=1;while(keys[i][0]<t)i++;
    const slope=k=>{const a=keys[max(0,k-1)],b=keys[min(last,k+1)];return (b[n]-a[n])/(b[0]-a[0]);};
    const a=keys[i-1],b=keys[i],span=b[0]-a[0],u=(t-a[0])/span,v=1-u;
    return mix(a[n],b[n],u*u*(3-2*u))+span*u*v*(v*slope(i-1)-u*slope(i));
  }
  const nose=t=>[spline(line,t,1),spline(line,t,2)];
  function heading(t){
    const a=nose(t-1.5),b=nose(t+1.5);
    return Math.atan2(b[1]-a[1],b[0]-a[0]);
  }
  // Wing arm angles are read on screen, in degrees counterclockwise from
  // forward. The wings gather, open at the top, tuck for the dive and flare
  // once as the bird levels out through the target. They hold the long glide
  // with one shallow beat and fold back as it climbs away.
  const nearArm=[[138,176],[150,164],[158,148],[166,146],[173,144],[181,124],[188,113],[202,120],[213,126],[224,115],[240,132],[258,150]];
  const farArm=[[138,140],[150,112],[158,72],[166,80],[173,96],[181,68],[188,57],[202,64],[213,70],[224,59],[240,78],[258,98]];
  const opening_=[[138,.08],[150,.36],[158,.8],[166,.78],[173,.56],[181,.93],[188,1],[204,1],[213,.95],[224,1],[240,.9],[258,.7]];
  const RAD=PI/180,ray=(p,deg,len)=>[p[0]+cos(deg*RAD)*len,p[1]-sin(deg*RAD)*len];
  const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];

  const birds=new Map();
  // `flat` is the same bird seen along its flight. The spine runs straight and
  // the far wing mirrors the near one.
  function bird(t,flat=false){
    t=max(128,floor(t));
    const name=flat?-t:t,saved=birds.get(name);
    if(saved)return saved;
    const course=flat?()=>0:heading;
    const grow=.32+.42*ease(t,137,158)+.26*ease(t,160,185),loss=ease(t,wane,wane+23);
    // The spine is steered by earlier headings. Neck, back and tail therefore
    // round the same corner one after another.
    const spine=[nose(t)];
    for(let i=1;i<=74;i++){
      const s=i*2,a=course(t-s*.15),p=spine[i-1];
      spine.push([p[0]-2*grow*cos(a),p[1]-2*grow*sin(a)]);
    }
    const at=s=>{const i=min(73,floor(s/2)),u=s/2-i;return between(spine[i],spine[i+1],min(1,u));};
    const side=(s,n)=>{ // offset toward the back of the bird
      const p=at(s),a=course(t-s*.15);
      return [p[0]+sin(a)*n*grow,p[1]-cos(a)*n*grow];
    };
    const back=180-course(t-5)/RAD;
    const o=spline(opening_,t,1);
    function wing(keys,far){
      const m=flat && far?-1:1,small=far && !flat,to=(p,deg,len)=>ray(p,deg*m,len);
      const arm=n=>spline(keys,t-n,1),size=grow*(.5+.5*o)*(small?.86:1);
      const root=side(small?21:24,small?5:3*m);
      const elbow=to(root,arm(0)+22,11*size),wrist=to(elbow,arm(1.5)-24+48*(1-o),17*size);
      const tip=to(wrist,arm(3)+6,11*size),feathers=[];
      function feather(p,deg,len,w,heat,lag){
        // The air pulls every feather toward the wake. A tucked wing yields more.
        const a=mix(deg,back,.18+.62*(1-o)),whip=5*sin(t*.17-lag*.6+(far?2:0));
        const mid=to(p,a-9,len*.52),end=to(p,a+7+whip,len);
        feathers.push({at:u=>{const v=1-u;return [v*v*p[0]+2*u*v*mid[0]+u*u*end[0],v*v*p[1]+2*u*v*mid[1]+u*u*end[1]];},
          tip:end,w:w*grow,heat,lag});
      }
      for(let i=0;i<7;i++){
        const v=i/6;
        feather(between(tip,wrist,v),arm(3.5+3*(1-v))+3+58*v,(44-8*v-(i?0:7))*size,small?4.1:4.7,.96-.05*v,i);
      }
      for(let i=0;i<6;i++){
        const v=i/5;
        feather(between(wrist,elbow,v),arm(2)+67+20*v,(34-7*v)*size,small?4.4:5.2,.92,7+i);
      }
      for(let i=0;i<3;i++)feather(between(elbow,root,i/2.4),arm(1)+92+6*i,(24-4*i)*size,4.8,.9,13+i);
      return {root,elbow,wrist,tip,feathers};
    }
    const b={t,grow,loss,at,side,back,flat,near:wing(nearArm,false),far:wing(flat?nearArm:farArm,true)};
    birds.set(name,b);
    return b;
  }
  // A wall ends the flight. The drawing burns out where the beak stopped.
  const lit=S=>S.t<S.stop?1:1-ease(S.t,S.stop,S.stop+10);
  function plumage(S,w,far){
    const {t}=S,dim=far && !S.flat?.8:1,grow=bird(t,S.flat).grow;
    for(const f of w.feathers){
      const loss=ease(t,wane+f.lag*.4,wane+15+f.lag*.4),power=(1-loss)*lit(S);
      if(power<=0)continue;
      F.strand(u=>S.air(t,f.at(u)),{t,seed:f.lag+(far?40:0),density:.4,power,pulse:.4,flow:.13,
        width:u=>f.w*(.5+.5*min(1,u*2.4))*(1-u)**.5*(1-.5*loss),
        temp:u=>dim*(f.heat*(1.06-.66*u**.8)-.25*loss)});
    }
    const arm=[w.root,w.elbow,w.wrist,w.tip],power=(1-ease(t,wane+4,wane+19))*lit(S);
    F.strand(u=>{const i=min(2,floor(u*3));return S.air(t,between(arm[i],arm[i+1],u*3-i));},
      {t,seed:far?61:60,density:.6,power,pulse:.2,width:u=>(4.6-2*u)*grow,temp:u=>dim*(1.14-.2*u)});
  }
  function body(S,b){
    const {t}=S,{side,grow}=b,power=(1-ease(t,wane+2,wane+16))*lit(S),lean=b.flat?.15:1;
    // Head, narrow neck, deep breast, tapering rump. The neck rides above the
    // line of flight and leaves a dark notch below the bill.
    const shape=[[4,4.2,2,.98],[9,4.6,3,.96],[15,3.4,4,.8],[21,6,1.5,.86],[28,7.8,-1.5,.92],[37,6.2,-.5,.74],[46,4,.5,.62],[53,2.6,1,.5]];
    const pick=(u,n)=>{const s=4+49*u;return spline(shape,s,n);};
    F.strand(u=>S.air(t,side(4+49*u,pick(u,2)*lean)),{t,seed:71,density:.62,power,pulse:.16,
      width:u=>pick(u,1)*grow,temp:u=>pick(u,3)});
    for(const [len,lift,w] of [[17,9,2.3],[13,13,2],[9,4,1.9]])
      F.strand(u=>S.air(t,side(7+len*u,lean*(5+lift*u*(1-.35*u))+1.5*sin(t*.2+len-3*u))),{t,seed:len,density:.6,power,width:u=>w*grow*(1-u)**.7,temp:1,tip:.5});
  }
  function train(S,b){
    const {t}=S,{side,grow}=b,power=(1-ease(t,wane,wane+17))*lit(S);
    for(let i=0;i<4;i++)
      F.strand(u=>S.air(t,side(44+30*u,(i-1.5)*8*u)),{t,seed:80+i,density:.42,power,width:u=>3.8*grow*(.6+.4*min(1,u*3))*(1-u)**.6,temp:.86,tip:.3});
    // Three long plumes of unequal length. A last swelling of heat near the
    // end of each gives the tail its own rhythm.
    for(const [i,len,fan] of [[0,94,.16],[1,76,-.13],[2,60,.02]]){
      const open=ease(t,174+2*i,200+2*i);
      F.strand(u=>{const d=len*u*(.16+.84*open);
        return S.air(t,side(46+d,fan*d+min(1,d/26)*5.5*sin(d*.085-t*.2+i*2.2)));},
        {t,seed:90+i,density:.52,power,pulse:.5,flow:.16,
          width:u=>grow*(3.3*(1-u)**.55+2.7*exp(-(((u-.84)/.08)**2))),temp:u=>.92-.52*u+.24*exp(-(((u-.84)/.08)**2))});
    }
  }

  // Fire torn from the plumage. It keeps a little of the wing's speed, then
  // hangs in the air and climbs, so the dive leaves its curve behind.
  const torn=(S,pick)=>t0=>{
    const n=floor(t0),p=S.air(n,pick(bird(n,S.flat))),o=S.air(n+1,pick(bird(n+1,S.flat)));
    return {x:p[0],y:p[1],vx:o[0]-p[0],vy:o[1]-p[1],k:t0<S.stop?1:0};
  };
  function shed(S,far){
    const rows=far?[[0,3.4],[3,3.2],[8,3]]:[[0,3.6],[2,3.8],[4,3.6],[6,3.8],[9,4],[12,3.6]];
    for(const [i,size] of rows){
      const from=torn(S,b=>(far?b.far:b.near).feathers[i].at(.86));
      F.stream(t0=>{const e=from(t0);e.k*=gate(t0,154,162,wane+4,wane+18)*(.7+.5*ease(t0,wane-4,wane+6));return e;},
        S.t,{seed:101+i+(far?20:0),size,life:21,step:2,temp:far?.52:.66,rise:.8,inherit:.4,sway:5,puff:.85,rate:.16,cool:.72,from:152,to:wane+19});
    }
    if(far)return;
    const from=torn(S,b=>b.side(48,0));
    F.stream(t0=>{const e=from(t0);e.k*=gate(t0,152,160,wane+6,wane+20);return e;},
      S.t,{seed:131,size:4.6,life:24,step:1,temp:.8,rise:.75,inherit:.3,sway:6,puff:.7,rate:.14,from:150,to:wane+21});
  }
  // The low run drags fire along the road.
  function groundRush(S){
    for(const [i,dy] of [[0,1],[1,-4]])F.stream(t0=>{
      const g=S.road(t0,nose(t0)[0]-24-10*i);
      return {x:g.x,y:g.y-1+dy,vx:1.6*S.dx,vy:1.6*S.dy,k:t0<S.stop?gate(t0,180,188,wane+3,wane+14):0};
    },S.t,{seed:141+i,size:5.2-i,life:42-10*i,step:1,spread:12,density:.5,temp:.92,rise:.8,sway:8,puff:.9,rate:.19,from:176,to:wane+14});
  }
  // Fire has nowhere to go but up and out when the flight meets a wall.
  function halt(S){
    if(S.t<S.stop || S.t>S.stop+60)return;
    const p=S.air(S.stop,nose(S.stop)),left=1.2*(1-ease(S.stop,wane,wane+16));
    for(let i=0;i<7;i++){
      const a=PI*(.08+.14*i);
      F.stream(t0=>({x:p[0]-2*S.dx,y:p[1],vx:4.6*cos(a)-1.4*S.dx,vy:-2.6*sin(a)-1.4*S.dy,k:left*gate(t0,S.stop-1,S.stop,S.stop+4,S.stop+13)}),
        S.t,{seed:261+i,size:7.6,life:36,step:1,density:.5,temp:1.06,inherit:1,drag:.17,rise:.95,sway:8,puff:.6,rate:.3,from:S.stop,to:S.stop+13});
    }
  }

  // The coat leaves the body in tongues. Each joint pays out one that already
  // ends in its part of the bird, then lets go and follows it.
  const parts=[['head',137,b=>b.side(12,4),4],['rh',133,b=>b.at(5),5],['chest',139,b=>b.near.wrist,6],
    ['lh',136,b=>b.far.wrist,4],['pelvis',142,b=>b.side(30,0),5.4],['rf',146,b=>b.side(50,0),4]];
  function ribbon([x,y],[u,v],gone,power,width){
    if(!(power>.02))return;
    const cx=mix(x,u,.4),cy=min(y,v)-9;
    F.tongue(k=>{const s=mix(gone,1,k),r=1-s;return [r*r*x+2*r*s*cx+s*s*u,r*r*y+2*r*s*cy+s*s*v];},
      {width:k=>width*power*(gone>0?min(1,.2+k*3):1)*(1-k)**.6,burnt:k=>.7*k});
  }
  function transfer(S,front){
    const {t}=S;
    if(t<124 || t>190)return;
    if(front){
      // The arm that throws the bird is still a punch.
      const at=release+3+S.shift;
      blow(S,k=>spot(S,k,'rh'),[S.dx,S.dy],{at,to:min(at+9,S.last+S.shift),push:7.4,size:7,life:30,seed:281});
      return;
    }
    if(S.tail)return;
    const b=bird(t,S.flat);
    for(const [name,peak,goal,width] of parts){
      const e=S.now[name];
      ribbon([e.x,e.y],S.air(t,goal(b)),ease(t,peak+5,peak+24),gate(t,peak-9,peak-2,peak+13,peak+24),width);
    }
  }
  function phoenix(c,S,front){
    const {t}=S;
    if(t<140 || t>finish)return;
    const b=t<=gone && t<S.stop+10?bird(t,S.flat):null,a=S.flat?0:heading(t),f=S.turn([-cos(a),-sin(a)]),flow=[f[0],f[1]-.55];
    if(!front){
      const back=S.turn([-.7,0]);
      groundRush(S);F.paint(c,t,{tongue:13,lick:4,flow:[back[0],back[1]-1]});
      shed(S,true);
      if(b)plumage(S,b.far,true);
      F.paint(c,t,{shade:S.flat?0:.05,flow,tongue:4,lick:1.5,bite:.5+.5*ease(t,wane,wane+20)});
      return;
    }
    const {chest,pelvis}=S.now??{},clear=chest?[[(chest.x+pelvis.x)/2,(chest.y+pelvis.y)/2-4,17,29,.9]]:[];
    shed(S,false);
    if(b)train(S,b);
    F.paint(c,t,{flow,tongue:5,lick:2,bite:.5+.5*ease(t,wane+2,wane+22),clear});
    halt(S);F.paint(c,t,{tongue:10,lick:4});
    if(!b)return;
    plumage(S,b.near,false);body(S,b);
    const worn=max(ease(t,wane,wane+20),1-lit(S));
    F.paint(c,t,{flow,tongue:2.5+6*worn,lick:1+3*worn,bite:.42+.6*max(ease(t,wane,wane+22),1-lit(S)),hollow:.62,clear});
    if(b.grow>.6 && t<wane+13 && t<S.stop+3)bill(c,S,b);
  }
  // Drawn last because a hook and an eye need exact pixels.
  function bill(c,S,b){
    const draw=(color,points)=>{
      c.fillStyle=color;c.beginPath();
      points.forEach(([s,n],i)=>{const p=s<0?b.at(0):b.side(s,n);if(s<0){const q=b.at(2);p[0]+=(p[0]-q[0])*-s/2;p[1]+=(p[1]-q[1])*-s/2+(-n)*b.grow;}
        c[i?'lineTo':'moveTo'](...S.air(S.t,p));});
      c.closePath();c.fill();
    };
    draw('#ffcf58',[[6,5],[1,3.4],[-3,0],[-3.4,-2.6],[0,-.4],[6,.6]]);
    draw('#df3f12',[[6,.8],[1,-.2],[0,-1.4],[6,-1]]);
    const e=S.air(S.t,b.side(7,4.2));
    c.fillStyle='#4a0f1c';c.fillRect(Math.round(e[0])-1,Math.round(e[1]),2,2);
  }

  // What each physical action does to the same fire.
  function carry(S,front){
    const {id,t,w,shift}=S,age=t-launch;
    if(age<0 || id==='cindercoat')return;
    const until=S.last+shift,T=k=>k+shift,ahead=[S.dx,S.dy],on=(...o)=>k=>spot(S,min(k,until),...o);
    const ground=k=>{const g=S.at(min(k,until)).root;return {x:g.x,y:g.y-1};};
    // A landing drives two low tongues to both sides.
    const stamp=(k,push,seed)=>{const at=T(k),g=w>=at && ground(at);
      if(g)for(const side of [-1,1])blow(S,()=>g,[side,-.12],{at,to:at+8,push,size:5.4,life:22,seed:seed+side,fans:[0],rise:1});};
    if(id==='cinderstrike'){
      if(front!==(S.dy>-.5))return;
      const at=T(arts[id].study.contact);
      blow(S,on('rh'),ahead,{at:at-5,to:min(at+10,until),push:6,size:9.8,life:40,seed:211});
    }else if(id==='cinderdash'){
      const trunk=on('chest','pelvis',.4,7);
      // Fire has no brakes. What was lit at full speed leaves the body as it
      // slows and crosses the last gap ahead of it.
      if(front)blow(S,trunk,ahead,{at:T(launch+13),to:min(T(launch+22),until),push:7.6,size:7.6,life:36,seed:215,inherit:.3,fans:[-.42,-.05,.26]});
    }else if(!front){
      // Both soles pull a tongue out of the takeoff.
      const a=T(launch+6),z=min(T(launch+28),until);
      if(t<launch+70)for(const [i,n] of ['rf','lf'].entries())
        F.lick(k=>{const e=spot(S,k,n);return {x:e.x,y:e.y+1,vx:.2*e.vx,vy:.2*e.vy+1.4,k:window_(a,z)(k)};},w,{seed:181+i,size:6.4,life:32,beat:0,from:a,to:z,rise:.7,sway:4,hook:7});
      if(id==='cinder'){
        // The kick in mid air. Heat is pressed under one sole and thrown away.
        const n=hypot(.75*S.dx,.75*S.dy+.8);
        if(t>=129 && t<166)blow(S,on('rf'),[.75*S.dx/n,(.75*S.dy+.8)/n],{at:T(130),to:min(T(138),until),push:6.4,size:7.4,life:34,seed:171,fans:[-.3,.12]});
      }else if(age>=95)stamp(launch+95,5,191);
    }
  }

  // Follow the struck dummy with the ordinary response of core/sequence.js.
  function struck(study,age){
    const {push,span,lift,hang}=study.response,u=hang?age/hang:1;
    return {x:458+push*(1-(1-min(1,max(0,age)/span))**3),y:232-(age>0&&u<1?4*lift*u*(1-u):0)};
  }
  // Every confirmed victim burns on its own clock and at its own place. Earlier
  // ticks lie on the ordinary recoil between the blow and where it stands now.
  function victims(S,targets){
    const {q,id,t}=S,{study}=arts[id];
    if(study.contact<0 || S.guard)return [];
    if(!S.live)return t<study.contact?[]:[{at:study.contact,d:t-study.contact,pos:a=>struck(study,a)}];
    const {span,lift,hang}=study.response,list=[];
    for(const h of q.hits||[]){
      const v=h.at<=t && targets.find(o=>o.id===h.targetId);
      if(!v)continue;
      const d=t-h.at,share=a=>1-(1-min(1,max(0,a)/span))**3,done=max(share(d),1e-3);
      list.push({at:h.at,d,pos(a){
        const k=a>=d?1:share(a)/done,u=hang?a/hang:1;
        const z=a>=d?v.z||0:mix(h.z||0,0,min(1,max(0,a)/span))+(a>0 && u<1?4*lift*u*(1-u):0);
        return S.space.project({x:mix(h.x,v.x,k),y:mix(h.y,v.y,k),z});
      }});
      if(list.length===5)break;
    }
    return list;
  }
  // A victim is a new wick. The blow drives fire out of its far side, then the
  // same flame climbs it from the wound. The top burns out first and the last
  // fire sits low. Each has the whole authored burn, however late it was struck.
  // [side, height, size, life, beat, seed, late, share of the burn]
  const caught=[[-1,10,9.6,37,25,3,5,1],[1,13,9.6,35,23,8,2,.86],[0,27,9,30,21,5,0,.7]],crossed=[[-.5,13,4.4,22,18,11,5,.8],[.6,22,4,20,17,12,2,.6]];
  function burning(c,S,front){
    const {id,t,w,shift}=S,{end}=arts[id].study,full=id==='cinder';
    for(const [n,{at,d,pos}] of S.hits.entries()){
      const last=full?at+burn:end;
      if(t>last-4)continue;
      const p=pos(d),entry=pos(0),a0=at+shift,big=full?1.12:.9;
      if(!front)blow(S,()=>({x:entry.x+3*S.dx,y:entry.y-22+3*S.dy}),[S.dx,S.dy],{at:a0-1,to:a0+(full?9:7),push:full?7:5.6,size:9*big,life:36,seed:271+9*n,fans:[-.7,-.1,.3]});
      for(const [side,up,size,life,beat,seed,late,share] of front?crossed:caught)F.lick(k=>{
        const a=max(0,k-a0),q=pos(a),v=1.8*(1-ease(a,4,34));
        return {x:q.x+8.5*side+2*sin(.1*k+seed),y:q.y-up,vx:v*S.dx+.8*side,vy:v*S.dy,ax:q.x,k:ease(a,late,late+6)*(1-ease(a,share*(full?52:30),share*(full?112:70)))*(1-ease(k-shift,last-46,last-10))};
      },w,{seed:seed+20+9*n,size:size*big,life:life*big,beat,from:a0+late,gather:front?.1:.6,cool:front?.5:.85,rim:front?.16:.42,tear:front?0:.2});
      F.flame(c,w,front?{clear:[[p.x,p.y-38,7,7,.9]]}:{});
    }
  }

  // A burning performer reads dark against the flame. Multiply only along the
  // real limbs, so the street behind keeps its color and the outline survives.
  function scorch(c,S,power){
    if(!(power>.02))return;
    const {pelvis,chest,head}=S.now,limb=bones(S);
    const run=(width,k,...lines)=>{
      c.globalAlpha=base*min(1,power*k);c.lineWidth=width;c.beginPath();
      for(const line of lines)line.forEach((v,i)=>c[i?'lineTo':'moveTo'](v.x,v.y));
      c.stroke();
    };
    c.save();c.lineCap=c.lineJoin='round';c.globalCompositeOperation='multiply';
    const base=c.globalAlpha;
    c.strokeStyle='#b04a2b';
    run(6.5,.82,limb.rh,limb.lh,limb.rf,limb.lf);
    run(14,.72,[pelvis,chest]);
    c.strokeStyle='#ffa860';run(13,.6,[head,{x:head.x,y:head.y+.1}]);
    c.restore();
  }
  function illuminate(c,S,front){
    const {t,w,id}=S,full=id==='cinder',flick=.86+.28*F.wave(w*.13,3);
    const coat=S.tail?0:fuel(S)*ease(w-S.born,18,36)*flick;
    const b=full && t>=142 && t<=gone?bird(t,S.flat):null,mid=b && b.side(28,0),heart=b && S.air(t,mid);
    const glare=b?gate(t,142,162,wane+6,gone)*flick*lit(S):0;
    const glow=({at,d})=>{const last=full?at+burn:arts[id].study.end;
      return (full?gate(d,-1,5,60,106):.75*gate(d,-1,3,24,56))*flick*(1-ease(t,last-40,last-6));};
    if(!front){
      // The road answers the plume where it hangs now, a few ticks behind a runner.
      if(S.now && coat>.02){
        const x=(S.now.chest.x+S.at(w-7).chest.x+S.at(w-14).chest.x)/3;
        F.light(c,x,S.now.root.y-1,60,16,.8*coat*max(0,1-S.now.z/64));
      }
      if(b){const g=S.road(t,mid[0]-8);F.light(c,g.x,g.y-1,70,16,.78*glare*clamp((mid[1]-176)/34));}
      for(const v of S.hits){const p=v.pos(v.d);F.light(c,p.x+3*S.face,p.y-1,50,13,.72*glow(v));}
      return;
    }
    if(S.tail)return;
    const {head,chest}=S.now,face=[[[head.x,head.y],null,5.4]];
    scorch(c,S,coat);
    if(!b)return;
    const near=glare/(1+(hypot(heart[0]-chest.x,heart[1]-chest.y)/52)**2);
    F.tint(c,chest.x+5*S.face,chest.y+2,15,23,1.05*near);
    F.rim(c,face,heart[0],heart[1],1.3*glare,54);
    // The rehearsal knows its partner in advance. A street target does not
    // answer the light before the hit is confirmed.
    if(!S.live && t<contact+3)F.rim(c,[[[458,193],null,6],[[458,203],[458,219],6.5]],heart[0],heart[1],1.2*glare,34);
  }
  // A living fire sheds tongues. Loose embers have one meaning: this fire is
  // going out, on the worn coat at its end or on a target that has burnt down.
  function embers(c,S){
    const {t,id}=S,w=S.q.worldTick??t,full=id==='cinder',names=['rh','chest','rf','pelvis','lh'];
    if(!S.tail && !full)F.sparks(c,(t0,n)=>{const e=spot(S,t0,names[n%5]),f=fuel(S,t0);e.k=t0-S.born<40?0:min(1,5*f*(1-f));return e;},S.w,w,{count:10,seed:5,life:40});
    for(const {at,pos} of S.hits)F.sparks(c,(t0,n)=>{
      const a=t0-at,p=pos(max(0,a));
      return a<0?null:{x:p.x+(n%5-2)*4,y:p.y-6-(n%4)*7,vx:0,vy:0,k:full?gate(a,58,74,102,118):gate(a,34,46,66,80)};
    },t,w,{count:9,seed:15,life:44,rise:.85});
    // The torn plumage of the bird keeps its own.
    if(full && t>=150)F.sparks(c,(t0,n)=>{
      if(t0<150 || t0>gone-4 || t0>S.stop)return null;
      const e=torn(S,b=>b.near.feathers[(n*5)%13].at(.7))(t0);
      e.vx*=.5;e.vy*=.5;return e;
    },t,w,{count:20,seed:9,life:42,rise:.55,drift:12});
  }

  // The same painter serves the rehearsal, a street cast, the coat worn by the
  // native body and the fire that outlives its caster. Only the stage differs.
  function draw(c,p,s,front,on){
    const S=stage(p,s.sequence),{id}=S,full=id==='cinder';
    S.space=A.direction.space(p,s.sequence);S.hits=victims(S,s.targets || []);
    c.save();
    if(on('cinder-light'))illuminate(c,S,front);
    if(on('cinder-palm'))mantle(S,front);
    if(!S.guard){
      if(on(full?'cinder-heel':'cinder-wake'))carry(S,front);
      if(full && on('cinder-pressure'))transfer(S,front);
    }
    const {head}=S.now??{};
    F.flame(c,S.w,front && head?{clear:[[head.x+S.dx,head.y,9,9.5,1]]}:{});
    if(!S.guard && full && on('cinder-kite'))phoenix(c,S,front);
    if(on('cinder-break'))burning(c,S,front);
    if(front && on('cinder-ash'))embers(c,S);
    c.restore();
  }

  arts.cinder={
    ...common,id:'cinder',
    // The one source of the flight, for this painter and for the live sweep: beak
    // distance from the first stance and height, last strike, last drawn tick.
    lastHit:fade,flightEnd:gone,
    flightAt(t){const [x,y]=nose(t);return {distance:x-arts.cinder.study.x[0][1],z:232-y};},
    title:'焰凰掠地',kind:'combo',
    idea:'带火向前跃出。空中一蹬，提膝后仰，把满身的火带到身前。挥臂时人向后退，火化成凤凰，俯冲贴地穿过人偶，留下攀身烈焰。',
    scale:'K4 · 附身的火只化形一次。放出凤凰后，身上的火随之熄灭。',
    poseNote:'沿用 M-0009 跳跃的前段。攻击借 M-0008 横扫的转肩挥臂，新增蹬空、单膝提起和反弓放势。',
    study:{join:release,contact,peak:193,end:finish,hold:4,focus:[105,117,134,148,1],
      inputs:[ignite,leap,[3,'攻击',choice]],
      beats:[...takeoff,[choice,'踏空蓄力'],[132,'蹬空后撤'],[143,'提膝反弓'],[release,'振臂放凰'],
        [160,'离身俯冲'],[178,'掠地'],[contact,'穿靶'],[193,'火翼展开'],[194,'后撤着地'],
        [208,'贴地长掠'],[226,'烈焰附靶'],[236,'拉起消散'],[269,'余火消退'],[finish,'站定']],
      ...jumpRoot(true),response:{push:43,span:32,lift:11,hang:30},dust:[]},
    poses:mainKeys,
    layers:[layer('kite','焰凰掠地',189),layer('palm','周身燃焰',85),layer('heel','蹬空借力',134),
      layer('pressure','离身化翼',151),layer('break','穿靶燃烧',231),
      layer('ash','将熄火星',262),layer('light','火光映身',41)]
  };
  const child={...common,parent:'cinder'};
  arts.cindercoat={
    ...child,id:'cindercoat',title:'火焰附身',kind:'single',
    idea:'掌火沿手臂爬上肩背，再裹住双脚。附身期间，横扫带出火弧，冲刺留下焰尾，起跳拖起火流。',
    scale:'K4 · 短时附身。单独施放时火焰贴身流动，随后自行散去。',
    poseNote:'复用 BODY-001 站姿。新增沉身合掌、交臂蓄火和张臂燃身。',
    study:{...quiet,peak:35,end:182,focus:[19,28,34,42,.54],inputs:[ignite],
      beats:[...beats,[78,'附身持续'],[140,'收火'],[182,'站定']],
      x:[[0,326],[182,326]],z:[[0,0],[182,0]],dust:[]},
    poses:h=>[...opening(h),
      h.key(97,[0,.3,16],[.08,-.06,.24,.18],[9,4,18],[-6,11,25]),
      h.key(144,[0,0,15.3],[.2,.02,.28,.19],[9,3,16],[-6,11,23]),h.ready(182)],
    layers:coatLayers(41,158)
  };
  arts.cinderjump={
    ...child,id:'cinderjump',title:'附焰跳跃',kind:'combo',
    idea:'第 2 键装跳跃。带着全身火焰前跳，火流从脚底拉长，落地时沿两侧散开。空中接攻击才会放凰。',
    scale:'K4 附身演示 · 跳跃结束仍带火，不触碰人偶。',
    poseNote:'M-0009 跳跃全程。前半段与整招共用，从空中分岔后自然落地。',
    followUp:{id:'cinder',key:3,at:choice,hint:'附焰跳跃已收势，按 3 回看空中接招'},
    study:{...quiet,peak:92,end:217,focus:[105,117,134,148,1],inputs:[ignite,leap],
      beats:[...takeoff,[choice,'继续前跳'],[155,'双脚着地'],[176,'站稳'],[217,'收火']],
      ...jumpRoot(false),dust:[]},
    poses:jumpOnly,layers:[...coatLayers(88,193),layer('wake','脚下焰流',86)]
  };
  for(const dash of [false,true]){
    const id=dash?'cinderdash':'cinderstrike',motion=dash?rush:sweep;
    const study=physical(motion,dash?360:424);
    arts[id]={
      ...child,id,kind:'combo',title:dash?'附焰冲刺':'附焰横扫',
      idea:dash?'第 2 键换装位移。横冲时贴身火焰向后拉长，迎面撞上人偶后，火焰越过靶面。':
        '第 3 键直接攻击。近身转腰横扫，火焰顺手臂甩出一道短弧，扫过靶面。',
      scale:'K4 附身演示 · 火随体术走，命中后仍留在身上。',
      poseNote:dash?'沿用 M-0004 横冲的沉肩、位移和收势。':'沿用 M-0008 横扫的拧腰、挥臂和回身。',
      study,poses:h=>actionKeys(h,motion,study.end),
      layers:[...coatLayers(40,study.end-26),layer('wake',dash?'冲刺焰尾':'挥臂火弧',study.contact+2),
        layer('break','引燃靶面',study.contact+7)]
    };
  }
})();