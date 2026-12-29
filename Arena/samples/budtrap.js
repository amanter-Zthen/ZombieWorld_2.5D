// 伏苞合棘 · E-02 K3 · BODY-001 M-0009 → M-0007 → 缠藤.
// Keep briar.js's planted palm and oblique tightening. Here the kick
// buys a choice of where to land. Spring clear of a compact crowd and
// close one calyx on it. Trade the single's long hold for packing several
// attackers together. A later sweep could spend the space thus won.
//
// Reference reading, including descriptions of motion plates. No video
// timing, external assets or additional simulation. All drawing is local.
// Blizzard, Caltrops, and Digital Extremes, Larva
// https://eu.diablo3.blizzard.com/en-us/class/demon-hunter/active/caltrops
// https://www.warframe.com/en/game/warframes/nidus
// Compare waiting for a pursuer with actively gathering a group. Our
// mechanism always closes on the same beat, even on an empty street.
// Forterre et al., Fig. 1a,c–e, slow loading and rapid curvature reversal
// https://yoelforterre.wordpress.com/wp-content/uploads/2016/09/naturevft05.pdf
// Let the outer ribs bow before their two rows of teeth cross. The
// fictional plant drops its sepals after one bite instead of digesting.
// Ray Della Calce, Structure / Animation, runner-driven leaf age
// https://80.lv/articles/growing-ivy-vfx-breakdown
// Diana Burgos, Garden World, birth intersections
// https://miaurasaki.artstation.com/blog/VW4K/garden-world-personal-vfx-breakdown
// Start each leaf as its node emerges. Transfer ownership from the
// hand to the road only at the palm plant. Omit ambient flower spray.
// Parkour Basics: A Compendium, p. 5, hand push before the feet pass
// https://motricidadehumana.org/wp-content/uploads/2015/08/51-2006_parkourcompendium.pdf
// Reverse the departure direction and let the trailing boot catch first.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,hypot,sqrt,abs,sin,cos,PI}=Math;
  const unit=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
  const ramp=(t,a,b)=>unit((t-a)/(b-a));
  function ease(t,a,b){const u=ramp(t,a,b);return u*u*(3-2*u);}
  const add=(a,x,y)=>({x:a.x+x,y:a.y+y});
  const blend=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});

  const id='budtrap',attack=13,commit=46,plant=67,bite=100,release=103,end=155;
  const gather={from:84,radius:48,speed:3.65};
  const zone={shape:'disc',anchor:plant,along:16,side:5,reach:21,at:bite,until:release-1,group:1};
  const plan={id,element:'E-02',tier:3,path:['jump','attack','briarbind'],delivery:'strike',
    aim:'manual',steer:true,stops:[{actions:['jump'],steer:true},{actions:['jump','attack'],steer:true}],
    focusAfter:2,commit,contact:{strike:'slam',at:bite,cover:'solid',zones:[zone]},release,tail:end};
  // The ordinary jump, including the airborne kick, remains steerable up
  // to commitment. Rehearse with forward held. In the street every delta
  // below starts at the live corrected position. The plant stays there
  // through the 39 px recoil, even when a wall cuts that stride short.
  const jump=A.motionById('motion.jump'),start=373,land=442,back=land-39;
  const rise=Array.from({length:commit+1},(_,t)=>A.motionSample(jump,t));
  const study={
    inputs:[[1,'跳跃',0],[2,'攻击',attack],[3,'缠藤',commit]],decisionSpan:[36,commit],
    join:commit,contact:bite,peak:102,hold:0,fade:119,recoverAt:release,end,
    strike:plan.contact.strike,response:{push:1.5,span:17,lift:8,hang:25},gather,
    tint:'#e3fa89',dust:[],
    beats:[[0,'屈腿起跳'],[attack,'提膝转胯'],[21,'凌空前蹬'],[29,'回收膝尖'],
      [36,'收肘选落点'],[commit,'扣指含苞'],[54,'翻掌向下'],[62,'探脚俯冲'],
      [plant,'掌心落种'],[72,'分根破壳'],[76,'蹬地后跃'],[gather.from,'卷须回牵'],
      [94,'后脚接地'],[97,'叶脊内翻'],[bite,'合棘咬紧'],[release,'松肩回防'],
      [113,'苞衣折落'],[129,'余根伏地'],[end,'落叶归静']],
    x:[...rise.map(({distance},t)=>[t,start+distance,t<=jump.wind?0:jump.distance/jump.active]),
      [56,431.6,1.21],[63,439.8,.91],[66,land],[72,land],[76,437.6,-1.97],
      [86,418.5,-1.94],[94,404.4,-1.45],[97,back],[end,back]],
    z:[...rise.map(({z},t)=>[t,z,t<jump.wind?0:4*jump.height/jump.active*(1-2*(t-jump.wind)/jump.active)]),
      [51,50.6,-.34],[57,42.1,-2.72],[62,22.3,-5.08],[66,0,-5.98],[67,0],
      [75,0],[76,2.2,2.04],[85,10.8],[93,2.22,-1.99],[94,0,-2.24],[95,0],[end,0]]
  };
  A.arts[id]={
    id,title:'伏苞合棘',tier:3,kind:'combo',element:plan.element,ready:1798499700001,
    source:'Arena/samples/budtrap.js',plan,study,poses,draw,
    inputSources:[
      {key:1,branch:'jump',detail:'起跳时带方向，靠近敌群'},
      {key:2,branch:'kick',detail:'凌空蹬开迎面来敌，收腿时还能转向'},
      {key:3,ability:'briarbind',detail:'落掌埋苞，借力后跃，卷须把近敌拽向苞心'}
    ],
    idea:'朝人群边上跳，空中蹬出一脚。看准空隙，落掌种下一枚棘苞，蹬地向后弹开。伏地的卷须把周围的敌人往里拽，两片棘叶随即合咬。',
    scale:'木系三阶 · 缠藤能长久缚住一人，这一式把几个人拉到一处，方便接上追击。棘苞只在原地合一次，留在叶尖外就能躲开。',
    poseNote:'收腿时选定落点，第三键按下后向前俯冲。棘苞留在右掌按过的地方，后跃遇墙会缩短。棘叶合拢就能接招。',
    layers:[
      {id:'budtrap-jaws',name:'对叶合棘',at:98},
      {id:'budtrap-palm',name:'掌心藏苞',at:55},
      {id:'budtrap-bed',name:'破壳扎根',at:74},
      {id:'budtrap-vines',name:'伏藤展叶',at:84},
      {id:'budtrap-tug',name:'卷须回牵',at:92},
      {id:'budtrap-bite',name:'交齿绞击',at:103},
      {id:'budtrap-shed',name:'脱萼飘零',at:128}
    ]
  };

  function poses({ready,key}){
    const jumpKeys=rise.slice(1,attack+1).map(({distance,z},i)=>{
      const t=i+1,p={x:start+distance,y:232,z,vx:distance-rise[i].distance,vy:0,
        vz:z-rise[i].z,walk:0,fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:jump.id,age:t,startZ:0},t).q};
    });
    // Right hand and forward ankle stay on their marks during compression.
    const crouch=(t,p,r,l)=>key(t,p,r,[5,16,2.1],l,[5,-9,1],[-5,10,1]);
    const catchStep=(t,p,r,h,l)=>key(t,p,r,h,l,[5,-7,1],[-5,8,1]);
    return [ready(0),...jumpKeys,
      key(16,[1,.4,16],[.18,.13,.61,-.17,-1],[9,4,22],[-9,13,27],[5,11,15],[-5,-9,6]),
      key(19,[1,1.6,16],[-.06,.18,.43,-.58],[12,-5,28],[-6,14,25],[5,15,16],[-4,-11,5]),
      // Keep the boot out for all eight live frames of M-0007.
      key(21,[.3,3.4,16],[-.3,.09,.21,-.92],[11,-9,26],[-5,15,28],[4,24,10],[-5,-11,9]),
      key(24,[0,4.4,15],[-.43,.04,-.11,-1.01,1],[13,-13,21],[-4,11,28],[3,26,9],[-6,-8,11]),
      key(28,[0,3.8,14.8],[-.33,-.1,-.23,-.85,1],[11,-9,17],[-9,10,28],[4,24,11],[-7,-7,12]),
      key(33,[.3,1.5,15.6],[.09,-.19,-.47,-.65],[13,-2,18],[-8,9,25],[6,12,16],[-6,-8,8]),
      key(36,[1,.8,16],[.29,-.08,-.22,-.28,-1],[10,5,21],[-10,12,23],[7,6,15],[-5,-6,6]),
      key(42,[1,.5,15.7],[.34,.16,.24,.12,-2],[7,7,25],[-6,13,24],[6,-4,11],[-5,5,8]),
      key(commit,[.4,1,15.5],[.3,.19,.54,.37,-2],[6,9,28],[-4,12,27],[5,-8,8],[-5,10,12]),
      key(50,[0,.8,16.2],[.39,.23,.36,.4,-2],[13,11,32],[-9,10,27],[6,-12,7],[-4,12,11]),
      key(54,[0,1.4,16.8],[.61,.21,-.17,.37,-3],[13,18,26],[-12,3,32],[7,-12,7],[-5,14,10]),
      key(59,[.5,2.5,15.8],[.7,.1,-.53,.13,-3],[8,22,17],[-13,-5,33],[6,-10,7],[-5,13,6]),
      key(63,[1,3,14],[.74,.15,-.7,-.02,-3],[6,21,10],[-12,-9,26],[6,-10,5],[-5,12,2]),
      key(66,[1,2.7,10],[.97,.17,-.61,-.05,-3],[5,17,4],[-12,-9,21],[5,-9,2],[-5,10,1]),
      crouch(plant,[.8,2.2,8.2],[1.08,.12,-.47,.04,-3],[-12,-8,20]),
      crouch(70,[.2,1.1,6.7],[1.19,.08,-.27,.13,-4],[-12,-6,19]),
      crouch(72,[0,-.4,7.9],[1.05,-.04,-.42,.23,-3],[-11,-2,21]),
      key(75,[0,-2,11],[.52,-.05,-.56,.28,-2],[6,19,12],[-10,4,27],[6,-6,4],[-5,12.6,1]),
      key(79,[0,-2,14],[-.08,-.11,-.48,.21],[6,20,22],[-12,-7,29],[6,-11,7],[-4,13,4]),
      key(85,[0,-1,15],[-.18,-.14,-.22,.09],[9,17,29],[-14,-9,23],[6,-12,5],[-5,11,12]),
      key(90,[.5,-.5,15],[.07,-.12,-.14,.18,-1],[9,18,31],[-11,-7,18],[5,-11,3],[-6,8,10]),
      key(94,[.4,-1,13.6],[.31,-.11,-.26,.28,-2],[8,18,28],[-10,4,16],[5,-8.4,1],[-5,6,4]),
      catchStep(97,[1,-1,10.6],[.45,.09,-.55,.33,-2],[5,20,19],[-8,10,21]),
      catchStep(bite,[1,-1.8,11.3],[.27,.11,.12,.23,-1],[6,8,21],[-6,13,25]),
      catchStep(release,[.5,-.5,14.3],[.18,.07,.32,.2],[9,4,22],[-7,12,25]),
      ready(112),ready(end)];
  }

  // All shape construction uses projected control points. The anchors
  // and the visibility tests use unprojected street coordinates.
  function fill(c,color,points){
    c.beginPath();c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function line(c,color,width,points){
    c.beginPath();c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function leaf(c,a,b,width,bow,sun,dry=false){
    const d=hypot(b.x-a.x,b.y-a.y);
    if(d<.4 || width<.08)return;
    const nx=(a.y-b.y)/d,ny=(b.x-a.x)/d;
    function pt(u,k){
      const offset=4*u*(1-u)*bow+k*width;
      return add(blend(a,b,u),nx*offset,ny*offset);
    }
    const joint=pt(.57,0),edge=pt(.48,-1),rim=pt(.79,-.7);
    fill(c,dry?'#613d31':'#102f2a',[a,pt(.24,-.56),edge,rim,pt(.75,-.41),b,
      pt(.69,.82),pt(.43,.96),pt(.22,.63)]);
    fill(c,dry?'#b57238':sun?'#78b63d':'#257448',[a,pt(.35,-.52),pt(.51,-.83),rim,joint,b,pt(.4,.1)]);
    fill(c,dry?'#e4ac51':sun?'#cce765':'#68b459',[a,joint,b,pt(.65,.61),pt(.41,.68)]);
    fill(c,dry?'#f8d77b':sun?'#fdffb8':'#c0df70',[a,pt(.48,-.16),b,joint]);
  }

  // Fleshy seed held between two fine, bent bracts. Its owner changes
  // once, at the ground touch. Its sap seam becomes the root junction.
  function palm(c,p,q,front,V){
    const {t}=q;
    if(q.detached || t<commit || t>72)return;
    const grip=A.performance.grip(p,q,1);
    if(front!==grip.front)return;
    const size=(.25+.75*ease(t,commit,55))*(1-ease(t,68,73)),roll=ease(t,49,65);
    const {dx=1,dy=0}=q,side=dx<0?-1:1,axis=-1.2+2.77*roll;
    const h=grip.palm;
    // BODY-001 foreshortens depth by .53. For a north or south cast
    // the last few pixels of exposed seed are a real link to the socket.
    const soil=V ? V.wall||V.spot : add(p,dx*zone.along-dy*zone.side,dy*zone.along+dx*zone.side);
    const turn=ease(t,62,plant),tip=blend(add(h,8*cos(axis)*side,8*sin(axis)),soil,turn);
    const len=hypot(tip.x-h.x,tip.y-h.y)||1;
    const at=(u,v)=>add(blend(h,tip,u/8),-size*(tip.y-h.y)*v*side/len,size*(tip.x-h.x)*v*side/len);
    c.save();c.globalAlpha*=1-ease(t,plant,73);
    const a=at(-3,0),b=at(8,0);
    leaf(c,at(-5,0),at(6,-5),size*2.4,-2*size,false);
    leaf(c,a,b,4.8*size,-.42*size,true);
    fill(c,'#f09350',[a,at(1,-2.2),at(6,-1.35),at(4,.9),at(.3,.65)]);
    fill(c,'#ffffa6',[at(-1,0),at(4,-1.35),b,at(3,.3)]);
    leaf(c,at(-3,0),at(6,4),2*size,size*1.2,true);
    c.restore();
  }

  // Short broken clods are laid on the soil side of the germination.
  // With an obstructed hand only the scuff at the wall is left.
  function bed(c,o,t,blocked){
    const u=t-plant;
    if(u<0 || u>74)return;
    const scale=blocked ? .44 : 1;
    c.save();c.globalAlpha*=1-ease(u,blocked?5:46,blocked?14:74);
    for(let i=0;i<8;i++){
      const a=i*2.39+.36,dx=cos(a),dy=sin(a),k=ramp(u-i%3,0,9+i%5);
      const d=scale*(2+k*(7+(i*3)%8)),w=scale*(2+i%4);
      const root=add(o,dx*d,dy*d*.72),v=add(root,0,-scale*k*(1-k)*(21+i%3*6));
      fill(c,'#1b2627a0',[add(root,-w,1),add(root,0,-1.2),add(root,w,0),add(root,0,2.1)]);
      fill(c,'#3d322d',[add(v,-w*.7,-1),add(v,-.3,-w*.86),add(v,w,.6),add(v,0,1.6)]);
      fill(c,i%2?'#957248':'#cc9c60',[add(v,-w*.7,-1),add(v,-.3,-w*.86),add(v,w*.5,-.5)]);
    }
    if(!blocked){
      const sprout=ease(u,0,8),split=1-ease(u,7,21);
      for(const sign of [-1,1]){
        const a=add(o,sign*1.2,0);
        leaf(c,a,add(a,sign*(4+8*sprout),-4-12*sprout*split),4.2*split,-3.4*sign,true);
      }
    }
    c.restore();
  }

  // Screen-up is plant height. The two large leaves always open across
  // the camera, independently of the side from which the seed arrived.
  // A segment stopped by solid cover contracts to its visible length.
  function site(p,s){
    const q=s.sequence,{dx=1,dy=0,t}=q;
    const root=A.direction.space(p,q).root(plant);
    const spot=add(root,dx*zone.along-dy*zone.side,dy*zone.along+dx*zone.side);
    const trace=(a,b)=>q.live && s.map && A.street.trace(s,a,b,plan.contact);
    const wall=trace(root,spot);
    // One conservative test saves every per-vertex trace on open ground.
    // Near a prop, clip each moving strip to its own visible length.
    const map=q.live && s.map,b=map?.bounds,r=gather.radius+2;
    const clear=!b || spot.x-r>b.x && spot.x+r<b.x+b.w && spot.y-r>b.y && spot.y+r<b.y+b.h &&
      !map.props.some(o=>o.x<=spot.x+r && o.x+o.w>=spot.x-r && o.y<=spot.y+r && o.y+o.h>=spot.y-r);
    function ground(x,y){
      const edge=add(spot,x,y),stop=!clear && trace(spot,edge);
      return stop ? add(stop,stop.nx*.45,stop.ny*.45) : edge;
    }
    return {q,spot,t,wall,ground};
  }

  // Angle, fraction of the catch radius, bend, delay, node, handedness.
  // These low sweeps pull from t84. No bite flash belongs to their tips.
  const runners=[
    [-2.99,.99,6,0,.52,1],[-2.4,.87,-7,2,.67,-1],[-1.81,.95,4.5,1,.54,1],
    [-1.29,.78,-6,4,.37,-1],[-.65,.98,7,2,.71,1],[-.08,1,-5,1,.48,-1],
    [.54,.86,-7,3,.68,-1],[1.08,.97,7.7,1,.54,-1],[1.82,.83,-5,4,.73,1],
    [2.32,.97,5,0,.59,1],[2.74,.67,-4,3,.63,-1]
  ];
  function vines(c,V,front){
    const {t,ground,spot}=V;
    if(t<plant || t>=136)return;
    const retract=ease(t,85,bite),rest=ease(t,103,126);
    c.save();c.globalAlpha*=1-ease(t,115,136);
    for(const [angle,reach,bow,delay,node,sign] of runners){
      const x=cos(angle),y=sin(angle);
      if(front!==(y>0))continue;
      const head=ease(t,plant+delay,83+delay*.25);
      if(head<=0)continue;
      const tip=ground(x*gather.radius*reach,y*gather.radius*reach);
      const d=hypot(tip.x-spot.x,tip.y-spot.y);
      if(d<3)continue;
      // Scale the lateral bend with the length on the reachable side.
      // The two depths have distinct rhythms as the vine pulls taut.
      const tight=retract*(1-rest*.45),length=d*(1-.55*tight);
      const bend=bow*unit(d/34)*(1-.62*tight);
      function at(u){
        const side=bend*sin(PI*u)*(1.2*cos(PI*u)+.43)+
          sign*3.8*sin(PI*(head-u)*3)*u*u*(1-tight);
        const along=length*u,up=(.9+2.8*sin(PI*u)**2)*(1-rest)+
          (3.1+3.3*retract)*(1-rest)*u**4;
        return add(spot,x*along-y*side,y*along+x*side-up);
      }
      const pts=Array.from({length:11},(_,i)=>at(head*i/10));
      const w=(1.9+.85*reach)*(1-.48*rest);
      if(!front || t<92)line(c,'#1827298e',w+1,pts.map(a=>add(a,0,2.4)));
      line(c,'#153729',w+.9,pts);
      line(c,t>115?'#896339':front?'#62943a':'#40743a',w,pts);
      line(c,t>115?'#d6a053':front?'#ecf792':'#acd768',.82,pts.slice(2).map(a=>add(a,0,-.55)));
      const bud=pts.at(-1),tangent=pts.at(-2);
      leaf(c,tangent,add(bud,2.5*x,-2.2+1.5*y),1.6,sign*.6,true,t>118);
      // Each leaflet starts at its own node and takes a few ticks longer
      // to settle than its supporting stalk. Shrink only near the end.
      const leafAge=t-(plant+delay+16*(.23+.55*node));
      const open=ease(leafAge,0,6)*(1-.72*rest);
      if(head>node && open>.01){
        const a=at(node),turn=angle+sign*(.29+1.1*open+.12*sin(.47*leafAge)-.57*retract);
        const b=add(a,11*open*cos(turn),open*(8.4*sin(turn)-4.9-2.8*tight));
        leaf(c,a,b,3.8*open,sign*2.2*open,front,t>112+delay);
      }
    }
    c.restore();
  }

  // Two cupped lobes. A strip runs from a common hinge to the tooth bed.
  // The leading edge folds inward faster than the rib below it. Moving
  // curvature through the strip inverts its profile across only five ticks.
  const depths=[-1,-.88,-.66,-.42,-.17,.09,.32,.54,.76,.91,1];
  function shell(V,sign,t){
    const {ground}=V,late=sign>0?1.5:0;
    const age=t-late,open=ease(age,70,86),wilt=ease(age,108,130);
    const size=(.15+.85*open)*(1-.81*wilt);
    const load=ease(age,84,95),snap=ease(t-late*.35,94,100);
    const settle=ease(t,101,108),roll=ease(age,109,123);
    // A slight lead from one side leaves the opposing teeth visible.
    const tilt=.16*load+.84*snap-.1*settle-.69*roll;
    const span=mix(31,-2.3,tilt),arch=2.7+17.6*tilt;
    const height=8.5+3.8*open+31.5*tilt+sign*1.6;
    function pt(v,u){
      const l=sqrt(max(0,1-v*v)),z=sin(PI*u);
      const curl=(1.3*load-1.65*snap)*z;
      const x=sign*(span*u+arch*z+curl)*l+(4.4+1.9*u)*v;
      const y=(17.6+1.9*u)*v-x*.13+sign*1.4*l;
      const lift=(1.2+(.28+.72*l)*height*u+z*l*(6.2-9.3*tilt))*(1-wilt*.84);
      const base=ground(size*x,size*y);
      return add(base,0,-size*lift);
    }
    return {pt,tilt,wilt,size};
  }
  function jaws(c,V,front){
    const {t}=V;
    if(t<70 || t>=133)return;
    for(const sign of [-1,1]){
      const {pt,tilt,wilt,size}=shell(V,sign,t);
      const bright=t>=98 && t<106,ripe=tilt>.52;
      const inner=sign>0?'#ac4933':'#86363a';
      const blade=wilt>.38?'#966134':front?'#459449':'#2f7644';
      const shade=wilt>.38?'#58452c':'#143c2d';
      const face=wilt>.38?'#d9984d':ripe?'#80bb39':'#ec8545';
      const rim=wilt>.38?'#f3bf67':bright?'#fffcab':'#dbef70';
      c.save();c.globalAlpha*=ease(t,70,75)*(1-ease(t,115,132));
      // The far face passes behind the bodies. The low front quarters
      // cross the shins. Keep the central opening and the head readable.
      for(let i=0;i<depths.length-1;i++){
        if((i>=6)!==front)continue;
        const v=depths[i],w=depths[i+1],u=mix(v,w,.5);
        const a=pt(v,0),b=pt(w,0),d=pt(v,.54),e=pt(w,.54);
        const j=pt(v,.8),k=pt(w,.8),r=pt(v,1),s=pt(w,1);
        const spine=pt(u,.44);
        fill(c,shade,[a,b,e,k,s,r,j,d]);
        fill(c,blade,[a,b,e,k,pt(u,.72),j,d]);
        fill(c,ripe?blade:inner,[d,e,k,s,r,j]);
        fill(c,face,[d,pt(u,.73),s,r,j]);
        fill(c,sign<0?'#b2d754':'#90bf46',[a,spine,pt(u,.78),d]);
        if(size>.33){
          line(c,shade,1.1,[a,d,j,r]);
          line(c,front?'#bddd64':'#78ae4b',.78,[b,spine,j]);
          line(c,rim,1.3,[r,s]);
        }
        // Interleaved marginal teeth. Convex on opening, then hooking
        // across the seam at closure, turning pale at the pressure edge.
        const root=pt(mix(v,w,sign>0 ? .36 : .6),1),l=1-abs(u)*.55;
        const tooth=add(root,sign*size*l*(3.4-11.6*tilt),-size*l*(7.1+2.2*tilt));
        const bend=add(blend(root,tooth,.57),sign*1.82*size,-.37);
        fill(c,shade,[r,bend,tooth,s]);
        fill(c,rim,[blend(r,s,.18),bend,tooth,blend(s,r,.22)]);
        fill(c,bright?'#fffede':'#fff7bd',[root,bend,tooth]);
      }
      c.restore();
    }
  }

  // Only bodies actually being moved by gatherDisc get a live tether.
  // It enters below the near knee and loops up the far side. It vanishes
  // if the target leaves range during the draw. No control flag is set.
  function tug(c,V,s,front){
    const {spot,q,t}=V;
    if(t<gather.from || t>=bite)return;
    const targets=q.live ? q.gather?.targets??[] : s.targets;
    const u=ease(t,83,93);
    for(const [i,b] of targets.entries()){
      const strength=b.strength??1,hand=i%2?1:-1;
      const h=(4.3+9.6*u)*(.72+.28*strength),w=hand*(9.8-2.8*u);
      const a=add(b,-w,-2),d=add(b,w,-h*.64),e=add(b,-w*.77,-h-2.2);
      const path=front?[a,add(b,-.43*w,.8),add(b,.35*w,-.15*h),d]:
        [spot,blend(spot,a,.68),a,add(b,.23*w,-h*.47),d,add(b,.53*w,-h),e];
      c.save();c.globalAlpha*=unit(.25+strength*1.7)*ease(t,83,87);
      line(c,'#103828',3.7,path);
      line(c,'#63a13d',2.3,path);
      line(c,'#f3fa8b',.81,path.map(a=>add(a,0,-.65)));
      if(!front)leaf(c,e,add(e,-hand*5.1,-4.5),1.7,-hand,true);
      c.restore();
    }
  }
  function pinch(c,V,s){
    const {q,t}=V;
    if(t<bite || t>121)return;
    const hits=q.live ? q.hits??[] : [{at:bite,targetId:s.targets[0]?.id}];
    for(const h of hits){
      const b=s.targets.find(v=>v.id===h.targetId);
      const age=t-h.at;
      if(!b || b.tags?.['tag:invulnerable'] || age<0 || age>=18)continue;
      const target=A.projected(b),center=add(target,0,-11-target.z);
      const u=ease(age,0,6),f=1-ease(age,4,18);
      c.save();c.globalAlpha*=f;
      for(const sign of [-1,1]){
        const a=add(center,-sign*(7+3*u),-sign*4+4),b=add(center,sign*8,-sign*3-6);
        const tip=add(b,sign*(3+5*u),-1-u*3);
        const mid=add(center,0,1.7*sign);
        fill(c,'#65352b',[a,add(mid,0,3),b,tip,add(b,-sign*3,-2.5),add(mid,0,-1.5)]);
        fill(c,'#f59739',[a,add(mid,0,2),tip,add(b,-sign*1.4,-1.5),add(mid,0,-.5)]);
        fill(c,'#fffaca',[a,mid,tip,add(mid,0,-1.8)]);
      }
      c.restore();
    }
  }

  // Sample the birth point of each falling bract, never the next body.
  // The short pieces break first. Larger curled tips land and rock once.
  const scraps=[[-1,-.73,108,27,18,14],[1,.48,110,33,17,9],[-1,.6,112,37,25,5],
    [1,-.85,113,29,24,12],[-1,-.13,115,33,31,9],[1,.05,117,36,32,15]];
  function shed(c,V,front){
    const {t,ground,spot}=V;
    if(t<108)return;
    for(const [sign,v,born,life,d,loft] of scraps){
      if(front!==(v>0))continue;
      const age=t-born;
      if(age<0 || age>=life)continue;
      const from=shell(V,sign,born).pt(v,.88);
      const to=ground(sign*d,v*35),u=ramp(age,0,life-5);
      const h=4*loft*u*(1-u),turn=sign*(2.8*u+sin(6.3*u)*.65);
      const a=add(blend(from,to,u),sign*4*sin(7*u)*(1-u),-h);
      const b=add(a,sign*(6.5+v*3)*cos(turn),-7*sin(turn));
      c.save();c.globalAlpha*=1-ease(age,life-8,life);
      if(abs(to.x-spot.x)>1)leaf(c,a,b,(2.1+.75*abs(v))*(.46+.54*abs(cos(9*u))),
        sign*(1.8-2.9*u),v>0,u>.55);
      c.restore();
    }
  }
  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(t<commit || t>=end || q.live && !q.committed)return;
    const V=t>=plant ? site(p,s) : null;
    c.save();c.lineJoin='round';c.lineCap='round';
    // Screen height is free above the north curb. A blade's width,
    // a flying shell and bits of earth still finish inside the street.
    const bounds=q.live && s.map?.bounds,pad=gather.radius+14,origin=V?.spot??p;
    if(bounds && (origin.x-pad<bounds.x || origin.x+pad>bounds.x+bounds.w ||
        origin.y+pad>bounds.y+bounds.h)){
      c.beginPath();c.rect(bounds.x,bounds.y-120,bounds.w,bounds.h+120);c.clip();
    }
    if(V && !front && on('budtrap-bed'))bed(c,V.wall||V.spot,t,!!V.wall);
    if(on('budtrap-palm'))palm(c,p,q,front,V);
    if(V && !V.wall){
      if(on('budtrap-vines'))vines(c,V,front);
      if(on('budtrap-jaws'))jaws(c,V,front);
      if(on('budtrap-tug'))tug(c,V,s,front);
      if(front && on('budtrap-bite'))pinch(c,V,s);
      if(on('budtrap-shed'))shed(c,V,front);
    }
    c.restore();
  }
})();
