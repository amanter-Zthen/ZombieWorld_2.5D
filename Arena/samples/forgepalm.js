// Forgepalm · BODY-001 · M-0004 rush, M-0006 punch, M-0010 from kiln.
// Preserve the K2 palm ignition. The punching shoulder folds over a planted
// heel. One foot drive vents the charge, then the rear of the flame closes
// behind its nose. Trade the long feed and hover for a short ejection.
// A later branch could spend the same compression upwards to free a landing.
//
// References, no borrowed art or clips. Riot, Sett's Haymaker, 30 fps
// https://www.leagueoflegends.com/en-us/champions/sett/
// https://lol.dyn.riotcdn.net/x/videos/champion-abilities/0875/ability_0875_W1.mp4
// Measured the bright footprint in the official demo. It opens quickly
// across 0.70–0.90 s, then collapses by 1.30 s. Keep that contrast in
// timing. Use an advancing strike without the shield or damage bands.
// Daniélle Viljoen, stylized fire §§3–5, shape and interior line notes
// https://www.vfxapprentice.com/blog/how-to-draw-stylized-fire-flames
// Leave unequal C-shaped bites between the lips. Let a smaller hook ride
// a large one. Kazunori Ozawa, column and front curl drawing notes
// https://genkosha.pictures/movie/19091027631
// Carry the yellow interior in the same direction as the broken red edge.
// Turn the roll sideways until the hand cuts off, then let buoyancy win.
(() => {
  'use strict';
  const A=globalThis.Arena,F=A.fire;
  const {sin,cos,PI,min,max,hypot}=Math;
  const clamp=v=>max(0,min(1,v)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const gate=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));

  const id='forgepalm',title='踏焰炮掌';
  const attack=20,turn=38,contact=50,release=64,end=109;
  const response={push:84,span:32,lift:19,hang:32};
  // One moving cross-section per tick, measured from the launch stance.
  // [trailing edge, leading edge, half width]. Late entrants can meet the
  // head, but crossing the spent wake is safe. All sections spend one hit.
  const stations=[
    [ 8,28, 8],[10,36, 9],[11,46,10],[13,55,11],
    [15,64,12],[18,72,13],[21,78,14],[24,83,15],
    [27,87,16],[31,90,17],[36,92,17],[43,93,17],[53,94,17],[64,94,17]
  ];
  const zones=stations.map(([along,tip,width],i)=>({
    shape:'lane',group:1,anchor:contact,at:contact+i,until:contact+i,
    along,side:0,reach:tip-along,width,response
  }));
  const plan={id,element:'E-04',tier:3,delivery:'strike',path:['dash','attack','kiln'],
    aim:'manual',commit:turn,contact:{at:contact,strike:'spray',cover:'solid',zones},
    stops:[['dash'],['dash','attack']],focusAfter:2,release,tail:end};

  // The physical prefix keeps both native clocks and their collision path.
  // Frame 20 is the first punch sample, 25–30 are its six live frames.
  // The leg and arm yield on the first tick after the last active section.
  // Idle recovery and every burning fragment play on the released tail.
  const start=326,rush=A.motionById('motion.rush'),punch=A.motionById('motion.punch');
  const study={
    inputs:[[1,'位移',0],[2,'攻击',attack],[3,'轰炉掌',turn]],decisionSpan:[28,turn],
    join:turn,contact,peak:59,hold:2,recoverAt:release,fade:72,end,
    strike:plan.contact.strike,tint:'#ff9c31',response,dust:[],
    beats:[[0,'伏肩'],[5,'抢步横冲'],[attack,'迎身出拳'],[25,'直拳抵胸'],[31,'收拳换气'],
      [turn,'握焰回腰'],[43,'后足压实'],[47,'蹬地转胯'],[contact,'翻掌发炮'],
      [54,'掌焰贯出'],[59,'焰头反卷'],[release,'卸劲收掌'],[74,'火舌撕开'],
      [88,'余烬翻飞'],[end,'火星熄灭']],
    x:[...Array.from({length:31},(_,i)=>[i,start+(i<attack ? A.motionSample(rush,i).distance :
         rush.distance+A.motionSample(punch,i-attack+1).distance)]),
      [34,412],[37,412],[38,411.9,-.2],[41,410.55,-.49],[43,410],[45,411.1,1.1],[48,418.5,3.2],
      [50,424,1.6],[53,426],[56,425.16,-.3],[60,424.1,-.37],[64,423.5],[end,423.5]],
    z:[[0,0],[end,0]]
  };

  function poses({key,ready,push,pass}){
    const x=t=>study.x.find(([at])=>at===t)[1];
    // The lead shoe stays on its rush mark through the straight. The
    // trailing heel sets under the hip, then rolls onto the toe as the
    // lead foot plants farther down the street to brake the blast.
    const plant=t=>[3.5,416-x(t),1];
    const drive=(t,p,turn,r,l,heel=1)=>key(t,p,turn,r,l,
      [5.2,436-x(t),1],[-5.2,405-x(t)+1.6*(heel-1),heel]);
    return [
      ready(0),key(4,[.2,-2,12.1],[.48,.09,.48,.28,-2],[9,-5,17],[-6,12,23]),
      push(6),pass(10),
      key(15,[0,3.2,13.8],[.64,.05,-.82,-.5,-3],[4,14,18],[-8,-8,15],[4,9,5],[-5,-12,5]),
      key(20,[0,5,13],[.5,0,-1.15,-.6,-3,-1],[-3,11,16],[-9,-4,15],[3.5,12,1],[-4.5,-11,1]),
      key(23,[1,1,13.5],[.35,.14,.18,-.04,-1],[9,2,21],[-7,13,22],plant(23),[-4.5,-11,1]),
      key(25,[0,3.9,15],[.32,.01,-.82,-.47,-1],[3,27.5,25],[-7,3,22],plant(25),[-5,-11.5,2]),
      key(27,[0,4,15.2],[.33,0,-.84,-.49,-1],[3,28,25.4],[-7,2,22],plant(27),[-5,-13,4]),
      key(30,[.2,3.4,14.6],[.3,.03,-.69,-.45,-1],[3,25,24],[-8,4,22],plant(30),[-5,-13,6]),
      key(34,[1.1,1.3,13.4],[.36,.1,-.32,-.26,-1],[7,18,20],[-6,11,24],plant(34),[-5,-9,3]),
      key(turn,[-1.7,-1,12.6],[.39,.18,.36,.12,-1],[10,3,15],[-5,12,23],plant(turn),[-5,-6.9,1]),
      key(41,[-2.2,-2.2,10.3],[.44,.22,.75,.43,-1.6],[8,-5,12],[-4,6,19],[5,8,3],[-5,405-x(41),1]),
      key(43,[-2,-2.6,9],[.52,.19,.99,.5,-2],[7,-8,11],[-3,1,15],[5,12,6],[-5,-5,1]),
      key(45,[-1.5,-.9,10.4],[.56,.12,.83,.16,-2],[9,-5,13],[-3,7,17],[5,15,8],[-5,-6.1,1]),
      key(48,[.2,2.9,12.8],[.54,-.03,-.12,-.42,-2],[8,10,16],[-5,19,23],[5,16,3],[-5,-13,2]),
      drive(50,[0,4.7,13],[.48,-.09,-.88,-.59,-2],[3,26,20],[-8,8,26],3.9),
      drive(53,[-.8,5,13.4],[.53,-.14,-1.05,-.56,-2],[3,29,21],[-9,-1,25],5),
      drive(56,[-.4,3,11.3],[.39,-.08,-.69,-.44,-1],[5,24,19],[-8,3,23],4.3),
      drive(60,[.1,2.3,12.6],[.32,-.03,-.48,-.32,-1],[5,22,21],[-7,8,24],3),
      drive(64,[.8,.7,13.7],[.21,.06,-.08,.02],[8,14,19],[-7,10,23],2.2),
      key(72,[.7,-.4,15.1],[.12,.06,.29,.19],[9,4,18],[-7,11,24],[5,12,1],[-5,-3,6]),
      key(79,[0,.2,16.2],[.09,0,.26,.22],[8,4,20],[-6,11,25],[5,2,5],[-5,6,1]),
      ready(85)
    ];
  }

  // The same contact-frame root owns all subsequent distance measurements.
  // The hot stream starts on the moving wrist. After cutoff its remaining
  // length comes from the hit geometry. World height is always screen-up.
  function stage(p,s,K){
    const q=s.sequence,S=K.sockets(p,q,release);
    const {t,dx,dy,space}=S,age=t-contact;
    const origin=space.root(min(contact,t)),face=dx<0?-1:1;
    const point=(d,z=0,b=0)=>[origin.x+d*dx-b*dy,origin.y+d*dy+b*dx-z];
    const [along,reach,width]=stations[min(stations.length-1,max(0,Math.floor(age)))];
    const [x,y]=point(stations.at(-1)[1]);
    const wall=q.live && s.map && A.street.trace(s,origin,{x,y},{cover:'solid'});
    const limit=wall?max(0,wall.distance-.5):stations.at(-1)[1];
    const tip=min(limit,reach),late=ease(age,13,25);
    const base=mix(min(along,tip),tip,late*.78),extent=tip-base;
    const scale=ease(extent,0,18),curl=scale*ease(age,-1,7);
    // The upper lip opens sideways in an end-on view. Buoyant fragments
    // continue to rise vertically when the cast points up the street.
    function fold(d,h,b=0,rise=0){
      return point(min(tip,d),18+h*(1-.68*dy*dy)+rise,face*b-dy*face*h*.68);
    }
    return {...S,age,origin,point,face,tip,base,width,scale,curl,fold,wall,limit};
  }

  // Rear ankle under load. Two low pieces of flame squeeze out behind
  // the heel. Their final source stays on that footprint as the leg drives.
  function heel(S,front){
    const {q,t,space,dx,dy}=S;
    if(t<39 || t>=60 || front!==(S.face<0))return;
    const at=min(t,45),root=A.projected(space.root(at));
    const foot=A.performance.joints(root,{...q,t:at}).lf;
    const press=gate(t,39,43,46,52),kick=gate(t,42,47,49,60);
    for(const sign of [-1,1]){
      const fire=sign===1?press:kick;
      if(!fire)continue;
      F.tongue(u=>{
        const d=sign*u*(5+kick*12),b=2.4*sign*sin(4*u)+2*sign;
        return [foot.x+d*dx-dy*b,foot.y+d*dy+dx*b-u*u*(sign<0?10:4)-1.5*sin(8*u-.5*t)];
      },{width:u=>fire*(3.2+1.4*sin(PI*u))*(1-u)**.68,temp:1.18,cool:.95,rim:.6});
    }
  }

  // A short intake around the opening fist. Both hands feed the familiar
  // kiln curl. Only the driving hand remains in the throat on extension.
  function chamber(S,front,K){
    const {t,hand,other,dx,dy,face}=S;
    if(t<turn || t>58)return;
    K.feed(S,front,turn,contact,58);
    const press=gate(t,turn,43,46,51);
    if(!press)return;
    const r=front?6.2:10,twist=(t-turn)*.19;
    F.tongue(u=>{
      const theta=(front?-.8:1.9)+u*3.8+twist;
      const x=mix(hand.x,other.x,.37),y=mix(hand.y,other.y,.37);
      const d=sin(theta)*(r+u*3),h=cos(theta)*r;
      return [x+dx*d+face*dy*dy*h,y+dy*d-h-6*u*u];
    },{n:17,width:u=>press*(front?3.6:6.1)*(1-u**2)**.64,
      temp:1.25,cool:.97,rim:.62,burnt:u=>u+.15*sin(8*u-.55*t)});
  }

  // Feed a rounded head through a narrow throat. The bright knot moves
  // faster than the dark skin. Cut the throat from the hand end first.
  function cannon(S,near){
    const {age:a,hand,base,tip,scale,fold,width}=S;
    if(a<0 || a>=23 || !scale)return;
    const detach=ease(a,5,10),cool=ease(a,11,23);
    const open=scale*(1-cool),pulse=u=>sin(10*u-.67*a+sin(4*u-.45*a));
    const k=(near?.62:1)*open;
    function spine(u,h=0,b=0){
      const d=mix(base,tip,u),bow=sin(PI*u);
      const [x,y]=fold(d,h+bow*(1.9*pulse(u)+1.6+cool*4),b,14*cool);
      const socket=(1-ease(u,0,.52))*(1-detach);
      return [mix(x,hand.x,socket),mix(y,hand.y,socket)];
    }
    F.tongue(v=>spine(v,near?-1.6:1.1,near?2:-1),{n:30,
      width:v=>{
        const shoulder=ease(v,.33,.84)*(1-ease(v,.78,1));
        const lift=1-detach*(1-ease(v,0,.25));
        return k*lift*(3.8+width*.51*shoulder+2.1*sin(v*PI)+1.28*pulse(v))*
          (1-ease(v,.90,1));
      },temp:near?1.27:1.02,cool:.88,rim:.6,
      burnt:v=>.13+.63*v-.14*pulse(v)+cool*.69});
    if(!near)return;
    // The sunlit fissure is only a fraction of the whole tongue. The
    // moving breaks in this line expose red underneath on the backstroke.
    for(let i=0;i<3;i++){
      const u=(a+1-i*3.6)/9;
      if(u<=0 || u>=1)continue;
      const heat=gate(u,0,.26,.6,1)*open;
      F.tongue(v=>spine(.58*u+.38*v,1.3+1.9*sin(6*v-4*u+i),1.3),{
        n:15,width:v=>heat*(1.8+1.7*sin(PI*v))*(1-v**3)**.7,
        temp:1.39,cool:.62,rim:.54,burnt:v=>.1+.57*v});
    }
  }

  // [birth, life, bank, setback, height, sweep, belly, depth]. Fuel curls
  // back towards the wrist at the outside of each roll. Its inner tongue
  // has a shorter radius and a staggered start. Pinch at the neck as the
  // top separates. The largest fold sits clear above the centerline.
  const lips=[
    [ 0,23, 1, 0,33,4.62,9.1,-5],
    [ 1,16,-1, 1,15,3.73,6.8, 4],
    [ 2,21, 1,19,23,4.27,6.3,-3],
    [ 4,19, 1, 4,17,4.01,5.4, 3],
    [ 4,17,-1,19,12,3.84,4.2, 5],
    [ 7,20, 1, 0,29,3.55,6.9,-2],
    [ 8,16,-1, 5,14,3.45,5.3, 1],
    [ 9,20, 1,22,19,4.44,4.7,-4]
  ];
  function rolls(S,near){
    const {age:a,fold,tip,base,curl}=S;
    if(a<=0 || a>=29 || !curl)return;
    for(const [birth,life,sign,gap,height,sweep,r,depth] of lips){
      if(near!==(depth>0))continue;
      const u=(a-birth)/life;
      if(u<=0 || u>=1)continue;
      const swell=ease(u,0,.3),loose=ease(u,.37,.97),spent=ease(u,.51,1);
      const power=gate(u,0,.23,.52,1)*curl;
      const reach=min(height*.58,(tip-base)*.34)*(.65+.35*swell);
      const cx=tip-5-gap*ease(a,2,8)-reach;
      const arc=sweep*(.27+.73*swell),radius=height*.5*swell;
      const climb=loose*(sign<0?21:24);
      function spiral(v,inner=1){
        const theta=v*arc+.28*loose;
        const ridge=1+.095*sin(9*v-8*u+birth)+.072*sin(16*v-6*u);
        const d=cx+reach*inner*sin(theta)*ridge+3*loose-7*v*v*loose;
        const h=sign*(radius*(1-inner*cos(theta))*ridge+1.9*sin(v*7-u*6));
        return fold(max(base-5,d),h,depth*(1+.44*sin(PI*v)),climb);
      }
      const vein=v=>.8+.17*sin(14*v-8*u+sign)+.12*cos(25*v-12*u);
      F.tongue(v=>spiral(v),{n:25,width:v=>power*r*vein(v)*(1-v**2.8)**.74*
          (1-loose*(1-ease(v,0,.53))),
        temp:1.07,cool:.89,rim:.49,
        burnt:v=>.2+.76*v-.18*sin(8*v-7*u)+.51*spent});
      F.tongue(v=>spiral(.13*u+.73*v,.65),{n:16,width:v=>power*r*.5*vein(v)*
          sin(PI*v)**.7,temp:1.26,cool:.71,rim:.59,burnt:v=>.13+.72*v+.57*spent});
    }
  }

  // Small pointed pieces leave the rolled edge at different times. A
  // hooked outer tip doubles back, then turns upwards in the coast.
  function peel(S,near){
    const {age:a,tip,fold,limit}=S;
    if(a<2 || a>38)return;
    for(let i=0;i<23;i++){
      const low=i%4===1;
      if(near!==(low || i%5===0))continue;
      const seed=F.hash(i*73+82),f=F.hash(i*31+618);
      const born=2+i%11,span=11+15*f,u=(a-born)/span;
      if(u<=0 || u>=1)continue;
      const nose=min(limit,stations[born][1]),side=low?-1:1;
      const d=mix(nose*(.42+.36*seed),tip-3,.9*ease(u,0,.83));
      const h=side*(4+(low?9:15)*f+(low?1:14)*u);
      const length=(12+f*25)*ease(u,0,.3);
      const width=(2.8+seed*3.2)*gate(u,0,.24,.49,1)*ease(nose,11,36);
      const drift=(low?23:16)*u*u;
      F.tongue(v=>{
        const curl=sin(PI*v),rise=(low?5:9)*v*v+2*sin(7*v-5*u+2*i);
        return fold(d+length*(.62*v+.39*curl)-6*v*v,
          h+side*rise,side*(1+2.3*curl+seed*6),drift+8*u*v);
      },{n:12,width:v=>width*(1-v)**.68*(.81+.24*sin(10*v-8*u+i))*
          (1-ease(u,.21,.69)*(1-ease(v,0,.42))),
        temp:1.09,cool:.86,rim:.52,burnt:v=>v*.91+u*.51-.18*sin(8*v-7*u)});
    }
  }

  // A slim sliver of reflected light runs in the same direction as the
  // hot gas. At cut-off it leaves the caster and collapses under the lip.
  function reflected(c,S,front,K){
    const {t,age,dx,dy,point,base,tip,hands,hand,q}=S;
    const hot=gate(t,38,45,50,61);
    if(front){
      if(hot && !q.detached)K.relight(c,S,hot);
      return;
    }
    if(hot){
      const pressure=gate(t,39,43,46,52),heel=hands.lf;
      F.light(c,heel.x,heel.y,21,8,.87*pressure);
      F.light(c,hand.x,hand.y,27,24,.69*hot);
    }
    if(age<0 || tip<=base)return;
    const heat=gate(age,-1,3,12,22);
    if(!heat)return;
    const [x,y]=point(mix(base,tip,.62)),r=tip-base;
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    F.light(c,0,0,r*.97,12+S.width,.98*heat);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<11;i++){
      const b=F.hash(i*43+71),k=F.wave(.29*t,83+i);
      const X=(b-.62)*r,Y=(2*F.hash(i*33+7)-1)*S.width;
      const length=min(r*(1-b),1+11*k);
      c.fillStyle=i%3?'#fc6b19':'#ffe78c';c.globalAlpha=.36*heat*k;
      c.beginPath();c.moveTo(X-length,Y);c.lineTo(X,Y-.9);
      c.lineTo(X+length,Y);c.lineTo(X-1,Y+.62);c.fill();
    }
    c.restore();
  }

  // Only a successful contact hands fire to a body. The outward spur
  // clears the far shoulder first. Two darker strips turn and trail the
  // moving torso, each on that target's own clock, even after handback.
  function ejected(c,S,targets,front){
    const {t,q,dx,dy}=S;
    if(t<contact)return;
    for(const target of targets){
      if(target.tags?.['tag:invulnerable'])continue;
      const stamp=q.live ? q.hits?.find(h=>h.group===1 && h.targetId===target.id)?.at : contact;
      if(stamp==null || stamp>t || t-stamp>=44)continue;
      const a=t-stamp,p=A.projected(target),x=p.x,y=p.y-p.z;
      const heat=1-ease(a,17,44),push=gate(a,-1,2,7,17),drag=ease(a,0,12);
      if(front)F.tint(c,x,y-17,18,22,.65*heat);
      else F.light(c,x,y-16,28,32,.91*heat);
      for(const sign of [-1,1]){
        if(push){
          F.tongue(v=>{
            const d=(4+16*drag)*v,b=(front?5:9)*sign*sin(PI*v);
            return [x+dx*d-dy*b,y+dy*d+dx*b-16-9*sign*v-9*v*v*drag];
          },{width:v=>push*(front?3.1:6.2)*(1-v)**.57,temp:1.27,cool:.97,rim:.55});
        }
        const high=front?10:19;
        F.lick(k=>{
          const age=k-stamp;
          const lag=(1-ease(age,5,24))*drag;
          return {x:x+sign*(front?6:8)+1.5*sin(.32*k+sign),y:y-high+3*sign,
            vx:-dx*2.9*lag+sign*.42,vy:-dy*2.9*lag,
            k:gate(age,0,4,17,30),rag:.34};
        },t,{seed:sign*5+stamp*13,from:stamp,to:stamp+30,
          size:front?4.8:7.9,life:front?15:22,beat:11,hold:.58,
          rise:front?1.14:1.63,sway:3,hook:6,tear:front?.07:.21,
          temp:1.13,cool:.92,rim:.6});
      }
      F.flame(c,t,{rough:.89,alpha:heat,dim:.24*(1-heat),
        clear:front?[[x,y-29,8,9,1],[x,y-17,4,5,.9]]:[]});
    }
  }

  // Thin incandescent chips keep the launch direction before losing
  // momentum. Their births are fixed on the advancing head, never on a
  // later pose or victim. They carry no additional hit or ground mark.
  function coals(c,S){
    const {age:a,dx,dy,limit,point}=S;
    if(a<2 || limit<18)return;
    c.save();
    for(let i=0;i<34;i++){
      const seed=F.hash(i*67+503),bank=2*F.hash(i*41+202)-1;
      const born=2+i%12,life=16+29*seed,k=a-born,u=k/life;
      if(u<0 || u>=1)continue;
      const reach=min(limit,stations[born][1]);
      const d=reach*(.46+.36*seed)+(.9+seed*2.7)*life*(1-(1-u)**3)/3;
      const b=bank*(5+9*u),h=15+bank*11+k*(.26+seed*.68+.71*u);
      const [x,y]=point(min(d,limit),h,b);
      const v=(d<limit?1:0)*(1-u)**2*(1+seed*2.5);
      const vx=v*dx+1.1*sin(i*6+u*3)*u,vy=v*dy-(.5+u+seed*.76);
      const r=(.63+.65*seed)*(1-.49*u)/(hypot(vx,vy)||1);
      c.fillStyle=u<.22?'#fff4b7':u<.59?'#ffad33':'#de4115';
      c.globalAlpha=gate(u,0,.07,.5,1);
      c.beginPath();c.moveTo(x+vx*1.7,y+vy*1.7);
      c.lineTo(x+vy*r,y-vx*r);c.lineTo(x-vx,y-vy);c.lineTo(x-vy*r,y+vx*r);
      c.fill();
    }
    c.restore();
  }

  // A wall clips the hot axial stroke. The warm reflection and rising
  // pieces can still reach the face of the prop. Looking up the street
  // puts both folds behind the actor, leaving the striking arm in view.
  function draw(c,p,s,front,on){
    const q=s.sequence,K=A.arts.kiln?.palmFire;
    if(!K || q.idle || q.guard || q.live && !q.committed || q.t<turn || q.t>=end)return;
    const S=stage(p,s,K),{t,age,dy,tip,wall}=S;
    c.save();
    if(on('forgepalm-light'))reflected(c,S,front,K);
    if(on('forgepalm-heel'))heel(S,front);
    if(on('forgepalm-hand'))chamber(S,front,K);
    const clear=[];
    if(front && !q.detached){
      const {head,chest}=S.hands;
      clear.push([head.x,head.y,8,8,1],[chest.x,chest.y,5,5,.85]);
    }
    if(age>=0 && age<39 && tip>8){
      for(const near of [false,true]){
        if(front!==(near && dy>-.38))continue;
        if(on('forgepalm-shot'))cannon(S,near);
        if(on('forgepalm-roll'))rolls(S,near);
        if(on('forgepalm-tear'))peel(S,near);
      }
      if(front)for(const target of s.targets){
        const b=A.projected(target);
        clear.push([b.x,b.y-b.z-29,7.5,8,1]);
      }
    }
    c.save();
    // Height cannot cross a vertical edge in this projection. On a shot
    // directed up-screen the lip can rise above the stopping ground line.
    if(wall && (wall.nx || wall.ny<0)){
      const left=wall.nx>0?wall.x:0,right=wall.nx<0?wall.x:800;
      c.beginPath();c.rect(left,0,right-left,wall.ny<0?wall.y:450);c.clip();
    }
    F.flame(c,t,{rough:front?.81:1.1,clear,dim:.14*ease(age,13,24)});
    c.restore();
    if(on('forgepalm-hit'))ejected(c,S,s.targets,front);
    if(front && on('forgepalm-coal'))coals(c,S);
    c.restore();
  }

  A.arts[id]={id,title,tier:plan.tier,element:plan.element,kind:'combo',ready:1798404000004,
    source:'Arena/samples/forgepalm.js',plan,study,poses,draw,drawLive:draw,
    idea:'横冲贴身，直拳先开路。收拳时把炉火拢到腰侧，后脚一蹬，掌根轰出一股翻卷的急焰，把前排和身后紧跟的人一起掀出去。',
    scale:'K3 · 把轰炉掌的持续喷焰压成一记短炮。焰头沿拳路越卷越宽，每人只受一次掌焰冲击。焰头卷到尽处就能撤步，余火随敌人散去。',
    poseNote:'横冲接直拳，落拳后屈膝坐胯。后脚碾地，前脚抢出一步踩稳，肩肘随胯转正，翻掌平推。出火后肘膝一同回弹。',
    inputSources:[
      {key:1,branch:'rush',detail:'沉肩横冲，贴近前排'},
      {key:2,branch:'punch',detail:'一记直拳打出空隙，撤拳沉胯'},
      {key:3,ability:'kiln',detail:'后脚蹬实，翻掌轰出向前翻卷的火团'}
    ],
    layers:[
      {id:'forgepalm-shot',name:'掌心炮焰',at:56},
      {id:'forgepalm-hand',name:'回拳拢火',at:45},
      {id:'forgepalm-heel',name:'后足压焰',at:46},
      {id:'forgepalm-roll',name:'焰头翻卷',at:58},
      {id:'forgepalm-tear',name:'裂焰脱落',at:63},
      {id:'forgepalm-light',name:'炉光照身',at:53},
      {id:'forgepalm-hit',name:'冲身迸焰',at:61},
      {id:'forgepalm-coal',name:'碎火回升',at:68}
    ]};
})();
