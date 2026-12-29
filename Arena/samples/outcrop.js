/* E-05 K3 · BODY-001 · M-0004 rush → M-0009 jump → fault.
   Keep fault's grounded stamp, broken bedding and short warning at the
   feet. Spend the long search and throw on a single transverse lift.
   Land just short of a line of enemies to keep them near for pursuit.
   A future ground branch could shear this exposed bed into moving scree.

   Written references inspected, no footage or external assets used.
   Blizzard, Piledriver — a moving approach can turn into a landing attack.
   https://overwatch.blizzard.com/en-gb/news/21901631/
   Digital Extremes, Rhino Stomp — holding space around a landing. Here
   only the near row is lofted and the rear receives a small foot shock.
   https://www.warframe.com/en/game/warframes/rhino
   Riot, Seismic Shove — separate the brief warning from the lift area.
   https://www.leagueoflegends.com/en-au/news/game-updates/patch-12-9-notes/
   Precision landing, introduction — knee flexion and arm counterbalance.
   https://pmc.ncbi.nlm.nih.gov/articles/PMC3761764/
   Joey Bullock, environment and decals — damage the corners after bevels,
   carry the same material down into the broken pavement at the socket.
   https://realtimevfx.com/t/joey-bullock-sketch-60-earth-bender/24945
   Cyprien Douterlungne, Impact on the Ground — the ground overshoots,
   gravel has weight, drifting powder lasts longer than the impulse.
   https://80.lv/articles/004adk-crocowarrior-vfx-breakdown */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,sin,cos,hypot,round}=Math;
  const id='outcrop',title='踏岩掀阵',element='E-05',tier=3;
  const rush=A.motionById('motion.rush'),jump=A.motionById('motion.jump');
  const cue=A.handoff(rush),commit=54,land=75,heave=79,release=85,end=147;
  const foot={shape:'disc',anchor:land,along:2,side:0,reach:9,group:1,at:land,until:77,
    response:{push:5,span:13,lift:4,hang:13}};
  const plate={shape:'lane',anchor:land,along:10,side:0,reach:30,width:29,group:2,
    at:heave,until:release-1,response:{push:8,span:20,lift:40,hang:49}};
  const plan={id,element,tier,path:['dash','jump','fault'],delivery:'strike',
    aim:'manual',steer:true,stops:[['dash'],{actions:['dash','jump'],steer:true}],
    focusAfter:2,commit,contact:{strike:'slam',at:land,cover:'solid',zones:[foot,plate]},
    release,tail:end};

  // The real rush and steerable jump own the approach. Rehearse holding
  // forward. Only the last 19 px past the decision are a committed dive.
  const start=305;
  const track=Array.from({length:commit+1},(_,t)=>{
    const step=A.motionSample(rush,min(t,cue));
    const air=A.motionSample(jump,max(0,t-cue+1));
    return {x:start+step.distance+air.distance,z:air.z};
  });
  const take=track[commit],position=take.x+19;
  const study={
    inputs:[[1,'位移',0],[2,'跳跃',cue],[3,'踏地起岩',commit]],decisionSpan:[42,commit],
    join:commit,contact:land,hold:0,peak:92,fade:96,recoverAt:release,end,
    strike:'slam',tint:'#e2c694',dust:[],response:plate.response,
    x:[...track.slice(0,-1).map((v,t)=>[t,v.x]),[commit,take.x,jump.distance/jump.active],
      [63,take.x+10,1.06],[71,take.x+17,.7],[land,position],[end,position]],
    z:[...track.slice(0,-1).map((v,t)=>[t,v.z]),[commit,take.z,.75],
      [60,48],[65,44,-1.9],[71,24,-4.9],[74,6.6,-6.3],[land,0,-6.6],[76,0],[end,0]],
    beats:[[0,'压肩起步'],[5,'横冲'],[cue,'踏步换腿'],[25,'蹬地腾空'],[42,'转向看准落脚处'],
      [commit,'提膝收掌'],[60,'拧身蓄势'],[67,'折腰下坠'],[73,'探脚送掌'],
      [land,'掌脚压地'],[77,'沉胯撬开石缝'],[heave,'整片岩床翻起'],[release,'松手换步'],
      [92,'岩缘挑高'],[101,'岩角剥落'],[114,'岩床回落'],[128,'碎屑停稳'],[end,'尘落']]
  };

  function poses({ready,key}){
    const entry=track.slice(1,cue-2).map(({x,z},i)=>{
      const t=i+1,p={x,y:232,z,vx:x-track[i].x,vy:0,vz:0,walk:0,fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:rush.id,age:t,startZ:0},t).q};
    });
    // The left forefoot and right palm catch the descent. The rear leg
    // settles next. Keep the palm at the hinge until the hips bottom out.
    const plant=(t,hip,turn,r,l)=>key(t,hip,turn,r,l,[6,-9,1],[-5,7,1]);
    return [
      ready(0),...entry,
      key(cue,[0,3,12],[.48,.04,-.82,-.43,-2],[4,13,18],[-7,-6,14],[4,11,1],[-5,-9,2]),
      key(23,[1,1,10.1],[.62,.11,-.31,-.22,-2],[8,4,13],[-9,-6,14],[4,11,1],[-5,-8,1]),
      key(26,[.6,1,16.2],[.25,.02,.13,.15,-1],[9,2,22],[-7,12,24],[4,8,3],[-5,-8,1]),
      key(34,[0,0,17.6],[.14,0,.16,.12],[9,7,27],[-8,3,22],[5,7,9],[-5,-6,3]),
      key(42,[0,0,17.4],[.14,.03,.2,.15],[9,4,24],[-9,6,22],[5,5,8],[-5,-5,5]),
      key(49,[0,.2,16.5],[.29,.09,.47,.23,-1],[10,1,24],[-8,13,21],[5,1,10],[-5,1,8]),
      key(commit,[.6,-.7,16],[.29,.22,.82,.48,-2],[11,-8,27],[-5,14,18],[6,-5,9],[-5,8,12]),
      key(60,[1,-1.2,15.6],[.18,.2,1,.59,-2],[7,-12,36],[-4,13,16],[6,-8,8],[-5,10,14]),
      key(65,[1,0,15.2],[.43,.17,.57,.33,-3],[8,1,38],[-8,14,14],[6,-10,8],[-6,10,12]),
      key(69,[1,1,15.1],[.71,.08,-.23,-.03,-2],[9,20,29],[-12,2,22],[6,-11,7],[-6,10,5]),
      key(73,[.4,1.7,13],[.91,.07,-.65,-.26,-2],[6,22,10],[-8,-5,24],[6,-10,4],[-5,8,1.6]),
      key(land,[.1,1.8,10.4],[1.04,.08,-.74,-.36,-3],[6,13,2],[-8,-6,22],[6,-9,2],[-5,7,1]),
      plant(77,[.5,.6,7.8],[1.18,.15,-.62,-.33,-3],[6,13,2],[-9,-7,18]),
      plant(heave,[1,.2,8.2],[1.06,.17,-.52,-.31,-3],[6,13,2.6],[-9,-6,15]),
      plant(82,[.8,.5,10.6],[.77,.09,-.65,-.31,-2],[5,17,10],[-9,-5,14]),
      plant(release,[.6,.5,13.6],[.34,.07,-.61,-.28,-1],[5,19,21],[-9,-4,18]),
      plant(91,[0,-1,16.3],[.01,.02,-.45,-.22,1],[6,13,33],[-8,1,19]),
      key(98,[0,-.5,15],[.16,.01,.06,.08],[9,8,24],[-7,9,23],[5,-7,2],[-5,7,1]),
      ready(106),ready(end)
    ];
  }

  const unit=u=>max(0,min(1,u));
  const ramp=(t,a,b)=>unit((t-a)/(b-a));
  const ease=(t,a,b)=>{const u=ramp(t,a,b);return u*u*(3-2*u);};
  const out=(t,a,b)=>1-(1-ramp(t,a,b))**2;
  const mix=(a,b,u)=>a+(b-a)*u;
  const mid=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
  // The mark is on the bed beyond the small stamp. Its live counterpart
  // uses the same push and flight, independently for every eligible body.
  function react(age,base){
    const d=age+land-heave;
    if(d<0)return base;
    const {hang,lift,span,push}=plate.response,u=unit(d/hang);
    return {x:base.x+push*(1-(1-unit(d/span))**3),z:4*lift*u*(1-u),
      flash:max(0,23-d),stun:max(0,hang-d),recover:d<hang?0:max(0,hang+14-d)};
  }

  const palette=['#151b24','#242934','#34343a','#4a4240','#624e40','#80644e',
    '#a17e5a','#bd9b72','#d6b787','#e9d0a3','#ffebc4','#fff6de'];
  const tone=n=>palette[max(0,min(11,round(n)))];
  function fill(c,color,...points){
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function fleck(c,[x,y],w,h,angle,value){
    const u=cos(angle),v=sin(angle);
    const at=(a,b)=>[x+u*w*a-v*h*b,y+v*w*a+u*h*b];
    const l=at(-1,.06),a=at(-.4,-.83),b=at(.74,-.52),r=at(1,.28),d=at(-.31,.9);
    fill(c,tone(1),l,a,b,r,d);
    fill(c,tone(value),l,a,b,at(.14,.06));
    fill(c,tone(value-3),at(.14,.06),b,r,d);
    fill(c,tone(value+2),l,a,at(.24,-.58));
  }

  // Store the ground plane at the collision-corrected landing. Trace from
  // the same pivot as the lane solver, including off-axis map boundaries.
  function site(p,s,space){
    const q=s.sequence,{dx=1,dy=0}=q,base=space.root(land);
    const hit=(from,to)=>q.live && s.map && A.street.trace(s,from,to,plan.contact);
    const world=(a,b)=>({x:base.x+a*dx-b*dy,y:base.y+a*dy+b*dx});
    const pin=world(plate.along,0),blocked=!!hit(base,pin);
    function point(a,b,h=0){
      const v=world(a,b),from=blocked || a<plate.along ? base : pin;
      const wall=hit(from,v);
      if(!wall)return [v.x,v.y-h];
      const k=unit((wall.distance-.3)/max(.01,hypot(v.x-from.x,v.y-from.y)));
      return [mix(from.x,v.x,k),mix(from.y,v.y,k)-h*k];
    }
    return {point,blocked,base,dx,dy};
  }

  // A dry, short plane of chalk follows the actual palm down to the cut.
  // At touchdown it splinters into two low jets from the planted hand.
  function drive(c,space,q,front){
    const t=q.t;
    if(t<=66 || t>=land+9)return;
    const palm=at=>{
      const j=A.performance.joints(A.projected(space.root(at)),{...q,t:at}).rh;
      return [j.x,j.y];
    };
    const last=min(t,land),first=max(66,last-5),weight=1-ease(t,land,land+4);
    const path=Array.from({length:last-first+1},(_,i)=>palm(first+i));
    const head=path.at(-1);
    if(!front && weight>0){
      c.save();c.globalAlpha*=weight;
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],u=(i-1)/path.length,v=i/path.length;
        const shift=(p,w)=>[p[0]-w*(q.dx<0?-1:1),p[1]];
        fill(c,'#ab875ea8',a,b,shift(b,5*v),shift(a,5*u));
        fill(c,tone(10),shift(a,6*u),shift(b,6*v),shift(b,4*v));
      }
      c.restore();
    }
    if(!front || t<land)return;
    const k=out(t,land-1,land+8);
    c.save();c.globalAlpha*=1-ease(t,land+2,land+9);
    for(const side of [-1,1]){
      const at=(a,h)=>[head[0]+side*a*k,head[1]+1-h*k];
      fill(c,tone(7),at(0,0),at(7,12),at(7,5),at(17,9),at(11,3),at(16,1),at(4,-2));
      fill(c,tone(11),at(0,0),at(5,7),at(5,3),at(13,5),at(6,0));
    }
    c.restore();
  }

  // One chipped bed, defined relative to the physical front and width.
  // The outer lip is highest off centre. A notch interrupts its long edge.
  const outline=[
    [0,-.71,-1],[.16,-1,-2],[.55,-.96,-2],[.64,-.84,0],[.84,-.93,-1],
    [1,-.64,1],[.97,-.27,3],[.85,-.13,-1],[1,.02,1],[.92,.41,-2],
    [.97,.69,-1],[.77,.96,-3],[.4,1,-1],[.06,.81,-2],[0,.26,-1],[.08,.05,0]
  ].map(([u,v,d])=>[plate.along+plate.reach*u,plate.width*v,2.4+25*u+d]);
  function socket(c,v,t){
    const {point}=v,age=t-land;
    if(age<0)return;
    c.save();c.globalAlpha*=1-ease(t,111,end-2);
    // Sideways pressure through the heel and along the two torn shoulders.
    const split=out(age,-.3,4);
    for(const side of [-1,1]){
      const a=point(6,-3),b=point(12,side*10*split),d=point(8,side*15*split);
      const e=point(13,side*23*split),f=point(10,side*31*split);
      fill(c,tone(0),a,b,d,e,f,point(15,side*23*split),point(11,side*16*split),point(15,side*9*split));
      fill(c,tone(8),b,mid(b,d,.8),point(11,side*15*split));
      fill(c,tone(3),d,mid(d,f,.52),point(4,side*21*split));
    }
    if(age>=2){
      const k=out(age,1,4);
      const edge=outline.map(([a,b])=>point(10+(a-10)*k,b*k));
      fill(c,tone(0),...edge);
      const center=point(24,0);
      for(let i=0;i<edge.length;i++){
        const a=edge[i],b=edge[(i+1)%edge.length];
        const p=mid(a,center,.13+.07*(i%3)),q=mid(b,center,.22);
        fill(c,tone(a[1]<center[1]?4:2),a,b,q,p);
        fill(c,tone(i%3?6:8),a,mid(a,b,.7),mid(a,p,.53));
      }
    }
    c.restore();
  }

  const area=(a,b,d)=>(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
  function slab(c,v,t){
    if(t<heave || t>=117)return;
    // The toe stays socketed. The leading lip rises first with the hand,
    // kicks back over the bed, then collapses into its original footprint.
    const rise=out(t,heave-.7,92),fall=ease(t,100,117);
    const lift=rise*(1-fall)*(1-.07*ease(t,92,98));
    const rotate=rise*rise*(1-fall);
    function surface(a,b,z){
      return v.point(a-(a-plate.along)*.14*rotate,b,z*lift);
    }
    const root=outline.map(([a,b])=>v.point(a,b));
    const shoulder=outline.map(([a,b,z])=>surface(a,b,max(0,z-3.5)));
    const rim=outline.map(([a,b,z])=>surface(mix(a,24,.1),b*.94,z));
    const crown=surface(25,-4,17.2);
    c.save();c.globalAlpha*=1-ease(t,111,117);
    // Occlusion by signed screen normal keeps the same bevel in a turn.
    // Cool foundation, iron-red strata, then a thin parting of quartz.
    for(let i=0;i<root.length;i++){
      const j=(i+1)%root.length,a=root[i],b=root[j],r=shoulder[j],l=shoulder[i];
      if(area(a,b,r)+area(a,r,l)<=0)continue;
      const light=(b[1]-a[1])/(hypot(b[0]-a[0],b[1]-a[1])||1);
      const k=4-light*1.7+(i%3-1)*.55;
      const p=mid(a,l,.49+.06*(i%3)),q=mid(b,r,.49+.06*(j%3));
      fill(c,tone(k),a,b,r,l);
      fill(c,tone(k-2),a,b,q,mid(p,q,.38),p);
      fill(c,'#885638',p,q,mid(q,r,.29),mid(p,l,.15));
      fill(c,tone(k+3),p,mid(p,q,.8),mid(q,r,.06),mid(p,l,.08));
      fill(c,tone(k-1),l,mid(l,r,.59),mid(p,r,.35));
      fill(c,tone(k+1.3),mid(a,b,.83),r,mid(r,l,.23),q);
    }
    for(let i=0;i<rim.length;i++){
      const j=(i+1)%rim.length,l=shoulder[i],r=shoulder[j],a=rim[i],b=rim[j];
      if(area(l,r,b)+area(l,b,a)>0){
        fill(c,tone(5+i%3),l,r,b,a);
        fill(c,tone(9-i%2),l,mid(l,r,.64),b,a);
        fill(c,tone(10),a,mid(a,b,.55),mid(a,l,.56));
      }
      if(area(a,b,crown)<=0)continue;
      const value=6+(i*5%7)*.36;
      fill(c,tone(value),a,b,crown);
      const u=mid(a,crown,.23+(i%3)*.11),w=mid(b,crown,.42);
      fill(c,tone(value-.9),u,w,mid(b,crown,.78));
      fill(c,tone(value+1.8),a,mid(a,b,.83),mid(a,u,.31));
      if(i%3===1)fill(c,tone(3),a,mid(a,b,.25),u,mid(w,crown,.3));
    }
    // Broken seam with a sunlit bank. Follow the same corners through
    // rise and collapse, leaving the snapped tip dark inside the notch.
    const notch=rim[7],joint=mid(crown,rim[6],.27),footing=mid(rim[13],crown,.69);
    if(area(rim[7],rim[8],crown)>0){
      fill(c,tone(2),notch,joint,mid(footing,crown,.24),mid(footing,rim[12],.22),
        mid(footing,crown,.58),mid(joint,crown,.36));
      fill(c,tone(10),notch,joint,mid(joint,rim[6],.25));
    }
    c.restore();
  }

  // Separate the early chips pried out of the road and the heavier lip
  // that breaks at the crest. The latter bounce only after falling back.
  const pieces=[
    [75,6,-4,-13,-8,9,15,2],[76,7,-2,-10,11,6,13,1.7],
    [78,12,12,-5,18,11,18,2.3],[79,21,-18,4,-16,17,24,3.1],
    [80,32,19,13,14,21,26,3.9],[81,38,-9,16,-5,31,30,3],
    [82,36,6,9,1,20,26,2.2],[83,17,21,-3,13,12,20,2.9],
    [85,27,-21,10,-13,23,24,2.4],[97,34,-9,12,-4,9,25,4.2],
    [99,35,13,15,6,8,23,3.2],[103,32,-15,7,-7,4,22,2.6]
  ];
  function spall(c,v,t,front){
    for(const [i,[at,a,b,da,db,h,life,size]] of pieces.entries()){
      const u=(t-at)/life;
      if(u<0 || u>=1 || v.blocked && at>77)continue;
      const flight=unit(u/.76),bounce=unit((u-.76)/.24);
      const f=.84*flight+.16*bounce;
      const z=(at>95?23:1)*(1-flight)+4*h*flight*(1-flight)+.6*h*bounce*(1-bounce);
      const x=a+da*f,y=b+db*f;
      if((v.dy*x+v.dx*y>0)!==front)continue;
      c.save();c.globalAlpha*=1-ease(u,.82,1);
      const p=v.point(x,y,z);
      if(u<.21 && at<95){
        const start=v.point(a,b);
        fill(c,tone(9),start,p,mid([p[0]+size,p[1]],start,.33));
      }
      fleck(c,p,size,size*(.45+.32*cos(i+u*6)**2),i*.73+(i%2?-1:1)*u*4,6+i%3);
      c.restore();
    }
  }

  function powder(c,v,t,front){
    for(const [at,a,b,dir,life,size] of [[78,15,-18,-1,29,11],[80,20,20,1,31,13],
      [83,37,-1,1,23,8],[104,31,-17,-1,38,14],[108,24,18,1,37,12]]){
      const u=(t-at)/life;
      if(u<=0 || u>=1)continue;
      const drift=out(u,0,1),side=b+dir*drift*13;
      if((v.dx*side+v.dy*a>0)!==front)continue;
      const [x,y]=v.point(a+drift*6,side),w=size*dir*(v.dx<0?-1:1);
      const h=size*sin(Math.PI*u*.93),atP=(s,z)=>[x+w*s,y-h*z];
      c.save();c.globalAlpha*=.67*min(1,7*u)*(1-u*u);
      c.beginPath();c.moveTo(...atP(-.85,0));
      c.quadraticCurveTo(...atP(-.66,.1),...atP(-.63,.5));
      c.bezierCurveTo(...atP(-.5,.98),...atP(.16,.86),...atP(.21,.45));
      c.bezierCurveTo(...atP(.63,.71),...atP(.78,.26),...atP(.75,.14));
      c.quadraticCurveTo(...atP(1,.25),...atP(1.25,-.09));
      c.quadraticCurveTo(...atP(.1,-.4),...atP(-.85,0));
      c.fillStyle='#bba684ac';c.fill();
      fill(c,'#ead6adad',atP(-.63,.42),atP(-.5,.7),atP(-.17,.78),atP(.14,.61),atP(-.28,.63));
      fill(c,'#63564a83',atP(-.86,.02),atP(-.05,.21),atP(-.27,.09),atP(.81,0),atP(.12,-.14));
      c.restore();
    }
  }

  function impact(c,s){
    const q=s.sequence;
    const list=q.live ? q.hits||[] : [{at:heave,group:2,targetId:s.targets[0]?.id,x:458,y:232,z:0}];
    for(const h of list){
      const dt=q.t-h.at,small=h.group===1;
      if(dt<0 || dt>=(small?7:13) || !s.targets.some(t=>t.id===h.targetId && !t.tags?.['tag:invulnerable']))continue;
      const k=out(dt,-1,small?7:13),p=[h.x,h.y-(h.z||0)];
      c.save();c.globalAlpha*=1-ease(dt,2,small?7:13);
      for(const side of [-1,1]){
        const scale=small?.44:1;
        const at=(a,z)=>[p[0]+a*k*side*scale,p[1]-z*k*scale];
        fill(c,tone(8),p,at(10,5),at(14,17),at(7,11),at(8,24),at(3,12));
        fill(c,tone(11),p,at(8,7),at(11,15),at(5,10),at(6,19),at(3,9));
        fleck(c,at(12,side>0?24:18),2*scale,3.4*scale,side*dt*.32,9);
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t}=q;
    if(t<=66 || t>=end || q.idle || q.live && !q.committed)return;
    const space=A.direction.space(p,q);
    if(on('outcrop-palm'))drive(c,space,q,front);
    if(t<land)return;
    const v=site(p,s,space);
    if(!v.blocked){
      if(!front && on('outcrop-cut'))socket(c,v,t);
      if(on('outcrop-loess'))powder(c,v,t,front);
      if(!front && on('outcrop-slab'))slab(c,v,t);
    }
    if(on('outcrop-chips'))spall(c,v,t,front);
    if(front && on('outcrop-contact'))impact(c,s);
  }

  A.arts[id]={
    id,title,element,tier,kind:'combo',source:'Arena/samples/outcrop.js',ready:1798499700011,
    idea:'横冲起跳，在空中调好方向，落在横排敌人跟前。前脚踏实，右掌压开一道横缝，起身一撬，整片斜岩把面前一排人挑到空中。',
    scale:'土石三阶 · 踏地起岩能沿裂缝追到远处。这一式要贴近落地，横着掀起一整排。人挑得高，送得近，岩面还在翻起时就能追上去或抽身。',
    poseNote:'收膝拧肩，右掌从肩后抡下，左臂反摆。前脚和掌根一起触地，后脚撑住，腰胯再沉一拍。蹬腿提掌，掌根离地时岩层翻起。',
    inputSources:[
      {key:1,branch:'rush',detail:'横冲贴近人群'},
      {key:2,branch:'jump',detail:'借冲势起跳，在空中调整朝向和落脚处'},
      {key:3,ability:'fault',detail:'提早下坠，掌脚压地，撬起面前一整片斜岩'}
    ],
    plan,study,poses,react,draw,drawLive:draw,
    layers:[{id:'outcrop-slab',name:'斜岩翻起',at:92},{id:'outcrop-palm',name:'掌根下压',at:74},
      {id:'outcrop-cut',name:'横缝裂口',at:79},{id:'outcrop-chips',name:'岩角剥落',at:91},
      {id:'outcrop-loess',name:'两侧扬尘',at:96},{id:'outcrop-contact',name:'足下挑击',at:83}]
  };
})();
