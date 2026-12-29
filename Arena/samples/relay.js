// E-07 K3 · BODY-001 · M-0004 rush / M-0006 punch / M-0023 bolt.
// Keep thunder.js / seed's one-handed piercing cast. Spend its long reach
// on two inside turns through staggered ranks. A single's straight lane
// still wins down an alley. The turns leave diagonal pockets open. A later
// movement branch could spend the second turn on an escape to that flank.
// stormorb.js / lightning supplies the approved tapered current and spill.
//
// Written references inspected. All motion and effects are drawn locally.
// https://playvalorant.com/en-us/agents/neon/
// https://www.warframe.com/en/game/warframes/volt
// Compare Relay Bolt's fixed surface response with Shock's victim chain.
// Fix each bend in the street, even on a miss. Only contacts light a body.
// https://nhssca.us/utilizing-medicine-ball-throws-for-rotational-power-development/
// Andrew Rafferty, bilateral parallel throw. The rear hip unwinds ahead
// of the hand against a braced lead foot. Carry the punch into that load.
// https://sunandmoonstudios.co.uk/animating-electricity/
// Electric Strike and Pulsating Electricity. Keep one legible path, run
// a bright mass down it, then break up the same edges behind the point.
// https://realtimevfx.com/t/lightning-vfx-wip/3936
// jqarlsson's spark pass. Separate quick cuts from heavy falling chips.
// The main current owns the contrast, with no smoke or area flash.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,sin,cos,hypot,floor,PI,exp}=Math;
  const id='relay',join=34,contact=47,release=67,end=106;
  const rush=A.motionById('motion.rush'),punch=A.motionById('motion.punch');

  // Forward, lateral, active radius and height of the luminous spine.
  // The short second sample keeps a fast crossing between two discs live.
  // The tip dips to the pavement at each reversal and at the last arrest.
  const path=[
    [23,  0,10,18],[34, -4, 9,19],[43,-11, 9,17],[49,-21,10,14],
    [55,-29,10, 8],[62,-32,12, 3],[66,-28,11, 9],[69,-21,10,13],
    [73,-11, 9,14],[78,  0, 9,13],[84, 13, 9,12],[91, 24,10, 8],
    [99, 31,12, 3],[105,29,11, 9],[111,23,10,15],[119,16, 9,18],
    [128, 7, 9,12],[137, 0,11, 3]
  ];
  const last=path.length-1,turns=[5,12,last];
  const zones=path.map(([along,side,reach],i)=>({
    shape:'disc',group:1,anchor:contact,along,side,reach,
    at:contact+i,until:i===last ? release-1 : contact+i+1
  }));
  const plan={id,element:'E-07',tier:3,delivery:'strike',path:['dash','attack','thunderseed'],
    aim:'manual',commit:join,contact:{strike:'bolt',at:contact,cover:'solid',zones},
    stops:[['dash'],['dash','attack']],focusAfter:2,release,tail:end};
  const start=328,plant=start+rush.distance+punch.distance;
  // Rush and the six live punch samples keep their native timing. The
  // street rebases this finish on the resolved position after contact.
  const study={
    inputs:[[1,'位移',0],[2,'攻击',20],[3,'贯星雷梭',join]],decisionSpan:[25,join],
    join,contact,peak:59,hold:1,recoverAt:release,fade:78,end,
    strike:plan.contact.strike,tint:'#dcb7ff',dust:[],
    response:{push:17,span:21,lift:12,hang:25},
    beats:[[0,'沉肩'],[5,'横冲'],[20,'落步'],[25,'直拳抢身'],[join,'收拳引电'],
      [40,'侧身压雷'],[44,'拧腰送肘'],[contact,'贴腕出梭'],[52,'折向外侧'],
      [56,'横穿中路'],[59,'内侧触地'],[64,'梭尖入地'],[release,'松肩撤步'],
      [76,'断电'],[89,'电屑落地'],[end,'收势']],
    x:[...Array.from({length:31},(_,i)=>[i,start+(i<20?A.motionSample(rush,i).distance:
        rush.distance+A.motionSample(punch,i-19).distance)]),
      [join,plant],[38,plant-1.5,-.45],[40,plant-2],[43,plant-.5,1],
      [45,plant+2,1.6],[contact,plant+5,.75],[50,plant+6],[54,plant+5.5],
      [59,plant+4],[64,plant+3],[release,plant+3],[end,plant+3]],
    z:[[0,0],[end,0]]
  };
  A.arts[id]={
    id,title:'折雷穿行',tier:3,element:plan.element,kind:'combo',ready:1798499700013,
    source:'Arena/samples/relay.js',
    idea:'横冲接直拳，收肘时把脚下紫电拧成一梭。贴腕甩出去，雷梭两次点地折向，穿过错开站位的前后两排。最后一折扎回正前方。',
    scale:'三阶 · 对准两排人之间出手。雷梭折向两侧，射程比直掷短，弯道内侧留有空当。每人只挨一次电击，梭尖钉地就能走。',
    poseNote:'右脚刹住，直拳探出。屈膝沉胯，把右肘收至腰后，左掌前探。后脚一蹬，腰先转，手腕贴着前臂甩平。两次扣腕带出折角。',
    inputSources:[{key:1,branch:'rush',detail:'沉肩横冲，抢到两排人之间'},
      {key:2,branch:'punch',detail:'踏住前脚出拳，收肘转胯'},
      {key:3,ability:'thunderseed',detail:'侧掷雷梭，接连穿过两侧的对手'}],
    plan,study,poses,draw,
    layers:[
      {id:'needle',name:'折行雷梭',at:58},{id:'brace',name:'蹬地引雷',at:39},
      {id:'spindle',name:'压腕束电',at:43},{id:'silk',name:'梭尾游丝',at:61},
      {id:'bite',name:'折角触地',at:60},{id:'shock',name:'触身跳电',at:52},
      {id:'debris',name:'电屑弹落',at:71},{id:'light',name:'电光掠身',at:46}
    ]
  };

  function poses({key,ready,push,pass}){
    const x=t=>study.x.find(([at])=>at===t)[1];
    // The lead ankle stays at the same street coordinate from the first
    // punch sample to the end of the load. The rear heel lifts on the drive.
    const lead=t=>[4,plant+7-x(t),1];
    const brace=(t,hip,aim,r,l,h=1)=>key(t,hip,aim,r,l,lead(t),[-5,plant-8-x(t)+.77*(h-1),h]);
    return [ready(0),key(4,[0,-2,11.5],[.52,.08,.54,.31,-2],[10,-4,15],[-5,11,23]),
      push(6),pass(10),
      key(14,[0,3,14.1],[.7,.03,-.65,-.42,-3],[5,15,16],[-9,-7,18],[4,9,5],[-5,-12,6]),
      key(18,[0,4,13.3],[.55,-.03,-.89,-.64,-2],[3,14,18],[-9,-5,16],[4,15,2],[-6,-10,3]),
      key(20,[0,4,12.7],[.5,.03,-1,-.55,-2],[3,11,19],[-9,-2,18],lead(20),[-5,-10,1]),
      key(23,[1,1,12.4],[.28,.11,.03,-.21,-1],[10,3,20],[-5,13,25],lead(23),[-5,-11,1]),
      key(25,[.3,4,14.1],[.4,.01,-.9,-.53,-1],[3,29,24],[-8,5,24],lead(25),[-5,-12,2]),
      key(28,[0,4.2,14.8],[.43,-.04,-1.05,-.58,-2],[2,30,24],[-9,0,20],lead(28),[-5,-14,4]),
      key(30,[0,3.1,13.7],[.36,.01,-.82,-.43,-1],[5,26,23],[-9,2,20],lead(30),[-5,-13,4]),
      brace(join,[1,.6,12.8],[.33,.13,-.24,.11,-1],[11,13,21],[-8,10,24]),
      brace(38,[1,-1.6,11],[.45,.2,.54,.45,-1],[13,0,17],[-6,17,23]),
      brace(40,[2,-2.8,9.3],[.54,.24,1.09,.45,-2],[10,-8,12],[-4,20,20]),
      brace(43,[1,-1.4,10.5],[.45,.15,.97,-.1,-1],[12,-6,14],[-4,19,24],2),
      brace(45,[0,2,11.7],[.42,-.04,.22,-.47,-2],[16,9,15],[-9,10,25],3),
      key(contact,[0,4,12.7],[.55,-.14,-.86,-.61,-2],[3,21,19],[-10,-4,23],
        [4,8,4],[-5,-11,4]),
      key(50,[0,4,11.6],[.63,-.12,-1.13,-.74,-2],[-2,24,18],[-10,-8,21],
        [4,13,1],[-5,-11,4]),
      key(54,[1,2,11],[.43,.05,-.62,-.5,-2],[6,21,11],[-11,0,24],
        [4,13.5,1],[-5,-11.5,3]),
      key(59,[-1,.3,12],[.27,.11,-.13,-.16,-1],[13,13,24],[-7,8,26],
        [4,15,1],[-5,-11,2]),
      key(64,[0,1.8,10.8],[.55,.02,-.6,-.34,-2],[6,23,9],[-9,3,24],
        [4,16,1],[-5,-10,1]),
      key(release,[0,1,11.8],[.46,.04,-.43,-.29,-1],[8,18,12],[-8,6,24],
        [4,16,1],[-5,-10,1]),
      key(74,[0,0,14.3],[.2,.09,.16,.14],[9,7,19],[-7,11,25],[5,11,5],[-5,-10,1]),
      key(82,[0,0,16],[.11,.03,.27,.19],[8,4,21],[-7,11,24],[5,-4,1],[-5,4,4]),
      ready(90)];
  }

  // Project each independently occluded position just as zoneStrike does.
  // A blocked section interrupts both ribbons. A later exposed station can
  // still light, with no connecting stroke through the face of a wall.
  function stage(p,s,F){
    const q=s.sequence,{t,dx=1,dy=0}=q;
    const root=A.direction.space(p,q).root(min(t,contact));
    const blocked=(a,b)=>q.live && s.map && A.street.trace(s,a,b,plan.contact);
    const age=t-contact,index=min(last,floor(age));
    const hand=A.performance.grip(age<0?p:root,age<0?q:{id,t:contact,dx,dy});
    const tip=hand.palm,nodes=[];
    for(let i=0;i<=index;i++){
      const [x,y,r,h]=path[i],ground=F.add(root,x*dx-y*dy,x*dy+y*dx);
      const wall=blocked(root,ground),prev=nodes[i-1];
      const link=!wall && (!prev || !prev.wall && !blocked(prev.ground,ground));
      const pos=F.add(ground,0,-h),from=i===0?tip:prev.pos;
      nodes.push({i,r,ground,wall,link,pos,from,a:age-i});
    }
    return {q,t,dx,dy,root,age,index,hand,tip,nodes,head:nodes[index]};
  }

  // The current climbs from the post leg and tightens into a short spindle
  // over the knuckles. The two strands trade depth as the shoulder opens.
  function load(c,p,V,front,on,F){
    const {t,q,hand,tip,age}=V,{channel,arc,add,between,glow,ramp}=F;
    if(q.detached || age>6)return;
    const a=t-join,k=ramp(a,-1,4)*(1-ramp(age,-2,6));
    if(on('brace')){
      // The launched tip keeps its world position. Residual current on
      // the bracing arm follows the recovering elbow instead.
      const j=A.performance.joints(p,q),arm=age>0?A.performance.grip(p,q):hand;
      if(!front){
        const ankle=j.lf,heel=add(ankle,-14*V.dx,1-14*V.dy);
        const stream=[heel,add(ankle,-7*V.dx,-4),ankle,add(j.pelvis,-3,-1),
          j.pelvis,add(j.chest,2,2),arm.elbow,arm.palm];
        channel(c,stream,6.7,53,a,k,ramp(age,-3,6));
        arc(c,j.rf,j.pelvis,3.4,78,a,k*.9,5);
        glow(c,ankle,16,5,k*.95);
      }
      if(front===arm.front){
        arc(c,arm.elbow,arm.palm,4.9,103+floor(a/4),a,k,-3);
        arc(c,j.lh,arm.palm,2.9,42,a,k*.94,6,ramp(age,-6,1));
      }
    }
    if(!on('spindle'))return;
    const gather=ramp(a,1,6),pinch=ramp(a,6,12),power=gather*(1-ramp(age,-1,4));
    const spine=between(hand.elbow,tip,.78),length=8+6*pinch;
    // Unwrap the forearm around the launch heading before squeezing the
    // spindle into line. A left-facing hand can straddle the angle seam.
    const aim=Math.atan2(V.dy,V.dx),delta=hand.angle-aim;
    const angle=aim+Math.atan2(sin(delta),cos(delta))*(1-pinch);
    const ux=cos(angle),uy=sin(angle);
    for(const sign of [-1,1]){
      const twist=a*.49+sign*1.3;
      if(front!==(cos(twist)>0))continue;
      const ribs=Array.from({length:9},(_,i)=>{
        const u=i/8,d=(2*u-1)*length;
        const w=sin(PI*u)*(8.6-6.1*pinch)*sin(twist+u*3.7);
        return add(spine,d*ux-w*uy,d*uy+w*ux);
      });
      channel(c,ribs,4.2,82+sign,a,power);
    }
    if(front){
      const back=add(spine,-ux*length,-uy*length),point=add(spine,ux*length,uy*length);
      channel(c,[back,between(back,point,.34),spine,between(back,point,.82),point],
        6.6,111,a,power*pinch);
      glow(c,spine,17+9*pinch,13-5*pinch,power,angle);
    }
  }

  // One edge of each segment stays taut. Its other edge folds twice.
  // Flow and erosion change on this persistent silhouette, preserving the
  // visible handedness of both bends while the point is still travelling.
  function needle(c,V,front,F){
    const {channel,add,glow,between,ramp,rand}=F;
    for(const n of V.nodes){
      const {i,link,from,pos,ground,r,a}=n;
      if(n.wall || a>18)continue;
      const d=hypot(pos.x-from.x,pos.y-from.y)||1;
      const ux=(pos.x-from.x)/d,uy=(pos.y-from.y)/d;
      const fade=ramp(a,2,17),live=a<(i===last?3:2);
      if(link && front===(live || pos.y>=from.y)){
        const skew=1.8+rand(i,39)*3.1;
        const bend=(v,w)=>add(between(from,pos,v),-uy*w,ux*w);
        const body=[from,bend(.27,skew*.6),bend(.48,-skew),bend(.68,skew*.15),pos];
        const hot=live?1:.59*(1-fade);
        channel(c,body,live?8.6:5.1,713+i,a,hot,fade,.92-fade*.66);
      }
      if(!live || !front)continue;
      const width=r*(i===V.index ? .66 : .4);
      const at=(l,w)=>add(pos,ux*l-uy*w,uy*l+ux*w);
      const tip=at(r*.76,0),rear=at(-r*1.26,0);
      const coast=at(-6,-width*.48);
      channel(c,[rear,coast,at(-2,width*.17),pos,tip],width*1.37,811+i,a,.98);
      channel(c,[at(-r,.35*width),at(-4,.81*width),at(2,width*.51),tip],
        width*.52,914+i,a,.95);
      glow(c,pos,1.8*r,1.18*r,.8,Math.atan2(uy,ux));
      // The bright contact moves along the street while the shank arcs
      // in height. End-on views always have a visible point on the floor.
      F.arc(c,pos,ground,3,210+i,a,.73,(i%2?1:-1)*2.6);
      glow(c,ground,r*1.37,r*.62,.64);
    }
  }

  function trailing(c,V,front,F){
    const {ramp,add,between,channel,rand}=F;
    for(const n of V.nodes){
      const {i,a,pos,from,link}=n;
      if(!link || a<2 || a>23 || front!==(i>=6 && i<=12))continue;
      const peel=ramp(a,2,15),burn=ramp(a,5,23);
      const side=i>4 && i<=12?1:-1;
      const edge=(p,d)=>add(p,V.dy*side*d,-V.dx*side*d-2.2*peel);
      const tail=[edge(from,3+peel*6),edge(between(from,pos,.44),4+rand(i)*6+peel*4),
        edge(between(from,pos,.71),2+peel*4),edge(pos,3+peel*6)];
      channel(c,tail,2.8,347+i,a,.66*(1-burn),burn,.65);
    }
  }

  // Only the three actual low points scar the ground. Each has its own
  // incoming direction, skew, lift and airborne debris. Residue stays at
  // the recorded station even after the player turns away.
  function groundPass(c,V,front,on,F){
    const {add,arc,channel,glow,rand,ramp}=F;
    for(const i of turns){
      const n=V.nodes[i];
      if(!n || n.wall || n.a>=42)continue;
      const {a,ground:g}=n,d=i===5?-1:i===12?1:0;
      const to=(x,y,z=0)=>add(g,x*V.dx-y*V.dy,x*V.dy+y*V.dx-z);
      const k=1-ramp(a,2,15),scar=1-ramp(a,12,41);
      if(on('bite')){
        if(!front){
          const fissure=[to(-9,-d*4),to(-4,1-d*4),to(-2,-1),g,to(5,d*2),to(8,d*6)];
          c.save();c.globalAlpha*=.61*scar;c.fillStyle='#220e43';c.beginPath();
          for(const p of fissure)c.lineTo(p.x,p.y);
          for(const p of [to(5,4+d*2),to(0,3),to(-4,3-d*4)])c.lineTo(p.x,p.y);
          c.closePath();c.fill();c.restore();
          channel(c,fissure,3.2,673+i,a,scar*.85,1-scar,.52);
          glow(c,g,19,9,k);
        }
        if(front && k>.01){
          const l=i===last?28:18+i*.3,u=1-exp(-.6*(a+1));
          const p=to(-5*u,d*3,l*u),q=to(3,-4*d,l*.56*u);
          channel(c,[g,to(2,d*2,4),to(-4,d*4,10*u),q,p],6.9,905+i,a,k,1-k);
          arc(c,g,to(8,-7*d,5*u),3.8,113+i,a,k,4);
        }
      }
      if(!on('debris'))continue;
      for(let j=0;j<6;j++){
        const fast=j<2;
        if(front!==(j%2===0))continue;
        const b=a-j*.85,life=fast?6:17+rand(i,j)*14;
        if(b<0 || b>=life)continue;
        const x=(rand(i,j,1)-.46)*(fast?4.7:2.2),y=(rand(i,j,2)-.5)*2.1+d*.39;
        const flight=t=>{
          t=max(0,t);
          const run=fast?t:(1-exp(-.082*t))/.082;
          return to(x*run,y*run,fast?3.1*t:(1.4+2*rand(i,j,3))*t*(1-t/life));
        };
        const p=flight(b),u=flight(b-2.6),v=flight(b-1);
        channel(c,[u,v,p],fast?2.4:3.3,125+i+j,b,1-ramp(b,life*.37,life));
        glow(c,p,3.2,2.8,(1-b/life)*.68);
      }
    }
  }

  function shocked(c,s,V,front,F){
    const {q,t}=V,{arc,add,ramp,glow}=F;
    const hits=q.live?q.hits??[]:[{at:contact,x:458,y:232,z:0,targetId:s.targets[0]?.id}];
    for(const h of hits){
      const a=t-h.at;
      if(a<0 || a>=19)continue;
      const target=s.targets.find(b=>b.id===h.targetId);
      if(!target || target.tags?.['tag:invulnerable'])continue;
      const b=A.projected(target),k=1-ramp(a,4,19),side=V.dx<0?-1:1;
      if(!front){
        glow(c,add(h,0,-12-h.z),22,17,k*(1-ramp(a,0,9)));
        continue;
      }
      const seed=300+floor(a/4),rib=add(b,8*side,-17-b.z);
      arc(c,add(b,-7*side,-24-b.z),rib,4.3,seed,a,k,-6);
      arc(c,rib,add(b,-3*side,-1-b.z),3.5,seed+31,a,k,6);
      if(a<10)arc(c,add(b,-3*side,-1-b.z),h,3,seed+17,a,k,-5);
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(t<join || t>=end || q.idle || q.guard || q.live && !q.committed)return;
    const F=A.arts.stormorb.lightning,V=stage(p,s,F),{age,head}=V;
    if(on('light')){
      const k=F.ramp(t,join,41)*(1-F.ramp(age,-1,8));
      if(front && !q.detached)F.spill(c,p,q,V.tip,k*.82);
      if(!front && k>.01)F.lightRoad(c,V.root,20,k,q.detached?null:p);
      if(!front && head && !head.wall)F.lightRoad(c,head.ground,19,.78*(1-F.ramp(head.a,2,8)));
    }
    if(on('brace') || on('spindle'))load(c,p,V,front,on,F);
    if(age<0)return;
    if(on('silk'))trailing(c,V,front,F);
    if(on('needle'))needle(c,V,front,F);
    if(on('bite') || on('debris'))groundPass(c,V,front,on,F);
    if(on('shock'))shocked(c,s,V,front,F);
  }
})();
