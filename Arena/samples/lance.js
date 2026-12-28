/* E-01 / K2. One drop of metal, drawn out and let go.
   Metal here is not a finished tool. It wells up as a mirror-bright drop,
   is drawn long, twists itself tight and leaves as one point. Nothing on
   screen is a flat plate, nothing is grey, and no two threads are the same.

   Studied frame by frame for this version
   https://github.com/ricocc/lol-vfx-style-guide  (Riot's 2017 VFX guide,
   its stills and clips). The brightest value sits at the head and falls away
   into saturated colour. Build-up is slow, the main beat is about 0.15 s,
   and what lingers is small and dim.
   https://80.lv/articles/constructing-vfx-worthy-of-league-of-legends
   Kevin Leroy. Hot point on the hit box, glow over a dark backing, and a
   trail made of several slack threads around one straight core.
   https://github.com/paper-design/shaders  (liquid-metal.ts). Why polished
   metal reads as polished: a thin light band, a dark band with a fine light
   sliver inside, then one wide ramp, with a slight colour split at the step.
   https://tips.clip-studio.com/en-us/articles/2018  falynevarger, chrome.
   The dark horizon starts hard and ends soft, a crisp bounce light sits low.

   Own answer: pearl, champagne gold, rose copper and plum, against a blue
   street. A sliver of sea green marks the colour split. */
(() => {
  'use strict';
  const A=globalThis.Arena, title='错金穿阵锥', TAU=Math.PI*2;
  const clamp=x=>x>0?x<1?x:1:0;
  const mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}

  // Keydown fixes the lane (neutral uses facing). Practice tests every
  // overlapping body once at t36..40. The small recoil yields at 41, leaving
  // both the spent metal and the idle pose skippable.
  const plan={id:'lance',element:'E-01',tier:2,path:['lance'],delivery:'strike',aim:'manual',
    contact:{strike:'bolt',at:36},commit:30,release:41,tail:78,stops:[],focusAfter:null};
  const study={
    join:plan.commit,contact:plan.contact.at,strike:plan.contact.strike,peak:37,hold:3,fade:52,
    recoverAt:plan.release,end:plan.tail,tint:'#ff9a68',
    inputs:[[1,title,0]],beats:[[0,'错步开掌'],[4,'虚空沁出一滴'],[11,'流金牵长'],[21,'三股绞锋'],
      [30,'送掌离手'],[36,'一线穿阵'],[41,'卸劲收肘'],[50,'金丝散尽'],[67,'碎珠落地'],[78,'余光尽']],
    x:[[0,346],[20,344],[26,344],[30,347,1.2],[34,352],[78,352]],z:[[0,0],[78,0]],
    response:{span:15,push:11,lift:0,hang:0},dust:[]
  };
  // BODY-001. The lead palm sights under the point without touching it. The
  // rear palm winds to the ribs, then shoves the air behind the root.
  function poses({key,ready}){
    return [
      ready(0),
      key(5,[.4,-.7,15.6],[.18,.06,.32,.23,-.4],[8.6,7,20],[-5,13,25],[5,-5.7,1],[-5,6.3,1]),
      key(9,[1,-1.5,14.3],[.24,.09,.5,.3,-.6],[8,4,18],[-4,17,26],[5,-5.1,1],[-5,8.8,3]),
      key(15,[1,-2,12.8],[.22,.12,.78,.41,-.5],[9,-1,17],[-3,20,26],[5,-4.3,1],[-5,16,3.3]),
      key(21,[1,-2,12.2],[.26,.14,.98,.5,-.7],[9,-5,17],[-4,20.5,25],[5,-4,1],[-5,18,1]),
      key(25,[.6,-1.7,11.7],[.34,.12,.86,.24,-1],[8,-3,18],[-5,19.5,24],[5,-4,1],[-5,18,1]),
      key(28,[0,0,12.2],[.41,.05,.4,-.16,-1.5],[5,7,20.5],[-7,15,23],[5,-4.6,1],[-5,17.4,1]),
      key(30,[0,1.2,12.8],[.42,-.03,-.16,-.41,-1.4],[2.7,16,21.8],[-9,9,22],[5,-7,2],[-5,15,1]),
      key(33,[0,2.1,13.5],[.47,-.09,-.8,-.57,-2],[1,26,22],[-8,-3,21],[5,-11.6,3.8],[-5,10.6,1]),
      key(36,[0,2.7,13.1],[.51,-.08,-.91,-.53,-2],[.8,27,21.5],[-7,-5,20],[5,-12,4.4],[-5,10,1]),
      key(41,[0,1.9,12.2],[.46,-.04,-.62,-.32,-1.4],[4,21.6,19.5],[-8,1,21],[5,-12,3],[-5,10,1]),
      key(48,[.4,0,14.1],[.25,.04,-.12,.03,-.8],[8,11,18],[-7,8,23],[5,-8,3],[-5,10,1]),
      key(56,[0,0,16],[.12,.01,.17,.14],[8,5,19],[-6,11,24],[5,-6,1],[-5,7,2.4]),
      ready(62)
    ];
  }

  // LOCAL FRAMES. `at(u,v)` runs u along the heading. Positive v is the side
  // that faces the ground, so light always comes from above on any heading.
  function axes([x,y],dx,dy,side=1){
    return (u,v=0)=>[x+u*dx-v*dy*side,y+u*dy+v*dx*side];
  }
  // Stable scatter. The same index gives the same value on every redraw.
  const noise=(i,k=0)=>{const v=Math.sin(i*127.1+k*311.7+13.7)*43758.5453;return v-Math.floor(v);};
  const parsed=new Map();
  function rgb(hex){
    let v=parsed.get(hex);
    if(!v)parsed.set(hex,v=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
    return v;
  }
  const blend=(a,b,u,alpha=1)=>{const p=rgb(a),q=rgb(b),k=clamp(u);return 'rgba('+p.map((v,i)=>Math.round(mix(v,q[i],k))).join()+','+clamp(alpha)+')';};
  function shape(c,points,style){
    if(points.length<3)return;
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fillStyle=style;c.fill();
  }
  function ramp(c,p,q,stops){
    const g=c.createLinearGradient(...p,...q);
    for(const [o,color] of stops)g.addColorStop(clamp(o),color);
    return g;
  }
  // Every glow is added to the scene, never laid over it as a milky disc.
  function light(c,[x,y],w,h,power,color='#ffa83c',turn=0){
    if(power<=0||w<=0||h<=0)return;
    c.save();c.globalCompositeOperation='lighter';
    c.translate(x,y);if(turn)c.rotate(turn);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,blend(color,color,0,power));g.addColorStop(.3,blend(color,color,0,power*.46));
    g.addColorStop(.62,blend(color,color,0,power*.12));g.addColorStop(1,blend(color,color,0,0));
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }

  // THE MATERIAL. Ten stops from the sky side to the ground side. The order
  // is what makes it metal: light, one warm slope, a hard step into plum,
  // copper, then a bounce light and a warm edge.
  const tones={
    gold: ['#fff2cf','#ffffff','#ffe9ae','#ffc552','#dd7f28','#a5452e','#cc6c2b','#ffb440','#ffe9b4','#f2954c'],
    pearl:['#ffffff','#ffffff','#fff4d9','#ffe2a8','#efae66','#c06a4e','#e09a62','#ffd99c','#ffffff','#f9c58c'],
    rose: ['#ffecd6','#fff9ef','#ffc893','#fb8f50','#cd4e44','#8a2b4c','#c44d50','#ffa066','#ffe3c2','#e06a52']
  };
  const ink='#24102e',split='#8ff2e4';
  const chrome=(c,p,q,tone,shift=0)=>ramp(c,p,q,[[0,tone[0]],[.13+shift,tone[1]],[.33+shift,tone[2]],[.46+shift,tone[3]],
    [.485+shift,tone[4]],[.6+shift,tone[5]],[.71+shift,tone[6]],[.84,tone[7]],[.93,tone[8]],[1,tone[9]]]);

  // A frame along any bent line. Points run from the tail to the head.
  function spineOf(list){
    const n=list.length-1,a=list[0],b=list[n],sign=b[0]-a[0]<-.02*Math.hypot(b[0]-a[0],b[1]-a[1])?-1:1;
    return list.map(([x,y],i)=>{
      const p=list[Math.max(0,i-1)],q=list[Math.min(n,i+1)],d=Math.hypot(q[0]-p[0],q[1]-p[1])||1;
      return {x,y,u:i/n,nx:-(q[1]-p[1])/d*sign,ny:(q[0]-p[0])/d*sign};
    });
  }
  const strip=(line,lo,hi)=>{
    const near=[],back=[];
    for(const k of line){const a=lo(k.u),b=hi(k.u);near.push([k.x+k.nx*a,k.y+k.ny*a]);back.push([k.x+k.nx*b,k.y+k.ny*b]);}
    return near.concat(back.reverse());
  };
  // A soft thread. Three widths of one colour stand in for a blur.
  function thread(c,list,width,color,alpha=1,{glow=0,hot='#fffaf0',taper=u=>Math.sin(Math.PI*u)**.7}={}){
    if(alpha<=0||list.length<3)return;
    const line=spineOf(list),band=k=>strip(line,u=>-width*k*taper(u),u=>width*k*taper(u));
    const run=(c1,c2,a)=>ramp(c,list[0],list.at(-1),[[0,blend(c1,c1,0,0)],[.35,blend(c1,c1,0,a*.7)],[1,blend(c2,c2,0,a)]]);
    c.save();c.globalAlpha*=clamp(alpha);
    if(glow>0){
      c.save();c.globalCompositeOperation='lighter';
      const soft=k=>strip(line,u=>-width*k*Math.sin(Math.PI*u),u=>width*k*Math.sin(Math.PI*u));
      shape(c,soft(4.4),run('#ff7a34','#ff7a34',.06*glow));shape(c,soft(2.7),run('#ff7a34',color,.12*glow));c.restore();
    }
    shape(c,band(1),run(color,color,1));shape(c,band(.42),run(hot,hot,1));
    c.restore();
  }

  // A place on the tone from the sky side (0) to the ground side (1). The
  // hard step at the horizon is kept, because that step is the polish.
  const marksOf=[0,.13,.33,.46,.485,.6,.71,.84,.93,1];
  function sheen(tone,s,dark=0,alpha=1){
    const k=tones[tone],v=clamp(s);let i=1;
    while(i<9&&v>marksOf[i])i++;
    const u=(v-marksOf[i-1])/(marksOf[i]-marksOf[i-1]),p=rgb(k[i-1]),q=rgb(k[i]),d=rgb('#8f3626');
    return 'rgba('+p.map((a,n)=>Math.round(mix(mix(a,q[n],u),d[n],dark))).join()+','+clamp(alpha)+')';
  }

  // SILK. A thin mirror ribbon that turns about its own line. Its width and
  // its colour both come from the turn, so light runs along it by itself.
  // `side` keeps only the turns that face us (1) or face away (-1).
  function silk(c,list,{w,roll,tone='gold',alpha=1,side=0,edge=.55,shine=.9,fade=0}){
    if(alpha<=0||list.length<3)return;
    const line=spineOf(list),n=line.length-1,at=line.map(k=>{
      const a=roll(k.u),face=Math.cos(a);
      return {k,a,face,h:Math.max(0,w(k.u))*(.24+.76*Math.abs(face))};
    });
    const facing=i=>at[i].face+at[i+1].face>=0?1:-1,runs=[];
    for(let i=0;i<n;i++){
      const f=facing(i),last=runs.at(-1);
      if(last&&last.f===f&&last.b===i)last.b=i+1;else runs.push({a:i,b:i+1,f});
    }
    const row=(a,b,lo,hi)=>{
      const near=[],back=[];
      for(let i=a;i<=b;i++){const {k}=at[i],p=lo(at[i]),q=hi(at[i]);near.push([k.x+k.nx*p,k.y+k.ny*p]);back.push([k.x+k.nx*q,k.y+k.ny*q]);}
      return near.concat(back.reverse());
    };
    c.save();c.globalAlpha*=clamp(alpha);
    for(const {a,b,f} of runs){
      if(side&&f!==side)continue;
      const p=line[a],q=line[b],dx=q.x-p.x,dy=q.y-p.y,d=dx*dx+dy*dy;
      if(d<.2)continue;
      if(edge>0)shape(c,row(a,b,v=>v.h>.15?-v.h-edge:0,v=>v.h>.15?v.h+edge:0),fade?blend(ink,ink,0,.6):ink);
      // One smooth gradient per visible turn, sampled where the ribbon is.
      const g=c.createLinearGradient(p.x,p.y,q.x,q.y);let seen=-1;
      for(let i=a;i<=b;i++){
        const o=clamp(((at[i].k.x-p.x)*dx+(at[i].k.y-p.y)*dy)/d);
        if(o<seen)continue;
        seen=o;g.addColorStop(o,sheen(tone,.5+.5*Math.sin(at[i].a),f<0?.55:0,fade?clamp(at[i].k.u*fade):1));
      }
      shape(c,row(a,b,v=>-v.h,v=>v.h),g);
      if(f>0&&shine>0){
        c.save();c.globalAlpha*=shine;
        shape(c,row(a,b,v=>-v.h,v=>-v.h*mix(1,.5,clamp(v.face*1.3))),'#fffaf0');c.restore();
      }
    }
    c.restore();
  }

  // A loose bead: a gold pearl at rest, a tear when it moves. The horizon
  // bends round it, which is why it never looks like a striped ball.
  function bead(c,[x,y],r,stretch,angle,tone='gold',alpha=1){
    if(alpha<=0||r<=.15)return;
    const k=tones[tone],cs=Math.cos(angle),sn=Math.sin(angle),pull=clamp(stretch),ring=pad=>Array.from({length:16},(_,i)=>{
      const a=TAU*i/16,q=Math.cos(a),p=Math.sin(a),u=q*(r+pad)*(q<0?1+stretch*2.3:1),v=p*(r+pad)*(q<0?1+.55*pull*q:1)*(1-.16*pull);
      return [x+u*cs-v*sn,y+u*sn+v*cs];
    });
    const g=c.createRadialGradient(x-r*.3,y-r*.42,r*.05,x-r*.08,y-r*.1,r*(1.12+.9*pull));
    [[0,'#ffffff'],[.16,k[1]],[.34,k[2]],[.56,k[3]],[.72,k[6]],[.84,k[4]],[.93,k[7]],[1,k[8]]].forEach(([o,color])=>g.addColorStop(o,color));
    c.save();c.globalAlpha*=clamp(alpha);
    if(r>1.3)shape(c,ring(.45),ink);shape(c,ring(0),g);
    if(r>2.2){c.beginPath();c.ellipse(x-r*.34,y-r*.44,r*.26,r*.15,-.6,0,TAU);c.fillStyle='#ffffff';c.fill();}
    c.restore();
  }

  // THE COMET. One hard needle and a few ribbons that wind loosely round it
  // and stream away behind. The gaps between them are part of the drawing.
  // `path(u)` is the centre line: 1 at the tip, 0 at the root, below 0 behind.
  function comet(c,path,{w,amp,spin,turns=1.2,strands,draw=1,cut=0,heat=0,alpha=1,needle=1,slack=1,bare=.14,shine=.8}){
    if(draw<=.02||alpha<=0||cut>=1)return;
    const open=ease(draw,.1,.9);
    c.save();c.globalAlpha*=clamp(alpha);
    const slim=w*needle;
    const ribbons=strands.map((k,j)=>{
      const end=1+k.tail*open,list=[],rolls=[],n=38;
      for(let i=0;i<=n;i++){
        const x=mix(end,bare,i/n),u=1-x,[px,py]=path(u),[qx,qy]=path(u+.02),d=Math.hypot(qx-px,qy-py)||1;
        // Close to the needle in front, wide open behind, drawn in at the end.
        const roll=TAU*(turns*x*(1+.16*(j-1))+j/strands.length-spin+(k.phase||0)),far=Math.max(0,x-.8);
        const wide=slim*.95*ease(x,bare*.6,bare+.2)+amp*(k.amp??1)*ease(x,bare+.16,1)*open*(1-.34*ease(x,1.05,1.6));
        const side=qx-px<-.02*d?-1:1,v=wide*Math.sin(roll)+slack*far*far*10*Math.sin(roll*.45+j*2.1);
        list.push([px-(qy-py)/d*side*v,py+(qx-px)/d*side*v]);rolls.push(roll);
      }
      const roll=u=>{const m=u*n,i=Math.min(n-1,Math.floor(m));return mix(rolls[i],rolls[i+1],m-i);};
      const from=clamp((cut-(1-end))/(1-bare-(1-end)));
      return {k,list,roll,w:u=>u<=from?0:w*(k.w??1)*Math.sin(Math.PI*clamp(.02+.98*u)**1.15)**.8*Math.min(1,(u-from)*7)};
    });
    for(const r of ribbons)silk(c,r.list,{w:r.w,roll:r.roll,tone:r.k.tone,side:-1,edge:.5});
    if(needle>0&&draw>.16){
      // Hard, slim and nearly white: the one sharp thing in the picture.
      const from=Math.max(cut,.1),line=spineOf(Array.from({length:18},(_,i)=>path(mix(from,1,i/17)))),half=slim*ease(draw,.15,.8),rim=.8*ease(draw,.2,.6);
      const fat=u=>half*Math.sin(Math.PI*(.02+.98*u)**.72)**.85*(u>=1?0:1),a=path(from),b=path(1);
      shape(c,strip(line,u=>-fat(u)-rim,u=>fat(u)+rim),ink);
      shape(c,strip(line,u=>-fat(u),fat),ramp(c,a,b,[[0,'#f08a3c'],[.3,'#ffcf7a'],[.62,'#fff1cf'],[1,'#ffffff']]));
      shape(c,strip(line,u=>fat(u)*.12,u=>fat(u)*.62),ramp(c,a,b,[[0,'#6a2048'],[.45,'#a33a44'],[.8,'#f2a35a'],[1,'#ffffff']]));
      shape(c,strip(line,()=>0,u=>fat(u)*.14),ramp(c,a,b,[[0,'rgba(143,242,228,0)'],[.35,split],[.8,'#ffffff'],[1,'#ffffff']]));
      shape(c,strip(line,u=>-fat(u),u=>-fat(u)*.34),'#ffffff');
    }
    for(const r of ribbons)silk(c,r.list,{w:r.w,roll:r.roll,tone:r.k.tone,side:1,edge:.5,shine});
    c.restore();
    if(heat>0){
      const b=path(1),a=path(.7),m=path(.45),turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
      light(c,m,w*13,w*5.4,.34*heat*alpha,'#ff8f3e',turn);light(c,path(.88),w*8,w*3.6,.5*heat*alpha,'#ffc274',turn);light(c,b,w*4.2,w*3.4,.85*heat*alpha,'#fff0d4',turn);
    }
  }

  // Query the actual street occluders along the committed centerline.
  function reach(s,root,dx,dy,full){
    if(!s.sequence.live||!s.map)return full;
    const {bounds:b}=s.map;
    const clear=u=>{
      const x=root.x+dx*u,y=root.y+dy*u;
      return x>=b.x&&y>=b.y&&x<=b.x+b.w&&y<=b.y+b.h&&!A.street.blocked(s,root,{x,y});
    };
    if(clear(full))return full;
    let a=0,bound=full;
    for(let i=0;i<9;i++){
      const mid=(a+bound)*.5;
      if(clear(mid))a=mid;else bound=mid;
    }
    return a;
  }

  // Hover, draw back, fly. The tip lies on the end of the native lane at
  // first contact and stays inside it for the five ticks that can hit.
  const body=66,girth=2.9,swing=9.6,fullReach=()=>A.outcomeById(study.strike).hit.reach;
  const strands=[{tone:'gold',tail:.34,w:1.15,amp:1},{tone:'pearl',tail:.62,w:.8,amp:.72,phase:.06},{tone:'rose',tail:.5,w:.92,amp:1.12,phase:-.08}];
  function heel(t,full){
    const hang=14-9*ease(t,20,29);
    if(t<=30)return hang;
    const u=clamp((t-30)/6);
    return mix(5,full-body,u**1.35)+5*ease(t,37,47);
  }
  const height=t=>32-11*ease(t,16,30)+1.2*Math.sin(t*.3)*(1-ease(t,14,24));
  // Turns of the strands. Slow while it is drawn, tight and fast in flight.
  const spinAt=t=>.012*t+.5*ease(t,12,30)+.075*Math.max(0,t-29);
  function frame(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const root=space.root(Math.min(t,study.contact)),sign=dx<0?-1:1;
    const full=fullReach(),limit=reach(s,root,dx,dy,full);
    const back=heel(t,full),h=height(t),turn=Math.atan2(dy,dx);
    const line=axes([root.x,root.y-h],dx,dy,sign),deck=axes([root.x,root.y],dx,dy,sign);
    return {q,t,dx,dy,sign,root,full,limit,back,h,line,deck,turn,pin:(u,v=0)=>line(back+u,v)};
  }

  // Fine threads are spun into the drop from all sides, each on its own arc.
  const well=(f)=>f.pin(.42*body);
  function gather(c,f){
    const {t}=f;
    if(t<3||t>=28)return;
    const [x,y]=well(f);
    light(c,[x,y],30*ease(t,3,12),24*ease(t,3,12),.5*ease(t,3,10)*(1-ease(t,20,28)),'#ff9444');
    for(let i=0;i<8;i++){
      const born=1.5+1.65*i,life=13+4*noise(i),u=(t-born)/life;
      if(u<=0||u>=1)continue;
      const a0=TAU*(i*.382+.1),r0=30+17*noise(i,1),sweep=(i%3?1:-1)*(1.9+.9*noise(i,2)),list=[];
      for(let k=0;k<=14;k++){
        const w=clamp(u*1.55-.55*(1-k/14)),r=r0*(1-w)**1.25,a=a0+sweep*w;
        list.push([x+Math.cos(a)*r,y+Math.sin(a)*r*.8]);
      }
      thread(c,list,.6+.35*noise(i,3),['#ffb340','#ff8a5c','#ffe0a8'][i%3],Math.sin(Math.PI*u)**.5,{glow:1.2});
    }
  }
  function steel(c,f,on){
    const {t,pin}=f;
    if(t<3||t>=54)return;
    // The drop swells, trembles once and is pulled out of its own shape.
    const drawn=ease(t,11,25),round=1-ease(t,11,20),cut=ease(t,41,55),heat=.3*ease(t,14,28)+.7*ease(t,28,33);
    if(on('lance-flash'))gather(c,f);
    if(on('lance-iron')){
      if(round>0){
        const r=6.4*ease(t,3,11)*(1+.07*Math.sin(t*1.3))*mix(.12,1,round);
        bead(c,well(f),r,2.6*(1-round),f.turn);
      }
      const middle=.42,scale=mix(.34,1,drawn);
      comet(c,u=>pin(body*(middle+(u-middle)*scale)),{w:girth*ease(t,11,20),amp:swing*(1-.36*ease(t,29,35)),spin:spinAt(t),turns:mix(1.5,.82,drawn),strands,needle:1.12,
        draw:drawn,cut,heat:heat*(1-ease(t,42,52)),slack:1-.75*ease(t,30,35)+1.9*ease(t,39,52),alpha:1-ease(t,46,54)});
    }
    if(on('lance-flash')){
      // The light gathers in the tip once. That is the go signal.
      const k=ease(t,25,29.5)*(1-ease(t,30,34));
      if(k>0)star(c,pin(body),f.turn,.85*k);
    }
  }
  // A lens of light with four soft arms of unequal length.
  function star(c,at,turn,size){
    if(size<=0)return;
    light(c,at,24*size,24*size,.55,'#ff9d4a');light(c,at,11*size,11*size,.9,'#fff1d6');
    light(c,at,30*size,2.6*size,.95,'#fff6e4',turn+.12);light(c,at,2.3*size,17*size,.85,'#ffe3b4',turn+.12);
    light(c,at,13*size,1.7*size,.6,split,turn+.85);
  }

  // One straight core and four slack threads. The threads start on the
  // strands, bow outward by different amounts and settle at different times.
  function wake(c,f){
    const {t,line,back,turn}=f;
    if(t<=30||t>=60)return;
    const to=back+12,from=mix(4,to-6,ease(t,35,52)),span=to-from;
    if(span<3)return;
    // The body erodes from the root at 41. Its trail closes to a point then.
    const on=ease(t,30,33),fade=1-ease(t,38,48),close=mix(40,3,ease(t,37,42)),shut=u=>Math.min(1,(1-u)*close),mid=line(mix(from,to,.6));
    const thin=clamp(span/46);
    light(c,mid,span*.62,15*thin,.42*on*fade,'#ff8b45',turn);light(c,mid,span*.56,5.5*thin,.5*on*fade,'#ffd9a0',turn);
    thread(c,Array.from({length:12},(_,i)=>line(mix(from,to,i/11))),2.5*fade,'#ffb648',on*fade,{glow:1,taper:u=>u**.8*shut(u)});
    for(let j=0;j<4;j++){
      const late=1-ease(t,38+1.5*j,47+1.5*j);
      if(late<=0)continue;
      const side=j%2?1:-1,bow=(4+3.1*j)*(.45+.75*ease(t,31,48))*clamp(span/70),start=mix(from*.7+4*j,to-12,ease(t,37+2*j,57)),list=[];
      for(let i=0;i<=15;i++){
        const w=i/15,v=side*bow*Math.sin(Math.PI*w**.8)+2.6*clamp(span/70)*Math.sin(TAU*(w*1.35+j*.27)-t*.16)*Math.sin(Math.PI*w);
        list.push(line(mix(start,to,w),v));
      }
      thread(c,list,1.35-.14*j,['#ffd27a','#ff8f62','#fff0cc','#ff6f7c'][j],on*late*.95,{glow:.7,hot:j===3?'#ffd2c0':'#fffaf0'});
    }
  }
  // The push behind the root is light only. The body itself shows the speed.
  function snap(c,f){
    const {t,line}=f,age=t-30;
    if(age<0||age>=10)return;
    const o=ease(age,0,7),k=1-ease(age,1,10);
    light(c,line(4+15*o),13+9*o,24*(.5+.5*o),.7*k,'#ff9a50',f.turn);light(c,line(8+18*o),20,6,.6*k,'#ffe6c0',f.turn);
  }

  function floor(c,f){
    const {t,deck,back,h,turn}=f;
    if(t<6||t>=54)return;
    const a=ease(t,6,20)*(1-ease(t,42,54)),near=.6+.5*(33-h)/12,k=.5+.9*ease(t,28,33)*(1-ease(t,38,50));
    const pts=Array.from({length:12},(_,i)=>deck(back+body*i/11,0));
    c.save();c.globalAlpha*=a;
    shape(c,strip(spineOf(pts),u=>-3.4*near*Math.sin(Math.PI*u**.7),u=>3.4*near*Math.sin(Math.PI*u**.7)),'rgba(26,10,32,.46)');c.restore();
    light(c,deck(back+body*.55),body*.8,13,.3*a*k,'#ff9440',turn);
  }

  // Fixed first contact and per-victim recoil ages keep a late entrant
  // distinct from the first target. Never infer a hit from proximity.
  function contacts(s){
    const q=s.sequence,{t,dx=1,dy=0}=q,dt=t-study.contact;
    if(dt<0)return [];
    if(!q.live)return [{x:458,y:232,z:0,age:dt}];
    const list=[];
    for(const v of s.targets){
      if(!q.confirmedTargets?.includes(v.id)||v.tags?.['tag:invulnerable'])continue;
      if(v.id===q.targetId&&q.impactAt!=null){
        list.push({x:q.impactX,y:q.impactY,z:v.reaction?.base??v.z,age:t-q.impactAt});
      }else{
        const age=v.reaction?.age??dt;
        if(age>dt||dt-age>4)continue;
        const d=study.response.push*(1-(1-clamp(age/study.response.span))**3);
        list.push({x:v.x-dx*d,y:v.y-dy*d,z:v.reaction?.base??v.z,age});
      }
    }
    return list;
  }

  // THE SPLASH. Metal that strikes becomes liquid again. A short hot flash,
  // then tongues that bend as they open, each with its own reach and curl.
  function splash(c,[x,y],turn,age,size=1,seed=0,count=11){
    if(age<0||age>=26)return;
    const flash=1-ease(age,0,8);
    light(c,[x,y],40*size,34*size,.6*flash,'#ff8a42');light(c,[x,y],19*size,17*size,.95*flash,'#fff0d2');
    light(c,[x+Math.cos(turn)*12*size,y+Math.sin(turn)*12*size],44*size*(.6+.4*ease(age,0,4)),3.4*size,.95*(1-ease(age,1,10)),'#fff4de',turn);
    for(let i=0;i<count;i++){
      const n=seed+i*13,late=1.6+2.4*noise(n,4),a=age-late,life=13+9*noise(n,1);
      if(a<=0||a>=life)continue;
      const u=a/life,open=1-(1-u)**2.6,side=i%2?1:-1,dir=turn+side*(.12+1.75*((i+.7*noise(n))/count)**1.35);
      const R=size*(16+29*noise(n,2)**1.4)*(i<2?1.5:1)*open,curl=side*size*(6+22*noise(n,3)**2)*open,start=clamp((u-.24)/.76)**1.1*.95,gap=size*(5+5*noise(n,8))*open,list=[];
      for(let k=0;k<=13;k++){
        const w=mix(start,1,k/13),along=gap+R*w*(1-.12*w*w),across=curl*w**2.4;
        list.push([x+Math.cos(dir)*along-Math.sin(dir)*across,y+(Math.sin(dir)*along+Math.cos(dir)*across)*.86+5*size*u*u*w-3*size*w*(1-u)]);
      }
      // Most of it is bright thread. Only a few tongues keep some body.
      if(i%5){thread(c,list,size*(.5+.5*noise(n,5))*(1-.5*u),['#ffb648','#ff8f62','#ffe0a0'][(i+seed)%3],ease(a,0,2)*(1-ease(u,.6,1)),{taper:w=>w**.7*(1-w)**.35*1.5});continue;}
      const wide=size*(.9+.7*noise(n,5))*(1-u*.6);
      silk(c,list,{w:k=>wide*Math.sin(Math.PI*(.03+.95*k)**1.3)**.75,roll:k=>-1.15+1.5*k+.35*noise(n,7)+a*.05,tone:['gold','pearl','gold','rose'][(i+seed)%4],alpha:ease(a,0,2)*(1-ease(u,.7,1)),edge:.32*size*ease(a,1,4)});
    }
  }
  // Beads thrown off the splash. They stretch with speed, round off at the
  // top of the arc and land on their own clock.
  function beads(c,[x,y],z,dx,dy,age,front,{count=7,size=1,seed=0,base=20}={}){
    const deck=axes([x,y],dx,dy);
    for(let i=0;i<count;i++){
      const n=seed+i*19+3,a=age-1-3*noise(n,6),span=19+15*noise(n);
      if(a<=0||a>=span+7)continue;
      const go=size*(i%4===3?-26-10*noise(n,1):26+30*noise(n,1)),across=size*(noise(n,2)-.5)*52,up=size*(17+24*noise(n,3));
      if((dy*go+dx*across>0)!==front)continue;
      const at=k=>{const u=Math.min(1,k/span),d=1-(1-u)**1.7,[px,py]=deck(go*d,across*d);return [px+dx*5*size,py+dy*5*size-((z+base)*(1-u)+4*up*u*(1-u))];};
      const p=at(a),q=at(Math.max(0,a-1)),v=Math.hypot(p[0]-q[0],p[1]-q[1]),down=a>=span;
      if(down){light(c,p,8*size,3*size,.7*(1-(a-span)/7),'#ffc37a');continue;}
      bead(c,p,size*(.75+1.15*noise(n,4)**2)*ease(a,0,3),clamp(v*.42-.25),Math.atan2(p[1]-q[1],p[0]-q[0]),['gold','rose','pearl'][i%3],1-ease(a,span-4,span));
    }
  }
  // Whatever it met, the point lets go of its shape from the root forward.
  function spent(c,f){
    const {t,root,dx,dy,full,limit}=f;
    for(let i=0;i<6;i++){
      const u=(i+.8*noise(i,9))/6,age=t-47-7*u,span=16+12*noise(i,5);
      if(age<=0||age>=span)continue;
      const k=age/span,along=full-body+4+u*body*.86+13*(1-(1-k)**2),side=(noise(i,6)-.5)*46*(1-(1-k)**2);
      if(along>limit)continue;
      const x=root.x+dx*along-dy*side,y=root.y+dy*along+dx*side,h=21*(1-k*k)+9*k*(1-k)*noise(i,8);
      bead(c,[x,y-h],(.7+1.5*noise(i,7)**2)*(1-.3*k),.9*(1-k),Math.atan2(dy+k*1.1,dx),['pearl','gold','rose'][i%3],1-ease(k,.78,1));
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.t<3||q.t>=study.end)return;
    const f=frame(p,s);
    if(q.t<60){
      // Facing away, the caster hides whatever is lower than the head. The
      // part above the head is in the open and belongs in front of the props.
      const away=f.dy<-.28,brow=f.root.y-45;
      c.save();
      if(f.limit<f.full){
        const end=f.limit;
        c.beginPath();[[-80,-90],[end,-90],[end,90],[-80,90]].forEach((v,i)=>i?c.lineTo(...f.line(...v)):c.moveTo(...f.line(...v)));c.closePath();c.clip();
      }
      if(!front&&on('lance-floor'))floor(c,f);
      if(away){c.beginPath();c.rect(f.root.x-400,front?brow-400:brow,800,400);c.clip();}
      if(away||front){
        if(on('lance-wake')){snap(c,f);wake(c,f);}
        steel(c,f,on);
      }
      c.restore();
    }
    if(front&&on('lance-flakes')&&q.t>41)spent(c,f);
    if(q.t>=study.contact)for(const hit of contacts(s)){
      if(front&&on('lance-bite'))splash(c,[hit.x,hit.y-hit.z-20],f.turn,hit.age,1);
      if(on('lance-flakes'))beads(c,[hit.x,hit.y],hit.z,f.dx,f.dy,hit.age,front);
    }
  }

  // edgecall.js shares the material and the small tools, not the shapes.
  const forge=Object.freeze({TAU,clamp,mix,ease,noise,blend,axes,shape,ramp,light,tones,ink,split,chrome,spineOf,strip,thread,silk,bead,
    comet,star,splash,beads,reach});

  A.arts.lance={
    id:'lance',title,element:'E-01',tier:2,kind:'single',source:'Arena/samples/lance.js',ready:1798392804488,
    idea:'掌前虚空沁出一滴流金，明亮如镜。金丝自四面绕入，滴珠随掌势牵长，三股流金绞作一锋，霞光沿着纹路盘旋而上。寒芒聚到锋尖，后掌一送，金锋离手，拖着几缕松开的金丝笔直贯穿窄道。',
    scale:'二阶金系单招。只凝一枚，只走一线，每个目标受一次冲击。金锋离手后自行穿行，双手随即可以接招。',
    poseNote:'前掌虚托，始终不碰流金。后手收到肋下，前脚踏稳，拧胯送肩，一掌推在锋尾后的空处，肘尖回落时即可接下一招。',
    inputSources:[{key:1,single:'lance',tier:2,detail:'凭空牵出一枚流金长锋，朝按下时的方向贯出'}],
    plan,study,poses,draw,drawLive:draw,forge,
    layers:[
      {id:'lance-iron',name:'绞金长锋',at:27},
      {id:'lance-flash',name:'金丝聚芒',at:14},
      {id:'lance-wake',name:'破空金丝',at:35},
      {id:'lance-floor',name:'掠地流光',at:34},
      {id:'lance-bite',name:'贯体飞溅',at:39},
      {id:'lance-flakes',name:'碎珠落地',at:52}
    ]
  };
})();
