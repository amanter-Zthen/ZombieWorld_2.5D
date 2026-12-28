/* 越阵回棘 · BODY-001, BP-DASH M-0004 -> BP-JUMP M-0009 -> reed.
   Keep reed's split pod, falling kernels and delayed lift. Where rootrun
   spreads to either side and catches up to the slide, one airborne
   backsweep opens the landing first, then rakes back along the jump.
   The native jump survives an omitted third input. Commit on its last
   steered axis, let go on touchdown and let the broken leaves fall alone.
   A later branch could spend the rolled-up tip on a single hooked catch.

   Written references inspected for timing and shape. Original drawing.
   Blizzard, Diablo III, Vault / Action Shot and Trail of Cinders
   https://eu.diablo3.blizzard.com/en-gb/class/demon-hunter/active/vault
   Separate release in motion from the ground left behind. Here the path
   activates in reverse, with one lift per body and no sustained damage.
   Song Cao, Magic & Vine Growth, hand-to-ground paths, Bend and Time Shift
   https://www.songcaofx.com/magic-vine-growth-breakdown
   Sample the moving hand once per destination. Offset each leaflet from
   its own node, omitting the surrounding ring and ambient particle field.
   American Fern Society, Shared, Derived Traits / circinate vernation
   https://www.amerfernsoc.org/about-ferns/
   Borrow the coiled outline alone. The rolled tip opens after the rigid
   lower stalk and forms the last tooth of this fictional seed plant. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const id='seedwake',title='越阵回棘',tier=3,element='E-02';
  const dash=A.motionById('motion.rush'),jump=A.motionById('motion.jump');
  const cue=A.handoff(dash),takeoff=cue+jump.wind,land=takeoff+jump.active-1;
  const commit=54,contact=83,end=151,start=253;
  const flight=t=>A.motionSample(jump,t-cue+1);
  const distance=t=>t<cue?A.motionSample(dash,t).distance:dash.distance+flight(t).distance;
  // Throw tick, distance from the rehearsal start, lateral offset, radius,
  // planting tick, first and last damaging ticks. Convert to a local offset
  // so terrain and turns affect each seed at the instant it leaves the hand.
  const rows=[
    [[60,203,0,16,76,83,91],[62,181,-9,14,80,87,94],[65,160,7,15,82,90,99],
      [67,142,-4,14,85,94,101],[70,119,-9,15,89,98,106],[73,101,6,14,92,101,109],[76,78,-2,14,95,105,113]],
    [[60,201,2,16,76,83,92],[63,176,10,15,80,87,96],[65,151,-6,14,83,91,99],
      [69,128,6,15,88,96,103],[72,100,-10,14,90,99,108],[76,77,2,16,96,105,113]],
    [[60,205,-2,16,76,83,91],[62,184,9,13,78,86,94],[64,166,-6,14,82,90,99],
      [68,139,5,16,86,94,102],[70,117,-4,14,89,98,105],[74,94,-11,15,93,102,110],[76,76,4,13,96,105,113]],
    [[60,204,-2,16,76,83,91],[63,178,-10,15,80,87,96],[66,152,6,16,84,92,100],
      [68,129,-6,14,86,95,103],[72,105,8,14,91,100,108],[76,81,-2,16,97,105,113]]
  ];
  const layouts=rows.map(row=>row.map(([anchor,d,side,reach,,at,until])=>({
    shape:'disc',group:1,anchor,along:d-distance(anchor),side,reach,at,until
  })));
  const [zones,...zoneVariants]=layouts;
  const plan={id,element,tier,path:['dash','jump','reed'],delivery:'strike',aim:'manual',
    steer:true,stops:[['dash'],{actions:['dash','jump'],steer:true}],focusAfter:2,
    commit,contact:{at:contact,strike:'slam',cover:'solid',zones,zoneVariants},release:land,tail:end};
  // A live BP-JUMP starts at age one on the handoff tick. Keep its exact
  // 51 px parabola through the throw. In rehearsal, hold forward throughout.
  // In play the last steered heading and corrected position own the cast.
  const path=Array.from({length:land+1},(_,t)=>[t,start+distance(t),t>=cue?flight(t).z:0]);
  const study={
    inputs:[[1,'位移',0],[2,'跳跃',cue],[3,'落籽生棘',commit]],decisionSpan:[42,commit],
    join:commit,contact,peak:101,hold:0,fade:126,recoverAt:land,end,
    strike:'slam',tint:'#d1fa83',response:{push:10,span:15,lift:23,hang:32},dust:[],
    beats:[[0,'沉肩起步'],[5,'横冲'],[cue,'屈膝换步'],[takeoff,'蹬地腾身'],
      [42,'引肩侧身'],[commit,'掌心结荚'],[60,'前送首籽'],[69,'翻腕回撒'],
      [76,'首籽扎根'],[83,'落脚处先起棘'],[94,'逆挑过身'],[101,'卷枝挑起追兵'],
      [105,'末梢破土'],[land,'屈膝落地'],[128,'卷叶飘落'],[end,'归静']],
    x:[...path.map(([t,x])=>[t,x]),[end,start+distance(land)]],
    z:[...path.map(([t,,z])=>[t,z]),[end,0]]
  };
  A.arts[id]={
    id,title,tier,element,kind:'combo',ready:1798404000001,
    source:'Arena/samples/seedwake.js',plan,study,poses,draw,
    inputSources:[
      {key:1,branch:'rush',detail:'横冲贴近前排，借势换步'},
      {key:2,branch:'jump',detail:'腾身越过人群，空中调准落脚方向'},
      {key:3,ability:'reed',detail:'掌心开荚，翻腕从前往后撒下翼籽'}
    ],
    idea:'跃过人群，先朝落脚处弹出一粒种子，再翻腕向身后撒出一串。种壳逐个裂开，嫩芽卷成钩，荆棘从前往后挑起沿途的敌人。',
    scale:'木系三阶 · 掠地棘篱护住两侧，这一式把种子撒成窄长的一行，先清落脚处，再截追兵。飞籽不伤人，每人只受一次挑击。',
    poseNote:'横冲后蹬地起跳，腾空时还能转向。出手时顺着当时的朝向伸掌，再反拧肩腰，把余籽抖向身后。脚一着地就能接招。',
    layers:[
      {id:'seedwake-hook',name:'卷芽成棘',at:101},
      {id:'seedwake-pod',name:'掌中开荚',at:61},
      {id:'seedwake-sow',name:'翼籽回撒',at:74},
      {id:'seedwake-bed',name:'破壳分根',at:88},
      {id:'seedwake-leaf',name:'展叶抽枝',at:100},
      {id:'seedwake-hit',name:'挑起飞絮',at:88},
      {id:'seedwake-fall',name:'翻叶回落',at:121}
    ]
  };

  function poses({ready,key}){
    // Carry the rushing shoulder into a short compression. The opposite
    // leg reaches forward as the casting elbow passes behind the hip.
    const entry=path.slice(1,cue-2).map(([t,x,z])=>{
      const p={x,y:232,z,vx:x-path[t-1][1],vy:0,vz:0,walk:0,fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:dash.id,age:t,startZ:0},t).q};
    });
    return [
      ready(0),...entry,
      key(20,[0,3,12],[.5,.01,-.93,-.52,-2],[1,13,15],[-9,-3,16],[4,11,1],[-5,-11,1]),
      key(23,[.6,1,9.8],[.62,.12,-.33,-.27,-2],[9,4,13],[-9,-7,15],[4,11,1],[-5,-10,1.3]),
      key(25,[.4,.6,14.3],[.33,.09,-.01,-.1,-1],[10,5,21],[-9,-6,20],[4,9,3],[-4,-9,.6]),
      key(30,[0,1,17.8],[.19,.02,-.16,-.1],[8,10,29],[-8,-5,19],[4,7,8],[-4,-10,3]),
      key(38,[0,0,17.5],[.12,.06,.04,.02],[9,6,25],[-9,-2,23],[4,6,10],[-4,-8,5]),
      key(42,[0,0,17.2],[.15,.04,.18,.12],[10,4,23],[-8,4,25],[4,6,11],[-4,-8,6]),
      key(50,[.8,-1,16.7],[.24,.13,.53,.26,-1],[9,0,20],[-6,12,25],[5,5,12],[-4,-8,6]),
      key(54,[.6,-1,16.4],[.27,.14,.67,.31,-1],[9,2,22],[-6,13,25],[5,3,12],[-4,-7,7]),
      key(57,[.3,-.4,16.5],[.14,.09,.16,.05],[10,12,26],[-8,6,26],[5,-1,10],[-4,-5,8]),
      key(60,[-1,1,17.1],[.29,-.07,-.68,-.35,-2],[7,22,27],[-8,-7,23],[4,-7,7],[-4,1,10]),
      key(63,[-1,2,16.7],[.45,-.1,-.92,-.44,-3],[5,23,22],[-9,-8,26],[5,-10,5],[-5,5,12]),
      key(67,[0,2,15.8],[.54,.12,-.5,-.32,-3],[10,17,13],[-10,-4,31],[5,-12,4],[-5,8,11]),
      key(70,[.9,1,15.6],[.44,.24,.18,-.07,-2],[13,5,9],[-8,6,32],[4,-13,5],[-5,10,9]),
      key(74,[1,0,16.4],[.28,.16,.82,.26,-2],[9,-11,13],[-6,15,28],[4,-12,7],[-5,12,6]),
      key(77,[.5,0,17.6],[.23,.08,1.04,.37,-1],[6,-16,20],[-4,17,25],[4,-11,10],[-5,13,4]),
      key(82,[-.2,0,17.9],[.17,-.05,.93,.32,-1],[8,-14,27],[-5,15,22],[4,-10,11],[-5,11,4]),
      key(88,[-.8,0,17.4],[.14,-.16,.58,.17,-1],[11,-8,31],[-8,11,19],[5,-7,10],[-4,8,6]),
      key(96,[0,.5,17.4],[.13,-.12,.17,.15],[12,0,27],[-11,10,21],[5,-6,6],[-4,8,4]),
      key(106,[0,1,16.6],[.26,.03,.25,.18,-1],[11,2,21],[-9,13,23],[5,-7,3],[-4,10,2]),
      key(land,[0,1,13],[.38,.07,.37,.23,-1],[10,0,17],[-8,13,21],[5,-8,2],[-5,9,1]),
      key(118,[0,2,10.1],[.65,.11,.41,.27,-2],[10,3,11],[-7,16,17],[5,-8,1],[-5,9,1]),
      key(125,[0,1,14.2],[.32,.04,.28,.23,-1],[9,4,17],[-7,12,23],[5,-8,1],[-5,9,1]),
      key(132,[0,0,16.1],[.12,.02,.2,.18],[8,5,21],[-6,10,25],[5,-6,1],[-5,8,2]),
      ready(end)
    ];
  }

  const {min,max,abs,hypot,sin,cos,atan2,PI}=Math;
  const clamp=u=>max(0,min(1,u)),ramp=(t,a,b)=>clamp((t-a)/(b-a));
  function ease(t,a,b){const u=ramp(t,a,b);return u*u*(3-2*u);}
  const mix=(a,b,u)=>a+(b-a)*u;
  const shift=(a,x,y)=>({x:a.x+x,y:a.y+y});
  const blend=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
  const ink='#0c3029',spring='#d4fb66',cream='#fff7b0',gold='#ffc960';
  function fill(c,paint,points){
    c.beginPath();c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.closePath();c.fillStyle=paint;c.fill();
  }
  const strip=(c,paint,edge,lip)=>fill(c,paint,edge.concat(lip.slice().reverse()));
  function oval(c,p,rx,ry,paint,a=0){
    c.fillStyle=paint;c.beginPath();c.ellipse(p.x,p.y,rx,ry,a,0,PI*2);c.fill();
  }
  function gleam(c,p,r,strength){
    if(strength<=0 || r<=.1)return;
    const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    g.addColorStop(0,'#ffffb0eb');g.addColorStop(.43,'#ccff54a1');g.addColorStop(1,'#80f74200');
    c.save();c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(p.x-r,p.y-r,r*2,r*2);c.restore();
  }

  // A folded blade banks around its continuous midrib. The two stepped
  // teeth belong to the outer margin. Young tips catch the light first.
  function blade(c,a,b,width,bow,roll,young=false,dry=false){
    const x=b.x-a.x,y=b.y-a.y,len=hypot(x,y);
    if(len<.5 || width<.15)return;
    const w=width*(.16+.84*abs(roll));
    function v(r,k=0){
      const f=(4*r*(1-r)*bow+k*w)/len;
      return shift(a,r*x-y*f,r*y+x*f);
    }
    const rim=[a,v(.18,-.78),v(.43,-1),v(.5,-.62),v(.68,-.88),v(.71,-.49),v(.84,-.53),b];
    const lip=[a,v(.19,.47),v(.42,.68),v(.7,.53),b];
    const vein=[a,v(.38,-.08),v(.65,-.04),b];
    const dark=roll<0;
    strip(c,dry?'#503d20':ink,rim,lip);
    strip(c,dry?'#ac772d':dark?'#17735a':young?'#89cb32':'#289654',rim,vein);
    strip(c,dry?'#d6a54e':dark?'#489553':young?'#def772':'#7dd84c',vein,
      [a,v(.28,.39),v(.57,.42),b]);
    if(w>1.3){
      fill(c,dry?'#f3cb6e':dark?'#94d25f':young?cream:spring,[a,v(.27,-.27),v(.69,-.13),b,v(.41,.04)]);
      fill(c,dry?'#d89f45':dark?'#439e57':'#b8eb5e',[v(.25,-.12),v(.44,-.97),v(.44,-.62)]);
      fill(c,dry?'#e2ac4c':dark?'#6cbd51':spring,[v(.5,-.13),v(.68,-.86),v(.68,-.51)]);
    }
  }
  function kernel(c,p,angle,k,hot){
    if(k<.05)return;
    c.save();c.translate(p.x,p.y);c.rotate(angle);c.scale(k,k);
    c.beginPath();c.moveTo(-5,0);c.quadraticCurveTo(.1,-5.7,3.4,-2.2);
    c.bezierCurveTo(6.3,.7,2,6,-5,0);c.fillStyle='#502d14';c.fill();
    oval(c,{x:.46,y:-.2},3.1,2.13,hot?gold:'#bf7a2c',.1);
    fill(c,hot?cream:'#f7bb4b',[{x:-1.7,y:-1},{x:1.3,y:-2.1},{x:2.6,y:-.9},{x:.5,y:.13}]);
    c.restore();
  }

  // One curved pod peels from its free end toward the wrist. Every seed
  // occupies a particular socket until the hand reaches its release pose.
  function pod(p,q){
    const t=q.t,{palm,front}=A.performance.grip(p,q);
    const dx=q.dx??1,dy=q.dy??0,turn=ease(t,59,77);
    const size=ease(t,commit-1,60)*(1-ease(t,76,85));
    const angle=-.52+3.13*turn,side=dx<0?-1:1;
    // Rotate the projected forward vector so diagonal casts keep the full
    // sweep even when the forearm points almost straight into the camera.
    const len=hypot(dx,.53*dy)||1;
    const ox=(dx*cos(angle)-.53*dy*side*sin(angle))/len;
    const oy=(.53*dy*cos(angle)+dx*side*sin(angle))/len;
    function point(r,width=0){
      const d=26*r, bend=width+4.8*sin(r*PI);
      return shift(palm,size*(d*ox-bend*oy*side),size*(d*oy+bend*ox*side));
    }
    const socket=seed=>point(seed.place,seed.i%2?1.05:-.74);
    return {front,size,point,socket,angle:atan2(oy,ox)};
  }
  function openPod(c,p,q,front,seeds){
    const t=q.t,{front:near,size,point,socket,angle}=pod(p,q);
    if(front!==near || !size)return;
    c.save();c.globalAlpha*=1-ease(t,77,85);
    const crack=ease(t,57,66);
    gleam(c,point(.6),size*14,.66*(1-crack));
    for(const side of [-1,1]){
      const high=[],low=[],rib=[];
      for(let j=0;j<=14;j++){
        const u=j/14,open=ease(t,73-15*u,80-15*u);
        const breadth=(3.3+1.8*sin(PI*u))*(1-.39*open)*sin(PI*u)**.54;
        const seam=side*(.35+open*(4+3*sin(PI*u)));
        const curl=u-.23*open*u*u;
        high.push(point(curl,seam+side*breadth));low.push(point(curl,seam));
        rib.push(point(curl,seam+side*breadth*.48));
      }
      strip(c,ink,high,low);
      strip(c,side<0?'#479c3f':'#277246',high,rib);
      strip(c,side<0?spring:'#9dd645',rib,low);
    }
    for(const seed of seeds)if(t<seed.z.anchor)kernel(c,socket(seed),angle,.61*size,t>=58);
    blade(c,point(.03),point(-.35,6),size*3,size*3,1);
    blade(c,point(.03),point(-.21,-8),size*2.3,-size*2,.8,true);
    c.restore();
  }

  const plantings=layouts.map((layout,k)=>layout.map((z,i)=>({
    i,z,landed:rows[k][i][4],place:.92-.81*i/(layout.length-1),
    phase:i*2.48+k*.91,scale:(z.reach+4)/19
  })));
  function site(s,space,seed){
    const q=s.sequence,{z,phase}=seed,root=space.root(z.anchor);
    const dx=q.dx??1,dy=q.dy??0;
    const offset=(p,u,v,h=0)=>shift(p,dx*u-dy*v,dy*u+dx*v-h);
    const goal=offset(root,z.along,z.side);
    const wall=s.map && A.street.trace(s,root,goal,plan.contact);
    const base=wall?shift(wall,wall.nx*.6,wall.ny*.6):goal;
    const fraction=wall?clamp(wall.distance/max(1,hypot(z.along,z.side))):1;
    const planted=z.anchor+max(2,(seed.landed-z.anchor)*fraction);
    const point=(u,v,h)=>offset(base,u,v,h);
    return {...seed,dx,dy,base,point,wall,root,planted,
      height:seed.scale*(47+9*cos(phase*.83)),rise:4.3+.79*sin(phase)};
  }
  function scatter(c,q,shoot,front){
    const {base,root,z,phase,dx,dy,wall,planted,scale}=shoot,t=q.t;
    if(t>planted+(wall?7:0))return;
    const from=pod(A.projected(root),{...q,t:z.anchor});
    const u=ramp(t,z.anchor,planted),bounce=wall?ramp(t,planted,planted+7):0;
    const src=from.socket(shoot);
    function fly(v){
      const arc=4*v*(1-v),bend=arc*sin(phase)*4;
      return shift(blend(src,base,v),-dy*bend,dx*bend-(12+3*cos(phase))*arc);
    }
    if(!front){
      const shadow=blend(root,base,u);
      oval(c,shadow,2.1+u*1.8,.75+u*.6,'#141d1a70');
    }
    if(front!==(u<.18?from.front:base.y>=root.y))return;
    const prev=fly(max(0,u-.2)),mid=fly(max(0,u-.1)),tip=fly(u);
    if(wall){
      tip.x+=wall.nx*7*bounce;
      tip.y+=wall.ny*7*bounce-20*bounce*(1-bounce);
    }
    const dir=u?atan2(tip.y-prev.y,tip.x-prev.x):from.angle;
    const spread=ease(u,0,.28)*(1-ease(u,.77,1)),turn=phase+u*6;
    c.save();c.globalAlpha*=1-bounce;
    if(spread)fill(c,'#dcfa8f91',[prev,shift(mid,-sin(dir)*spread,cos(dir)*spread),tip,
      shift(mid,sin(dir)*spread,-cos(dir)*spread)]);
    // Twin winglets bank at different rates and close before touching down.
    for(const k of [-1,1]){
      const a=dir+k*(.5+.48*cos(turn)),length=(k>0?15:10)*spread*scale;
      const tail=shift(tip,-cos(a)*length,-sin(a)*length);
      blade(c,tip,tail,3.6*spread,k*2.7*spread,cos(turn+k*.56),k===1);
    }
    gleam(c,tip,7,.46*spread);
    kernel(c,tip,dir+u*2,.65+spread*.28,true);
    c.restore();
  }

  // The roots trace the disc's footprint while each cotyledon still
  // fits between the two lifted halves of the coat.
  function bed(c,t,shoot){
    const {base,point,planted,z,phase,scale}=shoot;
    const age=t-planted,spent=t-z.until;
    if(spent>=21)return;
    c.save();c.globalAlpha*=1-ease(spent,3,21);
    const split=ease(age,0,4),thrust=ease(t,z.at-3,z.at+2);
    const reach=(3+split*(z.reach-3)*(.5+.5*thrust));
    oval(c,base,reach,reach*.41,'#0a1d21aa',.09*sin(phase));
    for(let j=0;j<5;j++){
      const a=phase+j*2.39,r=z.reach*(.89+.1*cos(phase+3*j));
      const grow=ease(t,planted+j*.57,z.at+j*.4);
      if(!grow)continue;
      const lip=[],bed=[],vein=[];
      for(let k=0;k<=8;k++){
        const u=k*grow/8;
        const twist=a+.21*sin(u*7+phase),d=r*u;
        const h=(1-k/8)*grow*(1.7+1.2*thrust);
        const v=q=>point(d*cos(twist),d*sin(twist),h*q);
        lip.push(v(1));bed.push(v(-.3));vein.push(v(.64));
      }
      strip(c,'#352d1d',lip,bed);
      strip(c,spent>0?'#9c7749':'#b6c858',lip,vein);
      const u=ramp(t,z.at-1+j%2,z.at+10+j);
      if(!u || u===1)continue;
      const d=r*(.18+.9*u),w=(1.3+.64*(j%3))*(1-u*u);
      const chip=point(d*cos(a),d*sin(a),(5+j*1.9)*4*u*(1-u));
      fill(c,j%2?'#8c663b':'#b79354',[shift(chip,-w,-.25*w),shift(chip,0,-w),
        shift(chip,w,0),shift(chip,.3,w*.82)]);
    }
    for(const k of [-1,1]){
      const hull=point(k*4.4*split,k*2*split,1+split*(1+2*thrust));
      kernel(c,hull,k*split*1.22,scale*(.66-.25*split),!thrust);
    }
    c.restore();
  }

  // Grow by integrating the tangent of the rolling tip. The base stiffens
  // first. The remaining tight curl travels upward, then snaps open into
  // a backward hook. Preserve full-plane depth in the bend before projection.
  const segments=20;
  function stalk(shoot,t){
    const {z,phase,planted,point,height,scale,rise}=shoot;
    const age=t-z.at,spent=t-z.until;
    const bud=ease(t,planted,z.at);
    const snap=1-(1-ramp(age,-.45,rise))**2;
    const curl=1-ease(age,-1.5,rise+.5);
    const wilt=ease(spent,0,15);
    const flex=sin((age-1)*.69)*ease(age,0,3)*(1-ease(age,3,12));
    const reach=(.37*bud+.63*snap)*(1+.038*flex);
    const length=height*reach*(1-.81*wilt);
    const width=scale*(2.2*bud+3.18*snap)*(1-.83*wilt);
    const axis=[point(0,0,0)],yaw=.37*sin(phase+.4);
    const bow=.33+.13*sin(phase*1.42),hook=1.15+.23*cos(phase*.69);
    let h=0,run=0;
    for(let j=1;j<=segments;j++){
      const u=(j-.5)/segments;
      const roll=5.66*curl*ramp(u,.33,1)**1.34;
      const a=.12+bow*sin(4.86*u+phase*.09)-u*u*hook
        -roll-.11*flex*u-wilt*(.52+1.77*u);
      run+=length*sin(a)/segments;
      h+=length*cos(a)/segments;
      const v=j/segments;
      const bend=max(-z.reach,min(z.reach,run));
      const lane=yaw*bend+sin(phase+.5)*v*reach*4.6;
      axis.push(point(bend,lane,max(0,h)));
    }
    function pos(u){
      const k=clamp(u)*segments,i=min(segments-1,Math.floor(k));
      return blend(axis[i],axis[i+1],k-i);
    }
    // Offsets stay normal to a bent tip, including in a north-facing cast.
    function at(u,k=0){
      const p=pos(u);
      if(!k)return p;
      const a=pos(u-.04),b=pos(u+.04),x=b.x-a.x,y=b.y-a.y;
      const r=k*width*(1-clamp(u)**1.73)*(.97+.065*sin(14*u+phase))/max(.01,hypot(x,y));
      return shift(p,-y*r,x*r);
    }
    return {at,age,spent,reach,width,snap,wilt,flex};
  }
  // Only the lower sprouts pass in front of a body. The long hooked
  // teeth leave a lifted target and the landing ankle visible.
  function thorn(c,t,shoot,stem){
    const {at,age,spent,wilt,snap,width}=stem;
    if(width<.13)return;
    const {phase,dx}=shoot,dry=spent>4;
    const side=dx<0?-1:1;
    const outside=[],inside=[],shadow=[],vein=[],rim=[];
    for(let j=0;j<=segments;j++){
      const u=j/segments;
      outside.push(at(u,side));inside.push(at(u,-side));
      shadow.push(at(u,-side*.8));
      vein.push(at(u,side*(.13+.21*sin(phase+u*7))));
      rim.push(at(u,side*.78));
    }
    c.save();c.globalAlpha*=1-ease(spent,3,15);
    strip(c,dry?'#382c19':ink,outside,inside);
    strip(c,dry?'#805528':spent>0?'#4b6633':'#14614a',rim,shadow);
    strip(c,dry?'#b28439':spent>0?'#93a842':'#57b63b',rim,vein);
    // Expose a stripe of woody pith where the green outer skin bends.
    fill(c,dry?'#d2974c':'#e8b34a',[at(.01,-side*.7),at(.37,-side*.55),at(.7,-side*.21),
      at(.38,side*.15),at(.13,-side*.2)]);
    fill(c,dry?'#bc8044':spring,[at(.05,side*.67),at(.3,side*.94),at(.69,side*.7),
      at(.45,side*.43),at(.31,side*.53)]);
    fill(c,dry?'#cc9950':'#fbd65f',[at(.58,-side*.23),at(.71,-side*1.06),at(.88,-side),at(1),
      at(.79,side*.96),at(.73,side*.46)]);
    fill(c,spent>0?'#d7a75d':age<0?spring:cream,[at(.57,side*.85),at(.8,side*1.21),
      at(1),at(.81,-side*.44),at(.71,side*.26)]);
    // The two barbs prise apart in sequence. Keep their tips inside
    // the crown's span even on the smallest planting.
    for(const [i,u] of [.24,.48].entries()){
      const amount=ease(age,-1+i,2.3+i)*(1-wilt);
      if(!amount)continue;
      const k=i?-side:side,base=at(u-.16,k*.67),neck=at(u+.12,k*.64);
      const tip=shift(at(u,k*.77),k*(6.6-i)*amount,-(7.3+i*2.5)*amount);
      const joint=shift(at(u,k*.62),k*2.4*amount,-.6*amount);
      fill(c,ink,[base,joint,tip,neck,at(u+.03,k*.3)]);
      fill(c,dry?'#a06b36':'#bd7c26',[base,joint,tip,at(u+.04,k*.54)]);
      fill(c,dry?'#d8a458':'#fff095',[at(u,k*.78),tip,neck]);
    }
    if(age>=0 && age<6)gleam(c,at(.95),9,.75*(1-ease(age,1,6)));
    if(!dry && snap<1)gleam(c,at(.52),6,snap*.49);
    c.restore();
  }

  // A small curled branch sweeps the lower rim of the footprint. Its
  // two leaves stay folded until the tip passes their respective joints.
  function crook(c,shoot,stem){
    const {phase,scale,dx}=shoot,{at,age,spent,wilt,flex}=stem;
    const open=ease(age,-.35,5.7+.84*sin(phase));
    if(!open || wilt>.9)return;
    const side=(dx<0?1:-1)*(sin(phase)>.7?-1:1);
    const stemBase=at(.21,.54*side);
    const span=scale*(1-.74*wilt)*(1+.14*cos(phase));
    const angle=.12+.28*sin(phase)+.14*flex+wilt;
    function point(u,k=0){
      const a=-angle-4.6*ramp(u,.4,1)**1.26;
      const bend=4.4*ramp(u,.4,1)**1.24;
      const x=15*min(.64,u)+4.2*(sin(bend)-.38*sin(2*bend));
      const y=-11*u+3.7*(cos(bend)-1)+1.1*sin(PI*u);
      return shift(stemBase,side*span*(x*cos(angle)-y*sin(angle)+k*sin(a)),
        span*(x*sin(angle)+y*cos(angle)+k*cos(a)));
    }
    const edge=[],rib=[],shade=[];
    for(let n=0;n<=14;n++){
      const u=open*n/14,w=(1.53-.98*u)*min(1,open*3);
      edge.push(point(u,-w));rib.push(point(u,.17*w));shade.push(point(u,w));
    }
    strip(c,spent>3?'#67411c':ink,edge,shade);
    strip(c,spent>3?'#b7813f':'#a5e551',edge,rib);
    for(const node of [.18,.43]){
      const spread=ease(open,node,node+.32)*(1-wilt);
      if(!spread)continue;
      const p=point(node),d=(node<.3?8:6)*scale*spread;
      blade(c,p,shift(p,side*d*.85,d*(node<.3?.1:-.74)),.33*d,side*.21*d,.88,true,spent>3);
    }
  }

  // Bud leaves flatten first, then the two rolled sets along the stem
  // split, growing from fixed nodes reached by the advancing tip.
  function foliage(c,t,shoot,stem,front){
    const {at,age,spent,wilt,flex,reach}=stem;
    const {phase,scale,dx,dy,planted,z}=shoot;
    const near=sin(phase)>0?1:-1,side=dx<0?-1:1;
    c.save();c.globalAlpha*=1-ease(spent,2,16);
    if(!front && shoot.i%2===0)crook(c,shoot,stem);
    for(const [j,node] of [.045,.105,.29,.43,.58].entries()){
      const k=(j%2?-1:1)*side;
      if(front!==(j<2 && (k*dx+dy)*near>0))continue;
      if(reach<=node)continue;
      const n=clamp(node/reach),since=t-(j<2?planted+1+j:z.at-2+(j-2)*1.65);
      const growth=ease(since,0,j<2?4.5:5.6)*ease(reach,node,node+.17);
      if(!growth)continue;
      const from=at(n,.58*k);
      const s=(j<2?14:j===2?18:j===3?14:10)*scale*growth*(1-.6*wilt)*(1+.14*sin(phase+j));
      const wave=.16*sin(phase+.72*since)*(1-ease(since,5,14));
      const angle=(j<2?1.1:1.58)-growth*.95+.13*flex+wave-wilt*1.63;
      const to=shift(from,s*k*cos(angle),-s*sin(angle));
      const flap=cos(phase+j*.81+since*.63)*(1-ease(since,4,13));
      blade(c,from,to,s*.31,k*s*(.19+wave*.39),.76+.3*flap,j===2 || j===4,spent>3);
      if(j===2){
        const tip=shift(from,k*s*.29,-s*(.86-.53*wilt));
        blade(c,from,tip,s*.155,-k*s*.11,-.8+.2*flap,false,spent>2);
      }
    }
    c.restore();
  }

  // Loose pieces keep the position of the leaf joint on their birth tick.
  function shed(c,t,shoot,front){
    const {z,phase,point,scale,base}=shoot;
    for(let i=0;i<3;i++){
      const birth=z.until+1+2*i;
      const age=t-birth,u=ramp(age,0,23+4*i);
      if(!u || u>=1)continue;
      const a=phase+2.39*i,rest=point(cos(a)*12-7,15*sin(a));
      if(front!==(rest.y>base.y))continue;
      const joint=stalk(shoot,birth).at(.62-.18*i);
      const sway=sin(PI*u),p=shift(blend(joint,rest,u*u),
        (6*cos(phase+u*4)-4)*sway,-(6+2*i)*sway);
      const angle=a+(i%2?-4:5)*u,d=(11-4*u)*scale;
      const tip=shift(p,d*cos(angle),d*sin(angle));
      c.save();c.globalAlpha*=ease(age,0,3)*(1-ease(u,.51,1));
      if(i===2){
        const mid=blend(p,tip,.42);
        fill(c,'#be993f',[p,shift(mid,-1.6,-1),tip,shift(mid,1.4,.5)]);
      }else blade(c,p,tip,.32*d,2.1*cos(angle),cos(1.6*angle),false,u>.43);
      c.restore();
    }
  }
  function impact(c,s){
    const q=s.sequence;
    const hits=q.live?q.hits??[]:[{x:458,y:232,z:0,at:contact}];
    for(const h of hits){
      const age=q.t-h.at;
      if(age<0 || age>=14)continue;
      if(q.live && !s.targets.some(b=>b.id===h.targetId && !b.tags?.['tag:invulnerable']))continue;
      const u=age/14,origin=shift(h,0,-(h.z??0)-5-18*u);
      c.save();c.globalAlpha*=1-ease(u,.24,1);
      gleam(c,origin,12,.84*(1-u));
      for(let i=0;i<5;i++){
        const a=(i-2)*.5+.12*u,r=(12+7*(i%2)+9*u);
        const tip=shift(origin,r*sin(a),-r*cos(a));
        const elbow=shift(blend(origin,tip,.54),cos(a)*2,sin(a)*2);
        const base=blend(origin,tip,u*.82);
        fill(c,i%2?spring:cream,[base,elbow,tip,shift(elbow,-cos(a)*2.7,-sin(a)*2.7)]);
        if(i%2)oval(c,tip,1.55,2.26,gold,a);
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(t<commit || t>=end || q.idle || q.guard || q.live && !q.committed)return;
    const seeds=plantings[q.zoneIndex??0]??plantings[0];
    if(t<85 && !q.detached && on('seedwake-pod'))openPod(c,p,q,front,seeds);
    if(t<seeds[0].z.anchor)return;
    const space=A.direction.space(p,q),sites=[];
    for(const seed of seeds){
      if(t<seed.z.anchor || t>=seed.z.until+36)continue;
      const shoot=site(s,space,seed);
      if(on('seedwake-sow'))scatter(c,q,shoot,front);
      if(shoot.wall || t<shoot.planted)continue;
      sites.push(shoot);
    }
    sites.sort((a,b)=>a.base.y-b.base.y);
    const hooks=!front && on('seedwake-hook'),leaves=on('seedwake-leaf');
    for(const shoot of sites){
      if(!front && on('seedwake-bed'))bed(c,t,shoot);
      if((hooks || leaves) && t<shoot.z.until+16){
        const stem=stalk(shoot,t);
        if(hooks)thorn(c,t,shoot,stem);
        if(leaves)foliage(c,t,shoot,stem,front);
      }
      if(on('seedwake-fall'))shed(c,t,shoot,front);
    }
    if(front && t>=contact && on('seedwake-hit'))impact(c,s);
  }
})();
