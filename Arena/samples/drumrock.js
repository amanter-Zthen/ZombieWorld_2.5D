// 震掌回岩 · BODY-001 · jump M-0009, punch M-0006, quake M-0012.
// dive.js keeps the palms down as the hips absorb the fall. Keep that
// plant, trade its wide throw for a second lift close behind the heels.
// The same broken paving settles between blows. Unlike heelrift's lane,
// this catches pursuers and keeps a close target in reach for another hit.
// A future standing branch could use just the weight shift to the heel.
//
// Written references, original geometry and motion. No external assets.
// https://poedb.tw/us/Earthquake — one delayed eruption from a ground cut.
// https://www.warframe.com/en/game/warframes/rhino — Stomp holds a crowd
// nearby. Here a short free flight replaces suspension and leaves an exit.
// https://80.lv/articles/studying-game-animation-principles — Jamie Lozada,
// landing breakdown. Open the silhouette, fall fast, stop on fixed supports.
// https://realtimevfx.com/t/joey-bullock-sketch-60-earth-bender/24945/3
// Joey Bullock, fractured bevels. Keep the cut and grain of each stone
// through both hits. Shane Cisler, Ground Smash, crater depth breakdown
// https://shanecisler.artstation.com/projects/lDbQlY — a recessed floor
// and the far inner wall are separate from the raised, lit stone faces.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {abs,min,max,cos,sin,hypot,PI}=Math;
  const unit=n=>min(1,max(0,n)),lerp=(a,b,u)=>a+(b-a)*u;
  const run=(t,a,b)=>unit((t-a)/(b-a));
  const out=(t,a,b)=>1-(1-run(t,a,b))**3;
  function ease(t,a,b){const u=run(t,a,b);return u*u*(3-2*u);}
  const blend=(a,b,u)=>[lerp(a[0],b[0],u),lerp(a[1],b[1],u)];
  const id='drumrock',title='震掌回岩',tier=3,element='E-05';
  const join=47,contact=69,heave=93,release=101,end=168;
  const tap={push:5,span:12,lift:5,hang:13},lift={push:6,span:20,lift:32,hang:42};
  const blows=[
    {group:1,at:contact,along:10,inner:17,rim:27,until:73,response:tap},
    {group:2,at:heave,along:-8,inner:24,rim:40,until:release-1,response:lift}
  ];
  // Both faces remain where the palms landed, including in a clipped jump.
  // The first hop ends before the rear heel loads. Last lift t100, then
  // the player can immediately act while the broken road falls on its own.
  const zones=blows.flatMap(({group,at,until,along,inner,rim,response})=>{
    const base={shape:'disc',anchor:contact,along,side:0,group,response};
    return [{...base,at,until:at+1,reach:inner},{...base,at:at+2,until,reach:rim}];
  });
  const plan={id,element,tier,path:['jump','attack','quake'],delivery:'strike',aim:'area',
    steer:true,focusAfter:2,stops:[{actions:['jump'],steer:true},{actions:['jump','attack'],steer:true}],
    commit:join,release,tail:end,contact:{at:contact,strike:'slam',cover:'solid',zones}};
  const jump=A.motionById('motion.jump'),attack=A.handoff(jump),start=366,landing=434;
  const leap=Array.from({length:join+1},(_,t)=>A.motionSample(jump,t));
  const study={
    inputs:[[1,'跳跃',0],[2,'攻击',attack],[3,'震地',join]],decisionSpan:[36,join],
    join,contact,peak:102,hold:0,recoverAt:release,fade:110,end,
    strike:'slam',tint:'#e9c89e',response:tap,dust:[],
    beats:[[0,'压膝'],[6,'起跳'],[attack,'收拳'],[18,'探拳截击'],[29,'屈肘引臂'],
      [join,'翻掌蓄力'],[56,'引臂过顶'],[63,'折腰下砸'],[contact,'双掌拍地'],
      [73,'碎岩轻弹'],[82,'石面落定'],[89,'提踵收胯'],[heave,'落踵回震'],
      [95,'后沿掀起'],[release,'拔掌换步'],[102,'岩层腾起'],[117,'断角翻落'],
      [134,'岩块归槽'],[152,'尘土渐落'],[end,'收尽']],
    // Before the third key the street owns the entire steered flight.
    // Rehearse forward pressure. Only the last 20 px are authored travel.
    x:[...leap.map(({distance},t)=>[t,start+distance,t<=jump.wind?0:jump.distance/jump.active]),
      [55,422.2,1.04],[63,430.8,.94],[67,433.6,.4],[contact,landing],[end,landing]],
    z:[...leap.map(({z},t)=>[t,z,t<jump.wind?0:4*jump.height/jump.active*(1-2*(t-jump.wind)/jump.active)]),
      [51,51,-.1],[57,46,-1.74],[63,29,-4.03],[68,5.55,-5.46],
      [contact,0,-5.6],[70,0],[end,0]]
  };

  function poses({key,ready}){
    const rise=leap.slice(1,attack+1).map(({distance,z},i)=>{
      const t=i+1,p={x:start+distance,y:232,z,vx:distance-leap[i].distance,vy:0,
        vz:z-leap[i].z,walk:0,fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:jump.id,age:t,startZ:0},t).q};
    });
    const planted=(t,hip,lean,r,l)=>key(t,hip,lean,r,l,[6,-8,1],[-6,6,1]);
    const press=(t,hip,lean)=>planted(t,hip,lean,[8,13,1.7],[-7,11,1.7]);
    return [ready(0),...rise,
      // The straight punch reaches while the jump is still low enough
      // for a grounded target. Its recovery folds into the high backswing.
      key(15,[.5,-1,16],[.28,.13,.66,.26,-2],[10,-3,21],[-8,13,28],[5,5,10],[-5,-7,5]),
      key(18,[.5,2,16],[.54,.14,-.47,-.18,-2],[7,22,18],[-11,9,30],[5,9,11],[-5,-8,5]),
      key(20,[0,3,15.6],[.67,-.08,-.87,-.48,-2],[4,28,15],[-12,3,26],[6,10,13],[-5,-10,5]),
      key(23,[0,3,15.7],[.61,-.13,-.94,-.51,-2],[2,26,16],[-13,0,25],[6,8,14],[-5,-10,6]),
      key(29,[-.3,2,15.8],[.47,-.21,-.82,-.39,-1],[3,18,21],[-16,-3,23],[6,3,14],[-6,-5,7]),
      key(37,[-.7,1,15.2],[.23,-.18,-.66,-.27,1],[4,11,30],[-15,-5,28],[6,-6,12],[-5,4,7]),
      key(43,[0,0,14.7],[.04,-.06,-.37,-.11,1],[5,7,37],[-19,2,32],[6,-8,10],[-6,9,13]),
      key(join,[0,-1,15.5],[-.16,.1,-.11,.13,2],[10,2,41],[-16,6,35],[6,-7,7],[-6,8,16]),
      key(52,[.5,-1,16.3],[-.34,.16,.18,.34,3,-1],[11,-10,41],[-12,-1,42],[6,-10,8],[-6,9,15]),
      key(56,[1,-1,16],[-.3,.2,.35,.21,2,-1],[10,-13,38],[-8,-8,42],[7,-11,6],[-6,8,10]),
      key(60,[1,1,16],[.11,.09,.23,.11,1,-1],[11,-3,44],[-8,9,42],[7,-10,6],[-6,7,7]),
      key(63,[.6,2,15],[.53,.07,.06,-.15,-1],[11,15,38],[-7,21,32],[7,-9,5],[-6,6,4]),
      key(66,[0,2,12],[.94,-.08,-.17,-.18,-3],[10,24,21],[-8,21,14],[6,-8,3],[-6,6,2]),
      key(68,[0,2,10],[1.08,-.04,-.12,-.08,-3],[9,18,8],[-7,14,4],[6,-8,1],[-6,6,1]),
      press(contact,[0,2,9],[1.12,.02,-.06,0,-3]),
      press(73,[0,2.3,6.3],[1.26,-.17,-.26,.12,-4,-1]),
      press(78,[.7,.4,7.7],[1.09,-.09,.07,.21,-3]),
      // Reverse the forward punch and send the weight over the rear heel.
      // Leave a hand on the ground until the rock starts to come back.
      press(82,[1,-1,7.4],[1,.15,.23,.3,-2]),
      key(87,[.3,-.8,8.3],[.87,.09,.41,.29,-2],[10,11,6],[-7,11,1.7],[6,-7,3.4],[-6,6,1]),
      key(90,[.1,-1.2,9.4],[.77,.14,.59,.38,-2],[13,5,11],[-7,11,1.7],[7,-6,6.7],[-6,6,1]),
      key(92,[1.2,-2.2,8],[.87,.22,.54,.43,-3],[12,0,10],[-7,11,1.7],[6,-7,3.8],[-6,6,1]),
      planted(heave,[1.8,-3.5,6.8],[.91,.23,.48,.35,-2],[13,-4,12],[-7,11,1.7]),
      planted(96,[.7,-1.6,12.2],[.32,.08,.19,.16,1],[12,-10,20],[-11,14,12]),
      planted(99,[0,-1,15.7],[-.17,-.16,-.37,-.07,2],[13,-4,31],[-12,14,26]),
      planted(102,[-.5,-.5,16.5],[-.21,-.13,-.58,-.18,2],[13,7,34],[-14,7,31]),
      key(108,[0,.4,15],[.22,.03,-.16,.1,-1],[10,10,25],[-9,11,25],[6,-6,3],[-6,6,1]),
      ready(116),ready(end)];
  }

  // In rehearsal the mark begins 24 px ahead. Its five-pixel hop leaves
  // it 37 px from the heel, within the second blow's outer face at t95.
  const rebound=heave+2;
  function react(age,base){
    const high=age>=rebound-contact,dt=high?age+contact-rebound:age;
    const {push,span,lift:height,hang}=high?lift:tap;
    const u=unit(dt/hang);
    return {x:base.x+(high?tap.push:0)+push*out(dt,0,span),z:height*4*u*(1-u),
      flash:max(0,23-dt),stun:max(0,hang-dt),recover:dt<hang?0:max(0,hang+14-dt)};
  }

  const stone=['#101923','#20272f','#34373a','#494341','#665449','#836750',
    '#a48464','#bba181','#d1ba96','#e3cfa9','#f6e2bf','#fff7dc'];
  const tone=i=>stone[max(0,min(stone.length-1,Math.round(i)))];
  function face(c,color,points){
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function nick(c,a,b,w,color){
    const dx=b[0]-a[0],dy=b[1]-a[1],s=w/(hypot(dx,dy)||1),p=blend(a,b,.43);
    face(c,color,[a,[p[0]+dy*s,p[1]-dx*s],b,[p[0]-dy*s*.31,p[1]+dx*s*.31]]);
  }

  // These shards are cut once from a single jagged patch of street.
  // Adjacent cells share edges, including as they settle after the tap.
  // Interior sites have flatter crowns. Tall split ends sit well aft.
  // [along, side, lift, forward tilt, lateral tilt, last raised tick]
  const sites=[
    [-38,-6,32,-.51,-.13,113],[-27,-21,36,-.35,-.45,115],[-8,-31,26,.22,-.41,111],
    [10,-25,21,.36,-.17,107],[22,-9,23,.51,-.15,109],[20,11,17,.46,.18,108],
    [5,28,15,.06,.27,108],[-16,30,18,-.25,.3,111],[-32,20,24,-.52,.09,114],
    [-18,6,15,-.45,.05,108],[-16,-12,19,-.29,-.38,109],[2,-14,9,.18,-.28,106],
    [7,0,4,.19,-.14,105],[-3,14,8,.09,.38,106]
  ];
  const edge=[[-47,-4],[-43,-19],[-32,-31],[-16,-38],[-3,-40],[15,-32],
    [26,-20],[32,-2],[29,14],[20,27],[6,37],[-10,40],[-27,35],[-42,21],[-48,7]];
  function fracture([x,y,height,rake,roll,drop],i){
    let cell=edge;
    for(const [a,b] of sites){
      if(x===a && y===b)continue;
      const signed=([u,v])=>(u-(a+x)/2)*(a-x)+(v-(b+y)/2)*(b-y);
      const clipped=[];
      let last=cell.at(-1),la=signed(last);
      for(const p of cell){
        const side=signed(p);
        if((la<0)!==(side<0))clipped.push(blend(last,p,la/(la-side)));
        if(side<=0)clipped.push(p);
        last=p;la=side;
      }
      cell=clipped;
    }
    const d=hypot(x-10,y);
    return {i,x,y,height,rake,roll,drop,cell,near:d<=28,
      wake:contact+(d<=17?0:d<=28?2:6+i%6),at:heave+(hypot(x+8,y)>24?2:0)};
  }
  const stones=sites.map(fracture);

  // Work in world units. The simulation tests the root to each center,
  // then the center to each body. Shorten exposed edges on those same
  // rays. Never use a target position to steer an empty ground strike.
  function floorSpace(s,space){
    const q=s.sequence,root=space.root(contact),dx=q.dx??1,dy=q.dy??0;
    const point=(a,b,h=0)=>[root.x+dx*a-dy*b,root.y+dy*a+dx*b-h];
    // Even a bounced shard ends within 76 px of the plant. Skip ray
    // queries on clear ground. Near a curb or prop retain both legs.
    const {bounds,props}=s.map||{},x=root.x,y=root.y;
    const covered=q.live && bounds && (x-76<=bounds.x || x+76>=bounds.x+bounds.w ||
      y-76<=bounds.y || y+76>=bounds.y+bounds.h ||
      props.some(p=>p.x<=x+76 && p.x+p.w>=x-76 && p.y<=y+76 && p.y+p.h>=y-76));
    const sight=(a,b)=>covered && A.street.trace(s,a,b,plan.contact);
    const centers=blows.map(({along})=>({x:root.x+along*dx,y:root.y+along*dy}));
    const clear=centers.map(p=>!sight(root,p));
    function clip(index,u,v){
      const [x,y]=point(u,v),origin=centers[index],hit=sight(origin,{x,y});
      if(!hit)return [x,y];
      // Reserve room for the chipped bevel bordering this projected edge.
      const k=max(0,hit.distance-1.65)/(hypot(x-origin.x,y-origin.y)||1);
      return [lerp(origin.x,x,k),lerp(origin.y,y,k)];
    }
    return {dx,dy,root,point,clip,clear};
  }

  // The short punch cuts a straight chalk wedge across the air. For the
  // longer descent use the wrists' full history, bending into the palms.
  function hands(c,p,q,space,front){
    const t=q.t,down=t>=57;
    if(q.detached || t<16 || !down && t>=27 || t>72 || down && q.live && !q.committed)return;
    const from=down?59:15,to=down?contact:23,now=min(to,t),width=down?4.8:3.1;
    const dz=down?0:p.z-space.root(t).z;
    if(!down){
      const palm=k=>{
        const root=space.root(k);
        root.z=max(0,root.z+dz);
        return A.performance.grip(A.projected(root),{...q,t:k},1);
      };
      const h=palm(now);
      if(h.front!==front)return;
      const a=palm(max(from,now-5)),x=h.x-a.x,y=h.y-a.y,d=hypot(x,y);
      if(d<=1)return;
      const w=width*min(1,d/17)*(1-ease(t,to,to+4));
      const at=(k,r)=>[a.x+k*x-r*w*y/d,a.y+k*y+r*w*x/d];
      face(c,'#b1c6cca3',[at(0,0),at(.72,-.98),at(1,0),at(.81,.83),at(.15,.45)]);
      face(c,'#f3fffde0',[at(.1,-.12),at(.74,-.98),at(.94,-.18),at(.68,-.51)]);
      nick(c,at(.22,1.13),at(.78,1.28),w*.18,'#c8d5d6');
      return;
    }
    for(const side of [1,-1]){
      let previous;
      for(let k=now;k>=max(from,now-7);k--){
        const root=space.root(k);
        const g=A.performance.grip(A.projected(root),{...q,t:k},side);
        const u=1-(now-k)/7,l=width*u*(1-ease(t,to,to+4)),{x,y}=g.forearm;
        const tip=[g.x+x*l,g.y+y*l],base=[g.x-x*l,g.y-y*l];
        if(previous && g.front===front){
          face(c,'#ddbe9099',[tip,previous.tip,previous.base,base]);
          face(c,'#fff0cbd1',[tip,previous.tip,
            blend(previous.tip,previous.base,.2),blend(tip,base,.14)]);
        }
        previous={tip,base};
      }
    }
  }

  // A spread under two hands, then a narrower fulcrum at the back heel.
  // The fracture mouth starts at the actual rig, even after a late turn.
  // Reserve the light edge for the current reach. The lid underneath is
  // already split and recedes before the higher bank clears its socket.
  const lips=[
    [0,.51,1.04,1.61,1.94,2.52,3.24,3.62,4.07,4.78,5.39,5.72,PI*2],
    [0,.46,1.2,1.74,2.12,2.78,3.03,3.64,4.41,4.93,5.83,PI*2]
  ];
  function pressure(c,v,q,front){
    blows.forEach(({at,inner,rim,along},index)=>{
      const a=q.t-at;
      if(!v.clear[index] || a<0 || a>=15 || front && a>=6)return;
      const r=a<2?inner:rim,force=1-ease(a,3,15);
      const j=A.performance.joints(v.root,{...q,t:at});
      const launch=index?[j.rf]:[j.rh,j.lh];
      c.save();c.globalAlpha*=force;
      if(front){
        const kick=out(a,-1,5),length=(index?15:9)*kick;
        c.globalAlpha*=1-ease(a,1,6);
        for(const {x,y} of launch)for(const side of [-1,1]){
          const p=(d,h)=>[x+side*d*length,y+1-h*length];
          face(c,stone[8],[p(0,0),p(.39,.46),p(.36,.2),p(.99,.54),p(.65,.19),p(1,.07),p(.3,-.07)]);
          nick(c,p(.07,0),p(.78,.36),1.66,stone[11]);
        }
      }else{
        const ring=lips[index];
        for(let i=0;i<ring.length-1;i++){
          const atEdge=(k,m,z=0)=>{
            const ang=lerp(ring[i],ring[i+1],k);
            const p=v.clip(index,along+r*m*cos(ang),r*m*sin(ang));
            return [p[0],p[1]-z];
          };
          const depth=1-(i%4)*.047,l=atEdge(0,depth),r1=atEdge(.51,1),d=atEdge(.95,depth*.94);
          const mid=atEdge(.3,.63),source=launch[index?0:sin(ring[i])>0?0:1];
          if(a<=3)face(c,tone(3+i%3),[[source.x,source.y],l,r1,mid]);
          const rise=force*(index?9:3)*(1+.28*(i%3));
          face(c,tone(6+i%3),[l,r1,d,atEdge(.42,.9,rise)]);
          face(c,tone(10-i%2),[l,r1,atEdge(.37,.9,rise*.8)]);
          if(i%3===0)nick(c,mid,atEdge(.22,.98,rise*1.6),1.4,stone[10]);
        }
      }
      c.restore();
    });
  }

  function block(v,b,t){
    const {i,x,y,height,drop,wake,at,near}=b;
    const index=t<heave && near?0:1;
    if(t<wake || !v.clear[index])return;
    const center=v.point(x,y),pin=v.clip(index,x,y);
    if(hypot(center[0]-pin[0],center[1]-pin[1])>.5)return;
    const a=t-wake,k=t-at,depth=center[1]-v.root.y;
    const kick=near?out(a,-.6,4)*(1-ease(a,5,13)):0;
    const rise=out(k,-.5,7+i%4)*(1-ease(t,drop,drop+17+i%5));
    const load=ease(t,82,92)*(1-ease(k,-1,3));
    const impact=drop+17+i%5,hop=run(t,impact,impact+6);
    const bounce=4*hop*(1-hop),lift=kick*(3+i%4)+height*rise+1.8*bounce;
    const openness=.025+.09*kick+.15*load+.13*rise;
    const lag=rise*(.7+.3*ease(k,0,6)),turn=lag+.47*kick-.29*load;
    return {...b,center,depth,openness,turn,lift,rise,kick,load,index,
      alpha:ease(a,-1,2)*(1-ease(t,impact+4,impact+23))};
  }
  function hollow(c,v,b){
    const {i,x,y,cell,center,load,rise,kick,alpha,index}=b;
    const amount=.72+.19*load+.55*rise+.16*kick;
    const rim=cell.map(([u,w])=>v.clip(index,u,w));
    const bed=rim.map(p=>{const b=blend(p,center,.18*amount);b[1]+=2.8*amount;return b;});
    c.save();c.globalAlpha*=alpha;
    face(c,stone[0],rim);
    for(let j=0;j<rim.length;j++){
      const k=(j+1)%rim.length;
      if(rim[j][0]<rim[k][0]){
        face(c,tone(2+(i+j)%2),[rim[j],rim[k],bed[k],bed[j]]);
        nick(c,rim[j],rim[k],.76,tone(6+(i+j)%2));
      }
    }
    if(i<9){
      const r=hypot(x+8,y),tip=v.clip(index,-8+(x+8)*40/r,y*40/r);
      nick(c,center,tip,1.45,stone[1]);
    }
    c.restore();
  }

  // The lamina and bright bevel stay a fixed distance below the cap.
  // The same chipped facet returns to its socket on the way down.
  function drawStone(c,v,b){
    const {i,x,y,rake,roll,cell,rise,kick,load,alpha,center,lift,openness,turn,index}=b;
    const rim=cell.map(([u,w])=>{
      const along=u-x,side=w-y;
      const [px,py]=v.clip(index,x+along*(1-openness)+rake*3*rise,
        y+side*(1-openness)+roll*3*rise);
      const height=max(0,lift+turn*(rake*along+roll*side));
      return {base:[px,py],top:[px,py-height]};
    });
    const top=rim.map(p=>p.top),high=[center[0],center[1]-lift];
    const cap=top.map((p,j)=>blend(p,high,.09+((i+j*3)%5)*.022));
    c.save();c.globalAlpha*=alpha;
    for(let j=0;j<rim.length;j++){
      const k=(j+1)%rim.length,a=top[j],d=top[k],lo=rim[j].base,hi=rim[k].base;
      if(a[0]<d[0])continue;
      const h=lo[1]-a[1],g=hi[1]-d[1],shade=((j+3*i)%3)+2;
      const layer=(p,height,delta)=>[p[0],p[1]+min(height,delta)];
      const left=n=>layer(a,h,n),right=n=>layer(d,g,n);
      face(c,tone(shade-1),[a,d,hi,lo]);
      face(c,tone(shade+1),[a,d,right(6+j%3),left(4+i%3)]);
      face(c,tone(shade+3),[left(4),right(6),right(7.6),left(5.1)]);
      if(h>9){
        face(c,tone(shade),[left(7),right(9),blend(hi,lo,.48),lo]);
        nick(c,left(8),blend(hi,lo,.31),1.1,stone[1]);
      }
    }
    const tint=4+i%3+rise*2+kick-load;
    face(c,tone(tint-1),top);
    face(c,tone(tint),cap);
    for(let j=0;j<top.length;j++){
      const k=(j+1)%top.length,a=top[j],d=top[k],bright=a[1]<d[1];
      face(c,tone(tint+(bright?2:-2)),[a,d,cap[k],cap[j]]);
      if((i+j)%3===0)face(c,tone(tint+1),[cap[j],cap[k],blend(high,cap[j],.21)]);
      if(bright && rise+kick>.19)nick(c,a,d,.76,stone[10]);
    }
    const a=cap[i%cap.length],d=cap[(i+2)%cap.length];
    const crack=blend(blend(a,d,.26),high,.48);
    nick(c,a,crack,.72,tone(tint-3));
    nick(c,crack,blend(d,high,.58),.47,tone(tint-2));
    c.restore();
  }

  function splinter(c,[x,y],r,angle,tint){
    const dx=cos(angle)*r,dy=sin(angle)*r;
    const p=(u,v)=>[x+dx*u-dy*v,y+dy*u+dx*v];
    const l=p(-1,.14),a=p(-.39,-.68),b=p(.84,-.32),d=p(.67,.47),m=p(-.07,.03);
    face(c,tone(tint-3),[l,a,b,d,p(-.5,.68)]);
    face(c,tone(tint),[l,a,b,m]);
    face(c,tone(tint+2),[l,a,p(.26,-.47),p(-.51,-.21)]);
    face(c,tone(tint-1),[b,d,m]);
  }
  function shards(c,v,b,t,front){
    const {i,x,y,at,wake,near,drop}=b;
    for(let j=near?0:1;j<=2;j++){
      const born=j===0?wake:j===1?at:drop-2;
      const age=t-born,life=j===0?12+i%4:22+(i*3+j)%10;
      if(age<0 || age>=life+8)continue;
      const u=unit(age/life),hop=run(age,life,life+6),angle=i*2.41+j*.68;
      const d=(j===0?7:12+i%7)*u+hop*4;
      const [px,py]=v.clip(j===0?0:1,x+d*cos(angle),y+d*sin(angle));
      if((py>v.root.y)!==front)continue;
      const climb=j===0?9:j===1?24+i*13%26:10+i%9;
      const z=(j===2?b.height*.84:1)*(1-u)+climb*4*u*(1-u)+8*hop*(1-hop);
      c.save();c.globalAlpha*=1-ease(age,life,life+8);
      nick(c,[px-3,py],[px+3,py],1.15,'#141b22a0');
      if(age<5 && j!==2)nick(c,[px,py],[px,py-z],1.01,tone(9));
      splinter(c,[px,py-z],(j===0?1.35:j===1?2.2:3.1)+.38*(i%4),
        angle+u*(i%2?-4:3)+hop*.48,6+(i+j)%3);
      c.restore();
    }
  }
  function silt(c,v,b,t){
    if(b.i>=9)return;
    const late=t>=b.drop+12,age=t-(late?b.drop+12:b.at+1);
    const u=age/(late?28:19);
    if(u<=0 || u>=1)return;
    const d=out(u,0,1)*(late?9:5),length=hypot(b.x+8,b.y);
    const [x,y]=v.clip(1,b.x+(b.x+8)*d/length,b.y+b.y*d/length);
    const r=(late?6:4)*(1+.15*(b.i%4))*sin(PI*u*.91),sign=x<v.root.x?-1:1;
    const p=(a,h)=>[x+sign*a*r,y-h*r];
    c.save();c.globalAlpha*=min(1,u*6)*(1-u*u);
    c.fillStyle=late?'#947f69a0':'#d2be98ad';
    c.beginPath();c.moveTo(...p(-1.4,0));
    c.quadraticCurveTo(...p(-1.08,.13),...p(-.5,.71));
    c.bezierCurveTo(...p(-.34,1.65),...p(.59,1.49),...p(.73,.78));
    c.quadraticCurveTo(...p(1.42,.94),...p(1.75,.07));
    c.quadraticCurveTo(...p(.43,-.38),...p(-1.4,0));c.fill();
    face(c,'#f5e2c192',[p(-.54,.6),p(-.31,1.23),p(.04,1.33),p(.34,1.13),p(-.15,1)]);
    c.restore();
  }
  function impacts(c,s){
    const q=s.sequence,mark=s.targets[0]?.id;
    const hits=q.live?q.hits||[]:[
      {targetId:mark,x:458,y:232,z:0,at:contact,group:1},
      {targetId:mark,x:458+tap.push,y:232,z:0,at:rebound,group:2}
    ];
    for(const h of hits){
      const dt=q.t-h.at,high=h.group===2,life=high?15:9;
      if(dt<0 || dt>=life || !s.targets.some(t=>t.id===h.targetId && !t.tags?.['tag:invulnerable']))continue;
      const u=out(dt,-1,life),size=high?1:.58;
      c.save();c.globalAlpha*=1-ease(dt,3,life);
      for(let i=0;i<5;i++){
        const x=h.x+size*(i-2)*6*u,y=h.y-h.z;
        const p=[x,y-size*(13+(i*11)%22)*u];
        if(dt<7)nick(c,[h.x+(i-2)*2,y-1],p,1.58*size,tone(i%2?10:11));
        splinter(c,p,size*(1.5+i%3*.36),i+dt*.32,8+i%3);
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t}=q;
    if(q.idle || q.guard || q.settle || t<16 || t>=end)return;
    const space=A.direction.space(p,q);
    if(on('drumrock-hand'))hands(c,s.player??p,q,space,front);
    if(t<contact || q.live && !q.committed)return;
    const v=floorSpace(s,space);
    const surface=on('drumrock-slab') || on('drumrock-silt') || on('drumrock-flake') || on('drumrock-bed');
    const beds=surface?stones.map(b=>block(v,b,t)).filter(Boolean).sort((a,b)=>a.depth-b.depth):[];
    if(!front && on('drumrock-bed'))for(const b of beds)if(b.alpha>0)hollow(c,v,b);
    // Leave a central strip behind the performer. Only low foreground
    // plates and rolling dust pass in front of the planted feet.
    for(const b of beds){
      const near=b.depth>13 && (b.depth>b.height-5 || abs(b.center[0]-v.root.x)>18);
      if(near===front && b.alpha>0 && on('drumrock-slab'))drawStone(c,v,b);
      if((b.depth>0)===front && on('drumrock-silt'))silt(c,v,b,t);
    }
    if(on('drumrock-press'))pressure(c,v,q,front);
    if(on('drumrock-flake'))for(const b of beds)shards(c,v,b,t,front);
    if(front && on('drumrock-hit'))impacts(c,s);
  }

  (A.arts??={})[id]={
    id,title,element,tier,kind:'combo',ready:1798499700012,source:'Arena/samples/drumrock.js',
    idea:'跃进人群，探拳截住前排。双掌落地先把近敌弹起一点，碎岩刚落稳，后脚跟再往下一压，脚下和身后的石板猛地翻起，把追兵托到半空。',
    scale:'土石三阶。适合跳进两拨人之间，先震前排，再挑身后的追兵。比震地收得近，能留下对手接着打。两震之间要原地压住重心，前沿的敌人也可能被第一下震出回震范围。',
    poseNote:'起跳后可以转向。直拳一收，双手翻过头顶，腰先折，双掌拍实，肩胯再沉下去。重心倒回后踵，双臂一拔，岩板跟着起身。碎石还在飞就能换步。',
    inputSources:[
      {key:1,branch:'jump',detail:'起跳找落点，能在空中转向'},
      {key:2,branch:'punch',detail:'腾空探出直拳，收手时还能调整落点'},
      {key:3,ability:'quake',detail:'双掌砸地，岩块一落稳就压后踵，回震挑起追兵'}
    ],
    plan,study,poses,react,draw,drawLive:draw,
    layers:[
      {id:'drumrock-slab',name:'错岩回弹',at:102},
      {id:'drumrock-hand',name:'探拳落掌',at:66},
      {id:'drumrock-press',name:'掌震翻沿',at:72},
      {id:'drumrock-bed',name:'石槽下陷',at:91},
      {id:'drumrock-flake',name:'断角飞砂',at:105},
      {id:'drumrock-silt',name:'落岩扬尘',at:138},
      {id:'drumrock-hit',name:'命中迸屑',at:99}
    ]
  };
})();
