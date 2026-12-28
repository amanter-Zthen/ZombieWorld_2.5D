/* E-01 / K3. The stream. A planted caster calls metal out of the air behind
   the back. Drops well up high and low, near and far, each is drawn into its
   own slim blade, and each leaves on one straight line down one long road.
   lance.js is one large point with three ribbons. These are small and quick.

   The volley rolls. The first blade is gone, and has reached the end of the
   road, before the last two have even begun to form.

   Read or studied for this design
   https://wiki.leagueoflegends.com/en-us/Template:Data_Kai'Sa/Icathian_Rain
   Shipped example, League of Legends Wiki. Flight outlasts the gap between
   launches, so several pieces share the air, and the aim never wanders. The
   page gives no interval between missiles. Every interval below is our own.
   https://github.com/ricocc/lol-vfx-style-guide  (Riot's 2017 VFX guide).
   Uneven timing lands harder than an even beat. Clear the ground quickly.
   https://80.lv/articles/constructing-vfx-worthy-of-league-of-legends
   Kevin Leroy. The bright tip sits on the real hit box.

   Irregular means the order of appearance. Place, delay, height and shape are
   uneven but written down, so a replay is identical. Flight is never uneven:
   side and height change in proportion to distance, so every blade keeps one
   axis from the moment it is drawn until it is gone. */
(() => {
  'use strict';
  const A=globalThis.Arena,forge=A.arts.lance.forge;
  const {TAU,clamp,mix,ease,noise,axes,shape,ramp,light,strip,spineOf,thread,silk,bead,star,splash,beads,reach}=forge;
  const id='edgecall',title='流锋过隙',element='E-01',tier=3;
  // K3's own gold, paler and glossier than the lance. Same ten stops.
  forge.tones.champagne ??= ['#fffdf5','#ffffff','#fff4d4','#f8dd9c','#d8a552','#8d5a30','#c48d48','#f5d28a','#fffbe8','#e6b974'];
  const ink='#2a1528',near=6,g='champagne',p='pearl',r='rose';
  // go    tick it leaves               open  tick its drop first shows
  // h     how far behind the caster its tip waits
  // side  line across the road: beside the caster, then at the far end
  // high  line height: beside the caster, then at the far end
  // v     speed, pixels a tick         over  passes above the head, not the face
  // sh    where the blade is widest    barb  size of its two swept points
  // curl  flick of the ribbon tail as it leaves, and at no other time
  const darts=[
    {go:26,open:3, h:-36,side:[-14,-6],high:[38,30],v:22,  len:41,w:2.7,sh:.52,barb:0,  curl:-9, turns:.8, hair:[[g,.5,1.25],[r,.3,.8]]},
    {go:31,open:6, h:-58,side:[18,12],high:[17,19],v:23,  len:34,w:3,  sh:.4, barb:1.7,curl:8,  turns:.6, hair:[[p,.55,1.1]]},
    {go:38,open:11,h:-22,side:[-12,-8],high:[52,37],v:22.5,len:39,w:2.4,sh:.62,barb:0,  curl:-7, turns:1,  over:true,hair:[[g,.4,1.1],[p,.65,.7]]},
    {go:48,open:19,h:-64,side:[13,6], high:[33,28],v:22,  len:37,w:2.9,sh:.46,barb:1.5,curl:9,  turns:.7, hair:[[r,.55,1.15]]},
    {go:52,open:27,h:-40,side:[20,12],high:[13,18],v:24,  len:32,w:2.5,sh:.56,barb:0,  curl:6,  turns:.9, hair:[[g,.6,1.1],[p,.35,.7]]},
    {go:60,open:34,h:-66,side:[-20,-11],high:[44,32],v:23, len:43,w:2.8,sh:.6, barb:1.6,curl:-10,turns:.75,hair:[[g,.45,1.2],[r,.7,.75]]},
    {go:69,open:44,h:-30,side:[15,7], high:[40,30],v:22.5,len:35,w:3.1,sh:.42,barb:0,  curl:7,  turns:.65,hair:[[p,.6,1.2]]},
    {go:74,open:50,h:-60,side:[-12,-4],high:[27,23],v:23.5,len:37,w:2.4,sh:.55,barb:1.8,curl:-8, turns:.95,hair:[[g,.5,1.1],[r,.35,.7]]},
    {go:84,open:57,h:-46,side:[-11,-5],high:[54,36],v:25,  len:58,w:3.7,sh:.58,barb:1.6,curl:-11,turns:.9, over:true,hair:[[g,.45,1.45],[p,.6,.95],[r,.3,.8]]}
  ].map((d,i)=>Object.freeze({...d,i,far:i===8?260:240}));
  // Where the tip is. Three ticks to full speed, then dead level.
  const travel=(d,t)=>{const q=t-d.go;return q<=0?d.h:d.h+d.v*(q<3?q*q/6:q-1.5);};
  const across=(d,a)=>d.side[0]+(d.side[1]-d.side[0])*a/d.far;

  const tap={push:2,span:8,lift:0,hang:0},shove={push:8,span:14,lift:0,hang:0},last={push:28,span:22,lift:8,hang:20};
  const commit=24;
  // CONTACT. A tick can carry only one blow, while two or three blades share
  // the road. So the blades take turns, longest wait first, and each strikes
  // all the ground it has crossed since its last turn. A lane never runs ahead
  // of its own tip, and it waits two ticks at the most, while the blade itself
  // is still inside the body.
  const zones=[];
  for(let t=commit,done=darts.map(()=>near),turn=darts.map(()=>0);done.some((a,i)=>a<darts[i].far);t++){
    const due=darts.filter(d=>Math.min(d.far,travel(d,t))>done[d.i]).sort((a,b)=>turn[a.i]-turn[b.i]||a.i-b.i);
    if(!due.length)continue;
    const d=due[0],pick=d.i,from=done[pick],most=Math.min(d.far,travel(d,t))-from;done[pick]=from+most;turn[pick]=t;
    zones.push({shape:'lane',at:t,until:t,anchor:commit,along:from,side:across(d,from+most/2),reach:most,width:8,group:pick+1,
      response:pick===8?last:pick%3===2?shove:tap});
  }
  const first=zones[0].at,release=zones.at(-1).at+2,tail=release+34;
  const plan={id,element,tier,path:[id],delivery:'strike',aim:'manual',
    contact:{strike:'bolt',at:first,zones},commit,release,tail,stops:[],focusAfter:null};
  const study={
    join:commit,contact:first,strike:'bolt',peak:92,hold:1,fade:release+8,recoverAt:release,end:tail,tint:'#ffbe92',
    inputs:[[1,title,0]],
    beats:[[0,'错步沉桩'],[9,'引掌向后'],[17,'背后涌金'],[26,'首锋离位'],[38,'三锋掠肩'],[44,'引臂再凝'],[48,'贴身穿流'],
      [60,'远锋追至'],[69,'余锋又起'],[84,'长锋收尾'],[release,'撤掌'],[release+12,'碎珠散落'],[tail,'余光尽']],
    // Rooted from the first tick to the last. Only the hips and arms work.
    x:[[0,346],[tail,346]],z:[[0,0],[tail,0]],
    response:last,dust:[]
  };

  // The rear hand reaches back to the metal and calls it past the shoulder.
  // Both feet are set by tick 9 and stay there until control returns.
  function poses({key,ready}){
    const stand=(t,hip,turn,r,l)=>key(t,hip,turn,r,l,[8,-9,1],[-8,10,1]);
    return [
      ready(0),
      key(5,[0,-.6,14.2],[.2,0,.3,.18,-.4],[8,0,22],[-6,13,24],[7,-7,3],[-7,9,1]),
      stand(9,[0,-.8,12.7],[.18,.04,.48,.26,-.3],[12,-6,24],[-7,15,24]),
      stand(16,[0,-1,12.3],[.1,.05,.6,.3,.4],[15,-10,30],[-7,16,25]),
      stand(22,[0,-1.3,12],[.1,.06,.68,.32,.2],[14,-12,33],[-6,18,25]),
      stand(26,[0,.5,12],[.26,.01,.08,.1,-.8],[10,14,29],[-9,11,22]),
      stand(31,[0,.8,11.9],[.3,0,-.08,.03,-1],[8,19,27],[-9,9,21]),
      stand(38,[0,1.1,11.8],[.33,0,-.18,-.02,-1.1],[6,23,25],[-10,7,21]),
      stand(44,[0,-.4,12.2],[.17,.04,.4,.22,-.2],[14,-3,30],[-8,14,23]),
      stand(48,[0,.5,12],[.27,.01,.06,.1,-.8],[10,15,26],[-9,11,22]),
      stand(52,[0,.8,11.9],[.3,0,-.08,.03,-1],[9,19,30],[-9,9,21]),
      stand(60,[0,1.1,11.8],[.33,0,-.18,-.02,-1.1],[6,23,26],[-10,7,21]),
      stand(65,[0,-.4,12.1],[.17,.04,.4,.22,-.2],[14,-4,31],[-9,12,24]),
      stand(69,[0,.6,11.8],[.28,0,.04,.06,-.9],[10,16,29],[-11,10,26]),
      stand(74,[0,.9,11.7],[.31,0,-.04,.02,-1.1],[8,20,28],[-10,12,25]),
      stand(80,[0,-1.2,11.8],[.1,.03,.44,.24,.2],[15,-9,32],[-14,-2,29]),
      stand(84,[0,1.8,11.3],[.44,0,-.06,0,-1.7],[4,26,26],[-4,25,27]),
      stand(release,[0,1.2,12],[.36,0,0,.04,-1.2],[6,22,23],[-6,21,24]),
      key(release+11,[0,0,15],[.15,0,.18,.14],[8,7,20],[-7,12,24],[6,-7,1],[-6,8,1]),
      ready(release+21)
    ];
  }

  // Ground frame of the cast, and the one screen axis of every blade in it.
  function view(who,s){
    const q=s.sequence,{dx=1,dy=0}=q,root=A.direction.space(who,q).root(Math.min(q.t,commit)),sign=dx<0?-1:1;
    const ground=(a,side)=>[root.x+dx*a-dy*side,root.y+dy*a+dx*side],bodies=[];
    if(q.live&&s.someBody)s.someBody((x,y)=>{bodies.push([x,y]);return false;});
    else for(const m of [who,...s.targets])bodies.push([m.x,m.y-(m.z||0)]);
    const lines=darts.map(d=>{
      // The two highest clear the head even when they pass on the near side.
      const [b,e]=d.side,z0=d.high[0]+(d.over?Math.max(0,dx*b):0),m=(e-b)/d.far,n=(d.high[1]-z0)/d.far;
      const x=dx-dy*m,y=dy+dx*m-n,k=Math.hypot(x,y),ux=x/k,uy=y/k;
      return {ux,uy,turn:Math.atan2(uy,ux),at(a){const side=b+m*a,z=z0+n*a,[gx,gy]=ground(a,side);return {x:gx,y:gy-z,floor:gy,z,side};}};
    });
    return {dx,dy,sign,root,ground,bodies,lines,turn:Math.atan2(dy,dx),props:s.map?.props??[]};
  }
  // DEPTH. Whoever stands nearer to the camera than a line hides that line,
  // but only inside their own outline. Those boxes go to the pass below the
  // bodies, everything else to the pass above. The cut never shows.
  function covers(v,d,l){
    const list=[];
    for(const [x,y] of v.bodies){
      const a=(x-v.root.x)*v.dx+(y-v.root.y)*v.dy;
      if(a>-130&&a<d.far+20&&y>l.at(a).floor+.5&&Math.abs(v.dx)>.2)list.push([x-15,y-52,30,55]);
    }
    for(const b of v.props){
      const x=b.x+b.w/2,y=b.y+b.h/2,a=(x-v.root.x)*v.dx+(y-v.root.y)*v.dy;
      if(a<-130||a>d.far+20)continue;
      const q=l.at(a);
      if(b.y>q.floor&&q.z<46&&q.y>b.y-60)list.push([b.x,b.y-30,b.w,b.h+30]);
    }
    return list;
  }
  function layered(c,boxes,front,paint){
    if(!front&&!boxes.length)return;
    c.save();
    if(front)for(const b of boxes){c.beginPath();c.rect(-100,-100,1000,650);c.rect(...b);c.clip('evenodd');}
    else{c.beginPath();for(const b of boxes)c.rect(...b);c.clip();}
    paint();c.restore();
  }

  // THE BLADE. Two facets and one ridge, a bright cutting edge and a warm
  // underside. `at(u,v)` is the frame at its tip. It has no bend of any kind.
  function blade(c,at,d,len,w,{gleam=-1,shade=1}={}){
    if(len<2||w<.2)return;
    const {sh,barb}=d,edge=[[.05,.17],[.14,.42],[.28,.74],[sh-.06,.98],[sh,1]];
    if(barb)edge.push([sh+.17,barb],[sh+.1,.56]);else edge.push([sh+.1,.8]);
    edge.push([.88,.34],[1,.2]);
    const row=(side,pad=0)=>edge.map(([k,h])=>at(-len*k,side*(h*w+pad))),tip=at(0),end=at(-len);
    const up=row(-1),low=row(1),ridge=[.9,.6,.3].map(k=>at(-len*k));
    shape(c,[at(.4),...row(-1,.6),at(-len-.6),...row(1,.6).reverse()],ink);
    shape(c,[tip,...low,end],ramp(c,end,tip,[[0,'#6f3a2c'],[.3,'#a8642f'],[.55,'#d99a4c'],[.8,'#f6d596'],[1,'#ffffff']]));
    shape(c,[tip,...up,end],ramp(c,end,tip,[[0,'#d9a45c'],[.28,'#fbe2a6'],[.5,'#fffaf0'],[.62,'#f3cf8a'],[.8,'#fff3d6'],[1,'#ffffff']]));
    // A dark, fine groove beside the ridge, then the light on the ridge.
    shape(c,[at(-len*.16),at(-len*.4,w*.2),at(-len*.9,w*.14),...ridge],'rgba(92,40,44,'+.75*shade+')');
    shape(c,[at(-len*.03),at(-len*.45,-w*.17),at(-len*.92),at(-len*.45,w*.03)],'#ffffff');
    shape(c,[tip,...up.slice(0,5),...row(-1,-.42).slice(0,5).reverse()],'#ffffff');
    shape(c,[...low.slice(1,5),...row(1,-.38).slice(1,5).reverse()],'#ffe6ae');
    if(gleam>.06&&gleam<.95){
      // One slant of light runs from the tang to the tip, inside the outline.
      const k=1-gleam,i=Math.max(1,edge.findIndex(e=>e[0]>=k)),[k0,h0]=edge[i-1],[k1,h1]=edge[i];
      const h=w*Math.min(1,mix(h0,h1,clamp((k-k0)/(k1-k0))))*.9,x=-len*k;
      shape(c,[at(x-.5,-h),at(x+1.2,-h),at(x-.7,h),at(x-1.9,h)],'#ffffff');
      light(c,at(x),7,4,.5*Math.sin(Math.PI*gleam),'#fff0cf');
    }
  }
  // One to three mirror ribbons wound round the rear half. Loose while the
  // blade waits, drawn tight in flight. Only their tail may curl.
  function ribbons(at,d,len,w,{spin,loose,curl=0,draw=1}){
    return d.hair.map(([tone,end,wide],j)=>{
      const list=[],rolls=[],n=20,far=1+.8*end*draw;
      for(let i=0;i<=n;i++){
        const k=mix(far,.36,i/n),roll=TAU*(d.turns*k+j/d.hair.length+.3*noise(d.i,j+5)-spin),back=Math.max(0,k-.72);
        list.push(at(-len*k,(w*.85*ease(k,.36,.6)*(1-.5*ease(k,.8,1.1))+loose*w*.95*ease(k,.8,1.35))*Math.sin(roll)+curl*back*back));rolls.push(roll);
      }
      const roll=u=>{const m=u*n,i=Math.min(n-1,Math.floor(m));return mix(rolls[i],rolls[i+1],m-i);};
      const girth=wide*mix(.72,1,loose)*Math.min(1,draw*1.5);
      return (c,side)=>silk(c,list,{w:u=>girth*Math.sin(Math.PI*(.03+.95*u)**1.05)**.8,roll,tone,side,edge:.42,shine:.8});
    });
  }
  function piece(c,at,d,len,w,ribbon,o){
    const wound=ribbons(at,d,len,w,ribbon);
    for(const f of wound)f(c,-1);
    blade(c,at,d,len,w,o);
    for(const f of wound)f(c,1);
  }
  // A hairline of static creeps off the metal as it lets go. Two short hairs,
  // each tick a new one, thinner and dimmer than any gold line.
  function hair(c,at,len,w,seed,k){
    if(k<=0)return;
    const side=noise(seed,9)<.5?-1:1,from=.4+.35*noise(seed,8);let x=from,y=.5;
    const list=Array.from({length:5},(_,i)=>{const q=at(-len*x,side*w*y);x+=.03+.09*noise(seed,i);y=i%2?.7+.7*noise(seed,i+20):1.3+1.3*noise(seed,i+20);return q;});
    c.save();c.globalAlpha*=.7*k;c.globalCompositeOperation='lighter';
    for(const [wide,color] of [[1.3,'rgba(120,200,255,.2)'],[.4,'#d3efff']]){
      c.beginPath();list.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.lineWidth=wide;c.strokeStyle=color;c.stroke();
    }
    c.restore();
  }

  // WAITING. A drop, drawn out from its middle into a blade that then hangs
  // perfectly still on the line it is going to fly. Light moves, metal not.
  function waiting(c,v,d,l,t,on){
    const born=ease(t,d.open,d.open+7),drawn=ease(t,d.open+10,d.open+20),wake=ease(t,d.go-8,d.go-1);
    const tip=l.at(d.h),line=axes([tip.x,tip.y],l.ux,l.uy,v.sign),seat=line(-.46*d.len);
    if(on('edgecall-glint')){
      for(let j=0;j<3;j++){
        const u=(t-d.open+1-2*j)/(11+4*noise(d.i,j));
        if(u<=0||u>=1)continue;
        const a0=TAU*noise(d.i*3+j,1),r0=16+12*noise(d.i,j+2),turn=(j%2?1:-1)*(1.7+noise(d.i,j+7)),list=[];
        for(let k=0;k<=11;k++){const q=clamp(u*1.5-.5*(1-k/11)),rad=r0*(1-q)**1.2,e=a0+turn*q;list.push([seat[0]+Math.cos(e)*rad,seat[1]+Math.sin(e)*rad*.8]);}
        thread(c,list,.45+.3*noise(d.i,j+4),['#ffdc96','#ff9f70','#fff0cc'][(d.i+j)%3],Math.sin(Math.PI*u)**.5,{glow:.9});
      }
      light(c,seat,17*born,13*born,.3*born+.16*wake,'#ffab5c');
    }
    if(on('edgecall-rank')){
      const round=1-ease(t,d.open+7,d.open+14),scale=mix(.2,1,drawn);
      if(round>0)bead(c,seat,d.w*1.65*born*mix(.2,1,round),2.4*(1-round),l.turn,'champagne');
      if(drawn>.04)piece(c,(a,b)=>line(-.46*d.len*(1-scale)+a,b),d,d.len*scale,d.w*mix(.35,1,ease(drawn,0,.7)),
        {spin:.009*t+d.i*.37,loose:1,draw:drawn},{gleam:(t-d.go+13)/8});
    }
    if(on('edgecall-glint'))star(c,line(0),l.turn,(d.i===8?.7:.42)*ease(t,d.go-6,d.go-1));
  }

  // FLIGHT. Full speed after three ticks and one axis to the end of the road.
  // Long level strokes follow on the same line. Where the road or its cover
  // ends, the blade runs out into light instead of stopping in the air.
  function flight(c,v,d,l,t,limit,on){
    const q=t-d.go,a=travel(d,t),big=d.i===8?1.35:1,past=a-limit,edge=l.at(limit);
    if(past>190)return;
    const tip=l.at(a),line=axes([tip.x,tip.y],l.ux,l.uy,v.sign);
    c.save();
    const wall=axes([edge.x,edge.y],l.ux,l.uy,1);
    c.beginPath();[[-760,-120],[0,-120],[0,120],[-760,120]].forEach((k,i)=>i?c.lineTo(...wall(...k)):c.moveTo(...wall(...k)));c.closePath();c.clip();
    // Points on the line, in pixels behind the tip.
    const stroke=(from,to,off,width,color,alpha,o)=>{if(from-to>6)thread(c,Array.from({length:9},(_,i)=>line(-mix(from,to,i/8),off)),width,color,alpha,o);};
    const start=a-d.h+d.len*.5,full=ease(q,0,4);
    if(on('edgecall-wind')){
      const fade=1-ease(q,9,22);
      stroke(start,Math.max(d.len*.6,past+2),0,.5*big,'#ffc079',.42*fade*full,{hot:'#fff1d6',taper:u=>Math.min(1,u*4,(1-u)*12)});
      stroke(Math.min(start,d.len+128*big),Math.max(d.len*.55,past+1),0,1.55*big,'#ffd287',full,{glow:1.1,taper:u=>u**.9*Math.min(1,(1-u)*9)});
      for(let j=0;j<3;j++){
        const lag=Math.max(d.len*.8+12*j+24*noise(d.i,j+1),past+3+34*noise(d.i,j+12)),size=48+58*noise(d.i,j+4),off=(j%2?1:-1)*(d.i%2?1:-1)*(2.6+2.1*j+2.2*noise(d.i,j+8));
        stroke(Math.min(start-6,lag+size),lag,off,(.72-.12*j)*big,['#fff0cc','#ffc47e','#ff9c78'][(d.i+j)%3],.8*full,{glow:.4});
      }
    }
    if(on('edgecall-rank')&&past<d.len*1.8){
      const thin=1-.45*ease(a,limit-46,limit+d.len*.6);
      light(c,line(-d.len*.45),d.len*.75,8,.3,'#ffb163',l.turn);
      piece(c,line,d,d.len,d.w*thin,{spin:.009*d.go+d.i*.37+.035*q,loose:mix(1,.18,ease(q,1,6)),curl:1.5*d.curl*Math.sin(Math.PI*clamp(q/7))},{});
      light(c,line(-1),9*big,6*big,.6,'#fff0d0',l.turn);
    }
    if(on('edgecall-glint')){
      if(q<6)light(c,line(-(a-d.h)-d.len*.7),22*big,9*big,.65*(1-ease(q,0,6)),'#ffc98a',l.turn);
      if(q>=1&&q<4&&past<0&&d.i%3!==1)hair(c,line,d.len,d.w,d.i*7+q,1-q/5);
    }
    c.restore();
    if(on('edgecall-glint')&&past>0&&past<170){
      const k=1-past/170;
      light(c,[edge.x,edge.y],15*big,12*big,.7*k,'#ffb468');light(c,[edge.x,edge.y],7*big,5*big,.9*k*k,'#fff4dc');
    }
  }
  function ground(c,v,d,l,t,limit){
    const a=travel(d,t),q=l.at(a-d.len*.5),k=t<d.go?.45*ease(t,d.open+6,d.open+18):1-ease(a,limit-10,limit+d.len*.6);
    if(k<=0||a-d.len*.5>limit)return;
    const [x,y]=v.ground(a-d.len*.5,q.side),deck=axes([x,y],v.dx,v.dy,1),h=d.len*.42;
    c.save();c.globalAlpha*=.42*k;
    shape(c,strip(spineOf(Array.from({length:9},(_,i)=>deck(mix(-h,h,i/8)))),u=>-2.3*Math.sin(Math.PI*u),u=>2.3*Math.sin(Math.PI*u)),'#1a0a20');c.restore();
    light(c,[x,y],d.len*.8,7,.24*k,'#ffa552',v.turn);
  }
  // A few drops where the blade ran out. They fall on their own clock.
  function remains(c,v,d,l,t,limit,front){
    const gone=d.go+1.5+(limit-d.h)/d.v;
    for(let i=0;i<(d.i===8?5:2);i++){
      const n=d.i*7+i+30,age=t-gone-1.4*i,span=13+9*noise(n);
      if(age<=0||age>=span)continue;
      const u=age/span,k=1-(1-u)**2,q=l.at(limit),[x,y]=v.ground(limit-3-9*noise(n,3)*k,q.side+(noise(n,1)-.5)*26*k);
      if((y>v.root.y)!==front)continue;
      bead(c,[x,y-q.z*(1-u*u)-14*u*(1-u)],.6+.9*noise(n,2)**2,.8*(1-u),Math.atan2(v.dy+u,v.dx),['pearl','champagne','rose'][n%3],1-ease(u,.76,1));
    }
  }

  // How far each line is open: from the body to the line, then along it.
  let known={};
  function lanes(s,v){
    // Both passes and every redraw of one tick ask the same question.
    const {map,sequence:{live,t}}=s,{root,dx,dy}=v,now=[map,live,t,root.x,root.y,dx,dy];
    if(known.now?.every((k,i)=>k===now[i]))return known.list;
    const list=darts.map(d=>{
      if(!live||!map)return d.far;
      const [x,y]=v.ground(near,across(d,near)),m=(d.side[1]-d.side[0])/d.far,k=Math.hypot(1,m),full=(d.far-near)*k;
      if(A.street.blocked(s,root,{x,y}))return 0;
      const free=reach(s,{x,y},(dx-dy*m)/k,(dy+dx*m)/k,full);
      return free>=full?d.far:near+free/k;
    });
    known={now,list};return list;
  }

  // REHEARSAL. The dummy is moved by the real contact zones, with the same
  // touch test and recoil curves as the street. No reaction time is typed in
  // by hand, so the first reaction is always the first contact.
  let solved;
  function rehearse(){
    if(solved)return solved;
    const marks=[],track=[],used=new Set();
    let x=458,y=232,z=0,now=null;
    for(let t=first;t<=tail+80;t++){
      if(now){
        const a=t-now.at,u=now.hang?clamp(a/now.hang):1;
        x=now.x+now.push*(1-(1-clamp(a/now.span))**3);z=Math.max(0,now.base*(1-u)+4*now.lift*u*(1-u));
      }
      for(const k of zones){
        if(t<k.at||t>k.until||z>32||used.has(k.group))continue;
        const root=A.sequence.rootAt(study,k.anchor);
        if(!A.street.touches({x:root.x+k.along,y:232+k.side,dx:1,dy:0,shape:k.shape,reach:k.reach,width:k.width},{x,y,r:10}))continue;
        used.add(k.group);now={at:t,x,base:z,...k.response};
        marks.push(Object.freeze({at:t,group:k.group,x,y,z}));
      }
      const a=now?t-now.at:0,down=now?Math.max(10,now.hang):0;
      track.push({x:x-458,z,flash:now?Math.max(0,12-a):0,stun:Math.max(0,down-a),recover:now&&a>=down?Math.max(0,down+14-a):0});
    }
    return solved=Object.freeze({marks,track});
  }
  function react(age,base){
    const {track}=rehearse(),i=clamp(age/(track.length-1))*(track.length-1),a=track[Math.floor(i)],b=track[Math.ceil(i)],u=i-Math.floor(i);
    return {x:base.x+mix(a.x,b.x,u),z:mix(a.z,b.z,u),flash:a.flash,stun:a.stun,recover:a.recover};
  }
  function marks(s){
    const q=s.sequence;
    if(!q.live)return rehearse().marks.filter(h=>h.at<=q.t);
    return (q.hits||[]).filter(h=>h.at<=q.t&&s.targets.some(v=>v.id===h.targetId&&!v.tags?.['tag:invulnerable']));
  }

  function draw(c,who,s,front,on){
    const {t}=s.sequence;
    if(t<3||t>=study.end)return;
    const v=view(who,s),limits=lanes(s,v);
    for(const d of [...darts].sort((a,b)=>v.dx*(a.side[0]-b.side[0])||a.i-b.i)){
      if(t<d.open)continue;
      const l=v.lines[d.i],limit=limits[d.i];
      if(!front&&on('edgecall-rank'))ground(c,v,d,l,t,limit);
      if(travel(d,t)-limit<=190)layered(c,covers(v,d,l),front,()=>t<d.go?waiting(c,v,d,l,t,on):flight(c,v,d,l,t,limit,on));
      if(on('edgecall-fall')&&t>d.go)remains(c,v,d,l,t,limit,front);
    }
    if(t>=first)for(const hit of marks(s)){
      // Small strikes splash small. The end of a breath and the end of the
      // whole phrase are allowed to be larger.
      const d=darts[hit.group-1],l=v.lines[d.i],size=d.i===8?1:d.i%3===2?.7:.48,age=t-hit.at,z=hit.z||0;
      const high=l.at((hit.x-v.root.x)*v.dx+(hit.y-v.root.y)*v.dy).z;
      if(front&&on('edgecall-bite'))splash(c,[hit.x,hit.y-z-high+3],l.turn,age,size,d.i*5,d.i===8?11:d.i%3===2?7:4);
      if(on('edgecall-fall'))beads(c,[hit.x,hit.y],z,v.dx,v.dy,age,front,{count:d.i===8?7:3,size:.55+.35*size,seed:d.i*11,base:high});
    }
  }

  A.arts[id]={
    id,title,element,tier,kind:'single',source:'Arena/samples/edgecall.js',ready:1798402000001,
    idea:'双脚扎定，后掌向背后一引，身后高低远近次第沁出流金，各自牵成一枚细锋。头一枚早已破空而去，末一枚才刚凝出一滴。九锋形态各异，离位时锋尾轻轻一卷，随即笔直疾掠，擦肩掠腰，拖着平直的金色长芒贯入同一条锋路，最后一枚长锋收尾。',
    scale:'三阶金系单招。射程约为「错金穿阵锥」的两倍，九锋先后贯穿整条长路，把正前方的敌人层层逼退。代价是立定施放，要等末锋走完才能动身。',
    poseNote:'错步沉胯之后双脚不再移动。后手引锋，每一息都从背后带到身前，停顿时重新引臂。末一锋双掌齐送，长锋过肩后立即收势。',
    inputSources:[{key:1,single:id,tier,detail:'身后次第凝出九枚流金细锋，朝按下时的方向接连射出'}],
    plan,study,poses,react,draw,drawLive:draw,
    layers:[
      {id:'edgecall-rank',name:'九锋参差',at:24},
      {id:'edgecall-glint',name:'次第映光',at:22},
      {id:'edgecall-wind',name:'平掠长芒',at:43},
      {id:'edgecall-bite',name:'贯体飞溅',at:46},
      {id:'edgecall-fall',name:'碎珠落地',at:47}
    ]
  };
})();
