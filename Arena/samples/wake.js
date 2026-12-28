// K2 water · attack -> tidecall. Keep tide.js pools(), wet(), hook() and
// present() as the material benchmark. The jab gathers hollows on both flanks;
// a low second stroke spends their depth on one wide, early break, giving
// up the independent tide's long reach. A single group owns the entire wave.
// tidecall.react in tide.js carries a body in three stages. The former short
// recoil spent almost all its travel before landing. Use the same layered
// response here. Release the caster at t51 while water carries the targets.
// https://forums.warframe.com/topic/1366780-abyss-of-dagath-dev-workshop-hydroid-rework/
// Digital Extremes' Tidal Surge workshop (text): let the water set down its
// passengers at the end of their ride. No second launch or control state.
//
// References reviewed for movement and material, with no imported assets.
// https://www-static.warframe.com/images/warframes/abilities/hydroid/mp4/tidal-surge.mp4
// Digital Extremes, Tidal Surge, sampled frames 1.07–2.40 s and 3.20–4.00 s:
// solid low mass ahead of dispersed spray, then a broken floor reflection.
// Keep the separation, omit the rider and radial exit.
// https://lol.dyn.riotcdn.net/x/videos/champion-abilities/0267/ability_0267_R1.mp4
// Riot, Tidal Wave, sampled at 1.33–2.67 s: crossing precedes recoil, the
// dark face carries moving light across its width. Keep that readable front.
// https://history.siggraph.org/wp-content/uploads/2022/09/2018-Talks-Ang_The-Technical-Art-of-Sea-of-Thieves.pdf
// Rare, section 1.1: lighter transmission at peaks, foam at crests/intersections.
// https://prod.renderman.pixar.com/stories/piper
// Pixar, Water Simulation and Bubble breakdowns: lead with a travelling edge,
// let local flow determine thickness and carry the foam. Text studied for both
// breakdowns. This is a deterministic projected surface, with no fluid solver.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {max,min,abs,floor,ceil,round,sin,cos,PI,sqrt,exp,hypot,imul}=Math;
  const clamp=u=>min(1,max(0,u));
  const mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const punch=A.motionById('motion.punch'),cue=A.handoff(punch);
  const start=416,contact=34,recoverAt=51,end=126;
  const lanes=[
    // Lateral centre, half width, launch delay, last pressurised point.
    [-44,11,4,50],[-23,11,1,70],[0,13,0,78],[23,11,2,68],[44,11,3,54]
  ];
  const fronts=[.22,.43,.63,.82,.95,1];
  const forward=lanes.flatMap(([side,width,delay,distance])=>
    fronts.map((fraction,i)=>{
      const at=contact+delay+2*i,until=at+(i===fronts.length-1?2:1);
      const to=Math.round(fraction*distance),along=max(3,to-19);
      return {shape:'lane',at,until,anchor:contact,along,side,reach:to-along,width,group:1};
    })).sort((a,b)=>a.at-b.at || abs(a.side)-abs(b.side));
  // The rear foot spills a low, off-centre return. A disc pushes away from
  // the heel, a lane pushes forward. The same hit ledger covers both, with
  // the advancing crest tried first wherever the two meet on a given tick.
  const backwash=[[35,36,11],[37,38,18],[39,41,24]].map(([at,until,reach])=>
    ({shape:'disc',at,until,anchor:contact,along:-11,side:0,reach,group:1}));
  const zones=[...forward,...backwash].sort((a,b)=>a.at-b.at);
  const opening=Array.from({length:cue+1},(_,t)=>[t,start+A.motionSample(punch,t).distance]);
  const study={
    inputs:[[1,'攻击',0],[2,'引潮',cue]],
    beats:[[0,'直拳探路'],[cue,'脚边起水'],[23,'坐胯聚流'],[27,'蹬地送肩'],
      [32,'拳压水脊'],[contact,'中路破浪'],[35,'后脚分流'],[38,'两翼跟进'],[45,'浪头前扣'],
      [recoverAt,'收肘回步'],[58,'浮浪托身'],[71,'落水滑行'],[92,'余流散开'],[end,'归静']],
    x:[...opening,[20,421.3,-.54],[24,420.3],[27,421.3,.81],[31,430.2,1.74],[contact,433],[end,433]],
    z:[[0,0],[end,0]],dust:[],join:27,contact,peak:45,hold:1,fade:66,recoverAt,end,
    strike:'gust',tint:'#81d7ff',carry:{rearScale:.45},response:{push:82,span:58,lift:6.5,hang:37}
  };
  function react(age,base){
    // The rehearsal has one central crossing. The live solver also clips
    // each step to the street and scales the smaller spill behind the heel.
    const {x,z,roll}=A.street.carry(age,study.response,base.z);
    return {x:base.x+x,z,roll};
  }
  function poses({key,ready}){
    // The rehearsal samples the actual jab up to its native handoff. A late
    // live press starts at that handoff and keeps the player's actual position.
    const jab=opening.slice(1).map(([t,x])=>{
      const p={x,y:232,z:0,vx:x-opening[t-1][1],vy:0,vz:0,walk:(x-start)*.15,fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:punch.id,age:t},t).q};
    });
    return [ready(0),...jab,
      // The right wrist falls past the hip as the weight shifts onto the
      // rear foot. Counter-translate both ankles until the lead heel lifts.
      key(20,[1,-.5,12.9],[.45,.12,.29,.24,-1],[12,10,12],[-7,12,23],[5,-4.5,1],[-4,9.9,1]),
      key(24,[1,-2,10.5],[.57,.25,.84,.48,-1],[11,-3,7],[-4,14,21],[5,-3.5,1],[-4,10.9,1]),
      key(27,[1,-2.3,9.6],[.65,.26,.91,.07,-2],[10,-5,5],[-5,15,20],[5,-4.5,1],[-4,12,3]),
      key(30,[0,1,10],[.79,.18,.47,-.25,-2],[10,1,4],[-8,13,20],[5,-10,2],[-4,12.7,4]),
      key(32,[0,3,10.4],[.79,.04,-.22,-.48,-2],[7,10,4],[-10,5,19],[5,-14,3],[-4,10,1]),
      key(34,[0,3,10.6],[.73,-.06,-.72,-.53,-2],[3,17,7],[-8,-1,18],[5,-15,4],[-4,9,1]),
      key(38,[0,4,13.6],[.49,-.14,-1.04,-.56,-2],[2,25,18],[-8,-5,20],[5,-12,5],[-4,9,1]),
      key(43,[0,2,15.1],[.22,-.16,-.95,-.42,-1],[-2,21,29],[-8,-4,21],[5,-8,3],[-4,9,1]),
      key(48,[0,0,14],[.23,-.09,-.41,-.12,-1],[4,17,26],[-8,3,21],[5,-7,1],[-4,9,1]),
      key(53,[0,-1,14.6],[.19,.05,.11,.15],[7,9,20],[-6,10,24],[5,-7,1],[-5,8,2]),
      ready(62),ready(end)];
  }

  // One cell per street pixel. The atlas supplies slow folds, and a second
  // field measures the walls between bubbles. Advect each in its own frame.
  function rand(i){
    let a=imul(i^0x18b7,0x48abd73);
    a=imul(a^(a>>>15),0x2c1b3c6d);
    return ((a^(a>>>13))>>>0)/4294967296;
  }
  const ripples=new Float32Array(16384),cells=new Float32Array(16384);
  const sample=(map,x,y)=>map[(floor(x)&127)+((floor(y)&127)<<7)];
  function noise(x,y,n){
    const i=floor(x),j=floor(y),u=ease(x-i,0,1),v=ease(y-j,0,1);
    const at=(a,b)=>rand((a%n)+(b%n)*n+n*131);
    return mix(mix(at(i,j),at(i+1,j),u),mix(at(i,j+1),at(i+1,j+1),u),v);
  }
  for(let y=0,k=0;y<128;y++)for(let x=0;x<128;x++,k++){
    ripples[k]=clamp(.85*noise(x/16,y/16,8)+.53*noise(x/8,y/8,16)+.29*noise(x/4,y/4,32)-.33);
    const a=x/8,b=y/8;
    let lo=12,hi=12;
    for(let i=floor(a)-1;i<=floor(a)+1;i++)for(let j=floor(b)-1;j<=floor(b)+1;j++){
      const seed=(i&15)+16*(j&15);
      const d=(a-i-.13-.74*rand(seed))**2+(b-j-.13-.74*rand(seed+311))**2;
      if(d<lo){hi=lo;lo=d;}else if(d<hi)hi=d;
    }
    cells[k]=clamp(1.6*(sqrt(hi)-sqrt(lo)));
  }

  // Little-endian RGBA for ImageData. The low end is transparent steel on
  // wet road, the deep return is cobalt and the opening lip shifts to sky.
  const palette=['123869','0c4086','1051a8','1565c8','217edd','3299ef','4db2fa','70c8ff',
    '96daff','baebff','e4f8ff','87b6ec','c1e4fc','eafaff','ffffff','0a203e','1c5983'];
  const colors=palette.map(str=>parseInt(str.slice(4)+str.slice(2,4)+str.slice(0,2),16));
  const packed=(tone,a)=>colors[tone]|(round(255*clamp(a))<<24);
  // The farthest struck body can coast outside the original pressure
  // footprint. Keep space for its bow, including diagonal and south travel.
  const cx=192,cy=206,W=cx*2,H=400,N=W*H;
  const ink=new Uint32Array(N),glass=new Uint8Array(N);
  const depth=new Float32Array(N),surfaceU=new Float32Array(N),surfaceV=new Float32Array(N);
  let first=N,last=-1,refract=false;
  function put(k,tone,a,distort=0){
    if(a<=0 || k<0 || k>=N)return;
    first=min(first,k);last=max(last,k);
    if(distort>0)refract=true;
    ink[k]=packed(tone,a);glass[k]=distort;
  }
  function dot(x,y,tone,a){
    const u=round(x),v=round(y);
    if(u>=0 && v>=0 && u<W && v<H)put(u+W*v,tone,a);
  }
  function makeBuffer(){
    const canvas=new OffscreenCanvas(W,H),g=canvas.getContext('2d'),data=g.createImageData(W,H);
    return {canvas,g,data,words:new Uint32Array(data.data.buffer)};
  }
  const css=new Map();
  let paint,lens;
  function present(c,f){
    if(first>last)return;
    const lo=first,hi=last,y=floor(lo/W),rows=floor(hi/W)-y+1,{left,top,t}=f;
    if(!globalThis.OffscreenCanvas){
      // Headless inspection draws identical pigment in short horizontal runs.
      for(let k=lo;k<=hi;){
        const color=ink[k];let b=k+1;
        while(b<=hi && b%W && ink[b]===color)b++;
        if(color>>>24){
          let style=css.get(color);
          if(!style){
            style='rgba('+(color&255)+','+((color>>8)&255)+','+((color>>16)&255)+','+(color>>>24)/255+')';
            css.set(color,style);
          }
          c.fillStyle=style;c.fillRect(left+k%W,top+floor(k/W),b-k,1);
        }
        k=b;
      }
      return;
    }
    paint??=makeBuffer();
    c.imageSmoothingEnabled=false;
    const upload=buf=>buf.g.putImageData(buf.data,0,0,0,y,W,rows);
    const blit=buf=>c.drawImage(buf.canvas,0,y,W,rows,left,top+y,W,rows);
    if(c.canvas?.width && refract){
      // Refract the existing street through the water mask. The rear pass
      // samples road, the thin near pass can also bend a submerged ankle.
      lens??=makeBuffer();
      for(let k=y*W;k<(y+rows)*W;k++)lens.words[k]=glass[k]<<24;
      upload(lens);
      const tr=c.getTransform(),g=paint.g;
      g.clearRect(0,y,W,rows);
      for(let j=y;j<y+rows;j+=2){
        const dx=1.6*sin(.29*j+.37*t)+.93*sin(.57*j-.14*t);
        const dy=1.24*cos(.4*j-.33*t),h=min(2,y+rows-j);
        g.drawImage(c.canvas,(left+dx)*tr.a+tr.e,(top+j+dy)*tr.d+tr.f,W*tr.a,h*tr.d,0,j,W,h);
      }
      lens.g.globalCompositeOperation='source-in';
      lens.g.drawImage(paint.canvas,0,y,W,rows,0,y,W,rows);blit(lens);
    }
    paint.words.set(ink);upload(paint);blit(paint);
  }

  function frame(p,s){
    const q=s.sequence,t=q.t,{dx=1,dy=0}=q,space=A.direction.space(p,q);
    const base=space.root(min(t,contact)),left=round(base.x)-cx,top=round(base.y)-cy;
    const x=base.x-left,y=base.y-top;
    const world=(a,b,z=0)=>({x:x+dx*a-dy*b,y:y+dy*a+dx*b-z});
    const local=pt=>({x:pt.x-left,y:pt.y-top});
    const walls=q.live && !!s.map?.props?.length;
    const blocked=(a,b)=>walls && A.street.blocked(s,base,{x:base.x+dx*a-dy*b,y:base.y+dy*a+dx*b});
    return {p,s,q,t,x,y,dx,dy,base,left,top,world,local,space,blocked,walls};
  }

  // Narrow per-pixel cover tests to the props intersecting this particular
  // spill. Retain the street's own segment test for every possible blocker.
  function nearby(f,x0,y0,x1,y1){
    if(!f.walls)return;
    const props=f.s.map.props.filter(b=>b.x<=x1+f.left && b.x+b.w>=x0+f.left &&
      b.y<=y1+f.top && b.y+b.h>=y0+f.top);
    if(props.length)return {map:{props}};
  }

  // A thin sheet has sliding, broken reflections. When it parts it leaves
  // stationary dark material visible through the holes, then bare pavement.
  function wet(k,x,y,film,damp,t,air=0){
    const grain=sample(ripples,x*1.14+9,3.2*y);
    if(film<=0){
      if(damp>0 && !ink[k])put(k,grain>.81?8:16,min(.32,.42*damp));
      return;
    }
    const q=clamp(film),sheen=sample(ripples,x*.51+3*sin(y*.7)-t*.88,4.2*y+t*.29);
    const bright=sheen>.74 && grain>.47;
    if(air>0 && sample(cells,x*.83-.66*t,y*1.54)<air && grain>.32){
      put(k,grain>.64?14:12,.91);return;
    }
    const tone=bright?10:floor(2.54+q*2.18+4.23*sheen);
    put(k,tone,(bright ? .55:.25)+.27*q,40+floor(70*q));
  }
  // A short strand with a head, a lighter top edge and a dark underside.
  function thread(a,b,w,tone,alpha){
    const dx=b.x-a.x,dy=b.y-a.y,n=max(1,ceil(hypot(dx,dy)*1.3));
    for(let i=0;i<=n;i++){
      const u=i/n,r=w*(1-.84*u),x=a.x+dx*u,y=a.y+dy*u;
      dot(x,y,tone,alpha);
      if(r>.83)dot(x,y+1,max(1,tone-4),alpha*.73);
      if(r>1.55)dot(x,y-1,min(14,tone+2),alpha);
    }
  }

  // Hollow centres in heading space at the jab's handoff. The hand does
  // not tow a decal. Rear pools stretch first, then connect to two shallower
  // banks already filling on the flanks and finally feed the pressure front.
  const wells=[
    [-22,9,12,0], [11,-16,10,1], [24,16,10,2], [-5,-31,13,3], [-12,30,11,2],
    [4,3,8,4], [8,43,10,5], [20,-42,9,5], [-30,-10,9,4], [26,-2,8,6]
  ];
  const level=new Float32Array(N),rim=new Float32Array(N);
  function hollows(f){
    const {t,space,world,local,dx,dy}=f;
    if(t>=51)return;
    const start=local(space.root(cue)),press=ease(t,25,35);
    level.fill(0);rim.fill(0);
    for(let i=0;i<wells.length;i++){
      const [a,b,r,lag]=wells[i],age=t-cue-lag;
      if(age<=0)continue;
      const pull=ease(age,9,23),drain=ease(age,16,30);
      const initial={x:start.x+dx*a-dy*b,y:start.y+dy*a+dx*b};
      const mouth=a<-20?world(backwash[0].along-4*press,b*.67)
        :world(3+7.2*sin(i*4)+14*press+5*cos(.36*age+i),b*(.53+.42*press)+3*sin(.3*age+i));
      const x=mix(initial.x,mouth.x,pull),y=mix(initial.y,mouth.y,pull);
      const radius=r*ease(age,0,10)*(1+.28*ease(age,6,15))*(1-drain);
      if(radius<.4)continue;
      const edge=radius*1.8,h=edge*.61;
      for(let j=ceil(y-h);j<=y+h;j++)for(let u=ceil(x-edge);u<=x+edge;u++){
        const k=u+j*W,v=hypot(u-x,(j-y)*1.64)/radius;
        if(v>=1.8)continue;
        const influence=(1.8-v)**2;
        level[k]+=influence;
        const arc=abs((v*1.3-age*.077-i*.31)-round(v*1.3-age*.077-i*.31));
        if(arc<.107 && v<1.09)rim[k]=max(rim[k],1-arc*8.7);
      }
    }
    for(let j=cy-81;j<cy+76;j++)for(let u=cx-75;u<=cx+75;u++){
      const k=u+j*W;
      if(!level[k])continue;
      const grain=sample(ripples,u*1.52,j*2.31);
      const water=level[k]-.49-.31*grain;
      if(water<-.18)continue;
      if(rim[k]>.37 && grain>.3 && water>0)put(k,rim[k]>.76?10:8,.69,75);
      else wet(k,u,j,water,water+.18,t*.67);
    }
  }
  function drawIn(f,front){
    const {t,p,q,world,local,dx,dy}=f;
    if(t>42||q.detached)return;
    const {rh,rf,lf}=A.performance.joints(p,q),hand=local(rh);
    const weight=ease(t,18,27)*(1-ease(t,34,42));
    for(const side of [-1,1]){
      if((dx*side+dy*.32>0)!==front)continue;
      const foot=local(side>0?rf:lf);
      const point=world(-3+13*ease(t,24,33),side*7,1);
      // Heap up at the accelerating ankle, filling toward the actual fist.
      for(let i=0;i<11;i++){
        const a=(i-5)*1.22,u=sin(i*.35+t*.43);
        const x=foot.x+a,y=foot.y+2-.13*a*a+.75*u;
        dot(x,y,7,weight*.8);
        if(u>.18)dot(x,y-1,13,weight);
      }
      for(let j=0;j<4;j++){
        const h=ease(t,20+j,30+j)*(1-ease(t,34,41));
        if(!h)continue;
        const dest={x:mix(point.x,hand.x,h),y:mix(point.y,hand.y,h)};
        for(let i=0;i<29;i++){
          const a=i/28,b=1-a,turn=sin(a*PI);
          const x=foot.x*b*b+2*a*b*(point.x+4*dx)+a*a*dest.x-dy*(j-2)*turn;
          const y=foot.y*b*b+2*a*b*(point.y+3*dy)+a*a*dest.y+(j-2)*turn;
          const v=sample(ripples,i*1.4-2*t,j*7);
          dot(x,y,v>.82?13:floor(3+6*v),h*.93);
          if(j===3)dot(x,y+1,2,h*.72);
        }
      }
    }
  }

  // The water pinned under the driving heel escapes backwards. A low
  // broken edge rolls over the two rear wells. The wet neck between them
  // stays connected to the forward sheet as both sides run out of height.
  function heelWash(f,front){
    const {t,dx,dy,world}=f;
    if(t<30||t>=78)return;
    const zone=backwash.find(z=>t<=z.until)??backwash.at(-1);
    const {along,side,reach}=zone;
    if(f.blocked(along,side))return;
    const origin=world(along,side),base={x:origin.x+f.left,y:origin.y+f.top};
    const cover=nearby(f,origin.x-34,origin.y-34,origin.x+34,origin.y+34);
    const clipped=(x,y)=>cover && A.street.blocked(cover,base,{x:x+f.left,y:y+f.top});
    const pour=ease(t,29,35),spill=ease(t,40,55),sink=ease(t,45,65);
    const r=reach*pour+spill*3;
    if(!front && r>0){
      for(let y=round(origin.y)-32;y<=origin.y+32;y++)for(let x=round(origin.x)-32;x<=origin.x+32;x++){
        const i=x-origin.x,j=y-origin.y,a=i*dx+j*dy,b=j*dx-i*dy;
        if(a>15)continue;
        const grain=sample(ripples,x*.92,y*1.9);
        const edge=r+2.6*(grain-.4)+spill*2.1*sin(b*.62);
        const level=1-(a*a+b*b)/(edge*edge+.01);
        if(level<=0||clipped(x,y))continue;
        const strength=(1-ease(a,8,15))*pour;
        const film=(.24+level)*strength-sink*(1.26+.58*grain);
        const damp=level*strength-1.25*ease(t,53,78);
        if(film<=0 && damp<=0)continue;
        wet(x+y*W,x,y,film,damp,t,.21*(1-sink)*ease(-a,2,15));
      }
    }
    const churn=pour*(1-ease(t,39,56));
    if(churn<=0)return;
    // The exposed lip is a pair of shallow, unequally loaded tongues.
    for(let b=-floor(r);b<=r;b++){
      const v=b/r,a=-sqrt(max(0,r*r-b*b));
      const edge=world(along+a+.8*sin(b*.72+.4*t),b);
      if((edge.y>f.y+2)!==front || clipped(edge.x,edge.y))continue;
      const lift=(1-v*v)*churn*(4+3*exp(-((b-7)**2)/49)+2*sin(b*.4-.25*t));
      for(let j=0;j<=lift;j++){
        const h=j/max(1,lift),n=sample(ripples,b*1.41-t,.84*j+.7*t);
        const p=world(along+a+5*(1-h),b,j);
        const tone=h>.75 && n>.25?13:round(2+4*h+3*n);
        dot(p.x,p.y,tone,.87*churn);
        if(h>.8 && n>.67)dot(p.x-dx*(2+3*n),p.y-dy*(2+3*n)-2*n,14,churn);
      }
    }
  }

  // Each rail samples the declared moving footprint. The turn between
  // neighbours is continuous, without losing their unequal take-off times.
  const rails=lanes.map(([side])=>forward.filter(z=>z.side===side));
  const extent=rails.at(-1)[0].side+rails.at(-1)[0].width;
  function railsAt(f,t){
    return rails.map(track=>{
      const start=track[0],age=t-start.at;
      const i=min(track.length-1,max(0,floor(age*.5))),z=track[i];
      const next=track[i+1],to=z.along+z.reach;
      const at=next?mix(to,next.along+next.reach,(t-z.at)/(next.at-z.at)):to;
      const side=z.side,stopped=f.walls && f.blocked(z.along,side);
      const edge=stopped?0:max(0,at);
      return {edge,side,age,cap:track.at(-1).along+track.at(-1).reach};
    });
  }
  function section(f,t,track,b){
    const i=b<-23?0:b<0?1:b<23?2:3;
    const l=track[i],r=track[i+1],m=ease(b,l.side,r.side);
    const age=mix(l.age,r.age,m),cap=mix(l.cap,r.cap,m);
    const flow=ease(age,0,10),crash=ease(age,11,23);
    const shore=ease(extent+1-abs(b),0,16);
    const edge=mix(l.edge,r.edge,m);
    const edgeNoise=sin(.21*b+.41*t)+1.6*sin(.37*b-.26*t)+.65*sin(.97*b+.55*t);
    let nose=edge+(edgeNoise*1.34-8*(1-shore))*flow+crash*(5+3*sin(b*.21));
    if(f.walls && nose>0 && f.blocked(nose,b)){
      let a=0,c=nose;
      for(let j=0;j<6;j++){const v=(a+c)*.5;if(f.blocked(v,b))c=v;else a=v;}
      nose=a;
    }
    const lead=clamp(nose/19)*ease(age,-1.5,1);
    const mass=.18+.69*exp(-((b+3)**2)/488)+.23*exp(-((b-22)**2)/158)+.17*exp(-((b+30)**2)/128);
    const fall=ease(age,15,30),swell=ease(age,0,11);
    const h=max(0,(9+30*swell)*(mass+.056*edgeNoise)*(.08+.92*shore)*lead*(1-fall));
    return {b,age,cap,flow,crash,nose,h,shore,fall};
  }
  function trail(f,track){
    const {dx,dy,x,y,t}=f;
    // Arrival, retreat and final drying are position-dependent. Compute the
    // time since the pressure front reached each wet patch on the street.
    const bank=Array.from({length:2*extent+1},(_,i)=>section(f,t,track,i-extent));
    for(let j=cy-100;j<cy+100;j++)for(let i=cx-100;i<cx+100;i++){
      const u=i-x,v=j-y,a=u*dx+v*dy,b=round(v*dx-u*dy);
      if(a<-5 || abs(b)>extent)continue;
      const o=bank[b+extent];
      if(o.age<0 || o.nose<3 || a>o.nose+2)continue;
      const birth=10*(1-sqrt(1-clamp(a/o.cap)));
      const since=o.age-birth,ground=sample(ripples,i*.89,j*1.67),grain=sample(ripples,a*.53,b*.92+35);
      const run=1-ease(a,o.nose-4,o.nose+2);
      const back=22*(b/extent)**2-7+8*sin(b*.31)+18*(grain-.55);
      const cover=(.12+.88*o.shore)*run*ease(a,back-3,back+11)*(.91+.59*grain-.59*ground);
      const film=cover-.20-1.24*ease(since,8+8*grain,35+10*grain);
      const damp=cover-.17-1.29*ease(since,25,52);
      if(film<0 && damp<0)continue;
      const air=.37*ease(since,6,0)+.2*(1-o.shore)*(1-o.fall);
      wet(j*W+i,i,j,film,damp,t,air);
    }
  }

  // The leading curve carries a folded sheet with a hollow under its lip.
  // A section first rises, then overruns the foot and finally breaks. Depth
  // is interpolated along with material coordinates before testing visibility.
  const steps=36;
  function profile(o){
    const {h,nose,flow,crash,age,b}=o;
    const base=max(0,nose*(.1+.34*(b/extent)**2)+9*crash+4.2*sin(.29*b)+3.3*sin(.68*b+.11*age));
    const neck=nose-min(nose*.49,5+.32*h+6*flow);
    const lip=max(.017,.58-.56*crash+.1*sin(.34*b-age*.35));
    return [[base,0],[mix(base,neck,.38),.08*h],[mix(base,neck,.73),.38*h],
      [neck-.14*h,.81*h],[neck+.08*h,h],[mix(neck,nose,.72),h*(.89-.31*crash)],
      [nose,lip*h],[mix(neck,nose,.48),h*(.48-.25*crash)],[neck+.18*h,.23*h],[nose-2,0]];
  }
  function spline(a,b,c,d,u){
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-a-3*c+d)));
  }
  function row(f,o){
    const pts=profile(o),out=[];
    for(let i=0;i<=steps;i++){
      const u=i*.25,j=min(8,floor(u)),a=pts[max(0,j-1)],b=pts[j],c=pts[j+1],d=pts[min(9,j+2)];
      const along=spline(a[0],b[0],c[0],d[0],u-j);
      const z=max(0,spline(a[1],b[1],c[1],d[1],u-j));
      const side=o.b+.066*z*sin(o.b*.15-u+.31*f.t);
      const p=f.world(along,side,z);
      out.push({x:p.x,y:p.y,z,u,b:o.b});
    }
    return out;
  }
  function triangle(a,b,c){
    const bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,area=bx*cy-by*cx;
    if(abs(area)<1e-4)return;
    const x0=ceil(a.x+min(0,bx,cx)),x1=floor(a.x+max(0,bx,cx));
    const y0=ceil(a.y+min(0,by,cy)),y1=floor(a.y+max(0,by,cy));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const px=x-a.x,py=y-a.y,l=(px*cy-py*cx)/area,r=(bx*py-by*px)/area,s=1-l-r;
      if(l<-.0001||r<-.0001||s<-.0001)continue;
      const k=x+W*y,z=s*a.z+l*b.z+r*c.z;
      if(depth[k]>=z)continue;
      depth[k]=z;
      surfaceU[k]=s*a.u+l*b.u+r*c.u;
      surfaceV[k]=s*a.b+l*b.b+r*c.b;
    }
  }
  function wall(f,track,body,froth){
    const {t}=f;
    let prev,lo=H,hi=0;
    depth.fill(-1);
    for(let b=-extent;b<=extent;b+=2){
      const o=section(f,t,track,b);
      if(o.h<.65){prev=null;continue;}
      const current=row(f,o);
      for(const p of current){lo=min(lo,floor(p.y));hi=max(hi,ceil(p.y));}
      if(prev)for(let i=0;i<steps;i++){
        triangle(prev[i],current[i],current[i+1]);
        triangle(prev[i],current[i+1],prev[i+1]);
      }
      prev=current;
    }
    if(lo>=hi)return;
    const trackTime=t-contact;
    for(let y=lo;y<=hi;y++)for(let x=cx-106;x<cx+106;x++){
      const k=y*W+x,z=depth[k];
      if(z<0)continue;
      const u=surfaceU[k],b=surfaceV[k],age=trackTime-abs(b)*.083;
      const roll=ease(age,10,23),hollow=ease(u,5.9,7.3)*(1-ease(u,8,8.96));
      const m=12*u-2.33*t+3*sin(.21*b+.17*t),v=b+.08*z*sin(.13*b-.31*t);
      const long=sample(ripples,m*.44,v*2.11);
      const fine=sample(ripples,1.26*m+17,v*3.1+46);
      const chop=sample(ripples,u*3.5+t*.61,b*1.18+17);
      const lace=sample(cells,m*.82+4*long,v*1.57+3*fine);
      const dry=ease(age,17,31);
      if(.6*long+.4*fine<dry+.21*(abs(b)/extent)**4 || u<(1-long)*(1.84+abs(b)*.017)
          || z<2 && chop<.34)continue;
      const rim=depth[k-W]<0 && u>1,lip=ease(u,3.1,4.25)*(1-ease(u,6.06,6.51));
      const toe=ease(u,8,8.96),crest=clamp(1-abs(u-4.09)*1.7);
      // Trapped air runs along the high seam, under the plunging fringe and
      // back out at the foot. The transparent centre remains mostly clear.
      const aeration=crest*.33+toe*.56+lip*(.07+.29*roll);
      const spray=rim && fine>.31 || lace<aeration*(.5+chop) && fine>.29 ||
        u>5.14 && u<6.18 && fine+.47*chop>1.09-.26*roll;
      if(froth && spray){
        put(k,rim?14:chop+fine>1.32?14:long>.48?13:11,.78+.22*fine);
      }else if(body){
        const light=clamp(z/34),thickness=clamp(.17+.61*ease(u,0,2.7)+.3*hollow-.45*lip-.3*toe);
        const glint=long>.72 && fine>.71 && u>1.6 && u<5.2;
        const value=2.7+4.2*light+1.1*lip-2.15*hollow+4.37*(long-.4)+2.15*(fine-.5)+.59*chop;
        const tone=glint?10:rim?9:min(9,max(0,floor(value)));
        const opacity=(glint ? .84:.34+.55*thickness)*(.76+.24*chop)*(.74+.26*ease(z,0,7));
        put(k,tone,opacity,round(94+112*thickness));
        if(depth[k+W]<0 && z<2 && !ink[k+W])put(k+W,15,.46);
      }
    }
  }

  // Where the middle overtakes the adjacent water it exposes a cross-section.
  // Sweep a second coordinate from the arched back to the concave return.
  // Streaks, subsurface colour and the thin seamed fringe move round the fold.
  function curl(f,track,b,scale,layers){
    const o=section(f,f.t,track,b),{crash,flow,age,nose}=o;
    const h=o.h*scale;
    if(h<3 || nose<12)return;
    const {world,t,dx,dy}=f;
    const a=max(-1,nose-1.51*h-15),r=nose-min(nose*.48,.39*h+3);
    const lipZ=h*(.58-.53*crash),reach=nose+flow*(3+5*crash);
    const outer=[[a,0],[mix(a,r,.36),.085*h],[r-.33*h,.32*h],[r-.23*h,.76*h],
      [r,h],[mix(r,reach,.69),h*(.91-.18*crash)],[reach,lipZ]];
    const inner=[[a,0],[mix(a,r,.47),0],[r-3,0],[r+6,1],[r+.013*h,.46*h],
      [mix(r,reach,.61),h*(.62-.35*crash)],[reach-.6,lipZ-.5]];
    const turbulence=sin(t*.18+b*.12);
    function vertex(pts,u,d){
      const j=min(5,floor(u)),a=pts[max(0,j-1)],l=pts[j],r=pts[j+1],e=pts[min(6,j+2)];
      const along=spline(a[0],l[0],r[0],e[0],u-j);
      const z=spline(a[1],l[1],r[1],e[1],u-j);
      const side=b+dy*h*(d-.48)*.84*sin(u*PI/6)+2*turbulence*sin(u*1.3);
      const p=world(along,side,z);
      return {x:p.x,y:p.y,u,b:d,z:u};
    }
    let lo=H,hi=0,left=W,right=0,prev;
    const pairs=[];
    for(let i=0;i<=36;i++){
      const u=i/6,outerV=vertex(outer,u,0),innerV=vertex(inner,u,1);
      pairs.push([outerV,innerV]);
      lo=min(lo,floor(outerV.y),floor(innerV.y));hi=max(hi,ceil(outerV.y),ceil(innerV.y));
      left=min(left,floor(outerV.x),floor(innerV.x));right=max(right,ceil(outerV.x),ceil(innerV.x));
    }
    for(let y=lo;y<=hi;y++)depth.fill(-1,y*W+left,y*W+right+1);
    for(const pair of pairs){
      if(prev){
        triangle(prev[0],prev[1],pair[0]);
        triangle(pair[0],prev[1],pair[1]);
      }
      prev=pair;
    }
    const drying=ease(age,17,30);
    for(let y=lo;y<=hi;y++)for(let x=left;x<=right;x++){
      const k=y*W+x;
      if(depth[k]<0)continue;
      const d=surfaceV[k],u=surfaceU[k],lip=ease(u,4.45,6),cap=ease(u,2,4);
      const m=u*(9+.14*h)-1.76*t+4*sin(.31*t+.5*u)+b;
      const across=d*(19+h*.94)+.7*sin(.75*u+.38*t)+b;
      const ribbon=sample(ripples,m*.55,across*1.63);
      const fine=sample(ripples,m*1.2+41,across*2.6+7);
      const lace=sample(cells,m*.67,across*1.28);
      if(u<1.8*(1-ribbon)+.22 || .65*ribbon+.35*fine<drying ||
         u>6-.55*crash*fine || d>.76 && u<3 && fine<.66)continue;
      const air=cap*(1-ease(d,.04,.2))+.72*lip+ease(d,.76,1)*.65*ease(u,2.63,3.4);
      if((air>.58 && fine>.36 || lace<air*.21 && ribbon>.23) && layers.froth){
        put(k,fine>.59?14:ribbon>.54?13:11,.94);continue;
      }
      if(!layers.body)continue;
      const glint=ribbon>.71 && fine>.57 && d<.62;
      const value=2.3+cap*3.8+1.6*lip-2.32*d+4.6*(ribbon-.49)+2.4*(fine-.48);
      const tone=glint?10:clamp(value*.109)*9;
      put(k,round(tone),(.51+.34*ease(u,.67,2.5))*(1-.28*lip),149);
    }
  }

  // A slice of the lip turns into thrown water. Position at birth always
  // comes from that frame's roll, including the uneven ends and cover.
  const droplets=Array.from({length:64},(_,i)=>({
    side:98*(rand(i+15)-.5),delay:floor(11*rand(i+148)),speed:.46+1.14*rand(i+83),
    lift:.56+1.37*rand(i+115),slip:(rand(i+47)-.5)*.64,size:.3+rand(i+293)*1.35
  }));
  function jets(f,front){
    const {t,dy,dx,world}=f;
    if(t<40||t>84)return;
    const history=[];
    for(const drop of droplets){
      const {side,delay,lift,speed,slip,size}=drop;
      const born=40+delay+floor(abs(side)*.076),age=t-born;
      if(age<0 || age>31 || (side*dx+dy*9>0)!==front)continue;
      const track=history[born]??=railsAt(f,born);
      const o=section(f,born,track,side);
      if(o.h<3||o.nose<9)continue;
      const [along,z]=profile(o)[size>1.1?5:6],land=(lift+sqrt(lift*lift+.29*z))/.145;
      const onFloor=age>=land;
      const pt=u=>world(along+u*speed,side+u*slip,max(0,z+u*(lift-.0725*u)));
      const a=clamp((31-age)*.2);
      if(onFloor){
        const at=pt(land),gap=age-land;
        if(gap<5 && size>.84)for(const dir of [-1,1])
          dot(at.x+dir*gap,at.y+dir*.27*gap,9,a*(1-gap*.2));
      }else{
        const head=pt(age);
        if(size>1.37 && age<16){
          const root=pt(age*ease(age,0,20));
          thread(root,head,2.4,9,a*(1-ease(age,9,16)));
          dot(head.x-1,head.y+1,12,a);
        }
        if(size>1.06)thread(pt(max(0,age-1.55)),head,size,8,a);
        dot(head.x,head.y,size>.85?14:10,a);
        if(size>1.5)dot(head.x-1,head.y,12,a);
      }
    }
  }

  // A target takes a small part of the breaker with it. Record no new
  // simulation state. The two ends of a trail are the confirmed contact
  // and the current collision-resolved body. Never drag it with the caster.
  function glide(f,front,hit,actor,age){
    const {q,t}=f,body=A.projected(actor),p=f.local(body),entry=f.local(hit);
    const ride=actor.reaction,span=study.response.span,hang=study.response.hang;
    // A different strike can redirect this body before the wash drains.
    // The simulation drops the carry marker on the last displacement tick.
    if(q.live && (ride?.age!==age || age<span && ride.carry?.castId!==q.castId))return;
    const vx=p.x-entry.x,vy=p.y-entry.y,d=hypot(vx,vy);
    const dx=d>.01?vx/d:(actor.dx??f.dx),dy=d>.01?vy/d:(actor.dy??f.dy);
    const power=q.live?ride.push/study.response.push:1;
    const foam=ease(age,0,5)*(1-ease(age,hang+4,span));
    const landing=ease(age,hang-6,hang+1)*(1-ease(age,hang+1,hang+13));
    const speed=clamp(hypot(actor.vx||0,actor.vy||0)/2.6);
    const dry=ease(age,span-8,span+18);
    if(!front && dry<1){
      // The moving bow lays down a thin V. The oldest end fragments first.
      // Sampling in ground coordinates keeps the damp patches on the road.
      const radius=5+5*power+landing*3;
      const x0=floor(min(entry.x,p.x)-radius-3),x1=ceil(max(entry.x,p.x)+radius+3);
      const y0=floor(min(entry.y,p.y)-radius-3),y1=ceil(max(entry.y,p.y)+radius+3);
      const cover=nearby(f,x0,y0,x1,y1);
      const obstacle=cover && A.street.blocked(cover,hit,actor);
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const i=x-p.x,j=y-p.y,a=i*dx+j*dy,b=j*dx-i*dy;
        const behind=max(0,-a),u=clamp(behind/max(1,d)),tip=max(0,a,-d-a);
        if(tip>radius || abs(b)>radius+2 || obstacle && behind>12)continue;
        const grain=sample(ripples,x*.85,y*1.62),ripple=sample(ripples,a*.75+t,b*2.6);
        const w=radius*(.76+.19*cos(.18*behind-.21*age)-.35*u)+2.6*(grain-.37);
        const level=1-(b*b+tip*tip)/max(1,w*w);
        if(level<=0)continue;
        if(cover && tip>0 && A.street.blocked(cover,actor,{x:f.left+x,y:f.top+y}))continue;
        const shear=exp(-behind/19),part=clamp(u*age/34);
        const film=level+.32*shear+.26*(ripple-.53)-part-1.58*dry;
        const damp=level+.13-.4*part-1.3*dry;
        const air=(.46*speed+.31*landing)*shear*ease(level,.86,.17);
        if(film>0||damp>0)wet(x+y*W,x,y,film,damp,t,air);
      }
    }
    if(foam<=0)return;
    // Build a low crest to the ankles. The returning edge parts at the
    // shins, spreads laterally when the weight returns, then collapses.
    const half=8+3*power+landing*3;
    const height=min(body.z,8)+power*(2.1+1.8*speed)+landing*2;
    for(let i=-ceil(half);i<=half;i++){
      const v=i/half,bend=max(0,1-v*v);
      const n=sample(ripples,i*.94+age*.67,t*.54);
      const rise=height*bend*(.87+.24*n);
      const line=front?3.2:-1.2;
      for(let j=0;j<rise;j++){
        const u=j/rise,offset=(2.3*u-1)*speed-4*v*v;
        const x=round(p.x+i+dx*offset),y=round(p.y+line+dy*offset-j);
        if(x<0||y<0||x>=W||y>=H)continue;
        const cap=j>rise-1.35 && n>.27;
        const tone=cap?(n>.61?14:12):round(2.6+3.1*u+2.4*n);
        put(x+y*W,tone,foam*(cap ? .94:front ? .66:.8),cap?0:126);
      }
    }
    for(const side of [-1,1]){
      if((side*dx+dy*.4>0)!==front)continue;
      for(let i=0;i<3;i++){
        const u=(age*.072+i*.34)%1,slip=3+u*(7*speed+5*landing);
        const flare=side*(6+u*(6+7*landing)),h=sin(PI*u)*(speed*4+landing*6);
        const x=p.x-dx*slip-dy*flare,y=p.y-dy*slip+dx*flare-h;
        const a=foam*(1-u);
        dot(x,y,13,a);dot(x-dx,y-dy+1,7,.84*a);
      }
    }
  }

  // Only the scripted rehearsal gets a synthetic crossing. On the street,
  // a splash is pinned to each confirmed contact, even after the next input.
  function impacts(f,front,splash,ride){
    const {q,s,t}=f;
    const dummy=!q.live && s.targets[0];
    const hits=dummy?[{at:contact,x:458,y:dummy.y,z:0,targetId:dummy.id}]:q.hits;
    for(const hit of hits||[]){
      const age=t-hit.at;
      if(age<0||age>=study.response.span+18)continue;
      const actor=s.targets.find(a=>a.id===hit.targetId && !a.tags?.['tag:invulnerable']);
      if(!actor)continue;
      if(ride)glide(f,front,hit,actor,age);
      if(!splash||age>=29||q.live && actor.reaction?.carry?.castId!==q.castId)continue;
      const dx=actor.dx??f.dx,dy=actor.dy??f.dy;
      const x=hit.x-f.left,y=hit.y-f.top,fade=1-ease(age,14,29);
      if(front && age<11){
        // A compressed fold splits at the leading shin. Its middle clings to
        // the moving target while its tails lay back toward the point of entry.
        const rim=1-ease(age,3,11),ground=f.local(A.projected(actor));
        for(let u=-13;u<=13;u++){
          const v=u/13,climb=(1-v*v)*rim;
          const atX=mix(x,ground.x,.96-.33*v*v)+u;
          const atY=mix(y,ground.y,.96-.33*v*v)+3-4*v*v-climb*actor.z;
          const n=sample(ripples,u*2.6-age*1.3,7*age*.18);
          const height=max(0,9*climb*(.54+n)+2*sin(age*.56+v*6));
          for(let j=0;j<height;j++){
            const ix=round(atX-.35*dx*j),iy=round(atY-j);
            if(ix<0||ix>=W||iy<0||iy>=H)continue;
            const cap=j>=height-1.46;
            put(ix+iy*W,cap?(n>.36?14:11):round(2+n*4+j*.34),rim*(cap ? .93:.63),cap?0:158);
          }
        }
      }
      for(let j=0;j<10;j++){
        const d=j%2?-1:1,seed=j*47+hit.at;
        const along=.22+1.22*rand(seed),side=d*(.24+rand(seed+9));
        if((dy*along+dx*side>0)!==front)continue;
        const speed=1.19+1.58*rand(seed+4),height=hit.z||0;
        // The shin divides the sheet. As it falls the base opens first.
        let last;
        for(let i=0;i<=19;i++){
          const u=i/19,a=(age+4)*mix(.08+.78*ease(age,8,26),1,u);
          const z=height+speed*a-.096*a*a;
          if(z<0)continue;
          const h=-5+along*a*.79,v=d*2+side*a*.84;
          const p={x:x+dx*h-dy*v,y:y+dy*h+dx*v-z};
          const n=sample(ripples,j*17+age*1.16,i*2-age*.8);
          if(last && n>.24*ease(age,5,18)){
            const w=(2.2-.96*u)*fade;
            thread(last,p,w,u>.83||n>.72?13:5+floor(5*n),fade);
          }
          if(i===19)dot(p.x,p.y,14,fade);
          last=p;
        }
      }
    }
  }

  function draw(c,p,s,front,on){
    const t=s.sequence.t;
    if(t<=cue || t>=end || t>96 && s.sequence.live && !s.sequence.hits?.length)return;
    const f=frame(p,s);
    if(first<=last){ink.fill(0,first,last+1);glass.fill(0,first,last+1);}
    first=N;last=-1;refract=false;
    if(on('wake-draw')){
      if(!front)hollows(f);
      drawIn(f,front);
    }
    if(on('wake-heel'))heelWash(f,front);
    if(t>=contact){
      if(!front && t<100){
        const track=railsAt(f,t);
        if(on('wake-film'))trail(f,track);
        if(t<68 && (on('wake-fold')||on('wake-froth'))){
          const layers={body:on('wake-fold'),froth:on('wake-froth')};
          wall(f,track,layers.body,layers.froth);
          const side=f.dx<0?-1:1;
          curl(f,track,-24*side,.92,layers);
          curl(f,track,-3*side,1.16,layers);
          curl(f,track,21*side,.82,layers);
        }
      }
      if(on('wake-spindrift'))jets(f,front);
      if(on('wake-fork')||on('wake-glide'))impacts(f,front,on('wake-fork'),on('wake-glide'));
    }
    c.save();
    try{present(c,f);}finally{c.restore();}
  }

  A.arts.wake={
    id:'wake',title:'沉拳掀潮',element:'E-03',tier:2,kind:'combo',
    source:'Arena/samples/wake.js',ready:1798392870182,
    idea:'直拳收回时，脚边的浅洼像引潮那样汇成一片。沉拳掀起宽浪，后脚一蹬，脚跟下又分出一小股回浪。浪头托起对手，落下后仍贴水滑出一截。',
    scale:'水系二阶短连。用引潮的远劲换来更快、更宽的浪头，能冲开前方两翼的敌人。背后贴得近的也会被回浪推开一小段。想打远处，单用引潮。',
    poseNote:'收肘坐胯，后脚蹬起，胯带肩转，拳锋擦过膝侧向上挑。浪头一扣就能收拳走人，余流还在对手脚下往前送。',
    inputSources:[
      {key:1,branch:'punch',detail:'直拳探路，收肘沉腰'},
      {key:2,ability:'tidecall',detail:'引水到脚下，借拳劲把浪推宽'}
    ],
    plan:{id:'wake',element:'E-03',tier:2,path:['attack','tidecall'],delivery:'strike',aim:'forward',
      stops:[['attack']],focusAfter:null,contact:{strike:'gust',at:contact,zones},commit:27,release:recoverAt,tail:end},
    study,poses,draw,react,
    layers:[
      {id:'wake-fold',name:'中脊翻浪',at:45},
      {id:'wake-draw',name:'浅洼汇流',at:25},
      {id:'wake-froth',name:'卷浪白沫',at:49},
      {id:'wake-spindrift',name:'飞珠落水',at:54},
      {id:'wake-fork',name:'撞身分浪',at:40},
      {id:'wake-heel',name:'后跟回浪',at:40},
      {id:'wake-glide',name:'托身滑流',at:61},
      {id:'wake-film',name:'退潮水痕',at:63}
    ]
  };
})();
