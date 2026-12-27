// E-02 · Both cuts share the same hand-to-ground release. Only the slide
// sends the runners across open pavement. The plant takes over at contact.
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {sin,cos,PI}=Math, clamp=x=>Math.max(0,Math.min(1,x));
  const run=(t,a,b)=>clamp((t-a)/(b-a));
  function ease(t,a,b){const u=run(t,a,b);return u*u*(3-2*u);}
  const mix=(a,b,u)=>a+(b-a)*u;
  const combo={mark:31,x:393,hit:62,pulses:[92,137,182],release:204,end:236};
  const single={mark:12,x:425,hit:28,pulses:[52,84,116],release:136,end:168};
  const stamp=1798312975879;

  function skill(cfg) {
    const {mark,x,hit,pulses,release,end}=cfg, solo=cfg===single;
    const plant=mark+6, back=16;
    return {
      id:solo?'briarbind':'briar', title:solo?'缠藤':'游藤绞缚',
      tier:2,element:'E-02',kind:solo?'single':'combo',ready:stamp,
      ...(solo?{parent:'briar'}:{}),
      idea:solo?'贴身按掌种藤，藤梢就近攀上对手。抽手后，细根自己钻入地缝，主藤分三次绞紧。':
        '借滑步送出游藤，几股细藤贴地穿插，抢在身前缠住远处的目标。人已撤开，斜绕的主藤仍在收紧。',
      scale:'K2 · 只束缚一个目标，三次收紧后枯脱。'+(solo?'单练从近身开始。':'位移延长送藤距离，束缚范围保持不变。'),
      poseNote:'沿用 BODY-001 守势。'+(solo?'近身沉肩，压腕贴地放藤，随后抽手。':'下铲分支改为低滑送藤，与单招共用落掌和提腕。'),
      study:{
        join:plant,contact:hit,peak:pulses[0]+2,end,hold:solo?2:3,
        recoverAt:pulses[0]+16,unbind:release,
        focus:solo?[2,8,13,20,.68]:[16,26,32,41,.78],
        inputs:solo?[[2,'缠藤',0]]:[[1,'位移',0],[2,'缠藤',mark]],
        beats:[...(solo?[[0,'近身起势']]:[[0,'沉胯'],[10,'贴地滑进']]),[mark,'探掌引藤'],
          [plant,'落掌'],[plant+4,solo?'近身攀附':'游藤竞进'],[hit,'缠足'],[hit+12,'斜缠扎根'],
          [pulses[0],'初绞'],[pulses[0]+16,'人已收招 · 藤仍束缚'],[pulses[1],'再绞'],[pulses[2],'末绞'],
          [release-9,'枯卷'],[release,'松绑'],[end,'归静']],
        x:[...(solo?[[0,x],[6,x-1]]:[[0,360],[6,357.5],[13,366,2.6],[21,386,1.8]]),
          [mark,x],[mark+6,x+1],[mark+10,x+1.3],[mark+15,x-1],
          [mark+25,x-back*.7,-back*.07],[mark+34,x-back-1],[mark+43,x-back],[end,x-back]],
        z:[[0,0],[end,0]],response:{push:0,span:16,lift:0,hang:0},dust:[]
      },
      layers:[
        {id:'hook',name:'游藤斜缚',at:hit+29},
        {id:'bud',name:'掌心抽芽',at:plant-1},
        {id:'thorn',name:'分根钻地',at:hit+34},
        {id:'leaf',name:'攀枝与细梢',at:hit+47},
        {id:'pulse',name:'绞紧刺击',at:pulses[1]+2},
        {id:'drain',name:'汲取微光',at:pulses[1]+5},
        {id:'shed',name:'枯藤脱落',at:release+6},
        {id:'shade',name:'贴地藤影',at:hit+19}
      ],
      react(age,base) {
        const t=hit+Math.round(age*1e6)/1e6;
        const pulse=pulses.filter(at=>t>=at).length;
        if(t>=release)return {control:null,pulse};
        const dt=t-(pulse?pulses[pulse-1]:hit),force=(1-clamp(dt/11))**2;
        const shiver=(pulse%2?1:-1)*sin(dt*1.84)*force;
        return {x:base.x+1.6*shiver,z:0,control:'bound',pulse,
          flash:(pulse?22:18)*force,stun:release-t,recover:pulse?11*force:0};
      },
      poses({key,ready,load}){
        // Same hand trace relative to the release mark in both cuts. The
        // foot that brakes the slide stays planted until the palm peels off.
        const opening=solo?[ready(0),load(6,1)]:[
          ready(0),load(6,2.5),
          key(11,[0,1,11],[.59,.05,.4,.12,-2],[9,-4,14],[-8,15,20],[5,-10,2],[-5,6,4]),
          key(16,[0,1,8],[.16,-.07,-.36,-.3],[8,14,14],[-7,-7,17],[5,-11,2],[-5,17,3]),
          key(22,[0,0,6.7],[-.06,.08,-.28,-.13,1],[9,13,12],[-8,-10,16],[6,-9,1],[-5,17,1]),
          key(27,[0,1,8],[.13,.1,.26,.25],[10,4,11],[-8,4,24],[6,-9,1],[-5,12,1])
        ];
        return [...opening,
          key(mark,[0,1,10],[.23,.15,.42,.34,-1],[10,4,15],[-8,12,25],[6,-9,1],[-5,10,1]),
          key(mark+3,[0,2,9],[.62,.05,-.28,.08,-2],[9,12,10],[-8,3,28],[6,-9.5,1],[-5,9.5,1]),
          key(plant,[0,1,8],[.91,-.01,-.72,-.15,-3],[6,13,3.18],[-7,-6,25],[6,-10,1],[-5,9,1]),
          key(plant+4,[-1,0,6.5],[1.1,.04,-.97,.14,-4],[6,12.7,3.18],[-5,-9,22],[6,-10.3,1],[-5,8.7,1]),
          key(mark+15,[0,-1,9.5],[.73,.1,-.65,.12,-2],[8,16,8],[-8,-8,24],[6,-8,1],[-5,11,1]),
          key(mark+21,[0,-2,13],[.18,.11,-.15,.11],[8,14,16],[-8,0,20],[6,-9,4],[-5,14,1]),
          key(mark+26,[0,-1,15],[-.11,.04,.28,.18],[9,8,20],[-7,10,21],[5,-10,1],[-5,13,2]),
          key(mark+34,[1,-1,12],[.31,.1,.46,.25,-1],[10,-1,16],[-7,12,23],[5,-6,1],[-5,9,4]),
          key(mark+43,[0,0,15],[.14,.08,.31,.21],[9,2,18],[-6,12,24],[5,-7,1],[-5,6,1]),
          key(pulses[0]+11,[0,0,16.4],[.08,.01,.25,.2],[8,4,19],[-6,11,24]),
          ready(pulses[0]+16),ready(end)
        ];
      },
      draw(c,p,s,front,on){paint(c,p,s,front,on,cfg);}
    };
  }
  arts.briar=skill(combo);
  arts.briarbind=skill(single);

  function fill(c,color,points) {
    c.beginPath(); for(const [x,y] of points)c.lineTo(x,y);
    c.closePath(); c.fillStyle=color; c.fill();
  }
  function curve([a,b,d,e],u) {
    const v=1-u;
    return [0,1].map(i=>a[i]*v*v*v+3*u*v*(v*b[i]+u*d[i])+u*u*u*e[i]);
  }
  // Uneven thickness, dark cambium, an off-center ridge and a sliver of sap.
  // Width tapers independently of the moving tip, down to a hairline twig.
  function strand(c,at,head,width,dry=false,shade=false) {
    if(head<=0)return;
    const a=[],b=[],ridge=[],tip=[];
    const n=width<1?8:22;
    for(let j=0;j<=n;j++) {
      const v=j/n,u=head*v,[x,y]=at(u),[tx,ty]=at(u+.004);
      const len=Math.hypot(tx-x,ty-y)||1;
      const r=width*(.98-.49*v+.12*sin(u*15+x*.04))*Math.min(1,6*(1-v),head*5);
      const offset=k=>[x+(ty-y)*r*k/len,y-(tx-x)*r*k/len];
      a.push(offset(1)); b.unshift(offset(-1)); ridge.unshift(offset(.38*sin(11*u+head)));
      tip.unshift(offset(.72));
    }
    if(shade){fill(c,'#101e20ba',[...a,...b]);return;}
    fill(c,dry?'#5a3a29':'#172b1c',[...a,...b]);
    if(width<1)return;
    fill(c,dry?'#a77a48':'#829948',[...a,...ridge]);
    fill(c,dry?'#d8b575':'#e0e78d',[...a,...tip]);
  }
  const stem=(c,path,head,w,dry)=>strand(c,u=>curve(path,u),head,w,dry);

  function blade(c,[x,y],angle,length,dry=false) {
    if(length<.5)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(length/10,length/10);
    fill(c,dry?'#805831':'#254027',[[0,0],[4,-2],[9,-2.2],[12,-3],[7,.5],[3,1]]);
    fill(c,dry?'#c39754':'#a6c963',[[0,0],[4,-2.3],[11,-2.7],[5,-.5]]);
    c.restore();
  }

  function cast(c,p,q,cfg) {
    const h=A.performance.hand(p,q), age=q.t-cfg.mark;
    const g=ease(age,-6,4)*(1-run(age,7,15));
    for(let i=0;i<3;i++){
      const a=-1.55+i*.83+.27*sin(q.worldTick*.15+i);
      blade(c,[h.x,h.y],a,(11-i*1.9)*g);
    }
  }

  // Travel is anchored to the palm's planted world coordinate. Advect the
  // crests at different speeds, then follow the lead tip with each tail.
  function runners(c,t,cfg,shade,live) {
    const start=cfg.mark+6,x0=cfg.x+14,span=448-x0;
    if(t<=start || t>=cfg.hit+21)return;
    const short=cfg===single;
    for(const i of [2,0,1]) {
      const launch=start+i, arrive=cfg.hit+i*1.5, u=run(t,launch,arrive);
      // Vary the leading strand twice over the approach. All three tips
      // remain short of the ankle until their individual arrival marks.
      const head=u+.11*sin(PI*u)*sin(2*PI*u+2.15*i);
      const tail=ease(t,arrive-(short?3:7),arrive+14);
      if(head<=tail)continue;
      const at=f=>{
        const v=mix(tail,head,f);
        const phase=v*(short?5:12+i*2.3)-.24*(t-launch)+i*1.7;
        const ripple=sin(phase)+.22*sin(phase*1.8+1.7);
        const y=232+sin(PI*v)*(ripple*(short?2.1:4.2)+[0,2.1,-2.5][i])-v*2;
        const crest=sin(f*PI*.5)*(1-ease(t,arrive,arrive+8));
        if(live){
          const {from,to}=live,dx=to.x-from.x,dy=to.y-from.y,len=Math.hypot(dx,dy)||1;
          const side=y-232+v*2;
          return [from.x+dx*v-side*dy/len,from.y+dy*v+side*dx/len+(shade?2:-crest*2.3)];
        }
        return [x0+span*v,y+(shade?2:-crest*2.3)];
      };
      strand(c,at,1,(i===0?3.1:2.1)*(1-tail),false,shade);
      if(!shade && head<1)blade(c,at(1),-.31+.5*sin(t*.28+i),Math.min(5,span*(1-head)));
    }
  }

  // The trial lanes are longer than the review mark. Weave in the ground
  // plane between the two collision-checked anchors. The tips trade the lead
  // while each advances monotonically, even on a very short cast at a wall.
  function groundRun(c,t,cfg,shade,q) {
    const start=cfg.mark+6;
    if(t<=start || t>=cfg.hit+8)return;
    const {from,to}=q.vine, dx=to.x-from.x, dy=to.y-from.y;
    const len=Math.hypot(dx,dy), short=cfg===single;
    if(len<2 || dx*q.dx+dy*q.dy<1)return;
    const spread=Math.min(short?3.4:5,len*.065), scale=Math.min(1,len/12);
    const heading=Math.atan2(dy,dx);
    for(const i of [2,0,1]) {
      const launch=start+i*(short ? .4 : .8), arrive=cfg.hit+i*.6;
      const u=run(t,launch,arrive);
      const head=u+.09*sin(PI*u)*sin(2*PI*u+i*2.1);
      const tail=ease(t,arrive-(short?4:10),arrive+6.5);
      if(head<=tail)continue;
      const at=f=>{
        const v=mix(tail,head,f), phase=v*(7+len*.065)-.19*(t-launch)+2.1*i;
        const arc=sin(PI*v);
        const side=spread*arc*(sin(phase)+.16*sin(2.3*phase));
        const lift=scale*arc*(shade ? -1.5 : 1.2+.8*sin(phase+.6));
        return [from.x+dx*v-side*dy/len,from.y+dy*v+side*dx/len-lift];
      };
      const width=(i===0?2.8:1.9)*scale*(1-tail);
      strand(c,at,1,width,false,shade);
      if(!shade && head<1) {
        const size=Math.min(4.6,len*(1-head)*.55,len*head*.35);
        blade(c,at(1),heading+.38*sin(t*.32+i*2.1),size);
      }
    }
  }

  // One climbing shoot crosses the lower leg, passes behind the waist,
  // emerges to cross the chest diagonally and ends in a small crooked hook.
  function coil(c,age,front,target,tight,wilt,entry) {
    if(age<0 || wilt>=1)return;
    const flex=1-.21*tight+.28*wilt, lean=target.x-458;
    const lift=1-.16*tight-.6*wilt;
    const paths=[
      [entry || [-11,-2],[-8,6],[15,-7],[14,-15]],
      [[14,-15],[20,-23],[-24,2],[-15,-13]],
      [[-15,-13],[-10,-21],[12,-22],[11,-33]],
      [[11,-33],[9,-38],[5,-33],[5,-28]]
    ];
    c.save(); c.translate(458,232); c.globalAlpha*=1-wilt;
    paths.forEach((path,i)=>{
      if(front!==(i%2===0))return;
      const u=run(age,i*6,i*6+7);
      const points=path.map(([x,y])=>[x*flex-lean*y*.04,y*lift]);
      stem(c,points,u,[4.5,4,3.7,1.9][i],wilt>.14);
      if(front && u>.62){
        const [x,y]=curve(points,.44), g=run(u,.62,.88);
        fill(c,wilt>.14?'#c99960':'#a2c254',[[x-2,y],[x+1,y-2],[x-2*g,y-6*g]]);
      }
    });
    c.restore();
  }

  // Branches sprout at different nodes. Fork coordinates are local to the
  // parent branch, so every growing tip shares its own moving attachment.
  const roots=[
    [0,14,2.5,[[-10,-1],[-15,7],[-21,-2],[-28,6]],[[.38,-7,7],[.8,-9,-4]]],
    [5,18,2.3,[[-5,1],[13,6],[12,-5],[31,5]],[[.6,6,9],[.86,14,-2]]],
    [11,23,1.8,[[8,-4],[16,-2],[19,-13],[34,-8]],[[.46,1,-8],[.66,12,6]]],
    [16,18,1.55,[[2,0],[9,5],[-10,6],[-11,13]],[[.69,-9,2]]]
  ];
  const sprigs=[
    [5,24,2.2,[[10,-9],[26,-15],[13,-25],[38,-38]],[[.25,15,-2],[.76,2,-13],[.88,12,2]]],
    [10,23,2.1,[[-11,-12],[-24,-15],[-9,-32],[-27,-40]],[[.28,-14,-9],[.55,-13,3],[.81,5,-13]]],
    [16,26,1.55,[[9,-27],[15,-36],[28,-36],[21,-54]],[[.45,-2,-10],[.76,12,-3]]],
    [24,19,1.17,[[16,-18],[31,-18],[23,-32],[34,-27]],[[.65,9,6]]],
    [22,28,1.07,[[-8,-8],[-23,-10],[-29,-4],[-34,-21]],[[.53,-8,-4],[.78,7,-9]]]
  ];
  function branches(c,t,age,worldTick,ground,tight,wilt) {
    if(age<0 || wilt>=1)return;
    c.save(); c.translate(458,232); c.globalAlpha*=1-wilt;
    for(const [i,[delay,duration,r,points,forks]] of (ground?roots:sprigs).entries()){
      const g=ease(age,delay,delay+duration);
      if(!g)continue;
      const wave=sin(worldTick*.12+2*i), dry=wilt>.1+i*.06;
      const path=points.map(([x,y],j)=>ground?[x,y+j*wilt]:
        [x*(1-.11*tight)+j*.71*wave,y*(1-.16*tight-.78*wilt)+j*.31*wave]);
      stem(c,path,g,r,dry);
      for(const [u,dx,dy] of forks){
        if(g<u)continue;
        const [x,y]=curve(path,u);
        const k=ease(age,delay+duration*u,delay+duration+9);
        const y1=dy*(1-wilt);
        const fork=[[x,y],[x+dx*.63,y+y1*.36],[x+dx*.42,y+y1*.69],[x+dx,y+y1]];
        stem(c,fork,k,Math.min(1.25,r*.56),dry);
        if(!ground){
          const f=curve(fork,.66);
          stem(c,[f,[f[0]-dy*.25,f[1]-4],[f[0]+dx*.22,f[1]-4],[f[0]-dy*.48,f[1]-8]],ease(k,.64,1),.76,dry);
          blade(c,curve(fork,k),Math.atan2(y1,dx)+.25*wave,(6+i%3)*k,dry);
        }
      }
      const [x,y]=curve(path,g);
      if(ground){
        const s=ease(g,.78,1);
        fill(c,'#172421',[[x-6*s,y],[x,y-1.5*s],[x+5*s,y-1],[x+s,y+1.5*s]]);
        const kick=run(age,delay+duration-4,delay+duration+10);
        for(let j=0;j<3;j++){
          const px=x+(j-1)*11*kick,py=y-4*kick*(1-kick)*(5+j*3),w=2.6*(1-kick)*s;
          fill(c,j===1?'#bc996e':'#79654d',[[px-w,py],[px,py-w],[px+w,py+.6*w]]);
        }
      } else {
        const a=Math.atan2(y-path[2][1],x-path[2][0]);
        blade(c,[x,y],a+.3*wave,(i===0?11:8)*g,dry);
        blade(c,curve(path,g*.82),a+(i%2?1:-1),6*g,dry);
      }
    }
    c.restore();
  }

  function squeeze(c,target,dt) {
    if(dt>=13)return;
    const u=dt/13;
    c.save();c.translate(target.x,214);c.rotate(-.61+.16*target.pulse);c.globalAlpha*=1-u;
    for(let i=0;i<9;i++) {
      const a=i*2.4+target.pulse, x=cos(a), y=sin(a);
      const r=7+u*(9+i*1.55),l=4+(i*3%7)*(1-u),w=i%3?1:1.7;
      fill(c,i%3?'#c6d578':'#fff2c5',[[x*r,y*r],[x*(r+3)+y*w,y*(r+3)-x*w],
        [x*(r+l),y*(r+l)],[x*(r+3)-y*w,y*(r+3)+x*w]]);
    }
    c.restore();
  }

  // Three small glints travel down the wound stem into the root. This
  // reads as a brief drain without adding a counter or a persistent marker.
  function drain(c,target,dt) {
    if(dt>=20)return;
    c.save();c.translate(target.x,232);
    const vein=[[10,-29],[4,-17],[-12,-19],[-14,1]];
    for(let i=0;i<3;i++){
      const u=(dt-i*2)/15;
      if(u<0 || u>=1)continue;
      const [x,y]=curve(vein,u);
      c.globalAlpha=1-u*u;
      const g=c.createRadialGradient(x,y,0,x,y,5);
      g.addColorStop(0,'#ffd680ab');g.addColorStop(1,'#c9904d00');
      c.fillStyle=g;c.fillRect(x-5,y-5,10,10);
      fill(c,'#fff0af',[[x-1.6,y],[x+1.8,y-4],[x+1.6,y],[x-1,y+2]]);
    }
    c.restore();
  }

  function shed(c,t,release){
    for(let i=0;i<13;i++) {
      const u=run(t,release-8+i,release+14+i);
      if(!u || u>=1)continue;
      const side=i%2?1:-1;
      const x=458+side*(10+i*13%18+8*u)+3*sin(i+u*5), y=232-(13+i*19%33)*(1-u*u)+3*u;
      blade(c,[x,y],i*1.35+side*3*u,(7+i%4)*(1-run(u,.6,1)),true);
    }
  }

  function paint(c,p,s,front,on,cfg) {
    const q=s.sequence, trial=q.live && q.trial===true;
    const {hit,mark,pulses,release}=cfg;
    // Contact owns the bind clock. Only the plant stretches. The planted
    // hand and the caster's recovery continue at ordinary action speed.
    const t=trial && q.t>hit ? hit+(q.t-hit)*(q.vine?.timeScale ?? 1) : q.t;
    if(t<mark-6 || t>=release+26)return;
    if(q.live && !q.vine && !q.committed)return;
    if(front && on('bud') && !q.detached && !q.guard && t<mark+15)cast(c,p,q,cfg);
    if(!q.live || q.vine){
      if(on(front?'hook':'shade')){
        if(trial)groundRun(c,t,cfg,!front,q);
        else runners(c,t,cfg,!front,q.vine);
      }
    }
    let target=s.targets[0],entry;
    if(q.live){
      target=s.targets.find(actor=>actor.id===q.vine?.targetId);
      if(!target || target.tags?.['tag:invulnerable'] ||
          t<release && target.reaction?.bind?.castId!==q.vine.castId)return;
      // Let the runner itself form the first ankle loop. Turn the coil
      // toward the incoming strand, keeping height vertical on every aim.
      const facing=trial && q.dx<0 ? -1 : 1;
      if(trial){
        const {to}=q.vine, r=target.r;
        const x=t<release?target.x:to.x+q.dx*r, y=t<release?target.y:to.y+q.dy*r;
        c.translate(x,y);c.scale(facing,1);c.translate(-458,-232);
        entry=[(to.x-x)*facing,to.y-y];
      }else c.translate(target.x-458,target.y-232);
      target={x:458+facing*(target.reaction?.bind?.shiver || 0),pulse:target.pulse};
    }
    const age=t-hit, dt=target.pulse?t-pulses[target.pulse-1]:Infinity;
    const tight=1-ease(dt,1,14), wilt=ease(t,release-11,release);
    if(!front && on('shade')) {
      if(t>=hit && t<release){
        c.save(); c.translate(458,233); c.scale(34,10); c.globalAlpha*=ease(age,0,12)*(1-wilt);
        const g=c.createRadialGradient(0,0,0,0,0,1);
        g.addColorStop(0,'#121f16d6');g.addColorStop(1,'#0d211100');
        c.fillStyle=g; c.fillRect(-1,-1,2,2); c.restore();
      }
    }
    if(!front && on('leaf'))branches(c,t,age,q.worldTick,false,tight,wilt);
    if(front && on('thorn'))branches(c,t,age,q.worldTick,true,tight,wilt);
    if(on('hook'))coil(c,age,front,target,tight,wilt,entry);
    if(front && on('pulse'))squeeze(c,target,dt);
    if(front && on('drain'))drain(c,target,dt);
    if(front && on('shed') && t>release-8)shed(c,t,release);
  }
})();
