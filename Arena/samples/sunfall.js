// E-04 · K5 坠日燎原. One ignition, a heavy airborne cast, then a bank
// of new ground jets driven out from the break. Use all three real singles.
// Kiln alone vents forward. The second press diverts the palm fire upward.
// Stop there and the wheel keeps its local draw. Commit the final palm to
// spend that draw on a much wider eruption. No ongoing field or passive.
//
// Original fire study. Art references read as process notes only.
// Kazunori Ozawa, fire columns. Turn the foreground curl with the column,
// send hot yellow shapes up through it, then let the two pull apart.
// https://genkosha.pictures/movie/19091027631
// Rayane Saada, timing of a multi-stage fire beam. Overlap the collapse
// of the secondary sheets with the last, much hotter central discharge.
// https://80.lv/articles/using-unreal-engine-to-make-an-anime-inspired-stylized-fire-beam-vfx
(() => {
  'use strict';
  const A=globalThis.Arena,F=A.fire,{sin,cos,PI,hypot,min,max,sqrt}=Math;
  const id='sunfall',title='坠日燎原',path=['kiln','emberwheel','geyser'];
  const palm=17,shift=12,join=42,hit=72,release=183,end=232,start=356;
  const handback={at:join-1-shift};
  const clamp=u=>min(1,max(0,u)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const gate=(v,a,b,c,d)=>ease(v,a,b)*(1-ease(v,c,d));

  // Hit group, first/last hot tick, distance, side, reach, jet height
  // and bend. The whole front advances by lighting DIFFERENT fixed vents.
  // Within one front overlapping roots consume just one contact per victim.
  const vents=[
    [1,hit,hit, 84,  0,49,  0,  0],

    [2, 80, 94,122,  0,24, 78, 15],
    [2, 82, 96,108,-34,21, 64, -6],
    [2, 85, 98,114, 37,22, 51,  5],
    [2, 90,103,144,-56,24, 83,-13],
    [2, 92,105,153,-17,24, 97, 13],
    [2, 95,107,151, 21,22, 62, 22],
    [2, 97,107,148, 60,23, 80,  6],

    [3,108,122,184,  0,29,109, 22],
    [3,109,123,179, 43,26, 88,-18],
    [3,111,124,185,-44,25, 91,-15],
    [3,113,126,181, 79,23, 78, 14],
    [3,115,128,201,-76,24, 84,-27],
    [3,118,129,215,-23,26,127, 23],
    [3,120,131,222, 28,28,117, -7],
    [3,121,131,222, 72,25, 94,-12],

    [4,132,149,248,  0,29,139, 24],
    [4,133,148,240,-58,28,101,-24],
    [4,134,150,246, 55,26,128, 15],
    [4,136,151,238,-96,24, 85,-24],
    [4,138,153,251, 94,26,102,-16],
    [4,141,155,275,-34,28,108,-39],
    [4,143,156,282, 22,29,137,-32],
    [4,145,156,283,-83,28, 98,-47],
    [4,146,156,291, 73,28,124,-20],

    [5,157,179,324,  0,32,173, 14],
    [5,158,175,307,-48,29,134,-48],
    [5,159,177,310, 49,28,153,-35],
    [5,161,178,307,-99,27, 93,-68],
    [5,162,179,319, 98,27,143,-51],
    [5,164,180,344,-70,26,118,  9],
    [5,166,180,350, 65,28,132, 22],
    [5,168,181,351,-31,28,141, 27],
    [5,169,181,353, 28,28,151, 16],
    [5,171,182,361,  0,31,184, 20]
  ];
  // Geyser's second ignition. The last lift opens seven real, previously
  // planted sites a second time. They share the outer crest's ledger.
  const firstPass=vents.length;
  for(const [i,at,until,h,bend] of [
    [1,157,169, 88,-12],[7,159,172, 79,  6],[10,161,174,116,-36],
    [8,163,176,112,-19],[14,165,178,131,-23],[19,167,180,101,-28],[21,169,181,144,-33]
  ]){
    const [,,,along,side,reach]=vents[i];
    vents.push([5,at,until,along,side,reach,h,bend]);
  }
  const forces=[
    {push:74,span:32,lift:27,hang:39},
    {push:58,span:22,lift:20,hang:26},
    {push:68,span:24,lift:23,hang:29},
    {push:73,span:23,lift:27,hang:32},
    {push:44,span:28,lift:43,hang:46}
  ];
  const zones=vents.map(([group,at,until,along,side,reach])=>({
    shape:'disc',group,at,until,anchor:0,along,side,reach,response:forces[group-1]
  }));
  const plan={id,tier:5,element:'E-04',delivery:'strike',path,aim:'manual',
    trialBases:['emberwheel','geyser'],handback,commit:join,
    contact:{strike:'slam',at:hit,cover:'solid',zones},
    release,tail:end,stops:[['kiln'],['kiln','emberwheel']],focusAfter:2};

  const study={
    inputs:[[1,'轰炉掌',0],[2,'赤焰坠轮',palm],[3,'地火连涌',join]],
    handback,decisionSpan:[join-12,join],join,contact:hit,peak:177,hold:2,fade:186,
    recoverAt:release,end,strike:'slam',tint:'#ffb234',response:forces[0],dust:[],
    beats:[[0,'合掌拢火'],[9,'炉火绕腕'],[palm,'反手托轮'],[24,'蹬地提膝'],
      [32,'聚火过顶'],[join,'合焰入轮'],[46,'仰身蓄势'],[58,'挥掌先行'],[62,'火轮追出'],
      [68,'屈膝落稳'],[hit,'坠轮崩火'],[80,'碎火破土'],[95,'扬掌分流'],[108,'交错奔涌'],
      [122,'转胯再推'],[132,'地火拓宽'],[146,'双掌引焰'],[157,'合流冲天'],
      [171,'远端迸发'],[release,'卸力松掌'],[202,'烈焰离地'],[end,'余烬散尽']],
    // Through the decision the heel, height and velocity match the wheel.
    // A missed third key resumes its own clock at the same root and pose.
    // The first shared tick holds the last kiln sample. Its incoming
    // delta is never replayed, even if the second key arrives at t16.
    x:[[0,start],[1,start],[12,start-2.5],[palm+1,start-1.5,.45],[21,start+.45,.3],
      [24,start+1.8,.6],[68,start+28.2,.6],[hit,start+29.4],[117,start+29.4],
      [127,start+35.4,.85],[132,start+37.4],[end,start+37.4]],
    z:[[0,0],[24,0],[25,86/55,84/55],[46,17.6],[67,86/55,-84/55],[68,0],[end,0]]
  };

  // The rehearsal mark sits on the axis just ahead of each new central
  // spout. Match the five measured launches there. The street always uses
  // its own individual zones, moving bodies, contact ledger and solver.
  const strikes=forces.map((_,i)=>zones.find(z=>z.group===i+1));
  function react(age,base){
    const t=age+hit;
    let x=base.x,z=0,stun=0,flash=0,recover=0;
    for(let i=0;i<strikes.length && t>=strikes[i].at;i++){
      const dt=min(t,strikes[i+1]?.at??t)-strikes[i].at;
      const {push,span,lift,hang}=forces[i],u=clamp(dt/hang);
      x+=push*(1-(1-clamp(dt/span))**3);
      const peak=max(lift,z),up=sqrt(peak-z);
      z=u===1?0:peak-(up-(up+sqrt(peak))*u)**2;
      flash=max(0,23-dt);stun=max(0,hang-dt);recover=dt<hang?0:max(0,14+hang-dt);
    }
    return {x,z,stun,flash,recover};
  }

  function poses(h){
    const {key,ready}=h;
    const kiln=A.arts.kiln,wheel=A.arts.emberwheel,geyser=A.arts.geyser;
    if(!kiln || !wheel || !geyser)return [ready(0),ready(end)];
    const load=kiln.poses(h).filter(k=>k.t<=palm);
    const throwKeys=wheel.poses(h).filter(k=>k.t>=9 && k.t<=60).map(k=>({...k,t:k.t+shift}));
    const spread=geyser.poses(h).filter(k=>k.t>=17 && k.t<=26).map(k=>({
      t:91+Math.round((k.t-17)*1.5),q:[...k.q.slice(0,15),6,-11,k.q[17],-5,12,1]
    }));
    const rear=[7,-11,1],lead=[-5,12,1],step=[-6,12,1];
    return [
      ...load,...throwKeys,
      key(76,[-.6,1,9.9],[.88,.15,-.24,-.09,-2],[8,12,7],[-9,1,16],rear,lead),
      key(80,[0,.8,9],[.93,.11,.33,.27,-2],[7,8,6],[-7,15,3],rear,lead),
      key(85,[.6,-1,10.2],[.68,.14,.92,.48,-2],[8,-6,11],[-4,18,14],rear,lead),
      ...spread,
      key(108,[-.8,2.8,11.6],[.6,-.17,-1.04,-.48,-1],[8,25,15],[-10,-5,17],[6,-12,4],lead),
      key(114,[0,1,12.4],[.3,-.15,-.52,-.24,-.6],[12,17,26],[-9,5,13],rear,lead),
      key(117,[1,-1.2,12.7],[.2,.03,.17,.14],[10,7,29],[-8,13,12],rear,lead),
      key(122,[1.1,-1.3,13.7],[.13,.16,.72,.48,.7],[9,-7,27],[-5,19,19],[7,-12.7,2],[-6,13,5]),
      key(127,[.7,1.7,13.2],[.35,.14,.95,.43,.2],[10,-5,17],[-3,23,29],[7,-14,4],[-6,14,1]),
      key(132,[0,3.3,11.8],[.65,.1,.83,.23,-1],[10,3,14],[-4,27,23],[6,-15,5],step),
      key(137,[0,2.4,11.3],[.71,.07,.22,.13,-1],[10,15,10],[-7,21,13],[6,-14,3],step),
      key(143,[.3,-1,10.8],[.46,.03,.04,.12,-1],[12,16,9],[-12,15,9],[6,-11,1],step),
      key(150,[.5,-1.2,12.6],[.19,.03,.22,.18,.5],[9,17,19],[-10,19,20],[6,-11,1],step),
      key(157,[0,.7,15.7],[-.13,-.11,-.21,-.12,1,1],[10,13,36],[-12,11,33],[6,-11,1],step),
      key(163,[0,-1.5,16.7],[-.24,.08,.26,.12,1,1.4],[11,2,42],[-10,7,41],[6,-11,2],step),
      key(168,[0,.7,15.2],[.01,.06,.28,.13,1],[8,11,40],[-7,15,37],[6,-12,3],step),
      key(171,[-.4,3.2,12.8],[.51,-.07,-.25,-.08,-1],[6,25,27],[-6,23,24],[6,-13,5],step),
      key(176,[-.4,3.5,11.9],[.57,-.1,-.44,-.2,-1],[5,26,19],[-6,21,17],[6,-13,5],step),
      key(182,[0,2.7,11.6],[.48,-.01,-.17,-.1,-1],[10,21,22],[-10,20,23],[6,-12,3],step),
      key(188,[0,1.3,12.7],[.34,.08,.23,.1,-1],[12,11,16],[-11,15,18],[6,-10,1],step),
      key(195,[0,.3,15.1],[.15,.07,.39,.24],[10,4,16],[-7,12,22],[5,-6,4],[-5,10,1]),
      ready(203)
    ];
  }

  // Fold the original palm fire into the actual wheel track. The grip and
  // release solve on the borrowed track's own clock. The world transform,
  // correction history and hit data continue to belong to this new cast.
  function opening(c,p,s,front,on){
    const q=s.sequence,{t}=q;
    if(t<=28 && on('kiln')){
      c.save();
      c.globalAlpha*=1-ease(t,palm,28);
      A.arts.kiln.draw(c,p,s,front,k=>k==='kiln-palm' || k==='kiln-light');
      c.restore();
    }
    if(t<shift+7 || t>=hit+38)return;
    const origin=A.direction.space(p,q).root(0);
    const sequence={...q,id:'emberwheel',t:t-shift,live:true,
      originX:q.originX??origin.x,originY:q.originY??origin.y,
      // The palm opening can already have a correction. Keep anchor zero
      // at the original contact origin when shifting the wrist history.
      corrections:q.corrections?.map(v=>({...v,at:Math.max(1,v.at-shift)})),
      detached:t>hit+1};
    const state={...s,sequence,map:q.live?s.map:null};
    const load=on('wheel'),burst=on('break');
    if(load || burst)A.arts.emberwheel.draw(c,p,state,front,k=>{
      // A committed third press drives the scattered heat into the vents.
      // The independent wheel keeps its suction and free-burning residue.
      if(k==='wheel-in' || k==='wheel-hit' || k==='wheel-field')return false;
      if(k==='wheel-wake')return load;
      return t<hit?load:burst;
    });
  }

  // A jet's foot is the exact center of its zone throughout its lifetime.
  // Each incoming coal starts at the closest preceding live eruption with
  // a clear path. A blocked center never supplies heat to a later branch.
  const sites=zones.map((_,i)=>{
    const [,at,until,along,side,r,h,bend]=vents[i];
    const distance=j=>hypot(along-zones[j].along,side-zones[j].side);
    const from=zones.map((_,j)=>j).filter(j=>zones[j].at<=at-5)
      .sort((a,b)=>distance(a)-distance(b));
    const seed=i*107+89,f=F.hash(seed),sign=f<.5?-1:1;
    const echo=i>=firstPass;
    const main=side===0 && !echo,thin=echo || !main && i%3!==0 && i%4!==3;
    return {at,until,along,side,r,h,bend,seed,f,sign,main,thin,from,echo};
  });

  function scene(p,s){
    const q=s.sequence,t=q.t,{dx=1,dy=0}=q,face=dx<0?-1:1;
    const space=A.direction.space(p,q),root=space.root(0);
    const trace=(a,b)=>q.live && s.map && A.street.trace(s,a,b,plan.contact);
    const points=sites.map(({along,side,at})=>{
      if(t<at-18)return null;
      const point={x:root.x+dx*along-dy*side,y:root.y+dy*along+dx*side};
      return trace(root,point)?null:point;
    });
    const jets=[],coals=[];
    for(let i=1;i<sites.length;i++){
      const point=points[i],site=sites[i],{x,y}=point||{};
      if(!point)continue;
      const {at,until,h,bend,seed,f,r,main,thin}=site;
      const age=t-at,spent=t-until,life=thin?20:main?33:26;
      if(spent>life+11)continue;
      if(age<0){
        if(site.echo)continue;
        const j=site.from.find(k=>points[k] && !trace(points[k],point));
        const from=j===undefined?root:points[j];
        const born=max(sites[j??0].at,at-min(17,6+hypot(x-from.x,y-from.y)*.15));
        if(t>=born)coals.push({from,x,y,born,at,seed,f});
        continue;
      }
      const rise=clamp((age+1)/(thin?5:main?9:7)),cut=ease(spent,0,life);
      // Height always projects up. Depth and forward curl turn with the
      // locked heading. A receding view opens laterally around the axis.
      const height=min(h,y-16)*(1-(1-rise)**2.35)*(.97+.04*sin(age*.24+seed));
      const drift=(dx*bend-dy*site.side*.32)*(.43+.57*rise);
      const wide=(thin?7.6+f*3:main?r*.88:r*.67)*(.58+.42*ease(age,0,4));
      const heat=1-ease(spent,0,life*.73);
      jets.push({...site,x,y,age,spent,cut,heat,wide,drift,height,life});
    }
    jets.sort((a,b)=>a.y-b.y || a.at-b.at);
    return {t,q,dx,dy,face,space,trace,jets,coals,someBody:s.someBody};
  }

  // Taper a moving centerline. The broad underside, travelling highlight
  // and razor thin lip below all use the same directional stroke.
  function stroke(c,at,size,color,opacity,n=12){
    if(opacity<.015 || size<.17)return;
    const back=[];
    let p=at(0);
    c.fillStyle=color;c.globalAlpha=clamp(opacity);c.beginPath();c.moveTo(...p);
    for(let i=1;i<=n;i++){
      const u=i/n,v=at(u),x=v[0]-p[0],y=v[1]-p[1];
      const r=size*sin(PI*u)**.62*(1-.47*u)/(hypot(x,y)||1);
      c.lineTo(v[0]-y*r,v[1]+x*r);
      back.push(v[0]+y*r,v[1]-x*r);p=v;
    }
    for(let i=back.length-2;i>=0;i-=2)c.lineTo(back[i],back[i+1]);
    c.closePath();c.fill();
  }

  function seeds(c,S){
    for(const {from,x,y,born,at,seed,f} of S.coals){
      const v=clamp((S.t-born)/(at-born)),k=ease(v,0,.22);
      const arc=u=>{
        const d=clamp(v-u*.46);
        return [mix(from.x,x,d)+sin(PI*d)*4*sin(seed+3*d),
          mix(from.y,y,d)-4*d*(1-d)*(9+18*f)-3];
      };
      stroke(c,arc,3.5,'#a62d12',k*.92);
      stroke(c,arc,1.6,'#ffac22',k);
      const [a,b]=arc(0);
      c.globalAlpha=k;c.fillStyle='#fff6ac';c.fillRect(a-1.4,b-1.4,3,3);
    }
  }

  // An open palm fans out the coals. The two-handed lift pulls the last
  // bank upward and the downstroke feeds its hottest core. Sample actual
  // grip history and let go with the body, even on a complete whiff.
  function hands(c,p,S,front){
    const {q,t,dx,dy,space}=S;
    if(q.detached || t<69 || t>=release)return;
    for(const side of [-1,1]){
      const h=A.performance.grip(p,q,side);
      if(front!==h.front)continue;
      const power=k=>max(gate(k,69,78,92,104),gate(k,105,114,128,138),
        gate(k,139,152,172,183));
      const jet=side===1?98:126;
      const from=max(69,t-15);
      F.lick(k=>{
        const r=A.projected(space.root(k)),g=A.performance.grip(r,{...q,t:k},side);
        const thrust=gate(k,jet-6,jet,jet+4,jet+10)+gate(k,164,172,175,183);
        return {x:g.x,y:g.y,k:power(k),vx:dx*(.5+thrust*1.7),vy:dy*thrust*1.5-.5,rag:.3};
      },t,{seed:129+side*9,from,to:release,life:15,beat:11,hold:.8,size:5.6,
        rise:.82,hook:5,sway:3,tear:.14,temp:1.16,cool:.94});
      const a=h.elbow,b=h.palm;
      F.rim(c,[[[a.x,a.y],[b.x,b.y],2.1]],b.x+dx*4,b.y-4,power(t),26);
    }
    const eye=A.performance.joints(p,q).head;
    F.flame(c,t,{rough:.76,clear:front?[[eye.x,eye.y,7,7,1]]:[]});
  }

  // World-space heating of the street. Keep the pool under its own jet.
  // A spent root loses this light immediately as its last gas tears free.
  function light(c,S){
    for(const j of S.jets){
      const {x,y,age,spent,r,height:h,drift,main}=j;
      const k=(1-ease(spent,0,9))*(.72+.28*ease(age,-1,3));
      if(!k)continue;
      F.light(c,x,y-2,r*2.24,r*1.64,k*(main?1.25:.94));
      F.light(c,x+drift*.35,y-h*.53,r*1.96,h*.87,k*.78);
    }
  }

  // The root is always anchored. The upper part is carried by the sloping
  // jet, including after cutoff. Use the same streamlines for its hot
  // center, cooler outer fold and fast splinters.
  function stream(j){
    const {x,y,thin,sign,drift,height:h,age,cut,wide,seed}=j;
    const phase=seed+.35*age;
    const scale=(thin?.36:1)*wide;
    return (u,bias=0)=>{
      const v=mix(cut*.93,1,u),wave=sin(11*v-phase)+.53*sin(19*v-1.36*phase);
      const roll=sin(v*PI)*sin(5*v+seed-.19*age);
      return [x+drift*v*v+sign*scale*(.26*wave*v+.31*roll)+bias,
        y-h*v-cut*16+(2.2+cut*3)*sin(9*v-phase)*v];
    };
  }

  // Paired banks lean in different directions. Behind the bright seam a
  // short, dark underplane still rises after the feet have stopped burning.
  function plume(c,j){
    const {age,spent,cut,heat,life,thin,wide,seed,f,sign,main}=j;
    if(spent>=life)return;
    const at=stream(j),phase=.46*age+seed;
    const w=wide*(1-.69*cut),opacity=1-ease(spent,life*.36,life);
    const top=thin?15:22;
    function bank(scale,center,stop,color,alpha){
      if(alpha<.02 || scale<.05)return;
      const edge=side=>{
        for(let n=0;n<=top;n++){
          const u=side>0?n/top:1-n/top,v=stop*u;
          const m=sin(PI*u);
          const fold=sin(13*u+side*2-phase)+.58*sin(25*u+side-1.42*phase);
          const bulge=(.76+.31*m+(thin?.11:.25)*fold)*(1-u**1.58)**.72;
          const d=(.64+.36*ease(u,0,.19))*(1-ease(spent,0,6)*(1-ease(u,0,.39)));
          const p=at(v,w*(center*(.7+.3*cos(7*u-phase))+side*scale*bulge*d));
          if(n || side<0)c.lineTo(...p);else c.moveTo(...p);
        }
      };
      c.globalAlpha=clamp(alpha);c.fillStyle=color;c.beginPath();
      edge(1);edge(-1);c.closePath();c.fill();
    }
    bank(1.14,.09*sign,1,'#511622',opacity*.65);
    bank(1.05,.03*sign,.98,'#b22115',opacity*(.55+.45*heat));
    bank(.86,-.02*sign,.91,'#f54a0e',opacity*(.29+.71*heat));
    bank(.62,-.08*sign,.85,'#ff8b11',opacity*heat);
    bank(.41,.015*sign,.75+.06*sin(phase),'#ffcc32',opacity*heat);
    bank(.22,.05*sign,.58+.08*sin(.73*phase),'#fff4ab',opacity*heat);
    // Overlapping packets of gas slide up the shaft. Open dark notches
    // between them and let narrow filaments outrun the broad front.
    for(let i=0;i<(thin?1:3);i++){
      const side=(i%2?1:-1)*sign,b=F.hash(i*137+seed);
      const u=(age*(.034+.011*f)+b)%1,v0=.46*u;
      const extent=min(.99-v0,.31+.45*b);
      const k=gate(u,0,.2,.72,1)*opacity;
      const curl=(v,bias)=>at(v0+extent*v,side*w*(.27+.18*b+.52*sin(v*PI)+
        .17*sin(v*8-phase)+bias+.32*v*u));
      stroke(c,v=>curl(v,.12),w*.25,'#971b13',k*.72);
      stroke(c,v=>curl(v,.01),w*.22,'#ff9411',k*heat);
      stroke(c,v=>curl(v*.83,-.08),w*.083,'#ffed68',k*heat);
    }
    if(!thin){
      // A large fold shears off, curves back toward its parent and
      // finishes separately. Reserve the widest splits for the last bank.
      for(const side of [sign]){
        const u=clamp(age/(main?33:25));
        const k=gate(u,0,.16,.65,1)*opacity;
        const base=.04+.24*u,reach=.5+.22*f;
        const x=v=>side*w*(.27+(.43+.82*f)*sin(PI*v)+v*(.11+.62*u)+.24*sin(v*8+phase*.53));
        const hook=v=>at(base+reach*v,x(v));
        stroke(c,hook,w*.64,'#bd3112',k);
        stroke(c,v=>at(base+reach*v,x(v)*.95),w*.55,'#f6500b',k);
        stroke(c,v=>at(base+reach*v,x(v)*.91),w*.23,'#ffb822',k*heat);
        stroke(c,v=>at(base+reach*v*.77,x(v*.77)*.86),w*.096,'#fff3a3',k*heat);
      }
    }
  }

  // The combustion front is broad and low. Its root moves from side
  // to side INSIDE the same footprint as fuel is swept into the shaft.
  function skirt(j,S){
    const {x,y,age,spent,r,seed,sign,thin,wide,heat}=j;
    if(spent>4)return;
    const fire=1-ease(spent,0,5),flare=1-ease(age,2,10);
    const dx=cos(.37*age+seed),dy=sin(.41*age+seed);
    const run=(a,b)=>{
      const w=S.trace(j,{x:x+r*a,y:y+r*b});
      return w?min(1,max(0,w.distance-2)/(r*hypot(a,b)||1)):1;
    };
    const size=(thin?.17:.29)*r*fire;
    for(let i=0;i<4;i++){
      const d=(i%2?1:-1)*sign,along=i<2?.66+.23*dx:.34+.2*dy;
      const side=sqrt(1-along*along),k=run(d*along,side*(i<2?1:-1));
      if(!k)continue;
      const px=x+k*d*r*along*.77,py=y+side*(i<2?1:-1)*k*r*.73;
      const h=(i<2?22:31)+wide*.79+flare*9+9*dy;
      const q=.37*age+seed+i*1.7;
      F.tongue(v=>[
        mix(px,x,v)+d*wide*sin(v*6-q)*v*.62+5*v*sin(v*7+q),
        mix(py,y,v)-h*v+3*sin(v*9+q)*v
      ],{n:10,width:v=>k*size*(.42+.65*ease(v,0,.17))*(1-v)**.83*(.93+.16*sin(v*11-q)),
        temp:.97,cool:.94,rim:.56,burnt:v=>.11+.85*v+.51*(1-heat)});
    }
    F.tongue(v=>[x+sign*wide*(.2*sin(age*.3)+v*.5*sin(8*v-age*.4)),
      y+5-v*(22+13*flare)],{n:11,width:v=>fire*r*.29*(1-v)**.75,
      temp:1.29,cool:.9,rim:.48,burnt:v=>.04+.91*v+.65*(1-fire)});
  }

  // Break the low pool into short jets. The narrow, hot threads start
  // within the disc and travel sideways before the rising gas catches them.
  function flare(c,j,S){
    const {x,y,age,spent,r,seed,sign,thin,wide,heat}=j;
    if(spent>1)return;
    for(let i=0;i<(thin?3:5);i++){
      const f=F.hash(seed+71*i),side=(i%2?1:-1)*sign;
      const cycle=(age/(9+6*f)+f)%1;
      const k=gate(cycle,0,.24,.68,1)*heat*(1-ease(spent,0,2));
      const dx=side*(.36+.39*f),dy=.19+.36*(1-f);
      const block=S.trace(j,{x:x+r*dx,y:y+r*dy});
      const reach=block?min(r,max(0,block.distance-1)/hypot(dx,dy)):r;
      const tail=.12+.24*cycle;
      const root=(u,bias)=>{
        const v=mix(tail,.76+.24*cycle,u),turn=sin(PI*v);
        return [x+dx*reach*(turn*.96+v*.24)+wide*side*(.18*sin(7*v+age*.47+i)+bias),
          y+dy*reach*turn-(7+19*f+cycle*13)*v*v+v*3*sin(v*13+i-age*.32)];
      };
      stroke(c,u=>root(u,.03),r*.18,'#be2f0c',.86*k,9);
      stroke(c,u=>root(u*.95,0),r*.11,'#ff840c',k,9);
      stroke(c,u=>root(u*.76,-.08),r*.053,'#fff07a',k,8);
    }
  }

  // Hot, narrow tips pull out of the thick rolls. A cooled crease
  // retreats up the shaft, exposing unlit gas and gaps in its wake.
  function spire(c,j){
    const {age,spent,heat,seed,wide,main,thin,sign}=j;
    if(!heat)return;
    const at=stream(j),phase=.53*age+seed,k=1-ease(spent,0,11);
    for(let i=0;i<(thin?2:4);i++){
      const n=F.hash(i*317+seed),side=(i%2?1:-1)*sign;
      const offset=.04+.17*n+ease(spent,0,13)*.47;
      const span=(1-offset)*(.56+.39*n);
      const line=(u,bias=0)=>at(offset+u*span,side*wide*(.25+.28*sin(u*6-phase*.43)+
        .21*sin(u*13-phase)+u*u*(.36+.42*n)+bias));
      stroke(c,u=>line(u,.04),wide*(thin?.34:.32),'#ff630c',heat);
      stroke(c,u=>line(u),wide*.23,'#ffb817',heat);
      stroke(c,u=>line(u*.83,-.06),wide*.089,'#ffed86',heat);
    }
    if(main || thin){
      const v=(age*.06+F.hash(seed*3))%1;
      const edge=u=>at(.09+u*(.67+.24*v),wide*(.14*sin(u*9-phase*.6)-.16));
      stroke(c,edge,(thin?2:5)*k,'#ffdd3a',heat);
      stroke(c,edge,(thin?1.1:2.1)*k,'#ffffcc',heat);
    }
  }

  // Five planted pressure sources. Each bends a separate lifted sheet
  // backward into the cooling wake. The first folds are short. The last
  // pair open high and low, with the farthest one breaking forward.
  function crowns(c,S,front){
    const {dx,dy,face}=S;
    for(const j of S.jets){
      if(!j.main || j.age<1 || j.spent>=31)continue;
      const {age,spent,x,y,seed}=j;
      c.globalAlpha=1;
      const last=j.along===361,big=j.along===324;
      const strength=big?1:last?.76:j.along/348;
      const power=gate(age,1,6,j.until-j.at+2,j.until-j.at+30);
      const fade=1-ease(spent,0,22);
      const stretch=ease(age,2,big?19:14);
      const length=(big?238:last?46:27+j.along*.41)*stretch;
      const height=min(y*.86,(last || big?153:j.h*1.07))*(.33+.67*ease(age,1,10));
      const pitch=dx*.68+face*.32,twist=(big?.28:last?.19:.23)*height;
      const peel=ease(spent,1,26),phase=age*.23+seed;
      function at(u,row){
        const v=mix(peel*.66,1,u),s=sin(v*PI);
        const cross=sin(7*v-.77*phase+row*2.4);
        const lobe=sin(13*v-phase+.72*row);
        const d=length*(v*(.51+.49*v)+.095*cross*s);
        const crest=height*(.04+.84*v+.24*s+.08*sin(10*v-phase)*s);
        const ridge=twist*row*(.33+1.03*v)*(.85+.21*sin(8*v-.37*phase));
        const billow=(.57*cross+.43*lobe)*strength*s;
        const run=last?length*(.91*v-.24*s+.13*cross*s):length*.09*s-d;
        const vx=x+pitch*run-(dy*.7+face*.31)*ridge+14*billow*face;
        const vy=y-crest+ridge+.21*dy*run+17*billow-6*peel;
        return [vx,vy<36?11+25*Math.exp((vy-36)/25):vy];
      }
      // Keep the crest behind a fighter crossing its path. The live
      // direction pass includes bystanders as well as confirmed contacts.
      const behind=last || S.someBody?.((px,py)=>{
        for(let i=0;i<=8;i++){
          const [a,b]=at(i/8,0);
          if(hypot(px-a,py-18-b)<19+twist*(.57+.15*i))return true;
        }
        return false;
      });
      if(front===!!behind)continue;
      const base=at(0,0),tip=at(1,0);
      const hot=at(.36,0);
      F.light(c,...hot,107*strength,88*strength,power*fade);
      function tint(a,b,d){
        const color=c.createLinearGradient(...base,...tip);
        color.addColorStop(0,a);color.addColorStop(.64,b);color.addColorStop(1,d);
        return color;
      }
      const under=tint('#b22611','#ae1f15','#421629');
      const red=tint('#ff7213','#ea4810','#811c16');
      const glow=tint('#ffc92c','#ff9011','#e0500e');
      const white=tint('#fff8b0','#ffe66c','#ff9c12');
      // The lifted gas folds back over earlier sites. Keep the hot
      // flank on the outside. Each new seam advances through an older one.
      for(let i=-2;i<=2;i++){
        const f=F.hash(i*113+seed);
        const k=.5+.44*f+.15*sin(i+.83*phase);
        stroke(c,u=>at(u*k,i*.34+.14*sin(u*9-phase)),strength*(24+15*f),
          i%2?red:under,power*(.83-.28*peel),25);
      }
      for(let i=0;i<13;i++){
        const f=F.hash(seed+67*i),row=(i-6)*.183;
        const reach=.53+.48*f+.066*sin(.57*phase+3*i);
        const line=(u,d)=>at(u*reach,row+d+.1*sin(u*11-phase+.91*i)+.13*sin(7*u+i));
        const w=(6+12*f)*power*strength;
        stroke(c,u=>line(u,.053),w,red,power,25);
        stroke(c,u=>line(.96*u,0),w*.73,glow,power*(.34+.66*fade),24);
        stroke(c,u=>line(.84*u,-.073),w*.42,white,power*fade*(1-i*.054),23);
        if(i%2){
          const phase2=(age*.044+f)%1,pulse=sin(PI*phase2);
          stroke(c,u=>line(phase2*.42+.45*u,-.025),w*.17,'#fffbc7',power*fade*pulse,18);
        }
      }
      for(let i=0;i<16;i++){
        const f=F.hash(seed+43*i),start=.08+.38*f,end=.48+.54*F.hash(seed+27*i);
        const strokeAt=u=>at(mix(start,end,u),(i-8)*.17+.08*sin(u*5+phase));
        stroke(c,v=>at(mix(start,end,v),(i-8)*.17+.08*sin(v*5+phase)+.07),1.1+2*f,'#b3290e',power*.56,16);
        stroke(c,strokeAt,.65+1.2*f,i%3?'#fff096':'#ff9e21',power*fade,18);
      }
      // Shredded ends keep the sweep alive beyond the thick core.
      for(let i=0;i<21;i++){
        const f=F.hash(170*i+seed),q=F.hash(291*i+seed);
        const age0=(age*.037+f)%1;
        const v=min(1.03,.27+.74*age0);
        const [a,b]=at(v,(q-.5)*2.67);
        c.globalAlpha=power*sin(PI*age0)*.97;
        c.strokeStyle=q>.37?'#ffe374':'#ff7624';
        c.lineWidth=.6+1.23*f;c.beginPath();
        c.moveTo(a,b);c.lineTo(a+pitch*(2+11*strength*f),b+4-5*q);c.stroke();
      }
    }
  }

  // Hot fragments leave each newly lit site. A short, faster fallout
  // defines the strike, followed by cooler chips rising on the updraft.
  function sparks(c,S){
    for(const j of S.jets){
      const {age,seed,main,thin,sign,x,y,r,h,drift}=j;
      for(let i=0;i<(main?19:thin?6:10);i++){
        const f=F.hash(seed+i*73),n=F.hash(seed+i*53+8),side=(i%2?1:-1)*sign;
        const u=(age-i%7)/(21+22*n);
        if(u<=0 || u>=1)continue;
        const speed=.84+.31*f;
        const height=min(y-7,h*speed);
        const px=x+side*r*(.4+1.75*f)*u+drift*u*.75+5*sin(6*u+seed)*u;
        const py=y-height*4*u*(1-u)-r*sin(PI*u)*.19;
        const w=1-ease(u,.46,1);
        c.globalAlpha=w;c.lineWidth=.66+1.18*f;
        c.strokeStyle=u<.29?'#fffab9':u<.6?'#ffb024':'#e54812';
        c.beginPath();c.moveTo(px,py);
        c.lineTo(px-side*2.7,py+(1-2*u)*8*speed);c.stroke();
      }
    }
  }

  // World evidence is per blow. A removed, shielded or missed actor
  // contributes no launch flare. Rehearsal has one known axial dummy.
  function struck(c,s,S,front){
    const hits=S.q.live?S.q.hits||[]:strikes.map(({at})=>({at,targetId:s.targets[0]?.id}));
    if(!hits.length)return;
    for(const h of hits){
      const age=S.t-h.at;
      if(age<0 || age>=20)continue;
      const target=s.targets.find(t=>t.id===h.targetId);
      if(!target || target.tags?.['tag:invulnerable'])continue;
      const p=A.projected(target),x=p.x,y=p.y-p.z;
      const heat=1-ease(age,3,20);
      if(front)F.tint(c,x,y-17,14,22,.75*heat);
      for(const side of [-1,1]){
        const width=front?2.7:5.9;
        F.tongue(v=>[x+side*(6+3*sin(v*8-age*.49))-S.dx*v*9,
          y-6-(front?15:29)*v-age*.6-S.dy*v*9],
          {n:12,width:v=>width*heat*(1-v)**.78,temp:1.27,cool:.91,
            burnt:v=>.06+.67*v+.61*(1-heat),rim:.42});
      }
    }
    F.flame(c,S.t,{rough:.83});
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(t<3 || t>=end)return;
    if(on('kiln') || on('wheel') || on('break'))opening(c,p,s,front,on);
    if(t<69)return;
    const S=scene(p,s);
    c.save();
    if(!front){
      if(on('light'))light(c,S);
      if(on('seed'))seeds(c,S);
      c.globalAlpha=1;
      if(on('root')){
        for(const j of S.jets)skirt(j,S);
        F.flame(c,t,{rough:1.21});
      }
      for(const j of S.jets){
        if(on('surge'))plume(c,j);
        if(on('fold'))spire(c,j);
        if(on('root'))flare(c,j,S);
      }
    }

    c.restore();
    if(on('crown')){c.save();crowns(c,S,front);c.restore();}
    c.save();
    if(on('drive'))hands(c,p,S,front);
    if(t>=hit && on('contact'))struck(c,s,S,front);
    if(front && on('ash'))sparks(c,S);
    c.restore();
  }

  A.arts.sunfall={
    id,title,element:plan.element,tier:plan.tier,kind:'combo',ready:1798403000013,
    source:'Arena/samples/sunfall.js',plan,study,poses,react,draw,drawLive:draw,
    inputSources:[
      {key:1,ability:'kiln',detail:'合掌蓄起一股炉火'},
      {key:2,ability:'emberwheel',detail:'把掌火带上半空，凝成赤轮'},
      {key:3,ability:'geyser',detail:'把坠轮炸开的火种送进地面，催出成排地火'}
    ],
    idea:'掌焰随跃势卷成一轮烈日。甩臂砸落，碎火扎进长街，先后冲起四重焰浪。两掌推尽，最远处的火柱一齐冲天。',
    scale:'五阶 · 起手定向。接地火连涌，放弃聚敌，换取从近到远的连片喷发。少按最后一键，赤焰坠轮照常聚敌震散。',
    poseNote:'借轰炉掌的沉肩和赤焰坠轮的提膝抛掷。落稳后反手撒焰，跨步推火，双掌上提再猛压，最后一重喷发后立刻松手。',
    layers:[
      {id:'surge',name:'地火逐浪',at:177},{id:'kiln',name:'掌心炉火',at:14},
      {id:'wheel',name:'提膝掷轮',at:49},{id:'break',name:'坠日崩火',at:76},
      {id:'drive',name:'翻掌催焰',at:159},{id:'seed',name:'飞火落种',at:88},
      {id:'root',name:'根火迸开',at:117},{id:'fold',name:'翻金吐焰',at:145},
      {id:'contact',name:'着身翻火',at:137},{id:'crown',name:'卷天金潮',at:177},{id:'ash',name:'火屑飞散',at:177},
      {id:'light',name:'炽光映街',at:167}
    ]
  };
})();
