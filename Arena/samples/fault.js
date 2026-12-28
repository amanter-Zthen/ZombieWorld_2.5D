// E-05 K2 · BODY-001. A stamp feeds one upthrust along one seam.
// Local lineage: Arena/samples/strata.js, stratabreak (fissure, upthrust,
// aboveGround, burst). Keep the chipped bedding and its ground-plane cut.
// Trading the surrounding banks for one vent buys a quicker aimed lift.
// A branch in the seam could feed several banks as it does in the K3 study.
// The heel and the passing split unsettle footing once. The narrow vent
// converts the same impulse into a much longer launch. Falling rock is inert.
//
// Written sources inspected. No video playback, assets or runtime imports.
// https://www.leagueoflegends.com/en-us/news/game-updates/patch-12-9-notes/
// Riot's Seismic Shove treats eruption delay and knock-up radius separately.
// Here the heel-to-vent interval is visible and the initial heading is final.
// https://80.lv/articles/004adk-crocowarrior-vfx-breakdown
// Cyprien Douterlungne, Impact on the Ground. Separate the relief of the
// ground cut, the brief impulse, falling stone and slower drifting powder.
// https://realtimevfx.com/t/avatar-inspired-vfx-looking-for-feedback/29775
// cEssex's critique of OzDani's pillar. Give the seam and the column
// different speeds. Break the surface sharply, brake at the crest.
// https://www.leagueoflegends.com/en-au/news/game-updates/patch-9-24-notes/
// Riot's Glacial Fissure tuning separated a brief local pop from a long
// knock-up. Here the location of the eruption decides the stronger hit.
// https://www.leagueoflegends.com/en-us/champions/karma/
// Inner Flame turns a directed shot into an area impact on contact. Here
// the split ends at one fixed patch of ground even as the victim departs.
// https://80.lv/articles/trail-impact-vfx-production
// Guillermo Rossell, VFX Adaptation / Impact VFX. Let low, sideways grit
// clear the floor before reserving the lightest cuts for the vertical blow.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {sin,cos,PI,min,max,hypot}=Math;
  const id='fault',title='踏地起岩',element='E-05',tier=2;
  // One group for the stamp, its backwash and the moving pressure front.
  // Along + reach never exceeds 31. At full extension the two footprints
  // are separate. An early interception cuts off shocks beyond the pillar.
  const stamp=18,lift=28,last=34;
  const ripple={push:7,span:15,lift:5.5,hang:14};
  const launch={push:50,span:38,lift:31,hang:38};
  const shock=[[10,-3,8],[2,0,14],[16,0,7],[20,0,9],[24,0,7],[27,0,4],[28,0,3]]
    .map(([along,side,reach],i)=>({shape:'disc',at:stamp+i,until:stamp+i,
      anchor:stamp,along,side,reach,group:1,response:ripple}));
  const vent={shape:'disc',anchor:stamp,along:56,side:0,reach:14,group:2,response:launch};
  const radius=vent.reach;
  const columnHits=Array.from({length:last-lift+1},(_,i)=>({...vent,at:lift+i,until:lift+i}));
  const plan={id,element,tier,path:[id],delivery:'strike',aim:'lane',
    contact:{strike:'slam',cover:'solid',at:stamp,zones:[...shock,...columnHits]},commit:stamp,
    release:last+1,tail:88,stops:[],focusAfter:null};
  const study={
    inputs:[[1,title,0]],join:stamp,contact:stamp,hold:0,peak:38,
    strike:plan.contact.strike,fade:47,recoverAt:plan.release,end:plan.tail,
    tint:'#dcc49b',dust:[],response:launch,intercept:{group:vent.group,from:stamp,width:2},
    x:[[0,398],[7,398],[12,399.2,.48],[stamp,402],[plan.tail,402]],
    z:[[0,0],[plan.tail,0]],
    beats:[[0,'坐胯蓄力'],[7,'提膝'],[14,'沉肩落脚'],[stamp,'跺地震开近敌'],
      [21,'震力沿缝外推'],[lift,'石柱破土挑飞'],[35,'卸力'],[38,'岩层顶起'],
      [48,'柱顶倾裂'],[61,'落石回填'],[plan.tail,'尘落']]
  };

  function poses({key,ready}){
    // Right leg takes the load. The left knee rises under the folded arm.
    // Two planted feet straddle the split after the stamp. The pelvis
    // bottoms out three ticks after the heel and rises with the column.
    return [
      ready(0),
      key(6,[1.8,-2.6,12.8],[.34,.15,.62,.36,-1],
        [10,-3,17],[-5,13,25],[5,-6,1],[-5,6,1]),
      key(9,[2.5,-2.2,15],[.14,.15,.19,.32,0],
        [9,5,24],[-9,10,27],[5,-6.25,1],[-6,6.4,7]),
      key(13,[2.6,-1.6,17.1],[-.14,.14,-.4,.53,1],
        [5,12,32],[-10,0,32],[5,-7.75,1],[-6,7.5,14.6]),
      key(15,[1.6,-.4,16.2],[.01,.06,-.23,.58,0],
        [4,15,29],[-11,0,29],[5,-8.95,1],[-6,11,12]),
      key(stamp,[0,1,11.9],[.48,-.09,.19,.4,-2],
        [11,1,15],[-6,18,15],[5,-10,1],[-5,10,1]),
      key(21,[-1,2.6,9.6],[.7,-.18,.48,.27,-3],
        [10,-6,13],[-6,19,8],[5,-10,1],[-5,10,1]),
      key(25,[-1.5,2.4,10.3],[.58,-.13,.58,.23,-2],
        [10,-5,16],[-6,20,11],[5,-10,1],[-5,10,1]),
      key(lift,[-1,2.2,12.4],[.38,-.09,.47,.22,-1],
        [9,1,19],[-5,20,18],[5,-10,1],[-5,10,1]),
      key(33,[0,1,15.2],[.14,-.05,.3,.24,.6],
        [7,7,21],[-6,17,29],[5,-10,1],[-5,10,1]),
      key(37,[0,.2,16.2],[.04,0,.14,.22,.9],
        [8,7,22],[-7,14,31],[5,-10,1],[-5,10,1]),
      key(44,[-1,1,15.6],[.14,-.06,.09,.19,0],
        [9,7,21],[-7,11,26],[5,-6,3.6],[-5,10,1]),
      key(49,[.8,-.8,15],[.18,.04,.21,.22,-.4],
        [9,4,20],[-5,12,24],[5,-6,1],[-5,9,2]),
      key(55,[.4,0,16.2],[.1,.02,.25,.19,0],
        [8,4,21],[-6,11,25],[5,-6,1],[-5,6,1]),
      ready(plan.tail)
    ];
  }

  const clamp=u=>min(1,max(0,u));
  const ramp=(t,a,b)=>clamp((t-a)/(b-a));
  const ease=(t,a,b)=>{const u=ramp(t,a,b);return u*u*(3-2*u);};
  const mix=(a,b,u)=>a+(b-a)*u;
  const mid=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
  // Only the street can have victims around the foot. The rehearsal
  // mark is at the column centre. Its motion starts ten ticks later.
  function react(age,base){
    const dt=stamp+age-lift;
    if(dt<0)return base;
    const {push,span,lift:height,hang}=launch,u=clamp(dt/hang);
    return {x:base.x+push*(1-(1-clamp(dt/span))**3),z:4*height*u*(1-u),
      flash:max(0,23-dt),stun:max(0,hang-dt),recover:dt<hang?0:max(0,hang+14-dt)};
  }

  const stone=['#171e25','#262a2d','#39393a','#504940','#655849','#806e57',
    '#998265','#b19a7b','#cfb695','#e2d0af','#f6e8cb'];
  const tone=n=>stone[min(10,max(0,Math.round(n)))];
  function poly(c,color,pts){
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function line(c,color,width,a,b){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();
  }

  // The cast owns its original footprint and map corrections. Neither a turn
  // after release nor hit stop can move the vent onto the next command.
  function site(p,s){
    const q=s.sequence,space=A.direction.space(p,q);
    const {dx=1,dy=0}=q,base=space.root(stamp);
    const heel=A.performance.joints(base,{...q,t:stamp}).lf;
    const lock=q.live && q.intercept?.group===vent.group && q.intercept.at<=q.t ? q.intercept : null;
    const end={x:base.x+dx*vent.along,y:base.y+dy*vent.along};
    const {x,y}=lock ?? end;
    const mark=[heel.x,heel.y+1];
    const point=(a,b,h=0)=>[x+dx*a-dy*b,y+dy*a+dx*b-h];
    const trace=to=>q.live && s.map && A.street.trace(s,base,to,plan.contact);
    const blocked=trace({x,y});
    const plant=(mark[0]-base.x)*dx+(mark[1]-base.y)*dy;
    const stop=blocked ? blocked.distance-2 : lock?.along ?? vent.along;
    const limit=clamp((stop-plant)/(vent.along-plant));
    // Keep spent fronts rooted. New shallow breaks can reach the locked
    // distance on their own clock, including the tick the pillar rises.
    function origin(zone){
      if(zone.group===vent.group)return blocked ? null : [x,y];
      if(lock && zone.at>=lock.at && zone.along>lock.along+1e-7)return null;
      const px=base.x+dx*zone.along-dy*zone.side,py=base.y+dy*zone.along+dx*zone.side;
      return trace({x:px,y:py}) ? null : [px,py];
    }
    return {x,y,dx,dy,mark,point,limit,origin,blocked,lock,end,plant,live:q.live};
  }

  // A hooked slit advances from the stamp. Its near lip folds back and
  // the narrow pale part moves with the split, ahead of the dark trench.
  const seam=[[0,0,0],[.13,-1.2,2],[.22,2.6,3],[.32,1.4,4],[.405,-2.1,5],
    [.58,-3.7,6],[.76,.6,7],[.91,-1.8,8],[1,0,9]];
  function crack(c,v,t){
    const {end:{x,y},dx,dy,mark,limit}=v,age=t-stamp;
    if(age<0 || t>=76 || !limit)return;
    // In play the front advances by equal ground distances from the root.
    // Bend only the last few pixels into a locked foot. Earlier cuts stay
    // on the pavement. The staged rehearsal keeps its original key timing.
    const beat=(u,key)=>v.live ? mix(v.plant,vent.along,u)*(lift-stamp)/vent.along : key;
    const width=1-ease(t,46,74);
    function path(u,w){
      const a=[mix(mark[0],x,u)-dy*w,mix(mark[1],y,u)+dx*w];
      return v.lock ? mid(a,[v.x,v.y],ease(u,max(0,limit-.18),limit)) : a;
    }
    c.save();c.globalAlpha*=1-ease(t,56,76);
    let prior=mark,prev=mark;
    for(let i=1;i<seam.length;i++){
      const [a,side,start]=seam[i-1],[b,d,end]=seam[i];
      const ta=beat(a,start),tb=beat(b,end);
      if(a>=limit || age<ta)break;
      const u=min(ramp(age,ta,tb),(limit-a)/(b-a));
      const k=mix(a,b,u),offset=mix(side,d,u);
      const w=width*(1.3+(i%3)*.63)*ease(age,ta,tb+3);
      const left=path(k,offset-w),right=path(k,offset+w);
      const bank=mid(prior,prev,.7);
      poly(c,'#121920',[prior,left,right,prev]);
      poly(c,i%2?'#786448':'#534639',[prior,left,mid(left,right,.35),bank]);
      line(c,i%2?'#d1b58b':'#a9977c',.85,prior,left);
      if(i===2 || i===4 || i===6){
        const sign=i===4?-1:1;
        poly(c,'#211f21',[prior,path(a-.026,side+sign*(7+i)*u*width),prev]);
      }
      if(age<=tb+1){
        const here=path(k,offset);
        poly(c,'#f7e4bd',[left,path(max(a,k-.17),offset+.5),here]);
        poly(c,'#b69262',[right,path(max(a,k-.07),offset+3),here]);
      }
      prior=left;prev=right;
    }
    c.restore();
  }

  // Oblique sections of ONE solid column. The cut crown is highest on
  // its leading shoulder. Varying bevel depths leave a long exposed face
  // and a deep cleft for the trailing edge to break along as it recedes.
  const contour=[[-.96,-.23,-7.4],[-.57,-.88,-5.7],[.22,-.94,-1.3],[.82,-.54,0],
    [.97,.08,-.4],[.63,.81,-2.2],[-.06,.95,-5.6],[-.29,.64,-9.1],[-.69,.68,-7.5]];
  const slices=[
    [-52,1.05,-.05,-.07],[-18,1,.015,.02],[-7,.92,0,0],[-2,.86,.015,.01],[0,.7,.05,-.04]
  ];
  // A plane crossing the road is trimmed in 3D before projection. The
  // bedding, iron oxide streaks and vein are fixed to the stone itself.
  function above(points){
    const cut=[];
    let a=points.at(-1);
    for(const b of points){
      if((a[2]<0)!==(b[2]<0))cut.push(mid(a,b,a[2]/(a[2]-b[2])));
      if(b[2]>=0)cut.push(b);
      a=b;
    }
    return cut;
  }
  function column(c,v,t){
    const age=t-lift;
    if(age<0 || age>=36)return;
    const rise=1-(1-ramp(age,-.72,10.5))**2.25,fold=ease(age,17,35);
    const top=34*rise-2*ease(age,13,19)-38*fold;
    const lean=.055*rise+.37*fold,turn=Math.atan2(v.dy,v.dx)+.3-.15*rise+.27*fold;
    const ca=cos(turn),sa=sin(turn);
    const rings=slices.map(([z,r,a,b],k)=>contour.map(([u,w,d],i)=>{
      const height=top+z+d+(k===1?(i%3-1)*1.6:0);
      const x=radius*(r*u+a),y=radius*(r*w+b),push=lean*height;
      return [x*ca-y*sa+push*v.dx,x*sa+y*ca+push*v.dy,height];
    }));
    const project=([x,y,z])=>[v.x+x,v.y+y*.56-z];
    function face(color,points){
      const ps=above(points);
      if(ps.length>=3)poly(c,color,ps.map(project));
    }
    // Key light from upper left. Each broken corner has its own normal.
    for(let k=1;k<rings.length;k++){
      const base=rings[k-1],rim=rings[k];
      for(let i=0;i<rim.length;i++){
        const j=(i+1)%rim.length,a=base[i],b=base[j],l=rim[i],r=rim[j];
        const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2];
        const ux=l[0]-a[0],uy=l[1]-a[1],uz=l[2]-a[2];
        const nx=ey*uz-ez*uy,ny=ez*ux-ex*uz,nz=ex*uy-ey*ux;
        if(ny+.56*nz<=0)continue;
        const sun=(-.56*nx+.31*ny+.78*nz)/hypot(nx,ny,nz);
        const value=2.9+4.6*sun+(k===1?-.6:k===4?1.4:0)+(i%3-1)*.55;
        face(tone(value),[a,b,r,l]);
        if(k===1 || k===2){
          const start=k===1?.82:.28+.09*(i%4),finish=k===1?.85:.28+.09*(j%4);
          const m=mid(a,l,start),n=mid(b,r,finish);
          face(tone(value-1.4),[a,b,n,mid(m,n,.37),m]);
          face(k===2?'#996f4b':tone(value+.5),[m,mid(a,l,start+(k===1?.06:.17)),mid(b,r,finish+.09),n]);
          if(k===2){
            face(tone(value+3.2),[m,mid(a,l,start+.08),mid(m,n,.47),mid(b,r,finish+.13),n]);
            face(tone(value-2.5),[mid(l,r,.16),mid(l,r,.42),mid(m,r,.4),mid(m,r,.54),m]);
          }
        }else if(k===3){
          face(tone(value-2),[a,mid(a,l,.23),mid(b,r,.5),b]);
          face(tone(value+2),[l,mid(l,r,.44),mid(l,b,.24)]);
        }else face(tone(value+1.4),[l,r,mid(b,r,.78),mid(l,b,.22)]);
      }
    }
    const cap=rings.at(-1),ridge=mid(cap[1],cap[5],.54);
    ridge[2]=top-1.8;
    for(let i=0;i<cap.length;i++){
      const a=cap[i],b=cap[(i+1)%cap.length];
      face(tone(8.4+(b[0]-a[0])*.16+(b[1]-a[1])*.1),[a,b,ridge]);
    }
    face(tone(3),[cap[7],mid(cap[7],cap[6],.33),mid(ridge,cap[4],.4),mid(ridge,cap[6],.16)]);
    face(tone(10),[cap[2],cap[3],mid(cap[3],ridge,.5)]);
  }

  function socket(c,v,t){
    if(t<lift-3 || t>=plan.tail)return;
    const u=ease(t,lift-3,lift+2),w=1-ease(t,58,85);
    const {dx,dy,x,y}=v;
    const edge=(a,b)=>[x+radius*(dx*a-dy*b)*u,y+radius*(dy*a+dx*b)*u*.82];
    c.save();c.globalAlpha*=w;
    const rim=contour.map(([a,b])=>edge(a*1.15,b*1.15));
    poly(c,'#151c21',rim);
    for(let i=0;i<rim.length;i++){
      const a=rim[i],b=rim[(i+1)%rim.length];
      const k=i%3===0?.44:.29;
      poly(c,a[1]<y?'#675949':'#423d37',[a,b,mid(b,[x,y],k),mid(a,[x,y],.16)]);
      line(c,a[1]<y?'#d9c69d':'#9a8568',1.2,a,mid(a,b,.76));
    }
    c.restore();
  }

  function chip(c,x,y,w,h,angle,k){
    const u=cos(angle),v=sin(angle);
    const at=(a,b)=>[x+u*a*w-v*b*h,y+v*a*w+u*b*h];
    const a=at(-1,.15),b=at(-.5,-.87),d=at(.78,-.6),e=at(1,.3),f=at(-.04,.86);
    poly(c,tone(1),[a,b,d,e,f]);
    poly(c,tone(k),[a,b,d,at(.41,0)]);
    poly(c,tone(k-3),[at(.41,0),d,e,f]);
    poly(c,tone(k+2),[a,b,at(.08,-.68)]);
  }

  function heelStrike(c,v,t){
    const age=t-stamp;
    if(age<0 || age>=18)return;
    const {mark:[x,y],dx,dy}=v;
    const u=ramp(age,0,17),drive=1-(1-u)**3;
    c.save();c.globalAlpha*=1-ease(age,6,17);
    for(let i=0;i<6;i++){
      const a=-(4+i%3*5)*drive,b=(i%2?1:-1)*(3+i)*drive;
      const h=(i%3+1)*10*u*(1-u);
      const head=[x+a*dx-b*dy,y+a*dy+b*dx-h];
      if(age<8)poly(c,i%2?'#cbaf88':'#efe0c3',[[x,y],head,[head[0]+1,head[1]-1.3]]);
      chip(c,...head,1.25+i%3*.43,1.25,i+age*.29,7+i%3);
    }
    c.restore();
  }

  // The heel throws a short fan behind the plant. Farther along the seam,
  // two low, irregular lips kick sideways, turn over and settle. Their
  // outer edges crest on the active disc and leave the vent mouth clear.
  const lips=[[-2.45,-.77,.6,1.97],[-2.85,2.6,1.89],[-1.7,.78],[-.88,1.57],
    [-1.42,1.14],[-1.95,.65],[-.5,1.46]];
  function groundPulse(c,v,t,front){
    for(const [i,zone] of shock.entries()){
      const age=t-zone.at;
      if(age<0 || age>=10)continue;
      const centre=v.origin(zone);
      if(!centre)continue;
      const u=(age+1)/11,drive=1-(1-u)**3;
      const reach=zone.reach;
      for(const [j,angle] of lips[i].entries()){
        const a=cos(angle),b=sin(angle),nx=v.dx*a-v.dy*b,ny=v.dy*a+v.dx*b;
        if(front!==(ny>0))continue;
        const w=reach*(.31+.085*((i+j)%3));
        const peak=i<2?4.1:2.8,h=peak*4*u*(1-u);
        const r=reach*(.55+.57*drive);
        const at=(d,side,z)=>[centre[0]+nx*d-ny*side,centre[1]+ny*d+nx*side-z];
        const left=at(r,-w,0),right=at(r+.6,w*.63,0);
        const tip=at(r+h*.26,w*.22,h),edge=at(r*.82,-w*.83,h*.65);
        c.save();c.globalAlpha*=1-ease(u,.42,1);
        poly(c,tone(1),[at(r*.25,0,0),left,right,at(r*.5,w*.75,0)]);
        poly(c,tone(4+i%2),[left,edge,tip,right]);
        poly(c,tone(7+j%2),[edge,at(r*.38,-w*.2,h*.32),tip]);
        line(c,tone(9),.82,edge,mid(edge,tip,.78));
        if((i+j)%2===0){
          const grit=at(r+drive*5,-w*.34,h*1.5);
          chip(c,...grit,1.8,1.1,angle+age*.32,7);
        }
        c.restore();
      }
    }
  }

  // Delay the heavier pieces as the column tears free. Relative depth
  // splits debris between passes. Apex, rotation and bounce are independent
  // of the longer lifetime of the dust at the two shoulders.
  const ejecta=[
    [-2,-1,19,21,2.4],[-1,1,15,27,3.6],[0,-1,25,13,1.9],
    [1,1,24,17,2.1],[1,-1,10,32,3.2],[2,1,12,35,4.3],
    [3,-1,21,25,2.3],[4,1,25,29,2.8],[6,-1,8,16,1.9],
    [20,1,12,17,2.8],[22,-1,17,16,3.1],[23,1,20,10,1.7]
  ];
  function spall(c,v,t,front){
    for(const [i,[delay,side,run,apex,size]] of ejecta.entries()){
      const age=t-lift-delay,duration=18+apex*.43;
      if(age<=0 || age>=duration)continue;
      const u=age/duration,arc=clamp(u/.78),bounce=clamp((u-.78)/.22);
      const angle=side*(.55+i*1.29),a=cos(angle),b=sin(angle);
      const r=radius*.76+run*(.85*arc+.15*bounce),base=v.point(a*r,b*r);
      if((base[1]>v.y)!==front)continue;
      const z=apex*(4*arc*(1-arc)+.56*bounce*(1-bounce))+(delay>=20?22:2)*(1-arc);
      c.save();c.globalAlpha*=1-ease(u,.77,1);
      chip(c,base[0],base[1]-z,size,size*(.57+.31*cos(4*u+i)**2),
        angle+side*age*(.12+i%4*.035),6+i%4);
      c.restore();
    }
  }

  // The trailing light edge crumbles into translucent, low rolling folds.
  function powder(c,v,t,front){
    for(const [at,sign,life,reach] of [[lift,-1,29,13],[lift+2,1,33,16],[51,1,30,13],[54,-1,34,9]]){
      const u=(t-at)/life;
      if(u<=0 || u>=1)continue;
      const drift=1-(1-u)**2;
      const [x,y]=v.point(sign*(8+reach*drift),sign*(at%5-1)*3);
      const near=y>v.y;
      if(near!==front)continue;
      const side=(x<v.x?-1:1);
      c.save();c.globalAlpha*=.73*min(1,u*6)*(1-u*u);
      for(let i=0;i<3;i++){
        const h=(reach-i*2.2)*sin(PI*u*.93),w=h*side;
        const px=x+i*side*3.6*drift,py=y+2+i*2;
        c.beginPath();c.moveTo(px-w*1.2,py);
        c.quadraticCurveTo(px-w*.5,py-.15*h,px-w*.4,py-.67*h);
        c.bezierCurveTo(px-w*.2,py-h,px+w*.55,py-.8*h,px+w*.46,py-.47*h);
        c.quadraticCurveTo(px+w,py-h*.52,px+w*1.03,py);
        c.quadraticCurveTo(px,py+h*.2,px-w*1.2,py);
        c.fillStyle=i===0?'#796b59b0':'#b29e7f91';c.fill();
        poly(c,'#f0dfb77d',[[px-.53*w,py-.33*h],[px-.4*w,py-.67*h],
          [px-.22*w,py-.79*h],[px+.32*w,py-.66*h],[px-.1*w,py-.65*h]]);
      }
      c.restore();
    }
  }

  // The little contact flake follows the local radial impulse at ankle
  // height. The larger chalk-white cut jumps from the original vent hit.
  // Both use confirmed street positions, including a late entering target.
  function impact(c,v,s){
    const q=s.sequence;
    if(q.t<stamp || q.t>last+13)return;
    const hits=q.live ? q.hits || [] : [{x:v.x,y:v.y,at:lift,group:vent.group,targetId:s.targets[0]?.id}];
    for(const hit of hits){
      const dt=q.t-hit.at;
      if(dt<0 || dt>=14 ||
        !s.targets.some(actor=>actor.id===hit.targetId && !actor.tags?.['tag:invulnerable']))continue;
      const x=hit.x,y=hit.y-(hit.z||0)-2;
      const small=hit.group===shock[0].group,zone=small?shock[hit.at-stamp]:vent;
      if(!zone || hit.group!==zone.group)continue;
      const centre=v.origin(zone);
      if(!centre)continue;
      const a=hit.x-centre[0],b=hit.y-centre[1],len=hypot(a,b);
      const dx=len?a/len:v.dx,dy=len?b/len:v.dy;
      const life=small?8:14;
      if(dt>=life)continue;
      const u=1-(1-ramp(dt,-1.6,life))**2;
      c.save();c.globalAlpha*=1-ease(dt,2,life);
      for(let i=0;i<(small?3:7);i++){
        const side=i%2?1:-1,spread=side*(small?2+i:4+i*1.55);
        const r=(small?6:10)+i,h=small?3+i:10+i*9%17;
        const tip=[x+u*(dx*r-dy*spread),y+u*(dy*r+dx*spread)-h*4*u*(1-u)];
        if(dt<(small?3:6))poly(c,small?tone(8):tone(10),[[x,y],[x+side*(small?2:4),y-u*h*.42],tip]);
        chip(c,...tip,small?1.3:1.9+i*.23,small?.8:1.55,.42*i+dt*.17,small?7:9);
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const {t}=s.sequence;
    if(t<stamp || t>=plan.tail)return;
    const v=site(p,s);
    c.save();c.lineJoin='round';
    if(!front && on('fault-seam'))crack(c,v,t);
    if(on('fault-pulse'))groundPulse(c,v,t,front);
    if(front && on('fault-stamp'))heelStrike(c,v,t);
    // Until the live front resolves, there is no vent to telegraph. One
    // clock drives the cut, rock, chips and powder through detached tails.
    const rockT=v.lock ? lift+(t-v.lock.at) : t;
    if(!v.blocked && (!v.live || rockT>=lift)){
      if(!front && on('fault-pillar'))socket(c,v,rockT);
      if(on('fault-dust'))powder(c,v,rockT,front);
      if(!front && on('fault-pillar'))column(c,v,rockT);
      if(on('fault-spall'))spall(c,v,rockT,front);
    }
    if(front && on('fault-contact'))impact(c,v,s);
    c.restore();
  }

  (A.arts??={})[id]={
    id,title,element,tier,kind:'single',source:'Arena/samples/fault.js',ready:1798392908873,
    idea:'提膝跺地，轻轻震开脚边和裂缝两侧的对手。裂缝撞上正面第一个敌人，石柱就从对方脚下破土而出，把人掀飞。',
    scale:'二阶土石。只开一道地缝，起手快，能截住近敌，却会被前排挡下。一路无人则在尽头起岩，遇到障碍或场地边缘就停下。三阶「撼地」将地脉分岔，能同时掀起四周岩层。',
    poseNote:'重心落在后腿，前膝高提。脚跟先砸实，腰胯紧跟着下沉。裂缝从脚下窜出，起身时顺势挑掌，收势时碎岩落回原处。',
    inputSources:[{key:1,single:id,tier,detail:'朝按下时的方向跺地，震开近敌。裂缝遇到正面第一个敌人就起岩挑飞，沿途无人则在尽头起岩。'}],
    plan,study,poses,react,
    layers:[{id:'fault-pillar',name:'石柱破土',at:38},{id:'fault-stamp',name:'跺脚崩砂',at:23},
      {id:'fault-pulse',name:'沿缝翻土',at:24},
      {id:'fault-seam',name:'地脉开裂',at:27},{id:'fault-spall',name:'碎岩翻落',at:41},
      {id:'fault-dust',name:'柱脚扬尘',at:44},{id:'fault-contact',name:'破土掀击',at:31}],
    draw,drawLive:draw
  };
})();
