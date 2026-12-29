// Firebrand · BODY-001. M-0004 rush, M-0006 straight, M-0010 via geyser.
// Pincers at the dash exit. Crush geyser's loose fuel into one clinker.
// Its halves skim toward the flanks. Give up the second ignition and the
// long forward strip of forgepalm. The same shell could feed a lob later.
//
// Viewing references, written accounts only. No imported art or footage.
// Warframe, Fire Walker (trail) and Blizzard, Living Meteor (moving contact)
// https://www.warframe.com/en/game/warframes/nezha
// https://heroes-site-production-eks-prod-use1-01.heroesofthestorm.blizzard.com/en-us/heroes/ragnaros/
// Only the moving lips can hit. Both scorch tracks fade behind the forks.
// ACE Overhead Slams, upward extension followed by a fast hip hinge
// https://www.acefitness.org/resources/everyone/exercise-library/182/overhead-slams/
// Simon Trümpler, WIP 354. Direct the ground scrape before the fire rises.
// https://realtimevfx.com/t/simon-trumpler-vfx-sketchbook/4177?page=18
// Kazunori Ozawa, fire column. Carry a hot fold inside a cooler torn curl.
// https://genkosha.pictures/movie/19091027631
(() => {
  'use strict';
  const A=globalThis.Arena,F=A.fire;
  const {min,max,sin,cos,PI,floor}=Math;
  const clamp=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const gate=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const id='firebrand',title='裂炭分焰';
  const attack=20,commit=38,throwAt=51,contact=54,release=68,end=112;
  const response={push:36,span:22,lift:23,hang:27};
  // One cross-section per active tick. Both halves sweep back alongside
  // the lead foot, sharing one hit even when the footprints still overlap.
  // Distances are forward, lateral and radius in street units.
  const path=[
    [24,0,15],[25,5,15],[26,10,14],[27,16,14],[26,21,14],[25,26,14],[23,31,14],
    [21,35,14],[18,39,14],[15,42,14],[12,45,14],[10,47,13],[9,49,12],[9,50,11]
  ];
  const zones=path.flatMap(([along,side,reach],i)=>(i?[-1,1]:[1]).map(sign=>({
    shape:'disc',at:contact+i,until:contact+i,anchor:contact,along,side:sign*side,reach,group:1,response
  })));
  const plan={id,element:'E-04',tier:3,path:['dash','attack','geyser'],delivery:'strike',
    aim:'manual',commit,contact:{at:contact,strike:'spray',cover:'solid',zones},
    stops:[['dash'],['dash','attack']],focusAfter:2,release,tail:end};
  const rush=A.motionById('motion.rush'),punch=A.motionById('motion.punch');
  const start=340;
  const study={
    inputs:[[1,'位移',0],[2,'攻击',attack],[3,'地火连涌',commit]],decisionSpan:[28,commit],
    join:commit,contact,peak:63,hold:1,recoverAt:release,fade:86,end,
    response,strike:plan.contact.strike,tint:'#ffa32f',dust:[],
    beats:[[0,'沉肩'],[5,'横冲'],[attack,'踏实前脚'],[25,'直拳开路'],[31,'屈肘收拳'],
      [commit,'合掌拢火'],[42,'沉胯聚炭'],[47,'提踵举火'],[throwAt,'俯身掷炭'],
      [contact,'落炭迸裂'],[58,'地火分流'],[63,'火舌卷向两侧'],[release,'分掌起身'],
      [76,'碎炭落地'],[86,'残火转暗'],[end,'余烬熄灭']],
    x:[...Array.from({length:31},(_,i)=>[i,start+(i<attack?A.motionSample(rush,i).distance:
        rush.distance+A.motionSample(punch,i-attack+1).distance)]),
      [34,426],[38,425,-.3],[42,424],[45,425,.64],[47,427,1.1],[49,429,1.12],
      [51,431,.83],[54,432.5],[57,432],[61,430,-.36],[65,429],[68,429],[end,429]],
    z:[[0,0],[end,0]]
  };

  function poses({key,ready,push,pass}){
    const x=t=>study.x.find(([at])=>at===t)[1];
    // Carry the planted rush shoe through the straight. The other foot
    // catches up under the pelvis before lifting both arms over the crown.
    const toe=t=>[4,430-x(t),1];
    function slam(t,hip,turn,r,l,heel=1,front=1){
      return key(t,hip,turn,r,l,[5.4,442-x(t),front],[-5.4,418-x(t)+.78*(heel-1),heel]);
    }
    return [
      ready(0),key(4,[0,-2,12.2],[.45,.07,.53,.32,-1],[9,-4,16],[-6,13,23]),
      push(6),pass(10),
      key(16,[-.4,3.3,13.5],[.65,-.06,-.78,-.4,-3],[5,13,17],[-8,-7,17],[4,8,5],[-5,-12,5]),
      key(20,[.5,4.6,12.7],[.49,-.06,-1.04,-.5,-2,-1],[-3,13,17],[-10,-4,15],toe(20),[-5,-10,1]),
      key(23,[1,1,13.1],[.3,.11,.2,.07,-1],[8,2,21],[-6,14,23],toe(23),[-5,-10,1]),
      key(25,[0,3.7,14.8],[.35,0,-.81,-.45,-1],[3,27,25],[-7,4,21],toe(25),[-5,-10.6,2]),
      key(27,[.4,4.2,15],[.34,.03,-.89,-.42,-1],[2,28,25],[-8,3,23],toe(27),[-5,-12.3,4]),
      key(30,[.5,3,14.7],[.32,.02,-.66,-.31,-1],[3,25,24],[-8,5,22],toe(30),[-5,-14,5]),
      key(34,[.7,1,14],[.35,.04,-.28,-.13,-1],[7,17,22],[-7,10,23],toe(34),[-5,-10,4]),
      key(38,[.3,.1,12.8],[.31,.07,.2,.07,-1],[6,10,19],[-6,12,21],toe(38),[-5,-7,1]),
      key(42,[-1,-2,10.4],[.52,-.08,.31,.2,-1],[4,10,14],[-4,11,15],[5,10,7],[-5,-6,1]),
      key(45,[-.6,.2,14],[.14,-.05,.13,.08,1],[5,15,26],[-5,15,27],[5,15,5],[-5,-7,1]),
      slam(47,[0,1.5,17],[-.28,0,-.08,-.06,-2],[5,9,44],[-5,9,44],4,2),
      slam(49,[.4,2.5,16.1],[.06,.05,-.22,-.19,-1],[5,16,37],[-5,15,38],5),
      slam(51,[0,3.3,13],[.54,.02,-.15,-.11,-2],[5,24,21],[-5,23,22],4),
      slam(54,[0,2.2,9.2],[.95,-.07,-.13,-.12,-3,-1],[6,20,4],[-6,20,5],3),
      slam(57,[-.4,2.6,9.8],[.82,-.1,-.23,-.08,-2,-1],[10,19,7],[-12,17,8],2),
      slam(61,[.6,.6,11.3],[.55,.05,-.17,.04,-1],[18,11,13],[-16,17,8]),
      slam(65,[1,-.8,13],[.31,.06,.07,.19,-1],[16,3,17],[-15,15,15]),
      slam(68,[1,-.4,14.1],[.23,.11,.23,.14,-1],[11,3,18],[-8,15,21]),
      key(74,[.6,0,15.3],[.15,.09,.25,.18],[9,5,19],[-7,11,24],[5,7,5],[-5,-8,2]),
      key(79,[.1,0,16],[.1,.04,.21,.19],[8,4,20],[-6,10,24],[5,-3,3],[-5,1,4]),
      ready(84),ready(end)
    ];
  }

  // Historical hand samples use the live correction list. A blocked head
  // disappears independently of the other fork, using the same traces as
  // the disc solver. No lingering material reads the player's new heading.
  function stage(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q),a=t-contact;
    const origin=space.root(min(t,contact));
    function point(d,b){
      return {x:origin.x+d*dx-b*dy,y:origin.y+d*dy+b*dx};
    }
    function obstruction(pos){
      return q.live && s.map && A.street.trace(s,origin,pos,plan.contact);
    }
    const hot=t<=contact && !q.detached;
    const joints=hot && A.performance.joints(p,q);
    const birth=hot && (t<=throwAt?joints:A.performance.joints(A.projected(space.root(throwAt)),{...q,t:throwAt}));
    const target=point(path[0][0],0),wall=hot && obstruction(target);
    const v=ease(t,throwAt,contact);
    const rock=hot && {x:mix((birth.rh.x+birth.lh.x)*.5,wall?wall.x:target.x,v),
      y:mix((birth.rh.y+birth.lh.y)*.5,(wall?wall.y:target.y)-1,v)};
    const arms=[];
    if(a>=0)for(const sign of [-1,1]){
      const marks=[],clips=[];
      for(let i=0;i<=min(a,path.length-1);i++){
        const [d,b,r]=path[i],pos=point(d,b*sign);
        const block=obstruction(pos);
        if(block)clips.push({...block,i});
        marks.push(block?null:{...pos,r,i});
      }
      arms.push({sign,marks,clips,head:marks.at(-1),near:(dx||-dy)*sign>0});
    }
    return {q,t,a,dx,dy,joints,rock,arms};
  }

  function facet(c,ink,points){
    c.fillStyle=ink;c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fill();
  }

  // Each angular plate closes on an incandescent fissure. The hands
  // part on the downstroke and the shell is free for its last three ticks.
  const rim=[[-1,-.07],[-.72,-.74],[-.15,-1],[.68,-.81],[1,.09],[.43,.9],[-.47,.78]];
  function shell(c,S){
    const {t,rock}=S;
    if(!rock || t>=contact)return;
    const power=ease(t,39,45);
    if(!power)return;
    const r=power*(6.2+1.45*ease(t,47,52)),tilt=.22*sin(.43*t)+.38*ease(t,49,53);
    const stretch=1+.36*ease(t,49,53);
    const map=([u,v],k=1)=>[rock.x+r*k*(u*cos(tilt)-v*sin(tilt)),
      rock.y+stretch*r*k*(u*sin(tilt)+v*cos(tilt))];
    facet(c,'#ff611b',rim.map(p=>map(p,1.12)));
    facet(c,'#fff1a1',rim.map(p=>map(p,.91)));
    for(let j=0;j<rim.length;j++){
      const p=rim[j],b=rim[(j+1)%rim.length],w=.14+.16*F.hash(j+14);
      const inset=[(p[0]+b[0])*w,(p[1]+b[1])*w];
      const d=[mix(p[0],b[0],.84),mix(p[1],b[1],.84)];
      facet(c,['#802227','#441526','#68202b','#a5311c'][j%4],
        [map(p),map(d),map(inset),map(p,.54)]);
      facet(c,j%3?'#cf4118':'#ffbf48',[map(p),map(d),map(p,.81)]);
    }
  }

  function gather(S,front){
    const {rock,t,joints}=S;
    if(!rock || t>=contact)return;
    const k=gate(t,commit,42,50,contact),phase=t*.45;
    if(!k)return;
    for(const [hand,sign] of [[joints.rh,1],[joints.lh,-1]]){
      if(front!==(sign*(S.dx||-S.dy)>0))continue;
      const d=sin(phase+sign*2);
      F.tongue(u=>{
        const edge=sin(PI*u),r=5+3*edge;
        return [mix(hand.x,rock.x,u)+sign*(r*edge+d*2*u),
          mix(hand.y,rock.y,u)+3*edge-u*u*(9+4*d)];
      },{width:u=>k*(3.1+1.7*sin(PI*u))*(1-u)**.67,temp:1.33,cool:1.1,rim:.65});
    }
    if(front)return;
    for(let i=0;i<3;i++){
      const sign=i===1?-1:1,h=9+i*3+3*sin(phase+i*2);
      F.tongue(u=>[rock.x+sign*(4+5*sin(4*u+.8*i)+3*u*u*cos(phase+i)),
          rock.y+3-u*h-8*u*ease(t,48,53)],
        {width:u=>k*(4.7-.54*i)*(1-u)**.67,temp:1.14,cool:.94,rim:.6});
    }
  }

  // Deposit a chipped strip only where a live head has passed. The dark
  // scales cool from the inside out and never light up a second time.
  function scrape(c,S,arm){
    const {dx,dy,a}=S,{marks,sign}=arm,alpha=c.globalAlpha;
    // If the centre is beyond a barrier but a later flank is clear, a
    // narrow, cooling scrape connects them on the near face of the wall.
    for(const {x,y,nx,ny,i} of arm.clips){
      const age=a-i;
      if(age>18 || (!i && sign<0))continue;
      const at=(d,b)=>[x+nx*d-ny*b,y+ny*d+nx*b];
      c.globalAlpha=alpha*(1-ease(age,4,18));
      facet(c,'#552027',[at(0,-3),at(4,0),at(1,4)]);
      facet(c,age<3?'#e75c20':'#972f20',[at(1,-2),at(3,1),at(1,2)]);
    }
    for(let i=0;i<marks.length;i++){
      const p=marks[i],age=a-i;
      if(!p || (!i && sign<0) || age>44)continue;
      const h=F.hash(i*19+sign*139),w=p.r*(.47+.36*h);
      const at=(d,b)=>[p.x+dx*d-dy*b*sign,p.y+dy*d+dx*b*sign];
      c.globalAlpha=alpha*(1-ease(age,20,44));
      facet(c,'#321723ab',[at(-w,-2),at(-w*.36,-4),at(w,-1),at(w*.53,3),at(-w*.54,2)]);
      const ink=age<5?'#ffbd40':age<10?'#f26015':age<18?'#a23222':'#53202b';
      facet(c,ink,[at(-w*.83,0),at(w*(h-.3),-2),at(w*.44,.8),at(1,2)]);
      const [x,y]=at(w*(h<.5?1.2:-1.25),2.7);
      c.fillRect(floor(x),floor(y),1+floor(h*2),1);
    }
    c.globalAlpha=alpha;
  }

  // The pressure lip stays low. The inner edge rides up through the
  // backward fold as the outer one coasts. Leave a cool gap in the middle.
  function fork(S,arm){
    const {t,dx,dy,a}=S,{sign,marks,head:p}=arm;
    const cutoff=ease(t,release-1,release+12);
    if(!p || cutoff===1)return;
    const power=(1-cutoff)*(.75+.25*ease(a,0,3));
    const r=p.r,roll=ease(a,1,10),phase=.55*a+sign*2.3;
    const at=(d,b,z=0)=>[p.x+dx*d-dy*b*sign,p.y+dy*d+dx*b*sign-z-10*cutoff];
    // Continuous feed from the last few unblocked stations.
    let first=p.i;
    while(first>0 && p.i-first<7 && marks[first-1])first--;
    if(first<p.i){
      const n=p.i-first;
      F.tongue(u=>{
        const d=u*n,j=p.i-floor(d),lo=marks[j],hi=marks[max(first,j-1)];
        return [mix(lo.x,hi.x,d%1)+2*dx*sin(u*6-phase)*u,
          mix(lo.y,hi.y,d%1)-3-6*sin(PI*u)*u-10*cutoff];
      },{n:17,width:u=>r*power*(.6+.14*sin(9*u-phase))*(1-u)**.64,
        temp:1.08,cool:.89,rim:.57,burnt:u=>.19+.78*u+.8*cutoff});
    }
    F.tongue(u=>at(r*(1.74*u-.87),r*(.43+.27*sin(PI*u)),2+1.6*sin(6*u-phase)),
      {n:13,width:u=>power*r*(.23+.39*sin(PI*u)),temp:1.32,cool:.88,rim:.57,
        burnt:u=>.11+.2*sin(4*u+phase)+.86*cutoff});
    const h=9+roll*(19+sign*3)+3*sin(phase);
    const bend=(u,bias=0)=>at(r*(.53*sin(4.9*u)-.18+.28*u*sin(8*u-phase)+bias),
      r*(.35-.87*u+.21*sin(PI*u)),2+h*u);
    F.tongue(u=>bend(u),{n:18,width:u=>power*r*(.73+.13*sin(12*u-phase))*(1-u)**.62,
      temp:1.11,cool:.93,rim:.6,burnt:u=>.12+.76*u-.2*sin(12*u-phase)+.85*cutoff});
    F.tongue(u=>bend(.81*u,.1+.12*sin(7*u-phase)),{n:14,
      width:u=>power*r*.31*(1-u)**.78,temp:1.37,cool:.85,rim:.49,burnt:u=>u+.87*cutoff});
  }

  // Thinner tips peel off at different stations. They keep rising after
  // the lip cuts off, without following the caster into the next action.
  function peel(S,arm){
    const {dx,dy,a}=S,{marks,sign}=arm;
    for(const i of sign>0?[1,5,8,12]:[2,4,9,11]){
      const p=marks[i],age=a-i;
      if(!p || age>21)continue;
      const bias=F.hash(i*47+sign*179),side=bias>.5?1:-1;
      const k=gate(age,-1,3,8,21),rise=ease(age,-1,9),tear=ease(age,7,18);
      const h=(12+22*bias)*rise;
      F.tongue(u=>{
        const v=mix(.68*tear,1,u),hook=sin(4.5*v-.23*age+2*bias);
        const d=side*(p.r*(.57+.43*sin(PI*v))+.26*age+3*hook);
        const b=sign*(3*rise+6*v-8*tear);
        return [p.x+dx*d-dy*b,p.y+dy*d+dx*b-h*v-9*tear];
      },{n:13,width:u=>k*(2.8+2.4*bias)*(.84+.19*sin(8*u-.48*age))*(1-u)**.71,
        temp:1.17,cool:.91,rim:.6,burnt:u=>.12+.8*u+.66*tear});
    }
  }

  function shards(c,S,arm){
    const {a,dx,dy}=S,{marks,sign}=arm,alpha=c.globalAlpha;
    for(const i of [0,4,8,12]){
      const p=marks[i];
      if(!p)continue;
      const seed=23*i+43*sign,k=F.hash(seed),age=a-i;
      if(age>31)continue;
      const u=clamp(age/(13+8*k)),v=sin(PI*u),side=i%3===1?-1:1;
      const d=side*(3+u*(9+8*k)),b=sign*u*(i?5:21);
      const x=p.x+dx*d-dy*b,y=p.y+dy*d+dx*b-(12+19*k)*v;
      const angle=side*6*u+seed,sz=(2+1.5*k)*(1-.47*u);
      const at=(m,n)=>[x+sz*(m*cos(angle)-n*sin(angle)),y+sz*(m*sin(angle)+n*cos(angle))];
      c.globalAlpha=alpha*(1-ease(age,20,31));
      facet(c,u<.45?'#ffb331':u<.87?'#b83620':'#4d1e28',[at(-1,0),at(.3,-.87),at(1,.31),at(.1,.89)]);
      facet(c,u<.43?'#fff3bc':'#551325',[at(-1,0),at(.3,-.87),at(.1,.29)]);
    }
    c.globalAlpha=alpha;
  }

  function light(c,S,front){
    const {t,rock,joints}=S;
    if(rock){
      const k=gate(t,commit,43,50,55);
      if(front){
        const {rh,lh,chest}=joints;
        F.tint(c,rock.x,rock.y,22,24,k*.6);
        F.rim(c,[rh,lh].map(h=>[[h.x,h.y],[chest.x,chest.y],2.2]),rock.x,rock.y,k);
      }else F.light(c,rock.x,rock.y,24,25,k*.93);
    }
    if(front)return;
    for(const {head:p,sign} of S.arms)if(p && (S.a || sign>0)){
      const k=(1-ease(t,release-1,release+14))*(.85+.13*sin(t*.51+sign));
      F.light(c,p.x,p.y-7,p.r*2.12,p.r*1.25,k);
    }
  }

  // Prefix contacts never ignite a body. Bind the rolling seam to the
  // confirmed target's recoil, then separate the last lick above its hip.
  function caught(c,S,targets,front){
    if(S.a<0)return;
    for(const target of targets){
      if(target.tags?.['tag:invulnerable'])continue;
      const at=S.q.live?S.q.hits?.find(h=>h.at>=contact && h.at<=S.t && h.targetId===target.id)?.at:contact;
      if(at==null || S.t-at>=23)continue;
      const age=S.t-at,p=A.projected(target),y=p.y-p.z;
      const k=1-ease(age,6,23),side=S.dx<0?-1:1;
      if(!front)F.light(c,p.x,y-16,21,26,k*.81);
      for(const sign of [-1,1]){
        const h=(front?14:32)*ease(age,-3,7),w=front?3.1:5.9;
        F.tongue(u=>[p.x+sign*(4+6*sin(PI*u)+2*sin(8*u-.51*age))-side*6*u,
          y-3-h*u-age*.71-2.6*sin(PI*u)],
          {width:u=>k*w*(1-u)**.68,temp:1.29,cool:1.08,rim:.61,burnt:u=>u+.57*(1-k)});
      }
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.idle || q.guard || q.live && !q.committed || q.t<=commit || q.t>=end)return;
    const S=stage(p,s),clear=[];
    c.save();
    if(on('firebrand-light'))light(c,S,front);
    if(on('firebrand-feed'))gather(S,front);
    for(const arm of S.arms){
      if(!front && on('firebrand-track'))scrape(c,S,arm);
      if(arm.near!==front)continue;
      if(on('firebrand-fork'))fork(S,arm);
      if(on('firebrand-tip'))peel(S,arm);
    }
    if(on('firebrand-hit'))caught(c,S,s.targets,front);
    if(front){
      if(!q.detached){
        const {head}=S.joints || A.performance.joints(p,q);
        clear.push([head.x,head.y,6.5,7,1]);
      }
      for(const t of s.targets){
        const b=A.projected(t);
        clear.push([b.x,b.y-b.z-30,6,6,.8]);
      }
    }
    F.flame(c,S.t,{rough:front?.86:1.06,clear});
    // Seen from behind, the descending coal passes beyond the head.
    if(front===(S.dy>=-.35) && on('firebrand-coal'))shell(c,S);
    if(front && on('firebrand-shards'))for(const arm of S.arms)shards(c,S,arm);
    c.restore();
  }

  A.arts[id]={id,title,element:plan.element,tier:3,kind:'combo',ready:1798499700017,
    source:'Arena/samples/firebrand.js',study,plan,poses,draw,drawLive:draw,
    inputSources:[
      {key:1,branch:'rush',detail:'沉肩横冲，抢入夹击的空当'},
      {key:2,branch:'punch',detail:'前脚踏稳，一拳顶开正面的敌人'},
      {key:3,ability:'geyser',detail:'把火种捏成一块炽炭，举过头顶砸向脚前'}
    ],
    idea:'横冲接直拳，趁两侧的敌人合围，双手把火种压成一块炽炭。炭壳落地炸裂，两股地火贴地回卷，掀开左右两翼。',
    scale:'K3 · 舍去地火连涌的远距和复燃，改扫落脚点两侧。两股火合计每人只中一次，焰头掠过就能撤步，地上的焦痕不再伤人。',
    poseNote:'右脚撑住直拳，后脚赶上，收掌沉胯聚火。提踵举炭，折腰向下掷出，双膝卸力，顺着两股分开的热浪张开手臂。',
    layers:[
      {id:'firebrand-fork',name:'贴地分焰',at:63},{id:'firebrand-feed',name:'两掌拢火',at:47},
      {id:'firebrand-coal',name:'炽炭裂纹',at:51},{id:'firebrand-tip',name:'翻卷余焰',at:65},
      {id:'firebrand-track',name:'双岔焦痕',at:74},{id:'firebrand-shards',name:'崩飞炭片',at:63},
      {id:'firebrand-hit',name:'焰附敌身',at:61},{id:'firebrand-light',name:'流火映地',at:61}
    ]};
})();
