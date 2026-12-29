// E-07 K3 · BODY-001 · BP-JUMP M-0009 → BP-ATK M-0006 → stormorb.
// Keep stormorb's counter-rotating shell and thunder.js's split hot core.
// Jump into the gap and close both flanks for the next blow. Give up the
// remote placement of stormorb and the wide escape shove of backwash.
// Only the last key shortens the descent. Landing owns the discharge.
//
// Written references, no footage timings or assets imported.
// https://www.warframe.com/en/game/warframes/mag
// Pull and Magnetize separate gathering beside the caster from a remote trap.
// https://news.blizzard.com/en-us/article/23798984/legend-of-talon-and-hero-of-numbani-doomfist-and-orisas-tank-overhauls
// Seismic Slam turns a chosen landing into a crowd entry. Here an inward
// check and short vertical toss keep the pack within another strike.
// https://www.acefitness.org/resources/everyone/exercise-library/182/overhead-slams/
// Overhead Slams, upward phase. Open the hips as the hands go past the
// crown. Reverse the trunk before the hands fold in between the feet.
// https://realtimevfx.com/t/discharge-strike-vfx-breakdown/10878
// Illusorisch, stages 1–2. Start strands apart, bend them to a common point.
// Offset the moving white cores on paths which hold still after release.
// https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/
// Hierarchy. Thin violet intake over the catch, bright feet on the smaller hit.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {sin,cos,PI,min,max,floor,hypot}=Math;
  const {arc,channel,glow,spill,lightRoad,sphere,mark,add,between,ramp,rand}=A.arts.stormorb.lightning;
  const id='flashpoint',jump=A.motionById('motion.jump'),attack=A.handoff(jump);
  const join=45,land=63,hit=80,free=85,end=125;
  const gather={from:land,radius:62,speed:5.2};
  const zone={shape:'disc',group:1,anchor:land,at:hit,until:hit+2,along:5,side:0,reach:34};
  const plan={id,element:'E-07',tier:3,path:['jump','attack','stormorb'],delivery:'strike',
    aim:'area',steer:true,focusAfter:2,stops:[{actions:['jump'],steer:true},{actions:['jump','attack'],steer:true}],
    commit:join,release:free,tail:end,contact:{at:hit,strike:'bolt',cover:'solid',zones:[zone]}};
  const start=367,landing=430;
  const rise=Array.from({length:join+1},(_,t)=>A.motionSample(jump,t));
  const study={
    inputs:[[1,'跳跃',0],[2,'攻击',attack],[3,'凝雷成珠',join]],decisionSpan:[35,join],
    join,contact:hit,peak:hit+4,fade:hit+14,recoverAt:free,end,hold:0,dust:[],
    strike:plan.contact.strike,gather,tint:'#d999ff',response:{push:7,span:15,lift:31,hang:37},
    beats:[[0,'屈膝起跳'],[attack,'转腰引臂'],[18,'直拳抢身'],[27,'曲肘回收'],[35,'提膝回身'],
      [join,'双掌引雷'],[51,'举珠过顶'],[56,'折身下扣'],[land,'沉掌落地'],[68,'两侧卷入'],
      [75,'翻腕聚电'],[79,'压成一点'],[hit,'雷从脚起'],[84,'挑掌震空'],[free,'换步追击'],
      [94,'残电回落'],[107,'沿地走火'],[end,'电痕熄灭']],
    // The preview holds forward. Live play owns the native steering, punch,
    // altitude and collision corrections until the third cue at the apex.
    x:[...rise.map(({distance},t)=>[t,start+distance,t<=jump.wind?0:jump.distance/jump.active]),
      [53,421.3,1.1],[60,428.2,.97],[land,landing],[end,landing]],
    z:[...rise.map(({z},t)=>[t,z,t<jump.wind?0:4*jump.height/jump.active*(1-2*(t-jump.wind)/jump.active)]),
      [49,51],[53,47.8,-1.84],[58,31.2,-4.91],[62,6.9,-6.83],[land,0,-6.95],[land+1,0],[end,0]]
  };
  A.arts[id]={
    id,title:'拢雷震空',element:plan.element,kind:'combo',tier:plan.tier,ready:1798499700015,
    source:'Arena/samples/flashpoint.js',
    idea:'起跳出拳，借收拳的势头把雷珠举过头顶。落地将雷珠扣在脚边，前后两股紫电把人扯近。珠心一闪，贴地的雷枝猛然上挑。',
    scale:'三阶 · 舍去掷雷的射程，跳到两拨敌人之间。收拢后把人震向半空，落下时还在身边，方便接着追打。',
    poseNote:'右拳探出，回肘时左手从下方托起。双手举过头顶，先折腰再沉胯。两脚撑住地面，手腕越扣越紧，最后翻掌向上挑开。',
    inputSources:[{key:1,branch:'jump',detail:'起跳选落点，空中可转向'},
      {key:2,branch:'punch',detail:'起跳时直拳打退近敌，屈肘提膝'},
      {key:3,ability:'stormorb',detail:'双掌将雷珠扣在脚边，聚敌上挑'}],
    plan,study,poses,draw,
    layers:[{id:'lift',name:'破珠挑雷',at:84},{id:'fist',name:'拳锋切风',at:20},
      {id:'wrist',name:'双腕引电',at:52},{id:'kernel',name:'抱雷下扣',at:57},
      {id:'intake',name:'两翼牵电',at:70},{id:'foot',name:'电根破土',at:81},
      {id:'shock',name:'触身迸光',at:87},{id:'embers',name:'余电跳石',at:96},
      {id:'light',name:'雷光映地',at:73}]
  };

  function poses({key,ready}){
    const takeoff=rise.slice(1,attack+1).map(({distance,z},i)=>{
      const t=i+1,p={x:start+distance,y:232,z,vx:distance-rise[i].distance,vy:0,
        vz:z-rise[i].z,walk:0,recover:0,fx:1,fy:0};
      return {t,q:A.nativePose(p,{motionId:jump.id,age:t,startZ:0},t).q};
    });
    const brace=(t,hip,turn,r,l)=>key(t,hip,turn,r,l,[6,-10,1],[-6,11,1]);
    return [ready(0),...takeoff,
      // Punch t18–23. The first four native samples are low enough to
      // catch a standing opponent before the arm folds back into the lift.
      key(15,[0,.4,16.2],[.19,.12,.29,-.13,-1],[10,5,21],[-8,12,25],[6,8,8],[-5,-7,5]),
      key(18,[1,2.7,15.7],[.52,.07,-.73,-.48,-2],[6,24,16],[-10,5,24],[6,11,10],[-5,-9,5]),
      key(20,[1,3.6,15.4],[.59,.01,-1.01,-.64,-2],[3,29,17],[-11,-1,24],[6,12,12],[-5,-10,5]),
      key(23,[1,3,15.3],[.5,-.09,-.96,-.58,-2],[3,27,18],[-12,-2,22],[5,10,13],[-6,-11,6]),
      key(27,[0,2.1,15.6],[.36,-.19,-.8,-.51,-1],[6,20,23],[-13,-4,18],[5,9,15],[-6,-10,8]),
      key(31,[0,1,15.7],[.21,-.22,-.48,-.36,-1],[9,12,25],[-12,-2,14],[6,9,16],[-6,-8,8]),
      key(35,[-1,.8,15.6],[.18,-.18,-.25,-.24,-1],[10,6,28],[-11,4,13],[7,9,17],[-5,-7,7]),
      key(40,[-1,0,16],[.11,-.09,-.09,-.14,-1],[10,10,31],[-10,9,20],[7,7,16],[-5,-4,7]),
      key(join,[-1,.2,16],[.04,.04,-.28,-.1,-1],[9,11,35],[-8,10,29],[6,3,13],[-5,6,9]),
      key(49,[0,.4,17.1],[-.13,.12,.16,.17,1],[8,3,41],[-9,1,40],[6,-6,10],[-6,9,13]),
      key(52,[0,1.4,17.5],[-.21,.03,.29,.18,2],[7,-6,43],[-8,-7,41],[6,-10,7],[-6,11,12]),
      key(55,[.6,1.5,16],[.23,-.06,.1,.13,-1],[7,12,41],[-7,8,39],[6,-12,5],[-6,12,9]),
      key(58,[0,1,14.9],[.71,-.1,-.19,.08,-2],[9,20,23],[-8,19,26],[6,-12,4],[-6,13,5]),
      key(61,[0,.4,12.6],[.97,.02,-.28,.19,-3],[9,12,9],[-8,14,12],[6,-11,2],[-6,12,2]),
      // Both feet pin at landing. The palms press the same spot as the
      // hips yield, then pry apart and pull sharply past opposite shoulders.
      brace(land,[0,.1,10.3],[1.03,.01,-.12,.22,-3],[9,6,4],[-9,7,5]),
      brace(66,[.5,-1,7.8],[1.14,.16,.09,.22,-4],[11,5,3],[-11,7,3.3]),
      brace(70,[1,-2,8.6],[.96,.2,.22,.35,-3],[13,4,7],[-11,9,8]),
      brace(74,[0,-2,9.4],[.91,.08,.3,.29,-3],[10,3,9],[-8,8,6]),
      brace(77,[0,-2.8,8],[1.1,-.08,.12,.21,-4],[6,6,4],[-5,6,3.4]),
      brace(79,[0,-3,7.5],[1.19,-.12,-.08,.09,-4],[4,6,2],[-4,5,2.5]),
      brace(hit,[0,-2.5,9],[.97,-.15,-.16,.04,-3],[8,9,6],[-7,4,6]),
      brace(82,[0,-1.2,12.5],[.45,-.13,-.45,-.17,-2],[12,16,19],[-13,-3,22]),
      brace(84,[0,-.8,15.1],[.05,-.02,-.58,-.2],[13,13,31],[-13,-8,30]),
      brace(87,[0,-1.5,15.7],[-.11,.14,-.47,-.1,1],[15,9,34],[-13,-8,33]),
      key(94,[.4,0,14.7],[.12,.05,-.14,.11],[12,4,24],[-11,5,26],[6,-8,2],[-6,11,1]),
      ready(106),ready(end)];
  }

  const clamp=u=>min(1,max(0,u));
  const envelope=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
  const covered=(s,o,p)=>s.sequence.live && s.map && A.street.trace(s,o,p,plan.contact);
  function clearLength(s,spot,x,y,d){
    const wall=covered(s,spot,add(spot,d*x,d*y));
    return wall?max(0,wall.distance-.25):d;
  }
  function chip(c,a,b,w,k,tone){
    if(k<.01)return;
    const x=b.x-a.x,y=b.y-a.y,s=w/(hypot(x,y)||1),p=between(a,b,.68);
    c.save();c.globalAlpha*=clamp(k);c.fillStyle=tone;
    c.beginPath();c.moveTo(a.x,a.y);c.lineTo(p.x-y*s,p.y+x*s);
    c.lineTo(b.x,b.y);c.lineTo(p.x+y*s*.56,p.y-x*s*.56);c.closePath();c.fill();c.restore();
  }

  // A short, neutral edge follows the actual fist on both a hit
  // and a miss. No electric cues can precede the final decision.
  function fist(c,p,q){
    const space=A.direction.space(p,q),dz=p.z-space.root().z;
    const hand=t=>add(A.performance.hand(space.root(t),{...q,t}),0,-dz);
    const k=envelope(q.t,15,18,21,25),b=A.performance.hand(p,q);
    for(let i=0;i<3;i++){
      const a=hand(q.t-5+i);
      chip(c,add(a,0,i*1.2),b,1.4-i*.42,k*(.45-i*.08),'#e4f8ff');
    }
  }

  function charge(c,p,q,o,front,k){
    for(const side of [1,-1]){
      const hand=A.performance.grip(p,q,side);
      if(hand.front!==front)continue;
      const seed=floor(q.t/5)+side*19;
      arc(c,hand.elbow,hand.palm,3.1,seed,q.t%5,k,side*3);
      arc(c,hand.palm,o,3.4,seed+31,q.t%5,k,-side*4);
      glow(c,hand.palm,11,8,k*.64);
    }
  }

  // A canted fan of street roots folds into the hands. The bright moving
  // knot accelerates inward, leaving gaps between the two incoming banks.
  const bearings=[-.15,.43,1.38,2.41,3.02,3.86,4.99,5.71];
  function intake(c,s,spot,o,front,t){
    const q=s.sequence,a=t-land;
    for(const [i,angle] of bearings.entries()){
      const seed=39+i*41,delay=rand(seed,1)*4,u=clamp((a-delay)/(11+rand(seed,2)*3));
      const x=cos(angle),y=sin(angle);
      if(!u || u===1 || front!==(y>.06))continue;
      const d=clearLength(s,spot,x,y,gather.radius*(.82+.18*rand(seed,3)));
      if(d<12)continue;
      const start=add(spot,d*x,d*y);
      const nodes=[],head=min(1,.21+1.34*u),tail=u*u;
      for(let n=0;n<=12;n++){
        const f=n/12,v=tail+(head-tail)*f,b=sin(PI*v);
        const bend=b*((i%3===0?-13:9)+8*(rand(seed,n,5)-.5));
        const p=add(between(start,o,v),-y*bend,x*bend-b*(3+i%4*2.7));
        p.r=sin(PI*f)**.6*(.43+1.06*f*f);
        nodes.push(p);
      }
      const k=envelope(u,0,.14,.68,1);
      channel(c,nodes,3.1+(i%3)*1.3,seed,u*9,k);
      glow(c,nodes[10],8,5,k*.65);
      chip(c,nodes[6],nodes[12],1.35,k,'#ffecff');
    }
    if(!front)return;
    // The solver reports attraction separately from confirmed damage.
    for(const [i,target] of (q.gather?.targets??[]).entries()){
      const r=target.x<o.x?-1:1,seed=23*i+floor(a/4);
      const hip=add(target,4*r,-12+1.4*sin(a*1.9+i));
      arc(c,hip,o,2.2,seed,a%4,.36+.5*target.strength,6*r);
    }
  }

  // The narrow leader strikes the outer feet of the hit disc immediately.
  // On decay the very same roots cool from white-violet into split scars.
  const roots=[-.24,.31,1.15,1.91,2.91,3.48,4.43,5.34];
  function ground(c,s,spot,age,front){
    const core=add(spot,0,-3);
    // The contact trace limits the centerline. Clip its width and forks
    // at a map edge too, without flattening the airborne discharge.
    const b=s.sequence.live && s.map?.bounds;
    const edge=b && min(spot.x-b.x,b.x+b.w-spot.x,spot.y-b.y,b.y+b.h-spot.y)<zone.reach+14;
    if(edge){c.save();c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();}
    for(const [i,theta] of roots.entries()){
      const x=cos(theta),y=sin(theta),seed=i*19+7;
      if(front!==(y>.03))continue;
      const distance=clearLength(s,spot,x,y,zone.reach);
      if(distance<6)continue;
      const tip=add(spot,x*distance,y*distance);
      const delay=2+i%4;
      arc(c,core,tip,5.2+i%3,seed,age,1-ramp(age,2,10),i%2?-3:3,ramp(age,4,11));
      if(age<delay || distance<16)continue;
      const k=1-ramp(age,12+i,40+i*.45);
      const neck=add(tip,-x*12,-y*12);
      c.save();c.globalCompositeOperation='source-over';
      chip(c,neck,tip,2.8,k*.8,'#231633');c.restore();
      glow(c,tip,13,5,k*.42);
      const fork=add(neck,-y*6+x*6,x*6+y*6);
      arc(c,neck,tip,3.8,seed+51,age-delay,k,1,ramp(age,7,26));
      arc(c,neck,fork,2.8,seed+41,age-delay,k,-1,ramp(age,9,21));
    }
    if(edge)c.restore();
  }

  // Asymmetric rising channels wrap an empty eye above the low point,
  // clearing the face. Successive sections open from the bottom up. The
  // upper barb hangs a beat after the foot has ceased to carry current.
  const prongs=[
    [[0,3],[5,9],[15,13],[12,22],[23,31],[18,36],[9,44],[17,49],[12,57],[14,66]],
    [[0,3],[-9,6],[-13,14],[-21,19],[-17,28],[-24,35],[-13,38],[-9,50],[-4,53]],
    [[1,2],[11,6],[20,12],[28,13],[25,20],[30,27],[28,36]],
    [[-1,2],[-7,7],[-21,7],[-27,13],[-24,21],[-32,26]]
  ];
  function lift(c,s,spot,a,front){
    const sign=(s.sequence.dx??1)<0?-1:1;
    if(!front){
      glow(c,add(spot,0,-17),49,46,.94*(1-ramp(a,1,15)));
      glow(c,add(spot,0,-4),31,12,1-ramp(a,0,6));
    }
    for(const [i,path] of prongs.entries()){
      if(front!==(i>=2))continue;
      const b=a-(i%2),k=1-ramp(b,6,18-i);
      if(b<0 || k<=0)continue;
      const extent=path.reduce((x,[u])=>Math.abs(u)>Math.abs(x)?u:x,0);
      if(covered(s,spot,add(spot,extent*sign,0)))continue;
      const n=path.length-1,head=min(1,1-2**(-1.18*(b+1))+.04),tail=ramp(b,4,17-i)*.85;
      const point=u=>{
        const d=u*n,j=min(floor(d),n-1),f=d-j;
        const [x,y]=path[j],[tx,ty]=path[j+1];
        return add(spot,(x+(tx-x)*f)*sign,-y-(ty-y)*f);
      };
      const nodes=[];
      for(let j=0;j<=n+1;j++){
        const v=j/(n+1),u=tail+(head-tail)*v;
        const p=point(u);
        p.r=min(1,(1-v)*5.2)*(.77+.44*sin(u*10+i))*(1-.38*u);
        nodes.push(p);
      }
      channel(c,nodes,[15,11,7,5][i],i*18+41,b,k,ramp(b,6,17-i));
      if(i<2 && b<11){
        const toe=point(head*.52),end=add(toe,(i?-11:9)*sign,-11-b*.6);
        arc(c,toe,end,4.3,77+i,b,k,i?-4:4,ramp(b,4,11));
        const p=point(head*.84);
        glow(c,p,9,11,.62*k);
      }
      if(b<4)chip(c,nodes[0],nodes.at(-1),3.6,1-ramp(b,0,4),'#fff5ff');
    }
  }

  function shock(c,s,spot,front){
    const q=s.sequence;
    for(const target of s.targets){
      const record=q.live?q.hits?.find(h=>h.targetId===target.id):{at:hit,x:target.x,y:target.y,z:0};
      if(!record || target.tags?.['tag:invulnerable'])continue;
      const age=q.t-record.at;
      if(age<0 || age>=24)continue;
      const p=A.projected(target),k=1-ramp(age,7,24),b=add(p,0,-p.z-14);
      const sign=p.x>=spot.x?1:-1,seed=floor(age/5)+sign*37;
      if(!front){
        glow(c,b,18,26,.62*k);
        arc(c,add(record,0,-2-(record.z??0)),b,5.2,seed,age,k,8*sign,ramp(age,6,18));
      }else{
        arc(c,add(b,-sign*5,9),add(b,5*sign,-12),3.7,seed+9,age%5,k,-8*sign);
        chip(c,add(b,-5*sign,7),add(b,10*sign,-12),2.4,k,'#ffecff');
      }
    }
  }

  // Six finite chips. Each tumbles back to its own contact scar, sending
  // one last short current into the road as the player walks away.
  function embers(c,s,spot,a,front){
    for(let i=0;i<6;i++){
      const seed=21*i+3,theta=roots[i+1],x=cos(theta),y=sin(theta);
      const age=a-3-i%4,life=14+rand(seed,1)*13;
      if(age<0 || age>life+9 || front!==(y>.1))continue;
      const u=clamp(age/life),dist=19+rand(seed,2)*14,foot=add(spot,x*dist,y*dist);
      if(covered(s,spot,foot))continue;
      const at=v=>add(spot,x*dist*(.39+.61*v),y*dist*(.39+.61*v)-v*(1-v)*(54+rand(seed,3)*39));
      const p=at(u),k=1-ramp(age,life-1,life+9);
      if(u<1){
        chip(c,at(max(0,u-.17)),p,1.3,k,'#b783ff');
        const d=u*8+seed;
        c.save();c.globalCompositeOperation='source-over';
        chip(c,add(p,-cos(d)*3,-sin(d)*3),add(p,cos(d)*3,sin(d)*3),1.65,k,'#382a58');
        chip(c,p,add(p,cos(d)*3,sin(d)*3),.85,k,'#fbdfff');c.restore();
      }else arc(c,p,add(p,-6*x,-6*y),2.5,seed,age-life,k,2);
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t,a=t-hit;
    if(t<join){
      if(front && on('fist') && t>15 && t<25)fist(c,p,q);
      return;
    }
    if(q.live && !q.committed)return;
    const {spot,blocked}=mark(p,s,zone);
    const pinch=ramp(t,71,79),load=ramp(t,join,52);
    let o=add(spot,0,-4-2*ramp(t,land,70)+3*pinch);
    if(t<land){
      const {rh,lh}=A.performance.joints(p,q);
      // Roll the charge over the knuckles at the crown, then lead the
      // descending hands by its radius. Leave daylight across the brow.
      const high=envelope(t,44,49,54,58),ahead=3*(1-ramp(t,47,50))+5*envelope(t,53,56,58,61);
      const crown=add(between(rh,lh,.5),ahead*(q.dx??1),.53*ahead*(q.dy??0)-8*high);
      o=between(crown,o,ramp(t,61,land));
    }
    const radius=(3+5*load-.8*ramp(t,58,65)+1.2*ramp(t,66,71))*(1-.8*pinch);
    c.save();c.globalCompositeOperation='lighter';
    if(on('light')){
      const k=load*(1-(blocked?ramp(t,land,land+6):ramp(a,2,22)));
      if(front)spill(c,p,q,o,k*.81*(1-ramp(a,1,6)));
      else lightRoad(c,spot,13+14*load-10*pinch+21*ramp(a,-1,2),k,q.detached?null:p);
    }
    if(t<hit && on('wrist'))charge(c,p,q,o,front,envelope(t,join-1,52,75,80));
    if(t<hit && on('kernel'))sphere(c,o,radius,t+pinch*11,ramp(t,join-1,49),front);
    if(!blocked){
      if(t>=land && t<hit && on('intake'))intake(c,s,spot,o,front,t);
      if(a>=0){
        if(on('foot'))ground(c,s,spot,a,front);
        if(a<19 && on('lift'))lift(c,s,spot,a,front);
        if(a<27 && on('shock'))shock(c,s,spot,front);
        if(on('embers'))embers(c,s,spot,a,front);
      }
    }
    c.restore();
  }
})();
