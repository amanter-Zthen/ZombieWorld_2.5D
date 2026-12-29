// Glint · E-01 K3 · BODY-001 · M-0009 jump → M-0007 kick → edgecall.
// Land just short of a row. Roll five leaf points across it and keep the row
// in reach. edgecall's staggered births stay, its long repeated shots go.
// The wide outer points reach beyond backwash's forward corners. There is
// no rear strike. A later branch could spend the last leaf on a pursuit.
//
// Written references, no external assets. For the positional choice compare
// https://www.leagueoflegends.com/en-us/champions/katarina/ (pickup slash)
// and https://www.warframe.com/en/game/warframes/kullervo (surrounding knives).
// https://doi.org/10.1371/journal.pone.0255670 Figs 3–5, planted rotation.
// Transfer the turn from one braced foot to the opposite shoulder.
// https://tips.clip-studio.com/en-us/articles/5211 Highlights/Shadows.
// Set the hot bevel right beside a dark step, including on the small tail.
// https://80.lv/articles/working-on-animated-vfx-concepts Upgrading the Effect.
// Give the light its own clock while the hard point stays on the hit line.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {shape,ramp,axes,light,thread,noise,clamp,mix,ease}=A.arts.lance.forge;
  const {min,max,cos,sin,PI,atan2,floor}=Math;
  const between=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
  const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const id='glint',title='折锋扫隙',element='E-01',tier=3;
  const join=44,land=63,contact=64,release=82,end=121;
  const response={push:9,span:14,lift:8,hang:22};

  // Each edge has one local axis. The end of that finite axis is shared by
  // contact, the steel, the road reflection and the first falling offcut.
  // Launch, lateral offset, throat, point, length, half-width, birth,
  // waiting distance, waiting height, flight height, rake, shoulder.
  const leaves=[
    [64,-43,16,64,37,7,44,-23,33,17,-.35,.58],
    [67,-21,12,72,44,7,46,-36,24,21,-.14,.49],
    [69,  0,10,80,51,8,49,-16,38,18, .08,.64],
    [72, 22,13,75,41,7,53,-31,16,16, .19,.52],
    [76, 43,17,67,45,7,57,-20,26,13, .38,.61]
  ].map(([go,side,near,far,len,width,born,back,high,z,rake,shoulder],i)=>
    ({go,side,near,far,len,width,born,back,high,z,rake,shoulder,i}));
  const flight=[0,.12,.30,.56,.81,.95,1];
  function head(d,t){
    const u=clamp((t-d.go+1)/6)*6,i=min(5,floor(u));
    return mix(d.near,d.far,mix(flight[i],flight[i+1],u-i));
  }
  const zones=[];
  for(let t=contact;t<release;t++)for(const d of leaves){
    if(t<d.go || t>d.go+5)continue;
    const tip=head(d,t),along=max(d.near,tip-d.len);
    zones.push({shape:'lane',at:t,until:t,anchor:land,along,side:d.side,
      reach:tip-along,width:d.width,group:1,response});
  }
  const plan={id,element,tier,path:['jump','attack','edgecall'],delivery:'strike',
    aim:'manual',steer:true,commit:join,focusAfter:2,release,tail:end,
    stops:[{actions:['jump'],steer:true},{actions:['jump','attack'],steer:true}],
    contact:{at:contact,strike:'bolt',cover:'solid',zones}};
  const jump=A.motionById('motion.jump'),cue=A.handoff(jump),start=352,landX=415;
  const rise=Array.from({length:join+1},(_,t)=>A.motionSample(jump,t));
  const study={
    inputs:[[1,'跳跃',0],[2,'攻击',cue],[3,'流锋过隙',join]],decisionSpan:[34,join],
    join,contact,peak:74,hold:1,recoverAt:release,fade:90,end,strike:'bolt',
    dust:[],response,tint:'#ffda93',
    beats:[[0,'蹬地起跳'],[cue,'抱膝拧胯'],[21,'凌空前蹬'],[29,'回膝换肩'],
      [36,'收肘屈膝'],[join,'反手引金'],[50,'肩后生翎'],[57,'分锋下落'],
      [land,'前脚踏实'],[contact,'左翼破空'],[69,'转腰放锋'],[74,'金翎齐展'],
      [76,'末翎贴地'],[release,'换步追身'],[92,'刃背折光'],[105,'金屑落地'],[end,'光尽']],
    // Only the final nineteen ticks are authored flight. A live jump keeps
    // its actual altitude, steering and contact until the third-key join.
    x:[...rise.map(({distance},t)=>[t,start+distance,t<=jump.wind?0:jump.distance/jump.active]),
      [52,405,1.13],[59,412.6,.93],[land,landX],[end,landX]],
    z:[...rise.map(({z},t)=>[t,z,t<jump.wind?0:4*jump.height/jump.active*(1-2*(t-jump.wind)/jump.active)]),
      [48,51,0],[54,44.6,-2.4],[59,25,-5.1],[land,0,-6.7],[64,0],[end,0]]
  };

  function poses({ready,key}){
    const takeoff=rise.slice(1,cue+1).map(({distance,z},i)=>{
      const t=i+1,p={x:start+distance,y:232,z,vx:distance-rise[i].distance,
        vy:0,vz:z-rise[i].z,walk:0,recover:0,fx:1,fy:0};
      return {t,q:A.nativePose(p,{motionId:jump.id,age:t,startZ:0},t).q};
    });
    // The first active kick is still low enough to check a standing target.
    // Refold the kicking leg and catch the descent on the opposite sole.
    const brace=(t,hip,angles,r,l)=>key(t,hip,angles,r,l,[6,-10,1],[-5,11,1]);
    return [ready(0),...takeoff,
      key(17,[.1,.5,16],[.18,.1,.65,-.09,-1],[13,-5,22],[-8,12,24],[6,7,15],[-5,-7,6]),
      key(19,[.8,2,15.6],[.02,.08,.7,-.51,-1],[14,-7,25],[-4,15,24],[6,16,11],[-5,-9,5]),
      key(21,[1,4,15.4],[-.27,.08,.47,-.88,1],[16,-9,25],[-6,14,24],[5,25,7],[-5,-8,8]),
      key(24,[.8,4.6,15.5],[-.47,-.14,.11,-1.04,2],[14,-12,23],[-9,8,26],[3,27,9],[-7,-7,11]),
      key(28,[.4,3.7,15.4],[-.34,-.22,-.44,-.86,1],[14,-6,20],[-12,3,26],[4,24,12],[-7,-8,8]),
      key(32,[-.4,2,15.9],[.12,-.23,-.77,-.51,-1],[5,10,21],[-15,-5,22],[6,12,14],[-6,-4,9]),
      key(36,[-1,.5,16],[.23,-.18,-.91,-.36],[-7,12,25],[-15,-4,19],[6,0,9],[-5,3,13]),
      key(40,[-1,-.4,15.4],[.11,-.08,-.35,.11],[4,12,27],[-13,3,20],[5,-6,8],[-6,8,14]),
      key(join,[0,-1,15],[.04,.04,.41,.43,-1],[13,5,29],[-6,12,21],[5,-10,8],[-4,10,15]),
      key(49,[1,-1,15.4],[-.1,.16,.88,.46,-1],[14,-8,32],[-3,13,23],[5,-11,7],[-4,12,13]),
      key(54,[1,-1,16],[.02,.23,1.03,.52,-2],[11,-13,29],[-1,16,25],[6,-12,5],[-4,13,9]),
      key(59,[.7,.3,15.3],[.23,.31,.86,.29,-2],[10,-12,22],[-5,19,26],[6,-12,6],[-5,13,4]),
      key(land,[-.7,1,13.3],[.47,.26,.56,.08,-2],[12,-7,16],[-10,19,22],[6,-11,4],[-5,11,1]),
      brace(66,[-1.5,2.9,8.4],[.82,.13,.27,-.26,-2],[16,3,10],[-13,14,16]),
      brace(69,[-1,3.2,8],[.73,-.04,-.18,-.48,-2],[15,15,10],[-16,4,19]),
      brace(72,[.5,3.9,9.3],[.6,-.14,-.72,-.57,-2],[6,27,14],[-13,-5,20]),
      brace(75,[1,3.2,10.7],[.47,-.24,-1.01,-.49,-1],[-9,21,19],[-14,-8,22]),
      brace(78,[.5,2.3,11.8],[.35,-.17,-.89,-.32,-1],[-11,14,23],[-12,-5,22]),
      brace(release,[-.4,.7,13.9],[.22,-.02,-.42,-.13,-1],[1,13,23],[-10,4,22]),
      key(88,[0,.4,15.4],[.13,.07,.03,.14],[8,10,21],[-7,10,24],[5,-6,4],[-5,11,1]),
      ready(96),ready(end)];
  }

  // The rehearsal target stands at (458,232). Find the first edge to
  // actually intersect it, including its radius, rather than using t64.
  const mark=zones.find(z=>A.street.touches({...z,x:landX+z.along,y:232+z.side,dx:1,dy:0},
    {x:458,y:232,r:10})).at;
  function react(age,base){
    const t=age+contact-mark;
    if(t<0)return base;
    const {span,hang,push,lift}=response,u=clamp(t/hang);
    return {x:base.x+push*(1-(1-clamp(t/span))**3),z:4*lift*u*(1-u),
      flash:max(0,23-t),stun:max(0,hang-t),recover:t<hang?0:max(0,hang+14-t)};
  }

  function frame(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const root=A.projected(space.root(min(t,land))),turn=atan2(dy,dx),sign=dx<0?-1:1;
    const ground=(a,b)=>({x:root.x+dx*a-dy*b,y:root.y+dy*a+dx*b});
    const point=(a,b,z=0)=>{const v=ground(a,b);return [v.x,v.y-z];};
    const grip=at=>A.performance.grip(A.projected(space.root(at)),{...q,t:at},1);
    // Match both legs of the cover test. Rendering and hit tests use the
    // same changing tail as the origin of the horizontal segment.
    function limit(d){
      if(!q.live||!s.map)return d.far;
      const a=max(d.near,head(d,t)-d.len),from=ground(a,d.side);
      if(A.street.trace(s,root,from,{cover:'solid'}))return 0;
      const wall=A.street.trace(s,from,ground(d.far,d.side),{cover:'solid'});
      return wall?max(0,a+wall.distance-.3):d.far;
    }
    return {q,t,dx,dy,turn,sign,root,point,limit,grip};
  }

  // Each piece is flat on one edge and notched on the other. A black lip,
  // cool hardening line, split gold spine and warm underside stay legible
  // when the animated reflection and all ribbons are disabled.
  function steel(c,d,line,len,w){
    const p=(u,v=0)=>line(-u*len,w*v),h=d.shoulder;
    const outline=[p(0),p(h,-1),p(.94,-.86),p(.78,-.13),p(1,.48),p(.68,.74),p(.22,.28)];
    shape(c,outline,'#211729');
    const crown=ramp(c,p(.92),p(0),[[0,'#984439'],[.16,'#ef9742'],[.36,'#fff8cf'],
      [.48,'#fffdfa'],[.51,'#e7ae55'],[.71,'#fedc85'],[1,'#ffffff']]);
    const tip=p(.012),tang=p(.72,-.13);
    shape(c,[tip,p(h,-.88),p(.90,-.76),tang],crown);
    shape(c,[tip,p(.25,.19),p(.68,.61),p(.936,.45),tang],
      ramp(c,p(.93),tip,[[0,'#d87038'],[.21,'#782938'],[.38,'#293752'],[.73,'#60708d'],[1,'#fff5cc']]));
    shape(c,[p(.025),p(.58,-.19),p(.80,-.08),p(.63,.035)],'#ffe7a2');
    shape(c,[p(.14,-.21),p(h,-.89),p(.89,-.76),p(h,-.67)],'#fffef4');
    shape(c,[p(.20,.18),p(.68,.58),p(.93,.43),p(.68,.40)],'#ffb758');
    shape(c,[p(h,-.65),p(.81,-.62),p(.735,-.31),p(.64,-.29)],'#65323c');
    shape(c,[p(.63,-.60),p(.78,-.56),p(.726,-.39)],'#fff5be');
    shape(c,[p(.114),p(.665,.095),p(.697,.25)],'#bd8356');
  }

  function flare(c,at,span,w,angle,alpha){
    if(alpha<=0)return;
    c.save();c.globalAlpha*=alpha;
    const a=axes(at,cos(angle),sin(angle));
    light(c,at,span*1.3,w*1.5,.48,'#ffbe64',angle);
    shape(c,[a(-span),a(-1,-.84),a(.9,-w),a(1.3,-.8),a(span*.55),
      a(.7,.85),a(-.85,w*.85),a(-1.25,.64)],'#fff9cf');
    shape(c,[a(-span*.65),a(0,-.57),a(span*.42),a(0,.63)],'#ffffff');
    c.restore();
  }

  // The reflected window slides from the split tang to the tip, then
  // outruns the slowing foil. Limit the free flash to the real open lane.
  function polish(c,B){
    const {line,len,w,age,angle,d,room}=B;
    const u=ease(age,-10,3),k=.80*(1-u),x=-len*k;
    if(age<3 && age>=-10){
      const width=w*min(1,k/d.shoulder),hot=pulse(age,-10,-7,1,3);
      c.save();c.globalAlpha*=hot;
      shape(c,[line(x-3,-width*.72),line(x+.7,-width*.72),line(x+4,.35*width),line(x+1,.38*width)],'#fffef1');
      shape(c,[line(x-5,-width*.68),line(x-4.4,-width*.72),line(x-.3,.29*width),line(x-1,.35*width)],'#fff7dc');
      c.restore();
    }
    const glint=pulse(age,-8,-2,3,10);
    const at=line(x+min(room,2*max(0,age-2)),-w*min(k,.46));
    flare(c,at,(d.i===2?20:13)*glint,7*glint,angle-.13,glint);
  }

  function piece(v,d){
    const {t,point,root,dx,dy,sign}=v,age=t-d.go;
    if(age>=15 || t<=d.born)return;
    const span=v.limit(d);
    if(span<=d.near)return;
    const grow=ease(t,d.born,d.born+9),open=ease(t,d.born+3,d.go-1);
    const roll=ease(t,d.born,d.go-2),spent=ease(age,5,15);
    const x=min(span,head(d,t)),z=d.z+(1-open)*(root.z+d.high-d.z);
    const side=mix(d.side*.21,d.side,open);
    const radius=mix(d.back,x,open);
    const tip=point(radius,side,z);
    // The compact, folded stock fits behind the wrist. It draws to full
    // length only in the live corridor, so the rear never reads as a hit.
    const angle=v.turn+sign*(d.rake*(1-roll)-.53*(1-open)+.32*spent);
    const stock=min(d.near+5,d.len*mix(.10,.5,grow));
    const len=min(d.len,max(stock,x-d.near))*(1-.77*spent);
    const w=d.width*(d.i===2?1:.87)*min(1,len/29)*(1-.78*spent);
    // At the north curb the hand uses the softened jump projection. Give
    // the folded tail its own margin until the point reaches the live line.
    if(age<0){
      const guard=min(point(d.near,d.side,d.z)[1],15+max(0,len*sin(angle))+w);
      if(tip[1]<guard+6)tip[1]=guard+6*Math.exp((tip[1]-guard-6)/6);
    }
    const line=axes(tip,cos(angle),sin(angle),sign);
    const depth=(radius-.4*len)*dy+side*dx;
    return {d,age,span,x,z,side,angle,line,len,w,depth,tip,open,room:span-x,
      alpha:pulse(t,d.born,d.born+3,d.go+5,d.go+14)};
  }

  // A hand cuts across the waist. Its wake stays in the joint's actual
  // history and breaks up before the final metal point leaves the frame.
  function cast(c,v,front,pieces){
    const {t,grip,dx}=v;
    if(t<=join || t>=81)return;
    if(front!==grip(t).front)return;
    const at=t,start=max(join,at-8),where=[];
    for(let i=0;i<=7;i++){
      const h=grip(mix(start,at,i/7));
      where.push([h.x,h.y]);
    }
    const p=pulse(t,join,50,74,81),pull=pulse(t,50,54,61,68);
    thread(c,where,1.25+1.2*pull,'#ffa748',.89*p,{glow:.75});
    const palm=where.at(-1);
    light(c,palm,10,7,.47*p,'#ffc660');
    if(t<64)for(const b of pieces){
      const {d}=b,k=pulse(t,d.born,d.born+2,d.born+5,d.born+10);
      if(!k)continue;
      const to=b.line(-b.len*.63),path=[];
      for(let i=0;i<=8;i++){
        const u=i/8,[x,y]=between(palm,to,u),h=sin(PI*u);
        path.push([x+dx*h*3,y-h*min(8+4*d.i,max(0,y-8))]);
      }
      thread(c,path,.77,'#ffc665',k,{glow:.5});
    }
  }

  // A single oblique fold passes across the fan. Each successive facet
  // receives the reflected light late and lets go before its neighbour.
  function sail(c,v,B){
    const {d,age,line,len,tip}=B;
    const e=pulse(age,-4,1,5,12);
    if(e<=0)return;
    const a=v.point(9,d.side*.17,14),b=line(-len*.43),h=v.point(5,d.side*.84,10);
    const curl=between(h,b,.32),fold=between(h,tip,.52);
    shape(c,[a,curl,b,tip,fold],ramp(c,a,tip,[[0,'rgba(255,145,51,0)'],
      [.48,'rgba(232,114,43,'+(.23*e)+')'],[1,'rgba(255,239,159,'+(.55*e)+')']]));
    const step=max(0,min(1,(age+1)/12)),path=[];
    for(let i=0;i<=9;i++){
      const u=mix(.64*step,.91,i/9);
      path.push(between(between(a,h,u),between(h,tip,u),u));
    }
    thread(c,path,1.1*e,'#ffc34a',e,{glow:.55});
    shape(c,[line(-len*.96,1.4),line(-len*.48,1.7),line(-len*.71,2.3)],'#fff1c2');
  }

  function gleamRoad(c,v,B){
    const {age,side,x,open,len}=B,k=pulse(age,-5,0,6,13);
    if(!k)return;
    const a=v.point(x-min(x,len)*.5,side),r=9+len*.5*open;
    light(c,a,r,7,.23*k,'#ffa347',v.turn);
    const q=axes(a,v.dx,v.dy);
    c.save();c.globalAlpha*=k;
    shape(c,[q(-r*.68,1),q(0,-2.5),q(r*.73),q(2,2.3)],'rgba(52,29,45,.38)');
    shape(c,[q(-r*.5,1.7),q(2,.3),q(r*.69,-.7),q(4,1.6)],'#ffda89');
    c.restore();
  }

  // The five pairs of offcuts turn edge-on as they fall, skip once, then
  // go cold. Their anchors survive a turn or another skill after release.
  function offcuts(c,v,d,front){
    const {t,point,dx,dy}=v;
    if(t<=d.go+5 || t>=d.go+45)return;
    const far=v.limit(d);
    if(far<=d.near)return;
    for(let i=0;i<2;i++){
      const seed=d.i*3+i,age=t-d.go-5-i*2;
      const span=17+6*noise(seed,1),u=age/span;
      if(u<=0||u>=1.72)continue;
      const a=max(d.near-3,far-2-i*13-(9+9*noise(seed,2))*(1-(1-min(1,u))**2));
      const b=d.side+(noise(seed,3)-.5)*14*min(1,u);
      if(front!==(a*dy+b*dx>=0))continue;
      const z=u<=1?d.z*(1-u*u)+22*u*(1-u):3.5*sin((u-1)*PI/.72);
      const p=point(a,b,z),angle=v.turn+(i?-1:1)*u*(3.4+seed*.22);
      const line=axes(p,cos(angle),sin(angle)),w=.3+1.1*Math.abs(cos(u*8.2+seed));
      const len=(i?3.4:5.5)*(1-.46*min(u,1));
      c.save();c.globalAlpha*=pulse(u,0,.14,1.03,1.72);
      shape(c,[line(-len),line(-.8,-w),line(len,.18),line(.7,w)],'#bb673c');
      shape(c,[line(-len),line(-.8,-w),line(len,.18)],'#fff5b2');
      if(u>=.95&&u<1.1)light(c,point(a,b),6,2,.43,'#ffba5c');
      c.restore();
    }
  }

  function strikes(c,v){
    const {q,t,turn,sign}=v;
    const hits=q.live?q.hits||[]:[{at:mark,x:458,y:232,z:0}];
    for(const h of hits){
      const age=t-h.at,k=1-ease(age,1,11);
      if(age<0 || !k)continue;
      const p=[h.x,h.y-(h.z||0)-18];
      flare(c,p,21*k,11*k,turn+sign*.39,k);
      for(let i=0;i<4;i++){
        const a=turn+sign*[-1.26,-.43,.39,1.07][i],r=axes(p,cos(a),sin(a));
        const len=[15,28,19,12][i],start=len*(1-k),tip=len*(1-.67*k);
        shape(c,[r(start),r(start+.23*(tip-start),-k),r(tip),r(start+.38*(tip-start),k)],
          i%2?'#fffaca':'#ffab48');
      }
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t}=q;
    if(q.idle||q.guard||q.settle||t<join||t>=end||q.live&&!q.committed)return;
    const v=frame(p,s),pieces=leaves.map(d=>piece(v,d)).filter(Boolean).sort((a,b)=>a.depth-b.depth);
    if(on('glint-call')&&!q.detached)cast(c,v,front,pieces);
    for(const B of pieces){
      if(!front && on('glint-pave'))gleamRoad(c,v,B);
      if(front!==(B.depth>=0))continue;
      c.save();c.globalAlpha*=B.alpha;
      if(on('glint-fold'))sail(c,v,B);
      if(on('glint-edge'))steel(c,B.d,B.line,B.len,B.w);
      if(on('glint-light'))polish(c,B);
      c.restore();
    }
    if(on('glint-chips'))for(const d of leaves)offcuts(c,v,d,front);
    if(front&&on('glint-hit'))strikes(c,v);
  }

  A.arts[id]={
    id,title,element,tier,kind:'combo',source:'Arena/samples/glint.js',ready:1798499700022,
    idea:'跳起前蹬，收膝时挑准落脚处。五枚燕尾金翎从肩后错落展开，脚一沾地便拧腰拂掌，锋光从一侧掠过身前，最后一翎压低擦过另一侧。',
    scale:'三阶金系连招。适合落在横排敌人面前，五翎只扫前方，每人受一击，挑起后仍在近处。放弃「流锋过隙」的纵深和连击，换来两翼的宽度。末翎飞尽就能追身。',
    poseNote:'右脚蹬出，收膝换腿。左脚先落，后脚压稳，肩膀顺着转胯送出右掌。掌已收回，刃光仍向外走。',
    inputSources:[
      {key:1,branch:'jump',detail:'起跳找落点，方向键调整身位'},
      {key:2,branch:'kick',detail:'凌空前蹬，收膝换腿时仍能调整落点'},
      {key:3,ability:'edgecall',detail:'朝选定方向落步，五翎依次扫过前方横排'}
    ],
    plan,study,poses,react,draw,drawLive:draw,
    layers:[
      {id:'glint-edge',name:'燕尾金翎',at:70},
      {id:'glint-call',name:'反掌牵金',at:54},
      {id:'glint-light',name:'错面流光',at:68},
      {id:'glint-fold',name:'展翎折影',at:73},
      {id:'glint-pave',name:'金映街面',at:74},
      {id:'glint-hit',name:'交锋迸芒',at:mark+2},
      {id:'glint-chips',name:'碎翎轻弹',at:91}
    ]
  };
})();
