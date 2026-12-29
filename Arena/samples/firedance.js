// BODY-001 · M-0009 → M-0007 → kiln. The landing is about to be overrun.
// Spend the palm to reverse the jump. The brake leaves a hot patch behind
// as the front rolls away. Trade kiln's long throw and updraft's sustained
// steering for immediate separation. A rear wall can eat the retreat.
//
// References read, no imported art or footage. Arcfire's air-to-ground
// transition and air fireball spacing informed the separate landing threat.
// https://www.ssbwiki.com/Arcfire
// https://note.com/elleair104/n/n940eaad5632d
// Kim et al., introduction. Fold the hip before extending the striking leg.
// https://www.jssm.org/researchjssm-10-31.xml.xml
// Daniélle Viljoen, steps 2–4. Leave a hollow below the hooked crown.
// https://www.vfxapprentice.com/blog/how-to-draw-stylized-fire-flames
// Sørb, simulation / lighting. Split the cold residue from the moving fuel.
// https://unity.com/blog/real-time-fluid-simulation-fire-vfx-ignitement-breakdown
// Steph Anderson, launch / beam / impact. Cut the feed before the last flare.
// https://stephanieandersonvfx.wordpress.com/2020/06/27/fire-beam/
(() => {
  'use strict';
  const A=globalThis.Arena, F=A.fire;
  const {min,max,sin,cos,PI}=Math;
  const unit=u=>max(0,min(1,u)),mix=(a,b,u)=>a+(b-a)*u;
  const ease=(t,a,b)=>{const u=unit((t-a)/(b-a));return u*u*(3-2*u);};
  const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const id='firedance',title='急焰撤身',element='E-04',tier=3;
  const attack=13,join=46,launch=51,contact=58,land=86,release=91,end=145;
  const check={push:14,span:14,lift:6,hang:13};
  const lift={push:31,span:24,lift:16,hang:26};
  // At 120 Hz the two-tick samples overlap. First a spreading footprint,
  // then a separate pressure front. Each group can take each target once.
  const disc=(at,along,reach,group,until=at+1)=>({
    shape:'disc',anchor:launch,along,side:0,reach,at,until,group,
    response:group===1?check:lift
  });
  const base=21;
  const flare=[disc(contact,base,9,1),disc(60,base,17,1),disc(62,base,22,1,65)];
  const roll=[[23,12],[27,13],[32,14],[39,16],[47,16],[55,16],[62,15],
    [68,14],[73,12]].map(([a,r],i)=>disc(68+2*i,a,r,2));
  const zones=flare.concat(roll);
  const plan={id,element,tier,path:['jump','attack','kiln'],delivery:'strike',
    aim:'lane',steer:true,focusAfter:2,commit:join,
    stops:[{actions:['jump'],steer:true},{actions:['jump','attack'],steer:true}],
    contact:{strike:'spray',at:contact,cover:'solid',zones},release,tail:end};

  // Held forward for the rehearsal only. The live kick rides the actual
  // steered jump until t45. Remaining deltas start at the corrected root.
  const jump=A.motionById('motion.jump'),start=345;
  const rise=Array.from({length:join+1},(_,t)=>A.motionSample(jump,t));
  const high=start+rise[join].distance,plant=high+3.5;
  const study={
    inputs:[[1,'跳跃',0],[2,'攻击',attack],[3,'轰炉掌',join]],decisionSpan:[36,join],
    strike:'spray',join,contact,peak:76,hold:0,fade:release,recoverAt:release,
    end,response:lift,dust:[],tint:'#ff993b',
    beats:[[0,'屈膝'],[6,'蹬地'],[attack,'拧腰提膝'],[21,'凌空前蹬'],[29,'收踵'],
      [36,'翻腕探路'],[join,'两掌合火'],[launch,'翻掌下轰'],[55,'借力撤身'],
      [contact,'火舌触地'],[62,'贴地迸开'],[68,'卷焰追身'],[76,'焰头反卷'],
      [84,'收腿落脚'],[land,'后脚着地'],[release,'稳住换步'],[107,'散焰脱落'],
      [125,'余炭暗去'],[end,'收势']],
    x:[...rise.slice(0,-1).map((p,t)=>[t,start+p.distance]),
      [join,high,jump.distance/jump.active],[launch,plant,0],[55,plant-4.7,-2.1],
      [61,plant-18,-2],[70,plant-32,-1.1],[81,plant-40,-.48],
      [land,plant-42],[end,plant-42]],
    z:[...rise.slice(0,-1).map((p,t)=>[t,p.z]),[join,rise[join].z,.23],
      [launch,50.2,-.28],[56,51.6,.66],[61,53.2,0],[69,48.5,-1.17],
      [78,30.2,-2.91],[85,4.35,-4.26],[land,0,-4.35],[land+1,0],[end,0]]
  };
  function poses({ready,key}){
    const guard=ready(0);
    const takeoff=rise.slice(0,attack+1).map(({distance,z},t)=>{
      if(!t)return guard;
      const prev=rise[max(0,t-1)],p={x:start+distance,y:232,z,walk:0,fx:1,fy:0,recover:0,
        vx:distance-prev.distance,vy:0,vz:z-prev.z};
      const native=A.nativePose(p,{motionId:jump.id,age:t,startZ:0},t).q;
      // Keep both shoes on their guard marks until the jump is airborne.
      const q=native.map((v,i)=>mix(guard.q[i],v,i>=15?ease(t,5,10):ease(t,0,4)));
      return {t,q};
    });
    return [...takeoff,
      // Drive the hip first. The lifted heel clears the jet as the open
      // left hand folds across the right wrist, then both arms punch down.
      key(17,[.6,.9,16],[.05,-.1,.69,-.45,-1],[10,-2,25],[-6,13,29],[5,10,18],[-5,-8,4]),
      key(21,[.4,3,15],[-.28,-.21,.48,-.82,1],[11,-10,22],[-6,10,27],[4,22,12],[-6,-9,7]),
      key(24,[.2,4,14.6],[-.46,-.14,.2,-.93,2],[10,-13,20],[-8,11,27],[3,26,11],[-6,-8,10]),
      key(28,[0,3,15],[-.33,-.16,.03,-.73,1],[11,-10,21],[-8,12,28],[4,23,12],[-6,-8,11]),
      key(33,[.3,1,15],[.01,-.04,-.17,-.43],[12,-1,23],[-8,14,25],[6,11,14],[-4,-9,8]),
      key(38,[1,.2,15.5],[.31,.08,.16,-.2,-1],[11,5,30],[-8,12,21],[6,6,13],[-4,-10,5]),
      key(43,[1,-.4,15],[.39,.16,.66,.05,-2],[8,1,29],[-2,10,22],[5,2,9],[-5,-10,8]),
      key(join,[1,-1,14.7],[.53,.13,.54,.19,-3],[6,7,25],[-1,10,23],[6,0,7],[-4,-11,12]),
      key(49,[0,-.5,15],[.68,.08,-.03,.17,-3],[4,13,16],[-4,13,18],[6,-3,5],[-5,-12,13]),
      key(launch,[0,.6,15.8],[.72,.08,-.38,.08,-3],[4,15,9],[-4,16,11],[5,-2,3],[-5,-11,12]),
      key(55,[-.4,-1,16.2],[.53,.03,-.21,-.06,-2],[4,13,8],[-4,14,10],[6,0,4],[-5,-11,11]),
      key(59,[-.4,-1.8,16.4],[.34,.04,-.13,-.28,-2],[4,11,10],[-4,12,11],[6,1,6],[-5,-10,9]),
      key(63,[.1,-1,16],[-.06,.04,.14,-.48,-1],[8,8,14],[-8,11,14],[6,6,10],[-5,-10,7]),
      // On the way back open a scissors silhouette, then probe for the
      // street with the rear toes. Both heels stay fixed in compression.
      key(69,[0,0,15],[-.31,-.06,.41,-.39,1],[11,-4,18],[-9,10,25],[4,12,10],[-5,-10,3]),
      key(77,[0,1,15.7],[-.14,-.04,.32,-.19],[10,-10,23],[-8,12,30],[5,13,7],[-5,-9,1]),
      key(84,[0,.6,16.1],[.13,-.05,.08,-.18,-1],[9,-10,21],[-7,14,25],[6,12,4],[-5,-9,1]),
      key(land,[0,0,15.4],[.19,.06,.13,-.22,-1],[10,-8,17],[-8,13,22],[6,11,3],[-5,-9,1]),
      key(89,[1,-2,10.2],[.61,.16,.26,-.24,-2],[11,-5,9],[-8,14,16],[6,11,1],[-5,-9,1]),
      key(92,[1,-1.1,11.3],[.53,.13,.34,.01,-2],[10,-1,11],[-6,15,21],[6,11,1],[-5,-9,1]),
      key(97,[0,-1.2,14.8],[.19,.02,.02,-.03],[9,4,19],[-6,12,23],[6,2,5],[-5,-9,1]),
      key(101,[0,0,16],[.1,0,.12,.13],[8,4,21],[-7,10,23],[5,-6,1],[-5,-9,1]),
      key(105,[0,.3,16.3],[.09,.02,.18,.16],[8,4,20],[-6,11,23],[5,-6,1],[-5,-1,4]),
      ready(109),ready(end)];
  }

  // The t74 leading rim catches the rehearsal dummy's 10 px hurt radius.
  // The live scene always takes its impacts from the collision ledger.
  const markAt=roll.find(z=>plant+z.along+z.reach>=458-10).at;
  function react(age,b){
    const a=contact+age-markAt;
    if(a<0)return b;
    const u=unit(a/lift.hang),d=a-lift.hang;
    return {x:b.x+lift.push*(1-(1-unit(a/lift.span))**3),z:4*lift.lift*u*(1-u),
      flash:max(0,23-a),stun:max(0,-d),recover:d<0?0:max(0,15-d)};
  }

  // One launch anchor. Displacement after launch, including shortening
  // the backstep at a crate, never displaces fire already on the street.
  function scene(p,s,K){
    const S=K.sockets(p,s.sequence,release),{t,q,dx,dy,space}=S;
    const root=space.root(launch),far=roll.at(-1).along+roll.at(-1).reach;
    const wall=q.live && s.map && A.street.trace(s,root,
      {x:root.x+far*dx,y:root.y+far*dy},plan.contact);
    const limit=wall?max(0,wall.distance-.1):far;
    const spot=(a,b=0,h=0)=>[root.x+dx*min(limit,a)-dy*b,root.y+dy*min(limit,a)+dx*b-h];
    const blocked=limit<base;
    const last=roll.findLast(z=>z.along<=limit);
    const cutoff=last?last.until:65;
    // Centre each interpolation on a physics sample and stay on the
    // covered side of the last legal sample. Never slide through a wall.
    const frontAt=k=>{
      const v=max(0,(min(k,cutoff)-68.5)*.5),i=Math.floor(v);
      const a=roll[i],b=roll[i+1]??a;
      const u=b.along<=limit?v-i:0;
      return {along:min(limit,mix(a.along,b.along,u)),reach:mix(a.reach,b.reach,u)};
    };
    return {...S,root,spot,limit,blocked,cutoff,frontAt,edge:frontAt(t)};
  }

  function shard(c,a,b,w,color){
    const x=b[0]-a[0],y=b[1]-a[1],k=w/(Math.hypot(x,y)||1);
    c.fillStyle=color;c.beginPath();c.moveTo(...a);
    c.lineTo(a[0]+x*.61-y*k,a[1]+y*.61+x*k);c.lineTo(...b);
    c.lineTo(a[0]+x*.39+y*k,a[1]+y*.39-x*k);c.closePath();c.fill();
  }
  // Two very short neutral smears identify the kick on a whiff too.
  function kick(c,S){
    const {t,q,space,hands}=S;
    if(t<=17 || t>=31)return;
    const foot=hands.rf,fade=pulse(t,17,21,24,31);
    const prior=space.root(max(16,t-4));
    const old=A.performance.joints(A.projected(prior),{...q,t:max(16,t-4)}).rf;
    c.save();c.globalAlpha*=fade*.72;
    shard(c,[old.x,old.y+2],[foot.x,foot.y+1],1.75,'#fff1c8');
    shard(c,[old.x-3*S.dx,old.y-2],[foot.x-5*S.dx,foot.y-2],.78,'#dcb485');
    c.restore();
  }

  // Kiln supplies both wrist sockets. After t59 hold the last emitting
  // pose in the world, then drain the tube from the top. The inside seam
  // outruns the slower red mantle and the two broken, curling barbs.
  function jet(S,front){
    const {t,grip,spot,dx,dy}=S;
    if(t<launch || t>=67 || front!==(dy>=-.35))return;
    const h=grip(min(t,59)),l=grip(min(t,59),-1),from=[mix(h.x,l.x,.4),mix(h.y,l.y,.4)];
    const target=spot(base,0,2),head=unit((t-launch+1)/8),drain=ease(t,59,67);
    const power=(.36+.64*ease(t,launch,55))*(1-ease(t,61,67));
    const axis=u=>{
      const take=1-(1-u)**2,arc=u*(1-u);
      const lean=.5*((h.x-h.elbow.x)+(l.x-l.elbow.x));
      return [mix(from[0],target[0],u)+arc*(lean*1.2-7*dx),
        mix(from[1],target[1],u)+arc*(8-5*dy)+.6*take*sin(13*u-t*.68)];
    };
    const a=axis(0),b=axis(1),len=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
    const nx=(a[1]-b[1])/len,ny=(b[0]-a[0])/len;
    const path=(u,d)=>{const p=axis(u);return [p[0]+nx*d,p[1]+ny*d];};
    for(const side of [-1,1]){
      F.tongue(v=>{
        const u=mix(drain,head,v),bend=sin(PI*u);
        return path(u,side*bend*(3.2+1.3*sin(11*u-.56*t+side)));
      },{n:24,width:u=>power*(3.6+3.4*u+1.5*sin(17*u-.67*t+side))*
          (1-.71*ease(u,.79,1))*(1-drain*(1-ease(u,0,.3))),
        temp:1.09,cool:.75,rim:.61,burnt:u=>.16+.32*u+.25*sin(9*u-.88*t+side)+drain});
      const slip=unit((t-52-(side+1)*1.3)/8);
      if(slip>0 && slip<1){
        F.tongue(v=>path(mix(drain,head,slip*(1-.43*v)),
          side*slip*(5+11*sin(v*2.2)+2*sin(v*9))),
        {width:v=>power*4.1*(1-v)**.7,temp:1.16,cool:1,rim:.54});
      }
    }
    F.tongue(v=>path(mix(drain,head,v),1.5*sin(11*v-.62*t)*sin(v*PI)),
      {n:20,width:v=>power*(2.2+1.3*sin(PI*v))*(1-.72*v**5),temp:1.36,
        cool:.38,rim:.54,burnt:u=>u*.52+drain*.83});
  }

  // The fast, low jet first fans out across the actual footprint. Cooler
  // folds climb from its far bank as the hot part changes direction.
  function apron(S,near){
    const {t,spot,dx,dy}=S;
    if(t<contact || t>=92)return;
    const age=t-contact,feed=1-ease(age,6,17),slip=ease(age,3,13);
    const r=flare.findLast(z=>z.at<=t).reach;
    if(feed>0){
      for(const [i,turn] of [-2.85,-2,-1.3,-.61,.05,.82,1.63,2.4].entries()){
        const da=cos(turn),db=sin(turn);
        if(near!==(dy*da+dx*db>0))continue;
        const crest=(i%3?9:18)*(1+.23*sin(i+age*.45));
        F.tongue(u=>{
          const dist=r*(.08+u*(.92+.09*sin(5*u+i))-.25*slip*u*u);
          return spot(base+da*dist,db*dist,
            2+slip*(crest*u*u+4*sin(PI*u))+(i%2?1:3)*sin(u*PI));
        },{n:13,width:u=>feed*(near?5.3:7.1)*(1-u**2.5)*(.83+.22*sin(i+8*u-age*.6)),
          temp:1.19,rim:.54,cool:.91,burnt:u=>u*.75+slip*.56});
      }
    }
    for(const i of near?[1,4]:[0,2,3]){
      const d=F.hash(39+i),b=(near?1:-1)*(dx<0?-1:1)*(6+9*d);
      const a=base-13+5.6*i;
      if(a>S.limit)continue;
      F.lick(k=>{
        const [x,y]=spot(a,b,1);
        return {x,y,vx:dx*(1.8*d-.9),vy:dy*(1.8*d-.9)-.95,k:.65+sin((k-60)*.35)*.28,rag:.13};
      },t,{seed:314+i,beat:0,from:60+i*.67,to:69+i*.6,size:3.4+3*d,life:16+5*d,
        rise:1.31,sway:3,hook:5,tear:.15,temp:.94,cool:.95});
    }
  }

  // One uneven breaking crest, with cool, slower lobes shed into its wake.
  // The advancing gold lip tilts forward first, then hooks back over a gap.
  function crest(S,near){
    const {t,edge,cutoff,spot,frontAt,dx,dy}=S;
    if(t<65 || t>cutoff+30 || cutoff<68)return;
    const fill=ease(t,65,70),drain=ease(t,cutoff-1,cutoff+12),fuel=fill*(1-drain);
    const a=edge.along,r=edge.reach,sign=(near?1:-1)*(dx<0?-1:1);
    if(fuel>.01){
      const height=(near?15:27)+(near?4:10)*sin(PI*unit((t-68)/17));
      const turn=ease(t,68,81),climb=.43+.57*fill;
      // A low, broad toe contacts the street, its white underside travelling
      // to the leading edge. The upper break has its own slower acceleration.
      // The hot root itself spans about six pixels. Keep that thickness
      // inside the contact radius, especially on the first narrow sample.
      F.tongue(u=>spot(a+r*(1-u*u)*.59,sign*r*u,
        2.7+3*sin(6*u-.48*t)*u*(1-u)),
        {width:u=>fuel*(near?5.1:7.2)*(1-.69*u**4),temp:1.26,rim:.7,cool:.81});
      for(const [i,lateral] of (near?[.49,.87]:[-.08,.61,.93]).entries()){
        const H=height*climb*(i===0?1:i===1?.69:.39)*(1+.1*sin(i*3+t*.44));
        F.tongue(u=>{
          const v=mix(.65*drain,1,u),bow=sin(v*PI),reach=.37-.79*v+.52*bow;
          const hook=(near?7:13)*v*v*(.35+turn);
          const h=3+H*(v+turn*.24*sin(PI*v)*v-.57*turn*v**6)+7*drain;
          return spot(a+r*reach-hook+2*sin(12*v+i-t*.5)*v,
            sign*r*(lateral+.14*bow)+2*sin(6*v+i)*v,h);
        },{n:20,width:u=>fuel*(near?5.9:8.5)*(1-.17*i)*(1-u)**.56*
            (.87+.19*sin(11*u-.58*t+i)+.14*sin(19*u+t*.24)),
          temp:i===0?1.24:1.09,cool:.89,rim:.55,burnt:u=>.05+.92*u+.61*drain});
      }
    }
    // Each trailing fold is fed from the former front position, sampling
    // the same path for every replay, seek and free-action tail.
    for(const i of near?[1,3]:[0,2,4]){
      const from=66+3*i,to=min(cutoff,from+8);
      if(to<=from || t<=from || t>to+25)continue;
      const d=F.hash(i*31+69);
      F.lick(k=>{
        const q=frontAt(k),[x,y]=spot(q.along-4,sign*(4+q.reach*.48*d),3);
        return {x,y,vx:dx*(.85+1.4*d),vy:dy*(.85+1.4*d)-.6,k:.86+.21*sin(k*.7+i),rag:.24};
      },t,{from,to,seed:i+71,size:near?4.4:6.8,life:17+d*7,beat:0,rise:1.46,
        drag:.16,sway:3.7,hook:6,tear:.16,temp:1.01-.33*drain,cool:.9});
    }
  }

  // The old footprint loses its light well before it loses its char.
  // Each clinker's hot underside turns over once and cools on its own clock.
  function street(c,S){
    const {spot,t,edge,cutoff}=S;
    const heat=pulse(t,contact-2,61,67,82),run=pulse(t,65,73,cutoff,cutoff+10);
    if(heat>0)F.light(c,...spot(base),39,23,heat*.86);
    if(run>0 && cutoff>=68)F.light(c,...spot(edge.along),34,21,run);
    if(t<contact)return;
    c.save();
    for(let i=0;i<16;i++){
      const z=i<6?flare[1]:roll[(i-6)%roll.length];
      if(z.along>S.limit)continue;
      const age=t-z.at;
      if(age<0 || age>=56)continue;
      const a=z.along+(F.hash(4+i)-.5)*z.reach*1.5,b=(F.hash(61+i)-.5)*z.reach*1.38;
      const length=4+10*F.hash(i+253),fade=1-ease(age,18,56);
      c.globalAlpha=.59*fade;
      shard(c,spot(a-length*.5,b),spot(a+length*.57,b-.6),1.1+i%3*.4,'#321d24');
      c.globalAlpha=fade*(1-ease(age,0,29));
      shard(c,spot(a-length*.46,b+.6),spot(a+length*.42,b-.5),.78,
        age<8?'#ffb03d':age<15?'#ec6523':'#ab3424');
    }
    c.restore();
  }

  function coals(c,S,front){
    const {t,spot,limit,dx,dy}=S;
    c.save();
    for(let i=0;i<19;i++){
      const z=i<8?flare[i%3]:roll[(i*5)%roll.length];
      if(z.along>limit)continue;
      const d=F.hash(i+19),a=t-z.at-F.hash(131+i)*4,life=19+16*d;
      if(a<0 || a>=life+9)continue;
      const side=(F.hash(97+i)-.5)*37,run=i<8?(d-.5)*43:8+21*d;
      if(front!==(dy*run+dx*side>0))continue;
      const u=unit(a/life),h=8+22*F.hash(i*73+32),angle=6*d+.29*a;
      const [x,y]=spot(z.along+run*u,side*u,2+4*u*(1-u)*h);
      const w=(1.35+.92*d)*(1-.45*u);
      const face=cos(angle)*w,tip=sin(angle)*w;
      c.globalAlpha=1-ease(a,life-2,life+9);
      shard(c,[x-face,y-tip],[x+face,y+tip],w*.62,u<.55?'#f76c16':'#642723');
      if(u<.8)shard(c,[x,y],[x+face,y+tip],.55,u<.27?'#fff5b8':'#ffbc46');
    }
    c.restore();
  }

  // Reignite at the instant of the second shove, even when a given body
  // arrived too late for the first. No victim means no target flame.
  function burn(c,S,targets,front){
    const {q,t,dx,dy}=S;
    if(t<contact || t>115)return;
    for(const target of targets){
      if(target.tags?.['tag:invulnerable'])continue;
      const hit=q.live?q.hits?.findLast(h=>h.targetId===target.id && h.at<=t):
        {at:markAt,group:2};
      if(!hit)continue;
      const a=t-hit.at,big=hit.group===2,life=big?29:19;
      if(a<0 || a>=life)continue;
      const power=(big?1:.76)*(1-ease(a,life*.3,life)),toss=ease(a,0,8);
      const p=A.projected(target),x=p.x,y=p.y-p.z;
      if(!front)F.light(c,x,y-11,18,21,.74*power);
      for(const sign of front?[1]:[-1,1]){
        const height=(big?25:17)*(front?.67:1);
        F.tongue(u=>{
          const slip=sin(u*PI),pull=4+u*8*toss;
          return [x-dx*pull+sign*(4+6*slip)+2.4*u*sin(u*8-a*.39),
            y-6-dy*pull-height*u*(.46+.7*toss)-4*slip-a*.21];
        },{n:12,width:u=>power*(front?4.4:6.1)*(1-u)**.61*(1+.21*sin(10*u-a*.32)),
          temp:1.22,cool:.92,rim:.53,burnt:u=>.92*u+.72*(1-power)});
      }
      // A displaced target can cross the descending caster on a crowded lane.
      const clear=front?[[x,y-30,8,8,1]]:[];
      if(front && !q.detached)clear.push([S.hands.head.x,S.hands.head.y,8,8,1]);
      F.flame(c,t,{rough:.88,alpha:power,clear});
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,{t}=q,K=A.arts.kiln.palmFire;
    if(q.idle || q.guard || q.settle || t<=17 || t>=end)return;
    if(t<join){
      if(front && on('firedance-kick'))kick(c,K.sockets(p,q,release));
      return;
    }
    if(q.live && !q.committed)return;
    const S=scene(p,s,K),{head,chest}=S.hands;
    c.save();
    if(on('firedance-light')){
      if(front)K.relight(c,S,pulse(t,45,51,58,66));
      else if(!S.blocked)street(c,S);
    }
    if(!S.blocked && t>=contact){
      if(!front && on('firedance-coal'))coals(c,S,false);
      for(const near of [false,true]){
        if(front!==(near && S.dy>=-.35))continue;
        if(on('firedance-flare'))apron(S,near);
        if(on('firedance-crest'))crest(S,near);
      }
    }
    if(on('firedance-palm'))K.feed(S,front,45,launch,59);
    if(on('firedance-jet'))jet(S,front);
    const clear=front && !q.detached?[[head.x,head.y,8,8,1],[chest.x,chest.y,6,6,1]]:[];
    if(front)for(const target of s.targets){
      const a=A.projected(target);
      clear.push([a.x,a.y-a.z-30,8,8,1],[a.x,a.y-a.z-18,5,6,1]);
    }
    F.flame(c,t,{rough:t<62?.72:1.01,clear});
    if(on('firedance-hit'))burn(c,S,s.targets,front);
    if(front && !S.blocked && t>=contact && on('firedance-coal'))coals(c,S,true);
    c.restore();
  }
  A.arts[id]={
    id,title,element,tier,kind:'combo',ready:1798499700018,source:'Arena/samples/firedance.js',
    idea:'飞蹬后发现落脚处挤满了人，就翻掌向斜下方轰火，借反冲往后落。火势在脚下炸开，随即卷向前排，再推一把。',
    scale:'火系三阶。用轰炉掌的远射距离换一次空中急退。前方有墙会截住火势，身后贴墙也退不开。落稳就能换招，路上的焦痕和碎炭不再伤人。',
    poseNote:'先提膝再蹬直，收脚时侧身并掌。翻腕下压，腰胯被反冲带回，双腿错开，后脚先探地，屈膝卸力。',
    inputSources:[
      {key:1,branch:'jump',detail:'起跳，按方向调整去处'},
      {key:2,branch:'kick',detail:'空中前蹬，收腿时还能转向。不接第三键就顺势落地'},
      {key:3,ability:'kiln',detail:'翻掌斜轰，借火后撤，让卷起的火头继续往前推'}
    ],
    plan,study,poses,react,draw,drawLive:draw,
    layers:[
      {id:'firedance-crest',name:'折焰追浪',at:77},
      {id:'firedance-kick',name:'凌空蹬足',at:22},
      {id:'firedance-palm',name:'翻腕合火',at:50},
      {id:'firedance-jet',name:'斜掌断焰',at:57},
      {id:'firedance-flare',name:'触地迸开',at:63},
      {id:'firedance-light',name:'掌光与焦痕',at:74},
      {id:'firedance-hit',name:'火舌攀身',at:markAt+7},
      {id:'firedance-coal',name:'碎炭翻落',at:88}
    ]
  };
})();
