// E-07 · The same charge as thunder.js / thunderseed, closed between both
// palms. Exchange the piercing lane for one precisely placed area impulse.
// A rush feeds the very same collapse, radial blow and runoff at its pocket.
// The two casts share the force law in practice.gatherDisc. Only a committed
// orb can pull. All incoming streamers and outgoing forks read its one mark.
//
// Motion references for both tiers, read in the official and artist accounts:
// https://naruto-official.com/en/news/01_1520
// Rasengan training, steps 1 and 2. Vary the axes of rotation inside a
// confined volume, then concentrate the flow at a point. Motion only.
// https://eu.diablo3.blizzard.com/en-us/class/wizard/active/black-hole
// Supermassive and Blazar separate electrical attraction from a delayed
// release. Here contact happens once, after the inward displacement.
// https://eu.diablo3.blizzard.com/en-us/class/monk/active/cyclone-strike
// Eye of the Storm and Implosion. Widen the pickup before the energy burst.
// https://eu.diablo3.blizzard.com/en-us/class/wizard/active/wave-of-force
// Impactful Wave. The victim leaves along its own radius from the epicentre.
// https://realtimevfx.com/t/stylized-frag-launcher-explosion-overwatch-inspiration-breakdown-posted/1894?page=2
// Atif, Instant Flash, Burst Core and Critical Timing. Separate a short flash,
// fast decelerating ejecta and slower grounded sparks by several samples.
//
// References read, no footage timings, external code or assets used.
// https://eu.diablo3.blizzard.com/en-us/class/wizard/active/arcane-orb
// Diablo III, Arcane Orb and Obliteration. Separate delivery speed and area.
// This throw crosses intervening bodies harmlessly and opens at a fixed mark.
// https://realtimevfx.com/t/discharge-strike-vfx-breakdown/10878
// Illusorisch, stages 1 and 2. Vary cross section, phase the currents along
// the same ribs and lead the heavier discharge with a brief bright impulse.
// https://news.blizzard.com/en-us/article/23746639/diablo-iv-quarterly-updatedecember-2021
// Daniel Briggs, direction of impacts and light. The hot centers stay on
// the actual struck side while the victim and the caster can leave them.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {PI,sin,cos,exp,hypot,min,max,floor,ceil,sqrt}=Math;
  const turn=PI*2;
  const hit=79,letGo=42,free=83,end=114;
  const gather={from:51,radius:70,speed:4.5};
  const zone={shape:'disc',at:hit,until:hit+3,anchor:letGo,along:76,side:0,reach:39,group:1};
  const study={
    inputs:[[1,'凝雷成珠',0]],
    beats:[[0,'双手引雷'],[12,'游电合掌'],[23,'托珠回身'],[35,'屈肘压雷'],[letGo,'送掌脱手'],
      [gather.from,'定珠引流'],[63,'四面卷入'],[74,'缩至一点'],[hit,'雷珠迸裂'],
      [free,'卸力'],[91,'余雷入地'],[end,'电痕熄灭']],
    x:[[0,360],[9,358],[29,355],[35,356],[39,363,2.1],[letGo,368,.7],[45,369.1],[52,368],[end,368]],
    z:[[0,0],[end,0]],gather,join:35,contact:hit,peak:hit+3,recoverAt:free,fade:hit+11,end,hold:2,
    strike:'bolt',response:{push:46,span:24,lift:18,hang:28},tint:'#daaaff',dust:[]
  };
  A.arts.stormorb={
    id:'stormorb',element:'E-07',kind:'single',tier:3,title:'凝雷成珠',ready:1798401555158,
    source:'Arena/samples/stormorb.js',
    idea:'双掌错转，把腕间的紫电拧成雷珠。推掌定住落点，碎石和对手一齐卷向珠心。雷光骤缩，随即向四面炸开。',
    scale:'三阶 · 把贯星雷梭的远射换成定点聚敌。雷珠沿途不伤人，算准落点才能把人卷进爆心。',
    poseNote:'一手托珠，一手翻腕压住游电。错步送珠后，沉肘回拉，再猛地分掌放雷。',
    inputSources:[{key:1,single:'stormorb',tier:3,detail:'送珠收拢对手，再分掌引爆'}],
    plan:{id:'stormorb',element:'E-07',tier:3,delivery:'strike',path:['stormorb'],aim:'manual',
      commit:35,contact:{strike:'bolt',at:hit,zones:[zone]},release:free,tail:end,stops:[],focusAfter:null},
    layers:[
      {id:'pearl',name:'掌中旋雷',at:31},{id:'feed',name:'引电过腕',at:23},
      {id:'flight',name:'掌间离弦',at:48},{id:'inflow',name:'卷尘聚敌',at:64},
      {id:'burst',name:'破珠迸雷',at:hit+3},
      {id:'earth',name:'电枝入地',at:hit+12},{id:'shock',name:'触身回流',at:hit+6},
      {id:'light',name:'雷光投影',at:hit+2}
    ],
    study,poses,draw,
    // Pulse calls these painters directly. They only read the calling sample.
    lightning:Object.freeze({arc,channel,glow,shade,spill,add,between,ramp,rand,
      mark,compression,inflow,detonate,sphere,feed,struck,lightRoad})
  };

  function poses({key,ready}){
    return [ready(0),
      key(7,[0,-1,13.2],[.28,.08,.32,.27,-1],[12,1,13],[-12,8,16],[6,-5,1],[-6,8,1]),
      key(14,[0,-1,10.5],[.52,.06,.29,.3,-1],[11,10,13],[-10,14,19],[6,-5,1],[-6,9,1]),
      key(22,[1,-2,11.8],[.32,.09,.58,.36,-2],[11,12,12],[-6,19,27],[6,-4,1],[-6,10,1]),
      key(30,[1,-3,12.7],[.2,.14,.68,.5,-2],[10,7,13],[-4,17,30],[6,-4,1],[-6,10,1]),
      key(35,[1,-3,10.5],[.39,.14,.73,.31,-2],[9,10,15],[-4,17,26],[6,-5,1],[-6,12,2.5]),
      key(39,[0,1,11.7],[.53,.03,.29,-.22,-2],[7,15,18],[-6,21,25],[6,-12,2],[-6,13,1]),
      key(42,[0,3,12.7],[.61,-.05,-.27,-.43,-2],[4,28,19],[-4,26,24],[5,-14,4],[-6,8,1]),
      key(45,[0,3.8,12.2],[.63,-.06,-.38,-.42,-3],[8,28,19],[-10,24,25],[6,-14,4],[-6,7,1]),
      key(51,[0,1.5,11.6],[.38,-.1,-.26,-.33,-1],[13,14,15],[-13,16,26],[6,-13,2],[-6,8,1]),
      key(56,[0,1.4,12.5],[.27,-.04,-.09,-.14,-1],[11,17,17],[-10,16,28],[6,-12,1],[-6,8,1]),
      key(63,[0,-.5,11],[.29,.04,.12,.08,-1],[11,12,19],[-8,14,25],[6,-12,1],[-6,8,1]),
      key(70,[0,-2.2,10],[.37,.08,.35,.29,-1],[8,3,17],[-6,12,21],[6,-12,1],[-6,8,1]),
      key(75,[0,-2,9],[.52,.09,.46,.14,-2],[6,5,16],[-4,9,19],[6,-12,1],[-6,8,1]),
      key(79,[0,2,12.6],[.46,-.05,-.31,-.37,-2],[11,22,18],[-10,20,26],[6,-12,3],[-6,8,1]),
      key(83,[0,.5,12],[.21,-.08,-.22,-.17,-1],[15,14,13],[-14,14,28],[6,-12,1],[-6,8,1]),
      key(92,[0,-1,13.4],[.18,.04,.17,.09],[11,4,15],[-8,9,20],[5,-8,3],[-5,8,1]),
      key(103,[0,0,16.3],[.1,.02,.23,.2],[8,4,19],[-6,10,23]),ready(end)];
  }

  function unit(x){return min(1,max(0,x));}
  function ramp(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u);}
  function wave(x,m,r){return exp(-(((x-m)/r)**2));}
  function rand(i,j=0,k=0){
    let a=Math.imul(i+301,374761393)^Math.imul(j+97,668265263)^Math.imul(k+12,1274126177);
    a=Math.imul(a^(a>>>13),1274126177);
    return ((a^(a>>>16))>>>0)/4294967296;
  }
  const mix=(a,b,u)=>a+(b-a)*u;
  function point(x,y){return {x,y};}
  function add(p,x,y){return point(p.x+x,p.y+y);}
  function between(p,q,u){return point(mix(p.x,q.x,u),mix(p.y,q.y,u));}
  const path=(c,pts)=>{
    c.beginPath();c.moveTo(pts[0].x,pts[0].y);
    for(let j=1;j<pts.length;j++)c.lineTo(pts[j].x,pts[j].y);
    c.closePath();c.fill();
  };

  function glow(c,p,w,h,a,angle=0){
    if(a<.008 || w<=0 || h<=0)return;
    c.save();c.globalAlpha*=unit(a);c.globalCompositeOperation='lighter';
    c.translate(p.x,p.y);c.rotate(angle);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#f0c9ff');g.addColorStop(.19,'#b156ffce');
    g.addColorStop(.46,'#6829ff78');g.addColorStop(1,'#3508dc00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function shade(c,k){
    if(k<.008)return;
    c.save();c.globalAlpha*=.68*unit(k);c.globalCompositeOperation='source-over';
    const g=c.createLinearGradient(0,90,0,300);
    g.addColorStop(0,'#090220');g.addColorStop(1,'#0d0530b0');
    c.fillStyle=g;c.fillRect(0,0,800,450);c.restore();
  }

  // Repaint the same BODY-001 sample with highlights facing the current.
  // The detached tail can only cast light on the ground.
  function spill(c,p,q,light,k){
    if(q.detached || k<.02)return;
    const x=light.x-p.x,y=light.y-p.y+(p.z??0);
    function tint(hot,mid,cold){
      const g=c.createRadialGradient(x,y,1,x,y,max(40,hypot(x,y+18)+17));
      g.addColorStop(0,hot);g.addColorStop(.49,mid);g.addColorStop(1,cold);
      return g;
    }
    const edge=tint('#d09aff','#301155','#080b20'),steel=tint('#fff9ff','#8a56da','#383472');
    const ivory=tint('#ffffff','#e9cdff','#827db1');
    const colors={'#0d1b26':edge,'#8ba7ae':steel,'#617887':steel,'#a6bdc0':ivory,
      '#eaf2ea':ivory,'#fff8de':ivory,'#71f6d1':'#fffaff','#387477':'#7655ac'};
    const brush=new Proxy(c,{
      get(ctx,key){const v=ctx[key];return typeof v==='function'?v.bind(ctx):v;},
      set(ctx,key,v){ctx[key]=(key==='fillStyle'||key==='strokeStyle')?colors[v]??v:v;return true;}
    });
    c.save();c.globalAlpha*=unit(k);c.globalCompositeOperation='source-over';
    A.performance.draw(brush,p,q);
    c.restore();
  }

  function chip(c,p,b,w,k,color='#ffe8ff'){
    if(k<.01)return;
    const x=b.x-p.x,y=b.y-p.y,s=w/(hypot(x,y)||1),a=between(p,b,.68);
    c.save();c.globalAlpha*=unit(k);c.globalCompositeOperation='lighter';c.fillStyle=color;
    path(c,[p,add(a,-y*s,x*s),b,add(a,y*s*.56,-x*s*.56)]);c.restore();
  }

  // Five inset exposures on two independently torn flanks. Just like the
  // original thunder.js strand, hold the path still while a heavy knot runs
  // through it. The cold pinches break before the hot mass drains away.
  function channel(c,nodes,width,seed,t,k=1,loss=0,heat=1){
    const last=nodes.length-1;
    if(last<1 || k<.012 || width<=0 || loss>=1)return;
    const ribs=nodes.map((p,i)=>{
      const a=nodes[max(0,i-1)],b=nodes[min(last,i+1)],x=b.x-a.x,y=b.y-a.y;
      const d=hypot(x,y)||1,u=i/last;
      const front=(t+seed%5)*.116,flow=wave(u,front,.22)+.58*wave(u,front-1.39,.15);
      const pressure=.57+.27*sin(i*1.91-t*.18+seed)+.38*rand(seed,i,9);
      const mass=.23+.9*ramp(pressure,.45,1.18)+flow*.68;
      const taper=p.r??min(1,.39+u*4,(1-u)*4);
      const r=.5*width*taper*max(0,mass-loss*(1.42+rand(i,seed,5)));
      return {p,r,nx:-y/d,ny:x/d,lean:(rand(i,seed,21)-.5)*.93};
    });
    const alpha=c.globalAlpha*unit(k);
    const coat=(scale,inset,tone,gain)=>{
      c.fillStyle=tone;c.globalAlpha=alpha*unit(gain);c.beginPath();
      for(const side of [1,-1]){
        for(let j=0;j<=last;j++){
          const i=side===1?j:last-j,{p,r,nx,ny,lean}=ribs[i];
          const d=r>.035 ? max(0,r*scale-inset)*(side+lean) : 0;
          c.lineTo(p.x+nx*d,p.y+ny*d);
        }
      }
      c.closePath();c.fill();
    };
    c.save();c.globalCompositeOperation='source-over';
    coat(1.18,-.68,'#32109f',.92);
    coat(1.03,-.1,'#7523fa',.98);
    c.globalCompositeOperation='lighter';
    coat(1.71,-1.3,'#5317ed',.29*heat);
    coat(.84,.08,'#ce73ff',.8*heat);
    coat(.68,.53,'#fff6ff',heat);
    c.restore();
  }

  function arc(c,a,b,width,seed,t,k=1,bend=0,loss=0){
    if(k<.018 || loss>=1)return;
    const x=b.x-a.x,y=b.y-a.y,d=hypot(x,y);
    if(d<1)return;
    const count=max(4,ceil(d/5.4)),amp=min(9,d*.22);
    const nodes=Array.from({length:count+1},(_,i)=>{
      const u=i/count,offset=(sin(PI*u)*bend+(i && i<count?amp*(rand(i,seed,6)-.5):0))/d;
      const p=add(between(a,b,u),-y*offset,x*offset);
      p.r=i===count?0:(i===0 ? .62 : 1.12-.49*u);
      return p;
    });
    channel(c,nodes,width,seed,t,k,loss,1-.65*loss);
  }

  // World-space finish. An interrupted line grounds at its first barrier and
  // has no area flare on the other side. Keep all released geometry here.
  function mark(p,s,area){
    const q=s.sequence,dx=q.dx??1,dy=q.dy??0;
    const root=A.direction.space(p,q).root(min(q.t,area.anchor));
    const at=u=>add(root,u*(area.along*dx-area.side*dy),u*(area.along*dy+area.side*dx));
    const blocked=q.live && s.map && A.street.blocked(s,root,at(1));
    if(!blocked)return {spot:at(1),blocked:false};
    let lo=0,hi=1;
    for(let i=0;i<10;i++){
      const u=(lo+hi)/2;
      if(A.street.blocked(s,root,at(u)))hi=u;else lo=u;
    }
    return {spot:at(lo),blocked:true};
  }

  // A broken shell of oblique meridians. Each strand travels around a
  // tilted sphere, changing apparent speed at the limb. Split by depth so
  // the incandescent nucleus hides the return paths on the far hemisphere.
  function sphere(c,o,r,t,k,front){
    if(k<.015 || r<.18)return;
    if(!front)glow(c,o,3.8*r,3.3*r,k*.76);
    c.save();c.globalAlpha*=unit(k);
    if(front){
      const hot=add(o,r*.22*cos(t*.29),r*.17*sin(t*.29));
      const g=c.createRadialGradient(hot.x,hot.y,0,o.x,o.y,r);
      g.addColorStop(0,'#fffaff');g.addColorStop(.19,'#ffe3ff');g.addColorStop(.33,'#d985ff');
      g.addColorStop(.52,'#8b35fc');g.addColorStop(.72,'#4009ae');g.addColorStop(.9,'#26056cbf');
      g.addColorStop(1,'#510baf00');
      c.globalCompositeOperation='source-over';c.fillStyle=g;
      c.fillRect(o.x-r,o.y-r,2*r,2*r);
    }
    for(let j=0;j<5;j++){
      const tilt=j*1.94+.58*sin(.085*t+j),ct=cos(tilt),st=sin(tilt);
      const depth=.12+.66*rand(41,j),speed=j%2 ? .16 : -.21;
      const phase=t*speed+3*j+.25*sin(t*.22+j);
      const ribbon=[];
      const finish=()=>{
        if(ribbon.length>1)channel(c,ribbon,r*(front ? .31 : .42),14+j,(t+j*11)%23,front ? .96 : .74);
        ribbon.length=0;
      };
      for(let n=0;n<=21;n++){
        const a=phase+n*.22,near=sin(a)>=0;
        if(near!==front){finish();continue;}
        const f=r*(.94+.22*rand(n,j,1)+.06*sin(t*.36+3*n)),x=cos(a)*f,y=sin(a)*f*depth;
        const p=add(o,x*ct-y*st,x*st+y*ct);
        p.r=min(1,n*.6,(21-n)*.37)*(.52+.31*rand(n,j,3)+.87*wave(n,14,.98));
        ribbon.push(p);
      }
      finish();
    }
    if(front){
      for(let i=0;i<3;i++){
        const a=i*turn/3+t*.15;
        arc(c,add(o,cos(a)*r*.94,sin(a)*r*.94),add(o,-r*.14,0),r*.26,31+i,t%12,.84,r*.23);
      }
      const knot=add(o,r*.26*cos(t*.29),r*.21*sin(t*.29));
      glow(c,knot,r*.78,r*.7,.67);
      chip(c,add(knot,-r*.56,r*.28),add(knot,r*.58,-r*.24),r*.21,.94);
    }
    c.restore();
  }

  function feed(c,p,q,center,t,level,front){
    if(q.detached || level<=.015)return;
    const joints=A.performance.joints(p,q);
    for(const side of [1,-1]){
      const g=A.performance.grip(p,q,side),foot=side>0?joints.rf:joints.lf;
      const sign=(q.dx<0?-1:1)*side;
      const u=t+(side>0?0:5),beat=floor(u/8),seed=beat*17+side;
      if(!front){
        const spur=add(foot,sign*(16+21*rand(seed,4)),4+7*rand(seed,5));
        arc(c,spur,foot,3.7,seed,u%8,level*.86,sign*4);
        arc(c,foot,g.elbow,4.5,seed+4,u%8,level,sign*7);
        glow(c,foot,17,5,level*.55);
      }
      if(front!==g.front)continue;
      arc(c,g.elbow,g.palm,3.65,seed+18,u%8,level,sign*4);
      arc(c,g.palm,center,4.2,seed+7,u%8,level,sign*5);
      glow(c,g.palm,13,11,level*.64);
    }
  }

  // Cast a split shadow away from the suspended charge. The shadow of the
  // caster disappears with its body ownership, even while the light survives.
  function lightRoad(c,ground,r,k,p){
    if(k<=.01)return;
    glow(c,ground,r*1.68,r*.6,.67*k);
    if(!p)return;
    const x=p.x-ground.x,y=p.y-ground.y,d=hypot(x,y);
    if(d<3)return;
    c.save();c.globalAlpha*=.67*unit(k);c.globalCompositeOperation='source-over';
    const away=add(p,x*38/d,y*23/d);
    const shadow=c.createLinearGradient(p.x,p.y,away.x,away.y);
    shadow.addColorStop(0,'#110525');shadow.addColorStop(1,'#12092400');
    c.fillStyle=shadow;
    path(c,[add(p,-y*7/d,x*4/d),add(away,-y*4/d,x*3/d),add(away,y*8/d,-x*3/d),add(p,y*6/d,-x*4/d)]);
    c.restore();
  }

  // The shoulder-high ball first takes in the metal-bright knots at the
  // edges. As the radius collapses, the internal streams run faster and the
  // highlights cross on different planes. Leave a small, dark pause around
  // the pinpoint before the outward impulse. No extra hit or stopped clock.
  function compression(spot,g,area,t){
    const age=t-g.from,duration=area.at-g.from;
    const load=ramp(age,0,duration*.44);
    const pinch=ramp(t,area.at-16,area.at-3);
    const at=add(spot,0,-16-(7+area.reach*.08)*load*(1-pinch));
    const radius=(area.reach*.32+area.reach*.11*load)*(1-.79*pinch);
    return {at,radius,spin:t+pinch*9,level:1-ramp(t,area.at,area.at+3),pinch};
  }

  // An actual fleck of street has an unlit underside while its facet turns
  // into the light. Its shadow remains on the road during both acceleration
  // and ballistic fall. The hot leading face switches sides on the way out.
  function grit(c,p,heading,size,k,hot){
    if(k<.015)return;
    c.save();c.translate(p.x,p.y);c.rotate(heading);c.scale(size,size);
    c.globalCompositeOperation='source-over';c.globalAlpha*=unit(k);
    c.fillStyle='#18112e';
    path(c,[point(-1,.28),point(-.57,-.72),point(.93,-.36),point(.66,.55),point(-.29,.7)]);
    c.fillStyle=hot?'#cda6ff':'#8982a6';
    path(c,[point(-1,.28),point(-.57,-.72),point(.93,-.36),point(.05,.12)]);
    c.fillStyle=hot?'#fff3ff':'#dbc9bf';
    path(c,[point(-.57,-.72),point(.93,-.36),point(.52,-.08)]);
    c.restore();
  }

  // Lift fragments off a handful of uneven patches. Each slipstream is an
  // earlier section of that fragment's own trajectory, not a rotating halo.
  // World X/Y approach the pole while height rises separately. A raised
  // shard catches the light before it crosses the near side of the core.
  function inflow(c,s,spot,g,area,focus,front){
    const q=s.sequence,t=q.t,age=t-g.from,duration=area.at-g.from;
    if(age<0 || age>=duration || q.detached || (q.live && !q.committed))return;
    const {at,pinch}=focus,level=ramp(age,-1,5)*(1-ramp(t,area.at-6,area.at));
    const large=area.reach>45,count=large?19:14;
    const reach=q.gather?.radius??g.radius;
    const height=spot.y-at.y;
    for(let i=0;i<count;i++){
      const seed=193+i*13;
      const cluster=i%5,bearing=cluster*turn/5+.23+rand(seed,1)*.64;
      const d=reach*(.57+.43*rand(seed,2));
      const offset=rand(seed,3)*(duration*.53),life=duration-offset-1-rand(seed,4)*7;
      const u=(age-offset)/life;
      if(u<0 || u>=1)continue;
      const kink=rand(seed,5)*.62+.56,top=6+rand(seed,6)*15;
      const sample=v=>{
        v=unit(v);
        const r=d*(1-v**1.62),angle=bearing+kink*v*v;
        const x=r*cos(angle),y=r*sin(angle);
        const z=height*v*v+top*sin(PI*v)*v;
        return {x:spot.x+x,y:spot.y+y-z,depth:y,z};
      };
      const b=sample(u),foot=add(b,0,b.z);
      if(q.live && s.map && A.street.blocked(s,spot,foot))continue;
      const near=b.depth>2;
      const gain=level*ramp(u,0,.12)*(1-ramp(u,.87,1));
      if(!front){
        const w=2.3+2.5*rand(seed,7);
        c.save();c.globalCompositeOperation='source-over';c.fillStyle='#0c0819';
        c.globalAlpha*=gain*.72/(1+b.z*.11);
        path(c,[add(foot,-w,0),add(foot,1,-1),add(foot,w,.3),add(foot,-1,1)]);
        c.restore();
      }
      if(near!==front)continue;
      if(i%3!==2 && u>.16){
        const wake=[];
        for(let n=0;n<=8;n++){
          const v=n/8,before=sample(u-(1-v)*min(.46,7/life));
          wake.push({...add(before,0,(rand(seed,n,14)-.5)*3.4*sin(PI*v)),r:v**1.4});
        }
        channel(c,wake,2.1+2.4*rand(seed,8),seed,age-offset,.87*gain);
        if(i%3===0)glow(c,b,8,6,gain*.52);
      }
      const spin=bearing+u*(4+7*rand(seed,9));
      grit(c,b,spin,(1.6+2*rand(seed,10))*(1-.4*u),gain,u>.46);
    }
    // Bent leaders have a fixed root on the road. The white knot runs from
    // that root into the orb. The outer tip lets go before the inner one.
    const n=large?6:4;
    for(let i=0;i<n;i++){
      const seed=173+29*i,phase=age/(duration-1);
      const start=rand(seed,11)*.25,progress=unit((phase-start)/(.55+.17*rand(seed,12)));
      if(progress<=0 || progress>=1)continue;
      const angle=i*turn/n+.22+rand(seed,13)*.71;
      const length=reach*(.69+.28*rand(seed,14));
      const base=add(spot,cos(angle)*length,sin(angle)*length);
      if(front!==(base.y>spot.y+6) || (q.live && s.map && A.street.blocked(s,spot,base)))continue;
      const gain=level*ramp(progress,0,.12)*(1-ramp(progress,.75,1));
      const ribbon=[];
      for(let j=0;j<=14;j++){
        const v=j/14,u=mix(progress**1.72,min(1,.28+1.65*progress),v);
        const d=length*(1-u),a=angle+1.14*u*u;
        const off=(rand(seed,j,15)-.5)*min(10,2+d*.23)*sin(PI*v);
        const p=add(spot,d*cos(a)-off*sin(a),d*sin(a)+off*cos(a)-height*u-
          (10+14*rand(seed,16))*sin(PI*u)*u);
        p.r=sin(PI*v)**.66*(.46+.87*wave(u,progress*1.33,.13));
        ribbon.push(p);
      }
      channel(c,ribbon,large?7.6:5.7,seed,progress*9,gain);
      if(progress<.54)glow(c,base,16,5,gain*(1-progress*1.7));
    }
    // The engine is authoritative for the affected bodies. This path never
    // infers a target from proximity or from the live cast's aim.
    if(!front)return;
    for(const [i,target] of (q.gather?.targets??[]).entries()){
      const weight=unit(target.strength),side=i%2?-1:1;
      const joint=add(target,side*6,-15-3*sin(age*.61+i));
      const snap=floor(age/4),seed=34*i+snap;
      arc(c,joint,at,2.2+weight*2,seed,age%4,.44+.51*weight,side*7);
      if(weight>.58){
        const heel=add(target,-side*7,-3),rib=add(target,-side*10,-20);
        arc(c,heel,rib,2.7+pinch,seed+51,age%4,weight*.86,side*4.5);
        chip(c,rib,add(rib,side*7,4),1.4,weight*pinch);
      }
    }
    if(pinch>.12){
      glow(c,at,11+11*pinch,10,.95*pinch);
      const tip=6+15*(1-pinch);
      chip(c,add(at,-tip,tip*.4),add(at,tip,-tip*.4),2.4,pinch);
    }
  }

  // Discharge has three velocities. The leader reaches the edge on the
  // contact sample, its hot knots race outward and brake, then the return
  // strokes lock to individual pieces of pavement. The center clears first
  // so the bodies emerging from it describe the direction of the impulse.
  function detonate(c,s,ground,r,a,front,burst,earth){
    const large=r>45,life=large?47:34;
    if(a<0 || a>=life)return;
    const {dx=1,dy=0}=s.sequence,sign=dx<0?-1:1;
    const from=add(ground,0,-16);
    const size=r/47,n=large?10:7;
    const flash=1-ramp(a,1,5);
    if(burst && !front){
      glow(c,from,r*2.16,r*1.78,.76*(1-ramp(a,1,18)));
      glow(c,ground,r*1.96,r*.8,.81*(1-ramp(a,0,11)));
      if(flash>0){
        glow(c,from,r*.95,r*.86,flash);
        // A cross of torn highlights around the last bright point. The long
        // edge is oblique to the run and is punctured as the flash breaks.
        for(const [direction,w,h] of [[1,1.37,-.19],[-1,1.09,-.19],[1,.21,.74],[-1,.26,.87]]){
          const x=direction*r*(dx*w-dy*h),y=direction*r*(dy*w+dx*h);
          chip(c,add(from,x,y),from,(3.8+size*3)*flash,flash);
        }
      }
    }
    for(let i=0;i<n;i++){
      const seed=239*i+127;
      const angle=turn*(i+.61*rand(seed,1))/n;
      const u=cos(angle),v=sin(angle)*sign;
      const x=dx*u-dy*v,y=dy*u+dx*v;
      const d=r*(.83+.16*rand(seed,2));
      const foot=add(ground,x*d,y*d);
      if(s.sequence.live && s.map && A.street.blocked(s,ground,foot))continue;
      const near=y>.25,delay=i%3;
      const age=a-delay,late=age-3-i%4;
      if(earth && !front && late>=0){
        const fade=1-ramp(a,14,life),toe=add(foot,-x*15,-y*15);
        c.save();c.globalCompositeOperation='source-over';c.globalAlpha*=.65*fade;c.fillStyle='#180f31';
        path(c,[toe,add(foot,y*4,-x*3),add(foot,x*11,y*11),add(foot,-y*4,x*4)]);
        c.restore();
        glow(c,foot,26,10,.82*(1-ramp(late,3,22)));
        for(const h of [1,-1]){
          const to=add(foot,9*x-17*y*h,9*y+17*x*h);
          arc(c,foot,to,4.6,seed+h,late,.88,h*4,ramp(late,4,18+3*h));
        }
        for(let j=0;j<3;j++){
          const t=late-j*2,span=13+8*rand(seed,j,6);
          if(t<0 || t>=span)continue;
          const speed=.52+rand(seed,j,7),side=rand(seed,j,8)-.5;
          const at=h=>add(foot,h*(x*speed-y*side),h*(y*speed+x*side)-.137*h*(span-h));
          chip(c,at(max(0,t-2.5)),at(min(span,t+.7)),1.35,fade*(1-(t/span)**2),j?'#e7bcff':'#ffbe8b');
        }
      }
      if(!burst || front!==near || age>29)continue;
      if(a<5){
        // One quick leader per prong at the full damage radius. Keep the
        // narrower, cooler one visible beneath the incoming mass.
        arc(c,from,foot,3.7+2.8*rand(seed,7),seed+75,a,1-ramp(a,0,5),-6*sign);
      }
      if(age<0)continue;
      const far=1-exp(-.31*(age+.89)),trail=ramp(age,2,18);
      const height=size*((i%3===0?41:16)+rand(seed,3)*12);
      const drift=(rand(seed,5)-.5)*.63;
      const power=1-ramp(age,5,20+i%4);
      const girth=(i%3===0?17.5:10.8)*sqrt(size);
      const crack=[];
      for(let j=0;j<=12;j++){
        const k=j/12,h=mix(trail*.89,far,k);
        const lift=height*sin(h*PI*.86)*(1-ramp(age,6,21));
        const bow=(drift*d+7*(rand(seed,j,5)-.5))*sin(PI*h);
        const p=add(from,x*d*h-y*bow,y*d*h+x*bow+16*h-lift);
        const tip=wave(h,far*.76,.14);
        p.r=min(1,(1-k)*5)*(1-trail*.56)*(.38+.68*tip+.46*rand(seed,j,9));
        crack.push(p);
      }
      channel(c,crack,girth,seed,age,.98,ramp(age,7,22+i%5),power);
      const joint=crack[8],tip=crack[12];
      const barb=add(joint,x*17-13*y*sign,y*17+13*x*sign-13*size);
      if(age<17)arc(c,joint,barb,5.3*sqrt(size),seed+1,age,.92,5*x,ramp(age,2,17));
      if(late>=0)arc(c,tip,foot,5.9*sqrt(size),seed+4,late,.9,-7*x,ramp(late,3,17));
      // Chunks start close together and fan out as they lose speed. Their
      // last positions continue beyond the damaging tips as unlit grit.
      for(let j=0;j<3;j++){
        const t=age-j*1.4,span=15+8*rand(seed,j,10);
        if(t<0 || t>=span)continue;
        const spread=rand(seed,j,11)-.5;
        const at=h=>{
          const z=16*(1-h/span)+(.12+.13*rand(seed,j,12))*h*(span-h);
          const run=d*(1.04+.41*rand(seed,j,13))*(1-exp(-h*.21));
          return add(ground,run*(x-spread*y*.6),run*(y+spread*x*.6)-z);
        };
        const head=at(t),k=1-ramp(t,span*.5,span);
        if(j===0)grit(c,head,angle+t*.43,3.2*sqrt(size),k,t<span*.3);
        else chip(c,at(max(0,t-3)),head,2.2*sqrt(size),k,j===1?'#edcaff':'#9a7aff');
      }
    }
  }

  function struck(c,s,ground,front){
    const q=s.sequence;
    if(q.t<q.contact)return;
    const records=q.live?q.hits??[]:[{at:q.contact,targetId:s.targets[0]?.id,x:458,y:232,z:0}];
    for(const h of records){
      const a=q.t-h.at;
      if(a<0 || a>=30)continue;
      const center=add(h,0,-20-(h.z??0)),k=1-ramp(a,3,16);
      if(!front){
        glow(c,center,29,22,.95*k);
        arc(c,add(ground,0,-16),center,7,156,a,k,-7,ramp(a,3,16));
        continue;
      }
      for(let i=0;i<5;i++){
        const t=turn*i/5+.13,dir=point(cos(t),sin(t)),d=18+14*rand(i,6);
        chip(c,add(center,dir.x*7,dir.y*7),add(center,dir.x*d,dir.y*d),2.6,k);
      }
      const body=s.targets.find(b=>b.id===h.targetId);
      if(!body || body.tags?.['tag:invulnerable'])continue;
      const p=A.projected(body),u=add(p,0,-p.z-20),f=1-ramp(a,10,29);
      for(const sign of [1,-1]){
        const hip=add(u,sign*8,6),seed=27*sign+floor(a/7);
        arc(c,add(u,-sign*5,-12),hip,4.1,seed,a%7,f,-sign*10);
        arc(c,hip,add(p,sign*(11+rand(seed,4)*8),1),3.1,seed+92,a%7,f,sign*4);
      }
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t,a=t-hit,dx=q.dx??1,dy=q.dy??0;
    const {spot,blocked}=mark(p,s,zone);
    const arrival=gather.from,landed=t>=arrival;
    const f=unit((t-letGo)/(arrival-letGo));
    const grip=A.performance.joints(t<letGo?p:A.direction.space(p,q).root(letGo),
      t<letGo?q:{id:q.id,t:letGo,dx,dy});
    const hold=4+7*ramp(t,15,26)*(1-ramp(t,34,42));
    const from=add(between(grip.rh,grip.lh,.5),dx*hold,dy*hold-1),to=add(spot,0,-16);
    const flight=u=>add(between(from,to,u*u),0,-9*sin(PI*u));
    const focus=compression(spot,gather,zone,t);
    const center=landed?focus.at:flight(f);
    const force=ramp(t,0,19)*(1-ramp(t,35,47));
    const size=landed?focus.radius:14.5*ramp(t,8,27)-6*ramp(t,30,39)+4*ramp(t,42,49);
    const spent=blocked && landed;
    c.save();c.globalCompositeOperation='lighter';
    if(on('light')){
      if(!front){
        const dark=.74*ramp(t,2,28)+.19*focus.pinch;
        shade(c,dark*(1-(spent?ramp(t,arrival,arrival+15):ramp(a,4,32))));
        const brightness=ramp(t,8,26)*(1-(spent?ramp(t,arrival,arrival+10):ramp(a,3,24)));
        const reflection=landed?mix(33,16,focus.pinch)*(1-ramp(a,0,3))+zone.reach*ramp(a,-1,3):26;
        lightRoad(c,t<letGo?point(center.x,p.y):between(add(from,0,20),spot,f*f),reflection,
          brightness,q.detached?null:p);
      }else spill(c,p,q,center,ramp(t,2,21)*(1-(spent?ramp(t,arrival,arrival+12):ramp(t,hit,free+1))));
    }
    if(on('feed'))feed(c,p,q,center,t,force,front);
    if(on('flight') && t>=letGo && t<arrival+10){
      const path=[];
      for(let i=0;i<=12;i++){
        const u=max(0,f-(12-i)*.081);
        path.push({...add(flight(u),dy*2.5*sin(i*2),-dx*2.5*sin(i*2)),r:i/12});
      }
      if(!front)channel(c,path,9,36,t-letGo,1,ramp(t,arrival,arrival+10));
      else arc(c,flight(max(0,f-.45)),center,3.6,13,t-letGo,.9,-9,ramp(t,arrival,arrival+7));
    }
    if(!spent && on('pearl'))sphere(c,center,size,focus.spin,ramp(t,8,16)*focus.level,front);
    if(!blocked){
      if(on('inflow'))inflow(c,s,spot,gather,zone,focus,front);
      detonate(c,s,spot,zone.reach,a,front,on('burst'),on('earth'));
      if(on('shock'))struck(c,s,spot,front);
    }else if(!front && landed && on('earth'))arc(c,to,spot,5,83,t-arrival,.8,4,ramp(t,arrival+2,arrival+15));
    c.restore();
  }
})();
