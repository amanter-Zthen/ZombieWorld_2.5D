// E-05 K4 · BODY-001 · M-0004 / M-0008 / M-0012
// Local lineage: the approved quake finish of falling in dive.js pries up
// paving at the palms, breaks the lip and drops fragments into late dust.
// Rush and sweep wind the torso. Alternate the loaded side twice, then
// spend both legs on the last deep rupture. More ground and repeat catches
// cost a committed heading and leave a dodgeable gap during the leap.
//
// Tencent, Lian Po, third skill
// https://pvp.qq.com/web201605/herodetail/105.shtml
// The game separates two preparatory blows from the final launch. Keep
// the escalation alone. Here the first two stamps advance underfoot,
// with a single leap saved for the end and no slows or retargeting.
// Kuzey Can, Earth's Wrath, breakdown and original listing
// https://jettelly.com/blog/earth-s-wrath-building-an-earthbending-vfx-in-niagara
// https://www.artstation.com/artwork/Y8GGPK
// Reuse one spatial event for a departing edge, ballistic chips and dust.
// Trade the cage and orbit for staggered banks of torn road.
// Jenny Liu, Light Ground Slam
// https://80.lv/articles/powerful-impact-vfx-with-destruction-in-unreal-engine-5
// Reserve high contrast for the moving impact and the bright fracture
// faces. No full-screen filter. Written descriptions and artist accounts
// inspected. No footage timing or third-party assets used.
(() => {
  'use strict';
  const A=globalThis.Arena;
  // Pulse boundaries are also the renderer's arrival times. One group
  // across all the advancing steps of each pressure front.
  const blows=[
    {at:70,along:16,side:2,steps:[[0,19],[2,30],[4,38]],last:6,
      response:{push:24,span:19,lift:6,hang:16}},
    {at:100,along:16,side:-2,steps:[[0,26],[2,41],[5,54]],last:8,
      response:{push:33,span:25,lift:13,hang:25}},
    {at:167,along:14,side:0,steps:[[0,31],[2,52],[5,69],[8,82]],last:13,
      response:{push:44,span:38,lift:39,hang:44}}
  ];
  const zones=blows.flatMap(({at,along,side,steps,last,response},i)=>
    steps.map(([lag,reach],j)=>({
      shape:'disc',group:i+1,at:at+lag,until:at+(steps[j+1]?.[0]??last+1)-1,
      anchor:at,along,side,reach,response:{...response}
    })));
  const plan={
    id:'crag',element:'E-05',tier:4,path:['dash','attack','quake'],delivery:'strike',
    aim:'manual',focusAfter:2,stops:[['dash'],['dash','attack']],
    contact:{strike:'slam',at:70,zones},commit:55,release:181,tail:229
  };

  const study={
    inputs:[[1,'位移',0],[2,'攻击',20],[3,'震地',53]],decisionSpan:[43,53],
    join:plan.commit,contact:plan.contact.at,peak:177,hold:2,fade:195,
    recoverAt:plan.release,end:plan.tail,strike:plan.contact.strike,
    response:{...blows[0].response},tint:'#ebce92',dust:[],
    beats:[[0,'压步'],[4,'横冲'],[20,'错肩接步'],[29,'开臂横扫'],[43,'转腰收锋'],
      [53,'借势震地'],[62,'进步沉肘'],[70,'一震 · 劈岩'],[81,'反肩跨步'],
      [100,'二震 · 翻脊'],[109,'合膝蓄力'],[116,'蹬地腾身'],[143,'收腿举掌'],
      [155,'折腰下压'],[166,'双足着地'],[167,'三震 · 崩山'],[177,'整层掀开'],
      [181,'卸力提腕'],[200,'崩岩坠地'],[229,'尘息']],
    // The rush makes its entire 78 px. Sweep adds nine over its native
    // fourteen active ticks. From the third edge, all steps are authored.
    x:[[0,316],[4,316],[5,325.4453125,9.140625],[20,394],[28,394],[42,403],
       [52,403],[59,407,.95],[67,415.3,.48],[70,416],[76,416],
       [83,422,1.72],[91,438,1.8],[97,444,.6],[100,445],[110,445],
       [116,448,.78],[143,469.6,.8],[161,484,.8],[166,487],[229,487]],
    z:[[0,0],[115,0],[116,0,4.88],[143,66],[151,60,-1.58],[159,38,-4.1],
       [164,12,-6],[166,0,-6],[167,0],[229,0]]
  };
  const inputSources=[
    {key:1,branch:'rush',detail:'横冲贴近，前脚接住冲势'},
    {key:2,branch:'sweep',detail:'转肩横扫，收臂时腰胯反拧'},
    {key:3,ability:'quake',detail:'借震地的反冲交替进步，最后跃起双掌重砸'}
  ];

  // Rehearsal only. Each rebound starts where the last one stopped.
  // Live play gets its own per-group reactions from the street.
  function react(age,base){
    const t=study.contact+age;
    let x=458,y=232,r;
    for(const b of blows){
      const a=t-b.at;
      if(a<0)break;
      const {push,lift,span,hang}=b.response;
      const root=A.sequence.rootAt(study,b.at);
      const u=x-root.x-b.along,v=y-232-b.side,d=Math.hypot(u,v)||1;
      const dx=u/d,dy=v/d, flight=clamp(a/hang);
      const travel=push*(1-(1-clamp(a/span))**3);
      x+=dx*travel;y+=dy*travel;
      r={x:base.x+x-458,y:base.y+y-232,z:4*lift*flight*(1-flight),
        flash:max(0,23-a),stun:max(0,hang-a),recover:a<hang?0:max(0,hang+14-a),dx,dy};
    }
    return r;
  }


  // The crossing hand follows the leg that carries the next step. Feet
  // use fixed street marks while loaded. The free foot can pass the hip.
  function poses({key,ready,pass}) {
    const stance=(t,p,a,r,l)=>key(t,p,a,r,l,[6,-7,1],[-6,8,1]);
    return [
      ready(0),
      key(4,[1,-2,11.6],[.48,.12,.57,.31,-1],[10,-5,16],[-6,12,21]),
      pass(9),
      key(14,[0,2,14],[.68,-.05,-.71,-.38,-3],[7,13,19],[-9,-7,17],[4,7,6],[-5,-12,6]),
      key(18,[0,4,12],[.57,.09,-.94,-.53,-2],[4,10,16],[-9,-6,15],[5,12,3],[-5,-11,4]),
      key(20,[0,4,12],[.54,.1,-.84,-.57,-2],[4,9,16],[-10,-5,17],[5,11,1],[-5,-10,1]),
      // Keep the M-0008 open-arm sweep active from 29 through 42.
      key(25,[.7,1,12.3],[.36,.19,.37,-.15,-1],[13,0,22],[-9,11,25],[5,11,1],[-6,-6,4]),
      key(28,[.3,0,13],[.29,.23,.84,.25,-1],[17,-4,23],[-9,12,26],[5,11,1],[-6,1,6]),
      key(31,[0,2,13.7],[.42,.17,.41,-.12,-1],[20,7,21],[-13,9,25],[5,9.95,1],[-6,9,4]),
      key(35,[0,3,13.8],[.35,.08,-.42,-.48,-1],[10,23,22],[-15,0,23],[5,6.5,1],[-6,12.5,1]),
      key(39,[-1,3,13],[.41,-.21,-.93,-.36,-1],[-5,21,24],[-11,-7,19],[5,3.05,1],[-6,9.05,1]),
      key(43,[-1,1,11.8],[.52,-.29,-1.14,-.24,-2],[-11,14,24],[-9,-9,19],[5,-3,4],[-6,8,1]),
      key(48,[-1,-1,12],[.42,-.19,-.92,-.18,-1],[-8,9,29],[-10,-7,21],[5,-6,1],[-6,8,1]),
      key(52,[0,-2,12.8],[.28,-.07,-.43,.02,-1],[1,7,32],[-13,1,19],[5,-6,1],[-6,8,1]),
      // First compression. Roll off the planted left leg, right palm
      // leading, left wrist braced just behind it.
      key(55,[0,-.5,14],[.08,.06,.03,.19,1],[9,3,36],[-9,12,22],[5,-6.4,2],[-6,7,1]),
      key(59,[.4,.2,15.7],[-.05,.18,.43,.04,1],[12,-4,38],[-6,16,26],[6,-4,6],[-6,4,1]),
      key(63,[1,1,14.9],[.24,.25,.41,-.32],[11,6,35],[-7,18,24],[6,9,5],[-6,-.3,1]),
      key(67,[.5,2,11.2],[.73,.26,-.06,-.38,-2],[10,22,15],[-5,21,13],[6,9.7,1],[-6,-4.3,1]),
      key(70,[0,2.6,8],[1.04,.23,-.28,-.32,-3],[6,17,2.5],[-6,15,5.1],[6,9,1],[-6,-5,1]),
      key(73,[.6,1.3,7],[1.19,.18,-.34,-.28,-3],[6,17,2.5],[-6,15,3.3],[6,9,1],[-6,-5,1]),
      key(76,[1,.1,8.7],[.91,.03,-.11,-.24,-2],[8,15,6],[-10,13,10],[6,9,1],[-6,-5,1]),
      // The rebound feeds a longer opposite step. The loaded foot now
      // stays on the first lip while the left ankle passes it.
      key(81,[1,1,12.6],[.48,-.12,-.52,-.12,-1],[7,18,16],[-11,5,25],[6,6,1],[-7,-2,6]),
      key(85,[0,1,15],[.15,-.19,-.82,.23],[4,17,23],[-12,-7,35],[6,-.7,1],[-6,7,8]),
      key(90,[-.6,0,16.7],[-.12,-.18,-.55,.46,1],[9,10,29],[-11,-9,39],[6,-11,1],[-6,13,4]),
      key(94,[-1,1,14.5],[.29,-.26,-.23,.39,-1],[8,17,27],[-13,7,35],[6,-14,5],[-6,11.1,1]),
      key(97,[-1,2,11.3],[.77,-.31,.26,.41,-2],[7,21,15],[-9,23,15],[6,-12,3],[-6,9,1]),
      key(100,[-.4,2.6,8.4],[1.08,-.23,.32,.32,-3],[6,16,3.8],[-7,17,2.5],[6,-9,1],[-6,8,1]),
      key(104,[-.5,.7,6.5],[1.21,-.14,.25,.3,-3],[6,16,2.5],[-7,17,2.5],[6,-9,1],[-6,8,1]),
      key(109,[0,-2,8.5],[.87,.09,.35,.24,-2],[11,3,8],[-10,7,7],[6,-9,1],[-6,8,1]),
      // Fold against the second recoil. Straighten the legs before the
      // arms pass the chest, tuck at the apex, then outrun the falling grit.
      key(113,[1,-2.5,9.2],[.62,.12,.31,.17,-1],[10,-9,13],[-9,-8,14],[6,-10,1],[-6,7,1]),
      key(116,[.2,1,16.8],[.26,.03,.04,.08],[8,7,20],[-9,10,24],[6,-12,2],[-6,5,1]),
      key(121,[0,2,18.3],[.13,-.08,-.21,-.14],[10,14,32],[-8,16,35],[5,-11,6],[-6,6,7]),
      key(129,[0,1,17.8],[.09,-.17,-.23,.04,1],[13,8,38],[-12,7,41],[5,-12,10],[-6,10,12]),
      key(138,[0,0,16],[-.15,-.16,.26,.37,2],[9,-5,42],[-10,-8,40],[6,-9,12],[-7,11,15]),
      key(143,[0,-1,15],[-.28,-.04,.59,.48,2],[7,-11,40],[-7,-12,38],[6,-8,13],[-6,10,14]),
      key(150,[0,-.2,16],[-.21,.13,.45,.2,1],[7,-13,39],[-6,-11,41],[6,-11,10],[-6,11,10]),
      key(155,[.4,1.2,17],[.16,.09,.17,.06],[8,1,44],[-9,5,42],[6,-11,8],[-6,9,7]),
      key(160,[.6,2,15.8],[.58,.06,-.1,-.07,-2],[9,23,31],[-9,24,29],[6,-10,5],[-6,9,4]),
      key(164,[0,2,13],[.78,.06,-.12,-.04,-2],[9,23,18],[-8,22,17],[6,-8,3],[-6,9,2]),
      stance(166,[0,2.4,10.8],[.93,.05,-.09,-.01,-3],[8,21,8],[-9,20,7]),
      stance(167,[0,2,8.8],[1.07,.02,-.05,.07,-3],[8,17,2.6],[-9,17,2.6]),
      stance(171,[0,1,6.1],[1.31,.05,.08,.11,-3.6],[8,17,2.6],[-9,17,2.6]),
      stance(175,[-.4,-1,6.8],[1.13,.09,.24,.17,-3],[8,17,2.6],[-9,17,3.5]),
      stance(181,[0,-1.3,9.6],[.76,.13,.37,.24,-1],[10,11,9],[-8,14,15]),
      stance(189,[0,-.7,13.8],[.34,.11,.42,.26,-1],[10,4,16],[-6,13,22]),
      key(197,[0,.5,16],[.13,.04,.26,.2],[9,4,19],[-6,11,25],[5,-6,2],[-5,7,1]),
      key(203,[0,0,16.95],[.065,.01,.21,.19],[8,4,20.5],[-6,10,24.3]),
      ready(study.end)
    ];
  }

  const {cos,sin,hypot,min,max,PI} = Math;
  const clamp = x => min(1,max(0,x));
  const ramp = (x,a,b) => clamp((x-a)/(b-a));
  const mix = (a,b,k) => a+(b-a)*k;
  const between = (a,b,k) => [mix(a[0],b[0],k),mix(a[1],b[1],k)];
  const brake = k => 1-(1-k)**2;
  const ink='#161c26', chalk='#fff1cb';
  function fill(c,color,points) {
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++) c.lineTo(points[i][0],points[i][1]);
    c.closePath();
    c.fill();
  }
  // Asymmetric taper, broad near the struck end and shaved at the tip.
  function split(c,a,b,w,color,bend=0) {
    const x=b[0]-a[0],y=b[1]-a[1],d=hypot(x,y);
    if(d<.1 || w<=0)return;
    const n=-y/d,m=x/d;
    const at=(k,h)=>[a[0]+x*k+n*h,a[1]+y*k+m*h];
    fill(c,color,[a,at(.22,w*.69),at(.62,bend+w*.34),b,at(.51,bend-w*.31),at(.08,-w*.34)]);
  }

  function socket(space,q,t,side=1) {
    const at={...q,t}, p=A.projected(space.root(t));
    return A.performance.grip(p,at,side);
  }


  // A sheaf of displaced air remembers successive reach-limited wrists.
  // Most of each fall is deliberately quiet. The short air wedge catches
  // up with the stopping hands as the fracture starts.
  const swipes=[
    [27,43,1,4.6],[60,70,1,5],[90,100,-1,6],
    [151,167,-1,7],[153,167,1,9]
  ];
  function shear(c,p,q,space,front) {
    if(q.detached)return;
    const alpha=c.globalAlpha;
    for(const [from,until,side,size] of swipes){
      const t=q.t;
      if(t<=from || t>=until+4 || (from>43 && q.live && !q.committed))continue;
      const reach=ramp(t,from,from+6)*ramp(t,until+4,until);
      const sweep=from===27;
      let prev;
      for(let at=min(t,until);at>=max(from,t-9);at--){
        const g=at===t?A.performance.grip(p,q,side):socket(space,q,at,side);
        const {x,y,forearm:v}=g;
        const k=1-(t-at)/10, u=ramp(at,from,until);
        const thrust=(sweep?11:6)*sin(PI*u),w=size*k;
        const tip=[x+v.x*w+thrust*(q.dx??1),y+v.y*w+thrust*((q.dy??0)*.65-u*.64)];
        const inner=[x-v.x*w*.78,y-v.y*w*.78];
        if(prev && g.front===front){
          const rim=between(tip,inner,.3);
          c.globalAlpha=alpha*k*reach;
          fill(c,sweep?'#abc7c774':'#f9ce826e',[prev.tip,tip,inner,prev.inner]);
          fill(c,sweep?'#eaf3efd0':'#ffebbfde',[tip,rim,between(prev.tip,prev.inner,.14),prev.tip]);
          if(k>.25 && k<.87){
            const edge=between(tip,inner,-.35),next=between(prev.tip,prev.inner,-.31);
            split(c,edge,next,1.1,sweep?'#d6eeef':'#ffe1a4');
          }
        }
        prev={tip,inner};
      }
    }
  }

  // The elevations and seams use one terrain frame per strike. Locations
  // remain fixed after the actor steps, launches or returns to free play.
  function field(space,s,b){
    const q=s.sequence,dx=q.dx??1,dy=q.dy??0;
    const root=space.root(b.at),x=root.x+dx*b.along-dy*b.side,y=root.y+dy*b.along+dx*b.side;
    const center={x,y},covered=q.live && s.map?.props?.length;
    if(covered && A.street.blocked(s,root,center))return;
    const point=(u,v,z=0)=>[x+u*dx-v*dy,y+u*dy+v*dx,z];
    const blocked=([px,py])=>covered && A.street.blocked(s,center,{x:px,y:py});
    return {x,y,point,blocked};
  }

  // Different fault directions and lever lengths distinguish the three
  // shocks even as silhouettes. Row = hinge, azimuth, length, width,
  // thickness, peak angle, start, time to peak, fall and optional throw.
  const shelves=[
    [
      [-5,-7,-2.53,20,12,8,.81,0,5,15],
      [5,-6,-.88,26,17,9,.78,1,5,16],
      [9,2,.18,25,15,9,.68,2,5,17],
      [0,9,1.08,21,13,7,.58,2,5,16],
      [-15,9,2.41,15,11,6,.56,3,5,14]
    ],[
      [-11,-9,-2.36,30,20,12,.94,1,6,19],
      [3,-13,-1.17,32,19,10,.79,2,6,22],
      [10,-6,-.44,40,18,14,.98,1,7,20],
      [14,4,.41,36,21,11,.84,2,6,23],
      [-2,9,1.13,28,15,9,.7,1,5,19],
      [-20,11,2.66,27,19,10,.78,2,6,22],
      [24,20,.73,19,12,6,.58,5,5,18],
      [-10,25,2.08,21,14,7,.56,4,5,17]
    ],[
      // The final strike prises apart two long banks. The outer caps
      // continue rotating after tearing clear of the rooted lower bed.
      [-12,-7,-2.6,53,31,17,1.11,3,7,25,20],
      [6,-11,-1.13,54,33,19,.97,2,8,26,22],
      [-29,-21,-2.89,43,21,14,.88,5,6,23,14],
      [21,-12,-.41,53,26,17,1.04,4,7,26,18],
      [-6,-33,-1.91,38,22,12,.69,4,7,24],
      [10,8,.35,43,22,13,.92,2,6,26,15],
      [-14,11,2.61,40,24,13,.8,2,7,22,14],
      [4,16,1.06,32,19,9,.78,2,6,23],
      [-11,23,1.98,33,19,9,.7,3,6,20],
      [32,16,.82,38,19,10,.71,5,6,22],
      [-39,13,2.82,33,19,8,.72,4,6,25],
      [47,-9,.04,28,19,10,.59,6,5,23],
      [31,-38,-.75,29,17,9,.67,6,6,24],
      [-30,-36,-2.44,31,14,8,.63,7,5,22],
      [2,39,1.5,29,18,8,.56,7,6,23]
    ]
  ].map((rows,stage)=>rows.map(([u,v,yaw,l,w,h,cant,lag,rise,land,throwBy=0],i)=>{
    const a=cos(yaw),b=sin(yaw);
    const cut=i%2
      ? [[0,-.3],[.13,-.51],[.83,-.47],[1,-.28],[.74,.38],[.68,.54],[.06,.37]]
      : [[0,-.32],[.11,-.54],[.69,-.43],[1,-.27],[.95,.1],[.47,.47],[.04,.34]];
    const outline=cut.map(([x,y])=>[x*l,y*w]);
    const rock={u,v,a,b,l,w,h,cant,lag,rise,land,i,stage,outline};
    if(throwBy){
      const left=between(outline[1],outline[2],.46+i%3*.05);
      const right=between(outline[5],outline[6],.22+i%3*.03);
      rock.pieces=[
        {...rock,outline:[outline[0],outline[1],left,right,outline[6]]},
        {...rock,throwBy,outline:[left,outline[2],outline[3],outline[4],outline[5],right]}
      ];
    }
    return rock;
  }));

  // Clip every face at the road, including the mineral bedding on the
  // freshly exposed front. A slab recedes into its own cut on the return.
  function surface(poly) {
    const out=[];
    let p=poly.at(-1);
    for(const q of poly){
      if((p[2]<0)!==(q[2]<0))out.push([...between(p,q,p[2]/(p[2]-q[2])),0]);
      if(q[2]>=0)out.push(q);
      p=q;
    }
    return out;
  }
  function face(c,points,color) {
    const poly=surface(points);
    if(poly.length<3)return;
    fill(c,color,poly.map(([x,y,z])=>[x,y-z]));
  }
  const lerp3=(a,b,k)=>[...between(a,b,k),mix(a[2],b[2],k)];
  const cross=(a,b,d)=>(b[0]-a[0])*(d[1]-d[2]-a[1]+a[2])-(d[0]-a[0])*(b[1]-b[2]-a[1]+a[2]);
  const palette=['#121a24','#252836','#3b3942','#5f5454','#8e725a','#b79872','#e3c390','#f9dea1'];
  function joint(rock,age,point) {
    const {u,v,a,b,l,cant,rise,land,i}=rock;
    const lift=brake(ramp(age+.15,0,rise)),fall=ramp(age,rise,land);
    const bounce=ramp(age,land,land+5);
    const k=lift*(1-fall*fall);
    const angle=cant*k+.09*sin(PI*bounce),ct=cos(angle),st=sin(angle);
    const shove=(2+i%3)*lift*(1-.6*fall);
    const up=k*(1.4+.06*l)+1.6*sin(PI*bounce)-3*ramp(age,land+3,land+8);
    return (x,y,z=0)=>{
      const f=ct*x-st*z+shove;
      return point(u+a*f-b*y,v+b*f+a*y,up+st*x+ct*z);
    };
  }



  // A torn cap peels about its centre of mass. The first free sample
  // coincides with its parent hinge. The socket on the ground stays put.
  function hinge(r,age,point) {
    const {a,b,l,h,i,rise,throwBy,land,cant}=r;
    if(!throwBy || age<=rise)return joint(r,age,point);
    const ox=.75*l,oz=-h*.45;
    const [x,y,z]=joint(r,rise,(u,v,w)=>[u,v,w])(ox,0,oz);
    const u=ramp(age,rise,land+3),bounce=ramp(age,land+3,land+10);
    const spin=i%2?-1:1;
    const theta=mix(cant,spin*.08,u)+spin*sin(PI*u)*.75;
    const roll=spin*(.34+sin(PI*u))*sin(PI*u);
    const v=throwBy*u, drift=spin*v*.47;
    const bottom=mix(z,.35*h,u)+4*throwBy*u*(1-u)+16*bounce*(1-bounce)-h*bounce;
    const ct=cos(theta),st=sin(theta),cr=cos(roll),sr=sin(roll);
    return (f,d,k=0)=>{
      const ahead=(f-ox)*ct-(k-oz)*st;
      const height=(f-ox)*st+(k-oz)*ct;
      const across=d*cr-height*sr;
      return point(x+a*(ahead+v)-b*(across+drift),y+b*(ahead+v)+a*(across+drift),bottom+d*sr+height*cr);
    };
  }

  function slab(c,r,age,point) {
    const {outline,h,i,l}=r, transform=hinge(r,age,point);
    const top=outline.map(([x,y])=>transform(x,y));
    const foot=outline.map(([x,y])=>transform(x*.94+l*.016,y*.95,-h));
    const lip=top.map((q,j)=>lerp3(q,foot[j],.1+.08*((j+i)%3)));
    const flash=age<4+r.stage;
    const n=top.length;
    for(let j=0;j<n;j++){
      const k=(j+1)%n;
      const a=top[j],b=top[k],d=foot[k],e=foot[j];
      if(cross(a,e,d)<=0)continue;
      const nx=b[1]-a[1],ny=a[0]-b[0],sun=(-.81*nx+.49*ny)/(hypot(nx,ny)||1);
      const tint=2+Math.round(sun);
      face(c,[a,e,d,b],palette[tint]);
      const left=lerp3(a,e,.48+.06*(j%3)),right=lerp3(b,d,.48+.06*(k%3));
      face(c,[lip[j],lip[k],lerp3(b,d,.78),lerp3(a,b,.47)],palette[tint+1]);
      face(c,[left,right,lerp3(right,d,.19),lerp3(left,e,.08)],palette[tint+2]);
      face(c,[a,b,lip[k],lerp3(lip[j],a,.24)],flash?'#e9c581':palette[tint+2]);
      face(c,[e,d,lerp3(b,d,.74)],ink);
    }
    if(cross(top[0],top[1],top[2])<=0)return;
    const center=top.reduce((m,p)=>m.map((q,k)=>q+p[k]/n),[0,0,0]);
    face(c,top,palette[i%2?4:5]);
    face(c,[top[0],top[1],top[2],lerp3(top[0],center,.63)],'#706263');
    face(c,[top[2],top[3],top[4],lerp3(top[2],center,.72)],'#ac906e');
    for(let j=0;j<n;j++){
      const a=top[j], b=top[(j+1)%n];
      const lit=(b[0]-a[0])-(b[1]-a[1])>0;
      const edge=lerp3(a,center,.09+.06*((j+i)%3));
      const nick=lerp3(lerp3(a,b,.6),center,(i+j)%3===0 ? .46:.14);
      face(c,[a,b,nick,edge],lit?(flash?chalk:palette[6]):palette[3]);
      if((i+j)%4===0)face(c,[edge,nick,lerp3(edge,center,.67)],palette[3]);
    }
    const p=lerp3(top[1],top[2],.69),q=lerp3(top[n-3],top[n-2],.31);
    const vein=lerp3(p,q,.39);
    face(c,[p,lerp3(vein,top[3],.19),q,lerp3(vein,top[3],.08)],flash?'#ffe3a3':'#dbbd90');
    face(c,[top[n-2],lerp3(top[n-2],top[n-3],.19),lerp3(top[2],top[n-2],.42)],'#483e40');
  }

  function upheaval(c,bed,rows,t,front){
    const {point,blocked}=bed,queue=[],alpha=c.globalAlpha;
    for(const r of rows){
      const age=t-r.lag;
      if(age<0 || age>=r.land+10)continue;
      const {u,v,a,b,l}=r;
      const ground=point(u+a*l*.6,v+b*l*.6);
      if(blocked(ground)||blocked(point(u+a*l*.9,v+b*l*.9)))continue;
      const depth=ground[1]-bed.y;
      // The tall back bank frames the head. Let selected low plates pass
      // across the ankles without ever concealing the palm catch or face.
      const near=depth>8 && r.h<=11 && depth>r.l*.42;
      if(!front){
        const pit=r.outline.map(([x,y])=>point(u+a*x-b*y,v+b*x+a*y));
        c.globalAlpha=alpha*ramp(age,r.land+8,r.land-3);
        fill(c,'#957257',pit);
        fill(c,'#412e29',pit.map(p=>between(p,ground,.09)));
        fill(c,'#111820',pit.map(p=>between(p,ground,.24)));
        c.globalAlpha=alpha;
        if(r.pieces && age>r.rise && age<=r.land+3){
          const p=hinge(r.pieces[1],age,point)(l*.75,0,0);
          split(c,[p[0]-l*.34,p[1]],[p[0]+l*.34,p[1]+1],r.w*.58,'#0d131c94');
        }
      }
      if(near!==front)continue;
      for(const part of r.pieces??[r])queue.push({r:part,age,depth});
    }
    queue.sort((a,b)=>a.depth-b.depth);
    for(const tile of queue)slab(c,tile.r,tile.age,point);
  }


  // Each jagged seam grows only as far as the current collision step.
  // The trailing cuts stay on the road while an undercut of pale silt
  // breaks into separate crests and runs out past the last active lip.
  const fronts=blows.map((b,i)=>zones.filter(z=>z.group===i+1));
  function fault(c,bed,t,index,front) {
    const {point,blocked}=bed,group=fronts[index],start=group[0].at;
    const band=group.findLast(z=>z.at<=start+t);
    if(!band)return;
    const r=band.reach,end=group.at(-1).reach,last=group.at(-1).until-start;
    const gone=ramp(t,last+1,last+9),wear=ramp(t,last+27+index*6,last+4);
    const alpha=c.globalAlpha;
    if(!wear)return;
    const n=10+index*4;
    for(let i=0;i<n;i++){
      const a=i*2*PI/n+.46*index+.095*sin(i*6.9),b=cos(a),d=sin(a);
      const at=(f,s,h=0)=>{const [x,y]=point(b*f-d*s,d*f+b*s);return [x,y-h];};
      const k=(i*7+index*3)%11/11,width=2.4+index*1.1;
      const distance=min(r,end*(.72+.28*k));
      const e=at(distance,0);
      if(blocked(e))continue;
      if(!front){
          const from=at(2,1),p=at(end*.26,4*k-3),q=at(min(distance*.86,end*.44),3-6*k);
        c.globalAlpha=alpha*wear;
        split(c,from,p,width+1,ink);
        split(c,p,q,width*.81,ink);
        split(c,q,e,width*(.5+.42*k),ink);
        split(c,[q[0],q[1]+1.3],e,width*.36,t<last?'#e7ba76':'#a88c73');
        if(i%3===1 && distance>.58*end)split(c,q,at(distance*.88,8+4*k),1.6,'#25212a');
        if(t<7) {
          c.globalAlpha=alpha*(1-t/7);
          split(c,from,p,width*.51,chalk);
          split(c,p,q,width*.32,'#fec973');
        }
      }
        if(t>=last+5 || i%5===3 || (e[1]>bed.y+9)!==front)continue;
      const lag=(i*7%3)*.5;
      const u=ramp(t+.7-lag,-1,last+5),w=(6+index*3)*(1-u*.68);
      const f=r*(.93+.061*sin(i*2.4))+gone*7;
      const h=(.4+k)*w*(1-u*u);
      const span=(.68+.51*k)*PI*r/n;
      // Long shearing flanks shred into an asymmetric low roll. Its
      // two tips separate as pressure leaves, before the larger dust.
      const a0=at(f-w*1.14,-span*.81),a1=at(f-w*.16,-span,h*.46);
      const a2=at(f+w*.08,-span*.36,h),a3=at(f-w*.09,span*.04,h*.44);
      const a4=at(f-w*.2,span*.57,h*.7),a5=at(f-w*.78,span*1.18);
      const a6=at(f-w*.55,span*.11,h*.28);
      c.globalAlpha=alpha*(1-u*u)*clamp((t+1-lag)*.84);
      fill(c,'#b58c66bb',[a0,a1,a2,a3,a4,a5,a6]);
      fill(c,'#ead3a6',[a1,a2,a3,a4,a5,at(f-w*.42,-span*.05,h*.39)]);
      split(c,a1,a2,2.1*(1-u),chalk);
      if(i%3===0)split(c,a3,a5,1.65*(1-u),chalk);
    }
    c.globalAlpha=alpha;
  }

  // Forearm silhouettes remain visible at the bright contact. The two
  // short hand strikes tip opposite ways. Both bring up the last rift.
  function bite(c,space,q,index,age,front) {
    if(age<0 || age>=9)return;
    const alpha=c.globalAlpha;
    const at=blows[index].at;
    for(const sign of [1,-1]){
      const g=socket(space,q,at,sign);
      if(front!==g.front)continue;
      const strength=index===2?1.36:sign===(index? -1:1)?1:.65;
      const u=age/9,span=(1-u*u)*strength;
      const foot=[g.x,g.y+2];
      c.globalAlpha=alpha*(1-u*u);
      for(let i=0;i<5;i++){
        const side=(i-2)*.69+sign*.82;
        const x=(q.dx??1)*cos(side)-(q.dy??0)*sin(side);
        const y=(q.dy??0)*cos(side)+(q.dx??1)*sin(side);
        const length=strength*(10+i*7%13)*(1+u*.46);
        const tip=[g.x+x*length,g.y+y*length*.59-(4+i*3%8)*span];
        split(c,between(foot,tip,u),tip,4.2*span,'#e0af6c');
        split(c,between(foot,tip,u),between(foot,tip,.78),2.4*span,chalk);
      }
    }
    c.globalAlpha=alpha;
  }

  // Read the hit ledger, never the nearest body. A previous group can
  // have landed while the current one missed or met an immune target.
  function contact(c,s,index,age){
    if(age<0 || age>blows[index].last+12)return;
    const q=s.sequence,alpha=c.globalAlpha;
    const sparks=q.live?(q.hits??[]).filter(h=>h.group===index+1)
      :s.targets.map(v=>({at:blows[index].at,targetId:v.id}));
    for(const h of sparks){
      const a=q.t-h.at,target=s.targets.find(v=>v.id===h.targetId);
      if(!target || a<0 || a>=12)continue;
      const u=a/12, p=A.projected(target);
      const base=[h.x??p.x,(h.y??p.y)-(h.z??0)],tip=[p.x,p.y-p.z-7];
      c.globalAlpha=alpha*(1-u*u);
      const d=target.dx??1,side=target.dy??0;
      const root=between(base,tip,.48+.52*u);
      for(let i=-2;i<=2;i++){
        const thrust=(6+index*2)*(1+u),fan=i*(3+u*4);
        const x=d*thrust-side*fan+i*3.8,y=side*thrust+d*fan-13+1.7*i*i;
        const end=[tip[0]+x,tip[1]+y];
        split(c,between(root,end,u),end,(2.4+index)*(1-u),i%2?'#e4b675':chalk);
        if(i%2 && a>=2)chip(c,end[0],end[1]+8*u*u,1.4+index*.36,i+u*5,5);
      }
    }
    c.globalAlpha=alpha;
  }

  function chip(c,x,y,r,angle,tone) {
    const co=cos(angle)*r,si=sin(angle)*r;
    const p=(u,v)=>[x+u*co-v*si,y+u*si+v*co];
    const a=p(-1,-.17),b=p(-.2,-.78),d=p(1,-.35),e=p(.58,.54),f=p(-.6,.69);
    fill(c,ink,[a,b,d,e,f]);
    fill(c,palette[tone],[a,b,d,p(.34,.24),p(-.68,.35)]);
    fill(c,'#ead2a0',[a,b,d,p(-.18,-.24)]);
  }


  function flecks(c,t,bed,rows,front) {
    const {point,blocked}=bed,alpha=c.globalAlpha;
    for(const r of rows)for(let j=0;j<(r.stage===2?3:2);j++){
      const {i,lag,rise,a,b,outline}=r, n=i*3+j, start=rise-3+j;
      const age=t-lag-start,life=12+(n*5)%10+r.stage*2;
      if(age<0 || age>=life+10)continue;
      const [x,y,z]=joint(r,start,point)(...outline[2+j]);
      if(blocked([x,y]))continue;
      const u=clamp(age/life),bounce=ramp(age,life,life+6);
      const length=(8+n*11%15+r.stage*4)*(u+.18*bounce),side=(j-1)*u*(7+i*.5);
      const [tx,ty]=point(a*length-b*side,b*length+a*side);
      const cx=x+tx-bed.x,cy=y+ty-bed.y;
      if((cy>bed.y+5)!==front || blocked([cx,cy]))continue;
      const h=z*(1-u)+.14*life*life*u*(1-u)+11*bounce*(1-bounce);
      const radius=(j===1?2.9:1.7)*(.77+.11*(n%5)+r.stage*.14);
      c.globalAlpha=alpha*ramp(age,life+10,life+3);
      split(c,[cx-radius,cy],[cx+radius,cy],radius*.74,'#10151d95');
      chip(c,cx,cy-h-radius*.6,radius,i+u*(j===2?-5:3.6)+bounce,4+n%2);
      if(j===1 && u<.63)split(c,[cx-2,cy-h+1],[cx-4,cy-h+5],1.1,'#eddfb2');
    }
    c.globalAlpha=alpha;
  }

  // Broken rolls of two-tone silt. The lowest folds race along the street
  // before the upper scallops tip backwards and the inner mass thins out.
  function drift(c,x,y,dx,dy,k,size,alpha) {
    if(k<=0 || k>=1)return;
    const swing=k*PI;
    const bx=x+dx*brake(k),by=y+dy*brake(k);
    const fade=alpha*clamp(k*8)*(1-k*k);
    const side=dx<0?-1:1;
    c.globalAlpha=fade*.64;
    split(c,[x,y],[bx+dx*.32,by-1],size*.38,'#d5b38a',1);
    for(let j=0;j<4;j++){
      const phase=swing*(1+j*.14)+j*.92;
      const r=size*(.43+.18*(j%3))*sin(swing*.91);
      const cx=bx+side*(j*size*.39+cos(phase)*size*.55);
      const cy=by-r*(.36+.65*sin(phase))-k*(size*.71+j*1.48);
      c.globalAlpha=fade*(j%2 ? .49:.66);
      c.fillStyle=j%2?'#957a68':'#b4987c';
      c.beginPath();
      c.moveTo(cx-r*1.88,cy+r*.54);
      c.quadraticCurveTo(cx-r*.31,cy-r*.03,cx-r*.42,cy-r*.75);
      c.bezierCurveTo(cx+r*.32,cy-r*1.52,cx+r*1.44,cy-r*.2,cx+r*.84,cy+r*.54);
      c.lineTo(cx-r*.23,cy+r*.68);
      c.closePath();c.fill();
      split(c,[cx-r*.57,cy-r*.48],[cx+r*.59,cy-r*.72],r*.27,'#f0d6ae',-r*.12);
    }
  }


  function dust(c,t,bed,rows,front) {
    const {point,blocked}=bed,alpha=c.globalAlpha;
    for(const r of rows){
      const {u,v,a,b,l,lag,land,i,stage}=r;
      const [x,y]=point(u+l*a*.78,v+l*b*.78),[fx,fy]=point(u+l*a,v+l*b);
      if((y>bed.y+7)!==front || blocked([fx,fy]))continue;
      const dx=(fx-x)*3,dy=(fy-y)*3;
      if(i%3!==2)drift(c,x,y,dx,dy,(t-lag-1)/(21+i%5),6+stage*2+i%3,alpha*.92);
      drift(c,x,y,-dx*.41,-dy*.33,(t-lag-land)/(18+i%6+stage*2),5+stage*2+i%2,alpha*.82);
    }
    c.globalAlpha=alpha;
  }

  function kickup(c,q,space,front){
    const {t}=q;
    if(t<116 || t>=151)return;
    const foot=A.performance.joints(A.projected(space.root(116)),{...q,t:116}).lf;
    const age=t-116,alpha=c.globalAlpha;
    const dx=q.dx??1,dy=q.dy??0;
    const x=foot.x,y=foot.y+1;
    for(let i=0;i<8;i++){
      const side=(i%2?1:-1)*(2+(i*13)%17),life=16+i*7%15;
      const u=age/life;
      if(u>=1)continue;
      const behind=6+(12+i%3*11)*u;
      const cx=x-dx*behind-dy*side*u,cy=y-dy*behind+dx*side*u;
      if((cy>y)!==front)continue;
      const height=.16*life*life*u*(1-u);
      c.globalAlpha=alpha*clamp((1-u)*5);
      chip(c,cx,cy-height,1.7+i%3*.47,i+5*u,4+i%2);
      if(u<.52)split(c,[cx,cy-height],[cx+dx*4,cy-height+9],1.4,'#d4c6a9');
    }
    if(!front)drift(c,x,y,-dx*28,-dy*28,age/33,10,alpha);
    c.globalAlpha=alpha;
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t}=q;
    if(t<27 || t>=study.end || q.settle)return;
    const space=A.direction.space(p,q);
    c.save();
    const alpha=c.globalAlpha;
    if(on('crag-cut'))shear(c,p,q,space,front);
    c.globalAlpha=alpha;
    if(!q.live || q.committed){
      if(on('crag-lift'))kickup(c,q,space,front);
      for(const [i,b] of blows.entries()){
        const age=t-b.at;
        if(age<0 || age>=62)continue;
        const bed=field(space,s,b);
        if(!bed)continue;
        const rows=shelves[i];
        if(on('crag-silt'))dust(c,age,bed,rows,front);
        if(on('crag-split'))fault(c,bed,age,i,front);
        if(on('crag-shelf'))upheaval(c,bed,rows,age,front);
        if(on('crag-press'))bite(c,space,q,i,age,front);
        if(on('crag-flint'))flecks(c,age,bed,rows,front);
        if(front && on('crag-impact'))contact(c,s,i,age);
      }
    }
    c.restore();
  }

  A.arts.crag={
    id:'crag',title:'撼岳三叠',source:'Arena/samples/crag.js',element:'E-05',tier:4,kind:'combo',ready:1798392988395,
    idea:'横冲接横扫，把转腰的劲送进震地的双掌。左右交替领掌，借岩层反震连进两步，再腾身重砸，掀开整片路面。',
    scale:'震地原本只震开身边一圈。这一式能沿路追击，三次落掌范围逐次扩大，末震把人高高掀起。出掌后不能转向，腾空时对手有机会撤出落点。',
    poseNote:'横扫收臂，右掌先沉。换脚翻肩，左掌领第二震。屈膝蹬起，收腿举臂，双脚先着地，双掌紧跟着砸下。提腕就能再动，碎石自行回落。',
    inputSources,plan,study,poses,react,draw,drawLive:draw,
    layers:[
      {id:'crag-shelf',name:'叠岩崩落',at:178},
      {id:'crag-cut',name:'横扫与坠掌',at:162},
      {id:'crag-press',name:'掌根迸尘',at:101},
      {id:'crag-split',name:'三叠裂浪',at:174},
      {id:'crag-lift',name:'蹬地卷砂',at:128},
      {id:'crag-flint',name:'断面飞石',at:182},
      {id:'crag-silt',name:'崩塌尘幕',at:194},
      {id:'crag-impact',name:'受击石屑',at:169}
    ]
  };
})();
