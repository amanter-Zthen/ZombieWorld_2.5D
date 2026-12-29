/* E-02 K3. M-0004 rush → M-0009 jump → briarbind, BODY-001.
   In briar.js the runner plants at the first body. Here a high cast skips
   the approach and tightens once at the far end. Keep the palm bud and
   oblique wrap, give up the long bind. A low fence can separate the pack
   from the landing. The player chooses the lane before the throw. The lift
   leaves room for a new dash or a close bind. No tracking after commitment.

   Written references, no imported assets or motion data.
   https://static.capcom.com/devilmaycry/guides/DMC4_pp1CU.pdf#page=3
   DMC4, Snatch and Secret Mission 02. Compare a selected airborne pickup
   with Riot's group pull after a catch, Nevermove, patch 12.8.
   https://www.leagueoflegends.com/en-us/news/game-updates/patch-12-8-notes/
   https://www.animationmentor.com/blog/tutorial-overlap-pendulum-motion-animation/
   Anthony Wong, Placing Keys for the First Joint. Brake the wrist before
   the last bend straightens. Repeat in reverse on the upward jerk.
   https://www.leagueoflegends.com/en-au/news/dev/champion-insights-nilah/
   Drew Morgan on hand-keying the whip. Keep the returning fold legible.
   https://80.lv/articles/growing-ivy-vfx-breakdown
   Raimondo Della Calce, Animation. Each leaf unfolds on its own clock
   after its node grows in. Shaking and shedding outlast the grip. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {sin,cos,PI,atan2,min,max,hypot}=Math;
  const id='vinehook',element='E-02',tier=3;
  const rush=A.motionById('motion.rush'),jump=A.motionById('motion.jump');
  const cue=A.handoff(rush),commit=50,cast=62,plant=78,hit=101,land=cue-1+jump.wind+jump.active,end=148;
  const gather={from:plant,radius:43,speed:3.25};
  // At 44 ticks the target was still above the following palm's aim gate.
  // With 32 even a t103 catch descends into reach on a first-free bind.
  const response={push:2,span:14,lift:28,hang:32};
  const zone={shape:'disc',anchor:cast,at:hit,until:hit+2,group:1,along:85,side:0,reach:15,response};
  const plan={id,element,tier,path:['dash','jump','briarbind'],delivery:'strike',aim:'manual',steer:true,
    stops:[['dash'],{actions:['dash','jump'],steer:true}],focusAfter:2,commit,
    contact:{strike:'uppercut',at:hit,cover:'clear-low',zones:[zone]},release:land,tail:end};

  // In rehearsal, line up the cast with the dummy's feet at x458.
  // The street inherits every live correction before t50, including coasting.
  const hop=t=>A.motionSample(jump,max(0,t-cue+1));
  const start=458-zone.along-rush.distance-hop(cast).distance;
  const track=Array.from({length:land+1},(_,t)=>{
    const step=A.motionSample(rush,min(t,cue)),air=hop(t);
    return [start+step.distance+air.distance,air.z];
  });
  const study={
    inputs:[[1,'位移',0],[2,'跳跃',cue],[3,'缠藤',commit]],decisionSpan:[40,commit],
    join:commit,contact:hit,hold:0,peak:hit+8,fade:112,recoverAt:land,end,
    strike:plan.contact.strike,gather,response,tint:'#d2f57c',dust:[],
    x:[...track.map(([x],t)=>[t,x]),[end,track[land][0]]],
    z:[...track.map(([,z],t)=>[t,z]),[end,0]],
    beats:[[0,'压肩'],[5,'蹬步横冲'],[cue,'踏步起跳'],[29,'提膝'],[40,'空中选位'],
      [commit,'翻掌吐芽'],[57,'引藤过肩'],[cast,'送腕'],[69,'折梢追手'],[plant,'钩藤着地'],
      [85,'分枝攀足'],[94,'攥藤抽肘'],[hit,'绞索上挑'],[109,'折钩松手'],[land,'屈膝着地'],
      [127,'断藤脱叶'],[end,'散尽']]
  };

  function poses({key,ready,pass}){
    const feet=[[5,-8,1],[-5,9,1]];
    return [
      ready(0),key(4,[0,-2,12],[.48,.1,.56,.28,-2],[9,-5,15],[-7,11,22]),pass(8),
      key(14,[.5,3,14],[.65,-.05,-.61,-.4,-2],[7,16,19],[-10,-7,17],[4,6,6],[-5,-12,5]),
      key(cue,[0,3,12],[.48,.01,-.59,-.34,-1],[5,13,20],[-10,-8,15],[4,10,1],[-5,-8,1]),
      key(24,[0,2,10],[.61,.02,-.16,-.12,-2],[8,1,14],[-10,-5,13],[4,10,1],[-5,-8,1]),
      key(29,[0,1,17],[.22,.03,.3,.04],[9,10,28],[-9,2,23],[5,4,7],[-4,-8,2]),
      key(38,[0,0,17.5],[.1,0,.13,.08],[9,6,25],[-10,-2,23],[5,7,9],[-5,-6,4]),
      key(49,[0,0,17],[.17,.06,.28,.12,-1,-1],[10,1,25],[-9,5,23],[5,9,10],[-5,-7,4]),
      // Show the lane with the free palm. The casting elbow stays behind
      // the head until the lead knee folds and the throwing shoulder turns.
      key(54,[1,-1,17],[.05,.12,.68,.41,0,-1],[13,-6,30],[-7,12,21],[5,10,11],[-6,-8,4]),
      key(58,[1,-2,17.5],[-.22,.16,.95,.47,1,-1],[9,-14,36],[-6,16,19],[5,10,13],[-6,-10,5]),
      key(61,[0,0,17],[.02,.04,.37,.01,0,-3],[4,1,46],[-7,15,16],[5,9,13],[-6,-10,5]),
      key(cast,[0,1,17],[.22,-.05,-.14,-.27,-1,-3],[6,12,39],[-8,8,15],[6,8,12],[-5,-10,6]),
      key(66,[-1,2,16],[.71,-.16,-.89,-.54,-3,-1],[2,24,16],[-10,-9,26],[5,3,9],[-5,-8,5]),
      key(71,[-1,2,16],[.86,-.16,-.97,-.52,-3,-1],[1,21,9],[-10,-11,29],[5,-6,8],[-5,1,11]),
      key(plant,[0,1,16],[.61,-.12,-.78,-.46,-2,-1],[3,21,12],[-11,-9,26],[5,-10,5],[-5,8,12]),
      // Lean into the line, reach under it with the left palm, then rip
      // the right fist past the ribs. The hook responds six ticks later.
      key(86,[0,1,16],[.51,-.08,-.62,-.35,-2,-1],[4,22,14],[-7,10,17],[6,-10,5],[-6,10,11]),
      key(91,[0,2,15],[.73,-.04,-.44,-.28,-2,-1],[4,22,10],[-4,18,12],[6,-9,4],[-6,11,10]),
      key(94,[0,1,15.4],[.48,.04,-.2,-.13,-2,-1],[6,18,15],[-5,16,14],[6,-10,4],[-6,10,9]),
      key(98,[1,-2,16],[-.18,.17,.68,.42,1],[12,-7,20],[-6,14,18],[6,-10,5],[-5,11,7]),
      key(hit,[1,-2,17],[-.37,.21,.96,.45,1],[9,-16,24],[-7,14,21],[6,-11,6],[-5,11,6]),
      key(105,[0,-1,17.2],[-.24,.14,.72,.42,1],[8,-14,29],[-9,13,22],[5,-10,5],[-5,11,4]),
      key(110,[0,0,16],[.05,.1,.51,.4],[10,-8,25],[-8,12,23],[5,-9,3],[-5,10,2]),
      key(land,[0,1,13],[.34,.09,.46,.32,-1],[10,-2,22],[-8,14,21],...feet),
      key(118,[0,2,10.6],[.55,.09,.54,.34,-2],[11,-3,13],[-7,15,18],...feet),
      key(126,[0,0,15],[.22,.07,.39,.27,-1],[9,0,18],[-7,12,23],...feet),ready(134)
    ];
  }

  const unit=x=>max(0,min(x,1));
  const ramp=(x,a,b)=>unit((x-a)/(b-a));
  const ease=(x,a,b)=>{const u=ramp(x,a,b);return u*u*(3-2*u);};
  const mix=(a,b,u)=>a+(b-a)*u;
  const at=(p,x=0,y=0)=>[p[0]+x,p[1]+y];
  function curve(a,b,c,d,u){
    const v=1-u;
    return [0,1].map(i=>v*v*v*a[i]+3*u*v*(v*b[i]+u*c[i])+u*u*u*d[i]);
  }
  function fill({ctx:c,left=-Infinity,right=Infinity},color,pts){
    c.beginPath();
    c.moveTo(max(left,min(right,pts[0][0])),pts[0][1]);
    for(let i=1;i<pts.length;i++)c.lineTo(max(left,min(right,pts[i][0])),pts[i][1]);
    c.closePath();c.fillStyle=color;c.fill();
  }

  // A faceted cross-section with an off-centre lit ridge. The highlight
  // winds around the stem and disappears at the woody joints.
  function cane(c,path,width,n=14,phase=0,dry=false){
    const a=[],b=[],spine=[],rim=[];
    let prev=path(0),p=prev;
    for(let i=0;i<=n;i++){
      const u=i/n,next=path(min(1,(i+1)/n)),dx=next[0]-prev[0],dy=next[1]-prev[1];
      const r=width*(1-.46*u)*min(1,6*(1-u))*(1+.095*sin(21*u+phase))/(hypot(dx,dy)||1);
      const side=k=>at(p,-dy*r*k,dx*r*k);
      a.push(side(-1));b.push(side(1));spine.push(side(.17+.38*sin(13*u-phase)));
      rim.push(side(-.6-.27*cos(18*u-phase)));
      prev=p;p=next;
    }
    fill(c,dry?'#493024':'#102a25',a.concat(b.reverse()));
    fill(c,dry?'#a66031':'#439057',a.concat(spine.reverse()));
    fill(c,dry?'#e2a64f':'#c0eb75',a.concat(rim.reverse()));
  }
  function leaf(c,p,angle,length,bend=1,dry=false){
    if(length<.35)return;
    const x=cos(angle)*length,y=sin(angle)*length;
    const point=(u,v)=>at(p,u*x-v*y*bend,u*y+v*x*bend);
    const base=point(0,0),tip=point(1,-.18),mid=point(.54,-.025);
    fill(c,dry?'#68422c':'#173e2b',[base,point(.18,-.18),point(.49,-.26),point(.73,-.18),
      tip,point(.59,.15),point(.32,.19),point(.34,.13),point(.16,.11)]);
    fill(c,dry?'#c48236':'#75b74d',[base,point(.23,-.145),point(.51,-.215),tip,mid]);
    fill(c,dry?'#ffd479':'#e8f89d',[base,point(.37,-.074),tip,mid]);
  }
  // Hollow recurved tooth. Growing tips have a warm, translucent edge.
  function barb(c,p,angle,len,sign){
    const x=cos(angle)*len,y=sin(angle)*len;
    const point=(u,v)=>at(p,u*x-v*y*sign,u*y+v*x*sign);
    const base=point(-.1,.12),tip=point(.77,-.51),neck=point(.49,-.08);
    fill(c,'#3b2321',[base,point(.17,-.26),point(.47,-.23),tip,point(.68,-.05),point(.35,.15)]);
    fill(c,'#d28336',[base,point(.22,-.22),point(.47,-.19),tip,neck]);
    fill(c,'#ffeba2',[point(.19,-.19),point(.46,-.24),tip,point(.52,-.13)]);
  }

  // The bend begins in the accelerating wrist. The far end still samples
  // that wrist four ticks ago, then dives faster as the cuff stops. Once
  // planted, the end belongs to the street even as the body passes over it.
  function throwLine(c,p,on,{q,t,front,dx,dy,sign,foot,wall}){
    const grip=A.performance.grip(p,q);
    if(grip.front!==front)return;
    const palm=[grip.x,grip.y],grow=ease(t,commit,60);
    if(on('bud')&&t<72){
      const k=(1-ease(t,62,72))*grow;
      const base=grip.angle+.12*sin((t-commit)*.52);
      leaf(c,palm,base-.76*sign,12*k,sign);
      leaf(c,palm,base+.87*sign,8*k,-sign);
      barb(c,palm,base,9*k,sign);
    }
    if(t<54||!on('lash')&&!on('sprout')&&!on('sap'))return;
    const from=max(commit,t-4),old=A.projected(A.direction.space(p,q).root(from));
    const back=A.performance.hand(old,{...q,t:from});
    const wind=ease(t,54,64),open=ease(t,60,70),snap=ease(t,68,plant);
    const reach=ramp(t,cast,plant)**1.64,fold=wind*(1-snap),jerk=ease(t,91,100);
    const rebound=wall?ease(t,plant,plant+13):0;
    const cut=wall?ease(t,plant+7,plant+14):ease(t,103,112);
    const lead=mix(13,4,open)*wind;
    const tip=[
      mix(mix(grip.x,back.x,wind)-dx*lead-dy*fold*7,foot[0],reach),
      mix(mix(grip.y,back.y,wind)-dy*lead+dx*fold*7-9*wind,foot[1]-(wall?15:0),reach)
        -24*sin(PI*reach)-14*fold*ease(t,60,66)
    ];
    if(wall){
      // With no ground catch the distal end kicks up and back off the
      // struck face. Keep its silhouette on the near side until it folds.
      tip[0]+=wall.nx*rebound*21;
      tip[1]+=wall.ny*rebound*21-16*sin(PI*rebound);
    }
    const tuck=(1-open)*wind,run=open*(1-snap);
    const a=at(palm,dx*(21*tuck+25*run)-dy*7*fold,-21*tuck+dy*22*fold+8*run);
    const b=at(tip,dx*(15*run-9*tuck)-dy*10*run,dy*14*run-31*fold);
    const path=u=>{
      const f=mix(cut,1,u),v=curve(palm,a,b,tip,f);
      const taut=ease(t,92+5*f,97+4*f);
      const bow=sin(PI*f)*(5+7*sin(4*f-.22*t))*(1-taut)*snap;
      const twist=sin(PI*f)*sin(11*f-.32*t)*3*(1-taut)*wind;
      // The two elbows gather the slack, pulling the line almost straight.
      const s=jerk*.5+taut*.5;
      return [mix(v[0],mix(palm[0],tip[0],f),s)+sign*bow-dy*twist,
        mix(v[1],mix(palm[1],tip[1],f),s)+dx*twist+bow*.7];
    };
    const size=(1-cut)*ease(t,54,62);
    if(on('lash')&&size>.01){
      cane(c,path,3.85*size,24,(t-55)*.32);
      // The thin runner corkscrews round the main strand. Its two ends
      // stay socketed while the central loop folds out of phase.
      const runner=u=>{
        const k=sin(PI*u)*(4.9-2.5*jerk)*sin(13*u-t*.27);
        return at(path(u),k*sign,k*.66);
      };
      cane(c,runner,1.45*size,20,-.13*t);
      const v=path(.94),a=atan2(tip[1]-v[1],tip[0]-v[0]);
      const catchSize=12*size*(wall?1-rebound*.58:1-ease(t,plant,plant+5));
      barb(c,tip,a-.25*sign,catchSize,sign);
      barb(c,tip,a+.43*sign,catchSize*.72,-sign);
    }
    if(on('sprout')){
      for(const [u,birth,side,length] of [[.16,55,1,9],[.29,58,-1,12],[.49,61,1,14],[.71,65,-1,10],[.87,68,1,9]]){
        const age=t-birth,g=ease(age,0,6)*(1-ease(cut,u-.08,u));
        if(g<=0)continue;
        const v=(u-cut)/(1-cut),joint=path(v),b=path(min(1,v+.03));
        const turn=atan2(b[1]-joint[1],b[0]-joint[0]);
        const shake=.42*sin(.48*age)*(1-ease(age,4,16))+.22*sin(.6*t-9*u);
        const f=side*sign;
        leaf(c,joint,turn+f*(2.04+shake+jerk*.35),g*length,f);
        barb(c,joint,turn-f*1.64,5.9*g,-f);
      }
    }
    // Sap follows the moving ridge of the inner strand. The first glint
    // runs with the growing tip, the second transfers the wrist impulse.
    if(on('sap')&&!wall){
      const beat=t<82?ramp(t,62,79):ramp(t,92,102);
      const u=beat**1.48;
      if(u<=0||u>=1)return;
      const lo=max(0,u-.28),hi=min(1,u+.04);
      const a=path(lo),b=path(hi),m=path(u),axis=atan2(b[1]-a[1],b[0]-a[0]);
      const k=sin(PI*beat)**.5,x=-sin(axis)*k,y=cos(axis)*k;
      const point=f=>at(m,x*f,y*f);
      fill(c,'#deac4a99',[a,point(3.4),b,point(-3.4)]);
      fill(c,'#fff3a3',[path((lo+u)*.5),point(1.6),b,point(-1.6)]);
    }
  }

  // Ground runners only suggest the pull radius. Spread them at different
  // speeds, shorten into a tight footprint by the lift and leave bare soil.
  const roots=[[.03,1,0],[1.03,.87,1],[2.78,.94,0],[3.61,.82,3],[4.85,1,2],[5.67,.74,4]];
  function spurs(c,{t,point,foot,trace,anchor}){
    const age=t-plant,k=ease(age,-3,1)*(1-ease(age,26,43));
    if(!k)return;
    c.ctx.save();c.ctx.globalAlpha*=k;
    fill(c,'#111e20ab',[point(-17,-2),point(-5,-4),point(11,-4),point(19,0),point(6,3),point(-9,3)]);
    for(const [angle,factor,delay] of roots){
      const a=age-delay,u=ease(a,-2,6);
      if(!u)continue;
      const reach=u*mix(gather.radius,zone.reach,ease(a,6,19))*factor;
      const x=cos(angle),y=sin(angle),dest=point(x*reach,y*reach);
      const block=trace(anchor,{x:dest[0],y:dest[1]});
      const span=block?max(0,block.distance-1):reach;
      if(span<1)continue;
      const path=v=>{
        const side=sin(PI*v)*sin(6*v+angle-.22*a)*min(6,span*.23);
        return point(x*v*span-y*side,y*v*span+x*side,2.8*sin(PI*v)*u);
      };
      fill(c,'#1025228c',[at(foot,0,1),at(path(.41),0,4),at(path(1),0,1),at(path(.54),1,5)]);
      cane(c,path,(1.4+factor*.75)*k,11,angle,age>27);
      const bud=path(.72),tip=path(1),turn=atan2(tip[1]-bud[1],tip[0]-bud[0]);
      barb(c,bud,turn-.75,7*u*k,1);
      if(delay>0)leaf(c,path(.38),turn+.82,8*ease(a,3,9)*k,-1,age>27);
    }
    c.ctx.restore();
  }

  // Clinging twigs take their ends from live gathering evidence. A target
  // entering on the second or third strike tick gets its own take-up time.
  function haul(c,s,{q,t,front,foot,sign}){
    if(t<plant||t>=hit+15)return;
    const bodies=q.live ? (q.gather?.targets||s.targets) : s.targets;
    for(const v of bodies){
      const onset=t<hit?plant:(q.live?q.hits?.find(h=>h.targetId===v.id)?.at:hit);
      if(onset==null||t<onset)continue;
      const age=t-onset,g=t<hit?ease(age,-1,4):1-ease(age,4,13);
      if(!g)continue;
      const body=A.projected({...v,z:v.z||0}),x=body.x,y=body.y-body.z;
      const side=Math.abs(x-foot[0])<1?sign:Math.sign(x-foot[0]);
      const grip=at([x,y],side*6,-6),bend=sin(.3*t+side);
      if(!front){
        const root=at(foot,-2*side,-1);
        const path=u=>curve(root,at(root,9*side,-10+3*bend),at(grip,9*side,5),grip,u*g);
        cane(c,path,2.55*g,11,age*.4);
      }else{
        const lift=t<hit?ease(age,3,15):1;
        const path=u=>curve(grip,at(grip,7*side,-4),at(grip,-19*side,-1-9*lift),
          at(grip,-11*side,-6-11*lift),u*g);
        cane(c,path,2.55*g,13,age*.3);
        leaf(c,path(.82),-PI/2-.91*side,8*g,side);
      }
    }
  }

  // A low, wide crook folds under the ankles. Keep the outer spine behind
  // the figure and curl the shorter tine back across the shins. The base
  // flattens just before the wrist impulse reaches it.
  function crook(c,{t,foot,front,sign}){
    const age=t-plant,open=ease(age,-2,7),load=ease(t,89,99);
    const kick=ease(t,99,107),rise=ease(t,101,111);
    const dry=ease(t,115,136),fall=ease(t,119,135);
    if(!open||fall===1)return;
    const g=open*(1-fall);
    // Put the full hook on the open side when the opposite edge is tight.
    const facing=c.right-foot[0]<20?-1:foot[0]-c.left<20?1:sign;
    const side=(front?-1:1)*facing;
    const w=g*zone.reach*(1+.35*open-.46*load+.23*kick)*(front?.81:1);
    const h=g*(7+15*open-13*load+31*kick+12*rise)*(front?.63:1);
    const root=at(foot,front?-2*sign:1,front?1:-1);
    const elbow=at(root,w*side,-h*.65);
    const tip=at(root,side*w*(.42-.53*rise),-h*(1.09-.18*rise));
    const path=u=>u<.61?
      curve(root,at(root,w*side*.58,4),at(elbow,w*side*.11,.49*h),elbow,u/.61):
      curve(elbow,at(elbow,0,-.41*h),at(tip,w*side*.42,-h*.18),tip,(u-.61)/.39);
    const fat=(front?4.1:5.25)*g*(1-.74*dry);
    cane(c,path,fat,24,age*.38,dry>.3);
    const v=path(.92);
    barb(c,tip,atan2(tip[1]-v[1],tip[0]-v[0]),11*g*(1-.63*dry),side);
    const brace=path(.45);
    barb(c,brace,-PI*.5+side*.95,9.5*g,side);
    const bud=path(.61);
    leaf(c,bud,-PI*.5+side*(.9+.28*sin(.4*age)),(front?10:15)*g*(1-dry),side);
    if(!front){
      const shoot=u=>curve(brace,at(brace,7*side,-6),at(bud,9*side,-.27*h),at(bud,4*side,-.54*h),u);
      cane(c,shoot,2*g,10,-.21*age,dry>.3);
      leaf(c,shoot(.81),-PI*.5+.56*side,12*g*(1-dry),-side);
    }
  }

  // A live miss gets the plant's motion, never these flashes. Use the
  // actual ankle on each accepted hit, including late and off-axis hits.
  function bite(c,s,{q,t,front,sign}){
    if(!front||t>hit+18)return;
    const hits=q.live?q.hits||[]:[{at:hit,x:458,y:232,z:0}];
    for(const h of hits){
      const age=t-h.at;
      if(age<0||age>=15||q.live&&!s.targets.some(v=>v.id===h.targetId))continue;
      const ankle=[h.x,h.y-h.z-8],u=ease(age,-2,10),g=1-ease(age,2,15);
      for(const [x,y,w] of [[-15,-22,2.8],[4,-35,2.2],[15,-11,1.8],[-9,4,1.2]]){
        const tip=at(ankle,sign*x*u,y*u),base=at(ankle,sign*x*(1-g),y*(1-g));
        const edge=at(tip,-x*sign*.4*g,-.46*y*g);
        fill(c,'#ffbc52',[base,at(edge,-w*g,0),tip,at(edge,w*g,0)]);
        fill(c,'#fff8b2',[base,at(edge,-w*g,0),tip]);
      }
    }
  }
  // Shed only a few leaves. Depth, upward speed and landing time differ.
  const loose=[[4,1,18,5,30,39,10],[7,-1,12,-7,17,36,8],[12,1,32,-5,23,31,12],
    [16,-1,20,9,13,27,9],[20,1,11,10,7,25,6]];
  function shed(c,{t,front,point,dx,dy,sign}){
    for(const [delay,side,d,v,h,life,len] of loose){
      const u=(t-hit-delay)/life;
      if(u<0||u>=1||(dy*d*side+dx*v>=0)!==front)continue;
      const angle=side*(u*6+sin(u*PI*3)+delay);
      const rise=(1-u)*h+4*u*(1-u)*(16-delay*.39);
      const p=point(side*(10+(d-10)*u+4*sin(5*u)),v*u,rise);
      leaf(c,p,angle,len*ease(u,0,.12)*(1-ease(u,.64,1)),sign*cos(9*u+delay),u>.51);
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,t=q.t;
    if(t<commit||t>=end||q.idle||q.live&&!q.committed)return;
    const {dx=1,dy=0}=q,sign=dx<0?-1:1;
    const root=A.direction.space(p,q).root(min(cast,t));
    const anchor={x:root.x+dx*zone.along,y:root.y+dy*zone.along};
    const trace=(a,b)=>q.live&&s.map&&A.street.trace(s,a,b,plan.contact);
    const wall=trace(root,anchor);
    const foot=wall?[wall.x+wall.nx,wall.y+wall.ny]:[anchor.x,anchor.y];
    const point=(d,v=0,h=0)=>at(foot,dx*d-dy*v,dy*d+dx*v-h);
    const local={q,t,front,sign,dx,dy,foot,point,wall,trace,anchor};
    if(t<112)throwLine({ctx:c},p,on,local);
    if(wall||t<plant-3)return;
    // Trace both sides of the planted stem, independently of the flight.
    // Use a shared silhouette limit for the bark, barbs and torn leaves.
    const left=trace(anchor,{x:anchor.x-54,y:anchor.y});
    const right=trace(anchor,{x:anchor.x+54,y:anchor.y});
    const ground={ctx:c,left:left?left.x:-Infinity,right:right?right.x:Infinity};
    if(!front&&on('spurs'))spurs(ground,local);
    if(on('haul'))haul(ground,s,local);
    if(on('crook'))crook(ground,local);
    if(on('bite')&&t>=hit)bite(ground,s,local);
    if(on('shed')&&t>=hit+3)shed(ground,local);
  }

  A.arts[id]={
    id,title:'飞藤钩挑',element,tier,kind:'combo',source:'Arena/samples/vinehook.js',ready:1798499700003,
    idea:'借冲势跃过前排，甩藤钩向后排脚下。藤梢一落，分枝就攀上脚踝。趁身体下坠，猛地抽肘，把聚到一处的对手挑到面前。',
    scale:'三阶木系 · 空中转向选落点，出手后不追人。藤梢能越过矮栏，撞上木箱会弹回。放弃缠藤的持续束缚，换一次近身挑空，落地可接缠藤。',
    poseNote:'踏稳前脚起跳，提膝拧身，右肘过肩。手腕先停，藤梢追落。左手托藤，右肘猛抽过肋，前脚探地卸力。',
    inputSources:[
      {key:1,branch:'rush',detail:'抢步前冲，借前脚落地蓄力'},
      {key:2,branch:'jump',detail:'蹬地跃起，转向选定要贴近的一排'},
      {key:3,ability:'briarbind',detail:'甩藤越过近敌，收紧藤钩将落点附近的对手挑起'}
    ],
    plan,study,poses,draw,drawLive:draw,
    layers:[
      {id:'lash',name:'甩腕送藤',at:73},{id:'bud',name:'掌芽抽叶',at:58},
      {id:'sprout',name:'藤节翻叶',at:77},{id:'sap',name:'劲走藤脉',at:98},
      {id:'spurs',name:'贴地分根',at:86},
      {id:'haul',name:'绞足牵枝',at:92},{id:'crook',name:'倒钩上挑',at:109},
      {id:'bite',name:'触身绽刺',at:106},{id:'shed',name:'断梢飘落',at:125}
    ]
  };
})();
