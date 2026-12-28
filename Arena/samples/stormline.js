// E-07 K3 · BODY-001 · M-0004 / M-0006 / M-0023.
// Keep stormorb's spinning shell and electrical cross section. Trade its
// wide ejection for an early, distant catch that leaves the pack together.
// A later area strike could spend that spacing. The dash carries no field.
//
// Written motion references, no game assets or clip timings used.
// https://heroes-site-production-eks-prod-use1-01.heroesofthestorm.blizzard.com/en-us/heroes/gazlowe/
// Blizzard, Grav-O-Bomb 3000. One destination earns the delayed convergence.
// Here the throw must reach it first, then the bodies move before the blow.
// https://nhssca.us/utilizing-medicine-ball-throws-for-rotational-power-development/
// Andrew Rafferty, Athletic throws. Block on the front leg, hips ahead of
// shoulders, then hands. The punch winds the opposite hip for the scoop.
// https://realtimevfx.com/t/lightning-vfx-wip/3936
// jqarlsson, posts 14 and 20. Let a thin leader and the main current share
// one silhouette. Separate short fast flecks from slower falling embers.
// https://www.vfxapprentice.com/blog/the-soul-of-effects-what-is-timing-in-vfx
// Impulse & Rhythm, Shovlin's fireball. Distinct launch and impact beats.
// Compress the interval between them, give the return stroke time to tear.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {sin,cos,PI,min,max,exp,hypot,floor}=Math;
  const id='stormline',cue=33,launch=42,arrival=50,hit=69,free=71,end=106;
  const gather={from:arrival,radius:64,speed:5.4};
  const zone={shape:'disc',at:hit,until:free-1,anchor:launch,along:138,side:0,reach:32,group:1};
  const plan={id,element:'E-07',tier:3,delivery:'strike',path:['dash','attack','stormorb'],
    aim:'manual',commit:cue,contact:{strike:'bolt',at:hit,cover:'solid',zones:[zone]},
    release:free,tail:end,stops:[['dash'],['dash','attack']],focusAfter:2};
  const study={
    inputs:[[1,'位移',0],[2,'攻击',20],[3,'凝雷成珠',cue]],decisionSpan:[25,cue],
    beats:[[0,'沉肩'],[5,'横冲'],[20,'踏稳换肩'],[25,'直拳抢身'],[cue,'收拳拢电'],
      [37,'沉腕托珠'],[launch,'拧腰抛雷'],[arrival,'落珠牵电'],[57,'四面收紧'],
      [66,'压至一线'],[hit,'雷枝破地'],[free,'收手回防'],[80,'余电窜地'],[end,'电火散尽']],
    // Rehearse the native rush and all six active punch samples. The live
    // street takes both from the actual opener, including a clipped dash.
    x:[[0,228],[4,228],[5,237.4453125,9.140625],[20,306],[24,306],[30,314],[cue,314],
      [36,313],[40,316,1.92],[launch,320,1.25],[45,321.5],[51,320],[end,320]],
    z:[[0,0],[end,0]],gather,hold:0,join:cue,contact:hit,peak:hit+3,fade:hit+12,
    recoverAt:free,end,strike:plan.contact.strike,
    response:{push:9,span:16,lift:10,hang:29},tint:'#d8b7ff',dust:[]
  };
  A.arts[id]={
    id,title:'掷雷擒阵',element:plan.element,kind:'combo',tier:plan.tier,ready:1798404000002,
    source:'Arena/samples/stormline.js',
    idea:'抢步直拳打退近敌，收拳时把紫电拧进另一只手。反手掷出雷珠，越过前排，牵住后阵。珠心一缩，斜雷从人群中劈出。',
    scale:'三阶 · 借冲势把雷珠掷得更远。沿途不吸人，落点遇阻就散。雷爆只把对手震离地面一小截，方便趁人群聚拢时追击。',
    poseNote:'右脚刹住，右拳先出。收肘沉胯，左掌从腰侧托起雷珠，转髋送肩甩出去。五指回扣，压腕放雷。',
    inputSources:[{key:1,branch:'rush',detail:'沉肩冲开近处的对手'},
      {key:2,branch:'punch',detail:'右拳抢攻，顺势拧腰'},
      {key:3,ability:'stormorb',detail:'借收拳的转势掷雷，聚拢远处的对手'}],
    plan,study,poses,draw,
    layers:[
      {id:'stroke',name:'斜雷破珠',at:hit+3},{id:'load',name:'踏步引电',at:38},
      {id:'pearl',name:'掌中旋珠',at:39},{id:'thread',name:'掷雷拖锋',at:48},
      {id:'haul',name:'四面牵雷',at:58},{id:'ground',name:'分枝入地',at:hit+6},
      {id:'shock',name:'触身震电',at:hit+7},{id:'cinders',name:'余电溅落',at:hit+12},
      {id:'light',name:'雷光映身',at:46}
    ]
  };

  function poses({key,ready,pass}){
    const punch=A.motionById('motion.punch');
    const lead=t=>[4,14-A.motionSample(punch,t-19).distance,1];
    // From the recoil to the release the right ankle stays on x320.
    // Transfer the weight to the passing left foot as the throw rolls out.
    const plant=x=>[4,320-x,1];
    return [ready(0),
      key(4,[0,-2,11.8],[.52,.08,.59,.28,-2],[9,-5,16],[-6,11,24]),
      pass(8),
      key(13,[0,2,14],[.76,-.11,-.65,-.38,-3],[8,16,18],[-10,-8,19],[5,5,7],[-4,-14,6]),
      key(18,[0,4,12.7],[.61,-.02,-.93,-.61,-3],[3,15,17],[-10,-6,17],[4,15.2,1.5],[-5,-12,3]),
      key(20,[0,4,12],[.55,.01,-.99,-.58,-2],[2,12,18],[-10,-3,17],lead(20),[-5,-11,1]),
      key(23,[1,1,12.1],[.37,.16,-.06,-.31,-1],[10,3,23],[-6,12,26],lead(23),[-5,-11,1]),
      key(25,[1,4,14.5],[.43,.03,-.92,-.51,-1],[4,29,24],[-8,5,23],lead(25),[-5,-11.6,2]),
      key(28,[1,4.1,14.3],[.45,-.04,-1.08,-.61,-2],[2,30,24],[-8,0,21],lead(28),[-6,-14,4]),
      key(30,[1,3.4,13.7],[.44,.02,-.95,-.56,-1],[4,26,24],[-9,-2,20],lead(30),[-6,-13,5]),
      key(cue,[1,1,12],[.42,.1,-.81,-.37,-1],[7,17,24],[-12,-2,15],plant(314),[-6,-10,2]),
      key(36,[-1,-2,9.8],[.51,-.18,-.66,-.16,-2],[3,11,19],[-11,-5,10],plant(313),[-6,-9,1]),
      key(38,[-1,-1,10.4],[.48,-.19,-.45,.28,-1],[5,11,20],[-12,1,10],plant(313.54),[-6,-9.7,2]),
      key(40,[0,1.8,12],[.38,-.16,.27,.55,-1],[9,9,23],[-9,15,14],plant(316),[-6,-5,6]),
      key(launch,[0,4,14.4],[.54,-.11,1.01,.74,-2],[10,-6,21],[-3,30,22],plant(320),[-5,6,7]),
      key(45,[0,4.2,13],[.62,.03,1.17,.86,-3],[10,-9,19],[0,28,30],[4,-4,4],[-5,12.5,1]),
      key(51,[0,2.3,12],[.47,.1,.93,.56,-1],[10,1,20],[-4,24,28],[5,-10,1],[-5,14,1]),
      key(58,[0,-.8,12.2],[.18,.1,.64,.37],[10,6,17],[-7,18,31],[5,-10,1],[-5,14,1]),
      key(64,[0,-2.2,11.3],[.13,.09,.33,.18],[9,5,15],[-10,11,34],[5,-10,1],[-5,14,1]),
      key(67,[0,-1.7,10.8],[.24,.06,.24,.23,-1],[8,7,17],[-9,14,32],[5,-10,1],[-5,14,1]),
      key(hit,[0,2,10.4],[.63,.06,.75,.45,-2],[10,1,21],[-5,26,12],[5,-10,1],[-5,14,1]),
      key(free,[0,2,11],[.54,.04,.76,.46,-2],[9,3,21],[-6,24,11],[5,-10,1],[-5,14,1]),
      key(79,[0,1,13.6],[.26,.01,.42,.26,-1],[8,4,22],[-8,16,17],[5,-8,3],[-5,14,1]),
      key(90,[0,0,15.4],[.1,.02,.24,.22],[8,5,20],[-7,11,24],[5,-6,1],[-5,8,3]),ready(end)];
  }

  const unit=u=>max(0,min(1,u));
  const blend=(a,b,u)=>a+(b-a)*u;
  const pulse=(u,v,w)=>exp(-(((u-v)/w)**2));

  // Project the throwing palm before letting the shot go. Once released,
  // both the spline and the field use the corrected launch root forever.
  // Solid cover tests both legs, including map bounds, just as zoneStrike.
  function cast(p,s,F){
    const q=s.sequence,{t,dx=1,dy=0}=q,{add,between,ramp}=F;
    const root=A.direction.space(p,q).root(min(t,launch));
    const goal=add(root,dx*zone.along,dy*zone.along);
    const trace=(a,b)=>s.map && A.street.trace(s,a,b,plan.contact);
    const wall=trace(root,goal),spot=wall?add(wall,wall.nx*.6,wall.ny*.6):goal;
    const side=dx<0?-1:1;
    const shift=(o,x,y,h=0)=>add(o,dx*x-dy*y*side,dy*x+dx*y*side-h);
    const point=(x,y,h)=>shift(spot,x,y,h);
    const grip=A.performance.grip(t<launch?p:root,t<launch?q:{id,t:launch,dx,dy},-1);
    const offset=ramp(t,cue,launch);
    const palm=shift(grip.palm,2+4*offset,0,4-3*offset);
    const dist=wall?.distance??zone.along;
    const from=wall && dist<36?between(add(root,0,-20),palm,unit(dist/36)):palm;
    const land=wall?launch+max(1,(arrival-launch)*unit((dist-28)/(zone.along-28))):arrival;
    const path=u=>{
      u=unit(u);
      const turn=u*(.62+.38*u);
      return add(between(from,point(0,0,16),turn),0,-min(14,dist*.14)*sin(PI*turn));
    };
    const age=t-land,flight=unit((t-launch)/(land-launch));
    const tuck=ramp(t,58,67),load=ramp(age,0,7);
    const height=16+12*load*(1-tuck)-3*tuck;
    const center=age<0?path(flight):point(0,0,height);
    const radius=age<0?(8.8*ramp(t,32,38)-3.3*ramp(t,38,42)+4.5*flight):
      (10+5.6*load)*(1-.86*tuck);
    return {q,t,root,spot,wall,trace,point,shift,grip,land,path,flight,age,center,height,radius,tuck};
  }

  // Electricity runs up from the braking foot and off the *returning*
  // fist. Leave every uncommitted dash and punch entirely physical.
  function charge(c,p,V,front,F){
    const {q,center,t,shift}=V,{add,ramp,glow,channel,arc}=F;
    if(q.detached || t>launch+6)return;
    const grip=t<=launch?V.grip:A.performance.grip(p,q,-1);
    const rt=A.performance.grip(p,q,1),j=A.performance.joints(p,q);
    const age=t-cue,k=ramp(age,-1,3)*(1-ramp(t,launch-1,launch+6));
    const close=t<launch?center:grip.palm;
    if(!front){
      const trail=[shift(j.rf,-29,-2,1),shift(j.rf,-9,2,5),j.rf,
        shift(j.pelvis,-6,3),grip.elbow,shift(grip.palm,-2,2,4),close];
      channel(c,trail,6.6,71,age,k,ramp(t,42,48));
      arc(c,j.lf,grip.elbow,3.1,173,age,k*.85,-6);
      glow(c,j.rf,29,6,.61*k);
    }
    if(front===rt.front){
      arc(c,rt.elbow,rt.palm,4.7,416,age,k,-4);
      arc(c,rt.palm,close,5.3,368,age,k,5.3);
      arc(c,add(rt.palm,3,-1),close,2.1,517,age,k*.86,-5.7);
    }
  }

  // The shot's two split flanks are time-delayed samples of the same
  // trajectory. After it stops, the faster strand reels the other one in.
  function tail(c,V,front,F){
    const {t,age,flight,path,shift,land}=V;
    if(t<=launch || age>=10)return;
    const {channel,ramp,rand,arc,glow}=F;
    for(let i=0;i<3;i++){
      if(front!==(i===1))continue;
      const start=unit((t-launch-5-i*1.6)/(land-launch));
      if(start>=flight)continue;
      const strip=[];
      for(let j=0;j<=19;j++){
        const v=j/19,u=blend(start,flight,v);
        const twist=6.6*u-.48*(t-launch)+2.1*i;
        const lift=(i?9:4)*sin(PI*v);
        const n=shift(path(u),0,lift*cos(twist),lift*sin(twist)+
          (rand(i,j,4)-.5)*5*sin(PI*v));
        n.r=min(1,v*3)*(.36+.76*v+.31*pulse(v,.61,.11));
        strip.push(n);
      }
      const gain=1-ramp(age,.1,7+i);
      channel(c,strip,i?3.4:9.6,321+i,t-launch,gain,ramp(age,.5,8));
      if(i===0){
        glow(c,strip[14],18,13,.42*gain);
        arc(c,strip[10],shift(strip[5],-4,-4,-5),2.8,91,t-launch,gain,6);
      }
    }
  }

  // A few turning chips sweep in just behind the leading charge. Keep
  // their shadows on the road when they rise towards the suspended core.
  function grit(c,V,front,F){
    const {age,point,trace,spot,height}=V,{rand,ramp}=F;
    for(let i=0;i<12;i++){
      const u=(age-3.8*rand(i,61))/(12+3*rand(i,62));
      if(u<=0 || u>=1)continue;
      const r=gather.radius*(.58+.4*rand(i,63)),theta=PI*(i+.87*rand(i,64))/6;
      const at=k=>{
        const d=r*(1-k*k),a=theta+1.52*k*k,z=k*k*height+14*k*sin(k*PI);
        const ground=point(d*cos(a),d*sin(a));
        return {x:ground.x,y:ground.y-z,z,ground};
      };
      const chip=at(u);
      if((chip.ground.y>spot.y)!==front || trace(spot,chip.ground))continue;
      const size=1.4+1.85*rand(i,65),k=ramp(u,0,.13)*(1-ramp(u,.81,1));
      const {x,y,z,ground}=chip;
      splinter(c,at(max(0,u-.18)),chip,.83,k*u,'#b28cff');
      c.save();c.globalAlpha*=k;c.globalCompositeOperation='source-over';
      c.fillStyle='#1a113ccc';
      c.fillRect(x-size,ground.y,2*size,1.6/(1+.08*z));
      c.translate(x,y);c.rotate(theta+u*(3+4*rand(i,66)));c.scale(size,size);
      c.beginPath();c.moveTo(-1,.24);c.lineTo(-.6,-.66);c.lineTo(1,-.36);
      c.lineTo(.42,.66);c.closePath();c.fill();
      c.fillStyle=u<.42?'#b895d9':'#f7dfff';
      c.beginPath();c.moveTo(-1,.24);c.lineTo(-.6,-.66);c.lineTo(1,-.36);
      c.closePath();c.fill();c.restore();
    }
  }

  // Short ground leaders enter from the full pull radius. Each knot
  // accelerates into the bead, climbs, then disappears on the far side.
  // The fighters' own shudder comes from view.js and q.gather.targets.
  function drawIn(c,V,front,F){
    const {age,t,trace,point,spot,center,height,q,tuck}=V;
    if(age<0 || t>=hit)return;
    const {add,arc,glow,channel,rand,ramp}=F;
    grit(c,V,front,F);
    for(let i=0;i<7;i++){
      const seed=81+i*33,theta=2*PI*(i+.42*rand(i,13))/7;
      const u=unit((age-.72*(i%4))/(13+3*rand(i,1)));
      if(!u || u>=1)continue;
      const reach=gather.radius*(.86+.14*rand(i,6));
      const onRoad=point(reach*cos(theta),reach*sin(theta));
      if((onRoad.y>spot.y)!==front || trace(spot,onRoad))continue;
      const start=u**1.8,head=min(1,.12+1.62*u),pts=[];
      for(let j=0;j<=16;j++){
        const v=j/16,r=blend(start,head,v),a=theta+1.46*r*r;
        const d=reach*(1-r),h=height*r*r+9*sin(PI*r)*r;
        const deflect=sin(PI*r)*(rand(i,j,44)-.5)*8;
        const p=point(d*cos(a)-sin(a)*deflect,d*sin(a)+cos(a)*deflect,h);
        p.r=min(1,v*4,(1-v)*5)*(.46+1.23*pulse(r,head-.06,.105));
        pts.push(p);
      }
      const k=ramp(u,0,.11)*(1-ramp(u,.68,1));
      channel(c,pts,i%3===0?7.2:4.5,seed,u*9,k);
      if(u<.6)glow(c,onRoad,16,6,.57*k*(1-u));
      if(i%2===0)arc(c,pts[9],pts[14],2.9,seed+9,u*12,k,-7);
    }
    if(!front)return;
    for(const [i,b] of (q.gather?.targets??[]).entries()){
      const w=unit(b.strength),sign=b.x>=spot.x?1:-1;
      const rib=add(b,6*sign,-16-4*sin(i+age*.65)),ankle=add(b,-6*sign,-1);
      arc(c,rib,center,2.3+1.9*w,21*i+floor(age/6),age%6,.83*Math.sqrt(w),sign*7);
      arc(c,ankle,rib,3.3,134+i,age%11,.83*w,-sign*6);
    }
    if(tuck>.1){
      glow(c,center,10+9*tuck,7,.79*tuck);
      arc(c,add(center,-13,4),add(center,14,-4),2.3,782,age-11,.84*tuck);
    }
  }

  // A low crooked return stroke grows UP from the charged point. The
  // highest fork leans along the throw. The spine never slides along the
  // road. Reduce its thickness in place, breaking first at the necks.
  const spine=[[0,0,13,1.1],[-6,1,24,1.21],[-3,-1,23,1],[-11,-3,39,.67],
    [-7,-2,38,.88],[-14,-4,49,1.2],[3,-5,43,1.13],[1,-5,50,.87],
    [11,-5,47,1.02],[8,-6,54,.61],[19,-6,64,.78],[17,-6,69,.42],[31,-6,79,0]];
  const forks=[
    [5,[-24,-3,48],[-22,-4,54],[-31,-4,57],[-28,-5,60]],
    [8,[20,-5,50],[17,-4,42],[27,-3,43],[31,-3,34]],
    [10,[13,-10,69],[8,-14,68],[3,-16,77]]
  ];
  function crack(c,V,front,F){
    const {t,point,spot,trace}=V,a=t-hit;
    if(a< -2 || a>21)return;
    const {channel,ramp,glow,arc}=F;
    const raw=spine.map(([x,y,h,r])=>({...point(x,y,h),r}));
    const bright=1-ramp(a,4,15),loss=ramp(a,5,20);
    const gain=a<0 ? .24*ramp(a,-3,-1) : 1-ramp(a,12,21);
    if(!front){
      const wide=2+13*ramp(a,-.5,2.5);
      glow(c,raw[5],42,39,.6*bright*gain);
      glow(c,raw[8],37,31,.51*bright*gain);
      channel(c,raw,wide,619,a,gain,loss,.59+.48*bright);
      for(const [i,[index,...branch]] of forks.entries()){
        const v=a-i*.7;
        if(v<0)continue;
        const pts=[raw[index],...branch.map(([x,y,h],j)=>({...point(x,y,h),r:1-j/(branch.length-1)}))];
        channel(c,pts,i===1?7.3:5.5,861+i,v,gain,ramp(v,2,15));
      }
    }
    if(a<0)return;
    // Root a few bright channels on the actual edge during both live
    // ticks. From then on their fixed forks only drain away into the road.
    for(const [i,angle] of [-.27,1.21,2.83,3.94,5.23].entries()){
      const x=zone.reach*cos(angle),y=zone.reach*sin(angle);
      const toe=point(x,y),near=toe.y>=spot.y;
      if(front!==near || trace(spot,toe))continue;
      const tip=point(x*.54-y*.21,y*.54+x*.21,14+5*(i%3));
      const path=[raw[0],point(x*.24,y*.24,12),tip,point(x*.56,y*.55,8),point(x*.81,y*.81,9),toe];
      channel(c,path,i===0 || i===2?10:6,510+i,a,gain,ramp(a,3,14+i));
      arc(c,tip,toe,3.8,862+i,a,bright,.28*x,ramp(a,3,12));
      if(a<4)glow(c,toe,18,6,.65*(1-a/4));
    }
  }

  // A very short, hot splinter. Slow after-sparks use the same geometry
  // with a curved trajectory and staggered landings.
  function splinter(c,a,b,w,gain,color){
    const x=b.x-a.x,y=b.y-a.y,d=hypot(x,y);
    if(d<.2 || gain<.01)return;
    const k=w/d,m=a.x+x*.71,n=a.y+y*.71;
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=unit(gain);
    c.fillStyle=color;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(m-y*k,n+x*k);
    c.lineTo(b.x,b.y);c.lineTo(m+y*k*.58,n-x*k*.58);c.closePath();c.fill();c.restore();
  }

  function runoff(c,V,front,F,earth,embers){
    const {spot,t,point,trace}=V,a=t-hit;
    if(a<0 || a>=end-hit)return;
    const {channel,ramp,rand,glow,arc}=F;
    for(let i=0;i<9;i++){
      const angle=2*PI*(i+.16+rand(i,9)*.61)/9,dx=cos(angle),dy=sin(angle);
      const length=zone.reach*(.68+.32*rand(i,91)),foot=point(dx*length,dy*length);
      if(trace(spot,foot))continue;
      const lag=a-i%4;
      if(earth && !front && lag>=0){
        const hot=1-ramp(lag,6,31),tail=1-ramp(lag,7,24);
        const road=[];
        for(let j=0;j<=8;j++){
          const u=j/8,d=length*(u+.03),off=sin(PI*u)*11*(rand(i,j,1)-.5);
          road.push({...point(dx*d-dy*off,dy*d+dx*off),r:min(1,4*u,4*(1-u))});
        }
        channel(c,road,4+i%3,91+i,lag,hot,ramp(lag,7,26+i%4),tail);
        glow(c,foot,17,6,.61*hot);
        const last=point(dx*length*.63-dy*9,dy*length*.63+dx*9);
        if(!trace(spot,last))arc(c,foot,last,3.3,82+i,lag,hot,dy*6,ramp(lag,5,20));
      }
      if(!embers || front!==(foot.y>spot.y) || lag<0)continue;
      for(let j=0;j<3;j++){
        const v=lag-j*2,life=j?14+10*rand(i,j,19):9;
        if(v<0 || v>=life)continue;
        const sway=rand(i,j,9)-.5;
        const at=u=>{
          const progress=unit(u/life);
          const d=j?length*(.53+progress*.81):length*(.32+1.29*(1-exp(-.28*u)));
          const z=j ? .13*u*(life-u) : 13+(1-progress)*u*5;
          return point(dx*d-dy*sway*u,dy*d+dx*sway*u,z);
        };
        splinter(c,at(max(0,v-(j?2:3.2))),at(v),j?1.45:2.25,1-ramp(v,.5*life,life),j?'#a383ff':'#ffcfff');
      }
    }
  }

  function shocked(c,s,front,F){
    const q=s.sequence;
    if(q.t<hit)return;
    const {glow,arc,add,ramp}=F;
    const records=q.live?q.hits??[]:[{at:hit,x:458,y:232,targetId:s.targets[0]?.id}];
    for(const [i,h] of records.entries()){
      const a=q.t-h.at;
      if(a<0 || a>=24)continue;
      const body=s.targets.find(b=>b.id===h.targetId);
      if(!body || body.tags?.['tag:invulnerable'])continue;
      const b=A.projected(body),k=1-ramp(a,5,24);
      if(!front){
        glow(c,add(h,0,-15-(h.z??0)),26,20,k*(1-ramp(a,0,10)));
        continue;
      }
      const side=i%2===0?1:-1,rib=add(b,8*side,-18-b.z);
      const seed=51+17*i+floor(a/6);
      arc(c,add(b,-7*side,-25-b.z),rib,3.2,seed,a%6,k,4*side);
      arc(c,rib,add(b,6*side,0),3.5,seed+45,a%8,k,-8*side);
      splinter(c,rib,add(rib,side*(12+a*1.4),-6-a),1.8,1-ramp(a,1,8),'#ffdeff');
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(t<cue || t>=end || q.idle || q.guard || q.live && !q.committed)return;
    const F=A.arts.stormorb.lightning;
    const V=cast(p,s,F),{spot,center,age,wall,radius,tuck,root,flight}=V;
    const {add,arc,glow,sphere,ramp}=F;
    const spent=wall && age>=0,a=t-hit;
    if(wall && age>=15)return;
    if(on('light')){
      const k=ramp(t,32,39)*(1-(wall?ramp(age,0,12):ramp(a,3,26)));
      if(!front){
        const base=t<launch?p:F.between(root,spot,flight*(.62+.38*flight));
        const w=wall?16:18+12*ramp(age,0,5)-17*tuck+24*ramp(a,-1,2);
        F.lightRoad(c,base,w,k,q.detached?null:p);
        if(!wall && a>=0)glow(c,spot,64,29,.86*(1-ramp(a,0,13)));
      }else if(!q.detached){
        F.spill(c,p,q,center,(.74-.46*ramp(t,launch,arrival)+.41*pulse(t,hit,2.4))*k);
      }
    }
    if(on('load'))charge(c,p,V,front,F);
    if(on('thread'))tail(c,V,front,F);
    if(!spent && t<=hit && on('pearl')){
      const spin=t*.93+11*tuck,k=ramp(t,32,36)*(1-ramp(a,-1,1));
      // In the far hand the torso occludes most of the charge. The front
      // lip clears the elbow before the shell fully crosses the silhouette.
      const visible=V.grip.front?1:.26+.74*ramp(t,38,41);
      if(!front && visible<1)sphere(c,center,radius,spin,k*(1-visible),true);
      sphere(c,center,radius,spin,front?k*visible:k,front);
    }
    if(spent){
      if(front && on('ground')){
        arc(c,add(spot,0,-16),spot,6.5,37,age,.94,wall.nx*6,ramp(age,2,14));
        glow(c,spot,14,7,.73*(1-ramp(age,1,13)));
        for(const sign of [-1,1]){
          const run=1-exp(-.36*age);
          const edge=add(spot,run*(wall.nx*9-wall.ny*sign*12),run*(wall.ny*9+wall.nx*sign*12)-7);
          arc(c,add(spot,0,-7),edge,3.2,100+sign,age,.84,sign*4,ramp(age,1,10));
        }
      }
      return;
    }
    if(on('haul'))drawIn(c,V,front,F);
    if(on('stroke'))crack(c,V,front,F);
    if(on('ground') || on('cinders'))runoff(c,V,front,F,on('ground'),on('cinders'));
    if(on('shock'))shocked(c,s,front,F);
  }
})();
