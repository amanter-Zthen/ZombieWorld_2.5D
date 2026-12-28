// Kiln · one manual E-04 strike. Direction is the stick at the press, or
// current facing on neutral. A short step buys reach. No retained state.
// Hearth turns the jet across the flanks. Updraft vents it into the street.
// Both borrow this one palm source. K4's body-wide source stays in cinder.js.
//
// Viewing references only, sampled from the official clips in memory.
// Riot, Incinerate (W) https://www.leagueoflegends.com/en-us/champions/annie/
// https://lol.dyn.riotcdn.net/x/videos/champion-abilities/0001/ability_0001_W1.mp4
// At 0.67 s the near end shines. By 0.87 s the light has left the caster
// for the far edge. Keep that transfer, omit the cone and scorched footprint.
// Sørb, Ignitement https://unity.com/blog/real-time-fluid-simulation-fire-vfx-ignitement-breakdown
// https://cdn.bfldr.com/S5BC9Y64/at/vph68qj6vtp3wqjvn5s3vc/05_Srb_SceneReactionComposite.mp4
// 4.45–5.93 s: a thin supply stays hot as a much wider lip turns back,
// breaks into darker pockets and rises. Separate travel, heat and reflection.
// K. Ozawa, fire column drawing notes https://genkosha.pictures/movie/19091027631
// Move the inner yellow through round bellies into sharp, broken tips.
// These are visual observations and a published process, no game internals.
// Keep cinder's moving fuel and confirmed-only response. For K2, drive a
// single low surge between two hands. Leave the coat and flight out.
(() => {
  'use strict';
  const A=globalThis.Arena,arts=A.arts??={};
  const {min,max,hypot,sin,cos,PI}=Math;
  const clamp=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const gate=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const id='kiln',title='轰炉掌',join=17,contact=26,release=51,end=84;
  const plan={id,element:'E-04',tier:2,path:[id],delivery:'strike',aim:'manual',
    contact:{strike:'spray',at:contact},commit:join,release,tail:end,stops:[],focusAfter:null};
  // With this fade the native M-0010 poses advance one per tick after t26.
  // The five expanding samples reach 20/40/60/80/100. Last overlap at t51.
  // Release immediately there. Only the detached fire and idle return remain.
  const study={join,contact,peak:35,hold:2,recoverAt:release,fade:63,end,
    strike:'spray',tint:'#ff9537',response:{push:31,span:24,lift:3.5,hang:17},
    inputs:[[1,title,0]],dust:[],
    beats:[[0,'屈膝收掌'],[8,'掌底起火'],[join,'蹬地送胯'],[23,'翻掌开炉'],
      [contact,'近身迸发'],[30,'火舌探尽'],[35,'卷焰翻起'],[44,'压掌送火'],
      [release,'撤掌断火'],[60,'余焰脱落'],[74,'火星散尽'],[end,'还势']],
    x:[[0,416],[11,413.5],[17,414.5,.45],[22,421.5,2],[26,428.5,1],
      [29,430],[37,428.8],[45,430],[51,429],[end,429]],z:[[0,0],[end,0]]};

  function poses({ready,key}){
    // The rear heel carries the wind-up. The left foot lands before the
    // right palm turns over, then the other hand peels up off the jet.
    return [
      ready(0),
      key(6,[.7,-1,14],[.28,.06,.46,.3,-1],[10,2,14],[-6,13,24],[5,-4.4,1],[-5,7.6,1]),
      key(12,[1.6,-2,11.4],[.42,.19,.86,.51,-1],[9,-7,11],[-3,7,18],[5,-3.5,1],[-5,8.5,1]),
      key(17,[1.8,-2,10.2],[.49,.21,.98,.19,-2],[8,-9,12],[-2,4,16],[5,-4.5,1],[-5,9.5,4]),
      key(21,[.7,2,11.8],[.54,.1,.51,-.19,-2],[10,0,12],[-4,13,19],[5,-9.4,2],[-5,14,6]),
      key(24,[0,3,12.3],[.5,.01,-.1,-.43,-2],[7,11,13],[-5,20,22],[5,-14,3],[-5,13.4,1]),
      key(26,[0,3.8,13],[.42,-.06,-.53,-.54,-2],[4,19,16],[-5,18,24],[5,-14.5,4],[-5,10.5,1]),
      key(30,[-.5,4.1,13.3],[.46,-.14,-.93,-.48,-2],[3,28,18],[-9,9,28],[5,-13,3],[-5,9,1]),
      key(35,[0,2,11.8],[.35,-.1,-.59,-.29,-1],[4,22,15],[-10,1,27],[6,-10,1],[-5,10.1,1]),
      key(39,[.4,2,12.6],[.38,-.04,-.4,-.22,-1],[5,21,17],[-8,5,23],[6,-10.5,1],[-5,9.8,1]),
      key(45,[0,3.4,13.9],[.47,-.08,-.72,-.44,-2],[3,26,20],[-6,13,19],[6,-11.2,2],[-5,9,1]),
      key(49,[0,2.3,13],[.4,-.03,-.53,-.37,-1],[4,24,17],[-7,12,17],[6,-10.5,1],[-5,9.8,1]),
      key(51,[.5,1,12.5],[.32,.06,-.27,-.19,-1],[7,19,14],[-8,9,18],[6,-10.2,1],[-5,10,1]),
      key(56,[1,-.8,13],[.12,.13,.24,.1],[10,6,12],[-7,12,23],[6,-10,1],[-5,10,1]),
      key(64,[0,-1,15.6],[.03,.07,.43,.25],[9,1,18],[-6,13,26],[5,-7,2],[-5,10,1]),
      key(72,[0,.2,16],[.1,0,.25,.21],[8,5,21],[-6,11,24],[5,-6,1],[-5,7,2]),
      ready(end)
    ];
  }

  // Sample actual reach-limited hands, including the collision corrections
  // at the emission tick. A detached tail never follows the next pose.
  function sockets(p,q,limit){
    const {t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const at=min(t,limit),root=at===t?p:A.projected(space.root(at));
    const palms=new Map();
    function grip(k,side=1){
      k=min(at,max(0,k));
      const slot=side*(1+k);
      if(!palms.has(slot)){
        const pos=k===at?root:A.projected(space.root(k));
        palms.set(slot,A.performance.grip(pos,{...q,t:k},side));
      }
      return palms.get(slot);
    }
    const hand=grip(at),other=grip(at,-1);
    const point=(d,z=0,b=0)=>[root.x+dx*d-dy*b,root.y+dy*d+dx*b-z];
    return {q,t,dx,dy,hand,other,grip,point,space,root,at,
      hands:A.performance.joints(root,{...q,t:at})};
  }
  function stage(p,s){
    const body=sockets(p,s.sequence,release);
    const {q,t,dx,dy,root,hand,at,point}=body;
    const action=A.sequence.actionAt(id,study,at,()=>0,[]);
    const reach=action && A.contactShape(A.motionById(action.motionId),
      A.outcomeById(action.outcomeId),action.age,root,{dx,dy})?.reach || 0;
    let tip=reach;
    if(q.live && tip && s.map){
      const b=s.map.bounds;
      const blocked=d=>{
        const [x,y]=point(d);
        return x<b.x || x>b.x+b.w || y<b.y || y>b.y+b.h || A.street.blocked(s,root,{x,y});
      };
      if(blocked(tip)){
        let lo=0,hi=tip;
        while(hi-lo>.5){const d=(lo+hi)/2;if(blocked(d))hi=d;else lo=d;}
        tip=lo;
      }
    }
    const length=max(0,tip-((hand.x-root.x)*dx+(hand.y-root.y+17)*dy));
    const scale=ease(length,0,55),flat=Math.abs(dy),turn=dx<-.0001?-1:1;
    // Distance and depth turn with the lane. Rise stays vertical. A little
    // lateral roll separates the near and far folds when viewed end-on.
    function jet(u,h=0,b=0){
      const [x,y]=point(tip,17);
      const lift=scale*(h+(1.6*sin(10*u-.38*t)+1.2*sin(18*u-.71*t))*sin(PI*u));
      return [mix(hand.x,x,u)-dy*b*scale+turn*dy*.72*lift,
        mix(hand.y,y,u)+dx*b*scale-lift*(1-.71*flat**2)];
    }
    return {...body,tip,jet,scale,
      heat:gate(t,4,16,46,54),blast:gate(t,25,30,50,67)};
  }

  // Feed the moving scoop with gas from the knuckles and inner wrist.
  // Most of the flame lives behind the body. Only a small lip crosses it.
  function kindle(S,front){
    const {t,dx,dy,grip,hand,other}=S,F=A.fire;
    if(t<4 || t>release)return;
    const gather=gate(t,4,14,19,26);
    if(gather){
      const a=front?hand:other,b=front?other:hand;
      F.tongue(u=>{
        const f=u*(front?.63:.87),roll=sin(u*PI);
        return [mix(a.x,b.x,f)-dx*roll*3+dy*2*sin(5*u-.3*t),
          mix(a.y,b.y,f)-gather*(roll*4+u*u*(front?5:12))+2*sin(6*u-.34*t)*u];
      },{width:u=>gather*(front?4.8:7.4)*(1-u)**.69*(1+.25*sin(11*u-.5*t)),
        temp:1.18,cool:1,rim:.66});
    }
    // A small backdraft curls over the wrist. This stays with the
    // changing arm rather than sliding back along the straight jet.
    const pressure=gate(t,12,21,45,51);
    if(pressure){
      const swivel=ease(t,17,27),flick=sin(.43*t);
      F.tongue(v=>{
        const f=v*(front?.6:1.1),bow=sin(PI*v);
        const d=(front?3:8)*bow*swivel;
        return [mix(hand.x,hand.elbow.x,f)+dx*d+v*v*4*flick,
          mix(hand.y,hand.elbow.y,f)+dy*d-(front?6:14)*v*v+bow*(front?3:-4)];
      },{width:v=>pressure*(front?3.3:5.4)*(1-v)**.76*(1+.28*sin(11*v-.56*t)),
        temp:1.18,cool:.92,rim:.53});
    }
    for(const side of [1,-1]){
      const first=side>0?3:9,last=side>0?31:25;
      if(t<first || t>last+19)continue;
      const fuel=k=>{
        const a=grip(k,side),b=grip(k-1,side),f=front?.28:.05;
        const push=1.7*ease(k,15,24);
        return {x:mix(a.x,a.elbow.x,f),y:mix(a.y,a.elbow.y,f)+f*5,
          vx:.38*(a.x-b.x)+dx*push,vy:.38*(a.y-b.y)+dy*push-.5,
          rag:.3,k:gate(k,first,first+6,last-4,last)};
      };
      F.lick(fuel,t,{from:first,to:last,seed:side>0?14:31,size:front?3.4:6.8,life:front?12:19,
        beat:10,hold:.72,drag:.13,rise:front?.72:1.25,sway:2.6,hook:5,tear:.15,temp:1.09});
    }
  }

  // The seam between palms opens into one long, pressurised flame. Fuel
  // moves along the seam faster than the red skin does. Consume the root
  // first on cutoff, leaving a hollowing piece of fire at the far end.
  function surge(S,front){
    const {t,tip,jet,scale}=S,F=A.fire;
    if(t<contact || t>=65 || tip<16)return;
    const cut=ease(t,50,63),size=(.42+.58*scale)*(1-ease(t,53,65));
    const start=cut*.94;
    const pulse=u=>.5+.5*sin(14*u-.58*t+1.7*sin(6*u-.24*t));
    if(!front){
      F.tongue(v=>{
        const u=mix(start,1,v);
        return jet(u,1+3*sin(5*u-.34*t)*u+9*cut,-2);
      },{n:32,width:v=>{
        const u=mix(start,1,v);
        return size*(3.6+5.8*u+3.3*pulse(u))*ease(v,1,.78)*
          (1-cut*(1-ease(v,0,.15)))*(.78+.22*sin(31*u-1.08*t));
      },temp:1,cool:.78,rim:.59,burnt:v=>.21+.65*v-.2*pulse(mix(start,1,v))+.7*cut});
    }
    // A narrow hot facing overlaps the lower half of the far bank.
    // Leave windows between it and the billowing lip above.
    const power=front?.77:.87,stop=front?.94:.87;
    if(start>=stop)return;
    F.tongue(v=>{
      const u=mix(start,stop,v);
      return jet(u,(front?-1.5:1)+1.3*sin(10*u-.4*t)*v+6*cut,front?2.2:-1);
    },{n:30,width:v=>{
      const u=mix(start,stop,v);
      return size*power*(3.6+3.4*pulse(u)+1.5*sin(PI*v))*ease(v,1,.72)*
        (1-cut*(1-ease(v,0,.28)));
    },temp:front?1.16:1.06,cool:.84,rim:.67,
      burnt:v=>.1+.69*v-.19*pulse(mix(start,stop,v))+.9*cut});
    if(!front)return;
    // The white-hot seam travels all the way to the leading edge before
    // the palm darkens. Stagger the width and the heat maxima.
    for(let i=0;i<4;i++){
      const a=(t-24-7*i)/14;
      if(a<0 || a>=1)continue;
      const hot=gate(a,0,.26,.6,1)*size;
      F.tongue(v=>{
        const u=.59*a+.4*v;
        return jet(u,-1.3+(.8+2*a)*sin(v*5+i+a*2),2.3);
      },{n:15,width:v=>hot*(.4+2.8*sin(PI*v)**.73)*(.78+.21*sin(13*v-9*a)),
        temp:1.31,cool:.47,rim:.64,burnt:v=>v*.68});
    }
  }

  // Along, extent, roll height, radius, return, near-side depth, birth, life.
  // Short hot folds overtake the broad, undercut lip. Each one narrows at
  // the neck and lifts away on its own clock, including after release.
  const folds=[
    [.20,.56,27,7.7,.25,-4,24,23],[.05,.59,15,4.4,.08,3,25,18],
    [.57,.43,17,6,.11,-2,26,16],[.22,.63,-8,4.1,.09,5,26,21],
    [.02,.48,21,5.8,.16,-2,29,20],[.50,.46,30,8.1,.26,-6,31,26],
    [.15,.66,11,4,.02,5,34,16],[.02,.48,-10,4.2,.05,5,36,16],
    [.18,.58,26,7,.13,-4,38,22],[.39,.54,-10,4,.09,5,39,23],
    [.04,.70,17,5.5,.08,3,42,18],[.58,.4,23,6,.12,-5,44,26],
    [.29,.54,30,6.4,.28,-1,47,24],[.13,.48,13,4,.06,5,49,16]
  ];
  function billow(S,front){
    const {jet,t,scale}=S;
    if(t<27 || !scale || t>71)return;
    for(const [a,len,rise,r,back,side,born,life] of folds){
      const age=(t-born)/life;
      if(age<=0 || age>=1 || front!==(side>0))continue;
      const free=ease(age,.47,.94),swell=ease(age,0,.29),burn=1-ease(age,.53,1);
      const base=a+(1-a)*(.27*age+.42*free),extent=min(len*(.32+.68*swell),1-base);
      const height=rise*(.35+.65*swell),lift=(rise<0?15:22)*free;
      A.fire.tongue(u=>{
        const along=base+extent*(1-(1-u)**1.58)-back*swell*u**3+.053*sin(10*u+born-9*age)*u;
        const h=lift+height*(.45*u+.55*u*u)+3.4*sin(7*u+born-age*6)*u;
        return jet(along,h,side*(.3+.8*u)+2*sin(PI*u+age*5));
      },{n:19,width:u=>r*scale*swell*burn*(.69+.39*sin(PI*u))*(1-u)**.64*
          (1-.78*free*(1-ease(u,0,.42)))*(.85+.25*sin(15*u-7*age+born)),
        temp:front?1.04:1.08,cool:.86,rim:.5,burnt:u=>u*.84+.48*free-.2*sin(u*9-age*7)});
    }
    // Small rolls rise out of the moving skin. Pinch the trailing end
    // before the cap so there are open notches and holes between lobes.
    for(let i=0;i<25;i++){
      const low=i%4===1;
      if(front!==low)continue;
      const f=A.fire.hash(97*i+3),g=A.fire.hash(71*i+5);
      const age=(t-24-i*1.08)/(10+f*12);
      if(age<=0 || age>=1)continue;
      const root=.04+g*.52+age*(.57-.28*g),size=scale*gate(age,0,.22,.57,1);
      const height=(low?-1:1)*(6+9*f+age*(low?2:16));
      const arc=(.16+.19*f)*ease(age,0,.38);
      A.fire.tongue(v=>{
        const u=min(1,root+arc*v-.12*age*sin(PI*v));
        return jet(u,height*(.18+.82*v)+sin(6*v-5*age)*2+age**3*12,
          low?3:-1);
      },{n:10,width:v=>size*(3.4+f*3.1)*(1-v)**.55*
        (1-ease(age,.17,.82)*ease(v,.6,.21))*(.84+.38*sin(v*9+i)),
        temp:1.13,cool:.78,rim:.52,burnt:v=>v*.76+age*.25});
    }
  }

  function reflected(c,S,front){
    const {t,dx,dy,point,hand,other,tip,heat,blast,hands,q}=S,F=A.fire;
    const flicker=.84+.21*F.wave(t*.23,9);
    if(front){
      if(q.detached || !heat)return;
      const {head,chest}=hands,xy=a=>[a.x,a.y];
      F.tint(c,hand.x,hand.y,34,32,.76*heat);
      F.light(c,hand.x+dx*3,hand.y+dy*3,18,15,heat*flicker*.64);
      F.rim(c,[[xy(head),null,6],[xy(chest),xy(hand.elbow),2.4],
        [xy(hand.elbow),xy(hand),2.3],[xy(other.elbow),xy(other),2]],
        hand.x+dx*7,hand.y+dy*7,flicker*heat);
      return;
    }
    if(!q.detached)F.light(c,hand.x,hand.y+14,27,11,heat*.74*flicker);
    if(!blast || tip<20)return;
    const run=ease(t,45,62),mid=mix(.55,.86,run),[x,y]=point(tip*mid);
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    F.light(c,0,0,tip*(.69-.37*run),15,flicker*blast);
    // Glancing, broken hot reflections at street level. No lingering decal.
    c.globalCompositeOperation='lighter';
    for(let i=0;i<9;i++){
      const along=(F.hash(71*i+4)-mid)*tip,lane=(F.hash(37*i+3)-.5)*13;
      const pulse=F.wave(.19*t,i+8),r=(2+10*pulse)*blast;
      c.fillStyle=i%3?'#ef5215':'#ff9c3e';
      c.globalAlpha=.34*blast*pulse*ease(along,-tip*(.54-.28*run),0);
      c.beginPath();c.moveTo(along-r,lane);c.lineTo(along+.5*r,lane-1.2);
      c.lineTo(along+r,lane);c.lineTo(along,lane+.68);c.fill();
    }
    c.restore();
  }

  // Only confirmed targets reach this pass in street play. Each hit takes
  // its clock from its own recoil, including targets entering the late jet.
  function scorch(c,S,targets,front,first=contact,last=release){
    if(S.t<first)return;
    for(const actor of targets){
      if(actor.tags?.['tag:invulnerable'])continue;
      let age=S.t-first;
      if(S.q.live){
        if(S.q.id===id){
          if(!S.q.confirmedTargets?.includes(actor.id))continue;
          age=actor.reaction?.age;
        }else{
          const hit=S.q.hits?.find(h=>h.group===1 && h.targetId===actor.id && h.at<=S.t);
          if(!hit)continue;
          age=S.t-hit.at;
        }
      }
      if(age==null || age>22 || age>S.t-first || S.t-age>last)continue;
      const p=A.projected(actor),x=p.x,y=p.y-p.z-18;
      const drop=1-ease(age,5,22),burn=ease(age,0,9);
      if(!front)A.fire.light(c,x,y,21,19,.87*drop);
      for(const sign of front?[1]:[-1,1]){
        const size=front?4.4:sign<0?5.7:7.2;
        A.fire.tongue(u=>{
          const d=sign*(3+6*burn+(5+3*burn)*sin(PI*u))*(1-.5*u);
          const h=(front?13:sign<0?23:32)*u*burn;
          const along=u*(8+12*burn)-5;
          return [x+S.dx*along+d+3*sin(6*u-.28*age)*u,
            y+S.dy*along-h+4*sign-age*.24];
        },{width:u=>size*drop*(1-u)**.65*(.84+.22*sin(13*u-.44*age)),
          temp:1.15,cool:.93,rim:.53,burnt:u=>u+.43*(1-drop)});
      }
      A.fire.flame(c,S.t,{rough:.85,alpha:drop,clear:front?[[x,y-17,7,7,1]]:[]});
    }
  }

  // The lightest fragments briefly keep the launch direction. After drag
  // wins they curl up and cool, even while the player turns away.
  function cinders(c,S){
    const {t,dx,dy,tip,space}=S,F=A.fire;
    if(t<28 || tip<22)return;
    c.save();
    for(let i=0;i<24;i++){
      const seed=F.hash(i*43+1),birth=27+Math.floor(24*F.hash(i*83+7));
      const a=t-birth,life=13+20*seed;
      if(a<0 || a>=life)continue;
      const u=a/life,d=.28+.64*F.hash(i*73+13),start=space.root(birth);
      const launch=min(tip,20*(birth-contact+1)),depth=5*cos(i);
      const speed=(1.1+seed*2.6)*(1-u)**2;
      const h=(1.8*seed+.4)*u,run=min(tip+5,d*launch+life*(1.1+2.6*seed)*(1-(1-u)**3)/3);
      const px=start.x+run*dx-dy*depth+u*6*sin(6*u+i);
      const py=start.y+run*dy+dx*depth-19-10*sin(i*5)-a*(.45+seed+.35*u);
      const vx=dx*speed,vy=dy*speed-h-.48,len=hypot(vx,vy)||1,k=(1.2-.6*u)/len;
      c.fillStyle=u<.25?'#fff9be':u<.62?'#ffad35':'#e54b17';
      c.globalAlpha=1-u*u;c.beginPath();c.moveTo(px+vy*k,py-vx*k);
      c.lineTo(px+vx*1.7,py+vy*1.7);c.lineTo(px-vy*k,py+vx*k);
      c.lineTo(px-vx,py-vy);c.fill();
    }
    c.restore();
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.t<3 || q.t>=end)return;
    const S=stage(p,s);
    c.save();
    if(on('kiln-light'))reflected(c,S,front);
    if(on('kiln-palm'))kindle(S,front);
    if(on('kiln-jet'))surge(S,front);
    if(on('kiln-fold'))billow(S,front);
    const {head}=S.hands;
    A.fire.flame(c,S.t,{rough:front?.79:1.24,clear:front && !q.detached?[[head.x,head.y,8,8,1]]:[]});
    if(on('kiln-hit'))scorch(c,S,s.targets,front);
    if(front && on('kiln-coal'))cinders(c,S);
    c.restore();
  }
  // Map the two halves of the original wrist action onto each branch.
  // Sample the branch's real hands at each birth, including during the leap.
  // The flames themselves keep the original hot root, curl and overlap.
  function feed(S,front,start,open,off){
    if(S.t<start || S.t>off || S.q.detached)return;
    const t=S.t<open?contact*(S.t-start)/(open-start):
      contact+(release-contact)*(S.t-open)/(off-open);
    const grip=(k,side)=>S.grip(k<contact ? mix(start,open,k/contact) :
      mix(open,off,(k-contact)/(release-contact)),side);
    kindle({...S,t,grip},front);
  }
  function mark(S,s,z){
    const origin=S.space.root(z.anchor);
    const x=origin.x+z.along*S.dx-z.side*S.dy,y=origin.y+z.along*S.dy+z.side*S.dx;
    // A zone may straddle the curb. Match the solver's line-of-sight
    // test, even when only the near lip overlaps the walkable street.
    const clear=!S.q.live || !s.map || !A.street.blocked(s,origin,{x,y});
    return {x,y,clear};
  }
  const palmFire=Object.freeze({sockets,feed,mark,scorch,
    relight:(c,S,heat)=>reflected(c,{...S,heat},true)});

  arts.kiln={id,title,kind:'single',element:plan.element,tier:plan.tier,ready:1798392907383,palmFire,
    source:'Arena/samples/kiln.js',plan,study,poses,draw,drawLive:draw,
    inputSources:[{key:1,single:id,tier:2,detail:'合掌拢火，踏步翻掌向前轰出。'}],
    idea:'双掌拢住一簇火，踏上半步，前手揭开，后掌压出一股炉火。火浪沿直线推开沿途的敌人，撤掌后余焰翻起消散。',
    scale:'K2 · 一键直攻近中距离，按下时定向。窄道内每个目标只受击一次，地面只留下短暂的火光。',
    poseNote:'沿用 M-0010 喷焰的直线判定。后脚蹬地，前脚先落，双掌一高一低错开。撤掌时屈膝卸力。',
    layers:[
      {id:'kiln-jet',name:'掌底冲焰',at:33},{id:'kiln-palm',name:'合掌聚火',at:17},
      {id:'kiln-fold',name:'翻卷火舌',at:40},{id:'kiln-light',name:'炉光映街',at:35},
      {id:'kiln-hit',name:'触身迸火',at:34},{id:'kiln-coal',name:'碎火升空',at:54}
    ]};
})();
