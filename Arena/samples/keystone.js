/* E-05 K3 · BODY-001 · M-0004 → M-0009 → M-0012
   A pack is waiting on the other side of a low barrier. Take the ordinary
   running leap, choose a bearing, and drive one lifted block into that pocket.
   Unlike falling's close quake the stroke gives up every hit at the feet.
   No tracking, no staggered barrage. The arms finish with the landing and
   the player can step away as the pieces tumble. A future branch could
   spend this same lift on a shallow skipping throw.

   Local studies inspected in source: dive.js heave (fracture at impact),
   strata.js block (bedding and bevels), fault.js (one shared hit group).
   Written references, no clip timings or imported assets:
   https://overwatch.blizzard.com/en-us/heroes/sigma/
   Accretion throws a gathered mass at one victim. Here the floor owns aim.
   https://wiki.guildwars2.com/wiki/Drop_the_Hammer
   A delayed area strike rewards leading the group. Preserve one clear wait.
   https://jettelly.com/blog/earth-s-wrath-building-an-earthbending-vfx-in-niagara
   Kuzey Can's pickup, suspended recoil and impact event, reduced to one rock.
   https://realtimevfx.com/t/joey-bullock-sketch-60-earth-bender/24945
   Joey Bullock's edge damage and matching fracture IDs inform the cut faces.
   Original geometry, motion and timing. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {sin,cos,PI,min,max,hypot}=Math;
  const id='keystone',title='悬岩重坠',element='E-05',tier=3;
  const rush=A.motionById('motion.rush'),jump=A.motionById('motion.jump');
  const cue=A.handoff(rush),lock=54,send=76,drop=101;
  const land=cue-1+jump.wind+jump.active,release=land+4,end=179;
  const distance=132,radius=34;
  const response={push:19,span:24,lift:7,hang:28};
  // The leading corner punches through first. The displaced lip carries
  // that same impact a short distance farther, never hitting anyone twice.
  const zones=[[land,land,23],[land+1,release-1,radius]].map(([at,until,reach])=>({
    shape:'disc',anchor:lock,along:distance,side:0,group:1,at,until,reach,response
  }));
  const plan={id,element,tier,path:['dash','jump','quake'],delivery:'strike',aim:'manual',
    steer:true,stops:[['dash'],{actions:['dash','jump'],steer:true}],focusAfter:2,commit:lock,
    contact:{strike:'slam',at:land,cover:'clear-low',zones},release,tail:end};

  // Rehearse forward held. The live jump applies steering and collision
  // corrections. The first landing sample places both soles on the ground.
  const track=Array.from({length:land+1},(_,t)=>{
    const step=A.motionSample(rush,min(t,cue)),leap=A.motionSample(jump,max(0,t-cue+1));
    return [step.distance+leap.distance,leap.z];
  });
  const start=458-track[lock][0]-distance;
  const study={
    inputs:[[1,'位移',0],[2,'跳跃',cue],[3,'震地',lock]],decisionSpan:[lock-10,lock],
    join:lock,contact:land,hold:3,strike:'slam',peak:land+3,fade:142,
    recoverAt:release,end,tint:'#ebce96',dust:[],response,
    x:[...track.map(([x],t)=>[t,start+x]),[end,start+track[land][0]]],
    z:[...track.map(([,z],t)=>[t,z]),[end,0]],
    beats:[[0,'沉胯'],[5,'横冲'],[cue,'蹬地'],[32,'提膝'],[44,'空中选向'],
      [lock,'双手掀岩'],[66,'翻腕承重'],[send,'托石送出'],[94,'悬岩定点'],
      [drop,'沉肘引坠'],[land,'双掌砸地'],[land+3,'岩脊崩开'],[release,'卸力换步'],
      [136,'碎岩弹落'],[156,'尘土回落'],[end,'裂痕隐去']]
  };

  function poses({ready,key,pass}){
    return [
      ready(0),
      key(4,[.5,-1.5,12],[.54,.06,.56,.3,-2],[9,-5,15],[-6,12,22]),
      pass(8),
      key(14,[0,3,13.6],[.67,-.03,-.73,-.37,-3],[6,16,19],[-8,-10,16],[4,7,6],[-5,-12,5]),
      key(cue,[0,3.8,12],[.46,.02,-.56,-.31,-2],[5,12,18],[-7,-9,15],[4,11,1],[-5,-9,2]),
      key(24,[0,1,10.5],[.62,0,-.14,-.12,-1],[9,-4,12],[-9,-4,13],[4,10,1],[-5,-7,1]),
      key(30,[0,1,17.6],[.21,.03,.22,.12],[9,11,27],[-10,4,21],[5,6,7],[-5,-7,1]),
      key(42,[0,0,17.5],[.11,0,.17,.09],[8,6,26],[-9,-1,23],[4,7,9],[-5,-5,3]),
      key(53,[0,0,17.4],[.12,.02,.16,.1],[8,5,25],[-9,0,23],[4,6,8],[-5,-5,3]),
      // Bow from the hips and draw the wrists up under the near facet.
      // Recoil into the back shoulder as the weight arrives.
      key(59,[0,2,16],[.81,.08,.27,.18,-2,-1],[11,15,8],[-9,19,11],[5,8,8],[-5,-9,6]),
      key(65,[-1,2,16.6],[.51,-.14,-.29,-.13,-1],[9,20,17],[-8,16,14],[6,7,11],[-5,-8,5]),
      key(70,[0,.4,17.1],[.13,-.12,-.31,-.14,.3],[9,16,26],[-9,13,25],[6,8,12],[-6,-9,5]),
      key(73,[1,-2,16.3],[-.18,.14,.42,.34,1],[10,10,29],[-7,13,31],[6,8,13],[-5,-6,7]),
      key(send,[.3,1,17.9],[.16,.02,.09,.22,1],[8,17,36],[-7,19,35],[6,4,8],[-5,-10,6]),
      key(81,[0,2,17.8],[.38,-.05,-.12,.04,1],[9,20,37],[-9,19,35],[5,0,6],[-6,-12,9]),
      // The stone floats free. Open both elbows, fold the legs through,
      // then pull the arms overhead before the short two-handed drop.
      key(90,[0,0,17],[.02,.05,.28,.29,1],[15,5,32],[-12,16,33],[5,-8,9],[-6,4,11]),
      key(97,[.7,-1,17.5],[-.22,.11,.41,.32,1],[8,-3,41],[-7,5,41],[6,-9,8],[-6,7,12]),
      key(drop,[0,-1.6,17.4],[-.31,0,.21,.12,1],[6,-5,42],[-6,-3,42],[6,-9,7],[-6,10,11]),
      key(106,[0,.2,17],[.11,.02,.05,.04,0,-1],[7,12,41],[-7,13,40],[6,-10,5],[-6,11,7]),
      key(111,[0,2,15.9],[.71,.05,.1,.16,-3,-1],[6,24,20],[-7,23,19],[6,-10,2],[-6,10,2]),
      key(land,[0,2.6,10.4],[1.01,.05,.12,.12,-3,-1],[8,16,2],[-6,19,2],[6,-10,1],[-6,10,1]),
      key(land+2,[0,2.4,8.7],[1.13,0,.13,.12,-3,-1],[8,16,1],[-6,19,1],[6,-10,1],[-6,10,1]),
      key(release,[0,1.8,10.6],[.83,.04,.23,.13,-2,-1],[9,13,6],[-7,18,7],[6,-10,1],[-6,10,1]),
      key(126,[1,.3,14.7],[.27,.12,.43,.28,-1],[10,2,16],[-8,13,22],[6,-10,1],[-6,10,1]),
      ready(138)
    ];
  }

  const unit=v=>max(0,min(1,v)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u);}
  const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
  function poly(c,fill,ps,edge,width=.6){
    c.beginPath();c.moveTo(...ps[0]);
    for(let i=1;i<ps.length;i++)c.lineTo(...ps[i]);
    c.closePath();c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
  }
  function fading(c,alpha,fn){
    if(alpha<=0)return;
    c.save();c.globalAlpha*=unit(alpha);fn();c.restore();
  }
  const tones=['#171f28','#222936','#34363d','#494344','#60544b','#766454',
    '#92785c','#ad8e6c','#caaa7e','#e0c597','#f1dfb6','#fff4d8'];
  const tone=n=>tones[max(0,min(11,n))];

  // Three bedding levels and an offset crown surround the same fault.
  // Four unequal fragments share every cut vertex up to the first blow.
  // The tall, chipped shoulder and pale quartz seam survive the whole turn.
  const rim=[
    [-24,-5,10],[-19,-14,18],[-6,-19,21],[8,-16,13],[17,-12,9],
    [24,1,6],[19,13,8],[11,14,10],[4,20,13],[-13,16,20],[-23,9,15]
  ];
  const bottom=[1,-1,-17],crown=[-8,1,23];
  const rings=rim.map(([x,y,h],i)=>[
    [x*.79+2,y*.79,-17+(i%3)], [x,y,-10+i%4],
    [x*.95-1,y*.98,h-4], [x*.73-2,y*.69+1,h]
  ]);
  // Split boundaries, horizontal travel, apex, roll and landing time.
  const chunks=[
    [0,3,-21,-17,15,-.92,25],[3,6,26,-8,9,1.16,19],
    [6,8,16,17,5,.84,16],[8,11,-15,11,4,-.6,13]
  ].map(([lo,hi,x,y,h,turn,span],i)=>{
    const faces=[];
    for(let j=lo;j<hi;j++){
      const a=rings[j],b=rings[(j+1)%rim.length];
      for(let n=0;n<3;n++)faces.push({ps:[a[n],b[n],b[n+1],a[n+1]],level:n,j});
      faces.push({ps:[crown,a[3],b[3]],level:3,j},{ps:[bottom,b[0],a[0]],level:0,j});
    }
    for(const [side,index] of [[-1,lo],[1,hi]]){
      const cut=[bottom,...rings[index%rim.length],crown];
      faces.push({ps:side<0?cut:cut.reverse(),level:4,j:index});
    }
    return {faces,i,x,y,h,turn,span};
  });

  // Clip each stone plane to the street while uprooting and sinking it.
  function above(ps){
    const out=[];
    let a=ps.at(-1);
    for(const b of ps){
      if((a[2]<0)!==(b[2]<0))out.push([...between(a,b,a[2]/(a[2]-b[2])),0]);
      if(b[2]>=0)out.push(b);
      a=b;
    }
    return out;
  }
  function face(c,ps,level,j,sign,flash){
    const [a,b,d]=ps;
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];
    const r=d[0]-a[0],s=d[1]-a[1],t=d[2]-a[2];
    const nx=v*t-w*s,ny=w*r-u*t,nz=u*s-v*r;
    if(ny+.48*nz<=0)return;
    const lit=(-.48*nx*sign+.28*ny+.82*nz)/hypot(nx,ny,nz);
    const n=Math.round(4.1+4.4*lit+[-2,0,1,0,-1][level]+flash);
    const clipped=ps.some(p=>p[2]<0),raw=clipped?above(ps):ps;
    if(raw.length<3)return;
    const points=raw.map(([x,y,z])=>[x*sign,.48*y-z]);
    poly(c,tone(n),points,tone(n-1),.46);
    if(clipped)return;
    const [l,f,g,k]=points;
    if(level===1){
      const p=(x,y)=>between(between(l,k,y),between(f,g,y),x);
      const start=.38+.11*cos(j*1.25),finish=.38+.11*cos((j+1)%rim.length*1.25);
      poly(c,tone(n-2),[l,f,p(1,finish-.09),p(.33,start-.21),p(0,start-.1)]);
      poly(c,tone(n+3),[p(0,start),p(.35,start-.04),p(1,finish),p(1,finish+.09),
        p(.37,start+.09),p(0,start+.05)]);
      poly(c,tone(n+1),[k,g,p(.83,.92),p(.28,.85)]);
      if(j%2)poly(c,tone(n-3),[p(.29,1),p(.42,.73),p(.51,.65),p(.34,.91),p(.39,1)]);
    }else if(level===2){
      poly(c,tone(n+2),[g,k,between(k,l,.41),between(g,f,.14)]);
    }else if(level===3){
      poly(c,tone(n+(j%2?1:-1)),[f,g,between(g,l,.19),between(f,l,.55)]);
    }else if(level===4){
      poly(c,tone(n+3),[l,points[2],between(points[3],points.at(-1),.23),between(l,points[3],.7)]);
    }
  }

  // Hide the internal cuts until the shared rock breaks.
  // The corner meets the pavement on t114. The near halves plunge into the
  // crater, while the two back shoulders lever out and bounce once.
  function mass(c,f,front){
    const {age,stone,sign,t}=f;
    if(t<=lock || age>45)return;
    const split=age>0;
    if(!split&&front)return;
    const rock=stone(t),flash=age>=0?2*(1-ease(age,0,4)):0;
    c.save();c.translate(rock.x,rock.y);
    const ct=cos(rock.yaw),st=sin(rock.yaw);
    for(const b of chunks){
      if(split&&front!==(b.y>0))continue;
      const u=unit(age/b.span),bounce=unit((age-b.span)/7);
      const flight=1-(1-u)**2,hop=4*b.h*u*(1-u)+10*bounce*(1-bounce);
      const pitch=rock.tilt+b.turn*flight,cp=cos(pitch),sp=sin(pitch);
      const roll=.2*sin(rock.yaw*2)+flight*(b.y>0?-.52:.49);
      const cr=cos(roll),sr=sin(roll);
      const seat=front?25*ease(age,0,4):18*ease(age,0,5);
      const z=rock.z+hop-seat-32*ease(age,b.span+5,b.span+20);
      function turn([x,y,h]){
        const a=ct*x-st*y,d=st*x+ct*y;
        const l=a*cp-h*sp,v=a*sp+h*cp;
        return [l+b.x*flight,d*cr-v*sr+b.y*flight,z+d*sr+v*cr];
      }
      for(const plane of b.faces){
        if(plane.level===4&&!split)continue;
        face(c,plane.ps.map(turn),plane.level,plane.j,sign,flash);
      }
    }
    c.restore();
  }

  // Use the same corrected anchor and source trace as zoneStrike.
  // An obstructed cast loses the block against the near face, with no
  // landing scar or secondary impact beyond it. The jump remains physical.
  function field(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const root=space.root(lock),sign=dx<0?-1:1;
    const point=d=>({x:root.x+dx*d,y:root.y+dy*d});
    const site=point(distance);
    const wall=q.live&&s.map&&A.street.trace(s,root,site,plan.contact);
    const span=wall?wall.distance:distance;
    // The normal is on the playable side, even at the map boundary.
    // Keep the exposed face at the obstruction, including oblique throws.
    const padding=wall?(wall.nx?26:19):0;
    function clear(x,y){
      if(!wall)return {x,y};
      const back=max(0,padding-((x-wall.x)*wall.nx+(y-wall.y)*wall.ny));
      return {x:x+back*wall.nx,y:y+back*wall.ny};
    }
    const source=point(min(52,span*.55)),seat=clear(source.x,source.y);
    const goal=wall?clear(wall.x,wall.y):site;
    const arrive=wall?send+3+Math.round(15*ease(span,54,distance)):94;
    const exposed=wall?ease(span,24,50):1;
    const age=t-land;
    const palms=new Map();
    function grip(k,side){
      const key=k*side;
      if(!palms.has(key)){
        const player=k===t?p:A.projected(space.root(k));
        palms.set(key,A.performance.grip(player,{...q,t:k},side));
      }
      return palms.get(key);
    }
    // The closer edge rides both hands through the recoil. Release freezes
    // that pose. Late body motion cannot drag the rock or the shadow along.
    function stone(k){
      const lift=ease(k,55,71),throwing=ease(k,send,arrive),wait=ease(k,93,drop);
      const fall=unit((k-drop)/(land-drop))**2.58;
      let x=goal.x,y=goal.y,height=91;
      if(k<arrive){
        const handAt=min(k,send),a=grip(handAt,1),b=grip(handAt,-1);
        const seatAt=clear((a.x+b.x)/2+dx*21,space.root(handAt).y+dy*37);
        const hold=max(19,seatAt.y-(a.y+b.y)/2+5-16*dy);
        height=mix(mix(-26,hold,lift),91,throwing)+7*sin(PI*throwing);
        x=mix(mix(seat.x,seatAt.x,lift),x,throwing);
        y=mix(mix(seat.y,seatAt.y,lift),y,throwing);
      }
      const dest={x,y,z:mix(height+5*wait,17,fall)};
      const sway=sin(PI*wait);
      return {...dest,z:A.projected(dest).z,
        yaw:-1.02+.6*lift+.68*throwing+.08*sway-.26*fall,
        tilt:.48-.87*lift+.5*throwing-.15*sway-.11*fall};
    }
    return {t,age,dx,dy,sign,site,seat,wall,stone,grip,arrive,exposed};
  }

  // Each patch of road has its own long shear, a short return and a
  // different hinge height. Narrow outer plates rise last and settle first.
  const teeth=[
    // start angle, arc, inset, pop, time to settle
    [-.21,.43,0,7,29],[.25,.19,2,4,18],[.59,.51,1,5,26],
    [1.17,.17,4,3,16],[1.55,.63,0,4,28],[2.35,.32,3,6,24],
    [2.72,.17,1,4,19],[3.16,.58,0,8,31],[3.85,.24,2,7,24],
    [4.14,.28,3,6,22],[4.68,.72,1,10,34],[5.61,.27,3,6,23]
  ];

  // The travelling shadow merges into the rough footprint. Only a few
  // seams twitch before contact. The strike turns them into a broken lip.
  function floor(c,f){
    const {t,age,seat,site,wall,stone}=f;
    const lift=ease(t,55,71);
    fading(c,lift*(1-ease(t,75,107)),()=>{
      const at=(x,y)=>[seat.x+x,seat.y+y*.65];
      poly(c,'#161e26',rim.map(([x,y])=>at(x,y)));
      for(let i=0;i<5;i++){
        const [x,y]=rim[i],[u,v]=rim[i+1];
        poly(c,tone(4+i%2),[at(x,y),at(u,v),at(u*.84,v*.59),at(x*.64,y*.46)]);
      }
    });
    if(age<0&&t<f.arrive){
      const b=stone(t);
      fading(c,lift*.52,()=>poly(c,'#141d26',rim.map(([x,y])=>[b.x+x,b.y+y*.66])));
    }
    if(wall)return;
    const alpha=ease(t,send,90)*(1-ease(t,145,end));
    fading(c,alpha,()=>{
      const u=ease(t,drop,land),r=age<0?22+u:age===0?23:radius;
      const at=(a,d,h=0)=>[site.x+d*cos(a),site.y+d*sin(a)-h];
      const ring=rim.map(([x,y])=>[site.x+x*r/24,site.y+y*r/21]);
      poly(c,age<0?'#15212c82':'#19212a',ring);
      for(const [i,[a,w,inset,pop,life]] of teeth.entries()){
        if(age<0){
          if(i%3===2)continue;
          const ready=ease(t,82+i,land-1),d=radius-inset;
          const p=at(a,d),q=at(a+w*.46,d-2*ready),j=at(a+w*.79,d+1);
          fading(c,ready,()=>{
            poly(c,tone(2),[p,q,j,at(a+w*.43,d-3.6*ready)]);
            poly(c,tone(8),[p,q,at(a+w*.23,d+1)]);
          });
          continue;
        }
        const d=r-inset;
        const raised=pop*ease(age,-1,3+inset)*(1-ease(age,life*.46,life));
        const inner=d*(.61+.04*inset),h=raised;
        const foot=at(a,inner),far=at(a+w,inner+1);
        const p=at(a,inner,h),q=at(a+w,inner+1,h*.64);
        poly(c,tone(2+i%2),[foot,far,q,p]);
        poly(c,tone(6+i%3),[p,q,at(a+w*.83,d-2),at(a+w*.37,d+1),at(a+.04,d)]);
        poly(c,tone(10),[p,q,at(a+.1*w,inner+1,h)]);
        const k=ease(age,i%3,6+i%3),len=d+8+13*cos(i*.88)**2;
        const tip=at(a+.13,(len-d)*k+d);
        poly(c,'#20272c',[at(a,d-3),at(a+.03,d+5*k),tip,at(a-.04,d+5*k),at(a-.08,d-3)]);
        if(i%3===1)poly(c,tone(2),[at(a+.03,d+5*k),at(a-.17,d+10*k),at(a-.04,d+3*k)]);
      }
    });
  }

  // Angular chips tumble separately from the heavy body. Their lit edge
  // swaps as they turn over, including the small hop on their return.
  function chip(c,x,y,size,turn){
    const dx=cos(turn),dy=sin(turn);
    const at=(u,v)=>[x+size*(u*dx-v*dy),y+size*(u*dy+v*dx)];
    const a=at(-1,-.12),b=at(-.3,-.71),d=at(1,-.28),e=at(.71,.46),g=at(-.38,.63);
    poly(c,tone(2),[a,b,d,e,g],tone(0),.44);
    poly(c,dy>0?tone(9):tone(6),[a,b,d,at(.24,.05)]);
    poly(c,dy>0?tone(5):tone(8),[d,e,g,at(.24,.05)]);
  }
  function liftGrit(c,f,front){
    const {t,seat,stone,grip,dx,dy}=f;
    if(t>land)return;
    for(const side of [-1,1]){
      const v=ease(t,55,62)*(1-ease(t,send,84));
      if(!v)continue;
      const g=grip(t,side);
      if(front!==g.front)continue;
      fading(c,v,()=>{
        for(let i=0;i<3;i++){
          const u=unit((t-56-i*2)/13),k=sin(PI*u);
          const px=mix(seat.x+side*8, g.x,u)+side*5*k;
          const py=mix(seat.y+side*9,g.y,u)-k*9;
          chip(c,px+(i-1)*4,py+i*2*u,1.5+i*.27,i+side*t*.14);
        }
      });
    }
    // Shed grains during suspension. Each leaves from its own historical
    // edge, then accelerates down while the stone is still overhead.
    for(let i=0;i<9;i++){
      const born=76+i*3,age=t-born;
      if(age<0||age>17||front!==(i%2===1))continue;
      const b=stone(born),u=age/17;
      const x=b.x+sin(i*5.81)*19+u*(dx*14+3*cos(i));
      const y=b.y-b.z+13+u*dy*14+42*u*u;
      fading(c,1-ease(u,.49,1),()=>chip(c,x,y,1.1+i%3*.53,i*.7+t*.2));
    }
  }

  // A sparse fall of dust follows the fast lower corner. The near edge
  // catches two short streaks from the palms, ending on the actual floor.
  function weight(c,f,front){
    const {t,stone,grip,age}=f;
    if(t<=drop||age>4)return;
    if(!front){
      const b=stone(min(t,land)),base=b.y-b.z;
      fading(c,ease(t,drop,land)*(1-ease(age,0,5)),()=>{
        for(let i=0;i<5;i++){
          const x=b.x+[-22,-17,7,15,21][i],y=base+(i%3)*4;
          const h=(17+9*(i%3))*ease(t,drop,land);
          poly(c,i%2?'#ffe1a9ac':'#a99171c7',[[x-1.8,y],[x-1,y-h*.56],[x+1,y-h],[x+1.7,y]]);
        }
      });
    }
    for(const side of [-1,1]){
      const b=grip(min(t,land),side);
      if(front!==b.front)continue;
      const ps=[];
      for(let i=0;i<6;i++){
        const v=grip(max(drop,min(t,land)-i),side);
        ps.push([v.x,v.y]);
      }
      fading(c,.86*(1-ease(age,0,4)),()=>poly(c,'#f3dfb6',
        [...ps,...ps.map(([x,y],i)=>[x+(5-i)*side*.48,y]).reverse()]));
    }
  }

  // The rear fan is higher and slower. In front, low sheets roll along
  // the street with broken tips so the dummy's recoil remains legible.
  function rubble(c,f,front){
    const {age,site,wall,t,arrive}=f;
    const a=wall?t-arrive:age;
    if(a<0||a>58)return;
    const o=wall?f.stone(arrive):site;
    for(let i=0;i<(wall?10:16);i++){
      const theta=2.4*i+.3,dx=cos(theta),dy=sin(theta);
      if(front!==(dy>0))continue;
      const delay=i%4,u=(a-delay)/(17+i%5*4);
      if(u<0||u>1)continue;
      const first=unit(u/.77),hop=unit((u-.77)/.23);
      const d=(22+(i*17)%29)*(first*.84+hop*.16);
      let h=(front?9:20+i%4*6)*(4*first*(1-first)+.64*hop*(1-hop));
      let x=o.x+dx*(d+9),y=o.y+dy*(d+6);
      if(wall){
        // Fan out on the surface tangent while rebounding into clear space.
        // All chips start at the actual elevation of the failed throw.
        const back=d*(.26+.2*dx),across=(7+d*.64)*dy;
        x=o.x+wall.nx*back-wall.ny*across;
        y=o.y+wall.ny*back+wall.nx*across;
        h=.6*h+o.z*(1-first*first);
      }
      fading(c,1-ease(u,.79,1),()=>chip(c,x,y-h,1.8+i%4*.8,theta+u*6.7));
    }
    if(wall)return;
    for(let i=0;i<9;i++){
      const theta=.35+i*.71,dx=cos(theta),dy=sin(theta);
      if(front!==(dy>0))continue;
      const u=(a-i%3)/(34+i%5*5);
      if(u<0||u>1)continue;
      const d=19+(26+i%3*6)*(1-(1-u)**3);
      const x=o.x+dx*d,y=o.y+dy*d*.72;
      const w=(6+i%4*2.3)*(1+u),h=(front?7:11)*(1.3+sin(i)*.28)*(1+u*.43);
      const at=(a,b)=>[x+a*w*(dx<0?-1:1),y-b*h-u*6];
      fading(c,.73*ease(u,0,.13)*(1-ease(u,.29,1)),()=>{
        poly(c,'#8f775f',[at(-1,0),at(-.69,.46),at(-.3,.64),at(.06,.96),at(.41,.83),
          at(.57,.55),at(.85,.48),at(1,.18),at(.39,.1),at(.1,-.1)]);
        poly(c,'#d2b489',[at(-.74,.37),at(-.32,.64),at(.06,.96),at(.41,.83),
          at(.56,.55),at(.26,.7),at(.11,.57),at(-.25,.52)]);
      });
    }
  }
  function contact(c,s,f){
    if(f.wall||f.age<0||f.age>14)return;
    const q=s.sequence;
    for(const hit of q.live?q.hits||[]:[{at:land,x:458,y:232,z:0}]){
      const age=f.t-hit.at;
      if(age<0||age>11||q.live&&!s.targets.some(v=>v.id===hit.targetId&&!v.tags?.['tag:invulnerable']))continue;
      const x=hit.x,y=hit.y-hit.z-13,d=1-(1-unit((age+1)/8))**3;
      fading(c,1-ease(age,2,11),()=>{
        for(const side of [-1,1]){
          const p=(a,b)=>[x+side*a*d,y+b*d];
          poly(c,'#fff2ce',[p(0,1),p(6,-5),p(16,-16),p(11,-5),p(18,-6),p(8,0)]);
          poly(c,'#d79e60',[p(1,4),p(12,1),p(22,4),p(9,5)]);
        }
      });
    }
  }
  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.t<=lock||q.t>=end||q.idle||q.live&&!q.committed)return;
    const f=field(p,s);
    if(f.exposed<=0)return;
    c.save();c.globalAlpha*=f.exposed;
    if(!front&&on('keystone-bed'))floor(c,f);
    if(on('keystone-grit')&&(!f.wall||q.t<f.arrive))liftGrit(c,f,front);
    if(on('keystone-weight')&&!f.wall)weight(c,f,front);
    if(on('keystone-mass')){
      const alpha=f.wall?1-ease(q.t,f.arrive,f.arrive+3):1;
      fading(c,alpha,()=>mass(c,f,front));
    }
    if(on('keystone-rubble'))rubble(c,f,front);
    if(front&&on('keystone-contact'))contact(c,s,f);
    c.restore();
  }

  A.arts[id]={
    id,title,element,tier,kind:'combo',source:'Arena/samples/keystone.js',ready:1798499700010,
    idea:'借横冲跃起，双掌从路面托出一整块岩石。松掌送过矮障，石底的阴影落定。双脚触地时猛力下砸，岩块在前方崩开，把聚在一处的对手震得踉跄。',
    scale:'土石三阶 · 起跳后转向，按震地选定前方一小块地面。能越过矮栏和路桩，木箱会挡住岩石。落点不会追人，贴身处也没有震波。岩石一裂就能换步。',
    poseNote:'前脚蹬地，收膝俯身探掌。双腕迎住岩角，腰肩稍退再一齐送高。分肘过顶，展腿落地，屈膝折腰把双掌压到地面。',
    inputSources:[
      {key:1,branch:'rush',detail:'沉肩横冲，抢到起跳处'},
      {key:2,branch:'jump',detail:'蹬地提膝，在空中选方向'},
      {key:3,ability:'quake',detail:'托岩越障，落地时双掌引岩重砸'}
    ],
    plan,study,poses,draw,drawLive:draw,
    layers:[
      {id:'keystone-mass',name:'悬岩与断面',at:96},
      {id:'keystone-bed',name:'取石坑与落点',at:118},
      {id:'keystone-grit',name:'掌边浮砂',at:68},
      {id:'keystone-weight',name:'双掌引坠',at:113},
      {id:'keystone-rubble',name:'飞石与尘浪',at:125},
      {id:'keystone-contact',name:'受击崩芒',at:117}
    ]
  };
})();
