// E-05 K3 · BODY-001 · M-0004 → M-0006 → fault (M-0012).
// The rush and straight punch line up the file. Keep fault's loaded heel,
// split lip and chipped bedding. Trade its seeking upthrust for one heavy
// shove per body, with no rear bank or repeat slam as in crag. A later
// branch could spend the same exposed bed on a short lateral barricade.
//
// Written references inspected. Original geometry, no imported frames.
// https://www.icy-veins.com/d4/guides/druid-skills/  Boulder, lane pressure.
// https://www.leagueoflegends.com/en-us/champions/taliyah/  Threaded Volley,
// changing a prepared surface into one mass. Here the fist turns it over.
// Seth Lenetsky, Table 15, cross. The lead hand retracts as the hips turn.
// The back foot steps or pivots before the elbow extends. In this version,
// the front heel plants hard and the fist drops to meet the exposed rock.
// https://openrepository.aut.ac.nz/bitstreams/3a1a0706-0722-443a-aba3-04e3f0334d3b/download#page=124
// Beardilocks on Rhei'a, post 8. Give both sides of a cleft real thickness.
// https://realtimevfx.com/t/rolling-rock-shockwave-breakdown-rheia-from-seekers-of-skyveil/28613
// Kuzey Can, Earth's Wrath, location and death events. Each corner leaves
// its own ground scar, and only the last one sheds the three main pieces.
// https://jettelly.com/blog/earth-s-wrath-building-an-earthbending-vfx-in-niagara
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {abs,atan2,cos,sin,hypot,min,max,PI}=Math;
  const unit=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
  const ease=(x,a,b)=>{const u=unit((x-a)/(b-a));return u*u*(3-2*u);};
  const id='scree',title='崩拳滚石',element='E-05',tier=3;
  const attack=20,commit=38,stamp=48,launch=54,last=77,release=last+1,end=130;
  const knock={push:7,span:13,lift:4.5,hang:12};
  const drive={push:82,span:34,lift:13,hang:29};

  // Cross section cut along the street. Rotate around the lowest corner
  // until the next facet actually lies flat. Keep the same piece of road
  // under this pivot through each turn. The hit follows the moving hull.
  const outline=[[-12,-5],[-7,-11],[4,-11],[12,-6],[14,3],[7,11],[-1,13],[-10,9],[-14,2]];
  function roll(age){
    let pivot=33;
    const u=unit(age/(last-launch)),theta=2*PI*(1.18*u-.18*u*u);
    for(let i=2;i<outline.length+2;i++){
      const [x,z]=outline[i%outline.length],[a,b]=outline[(i+1)%outline.length];
      let next=atan2(b-z,a-x);
      if(next<=0)next+=2*PI;
      if(theta<=next){
        const c=cos(theta),s=sin(theta);
        const d=pivot-x*c-z*s,h=x*s-z*c;
        const edges=outline.map(([f,v])=>d+f*c+v*s);
        return {d,h,c,s,pivot,back:min(...edges),tip:max(...edges),facet:i};
      }
      pivot+=hypot(a-x,b-z);
    }
  }
  const track=Array.from({length:last-launch+1},(_,i)=>roll(i));
  const zones=[
    {shape:'disc',group:1,at:stamp,until:stamp+2,anchor:stamp,
      along:9,side:2,reach:13,response:knock},
    ...track.map(({back,tip},i)=>({shape:'lane',group:2,at:launch+i,until:launch+i,
      anchor:stamp,along:back,reach:tip-back,width:11,side:0,response:drive}))
  ];
  const plan={id,element,tier,path:['dash','attack','fault'],delivery:'strike',aim:'lane',
    stops:[['dash'],['dash','attack']],focusAfter:2,commit,
    contact:{at:stamp,strike:'slam',cover:'solid',zones},release,tail:end};

  const start=315,rush=A.motionById('motion.rush'),punch=A.motionById('motion.punch');
  const run=Array.from({length:31},(_,t)=>[t,start+(t<attack
    ? A.motionSample(rush,t).distance
    : rush.distance+A.motionSample(punch,t-attack+1).distance)]);
  const study={
    inputs:[[1,'位移',0],[2,'攻击',attack],[3,'踏地起岩',commit]],decisionSpan:[28,commit],
    join:commit,contact:stamp,hold:1,peak:63,fade:84,recoverAt:release,end,
    strike:plan.contact.strike,tint:'#e3c38d',dust:[],response:drive,
    beats:[[0,'沉肩'],[5,'贴地抢步'],[attack,'进身'],[25,'直拳开路'],[31,'收肘'],
      [commit,'坐胯提膝'],[44,'脚跟领落'],[stamp,'跺开石缝'],[51,'岩角抬头'],
      [launch,'沉拳催岩'],[58,'岩棱着地'],[63,'翻石推阵'],[70,'后脚收劲'],
      [last,'撞碎岩心'],[release,'松架可退'],[87,'残片侧翻'],[103,'滚砾归槽'],[end,'尘息']],
    x:[...run,[34,401],[commit,401],[42,399.5],[45,401,.95],[stamp,406,1],
      [51,407,.32],[launch,408,.3],[56,408.35],[59,407.2,-.48],[63,406,-.39],
      [70,403,-.36],[release,401],[end,401]],
    z:[[0,0],[end,0]]
  };

  function poses({key,ready}){
    const root=t=>study.x.find(([at])=>at===t)[1];
    // Rehearse the rush on the same body clock as the independent press.
    const opening=run.slice(1,attack).map(([t,x])=>{
      const p={x,y:232,z:0,vx:x-run[t-1][1],vy:0,vz:0,walk:.15*(x-start),fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:rush.id,age:t},t).q};
    });
    const lead=t=>[4,406-root(t),1],rear=t=>[-5,395-root(t),1];
    // After the jab the rear leg loads. The right shoe comes off its old
    // mark, stamps ten pixels ahead and stays there through fist recoil.
    const plant=(t,hip,turn,r,l,h=1)=>key(t,hip,turn,r,l,
      [4,416-root(t),1],[-5,395-root(t)+.45*(h-1),h]);
    return [ready(0),...opening,
      key(20,[0,4,12.3],[.54,.01,-1.1,-.59,-2],[2,13,17],[-9,-3,18],lead(20),[-5,-11,1]),
      key(23,[1,.4,12.8],[.37,.14,.13,-.1,-1],[10,1,21],[-6,13,24],lead(23),[-5,-11,1]),
      key(25,[.8,4,14.3],[.4,.03,-.9,-.53,-2],[3,29,24],[-8,5,22],lead(25),[-5,-11.6,2]),
      key(28,[.5,4.6,14.8],[.41,-.06,-1.03,-.55,-2],[2,29.5,24],[-9,2,21],lead(28),[-5,-13,4]),
      key(30,[.4,3.6,14.2],[.38,0,-.87,-.47,-1],[4,25,23],[-9,5,23],lead(30),[-5,-12,5]),
      key(34,[.1,.6,13.6],[.29,.08,-.14,-.18,-1],[8,15,21],[-7,13,24],lead(34),[-5,-8.5,3]),
      key(commit,[-1.4,-2,12.4],[.34,.1,.54,.26,-2],[9,1,15],[-4,15,23],lead(commit),rear(commit)),
      key(42,[-2.6,-2.4,15.1],[.04,.21,.95,.46,-3],[7,-7,14],[-3,17,22],[5,9,10],rear(42)),
      key(45,[-2,.2,15.8],[.11,.18,1,.46,-3],[8,-8,15],[-5,15,21],[4,13,11],rear(45)),
      plant(stamp,[-.2,1.1,10.8],[.46,.12,.68,.08,-2],[8,-4,13],[-6,17,19]),
      plant(51,[.6,2.3,8.4],[.67,.07,.04,-.28,-2],[8,4,12],[-8,12,21],1.2),
      plant(launch,[.7,3.9,10],[.81,-.13,-.81,-.52,-2],[3,14,11],[-8,5,21],3.2),
      plant(56,[.3,4.8,11.3],[.76,-.16,-1.05,-.64,-2],[2,23.5,12],[-8,-2,21],4.6),
      plant(59,[.4,4.2,12.1],[.63,-.12,-.95,-.57,-1],[4,26,14],[-9,1,23],4.1),
      plant(63,[.7,3.2,11.7],[.48,-.03,-.57,-.34,-1],[6,21,15],[-7,11,22],2),
      key(70,[-.8,.4,13.9],[.28,.1,-.14,.03,-1],[9,9,17],[-7,14,24],[5,8,5],rear(70)),
      key(release,[-.2,-.6,14.2],[.18,.09,.32,.17],[8,3,19],[-6,13,23],[5,1,4],rear(release)),
      key(84,[.1,.2,15.7],[.1,0,.24,.21],[8,4,21],[-6,11,25],[5,-6,1],[-5,3,3]),
      ready(91),ready(end)];
  }

  // The rehearsal mark stands beyond the stamp. Time its response on the
  // first leading face reaching its radius, exactly as in the street.
  function react(age,base){
    const dt=age+stamp-launch;
    if(dt<0)return {...base,flash:0,stun:0,recover:0};
    const u=unit(dt/drive.hang);
    return {x:base.x+drive.push*(1-(1-unit(dt/drive.span))**3),z:4*drive.lift*u*(1-u),
      flash:max(0,23-dt),stun:max(0,drive.hang-dt),recover:dt<drive.hang?0:max(0,drive.hang+14-dt)};
  }


  // Slate in shadow, ochre bedding and pale fresh calcite. The whole
  // shape, including the internal seams, turns with the broken stone.
  const palette=['#161c23','#242a2f','#37383a','#48433d','#605244','#795f46',
    '#927452','#ac8961','#c8a77b','#debf91','#eed5a8','#fff0cb'];
  const tone=n=>palette[max(0,min(11,Math.round(n)))];
  function poly(c,color,pts){
    if(pts.length<3)return;
    c.fillStyle=color;c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.closePath();c.fill();
  }
  const blend=(a,b,u)=>a.map((x,i)=>mix(x,b[i],u));
  // Plane cuts are in local 3D before projection. Keep relief when the
  // block is partly underground or strikes an obstacle on a diagonal.
  function cut(points,plane){
    const result=[];
    let a=points.at(-1);
    for(const b of points){
      const p=plane(a),q=plane(b);
      if((p<0)!==(q<0))result.push(blend(a,b,p/(p-q)));
      if(q>=0)result.push(b);
      a=b;
    }
    return result;
  }
  const seam=([x,b,z])=>x-.44*z+.13*b;
  const vein=([x,b,z])=>z-.31*x+.18*b;
  function quarry(){
    const rings=[[-11,.69],[-7.6,.93],[-4,1],[5,1],[9,.88],[11,.64]]
      .map(([y,r],j)=>outline.map(([x,z],i)=>{
        const nick=(j===0 || j===5)?(i%3-1)*.059:0;
        return [x*(r+nick),y,z*(r+nick)];
      }));
    const faces=[];
    for(let j=0;j<rings.length-1;j++){
      const a=rings[j],b=rings[j+1];
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length;
        faces.push({v:[a[i],b[i],b[k],a[k]],bias:(i*5%4)*.39+(j===0||j===4?.55:-.27)});
      }
    }
    faces.push({v:rings[0],bias:.5},{v:[...rings.at(-1)].reverse(),bias:.7});
    // Cut two sloping faults through the mesh just once. Their intersection
    // loops close both fracture faces. Shattering never swaps in a sprite.
    const pieces=[[],[],[]],splits=[-4.5,5.1];
    for(const face of faces)for(let j=0;j<3;j++){
      let v=face.v;
      if(j>0)v=cut(v,p=>seam(p)-splits[j-1]);
      if(j<2)v=cut(v,p=>splits[j]-seam(p));
      if(v.length<3)continue;
      const band=cut(cut(v,p=>vein(p)-1.3),p=>2.65-vein(p));
      pieces[j].push({v,bias:face.bias+(j-1)*.55,band});
    }
    for(let j=0;j<2;j++){
      const vertices=[];
      for(const f of pieces[j])for(const v of f.v)
        if(abs(seam(v)-splits[j])<1e-5 && !vertices.some(p=>hypot(p[1]-v[1],p[2]-v[2])<1e-5))vertices.push(v);
      const angle=p=>atan2(p[2],p[1]);
      vertices.sort((a,b)=>angle(a)-angle(b));
      pieces[j].push({v:vertices,bias:1.25,inside:true});
      pieces[j+1].push({v:[...vertices].reverse(),bias:1.25,inside:true});
    }
    return pieces;
  }
  const chunks=quarry();

  // Both the scripted cut and the street measure from the actual planted
  // root. A wall checks the outer corner first and then eats into the hull
  // as its rear edge approaches. All spent material stays on this side.
  function stage(p,s){
    const q=s.sequence,t=q.t,{dx=1,dy=0}=q;
    const root=A.direction.space(p,q).root(stamp);
    const far=track.at(-1).tip;
    const wall=q.live && s.map && A.street.trace(s,root,
      {x:root.x+dx*(far+45),y:root.y+dy*(far+45)},plan.contact);
    const limit=wall?max(0,wall.distance-.12):far+45;
    const hit=track.findIndex(k=>k.tip>=limit);
    const stop=hit<0?last:launch+hit,age=t-stop;
    const sample=track[max(0,min(t,stop)-launch)];
    const exposed=unit((limit-sample.back)/(sample.tip-sample.back));
    const pressure=hit>=0 && age>=0 && t<=last ? track[t-launch] : null;
    const point=(d,b=0,h=0)=>[root.x+dx*d-dy*b,root.y+dy*d+dx*b-h];
    const pos=(d,b,h)=>point(min(d,limit),b,h);
    return {t,q,dx,dy,root,wall,limit,stop,age,sample,point,pos,exposed,pressure,blocked:hit>=0};
  }

  // Each fragment has its own tipping axis, launch angle and landing.
  // The slower back piece topples into the wake. The front bevel skids
  // farther and takes one low bounce. A wall reverses the broken faces.
  const flight=[[-9,6,-9,11,-.95,17],[0,11,7,5,.72,14],[9,20,-1,8,1.59,21]];
  function block(c,S){
    const {t,dx,dy,sample,limit,age,blocked,exposed}=S;
    if(t<50 || age>=42 || limit<=track[0].back)return;
    const rise=1-(1-unit((t-49)/5))**2;
    const collapse=max(0,age),faces=[];
    for(let i=0;i<chunks.length;i++){
      const [pivot,run,side,lift,spin,time]=flight[i];
      const u=unit(collapse/time),v=unit((collapse-time)/(time*.38));
      const travel=1-(1-u)**2,fall=ease(collapse,time+3,32+i*5);
      const da=exposed*(travel*spin+v*.23),ca=cos(da),sa=sin(da);
      const h=sample.h-24*(1-rise)+exposed*(lift*4*u*(1-u)+4.4*v*(1-v))-38*fall;
      const drift=blocked?-run*.78:run;
      const d=sample.d+exposed*(drift*travel+(blocked?-1:1)*v*3);
      const move=([x,b,z])=>{
        const a=pivot+(x-pivot)*ca+z*sa,r=z*ca-(x-pivot)*sa;
        return [d+a*sample.c+r*sample.s,b+side*travel*exposed,h+r*sample.c-a*sample.s];
      };
      const clip=points=>{
        // Only the part that could actually emerge is available to rebound.
        // Otherwise a wall just ahead of the heel spawns a whole slab later.
        const visible=blocked && age>0
          ? cut(points,([x,b,z])=>limit-sample.d-x*sample.c-z*sample.s) : points;
        let v=visible.map(move);
        if(t<launch || age>0)v=cut(v,p=>p[2]);
        if(S.wall)v=cut(v,p=>limit-p[0]);
        return v;
      };
      const project=([d,b,h])=>S.point(d,.69*b,h);
      for(const f of chunks[i]){
        if(f.inside && age<=0)continue;
        const points=clip(f.v);
        if(points.length<3)continue;
        const [a,b,k]=points;
        const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
        const X=k[0]-a[0],Y=k[1]-a[1],Z=k[2]-a[2];
        const nx=y*Z-z*Y,ny=z*X-x*Z,nz=x*Y-y*X;
        const n=hypot(nx,ny,nz);
        if(n<1e-7 || nx*dy+ny*dx/.69+nz<=0)continue;
        const sun=((-dx*.56+dy*.36)*nx+(dy*.56+dx*.36)*ny+.74*nz)/n;
        const shade=3.35+5.35*sun+f.bias-1.7*ease(age,3,32);
        const depth=points.reduce((s,[a,b,h])=>s+dy*a+dx*.69*b+h,0)/points.length;
        const band=f.band?.length>=3?clip(f.band).map(project):[];
        faces.push({v:points.map(project),band,depth,shade,inside:f.inside});
      }
    }
    faces.sort((a,b)=>a.depth-b.depth);
    for(const f of faces){
      const {v,shade:k,inside,band}=f;
      poly(c,tone(k),v);
      if(band.length>2)poly(c,tone(k+2.6),band);
      // Chips and a narrow dark return run along the exposed bevel.
      const [a,b,r]=v,l=v.at(-1);
      if(hypot(a[0]-b[0],a[1]-b[1])<2)continue;
      poly(c,tone(k-1.9),[a,b,blend(b,r,.12),blend(a,l,.17)]);
      poly(c,tone(k+(inside?3.6:1.9)),[l,r,blend(r,b,.18),blend(l,b,.28)]);
      if(v.length>=5){
        const fork=blend(l,r,.56);
        poly(c,tone(k-2.7),[a,blend(a,b,.37),blend(a,fork,.4),fork,blend(a,fork,.55)]);
      }
    }
  }

  // On hitting cover the main shell splits. While the back corner can
  // still catch a late arrival, a bright crushed lip remains pressed
  // against the wall. It narrows on the exact surviving contact interval.
  function crush(c,S){
    const {pressure,limit,point,exposed}=S;
    if(!pressure || pressure.back>=limit)return;
    const d=pressure.back;
    const h=min(1,(limit-d)/5)*(.35+.65*exposed);
    const edge=[[-11,1.8],[-7,5.7],[-3,3.2],[3,7.4],[7,4],[11,5.5]];
    for(let i=1;i<edge.length;i++){
      const [a,u]=edge[i-1],[b,v]=edge[i];
      const l=point(d,a),r=point(d,b),p=point(limit,a,h*u),q=point(limit,b,h*v);
      poly(c,tone(i%2?5:7),[l,p,q,r]);
      poly(c,tone(i%2?10:9),[p,q,blend(q,r,.27),blend(p,l,.32)]);
      spike(c,l,r,.77,tone(2));
    }
  }


  function chip(c,p,r,a,tint){
    const x=cos(a)*r,y=sin(a)*r;
    const at=(k,h)=>[p[0]+k*x-h*y,p[1]+k*y+h*x];
    const l=at(-1,.2),u=at(-.66,-.75),v=at(.65,-.53),b=at(1,.17),r0=at(.18,.7);
    poly(c,tone(tint-4),[l,u,v,b,r0]);
    poly(c,tone(tint),[u,v,at(.24,.19),l]);
    poly(c,tone(tint-2),[v,b,r0,at(.24,.19)]);
    poly(c,tone(tint+2),[u,v,at(-.39,-.3)]);
  }
  function spike(c,a,b,r,color){
    const x=b[0]-a[0],y=b[1]-a[1],scale=r/(hypot(x,y)||1);
    poly(c,color,[[a[0]-scale*y,a[1]+scale*x],b,[a[0]+scale*y,a[1]-scale*x]]);
  }
  // A heel-driven split with one leading tooth. First open a dark well
  // beneath the block. The rear edge remains visible after the uprooting.
  const plug=[[11,4],[15,-5],[24,-10],[37,-8],[44,-3],[42,8],[28,12],[20,9]];
  function socket(c,S){
    const {t,pos,limit,root,q}=S;
    if(t<stamp || t>=98)return;
    const age=t-stamp;
    const heel=A.performance.joints(root,{...q,t:stamp}).rf;
    const opening=ease(age,-1,5),dark=1-ease(age,22,50);
    c.save();c.globalAlpha*=dark;
    const rim=plug.map(([d,b])=>pos(mix(11,d,opening),mix(2,b,opening)));
    const pit=pos(mix(11,27,opening),0);
    poly(c,'#151b23',rim);
    for(let i=0;i<rim.length;i++){
      const a=rim[i],b=rim[(i+1)%rim.length];
      const light=a[1]<pit[1];
      poly(c,tone(light?4:2),[a,b,blend(b,pit,.27),blend(a,pit,.38)]);
      spike(c,a,b,1.35,tone(light?9:6));
    }
    // Lateral splinters mark the near disc. The point of each split is
    // interrupted by one offset hinge and a narrower, cooler hairline.
    const l=unit((age+1)/3);
    for(const [d,b] of [[-3,0],[3,-11],[15,-9],[21,8],[5,14],[0,9]]){
      const k=pos(mix(10,d,l),mix(2,b,l)),m=blend([heel.x,heel.y+1],k,.57);
      m[0]+=b*.15;m[1]-=1.2;
      spike(c,m,k,1.05,tone(0));spike(c,m,[heel.x,heel.y+1],1.55,tone(1));
      if(age<8)spike(c,[m[0],m[1]-1],k,.63,tone(age<4?11:7));
    }
    if(age<12 && limit>=9)for(let i=0;i<7;i++){
      const u=(age+1)/13,bank=(i%2?1:-1),d=i*3.65-4,b=2+bank*(6+i);
      const target=pos(mix(10,d,1-(1-u)**3),mix(2,b,1-(1-u)**3),4*u*(1-u)*(4+i%3*3));
      const foot=[heel.x,heel.y+1];
      if(age<5)spike(c,foot,target,1.05,tone(i%2?10:7));
      chip(c,target,(1-u*.74)*(1.4+i%3*.55),bank*u*4,6+i%4);
    }
    c.restore();
  }

  // One fixed mark per facet landing. The alternating lips follow the
  // actual pivot table. Neither a seek nor a new player action drags them.
  const dents=track.flatMap((k,i)=>!i || k.facet!==track[i-1].facet
    ? [{at:launch+i,d:k.pivot,side:i%3-1}]:[]);
  function score(c,S){
    const {t,pos,sample,age,limit}=S;
    if(t<launch-3)return;
    c.save();
    for(const [i,mark] of dents.entries()){
      const v=t-mark.at;
      if(mark.at>S.stop || mark.d>=limit || v<0 || v>=39)continue;
      const grow=ease(v,-1,3),w=1-ease(v,8,39);
      const d=mark.d,b=mark.side;
      c.globalAlpha=.68*w;
      const l=pos(d-5*grow,b),a=pos(d,b-7*grow),m=pos(d+2.4*grow,b),z=pos(d-2,b+8*grow);
      poly(c,tone(0),[l,a,m,z]);
      spike(c,m,z,1.2,tone(6));
      for(const s of [-1,1]){
        const r=pos(d+s*1.4,b+s*7*grow),q=pos(d-2,b+s*11*grow);
        const n=pos(d-5-i%4,b+s*(11+2*grow)),h=4.5*grow*(1-ease(v,4,13));
        const tip=pos(d-3,b+s*9*grow,h+i%3);
        poly(c,tone(2),[r,q,n,tip]);
        poly(c,tone(6+i%2),[q,n,tip]);
        spike(c,tip,n,.78,tone(9));
      }
    }
    if(age<19 && limit>sample.back){
      const w=ease(t,50,54)*(1-ease(age,0,19));
      c.globalAlpha=.62*w;
      const {back,tip,d}=sample;
      poly(c,tone(0),[pos(back-2,0),pos(back+4,-8),pos(d+4,-10),pos(tip,-3),
        pos(tip+1,5),pos(d+3,10),pos(back,8)]);
      c.globalAlpha=.9*w;
      const at=sample.pivot;
      spike(c,pos(at,2),pos(at,-10),2.7,tone(0));
      spike(c,pos(at,2),pos(at,11),2.6,tone(0));
    }
    c.restore();
  }

  // The actual hand strikes the same rear facet that leaves the shoe.
  // A small bright wedge closes only at the impact. The hand remains
  // readable against the advancing block throughout the follow-through.
  function impulse(c,S){
    const {q,t,root,dx,dy,limit}=S;
    if(t<launch-1 || t>=launch+8 || limit<=15)return;
    const at=A.sequence.rootAt(study,launch).x-A.sequence.rootAt(study,stamp).x;
    const fist=A.performance.joints({...root,x:root.x+dx*at,y:root.y+dy*at},{...q,t:launch}).rh;
    const h=[fist.x,fist.y],u=(t-launch+1)/9;
    c.save();c.globalAlpha*=1-ease(u,.27,1);
    for(const [i,[k,b,z]] of [[-9,-4,8],[-2,1,14],[3,3,11],[-8,8,-5],[1,-5,-7]].entries()){
      const v=1-(1-u)**2;
      const to=[h[0]+(dx*k-dy*b)*v,h[1]+(dy*k+dx*b-z)*v];
      spike(c,h,to,i%2?1.9:1.3,tone(i%2?9:11));
      chip(c,to,(1-.55*u)*(1+i%3*.55),i+2*u,7+i%3);
    }
    c.restore();
  }


  // A dust tongue rolls over as it loses speed. The broad back fold
  // darkens as the front edge breaks into a pair of thinner scallops.
  function dust(c,S,front){
    const {t,age,stop,limit,pos,exposed}=S;
    if(t<stamp)return;
    c.save();
    function puff(d,b,life,w,h,sign){
      if(life<0 || life>=1 || d>=limit)return;
      const u=1-(1-life)**2,air=4*life*(1-life),r=w*(.26+u*.91);
      const base=d-5*u,side=b+sign*6*u;
      const p=(a,z)=>pos(base+r*a,side+sign*a*2,2.6*u+z*air*h);
      const l=p(-.96,0),a=p(-.69,.6),b0=p(-.51,.62),k=p(-.18,.95),m=p(.15,.82),
        v=p(.27,.42),x=p(.46,.58),j=p(.69,.43),e=p(.94,.06);
      const alpha=ease(life,0,.08)*(1-ease(life,.24,1));
      c.globalAlpha=alpha*(front?.45:.65);
      poly(c,tone(5),[l,a,b0,k,m,v,x,j,e,p(.31,-.12),p(-.4,-.09)]);
      c.globalAlpha=alpha*.57;
      poly(c,tone(8),[l,a,b0,k,m,v,p(-.09,.59),p(-.28,.46),p(-.49,.51)]);
      spike(c,k,m,.9*air,tone(10));
      spike(c,x,j,.65*air,tone(9));
    }
    for(const [i,m] of dents.entries()){
      if(m.at>=stop || i%3===1)continue;
      const sign=i%2===0?1:-1;
      if(front!==((S.dx*sign-S.dy*.5)>0))continue;
      puff(m.d,sign*6,(t-m.at)/(20+i%4*3),6+i%3*2,5+i%3*3,sign);
    }
    for(const sign of [-1,1]){
      if(front!==(S.dx*sign>0))continue;
      puff(17,sign*6,(t-stamp-1)/23,9,8,sign);
      if(limit<=track[0].back)continue;
      const at=min(S.sample.tip-7*exposed,limit-1);
      puff(at,sign*3,(age-1)/32,14*exposed,11*exposed,sign);
      if(exposed>.33)puff(at-8*exposed,sign*7,(age-4)/37,10*exposed,15*exposed,sign);
      if(exposed>.63)puff(at-19*exposed,sign*5,(age-7)/31,6,8,sign);
    }
    c.restore();
  }

  // Heavy flakes peel from individual corners. Their later bounce stays
  // shallow. Fine chips are staggered at the final ground or wall strike.
  function scree(c,S,front){
    const {t,limit,pos,dx,dy,age,sample,blocked,exposed}=S;
    if(t<51)return;
    c.save();
    function flake(i,birth,d,side,reach,r,height,life){
      const a=t-birth;
      if(a<0 || a>life+13 || d>limit)return;
      const bank=side>0?1:-1;
      if(front!==((dx*side+dy*reach*.36)>0))return;
      const u=unit(a/life),v=unit((a-life)/(life*.34)),b=side*(.2+.8*u+.3*v);
      const distance=d+reach*(u*(1.45-.45*u)+.13*v);
      const z=r+4*height*(u*(1-u)+.17*v*(1-v));
      const size=r*(1-ease(a,life+4,life+13));
      if(size<.12)return;
      const angle=1.4*i+bank*(3.4*u+1.3*v);
      if(!front){
        c.globalAlpha=.55;
        spike(c,pos(distance-size,b),pos(distance+size,b),size*.48,tone(0));
        c.globalAlpha=1;
      }
      chip(c,pos(distance,b,z),size,angle,5.6+i%4);
    }
    for(const [i,k] of dents.entries()){
      if(k.at>=S.stop || k.d>limit)break;
      const sign=i%2===0?1:-1;
      flake(i,k.at,k.d,sign*(10+i%5),6+i%4*2,1.8+i%3*.63,5+i%4*2,12+i%3*3);
      if(i%3===0)flake(i+1,k.at+2,k.d,-sign*14,-4,1.2,6,15);
    }
    if(age>=0 && limit>track[0].back){
      for(let i=0;i<13*exposed;i++){
        const r=1.2+(i*7%5)*.44;
        const d=min(sample.tip,limit-.3)-(i*11%21)*exposed;
        const reach=blocked?(-6-i*7%23)*exposed:i*11%32-6;
        flake(i,S.stop+i%5,d,(i%2?1:-1)*(5+i*13%17),reach,
          r,(6+i*7%21)*exposed,15+i*13%16);
      }
    }
    c.restore();
  }

  // A low spray on the actual striking side of each body. Only the
  // confirmed group owns these flakes. Misses still break the stone.
  function contacts(c,S,targets){
    const {t,q,dx,dy}=S;
    if(t<stamp)return;
    const hits=q.live?q.hits:[{at:launch,x:458,y:232,z:0,group:2}];
    for(const hit of hits||[]){
      const age=t-hit.at;
      if(age<0 || age>=14 || (hit.group!==1 && hit.group!==2))continue;
      if(q.live && !targets.some(v=>v.id===hit.targetId && !v.tags?.['tag:invulnerable']))continue;
      const strong=hit.group===2,u=age/14,w=strong?1:.54;
      const p=A.projected(hit),x=p.x-6*dx*w,y=p.y-p.z-10*w-4*dy*w;
      const base=[x,y],k=1-(1-u)**3;
      c.save();c.globalAlpha*=1-ease(age,4,14);
      for(let i=0;i<6;i++){
        const a=w*(4+i%3*4),b=w*(i%2?1:-1)*(3+i);
        const head=[x+(dx*a-dy*b)*k,y+(dy*a+dx*b)*k-4*u*(1-u)*w*(i%2?13:3)];
        if(age<6)spike(c,base,head,w*1.85,tone(i%2?11:8));
        chip(c,head,w*(1+i%3*.7),i+age*.29,6+i%4);
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.idle || q.guard || q.live && !q.committed || q.t<stamp || q.t>=end)return;
    const S=stage(p,s);
    c.save();
    const wall=S.wall;
    if(wall && (wall.nx || wall.ny<0)){
      const left=wall.nx>0?wall.x:0,right=wall.nx<0?wall.x:800;
      c.beginPath();c.rect(left,0,right-left,wall.ny<0?wall.y:450);c.clip();
    }
    if(!front){
      if(on('scree-split'))socket(c,S);
      if(on('scree-rut'))score(c,S);
    }
    if(on('scree-loess'))dust(c,S,front);
    if(on('scree-mass') && front===(S.dy>.2)){
      block(c,S);
      crush(c,S);
    }
    if(on('scree-grit'))scree(c,S,front);
    if(front && on('scree-knuckle'))impulse(c,S);
    c.restore();
    if(front && on('scree-impact'))contacts(c,S,s.targets);
  }

  A.arts[id]={id,title,element,tier,kind:'combo',ready:1798499700009,
    source:'Arena/samples/scree.js',plan,study,poses,react,draw,drawLive:draw,
    idea:'对手排成纵队时，横冲接直拳，跺开脚下的石板。再补一记低拳，把整块岩石打得贴地翻滚，沿街一路撞开前后两排人。',
    scale:'三阶 · 舍去踏地起岩的追身石柱，换成沿拳路滚进的重岩。跺脚震松近敌的脚步，整块岩石对每人只撞一次。末棱落地就能撤步，余下的碎石不再伤人。',
    poseNote:'右拳探路，收肘时把重心交给左脚。提右膝，脚跟压破地面。后脚蹬地，腰肩先转，拳面贴着岩石后棱送出。收拳换步，碎砾仍向前滚。',
    inputSources:[
      {key:1,branch:'rush',detail:'横冲抢到队列前方'},
      {key:2,branch:'punch',detail:'直拳开路，收肘坐胯'},
      {key:3,ability:'fault',detail:'跺裂路面，低拳打出整块滚岩'}
    ],
    layers:[
      {id:'scree-mass',name:'翻岩裂面',at:64},
      {id:'scree-split',name:'跺地掀石',at:52},
      {id:'scree-knuckle',name:'拳催岩棱',at:56},
      {id:'scree-rut',name:'碾地压痕',at:69},
      {id:'scree-impact',name:'撞身崩砂',at:58},
      {id:'scree-grit',name:'飞砾弹落',at:87},
      {id:'scree-loess',name:'翻尘沉降',at:88}
    ]};
})();
