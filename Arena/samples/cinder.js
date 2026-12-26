// E-04 · Fire mantle and phoenix release. All marks are sampled from the
// study's two clocks. A visual study has no street action or persistent buff.
// The flame itself is the shared material in fire.js.
(() => {
  'use strict';
  const A=globalThis.Arena,arts=A.arts??={};
  const {min,max,sin,cos,exp,PI,floor}=Math;
  const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
  const ratio=(x,a,b)=>clamp((x-a)/(b-a));
  function ease(x,a,b){const u=ratio(x,a,b);return u*u*(3-2*u);}
  const gate=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
  const launch=60,choice=120,release=148,contact=186,fade=222,finish=310;
  const jump=A.motionById('motion.jump'),rush=A.motionById('motion.rush'),sweep=A.motionById('motion.sweep');
  const ignite=[1,'火焰附身',0],leap=[2,'跳跃',launch];
  const beats=[[0,'沉身'],[14,'掌心燃起'],[23,'火绕双臂'],[34,'通身起焰'],[46,'稳住火势']];
  const takeoff=[...beats,[launch,'蓄跳'],[launch+jump.wind+1,'离地'],[91,'携火前行'],[110,'跃至高处']];
  const quiet={join:0,contact:-1,hold:0,response:null};
  const common={tier:4,element:'E-04',ready:1798313190470,draw};
  const layer=(id,name,at)=>({id:'cinder-'+id,name,at});
  const coatLayers=at=>[layer('palm','周身燃焰',at),layer('ash','离身火星',at),layer('light','火光映身',at)];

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
  // Keep integer rig samples for the emitters. BODY-001 uses the same
  // monotone Hermite interpolation between the articulated keys.
  const rig=new Map();
  function track(id,make){
    return helpers=>{
      const keys=make(helpers),samples=[];
      const slopes=keys.map(({t,q},i)=>q.map((n,j)=>{
        const a=keys[i-1],b=keys[i+1];
        if(!a||!b)return 0;
        const u=(n-a.q[j])/(t-a.t),v=(b.q[j]-n)/(b.t-t);
        return u*v>0?2*u*v/(u+v):0;
      }));
      for(let i=1;i<keys.length;i++){
        const a=keys[i-1],b=keys[i],dt=b.t-a.t;
        for(let t=a.t;t<b.t;t++){
          const u=(t-a.t)/dt;
          samples[t]=a.q.map((n,j)=>mix(n,b.q[j],u*u*(3-2*u))+
            dt*u*(1-u)*((1-u)*slopes[i-1][j]-u*slopes[i][j]));
        }
      }
      samples.push(keys.at(-1).q);rig.set(id,samples);
      return keys;
    };
  }
  function joints(p,q){
    const k=rig.get(q.id)[q.t],x=p.x,y=p.y-p.z;
    const project=i=>[x+k[i+1],y-k[i+2]+.53*k[i]];
    const hip=project(0),chest=[hip[0]+10*sin(k[3]),hip[1]-10*cos(k[3])];
    const neck=[chest[0]+5*sin(k[3]),chest[1]-6],palm=A.performance.hand(p,q);
    return {hip,chest,neck,hand:[palm.x,palm.y],far:project(12),foot:project(15),toe:project(18)};
  }

  // Fire leaves a joint and stays in the air. Keep the whole joint track of a
  // cut, so a parcel can ask where its source was at the tick it was born.
  const F=A.fire,trails=new Map();
  function along(keys,t){
    for(let i=1;i<keys.length;i++){
      const [end,b,vb=0]=keys[i];
      if(t>end)continue;
      const [start,a,va=0]=keys[i-1],span=end-start,u=(t-start)/span,v=1-u;
      return mix(a,b,u*u*(3-2*u))+span*u*v*(v*va-u*vb);
    }
    return keys.at(-1)[1];
  }
  function trail(id){
    let list=trails.get(id);
    if(list)return list;
    const {x,z,end}=arts[id].study;
    list=Array.from({length:end+1},(_,t)=>joints({x:along(x,t),y:232,z:max(0,along(z,t))},{id,t}));
    trails.set(id,list);
    return list;
  }
  // A point on the body `u` of the way from one joint to another.
  function spot(list,t,a,b=a,u=0,dx=0,dy=0){
    const i=min(list.length-1,max(0,floor(t))),j=min(list.length-1,i+1),f=clamp(t-i);
    const at=q=>[mix(q[a][0],q[b][0],u)+dx,mix(q[a][1],q[b][1],u)+dy];
    const p=at(list[i]),q=at(list[j]);
    return {x:mix(p[0],q[0],f),y:mix(p[1],q[1],f),vx:q[0]-p[0],vy:q[1]-p[1],k:1};
  }

  // The mantle. Palms catch first, then the arms, the back and the feet. Each
  // row is one stream: joints, blend, offset, ignition tick and its own scale.
  // Behind the body it may climb. In front it only licks the limbs.
  const behind=[
    ['chest','hip',.35,-5,2,24,{size:9.6,life:52,sway:11,temp:.94,density:.6,seed:3}],
    ['hip','hip',0,-4,3,29,{size:8.2,life:42,sway:9,temp:1.02,density:.6,seed:11}],
    ['chest','far',.3,3,0,22,{size:6.2,life:38,sway:8,temp:.9,seed:7}],
    ['far','far',0,0,0,17,{size:5,life:28,sway:6,temp:1.02,seed:5}],
    ['hand','chest',.12,-1,0,6,{size:5.6,life:32,sway:7,temp:1.1,seed:2}],
    ['foot','hip',.12,-2,-1,31,{size:6.2,life:30,sway:6,temp:1.1,seed:13}],
    ['toe','hip',.1,2,-1,33,{size:5.4,life:27,sway:6,temp:1.06,seed:17}]
  ];
  const infront=[
    ['hand','chest',.1,0,1,7,{size:3.8,life:17,sway:3,temp:1.12,seed:23}],
    ['foot','hip',.2,1,0,33,{size:3.7,life:18,sway:3,temp:1.05,seed:29}]
  ];
  // The ignition overshoots once, then settles to a steady burn. The fire is
  // drawn in just before a launch, so the release has something to release.
  function fuel(id,t0,at){
    const {end}=arts[id].study;
    const off=id==='cinder'?1-ease(t0,124,139):1-ease(t0,end-66,end-38);
    const drawn=id==='cindercoat'?0:.62*gate(t0,launch-16,launch-6,launch,launch+7);
    return ease(t0,at,at+9)*off*(.82+.5*gate(t0,27,37,41,58))*(1-drawn);
  }
  // Where the fire of each joint belongs once it has become the bird.
  const goals={chest:b=>b.near.wrist,hip:b=>b.side(30,0),far:b=>b.far.wrist,hand:b=>b.side(12,4),foot:b=>b.side(46,0),toe:b=>b.side(52,0)};
  function mantle(c,q,j,front){
    const {t,id}=q,list=trail(id),end=arts[id].study.end;
    if(t<6 || (id==='cinder' && t>=182) || t>end-3)return;
    const axis=t0=>spot(list,t0,'chest','hip',.4,-5).x;
    for(const [a,b,u,dx,dy,at,o] of front?infront:behind){
      const join=id==='cinder'?ease(t,134,157):0,p=join && goals[a](bird(t)),lead=join?()=>[p[0],p[1],join]:null;
      F.stream(t0=>{const e=spot(list,t0,a,b,u,dx,dy);e.k=fuel(id,t0,at);return e;},t,front?{...o,lead}:{...o,axis,lead});
    }
    const m=spot(list,t-6,'hip');
    F.paint(c,t,front?{hollow:.5,tongue:4,lick:1.5,clear:[[j.neck[0]+1,j.neck[1]-8,10,10,1]]}:{flow:[-.45*m.vx,-1-.3*m.vy]});
  }

  // Leading point of the beak. A short lift, a scooped dive and a level run.
  const line=[[128,383,170],[140,386,165],[149,391,160],[157,399,157],[165,408,165],[173,418,184],
    [180,431,202],[186,448,211],[196,486,213],[208,525,207],[222,555,193],[240,578,176]];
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
  // once as the bird levels out through the target.
  const nearArm=[[138,176],[150,164],[158,148],[166,146],[173,144],[181,124],[188,113],[202,120],[216,140],[238,150]];
  const farArm=[[138,140],[150,112],[158,72],[166,80],[173,96],[181,68],[188,57],[202,64],[216,86],[238,98]];
  const opening_=[[138,.08],[150,.36],[158,.8],[166,.78],[173,.56],[181,.93],[188,1],[204,1],[218,.86],[238,.7]];
  const RAD=PI/180,ray=(p,deg,len)=>[p[0]+cos(deg*RAD)*len,p[1]-sin(deg*RAD)*len];
  const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];

  const birds=new Map();
  function bird(t){
    t=max(128,floor(t));
    const saved=birds.get(t);
    if(saved)return saved;
    const grow=.32+.42*ease(t,137,158)+.26*ease(t,160,185),loss=ease(t,200,223);
    // The spine is steered by earlier headings. Neck, back and tail therefore
    // round the same corner one after another.
    const spine=[nose(t)];
    for(let i=1;i<=74;i++){
      const s=i*2,a=heading(t-s*.15),p=spine[i-1];
      spine.push([p[0]-2*grow*cos(a),p[1]-2*grow*sin(a)]);
    }
    const at=s=>{const i=min(73,floor(s/2)),u=s/2-i;return between(spine[i],spine[i+1],min(1,u));};
    const side=(s,n)=>{ // offset toward the back of the bird
      const p=at(s),a=heading(t-s*.15);
      return [p[0]+sin(a)*n*grow,p[1]-cos(a)*n*grow];
    };
    const back=180-heading(t-5)/RAD;
    const o=spline(opening_,t,1);
    function wing(keys,far){
      const arm=n=>spline(keys,t-n,1),size=grow*(.5+.5*o)*(far?.86:1);
      const root=side(far?21:24,far?5:3);
      const elbow=ray(root,arm(0)+22,11*size),wrist=ray(elbow,arm(1.5)-24+48*(1-o),17*size);
      const tip=ray(wrist,arm(3)+6,11*size),feathers=[];
      function feather(p,deg,len,w,heat,lag){
        // The air pulls every feather toward the wake. A tucked wing yields more.
        const a=mix(deg,back,.18+.62*(1-o)),whip=5*sin(t*.17-lag*.6+(far?2:0));
        const mid=ray(p,a-9,len*.52),end=ray(p,a+7+whip,len);
        feathers.push({at:u=>{const v=1-u;return [v*v*p[0]+2*u*v*mid[0]+u*u*end[0],v*v*p[1]+2*u*v*mid[1]+u*u*end[1]];},
          tip:end,w:w*grow,heat,lag});
      }
      for(let i=0;i<7;i++){
        const v=i/6;
        feather(between(tip,wrist,v),arm(3.5+3*(1-v))+3+58*v,(44-8*v-(i?0:7))*size,far?4.1:4.7,.96-.05*v,i);
      }
      for(let i=0;i<6;i++){
        const v=i/5;
        feather(between(wrist,elbow,v),arm(2)+67+20*v,(34-7*v)*size,far?4.4:5.2,.92,7+i);
      }
      for(let i=0;i<3;i++)feather(between(elbow,root,i/2.4),arm(1)+92+6*i,(24-4*i)*size,4.8,.9,13+i);
      return {root,elbow,wrist,tip,feathers};
    }
    const b={t,grow,loss,at,side,back,near:wing(nearArm,false),far:wing(farArm,true)};
    birds.set(t,b);
    return b;
  }
  function plumage(b,w,t,far){
    const dim=far?.8:1;
    for(const f of w.feathers){
      const loss=ease(t,200+f.lag*.4,215+f.lag*.4),power=1-loss;
      if(power<=0)continue;
      F.strand(f.at,{t,seed:f.lag+(far?40:0),density:.4,power,pulse:.4,flow:.13,
        width:u=>f.w*(.5+.5*min(1,u*2.4))*(1-u)**.5*(1-.5*loss),
        temp:u=>dim*(f.heat*(1.06-.66*u**.8)-.25*loss)});
    }
    const arm=[w.root,w.elbow,w.wrist,w.tip],power=1-ease(t,204,219);
    F.strand(u=>{const i=min(2,floor(u*3));return between(arm[i],arm[i+1],u*3-i);},
      {t,seed:far?61:60,density:.6,power,pulse:.2,width:u=>(4.6-2*u)*b.grow,temp:u=>dim*(1.14-.2*u)});
  }
  function body(b,t){
    const {side,grow}=b,power=1-ease(t,202,216);
    // Head, narrow neck, deep breast, tapering rump. The neck rides above the
    // line of flight and leaves a dark notch below the bill.
    const shape=[[4,4.2,2,.98],[9,4.6,3,.96],[15,3.4,4,.8],[21,6,1.5,.86],[28,7.8,-1.5,.92],[37,6.2,-.5,.74],[46,4,.5,.62],[53,2.6,1,.5]];
    const pick=(u,n)=>{const s=4+49*u;return spline(shape,s,n);};
    F.strand(u=>side(4+49*u,pick(u,2)),{t,seed:71,density:.62,power,pulse:.16,
      width:u=>pick(u,1)*grow,temp:u=>pick(u,3)});
    for(const [len,lift,w] of [[17,9,2.3],[13,13,2],[9,4,1.9]])
      F.strand(u=>side(7+len*u,5+lift*u*(1-.35*u)+1.5*sin(t*.2+len-3*u)),{t,seed:len,density:.6,power,width:u=>w*grow*(1-u)**.7,temp:1,tip:.5});
  }
  function train(b,t){
    const {side,grow}=b,power=1-ease(t,200,217);
    for(let i=0;i<4;i++)
      F.strand(u=>side(44+30*u,(i-1.5)*8*u),{t,seed:80+i,density:.42,power,width:u=>3.8*grow*(.6+.4*min(1,u*3))*(1-u)**.6,temp:.86,tip:.3});
    // Three long plumes of unequal length. A last swelling of heat near the
    // end of each gives the tail its own rhythm.
    for(const [i,len,fan] of [[0,94,.16],[1,76,-.13],[2,60,.02]]){
      const open=ease(t,174+2*i,200+2*i);
      F.strand(u=>{const d=len*u*(.16+.84*open);
        return side(46+d,fan*d+min(1,d/26)*5.5*sin(d*.085-t*.2+i*2.2));},
        {t,seed:90+i,density:.52,power,pulse:.5,flow:.16,
          width:u=>grow*(3.3*(1-u)**.55+2.7*exp(-(((u-.84)/.08)**2))),temp:u=>.92-.52*u+.24*exp(-(((u-.84)/.08)**2))});
    }
  }

  // Fire torn from the plumage. It keeps a little of the wing's speed, then
  // hangs in the air and climbs, so the dive leaves its curve behind.
  function shed(t,far){
    const rows=far?[[0,3.4],[3,3.2],[8,3]]:[[0,3.6],[2,3.8],[4,3.6],[6,3.8],[9,4],[12,3.6]];
    for(const [i,size] of rows)F.stream(t0=>{
      const n=floor(t0),w=x=>(far?bird(x).far:bird(x).near).feathers[i].at(.86),p=w(n),q=w(n+1);
      return {x:p[0],y:p[1],vx:q[0]-p[0],vy:q[1]-p[1],k:gate(t0,154,162,204,218)*(.7+.5*ease(t0,196,206))};
    },t,{seed:101+i+(far?20:0),size,life:21,step:2,temp:far?.52:.66,rise:.8,inherit:.4,sway:5,puff:.85,rate:.16,cool:.72,from:152,to:219});
    if(far)return;
    F.stream(t0=>{
      const n=floor(t0),p=bird(n).side(48,0),q=bird(n+1).side(48,0);
      return {x:p[0],y:p[1],vx:q[0]-p[0],vy:q[1]-p[1],k:gate(t0,152,160,206,220)};
    },t,{seed:131,size:4.6,life:24,step:1,temp:.8,rise:.75,inherit:.3,sway:6,puff:.7,rate:.14,from:150,to:221});
  }
  // The low run drags fire along the road.
  function groundRush(t){
    for(const [i,dy] of [[0,1],[1,-4]])F.stream(t0=>({x:nose(t0)[0]-24-10*i,y:231+dy,vx:1.6,vy:0,
      k:gate(t0,180,188,203,214)}),t,{seed:141+i,size:5.2-i,life:42-10*i,step:1,spread:12,density:.5,temp:.92,rise:.8,sway:8,puff:.9,rate:.19,from:176,to:214});
  }

  // The mantle peels off from the head down. Every parcel already knows which
  // part of the bird it will become and is drawn there over its own life.
  const parts=[['neck',137,b=>b.side(12,4)],['hand',133,b=>b.at(5)],['chest',139,b=>b.near.wrist],
    ['far',136,b=>b.far.wrist],['hip',142,b=>b.side(30,0)],['foot',146,b=>b.side(50,0)]];
  function transfer(c,q){
    const {t,id}=q;
    if(t<124 || t>176)return;
    const list=trail(id);
    for(const [i,[name,peak,goal]] of parts.entries())F.stream(t0=>{
      const e=spot(list,t0,name);e.k=1.15*gate(t0,peak-13,peak-4,peak+5,peak+13);return e;
    },t,{seed:151+i,size:6.8-.4*i,life:34,step:1,density:.5,temp:1,cool:.5,rise:.7,inherit:.6,sway:9,puff:.45,rate:.12,
      from:peak-13,to:peak+13,lead:(t0,u)=>{const p=goal(bird(t));return [p[0],p[1],ease(u,.12,.82)];}});
    F.paint(c,t,{hollow:.9,tongue:10,lick:4,flow:[.9*(1-ease(t,146,160)),-1]});
  }
  const guard=(j,k)=>[[(j.chest[0]+j.hip[0])/2,(j.chest[1]+j.hip[1])/2-4,17,29,k]];
  function phoenix(c,t,j,front){
    if(t<140 || t>250)return;
    const b=t<=226?bird(t):null,a=heading(t),flow=[-cos(a),-sin(a)-.55];
    if(!front){
      groundRush(t);F.paint(c,t,{tongue:13,lick:4,flow:[-.7,-1]});
      shed(t,true);
      if(b)plumage(b,b.far,t,true);
      F.paint(c,t,{shade:.05,flow,tongue:4,lick:1.5,bite:.5+.5*ease(t,200,220)});
      return;
    }
    shed(t,false);
    if(b)train(b,t);
    F.paint(c,t,{flow,tongue:5,lick:2,bite:.5+.5*ease(t,202,222),clear:guard(j,.9)});
    if(!b)return;
    plumage(b,b.near,t,false);body(b,t);
    F.paint(c,t,{flow,tongue:2.5+6*ease(t,200,220),lick:1+3*ease(t,200,220),bite:.42+.6*ease(t,200,222),hollow:.62,clear:guard(j,.9)});
    if(b.grow>.6 && t<213)bill(c,b);
  }
  // Drawn last because a hook and an eye need exact pixels.
  function bill(c,b){
    const draw=(color,points)=>{
      c.fillStyle=color;c.beginPath();
      points.forEach(([s,n],i)=>{const p=s<0?b.at(0):b.side(s,n);if(s<0){const q=b.at(2);p[0]+=(p[0]-q[0])*-s/2;p[1]+=(p[1]-q[1])*-s/2+(-n)*b.grow;}
        c[i?'lineTo':'moveTo'](p[0],p[1]);});
      c.closePath();c.fill();
    };
    draw('#ffcf58',[[6,5],[1,3.4],[-3,0],[-3.4,-2.6],[0,-.4],[6,.6]]);
    draw('#df3f12',[[6,.8],[1,-.2],[0,-1.4],[6,-1]]);
    const e=b.side(7,4.2);
    c.fillStyle='#4a0f1c';c.fillRect(Math.round(e[0])-1,Math.round(e[1]),2,2);
  }

  // The kick in mid air. Heat is pressed under one sole and left behind.
  function pushOff(q){
    const {t,id}=q,list=trail(id);
    for(const [i,vx,vy] of [[0,1.9,.9],[1,-1,1.5]])F.stream(t0=>{
      const e=spot(list,t0,'foot');e.x+=1-2*i;e.y+=2;e.vx=vx;e.vy=vy;e.k=1.1*gate(t0,126,130,135,140);return e;
    },t,{seed:171+i,size:5.2,life:22,step:1,density:.6,spread:4,temp:1,inherit:1,rise:.8,sway:7,puff:.85,rate:.3,from:125,to:141});
  }
  // What each physical action does to the same fire.
  function carry(c,q,j){
    const {id,t}=q,age=t-launch;
    if(age<0)return;
    const list=trail(id);
    if(id==='cinder'||id==='cinderjump'){
      // Both soles drive a column down and out of the takeoff.
      for(const [i,name] of ['foot','toe'].entries())F.stream(t0=>{
        const e=spot(list,t0,name);e.vy+=1.5;e.k=1.25*gate(t0,launch+4,launch+9,launch+27,launch+50);return e;
      },t,{seed:181+i,size:7.4-1.4*i,life:38,step:1,temp:1.1,inherit:.5,rise:.72,sway:6,puff:.5,rate:.13,from:launch+4,to:launch+50});
      F.stream(t0=>({x:328,y:231,vx:0,vy:0,k:gate(t0,launch+5,launch+8,launch+12,launch+22)}),t,
        {seed:187,size:5.4,life:38,step:1,density:.5,spread:16,temp:.96,rise:.85,puff:.92,rate:.33,from:launch+4,to:launch+22});
      if(id==='cinder')pushOff(q);
      else for(const dir of [-1,1])F.stream(t0=>({x:j.hip[0]+dir*5,y:231,vx:dir*2.3,vy:-.2,k:gate(t0,launch+92,launch+95,launch+100,launch+108)}),t,
        {seed:190+dir,size:6.4,life:32,step:1,temp:1.02,inherit:1,rise:.7,puff:.5,from:launch+92,to:launch+108});
    }else if(id==='cinderdash'){
      for(const [i,[a,b,u,size]] of [['chest','hip',.3,8.6],['hand','chest',.2,6],['hip','foot',.4,7.2]].entries())F.stream(t0=>{
        const e=spot(list,t0,a,b,u,-3);e.k=1.2*gate(t0,launch,launch+15,launch+20,launch+30);return e;
      },t,{seed:201+i,size,life:38-5*i,step:1,density:.55,temp:1.06,inherit:.55,rise:.72,sway:8,puff:.6,rate:.16,from:launch+2,to:launch+30});
      F.stream(t0=>{const e=spot(list,t0,'foot');return {x:e.x-4,y:231,vx:e.vx*.2,vy:0,k:gate(t0,launch+3,launch+8,launch+18,launch+28)};},t,
        {seed:207,size:5,life:44,step:1,density:.55,spread:7,temp:1,rise:.56,sway:6,puff:.85,rate:.21,from:launch+3,to:launch+28});
    }else{
      // The sweep is one whip along the real path of the hand, thrown a little
      // wider than the arm. Its edge then tears off as free flame.
      const reach=(t0,far)=>{
        const h=spot(list,t0,'hand'),b=spot(list,t0,'chest');
        h.x=b.x+(h.x-b.x)*far;h.y=b.y+4+(h.y-b.y)*far;h.vx=b.vx+(h.vx-b.vx)*far;h.vy=b.vy+(h.vy-b.vy)*far;
        return h;
      };
      const power=gate(t,launch+3,launch+7,launch+17,launch+27);
      for(const [i,far,span,width] of [[0,1.5,15,6.4],[1,1.18,11,4.6]])F.strand(u=>{const h=reach(t-u*span,far-.16*u);return [h.x,h.y];},
        {t,seed:211+i,power,density:.6,pulse:.35,width:u=>width*(.45+.55*min(1,u*4))*(1-u)**.7,temp:u=>1.12-.62*u-.1*i});
      F.stream(t0=>{const h=reach(t0,1.4);h.k=1.1*gate(t0,launch+4,launch+9,launch+17,launch+26);return h;},t,
        {seed:217,size:4.6,life:24,step:.5,density:.42,temp:.86,inherit:.6,drag:.16,rise:.8,sway:6,puff:.85,rate:.3,from:launch+4,to:launch+26});
    }
    const run=id==='cinderdash'?1.5*(1-ease(age,14,40)):0;
    F.paint(c,t,{tongue:id==='cinderstrike'?5:11,lick:3.5,flow:[-run,-1]});
  }

  // Follow the struck dummy with the ordinary response of core/sequence.js.
  function struck(study,age){
    const {push,span,lift,hang}=study.response,u=hang?age/hang:1;
    return {x:458+push*(1-(1-min(1,max(0,age)/span))**3),y:232-(age>0&&u<1?4*lift*u*(1-u):0)};
  }
  // [dx, height, delay, size, life] around the target. The blow lights the
  // near side, the wind of the pass leans it over, then the fire climbs.
  const fuses=[[-7,8,0,7.4,42],[5,5,4,7.8,46],[-2,26,2,8.4,50],[8,24,7,6.6,40],[2,41,9,5.6,32],[-9,20,5,5.4,30]];
  function burning(c,q,front){
    const {id,t,contact:at}=q,study=arts[id].study,full=id==='cinder',d=t-at;
    if(at<0 || d<0 || t>study.end-4)return;
    const stop=full?at+78:at+16,rows=front?fuses.filter((_,i)=>i===1||i===5):fuses;
    for(const [i,[dx,up,delay,size,life]] of rows.entries()){
      // Keep the first fuse visible through the contact hold. The remaining
      // sources and the subsequent burn keep their original stagger.
      const ignite=full && delay===0 && d<=study.hold;
      F.stream(t0=>{
        const a=t0-at,p=struck(study,a);
        const onset=ignite?Number(a>=0):ease(a,delay-1,delay+4);
        return {x:p.x+dx,y:p.y-up,vx:(full?3.6:1.8)*(1-ease(a,0,22)),vy:0,
          k:onset*(full?(1.25-.4*ease(a,14,40))*(1-ease(a,46,78)):.85*(1-ease(a,7,16)))};
      },t,{seed:(front?241:221)+i,size:size*(front?.55:1),life:life*(front?.55:1),step:1.5,temp:front?.96:1,rise:.98,sway:8,puff:.65,axis:t0=>struck(study,t0-at).x+1,pull:.6,density:ignite?1:.5,from:at-1,to:stop});
    }
    const p=struck(study,d);
    F.paint(c,t,front?{hollow:.5,tongue:6,lick:2,clear:[[p.x,p.y-26,9,14,.8]]}:{tongue:13,lick:4,hollow:.95,flow:[.5*(1-ease(d,6,30)),-1]});
  }

  const limbs=j=>[[[j.neck[0]+1.5,j.neck[1]-7.5],null,5.2]];
  function illuminate(c,s,j,front){
    const {t,id}=s.sequence,full=id==='cinder',flick=.86+.28*F.wave(t*.13,3);
    const coat=fuel(id,t,20)*flick,ground=max(0,1-(232-max(j.foot[1],j.toe[1]))/64);
    const b=full && t>=142 && t<=226?bird(t):null,heart=b && b.side(28,0),glare=b?gate(t,142,162,206,226)*flick:0;
    const hit=s.sequence.contact,burn=hit<0||t<hit?0:(full?gate(t,hit,hit+8,hit+46,hit+92):.7*gate(t,hit,hit+4,hit+10,hit+30))*flick;
    const dummy=s.targets[0];
    if(!front){
      F.light(c,j.hip[0],231,46,12,.5*coat*ground);
      if(b)F.light(c,heart[0]-8,231,70,16,.78*glare*clamp((heart[1]-176)/34));
      F.light(c,dummy.x+3,231,50,13,.68*burn);
      return;
    }
    F.tint(c,mix(j.chest[0],j.hip[0],.6)-3,mix(j.chest[1],j.hip[1],.8),13,19,.62*coat);
    F.rim(c,limbs(j),j.hip[0]-9,j.hip[1]+9,.95*coat,26);
    if(b){
      const near=glare/(1+(Math.hypot(heart[0]-j.chest[0],heart[1]-j.chest[1])/52)**2);
      F.tint(c,j.chest[0]+5,j.chest[1]+2,15,23,1.05*near);
      F.rim(c,limbs(j),heart[0],heart[1],1.3*glare,54);
      if(t<hit+3)F.rim(c,[[[dummy.x,dummy.y-39],null,6],[[dummy.x,dummy.y-29],[dummy.x,dummy.y-13],6.5]],heart[0],heart[1],1.2*glare,34);
    }
  }
  function embers(c,s,j){
    const {t,id,worldTick:w}=s.sequence,list=trail(id),names=['hand','chest','foot','hip'];
    F.sparks(c,(t0,n)=>{const e=spot(list,t0,names[n&3]);e.k=fuel(id,t0,18);return e;},t,w,{count:11,seed:5,life:44});
    if(id!=='cinder')return;
    if(t>=150)F.sparks(c,(t0,n)=>{
      if(t0<150 || t0>222)return null;
      const b=bird(t0),q=b.near.feathers[(n*5)%13].at(.7),p=bird(t0+1).near.feathers[(n*5)%13].at(.7);
      return {x:q[0],y:q[1],vx:.5*(p[0]-q[0]),vy:.5*(p[1]-q[1]),k:1};
    },t,w,{count:20,seed:9,life:42,rise:.55,drift:12});
    if(t>=contact)F.sparks(c,(t0,n)=>{
      const p=struck(arts.cinder.study,t0-contact);
      return t0<contact?null:{x:p.x+(n%5-2)*4,y:p.y-8-(n%4)*9,vx:1.4*(1-ease(t0,contact,contact+18)),vy:0,k:gate(t0,contact,contact+5,contact+50,contact+84)};
    },t,w,{count:13,seed:15,life:48,rise:.85});
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t,id}=q,full=id==='cinder',j=joints(p,q);
    c.save();
    if(on('cinder-light'))illuminate(c,s,j,front);
    if(front===(id==='cinderstrike') && on(full?'cinder-heel':'cinder-wake'))carry(c,q,j);
    if(!front){
      if(full && on('cinder-pressure'))transfer(c,q);
    }
    if(full && on('cinder-kite'))phoenix(c,t,j,front);
    if(on('cinder-palm'))mantle(c,q,j,front);
    if(on('cinder-break'))burning(c,q,front);
    if(front && on('cinder-ash'))embers(c,s,j);
    c.restore();
  }

  arts.cinder={
    ...common,id:'cinder',title:'焰凰掠地',kind:'combo',
    idea:'带火向前跃出。空中一蹬，提膝后仰，把满身的火带到身前。挥臂时人向后退，火化成凤凰，俯冲贴地穿过人偶，留下攀身烈焰。',
    scale:'K4 · 附身的火只化形一次。放出凤凰后，身上的火随之熄灭。',
    poseNote:'沿用 M-0009 跳跃的前段。攻击借 M-0008 横扫的转肩挥臂，新增蹬空、单膝提起和反弓放势。',
    study:{join:release,contact,peak:193,end:finish,hold:4,focus:[105,117,134,148,1],
      inputs:[ignite,leap,[3,'攻击',choice]],
      beats:[...takeoff,[choice,'踏空蓄力'],[132,'蹬空后撤'],[143,'提膝反弓'],[release,'振臂放凰'],
        [160,'离身俯冲'],[178,'掠地'],[contact,'穿靶'],[193,'火翼展开'],[194,'后撤着地'],
        [226,'烈焰附靶'],[269,'余火消退'],[finish,'站定']],
      ...jumpRoot(true),response:{push:43,span:32,lift:11,hang:30},dust:[]},
    poses:track('cinder',mainKeys),
    layers:[layer('kite','焰凰掠地',189),layer('palm','周身燃焰',85),layer('heel','蹬空借力',134),
      layer('pressure','离身化翼',151),layer('break','穿靶燃烧',231),
      layer('ash','离身火星',94),layer('light','火光映身',41)]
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
    poses:track('cindercoat',h=>[...opening(h),
      h.key(97,[0,.3,16],[.08,-.06,.24,.18],[9,4,18],[-6,11,25]),
      h.key(144,[0,0,15.3],[.2,.02,.28,.19],[9,3,16],[-6,11,23]),h.ready(182)]),
    layers:coatLayers(41)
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
    poses:track('cinderjump',jumpOnly),layers:[...coatLayers(88),layer('wake','脚下焰流',86)]
  };
  for(const dash of [false,true]){
    const id=dash?'cinderdash':'cinderstrike',motion=dash?rush:sweep;
    const study=physical(motion,dash?360:424);
    arts[id]={
      ...child,id,kind:'combo',title:dash?'附焰冲刺':'附焰横扫',
      idea:dash?'第 2 键换装位移。横冲时贴身火焰向后拉长，迎面撞上人偶后，火星绕过靶面。':
        '第 3 键直接攻击。近身转腰横扫，火焰顺手臂甩出一道短弧，扫过靶面。',
      scale:'K4 附身演示 · 火随体术走，命中后仍留在身上。',
      poseNote:dash?'沿用 M-0004 横冲的沉肩、位移和收势。':'沿用 M-0008 横扫的拧腰、挥臂和回身。',
      study,poses:track(id,h=>actionKeys(h,motion,study.end)),
      layers:[...coatLayers(40),layer('wake',dash?'冲刺焰尾':'挥臂火弧',study.contact+2),
        layer('break','引燃靶面',study.contact+7)]
    };
  }
})();
