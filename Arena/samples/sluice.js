// 凌空决流 · E-03 K3. M-0004 → M-0009 → K2 tidecall.
// Steer the real jump across a file and spend the landing on two pressures.
// A broad heel check leaves the outer rank nearby. Its central breach catches
// the front twice and reaches through the file. Give up breaker's early exit,
// the ride and all rear coverage. A future fork could close the outlet early.
// Keep tide.js pools, transparent moving face, wash and three-stage carry.
//
// Design references read, including frame data. No clips or assets imported.
// https://unite.pokemon.com/en-us/news/blastoise-has-blasted-into-pokemon-unite/
// Hydro Pump vs Surf. Separate firing down a lane from riding the pressure.
// https://www.warframe.com/en/patch-notes/switch/34-0-0
// Tidal Surge. Steer before committing to the line and set the bodies down.
// https://ultimateframedata.com/greninja
// Down Air, first active frames 17–19. Separate heel contact from the longer
// descent. Here the water takes the force and the original jump is continuous.
// https://advances.realtimerendering.com/s2022/SIGGRAPH2022-Advances-Water-Malan.pdf
// Hugh Malan, slides 9 and 11. Vary the break along the crest, retain an
// inner return beneath the lip. The outlet pinches shut from one bank first.
// https://80.lv/articles/making-layered-water-vfx-inspired-by-avatar-the-last-airbender
// Daniele Ellimah, material and dissolve. Scroll foam separately from depth.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,abs,round,floor,ceil,sin,cos,hypot,imul}=Math;
  const unit=v=>min(1,max(0,v)),mix=(a,b,w)=>a+(b-a)*w;
  function ease(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u);}
  const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const rush=A.motionById('motion.rush'),jump=A.motionById('motion.jump');
  const id='sluice',cue=A.handoff(rush),join=50,contact=74,burst=82;
  const land=cue-1+jump.wind+jump.active,end=181,start=291;
  const check={push:18,span:12,lift:4,hang:10},carry={push:100,span:60,lift:14,hang:37};
  // [centre across the street, half breadth, lag, last pressure, setback]
  const channels=[[0,6,0,113,0],[-10,4,1,110,-11],[11,5,3,106,-25]];
  const toe=(t,bank)=>27+(t-burst)*(6.38-.04*(t-burst))+bank[4];
  const skirt=t=>25+3*(t-contact),breadth=t=>13+2*(t-contact);
  const zones=[];
  function lane(at,group,along,to,side,width,response){
    zones.push({shape:'lane',at,until:at,anchor:contact,along,side,reach:to-along,width,group,response});
  }
  for(let t=contact;t<=79;t++)lane(t,1,2,skirt(t),0,breadth(t),check);
  for(let t=burst;t<land;t++)for(const bank of channels){
    if(t<burst+bank[2]||t>bank[3])continue;
    const tip=toe(t,bank);
    lane(t,2,max(3,tip-29),tip,bank[0],bank[1],carry);
  }
  const plan={id,element:'E-03',tier:3,path:['dash','jump','tidecall'],delivery:'strike',
    aim:'lane',steer:true,stops:[['dash'],{actions:['dash','jump'],steer:true}],focusAfter:2,
    commit:join,contact:{strike:'gust',at:contact,cover:'solid',zones},release:land,tail:end};

  // Only rehearsal assumes forward held. The live prefix owns direction,
  // coasting and collisions until commitment. Finish the same arc and let
  // the first grounded sample accept another move while the film drains.
  const flight=Array.from({length:land+1},(_,t)=>{
    const r=A.motionSample(rush,min(t,cue)),j=A.motionSample(jump,max(0,t-cue+1));
    return {x:start+r.distance+j.distance,z:j.z};
  });
  const study={
    inputs:[[1,'位移',0],[2,'跳跃',cue],[3,'引潮',join]],decisionSpan:[40,join],
    join,contact,peak:95,hold:0,fade:122,recoverAt:land,end,dust:[],
    strike:'gust',tint:'#81e3ff',response:carry,carry:{rearScale:1},
    x:[...flight.map(({x},t)=>[t,x]),[end,flight.at(-1).x]],
    z:[...flight.map(({z},t)=>[t,z]),[end,0]],
    beats:[[0,'沉肩横冲'],[cue,'蹬地起跳'],[40,'转身选线'],[join,'翻掌引水'],
      [57,'浅洼相接'],[65,'屈膝提浪'],[70,'伸腿压水'],[contact,'踏开浅浪'],
      [79,'两翼伏地'],[burst,'掌送急流'],[88,'中路追身'],[95,'水脊破阵'],
      [106,'近岸先落'],[113,'浪尖拍地'],[land,'落地换步'],[137,'浅水漂身'],[end,'湿痕收尽']]
  };
  // Test the same leading edge against the rehearsal dummy's 10 px radius.
  const mark=458,baseX=flight[contact].x;
  const second=zones.find(z=>z.group===2 && z.side===0 &&
    baseX+z.along+z.reach+10>=mark+A.street.carry(z.at-contact,check).x).at;
  const caughtAt=mark+A.street.carry(second-contact,check).x;
  function react(age,base){
    const n=age-(second-contact),first=A.street.carry(min(age,second-contact),check,base.z);
    const part=n<0?first:A.street.carry(n,carry,first.z);
    return {x:base.x+(n<0?0:first.x)+part.x,z:part.z,roll:part.roll,
      ...(n>=0&&n<6?{flash:ceil(6-n)}:{})};
  }

  function poses({ready,key}){
    const run=flight.slice(1,cue+1).map(({x},i)=>{
      const t=i+1,p={x,y:232,z:0,vx:x-flight[i].x,vy:0,vz:0,walk:.15*(x-start),fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:rush.id,age:t},t).q};
    });
    return [ready(0),...run,
      key(24,[0,1,10],[.6,.08,.07,.08,-1],[9,-4,16],[-8,7,22],[5,10,1],[-4,-7,1]),
      key(29,[0,2,17],[.31,.04,-.24,-.13,-1],[8,13,26],[-8,2,22],[4,5,5],[-4,-6,1]),
      key(38,[0,1,17.7],[.15,.03,.09,.04,-1],[9,8,27],[-10,-2,21],[4,7,9],[-4,-7,5]),
      key(join,[0,0,17.2],[.11,.1,.22,.15,-2],[11,5,22],[-9,8,26],[4,6,9],[-5,-7,4]),
      // Wind across the high right knee. The left hand draws up a meniscus,
      // the opposite arm opens for balance. The heel meets it on the apex.
      key(56,[0,-1,16],[.21,.23,.5,.24,-2],[13,-7,21],[-8,14,17],[5,10,12],[-6,-8,6]),
      key(62,[1,-2,15.3],[-.08,.28,.85,.05,-2],[10,-14,25],[-6,12,28],[5,13,17],[-5,-9,7]),
      key(66,[1,-2,15.8],[-.28,.22,.84,-.26,-2],[9,-16,31],[-7,10,36],[4,15,19],[-5,-10,9]),
      key(70,[0,-1,16.9],[-.16,.06,.5,-.45,-2],[11,-13,33],[-10,15,28],[3,16,10],[-6,-9,11]),
      key(contact,[0,1,16.2],[.16,-.12,.29,-.6,-3],[12,-7,34],[-10,15,16],[3,11,1],[-6,-9,12]),
      key(77,[0,2,14.1],[.4,-.16,.16,-.42,-3],[12,1,37],[-13,11,16],[3,8,1],[-6,-10,10]),
      // The arm flings forward as the knee unloads. Sink through the palm
      // then let the other foot travel through to catch the landing.
      key(80,[1,1,15.1],[.54,-.05,-.2,-.3,-2],[9,15,28],[-14,1,23],[4,7,2],[-6,-11,8]),
      key(burst,[1,2,15.7],[.76,.07,-.77,-.42,-3],[4,22,13],[-12,-5,27],[5,5,3],[-6,-11,7]),
      key(86,[0,3,16.2],[.85,.12,-.91,-.54,-3],[4,20,9],[-9,-7,31],[5,0,6],[-5,-12,6]),
      key(93,[0,2,16.3],[.65,.17,-.6,-.32,-2],[8,18,13],[-12,-5,24],[6,-7,8],[-5,-4,7]),
      key(101,[-1,1,16.5],[.32,.04,-.22,.16,-1],[11,9,17],[-9,9,24],[5,-10,6],[-5,8,8]),
      key(109,[0,1,16],[.26,-.08,.21,.28,-1],[12,1,18],[-8,13,22],[5,-9,4],[-5,10,2]),
      key(land,[0,1,12.6],[.52,-.09,.42,.22,-2],[11,-5,13],[-8,14,18],[5,-8,2],[-5,10,1]),
      key(118,[0,2,10.2],[.61,.01,.34,.19,-2],[10,-4,12],[-9,14,15],[5,-8,1],[-5,10,1]),
      key(125,[0,1,14.8],[.22,.08,.2,.15,-1],[9,2,17],[-7,12,23],[5,-7,1],[-5,8,1]),
      ready(133),ready(end)];
  }

  // Two periodic fields. Long dark folds translate down the body. Small
  // air pockets stretch faster and survive only at shears and intersections.
  const depth=new Float32Array(128*128),air=new Float32Array(depth.length);
  function seed(i){
    i=imul(i^(i>>>16),0x7feb352d);i=imul(i^(i>>>15),0x846ca68b);
    return ((i^(i>>>16))>>>0)/4294967296;
  }
  for(let y=0,k=0;y<128;y++)for(let x=0;x<128;x++,k++){
    const a=x*Math.PI/64,b=y*Math.PI/64;
    depth[k]=unit(.48+.25*sin(2*a+3*b+2*sin(4*b-a))+.17*cos(5*a-2*b+sin(7*a+3*b))
      +.09*cos(9*a+7*b)+.07*sin(17*b-7*a)+.07*(seed(k)-.5));
    air[k]=abs(sin(6*a+2*sin(4*b))+cos(5*b-sin(5*a))+.3*sin(13*b+11*a));
  }
  const field=(tex,x,y)=>tex[(floor(x)&127)+((floor(y)&127)<<7)];
  const shades=['0b274c','143f78','12519c','0a5dc2','1075d8','168ee7','1aabed','33c6f3',
    '5bdbfc','84eeff','abf8ff','dcfcff','ffffff','5c99c4','3078a8'];
  const rgb=shades.map(h=>parseInt(h.slice(4)+h.slice(2,4)+h.slice(0,2),16));
  const W=424,H=452,ink=new Uint32Array(W*H),styles=new Map();
  let lo,hi,left,right,canvas,buffer,west,east,south;
  function put(x,y,c,a){
    x=round(x);y=round(y);
    if(a<.035||x<west||x>=east||y<0||y>=south)return;
    ink[x+y*W]=rgb[c]|(round(unit(a)*31)*8<<24);
    lo=min(lo,y);hi=max(hi,y);left=min(left,x);right=max(right,x);
  }
  function flush(c,f){
    if(lo>hi)return;
    const w=right-left+1,h=hi-lo+1;
    if(globalThis.OffscreenCanvas){
      canvas??=new OffscreenCanvas(W,H);
      const g=canvas.getContext('2d');
      buffer??=g.createImageData(W,H);
      new Uint32Array(buffer.data.buffer).set(ink.subarray(lo*W,(hi+1)*W),lo*W);
      g.putImageData(buffer,0,0,left,lo,w,h);
      c.imageSmoothingEnabled=false;
      c.drawImage(canvas,left,lo,w,h,f.x0+left,f.y0+lo,w,h);
    }else{
      for(let y=lo;y<=hi;y++)for(let x=left;x<=right;){
        const rgba=ink[x+y*W];
        let i=x+1;while(i<=right&&ink[i+y*W]===rgba)i++;
        if(rgba){
          if(!styles.has(rgba))styles.set(rgba,'rgba('+(rgba&255)+','+(rgba>>8&255)+','+(rgba>>16&255)+','+(rgba>>>24)/255+')');
          c.fillStyle=styles.get(rgba);c.fillRect(f.x0+x,f.y0+y,i-x,1);
        }
        x=i;
      }
    }
    ink.fill(0,lo*W,(hi+1)*W);
  }
  // The opening pools lie on the projected landing line. Collision
  // corrections settle them on the same root as the first pressure.
  function frame(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const base=space.point(baseX,232,0,min(contact,t));
    const bounds=q.live&&s.map?.bounds;
    if(bounds&&t<contact){
      const r=p.r||0;
      base.x=min(bounds.x+bounds.w-r,max(bounds.x+r,base.x));
      base.y=min(bounds.y+bounds.h-r,max(bounds.y+r,base.y));
    }
    const x0=round(base.x+119*dx)-212,y0=round(base.y+119*dy)-236;
    // Clip the free ends of the lifted ribbons too. Height may project
    // above the north boundary even when both feet are inside the lane.
    west=bounds?max(0,bounds.x-x0):0;
    east=bounds?min(W,bounds.x+bounds.w-x0):W;
    south=bounds?min(H,bounds.y+bounds.h-y0):H;
    const world=(a,b)=>({x:base.x+a*dx-b*dy,y:base.y+a*dy+b*dx});
    const at=(a,b,z=0,r=1)=>[base.x-x0+a*dx-b*dy,base.y-y0+a*dy+b*dx-z,r];
    const local=({x,y},r=1)=>[x-x0,y-y0,r];
    const trace=(a,b)=>q.live&&s.map&&A.street.trace(s,a,b);
    return {p,q,s,t,dx,dy,base,x0,y0,world,at,local,trace};
  }
  // Tapered sections carry their own flowing veins. Interpolate both
  // position and width, so even the inside of a folded lip stays glassy.
  function ribbon(nodes,time,opacity,water=true,foam=true,light=0){
    if(opacity<.035)return;
    let dist=0;
    for(let k=1;k<nodes.length;k++){
      const a=nodes[max(0,k-2)],b=nodes[k-1],c=nodes[k],d=nodes[min(nodes.length-1,k+1)];
      const count=ceil(2.1*hypot(b[0]-c[0],b[1]-c[1]))+1;
      const f=(u,i)=>b[i]+.5*u*(c[i]-a[i]+u*(2*a[i]-5*b[i]+4*c[i]-d[i]+u*(3*(b[i]-c[i])+d[i]-a[i])));
      for(let j=0;j<count;j++){
        const u=j/count,x=f(u,0),y=f(u,1),r=max(0,f(u,2));
        const vx=f(u+1/count,0)-x,vy=f(u+1/count,1)-y,len=hypot(vx,vy)||.01;
        dist+=len;
        const xx=-vy/len,yy=vx/len;
        for(let n=-ceil(r);n<=ceil(r);n++){
          const v=n/(r+.55),rim=abs(v);
          if(rim>1)continue;
          const m=field(depth,.88*dist-time*1.71,v*16+time*.45);
          const froth=field(air,dist*1.42-time*2.36,v*12+time*.17);
          const lace=rim>.79&&m>.29 || froth<.12&&m>.54;
          const x1=x+xx*n,y1=y+yy*n;
          if(foam&&lace&&r>.55)put(x1,y1,m>.69?12:10,opacity*(.63+.35*m));
          else if(water){
            const tone=round(min(10,max(1,2.5+4*m+light+1.2*rim+1.5*v)));
            put(x1,y1,tone,opacity*(.48+.24*m+.18*rim)*min(1,r+.28));
          }
        }
      }
    }
  }
  const wells=[[-21,4,10,0],[-9,-11,9,2],[1,6,12,1],[13,-5,9,4],[13,14,8,5],[25,2,8,6]];
  function pools(f){
    const {t,base,at,world,trace}=f;
    if(t>103)return;
    const draw=ease(t,54,73),level=pulse(t,50,58,74,103);
    const springs=wells.map(([a,b,r,lag])=>[mix(a,8,draw*.66),b*(1-.55*draw),r*r*ease(t,50+lag,58+lag)]);
    for(let b=-27;b<=27;b++)for(let a=-35;a<=39;a++){
      let wet=0;
      for(const [x,y,r] of springs)wet+=r/(2+(a-x)**2+1.52*(b-y)**2);
      const grain=field(depth,a*2,b*3),v=wet-.84-.58*grain;
      if(v<0||trace(base,world(a,b)))continue;
      const [x,y]=at(a,b),m=field(depth,a*1.18-t*1.4,b*3+.42*t);
      put(x,y,v<.21?(grain>.58?10:13):round(2+5*m),level*(v<.21?.66:.28+.24*m));
    }
  }

  // The front lip crosses the live shoe, while the back stream unrolls
  // from the left palm. The heel dips into a curved, narrowing sluice.
  function lift(f,front){
    const {q,p,t,at,local,trace,world,base}=f;
    if(t<54||t>=93||q.detached)return;
    const j=A.performance.joints(p,q),draw=ease(t,54,67),squeeze=ease(t,contact,82);
    const force=pulse(t,54,62,75,89),lift=draw*(1-squeeze);
    const high=local(j.lh,1),shoe=local(j.rf,3.5),lower=at(8,3,4,4);
    const tip=[mix(lower[0],shoe[0],lift),mix(lower[1],shoe[1]+1,lift),6*lift+1];
    if(!front && !trace(base,world(-12,-7))){
      const pull=pulse(t,54,65,66,76);
      ribbon([at(-20,-4,0,.3),at(-6,-6,3,7),at(-10,-8,18*lift,6.7),
        at(-4,-4,35*lift,4.4),tip,at(16,3,33*lift,3),at(10,5,3,.4)],t,force);
      const crest=[mix(tip[0],high[0],pull),mix(tip[1],high[1],pull),.8];
      ribbon([at(-11,6,0,1),at(3,2,11*lift,5),at(9,-2,33*lift,4),tip,
        [mix(tip[0],crest[0],.6)-5*f.dx,mix(tip[1],crest[1],.6),2],crest],t+17,pull,true,true,1);
    }
    if(front&&t>=62){
      ribbon([[tip[0]-6*f.dx,tip[1]-2,1],[tip[0]+2*f.dx,tip[1],3],
        [tip[0]+8*f.dx,tip[1]+6,2],at(13,5,20*lift,.4)],t+14,force,true,true,2);
      // Let the leading drop unspool from the wrist before it reaches
      // the outlet. The tail peels off the palm instead of fading in place.
      const send=pulse(t,74,80,84,91);
      if(send){
        const hand=local(j.rh,1.3),h=at(23,1,3),head=ease(t,75,burst),peel=ease(t,83,91);
        const thread=[];
        for(let i=0;i<=6;i++){
          const v=mix(peel,head,i/6);
          thread.push([mix(hand[0],h[0],v)+f.dx*(9-4*head)*sin(Math.PI*v),
            mix(hand[1],h[1],v*v),.75+2.6*v*(1-ease(v,.79,1))]);
        }
        ribbon(thread,t+1,send,true,true,1);
      }
    }
  }

  // Clip each channel from the corrected anchor to the zone origin and
  // along its delivery direction. A cut-off nose collapses onto the wall.
  function bankAt(f,bank,t){
    const [side,width,lag,last]=bank,first=burst+lag;
    const tip=toe(min(last,max(t,first)),bank),a=max(3,tip-29);
    const origin=f.world(a,side),edge=f.world(tip,side);
    const stop=f.trace(f.base,origin)||f.trace(origin,edge);
    const limit=stop?min(tip,(stop.x-f.base.x)*f.dx+(stop.y-f.base.y)*f.dy-.8):tip;
    const factor=unit(1-(tip-limit)/22)*pulse(t,first-3,first+1,last,last+8);
    return {side,width,first,last,tip,limit,factor};
  }
  function spill(f){
    const {t,at,world,trace,base}=f;
    if(t<70||t>102)return;
    const full=min(79,max(contact,t)),r=skirt(full)*ease(t,69,74);
    const span=breadth(full),k=pulse(t,70,74,79,101);
    for(let b=-span;b<=span;b++){
      const edge=r+.52*sin(b*.41+t*.28),wall=trace(base,world(edge,b));
      const point=wall?min(edge,(wall.x-base.x)*f.dx+(wall.y-base.y)*f.dy-1):ceil(edge);
      for(let a=1;a<=point;a++){
        const m=field(depth,a*1.8-t*2.9,b*3),near=point-a;
        const [x,y]=at(a,b);
        const rim=near<2.5*m||abs(b)>span-1.5;
        put(x,y,rim?round(8+4*m):round(2+6*m),k*(rim?.91:.29+.26*m));
        if(near<1&&k>.2){
          const h=(2+5*m)*k;
          for(let z=1;z<=h;z++)put(x,y-z,z>=h-1?11:round(4+4*m),k*.82);
        }
      }
    }
  }
  // Keep an unbroken pressure band at the nose. As each point loses
  // pressure, scour open long gaps and leave wet islands on the paving.
  // Passage time inverts the same decelerating track used by the lanes.
  const passage=channels.map(bank=>Array.from({length:ceil(toe(bank[3],bank))+1},(_,a)=>
    max(burst+bank[2],burst+(6.38-Math.sqrt(6.38**2-.16*(a-27-bank[4])))/.08)));
  function film(f,rows){
    const {t,at,world,trace,base}=f;
    for(let i=0;i<rows.length;i++){
      const row=rows[i];
      const {side,width,first,limit}=row;
      if(t<first)continue;
      for(let b=side-width;b<=side+width;b++){
        const wall=trace(base,world(limit,b)),end=wall?min(limit,(wall.x-base.x)*f.dx+(wall.y-base.y)*f.dy-1):ceil(limit);
        for(let a=3;a<=end;a++){
          const age=t-passage[i][a],relaxed=ease(age,4,19),edge=end-a;
          const n=field(depth,a*.58,b*2.85);
          const damp=1-ease(age,9+23*n,34+28*n);
          if(!damp)continue;
          const bank=abs(b-1+1.9*sin(a*.11+1.6*n))/15;
          const pockets=1-ease(bank+.65*relaxed-.8*n,.82,1.15);
          const level=damp*mix(1,pockets,relaxed);
          if(level<.06)continue;
          const m=field(depth,.7*a-t*1.88,b*3.2+.2*t);
          const clear=field(air,a-t*.69,b*3)<.12&&m>.46;
          const rim=edge<1.6+3*n||bank>.86&&n>.53||pockets<.65&&n>.29;
          const [x,y]=at(a,b);
          const tone=rim||clear?round(8+3*m):relaxed>.8&&m<.5?14:round(2+5*m);
          put(x,y,tone,level*(rim?.74:clear?.56:.21+.23*m)*(1-.33*relaxed));
        }
      }
    }
  }
  // The low outlet fans into a swept, overhanging knee of water. Its
  // underside tears first. The thin curled edge then runs over the shelf.
  function bore(f,rows,body,foam){
    const {t,at}=f;
    for(const i of (f.dx<0?[2,0,1]:[1,0,2])){
      const {side:b,width,first,last,limit:a,factor:k}=rows[i];
      if(k<.04||a<4)continue;
      const u=ease(t,first-2,first+12),fold=ease(t,last-15,last+2);
      const h=(i===0?33:i===1?20:14)*k*(.46+.54*u)*(1-.55*fold);
      const back=min(a-2,25+42*u),thick=(i===0?7:4.7)*k,turn=1.4*sin(.47*t+i);
      const point=(s,z,r,l=0)=>at(a-s*back,b+l,z*h,r*thick);
      const core=[point(1,.03,.12),point(.72,.14,.64,turn),point(.46,.28,1.07),
        point(.26,.56,1.2),point(.18,.81,.86),point(.08,.89-.35*fold,.58,-2),
        point(.03,.57-.35*fold,.33),point(.12,.42-.33*fold,.06)];
      ribbon(core,t+7*i,k,body,foam,i?0:.5);
      ribbon([point(.79,.01,.1),point(.41,.06,.73),point(.19,.23,.85),
        point(.08,.21,.65),point(.01,.04,.15)],t*1.53+i,k,body,foam,-.5);
      ribbon([point(.86,.07,.04,width*.64),point(.39,.19,.36,width*.75),
        point(.23,.47,.26,width),point(.12,.66-.22*fold,.07,width*.77)],t+11,k,body,foam,1.6);
    }
  }
  // Emit at the historical pressure edge. Independent ballistic drops fall
  // back into its path even after that particular shoulder has collapsed.
  function spray(f,front){
    const {t,at,trace,world}=f;
    for(let i=0;i<32;i++){
      const bank=channels[i%3],born=bank[2]+burst+floor((bank[3]-burst-bank[2])*seed(40+i));
      const age=t-born;
      if(age<0||age>23)continue;
      const row=bankAt(f,bank,born),lateral=(i%2?1:-1)*(.18+.86*seed(i*4+7));
      if(row.factor<.18||front!==(f.dx*lateral+f.dy>0))continue;
      const run=1.1+seed(i+103)*2.1,rise=.55+1.95*seed(i+61),o=row.limit-10;
      for(let j=0;j<5;j++){
        const a=max(0,age-j*.56),z=9+rise*a-.17*a*a;
        if(z<0)continue;
        const u=o+run*a,b=row.side+lateral*a;
        if(trace(f.base,world(u,b)))continue;
        const [x,y]=at(u,b,z);put(x,y,j===0?12:9-j,.88-.13*j);
      }
    }
  }
  function impacts(f,front,split,glide){
    const {q,s,t,local,dx,dy,trace}=f;
    const targetId=s.targets[0]?.id;
    const hits=q.live?q.hits||[]:[{at:contact,group:1,x:mark,y:232,targetId},
      {at:second,group:2,x:caughtAt,y:232,targetId}];
    for(const hit of hits){
      const age=t-hit.at,big=hit.group===2,span=big?carry.span:check.span;
      if(age<0||age>=span)continue;
      const actor=s.targets.find(a=>a.id===hit.targetId);
      if(!actor||actor.tags?.['tag:invulnerable']||q.live&&actor.reaction?.carry?.castId!==q.castId)continue;
      if(split&&age<18){
        const [x,y]=local(hit),k=1-ease(age,6,18);
        for(let i=0;i<9;i++){
          const drift=(i%2?-1:1)*(.31+seed(i+22)),run=.52+1.7*seed(i+7);
          if(front!==(dy*run+dx*drift>=0))continue;
          const rise=(big?1.75:.9)+1.34*seed(i+167);
          const path=[];
          for(let n=0;n<=4;n++){
            const a=(age+2)*(.24+.19*n),z=(hit.z||0)+rise*a-.17*a*a;
            if(z<0)break;
            const d=run*a-3,b=drift*(a+3),pt={x:hit.x+dx*d-dy*b,y:hit.y+dy*d+dx*b};
            if(trace(hit,pt))break;
            path.push([x+dx*d-dy*b,y+dy*d+dx*b-z,1.9-.31*n]);
          }
          ribbon(path,age+3*i,k,true,true,1.6);
        }
      }
      if(!glide||!big)continue;
      const [x,y]=local(actor),k=pulse(age,0,6,42,60),z=actor.z||0;
      const drag=min(36,5+hypot(actor.x-hit.x,actor.y-hit.y));
      for(let b=-10;b<=10;b++){
        const length=drag*(.64+.35*abs(b)/10);
        for(let d=-4;d<=length;d++){
          const a=-dx*d-dy*b,v=-dy*d+dx*b;
          if(front!==(v>=0&&d<8)||trace(actor,{x:actor.x+a,y:actor.y+v}))continue;
          const m=field(depth,d+age*1.93,b*2.8),weight=k*(1-ease(d,0,length));
          const h=front?(z+3+3*m)*(1-abs(b)/12)*weight:0;
          for(let i=0;i<=h;i++)put(x+a,y+v-i,front&&h-i<1||abs(b)===9?10:round(3+4*m),weight*(front?.73:.44));
        }
      }
    }
  }
  function draw(c,p,s,front,on){
    const {t}=s.sequence;
    if(t<=join||t>=end)return;
    lo=H;hi=-1;left=W;right=-1;
    const f=frame(p,s);
    if(!front){
      if(on('sluice-pools'))pools(f);
      if(on('sluice-check'))spill(f);
      if(t>=79){
        const rows=channels.map(bank=>bankAt(f,bank,t));
        if(on('sluice-film'))film(f,rows);
        const body=on('sluice-bore'),foam=on('sluice-lace');
        if(t<122&&(body||foam))bore(f,rows,body,foam);
      }
    }
    if(on('sluice-lift'))lift(f,front);
    if(t>=burst&&t<138&&on('sluice-spray'))spray(f,front);
    const split=on('sluice-hit'),glide=on('sluice-drift');
    if(t>=contact&&(split||glide))impacts(f,front,split,glide);
    c.save();
    try{flush(c,f);}finally{c.restore();}
  }

  A.arts.sluice={
    id,title:'凌空决流',kind:'combo',element:'E-03',tier:3,
    source:'Arena/samples/sluice.js',ready:1798499700007,
    idea:'横冲起跳，翻掌把脚下几汪水提到膝前。脚跟一压，浅浪推开近身敌人。紧跟一掌，水从浪心决口，追上前排，直冲队尾。',
    scale:'水系三阶。起跳后转向，按引潮定下水路。两侧只吃一股浅浪，正前方的人会被急流再冲一次。要等脚落地才能换招，身后也没有回浪。',
    poseNote:'翻掌提膝，另一手向后撑开。脚跟踏穿水脊，屈膝吃住水势，再扭腰向前下方送掌。两腿在空中换步，前脚接地。',
    inputSources:[{key:1,branch:'rush',detail:'横冲抢到队列侧面'},
      {key:2,branch:'jump',detail:'蹬地跃起，转身瞄准一列敌人'},
      {key:3,ability:'tidecall',detail:'踏水压开前排，送掌让急流贯穿整列'}],
    plan,study,poses,react,draw,
    layers:[
      {id:'sluice-bore',name:'决口急流',at:97},
      {id:'sluice-pools',name:'脚下汇水',at:61},
      {id:'sluice-lift',name:'翻掌提浪',at:66},
      {id:'sluice-check',name:'踏开水裙',at:78},
      {id:'sluice-lace',name:'浪口白沫',at:99},
      {id:'sluice-spray',name:'飞珠坠水',at:104},
      {id:'sluice-film',name:'浅滩退水',at:119},
      {id:'sluice-hit',name:'触身分浪',at:90},
      {id:'sluice-drift',name:'托身余流',at:105}
    ]
  };
})();
