// E-05 K3 · BODY-001 · BP-JUMP M-0009 → BP-ATK M-0007 → fault.
// fault.js: keep the heel, a shallow kick at ankle height and the delayed
// uplift. Launch a file of enemies past the first one. Trade the single's
// quick interception for a committed landing line. A shorter branch could
// turn the heel sideways and pry up one broad step to check a flank.
// strata.js uses many banks. crag.js repeats the whole palm strike. Here
// a single split feeds five slanted pieces of the same bed of stone.
//
// References read for timing, silhouette and interaction. Original drawings.
// Grinding Gear Games, Harvest, Sunder and Perforate
// https://www.pathofexile.com/forum/view-thread/2871858
// The slower cascade gives successive arrivals weight. Keep the sections
// contiguous across the ground and share one hit, without secondary blasts.
// Stefan Jevremović, critique of Ground Spike Attack, post 6
// https://realtimevfx.com/t/ground-spike-attack-aaron-harley-bishop/6782/6
// Offset opening, piled road and breakthrough. Translate a cut solid through
// the floor so its chipped top keeps its size right up to the last fragment.
// Philip Gosney, Ground Attack Materials / Niagara
// https://www.philgosney.com/cyber-fantasyvfx
// One transfer at the contact point. The advancing split leaves a cold scar
// at each previous stop. Reflected light comes from freshly broken edges.
// Preuschl, Hassmann & Baca, 2016, introductory motion description and key points
// https://jssm.org/jssm-15-92.xml-Fulltext
// Use the high leg reversal, upright trunk and hip extension as pose cues.
// The landing compression and subterranean continuation are invented.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,sin,cos,hypot,PI}=Math;
  const unit=u=>min(1,max(0,u)),mix=(a,b,u)=>a+(b-a)*u;
  const run=(t,a,b)=>unit((t-a)/(b-a));
  const ease=(t,a,b)=>{const u=run(t,a,b);return u*u*(3-2*u);};
  const out=(t,a,b)=>1-(1-run(t,a,b))**3;
  const between=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u));

  const id='heelrift',title='坠踵开脉',tier=3,element='E-05';
  // The final rising face stops hitting at t99. Let the player leave at
  // the next release boundary while the five sockets empty independently.
  const attack=13,commit=46,stamp=64,release=100,end=159;
  const knock={push:7,span:15,lift:5,hang:13};
  const launch={push:34,span:32,lift:29,hang:38};
  // Strike tick, near and far edges, half-width, height, rake, lateral bias.
  // The first two ticks catch only the heelward part of the torn pavement.
  const steps=[
    [70, 10, 28,11,25, 8,-2],
    [76, 28, 48,13,35,11, 2],
    [82, 48, 69,12,31,13,-1],
    [87, 69, 90,14,42,14, 2],
    [93, 90,115,13,38,17,-2]
  ];
  const impulse=[
    {shape:'disc',anchor:stamp,along:5,side:0,reach:17,at:stamp,until:stamp+2,group:1,response:knock},
    {shape:'lane',anchor:stamp,along:11,side:0,reach:15,width:18,at:66,until:67,group:1,response:knock},
    {shape:'lane',anchor:stamp,along:26,side:0,reach:12,width:17,at:68,until:69,group:1,response:knock}
  ];
  const zones=impulse.concat(steps.flatMap(([at,along,to,width])=>{
    const lane={shape:'lane',anchor:stamp,along,side:0,width,group:2,response:launch};
    return [{...lane,at,until:at+1,reach:(to-along)*.55},
      {...lane,at:at+2,until:at+6,reach:to-along}];
  }));
  const plan={id,element,tier,path:['jump','attack','fault'],delivery:'strike',aim:'lane',
    steer:true,stops:[{actions:['jump'],steer:true},{actions:['jump','attack'],steer:true}],
    focusAfter:2,commit,contact:{strike:'slam',at:stamp,cover:'solid',zones},release,tail:end};
  const jump=A.motionById('motion.jump'),start=330,landX=396;
  const ascent=Array.from({length:commit+1},(_,t)=>A.motionSample(jump,t));
  const study={
    inputs:[[1,'跳跃',0],[2,'攻击',attack],[3,'踏地起岩',commit]],decisionSpan:[36,commit],
    strike:plan.contact.strike,join:commit,contact:stamp,peak:97,hold:0,
    recoverAt:release,fade:release,end,tint:'#e4c495',dust:[],response:launch,
    beats:[[0,'蹲起'],[6,'离地'],[attack,'收膝转胯'],[21,'凌空前蹬'],[29,'屈膝收脚'],
      [36,'转肩提腿'],[commit,'提踵蓄坠'],[52,'翻胯下劈'],[60,'脚跟领落'],
      [stamp,'落踵震地'],[67,'两侧翻土'],[70,'一柱破路'],[76,'裂缝追身'],
      [82,'斜岩挑起'],[87,'大块掀翻'],[93,'末柱出土'],[97,'五柱错起'],
      [release,'松胯换步'],[114,'柱头断落'],[134,'碎石回填'],[end,'尘落']],
    // Rehearse a held-forward jump. In play the real jump supplies position,
    // heading, altitude and kick contact through the full decision interval.
    x:[...ascent.slice(0,-1).map(({distance},t)=>[t,start+distance]),
      [commit,start+ascent[commit].distance,jump.distance/jump.active],
      [53,386.2,1.22],[60,394,1.02],[stamp,landX],[end,landX]],
    z:[...ascent.slice(0,-1).map(({z},t)=>[t,z]),[commit,ascent[commit].z,.2],
      [49,51],[54,46.7,-1.97],[59,30,-4.9],[63,6.7,-6.6],[stamp,0,-6.7],
      [stamp+1,0],[end,0]]
  };

  function poses({ready,key}){
    const rise=ascent.slice(1,attack+1).map(({distance,z},i)=>{
      const t=i+1,p={x:start+distance,y:232,z,vx:distance-ascent[i].distance,
        vy:0,vz:z-ascent[i].z,walk:0,fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:jump.id,age:t,startZ:0},t).q};
    });
    // The right heel cuts out on the eight active kick frames (21–28).
    // Refold it behind the knee. The shoulders turn back across the hip
    // while the player can still choose another landing direction.
    const plant=(t,hip,turn,r,l)=>key(t,hip,turn,r,l,[4,10,1],[-5,-9,1]);
    return [
      ready(0),...rise,
      key(16,[.9,.5,16],[.23,.08,.48,-.16,-1],[10,3,22],[-8,12,26],[5,9,15],[-6,-9,5]),
      key(19,[.7,2,15],[.04,-.1,.64,-.6],[10,-6,25],[-4,15,29],[5,14,13],[-6,-9,6]),
      key(21,[.5,3.5,15],[-.3,-.17,.31,-.89,1],[11,-12,24],[-6,10,28],[4,24,9],[-5,-8,8]),
      key(24,[.6,4.7,14.9],[-.48,-.24,.1,-1.04,2],[10,-14,22],[-5,9,29],[3,27,10],[-6,-8,11]),
      key(28,[.2,3.8,15.1],[-.36,-.17,-.16,-.89,1],[11,-10,21],[-6,10,29],[4,24,13],[-6,-8,9]),
      key(33,[.6,1.5,15.9],[.02,-.08,-.41,-.61],[12,5,20],[-7,7,29],[5,12,12],[-6,-9,7]),
      key(36,[.3,.9,16],[.23,.08,-.34,-.39,-1],[9,10,24],[-8,3,28],[6,8,14],[-5,-9,5]),
      key(42,[-.5,0,15.8],[.38,.12,.21,-.31,-2],[9,10,31],[-8,0,24],[7,9,19],[-4,-8,4]),
      key(commit,[-.4,-1,15.4],[.22,.13,.63,-.43,-1],[9,4,36],[-7,11,24],[7,12,25],[-5,-6,3]),
      // The same boot now passes above the belt. The leg opens about the
      // hip as the upright trunk descends. The free foot trails the blow.
      key(50,[0,-1,16],[-.08,.18,.87,-.64],[8,-4,39],[-11,14,22],[6,13,32],[-5,-6,2]),
      key(54,[.2,0,17],[-.12,.15,.78,-.69],[10,-11,37],[-9,13,25],[4,19,28],[-6,-9,5]),
      key(58,[0,1,17.8],[.03,.14,.55,-.58,-1],[12,-13,30],[-8,16,27],[5,23,16],[-6,-11,7]),
      key(61,[0,1.4,17.3],[.18,.07,.15,-.48,-2],[14,-9,23],[-7,16,28],[4,18,6],[-6,-11,6]),
      key(stamp,[.5,1,16.1],[.26,.02,-.19,-.42,-2],[11,-4,15],[-8,14,30],[4,10,1],[-5,-10,5]),
      key(66,[1,3,11],[.56,.09,-.47,-.29,-2],[10,4,8],[-9,17,24],[4,10,1],[-5,-9,1]),
      // Pin both soles while the hips bottom out. The right knuckles
      // skim past the shin and the rear elbow checks the forward weight.
      plant(69,[1.4,4.3,7.5],[.86,.17,-.72,-.16,-3],[7,14,4],[-10,13,16]),
      plant(73,[1.1,3.6,8.2],[.78,.14,-.81,-.23,-3],[6,17,6],[-9,7,17]),
      plant(78,[.8,1.1,10.4],[.52,.09,-.63,-.36,-2],[5,17,11],[-10,-1,18]),
      plant(84,[.6,-1,13.7],[.27,.01,-.39,-.34,-1],[6,18,19],[-8,-3,22]),
      plant(90,[0,-1.5,15.8],[.02,-.07,-.19,-.32],[7,16,26],[-8,-1,22]),
      plant(96,[-.4,-.7,15.2],[.14,-.1,.04,-.24],[8,11,26],[-7,4,22]),
      key(101,[.6,.5,14.9],[.19,.02,.26,-.09],[9,7,22],[-6,9,23],[4,9,2],[-5,-6,4]),
      key(107,[0,0,15.6],[.13,.1,.29,.16],[8,4,21],[-6,12,25],[5,1,4],[-5,5,1]),
      ready(115),ready(end)
    ];
  }

  // The rehearsal mark at (458,232) is 62 px from the heel's root. The
  // third break reaches its feet. Street reactions belong to the hit ledger.
  const markAt=steps[2][0];
  function react(age,base){
    const dt=age+stamp-markAt;
    if(dt<0)return base;
    const {lift,span,push,hang}=launch,u=unit(dt/hang);
    return {x:base.x+push*out(dt,0,span),z:4*lift*u*(1-u),
      stun:max(0,hang-dt),flash:max(0,23-dt),recover:dt<hang?0:max(0,hang+14-dt)};
  }

  // Dark road cut, cool buried shale, weathered brown, then a fresh
  // limestone face. The lightest two values belong to a moving edge.
  const rock=['#101921','#20262b','#303438','#464442','#5c5147','#79624e',
    '#937658','#b29069','#cfaf80','#e1c89d','#f6e3ba','#fff8de'];
  const tone=i=>rock[max(0,min(rock.length-1,Math.round(i)))];
  function fill(c,color,points){
    c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fill();
  }
  function stroke(c,color,w,a,b){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();
    c.moveTo(...a);c.lineTo(...b);c.stroke();
  }
  function flake(c,[x,y],size,angle,k){
    const u=cos(angle)*size,v=sin(angle)*size;
    const p=(a,b)=>[x+a*u-b*v,y+a*v+b*u];
    const l=p(-1,-.04),m=p(-.5,-.68),r=p(.86,-.37),n=p(.93,.34),b=p(-.14,.7),brow=p(.3,.1);
    fill(c,tone(k-4),[l,m,r,n,b]);
    fill(c,tone(k),[l,m,r,brow]);
    fill(c,tone(k-2),[l,brow,n,b]);
    fill(c,tone(k+2),[l,m,p(.49,-.43),p(-.25,-.3)]);
  }

  // Use corrected street coordinates even for a cast that outlives the
  // player pose. The lane origins are collinear, so the first solid on
  // this ray cuts off all later mouths and the connecting split together.
  function ground(q,s,space){
    const dx=q.dx??1,dy=q.dy??0,root=space.root(stamp);
    const point=(a,b=0,h=0)=>[root.x+a*dx-b*dy,root.y+a*dy+b*dx-h];
    const far=steps.at(-1)[2], [x,y]=point(far);
    const wall=q.live && s.map && A.street.trace(s,root,{x,y},plan.contact);
    const limit=wall ? max(0,wall.distance-.25) : far;
    const boot=A.performance.joints(root,{...q,t:stamp}).rf;
    const heel=[boot.x,boot.y+1];
    return {dx,dy,root,point,heel,limit};
  }

  // Trace the actual boot, including a turn in the native jump. Use the
  // current live height for a kick that was entered late. The broad chalk
  // plane is only made on the downstroke and folds into the heel.
  function strokeFoot(c,p,q,space,front){
    const t=q.t,down=t>=54,to=down?stamp:24,first=down?54:17;
    if(t<=first || t>=to+6 || down && q.live && !q.committed)return;
    const tail=1-ease(t,to,to+6),last=min(to,t);
    const length=min(last-first,down?8:5)*tail;
    const sample=age=>{
      const f=space.root(age);
      if(!down && q.live)f.z=max(0,f.z+p.z-space.root(t).z);
      const foot=A.performance.joints(A.projected(f),{...q,t:age}).rf;
      return [foot.x,foot.y+1];
    };
    const old=sample(last-length),now=sample(last);
    const a=now[0]-old[0],b=now[1]-old[1],d=hypot(a,b);
    if(d<1)return;
    const w=(down?5.8:3.1)*unit(d/18)*tail;
    const at=(u,k)=>{
      const [x,y]=sample(last-length*(1-u));
      return [x-b/d*k*w,y+a/d*k*w];
    };
    c.save();c.globalAlpha*=tail;
    if(front){
      fill(c,down?rock[11]:'#f4fffa',[at(.07,-1),at(.62,-1.4),at(.94,-.62),at(.6,-1.1)]);
      if(down)fill(c,rock[8],[at(.34,1.25),at(.84,.57),at(1,0),at(.8,1)]);
    }else{
      fill(c,down?'#52473ebf':'#bdced47d',
        [old,at(.4,-1),at(.87,-1.24),at(1,0),at(.84,1.03),at(.51,.76)]);
      fill(c,down?'#dfbd8bdb':'#f8fffa99',[at(.2,.26),at(.8,-.6),now,at(.78,.61)]);
      if(down)for(let i=0;i<4;i++){
        const k=(i%2?-1:1)*(1.35+i*.23);
        fill(c,tone(6+i),[at(i*.1,k),at(.51+i*.09,k*.8),at(.44+i*.08,k)]);
      }
    }
    c.restore();
  }

  // The first pressure is low and transverse. Each flake peels away
  // from the heel or the near-side crack, then skids back into the road.
  function stampDust(c,v,t,front){
    const dt=t-stamp;
    if(dt<0 || dt>22 || v.limit<=impulse[0].along)return;
    const {heel,dx,dy,point}=v;
    c.save();c.globalAlpha*=1-ease(dt,8,22);
    if(!front && dt<9){
      const u=out(dt,-1.4,8);
      for(let i=0;i<9;i++){
        const a=.3+i*PI*2/9,r=14+(i*7)%11;
        const edge=(k,m,z)=>point(min(v.limit,5+cos(k)*m*u),sin(k)*m*u,z);
        const l=edge(a,r,0),b=edge(a+.37,.92*r,0);
        fill(c,rock[1],[heel,l,b]);
        fill(c,tone(6+i%3),[l,b,edge(a+.2,r*.7,4*sin(PI*u))]);
      }
    }
    if(front && dt<7){
      // Contact starts at the boot, above the road scar. Break the
      // falling heel stroke into two uneven wedges of compressed dust.
      const u=out(dt,-1,6);
      c.save();c.globalAlpha*=1-ease(dt,1,7);
      for(const side of [-1,1]){
        const at=(d,h)=>[heel[0]+side*d*u,heel[1]-h*u];
        fill(c,rock[8],[at(0,0),at(7,10),at(8,6),at(21,14),at(13,5),at(24,3),at(9,-2)]);
        fill(c,rock[11],[at(0,1),at(8,7),at(7,3),at(18,4),at(5,-1)]);
      }
      c.restore();
    }
    for(let i=0;i<18;i++){
      const a=i<8?0:i<13?2:4;
      const z=impulse[a/2],age=dt-a,life=11+i*3%10;
      if(age<0 || age>=life || v.limit<z.along)continue;
      const u=age/life,arc=4*u*(1-u),side=(i%2?1:-1);
      const x=a?min(v.limit,z.along+z.reach*(i%5)/5):0;
      const start=a?point(x,side*(i%4)):heel;
      const along=(a?4:-8-i%5*4)*u,across=side*(6+i*5%14)*out(u,0,.68);
      const y=dy*along+dx*across;
      if((y>0)!==front)continue;
      const at=(m,h)=>[start[0]+(dx*along-dy*across)*m,start[1]+y*m-h*arc];
      const lift=3+i*7%11,head=at(1,lift);
      if(age<6)fill(c,tone(10-i%3),[start,at(.57,lift*.38),head,at(.6,lift*.78)]);
      flake(c,head,1.5+i%4*.57,i*.84+u*4,6+i%4);
    }
    c.restore();
  }

  // Each new tooth opens a narrow inlet in the next section of pavement.
  // Its two banks separate before the slab rises, then the bright edge
  // runs onward as the cavity narrows behind it.
  function split(c,v,t){
    if(v.limit<10 || t<stamp || t>=end-3)return;
    const {point,limit}=v;
    c.save();c.globalAlpha*=1-ease(t,116,end-3);
    let previous=v.heel,near=previous;
    for(const [i,[at,from,to,width,,,bias]] of steps.entries()){
      if(from>=limit || t<at-6)break;
      const clear=min(to,limit),span=to-from;
      for(let j=0;j<4;j++){
        const f=j/4,reach=unit((clear-from)/span);
        if(f>=reach)break;
        const due=at-6+j*1.4,u=min(reach,f+run(t,due,due+1.4)/4);
        if(u<=f)break;
        const x=from+span*u,side=[-2,3,1,-1][j]*(i%2?1:-1)+bias;
        const w=width*(.25+.21*sin(j*7+i)**2)*ease(t,due-1,due+4)*(1-ease(t,at+27,at+57));
        const a=point(x,side-w),b=point(x,side+w);
        fill(c,rock[0],[previous,a,b,near]);
        fill(c,tone(3+(i+j)%2),[previous,a,between(a,b,.48),between(previous,near,.25)]);
        stroke(c,tone(t<due+6?9:6),1.2,previous,a);
        if(t<due+6)fill(c,rock[10],[previous,a,between(a,b,.23)]);
        if(j===1 || j===2){
          const k=j===1?1:-1;
          const branch=point(min(clear,x+span*.24),side+k*(w*1.8+3));
          fill(c,rock[1],[k>0?b:a,branch,between(previous,near,j===1?.86:.14)]);
        }
        previous=a;near=b;
      }
    }
    c.restore();
  }

  // Work in (along, side, height). Intersect each rigid face with the
  // ground before projection. Even the small rusty band on a flank stays
  // at the same distance from the cap as it rises and falls.
  function exposed(c,v,color,face){
    const visible=[];
    let a=face.at(-1);
    for(const b of face){
      if((a[2]>0)!==(b[2]>0)){
        const u=a[2]/(a[2]-b[2]);
        visible.push(v.point(mix(a[0],b[0],u),mix(a[1],b[1],u)));
      }
      if(b[2]>0)visible.push(v.point(...b));
      a=b;
    }
    if(visible.length>2)fill(c,color,visible);
  }

  // Each ledge has a high brow, a chipped notch and two cut shoulders.
  // Columns have a constant cross section underground. Their tops shear
  // in the direction of travel. The short splinter on alternating sides
  // pitches out a little later and breaks away first.
  const course=[
    [-.98,-.45,-.12],[-.47,-.97,-.06],[.64,-.85,-.03],[1,-.32,0],
    [.94,.44,-.02],[.48,.95,-.08],[.07,.7,-.16],[-.78,.89,-.13],[-.98,.33,-.1]
  ];
  function upright(c,v,b,small){
    const {i,age,from,span,rake,width,bias}=b,dt=age-(small?1.7:0);
    if(dt<0 || dt>=35)return;
    const side=i%2?1:-1;
    const height=b.height*(small?.53:1);
    const heave=out(dt,-.73,small?5.2:6.3);
    const fall=ease(dt,small?10:19,small?26:35);
    const high=height*(heave-.06*ease(dt,8,15)-1.1*fall);
    if(high<=0)return;
    const back=from+span*(small?.23:i===steps.length-1?.21:.35);
    const centre=small?side*width*.7:bias;
    const travel=rake*(small?.4:.73)/height+.37*fall;
    const roll=small?side*(.13+.28*fall):bias*.017;
    const rx=span*(small?.29:.47),ry=width*(small?.34:.61);
    const rings=[[-1.32,1.04],[-.52,.97],[-.18,1],[0,.85]].map(([depth,s],k)=>
      course.map(([u,w,h],j)=>{
        const cut=sin(i*5.68+j*3.92)*.056;
        const z=high+height*(depth+(h+cut+(i%3-1)*u*.098)*(k===1?.53:1));
        const lateral=w*s+(j%3-1)*.09;
        const reach=back+rx*(u*s+cut-side*lateral*.21)+travel*z;
        // Bevel the last shoulder into the unbroken far lip. A solid
        // obstruction earlier in the run still cuts a flat section.
        const far=steps.at(-1)[2],tip=far-7;
        const along=reach<=tip ? reach : tip+7*Math.tanh((reach-tip)/7);
        return [min(v.limit,along),
          centre+ry*lateral+roll*z,z];
      }));
    const bright=1-ease(dt,3,9);
    // Face normals rotate with the rake. Light hits the upper left
    // arris and leaves a cool graphite plane below the broken ledge.
    for(let k=1;k<rings.length;k++){
      const lo=rings[k-1],hi=rings[k];
      for(let j=0;j<course.length;j++){
        const nxt=(j+1)%course.length;
        const a=lo[j],b=lo[nxt],l=hi[j],r=hi[nxt];
        const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
        const ex=l[0]-a[0],ey=l[1]-a[1],ez=l[2]-a[2];
        const nx=y*ez-z*ey,ny=z*ex-x*ez,nz=x*ey-y*ex;
        const sy=nx*v.dy+ny*v.dx;
        if(sy+nz<=0)continue;
        const sx=nx*v.dx-ny*v.dy;
        const sun=(-.72*sx+.32*sy+.62*nz)/(hypot(sx,sy,nz)||1);
        const value=3.75+sun*4+(k===1?-.95:k===3?1.04:0)+(j%3-1)*.32;
        const face=(toneIndex,pts)=>exposed(c,v,tone(toneIndex),pts);
        face(value,[a,b,r,l]);
        if(k===1){
          const u=between(a,l,.82-.08*(j%3)),w=between(b,r,.78);
          face(value-1.3,[a,b,w,between(u,w,.63),u]);
          face(value+1.6,[l,between(l,r,.61),between(a,l,.82)]);
          if(!small)face(value-1.7,[r,between(l,r,.79),between(w,u,.15),between(b,r,.33)]);
        }else if(k===2){
          const s=between(a,l,.2+.05*(j%3)),e=between(b,r,.24);
          face(value-2.5,[a,b,e,s]);
          face(value+1.5,[s,e,between(b,r,.47),between(s,l,.23)]);
          if(!small){
            face(value+2.1,[s,between(s,e,.72),between(s,l,.13)]);
            face(value-1.7,[between(l,r,.63),between(l,r,.91),between(r,e,.78)]);
            face(value+.9,[between(s,l,.71),between(e,r,.42),between(e,r,.58),l]);
          }
        }else{
          face(value+1.5+bright,[l,r,between(b,r,.61),between(l,b,.24)]);
        }
      }
    }
    const lip=rings.at(-1),centreTop=between(lip[0],lip[4],.55);
    centreTop[2]=high-.07*height;
    for(let j=0;j<lip.length;j++)
      exposed(c,v,tone(6.35+(j*7+i)%3+1.7*bright),[lip[j],lip[(j+1)%lip.length],centreTop]);
    exposed(c,v,rock[3],[lip[6],between(lip[5],lip[6],.67),between(centreTop,lip[3],.68),centreTop]);
    exposed(c,v,tone(8.7+2*bright),[lip[2],lip[3],between(lip[4],lip[3],.58),between(centreTop,lip[3],.39)]);
  }

  // These shoulders fill the lateral extent of each real lane. The far
  // pieces pass behind the lifting stone. The near lip covers only its foot.
  function shoulders(c,v,b,front){
    const {i,age,from,span,width}=b;
    if(age< -3 || age>=44)return;
    c.save();c.globalAlpha*=1-ease(age,27,44);
    for(const sign of [-1,1]){
      for(let j=0;j<2;j++){
        const wobble=sin(i*4.47+j*17+sign*6.7);
        const u=(j+.37+wobble*.25)/2,centre=from+u*span;
        if((v.dx*sign*width+v.dy*(u-.5)*span>0)!==front)continue;
        const a=age+3-j-((i+j+sign+1)%2),r=out(a,-.5,5);
        if(!r)continue;
        const lift=r*(1-ease(a,11+j*3,29+j*2))*(6+(3*j+i)%5+wobble*3);
        const p=(along,side,z=0)=>v.point(min(v.limit,centre+span*along),
          sign*width*side*r*(.93+.25*wobble),z*lift);
        const l=p(-.29,.38),m=p(-.24,.9),n=p(.23+.12*wobble,1.12),rgt=p(.36,.45);
        const apex=p(.13+.17*wobble,.91,1),edge=p(-.28,.64,.55-.31*wobble);
        fill(c,rock[1],[l,m,p(.14,1.22),n,rgt]);
        fill(c,tone(3+i%2),[m,edge,apex,n]);
        fill(c,tone(2+j),[m,edge,between(edge,apex,.47+.22*wobble),between(m,n,.49)]);
        fill(c,tone(5+(i+j)%2),[p(-.26,.31),edge,apex,rgt]);
        fill(c,rock[2],[n,rgt,between(edge,apex,.78)]);
        stroke(c,tone(a<9?9:7),.92,edge,between(edge,apex,.69));
      }
    }
    c.restore();
  }

  // Chips leave the road on breakthrough. A second, heavier flake
  // detaches from the upper shoulder as the exposed bed begins to fold.
  function debris(c,v,b,front){
    const {i,from,span,age,width,height}=b;
    for(let j=0;j<10;j++){
      const late=j>6,delay=late?16+j%3*2:(j*5+i)%7-2;
      const side=(i+j)%2?1:-1;
      const a=age-delay,life=(late?21:17)+(i+j)*3%12;
      const u=a/life;
      if(u<=0 || u>=1)continue;
      const dir=side*(1.04+.54*((i*7+j)%3));
      const flight=unit(u/.82),bounce=unit((u-.82)/.18);
      const run=(late?9:6+(j*3)%15)*(.84*flight+.16*bounce);
      const x=from+span*(late?.76:.17+j%4*.2)+run*(cos(dir)+.42);
      const y=width*side*(late?.34:.4)+run*sin(dir);
      if(x>=v.limit+3 || (y*v.dx+v.dy*(x-from-.5*span)>0)!==front)continue;
      const lift=late?13+i:12+(j*9+i*4)%32;
      const h=(late?height*.79:2)*(1-flight)+lift*(4*flight*(1-flight)+.47*bounce*(1-bounce));
      const widthPx=(late?3.4:1.32)+((i+3*j)%4)*.47;
      c.save();c.globalAlpha*=1-ease(u,.82,1);
      if(!late && a<6)fill(c,tone(8+j%3),
        [v.point(x,y,h),v.point(x-2,y,h*.39),v.point(x-.3,y,h*.49)]);
      flake(c,v.point(x,y,h),widthPx,i+j+side*(.14+j*.015)*a,late?6:7+j%3);
      c.restore();
    }
  }

  function dust(c,v,b,front){
    const {i,from,span,age,width}=b;
    for(let j=0;j<4;j++){
      const sign=j%2?1:-1,spent=j>1;
      const dt=age-(spent?25:2)-j-(i*3+j)%5;
      const life=spent?32:21,u=dt/life;
      if(u<=0 || u>=1)continue;
      const r=(spent?10:8)+(i+j)%3*2.1;
      const spread=out(u,0,1);
      const a=from+span*(.33+j*.14)+(spent?6:-5)*spread;
      const side=sign*width*(.57+.58*spread);
      if((v.dx*side+v.dy*(a-from-.5*span)>0)!==front)continue;
      const [x,y]=v.point(min(v.limit,a),side,3*spread);
      const h=r*sin(u*PI*.9),w=sign*h*1.35;
      c.save();c.globalAlpha*=(spent?.78:.55)*min(1,u*8)*(1-u*u);
      c.fillStyle=spent?'#9f8e7abb':'#cdbb95b8';
      c.beginPath();c.moveTo(x-w*1.6,y);
      c.quadraticCurveTo(x-w*.6,y-h*.11,x-w*.4,y-h*.54);
      c.bezierCurveTo(x-w*.19,y-h*1.29,x+w*.43,y-h*1.07,x+w*.47,y-h*.55);
      c.bezierCurveTo(x+w*.83,y-h*.76,x+w,y-h*.31,x+w*1.11,y);
      c.quadraticCurveTo(x-w*.2,y+h*.35,x-w*1.6,y);c.fill();
      fill(c,'#f7e7c18c',[[x-w*.77,y-h*.28],[x-w*.23,y-h*.86],[x+w*.13,y-h*.95],
        [x+w*.36,y-h*.77],[x-w*.11,y-h*.72]]);
      c.restore();
    }
  }

  function impacts(c,s,v){
    const q=s.sequence;
    const hits=q.live?q.hits||[]:[{group:2,x:458,y:232,z:0,at:markAt,targetId:s.targets[0]?.id}];
    for(const hit of hits){
      const a=q.t-hit.at,small=hit.group===1,life=small?8:14;
      if(a<0 || a>=life || !s.targets.some(p=>p.id===hit.targetId && !p.tags?.['tag:invulnerable']))continue;
      const speed=out(a,-1,life),size=small?.45:1;
      const p=(along,side,h)=>[hit.x+(v.dx*along-v.dy*side)*size*speed,
        hit.y-hit.z-2+(v.dy*along+v.dx*side-h)*size*speed];
      c.save();c.globalAlpha*=1-ease(a,life*.23,life);
      for(let j=0;j<6;j++){
        const run=2+j*7%16,w=(j%2?1:-1)*(4+j*2),h=8+j*9%21;
        const tip=p(run,w,h);
        if(a<6)fill(c,tone(j%2?11:9),[p(0,0,0),p(run*.36,w*.5,h*.23),tip,p(2,w*.13,h*.45)]);
        flake(c,tip,size*(1.65+j*.2),j+a*.31,8+j%3);
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t}=q;
    if(q.idle || q.guard || q.settle || t<17 || t>=end)return;
    const space=A.direction.space(p,q);
    if(on('heelrift-foot') && !q.detached)strokeFoot(c,s.player??p,q,space,front);
    if(t<stamp || q.live && !q.committed)return;
    const v=ground(q,s,space);
    c.save();
    if(!front && on('heelrift-crack'))split(c,v,t);
    if(on('heelrift-stamp'))stampDust(c,v,t,front);
    const beds=[];
    for(const [i,[at,from,to,width,height,rake,bias]] of steps.entries()){
      if(t<at-6 || v.limit<=from)break;
      const span=min(to,v.limit)-from,portion=span/(to-from);
      beds.push({i,age:t-at,from,span,width,height:height*min(1,portion*1.35),
        rake:rake*portion,bias,depth:v.dy*(from+span*.45)+v.dx*bias});
    }
    beds.sort((a,b)=>a.depth-b.depth);
    for(const b of beds){
      if(on('heelrift-dust'))dust(c,v,b,front);
      if(on('heelrift-lip'))shoulders(c,v,b,front);
      if(!front && on('heelrift-rock')){
        const near=(b.i%2?1:-1)*v.dx>0;
        upright(c,v,b,!near);
        upright(c,v,b,near);
      }
      if(on('heelrift-chip'))debris(c,v,b,front);
    }
    if(front && on('heelrift-hit'))impacts(c,s,v);
    c.restore();
  }

  (A.arts??={})[id]={
    id,title,element,tier,kind:'combo',ready:1798404000003,source:'Arena/samples/heelrift.js',
    idea:'跃起前蹬，收腿越过腰际，再用同一只脚的脚跟砸开地面。落脚处先震开近敌，五根斜岩顺着裂缝追上去，把前后几排人依次挑起。',
    scale:'土石三阶。踏地起岩遇到前排就起柱，这一脚能打到后排。落脚前要选准一条窄路，出脚下劈后无法转向。岩柱遇墙就停，每人只被挑飞一次，落石不伤人。',
    poseNote:'起跳时能转向。前蹬后收膝，提脚过腰，拧胯下劈。脚跟砸实，后脚和腰胯随即压下。第一根岩柱顶出时借势起身，末柱出土便能换步。',
    inputSources:[
      {key:1,branch:'jump',detail:'起跳越过近处的阻挡，空中转向找准一列敌人'},
      {key:2,branch:'kick',detail:'上升途中向前蹬，收腿时仍可调整朝向'},
      {key:3,ability:'fault',detail:'用脚跟砸开路面，让斜岩沿裂缝一路挑向后排'}
    ],
    plan,study,poses,react,draw,drawLive:draw,
    layers:[
      {id:'heelrift-rock',name:'斜岩追起',at:97},
      {id:'heelrift-foot',name:'前蹬与落踵',at:62},
      {id:'heelrift-stamp',name:'脚下震砂',at:68},
      {id:'heelrift-crack',name:'沿地开缝',at:91},
      {id:'heelrift-lip',name:'翻卷路沿',at:90},
      {id:'heelrift-chip',name:'断角飞石',at:97},
      {id:'heelrift-dust',name:'坍落浮尘',at:119},
      {id:'heelrift-hit',name:'挑起崩屑',at:markAt+4}
    ]
  };
})();
