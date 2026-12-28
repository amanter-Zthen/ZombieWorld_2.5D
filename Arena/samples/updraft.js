// Updraft · jump -> kiln -> dash. Join kiln's two palm fires at one nozzle.
// The jump tips its lane down into one forward footprint. The last press
// sustains the jet with free steering but costs the base's flat reach. Only
// the current ground strike burns a target. Old fire and a missed dash fade.
//
// Original drawing and choreography. References are observations only.
// Riot, Breath of Light, 13.3 ability page and official Q, sampled at 30 fps
// https://www.leagueoflegends.com/en-us/event/aurelion-sol-abilities-rundown/
// https://cmsassets.rgpub.io/sanity/files/dsfx7636/news_live/078eda8fcb2a1a71f5fc6b7897bd141fcfe0ab7d.mp4
// 0.3–2.1 s: a narrow, uninterrupted current and much wider recipient
// bursts. Lock the nozzle and let each real knockback renew the fire on a body.
// Daniélle Viljoen, VFX Apprentice, steps 1–3 on taper and wind (text)
// https://www.vfxapprentice.com/blog/how-to-draw-stylized-fire-flames
// Keep the rising tongues in motion as each shove curls the base sideways.
// Steph Anderson, Fire Beam (artist process and final study, sampled frames)
// https://stephanieandersonvfx.wordpress.com/2020/06/27/fire-beam/
// https://stephanieandersonvfx.wordpress.com/wp-content/uploads/2020/06/14_final_fire_laser_beam.gif
// Frames 38–53 hold the hot core as debris leaves the end. At 61 there is
// only fallout. Here, cut at the hands and let the last fuel reach the floor.
// Rayane Saada, beam and outline masks, directional flow (interview only)
// https://80.lv/articles/using-unreal-engine-to-make-an-anime-inspired-stylized-fire-beam-vfx
// Keep the thinnest moving seams inside one taper. The flame breaks at impact.
// Ground-vortex reference, NASA NTRS abstract (qualitative, no CFD)
// https://ntrs.nasa.gov/citations/19930016860
// Keep cinder.js's overlapping supply, turn it out under the wall jet.
(() => {
  'use strict';
  const A=globalThis.Arena,arts=A.arts??={};
  const {min,max,sin,cos,hypot,PI,floor}=Math;
  const clamp=u=>max(0,min(1,u)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const gate=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const id='updraft',jump=A.motionById('motion.jump'),start=320;
  const call=24,ignite=32,nozzle=37,contact=44,land=255,release=258,end=290;
  const hover={from:contact,until:223,speed:1.65,aimLock:'takeoff',pulseEvery:24};
  const airFallback={until:66,land:95,release:98};
  const radius=34,rise=6;
  const pulseIndex=t=>floor((min(t,hover.until)-hover.from)/hover.pulseEvery);
  // In profile the diagonal runs from the projected palm midpoint to the
  // street. Its horizontal run equals its drop, including the hand height.
  // Match the crest of both jumps, then let only the held jet drift farther.
  const distance=t=>81.5+.6*ease(t,44,51)-3.1*ease(t,51,66)+14*ease(t,65,103)
    +rise*ease(t,airFallback.until,106)-1.5*ease(t,108,143)+1.5*ease(t,143,178)-2*ease(t,188,223);
  const zones=Array.from({length:hover.until-contact+1},(_,i)=>{
    const at=contact+i;
    return {shape:'disc',at,until:at,anchor:at,along:distance(at),side:0,reach:radius,group:1+pulseIndex(at)};
  });
  const plan={id,tier:3,element:'E-04',delivery:'strike',path:['jump','kiln','dash'],
    aim:'manual',steer:true,commit:contact,
    contact:{strike:'spray',at:contact,cover:'solid',zones},release,tail:end,
    stops:[{actions:['jump'],steer:true},{actions:['jump','kiln'],steer:true}],focusAfter:2};

  // A held forward jump in rehearsal, then a demonstration of hover, travel,
  // a stop and a reversal. Street XY comes entirely from the live controller.
  const ascent=Array.from({length:contact+1},(_,t)=>A.motionSample(jump,t));
  const high=ascent[contact],mark=start+high.distance;
  const study={
    inputs:[[1,'跳跃',0],[2,'轰炉掌',call],[3,'位移',contact]],decisionSpan:[ignite,contact],
    hover,airFallback,join:contact,contact,peak:112,fade:240,recoverAt:release,end,hold:0,dust:[],
    strike:'spray',tint:'#ffab39',response:{push:8,span:17,lift:4.5,hang:16},
    beats:[[0,'屈膝起跳'],[jump.wind+1,'离地'],[call,'空中拢掌'],[ignite,'掌底起火'],
      [nozzle,'合焰斜喷'],[contact,'借焰悬空'],[68,'续焰推敌'],[92,'升身压火'],
      [112,'火云翻卷'],[140,'移身追烧'],[192,'悬停'],[200,'折返'],
      [hover.until+1,'收掌断火'],[239,'屈膝下落'],[land,'双脚着地'],
      [release,'卸力'],[274,'余火散去'],[end,'还势']],
    x:[...ascent.slice(0,-1).map((p,t)=>[t,start+p.distance]),[contact,mark,.7],
      [56,mark+4],[90,mark+4],[112,mark+8,.34],[180,mark+31,.34],
      [192,mark+33],[199,mark+33],[211,mark+22,-1.48],[hover.until,mark+10],[end,mark+10]],
    z:[...ascent.slice(0,-1).map((p,t)=>[t,p.z]),[contact,high.z,.31],
      [51,51.25],[65,49.9],[airFallback.until,49.92,.04],
      [106,61.8+rise],[141,60.8+rise],[177,62.1+rise],[204,61.6+rise],
      [hover.until,60+rise,-.21],[239,44.2,-2.55],[land-1,2.8,-2.82],[land,0],[end,0]]
  };

  // The rehearsal follows the near edge of the moving footprint so the
  // dummy stays just ahead of the centre at every pulse. Its short recoil
  // and hop finish before the next push. Live contacts belong to the street.
  const recoil=A.motionById('motion.recoil').duration;
  const recovery=A.motionById('motion.recover').duration;
  function react(age,base){
    const n=pulseIndex(contact+age),a=age-n*hover.pulseEvery;
    const {push,span,lift,hang}=study.response,u=clamp(a/hang);
    const down=a-max(recoil,hang);
    return {x:base.x+push*(n+1-(1-clamp(a/span))**3),z:4*lift*u*(1-u),
      flash:max(0,23-a),stun:max(0,-down),recover:down<0?0:max(0,recovery-down)};
  }

  // Stack the shoulders above the raised knee. The opposite ankle trails
  // below the hip. A little give through the ribs lets the elbows stay soft
  // without the wrists wobbling across the line of fire.
  function suspend(key,t,press,lean,knee,fall=0){
    const pitch=.284+.036*lean+.05*fall,roll=-.05-.012*knee;
    const height=18.1+.23*press+.48*fall,forward=1.7+.52*lean+.75*fall;
    const reach=forward+10*sin(pitch)+9.6+.03*press;
    const palm=height+10*cos(pitch)-11.01-.022*press;
    const tilt=-6*(roll+.09*pitch);
    return key(t,[-10*roll,forward,height],
      [pitch,roll,-.09,.21+.056*knee,1+.3*lean,-.68-.22*press],
      [3.9,reach+.56,palm+tilt],[-3.9,reach-.56,palm-tilt],
      [4.4,2.95+.76*knee,11.2+1.06*knee],[-3.25,forward-6.05-.62*lean,height-16.86+.35*lean]);
  }
  function opening({ready,key}){
    const jumpKeys=ascent.slice(1,call+1).map(({distance,z},i)=>{
      const t=i+1,p={x:start+distance,y:232,z,vx:distance-ascent[i].distance,vy:0,
        vz:z-ascent[i].z,walk:0,fx:1,fy:0,recover:0};
      return {t,q:A.nativePose(p,{motionId:jump.id,age:t,startZ:0},t).q};
    });
    return [ready(0),...jumpKeys,
      key(28,[.2,.6,16.8],[.18,.02,.18,.16,.2,-.3],[8,9,22],[-7,6,21],[4.6,5.4,9],[-4.1,-5.9,4]),
      key(32,[.4,0,16.2],[.26,.02,.14,.24,.1,-.6],[4,9,23],[-4,9,23],[5.5,4,10],[-4.4,-6.4,5]),
      key(34,[.5,.25,16.6],[.27,-.02,.04,.23,.5,-.7],[3.4,9.2,23],[-3.4,9,23],[5.7,3.5,10.4],[-4.7,-6.5,5]),
      suspend(key,nozzle,-.42,.18,.2),suspend(key,39,.09,.36,.4),
      suspend(key,41,.82,.72,.67),suspend(key,contact,1,.55,.56)];
  }
  function landing(key,at){
    return [
      key(at-9,[0,0,16],[.15,.06,.06,.05,-1],[11,7,24],[-11,4,24],[5,-7,2],[-5,9,4]),
      key(at,[0,1,14],[.32,.08,.24,.16,-1],[10,1,19],[-9,12,20],[6,-8,1],[-5,10,1]),
      key(at+3,[0,1,10.4],[.61,.12,.36,.14,-2],[9,4,10],[-6,15,16],[6,-8,1],[-5,10,1]),
      key(at+10,[0,0,14.5],[.28,.06,.32,.18,-1],[9,3,16],[-6,12,22],[5,-7,1],[-5,9,2])];
  }
  function shortPoses(h){
    const {key,ready}=h;
    return [...opening(h),
      suspend(key,51,-.52,.04,.24),suspend(key,58,-.16,.38,-.18,.28),
      suspend(key,66,.12,.77,-.72,1),
      suspend(key,68,-.12,.67,-.79,1),
      key(71,[.5,2.15,18.1],[.31,-.03,-.04,.14,.8,-.7],[5,14,19],[-5,13,19],[5,2.3,9],[-4,-4,2]),
      key(74,[.2,1,16.9],[.24,.01,.06,.12,.5,-.8],[8,10,22],[-8,7,22],[5,0,6],[-5,-3,4]),
      ...landing(key,airFallback.land),ready(airFallback.land+18)];
  }
  function poses(h){
    const {key,ready}=h;
    return [...opening(h),
      suspend(key,51,-.52,.04,.24),suspend(key,65,-.22,-.29,-.42),
      suspend(key,83,.27,.32,-.81),suspend(key,110,.64,.68,.16),
      suspend(key,137,-.24,-.14,.78),suspend(key,158,-.38,-.35,.37),
      suspend(key,181,.51,.14,-.61),suspend(key,206,.15,.63,-.29),
      suspend(key,223,-.28,.32,.46),
      key(230,[.3,1,17.8],[.2,.01,.05,.14,.4,-.6],[6,10,23],[-7,8,22],[5,3,9],[-4,-5,2]),
      key(238,[.4,0,16.1],[.25,.07,.16,.06,-.4,-.45],[12,9,22],[-12,3,24],[5,-1,6],[-5,-1,5]),
      ...landing(key,land),
      key(276,[0,.3,16.1],[.14,.04,.19,.16],[8,6,20],[-7,12,24],[5,-6,1],[-5,6,1]),
      ready(end)];
  }

  // Use the recorded strike at each birth tick. Even with the aim locked,
  // the caster may already have steered away from that patch of street.
  function scene(p,s,K){
    const q=s.sequence,t=q.t,short=!!q.airFallback;
    const S=K.sockets(p,q,short?airFallback.release:release);
    const until=short?airFallback.until:hover.until,at=min(t,until);
    const live=q.live && s.map,marks=q.corrections,cache=new Map();
    const trace=(a,b)=>live && A.street.trace(s,a,b,plan.contact);
    function strike(k){
      k=floor(k);
      if(k<contact || k>at)return null;
      if(cache.has(k))return cache.get(k);
      let point=null;
      if(!live){
        const root=S.space.root(k),z=zones[k-contact];
        point={x:root.x+z.along,y:root.y};
      }else{
        const saved=marks?.findLast(v=>v.at===k);
        if(saved?.strikeX!=null && saved.strikeY!=null)
          point={x:saved.strikeX,y:saved.strikeY};
        else if(k===t && s.shapes?.length){
          const {x,y}=s.shapes[0];
          point={x,y};
        }
      }
      cache.set(k,point);
      return point;
    }
    // Each radial path stops at the same solid cover as a ground hit.
    // End the hot front just inside the face to leave room for its width.
    function run(p,x,y){
      const hit=trace(p,{x:p.x+x,y:p.y+y});
      return hit?clamp((hit.distance-2.5)/(hypot(x,y)||1)):1;
    }
    const impact=strike(at),strength=short?1-.35*ease(t,contact,contact+7):1;
    const feed=strength*gate(t,ignite-2,nozzle+2,until,until+3);
    const pressure=impact?(.55+.45*strength)*(1-ease(t,until,until+8)):0;
    return {...S,short,until,at,impact,run,trace,strike,feed,strength,pressure};
  }

  function palms(S,front,K){
    const {t,hand,other,until,feed}=S,F=A.fire;
    if(t>until)return;
    if(t<=41)K.feed(S,front,29,nozzle,41);
    // Two small eddies join at the seam between the wrists. Let the
    // exposed elbows frame the hot opening throughout the hold.
    for(const h of [hand,other]){
      if(h.front!==front)continue;
      const flick=sin(.28*t+h.side*2);
      F.tongue(u=>{
        const f=.8*u,x=mix(hand.x,other.x,.5),y=mix(hand.y,other.y,.5);
        return [mix(x,h.elbow.x,f)+sin(PI*u)*(h.x-x)*.9+flick*u*1.4,
          mix(y,h.elbow.y,f)+sin(PI*u)*(h.y-y)-3.8*u*u];
      },{width:u=>feed*(4.3+.6*flick)*(1-u)**.78,temp:1.18,cool:.84,rim:.55});
    }
  }

  // Keep the pressure column narrow. Only the last travelling packet loses
  // contact with the hands. Its old origin and direction belong to release.
  function column(S){
    const {q,t,at,until,short,impact,space,trace}=S;
    if(t<nozzle || t>=until+7)return null;
    const root=space.root(at),zone=zones[max(0,at-contact)];
    if(short)root.z=A.motionSample(jump,at).z;
    let {dx,dy,hand,other}=S;
    if(t>at){
      if(!impact)return null;
      dx=(impact.x-root.x)/zone.along;
      dy=(impact.y-root.y)/zone.along;
      const pose={...q,t:at,dx,dy},p=A.projected(root);
      hand=A.performance.grip(p,pose,1);
      other=A.performance.grip(p,pose,-1);
    }
    const x=(hand.x+other.x)*.5,y=(hand.y+other.y)*.5;
    const goal=impact || {x:root.x+dx*zone.along,y:root.y+dy*zone.along};
    const hit=!impact && trace(root,goal);
    // A blocked jet ends on the near face. No floor bloom or hit cue.
    if(!hit && !impact && t>=contact)return null;
    const endX=hit?hit.x:goal.x;
    const endY=hit?hit.y-min(18,root.z*(1-hit.distance/zone.along)):goal.y;
    const vx=endX-x,vy=endY-y,d=hypot(vx,vy)||1;
    const sign=dx<0?-1:1,nx=sign*vy/d,ny=-sign*vx/d;
    // In the directly receding view the jet would hide behind the spine.
    // Let pressure roll slightly round the outside of the bent knee.
    const sweep=10.4*ease(-dy,.83,1)*(2*ease(dx,-.19,-.025)-1);
    const travel=clamp((t-nozzle+1)/(contact-nozzle+1));
    const reach=travel*(.84+.16*travel),cut=clamp((t-until)/7);
    const width=S.strength*(.57+.43*clamp(d/72))*(.44+.56*reach)*(1-cut*cut);
    // One moving centreline, with small faster ripples travelling through
    // the skin. Preserve both ends exactly, regardless of screen angle.
    const phase=.46*t+.73*sin(.16*t);
    const point=(u,offset=0)=>{
      const v=mix(cut,reach,u),s=sin(PI*v);
      const bend=s*s*(.45*sin(8*v-phase*.71)+.22*sin(16*v-phase*1.35));
      return [x+vx*v+s*s*sweep+nx*(bend+offset),y+vy*v+ny*(bend+offset)];
    };
    return {point,width,phase,reach,cut,front:dy>-.3};
  }

  function jet(J){
    const {point,width,phase,reach,cut}=J,F=A.fire;
    const cap=u=>(1-cut*ease(u,.24,0))*(1-ease(reach,1,.66)*ease(u,.78,1));
    const pulse=(v,p)=>sin(13*v-p+.65*sin(8*v-p*.73));
    // Taper in at the wrists, then hold a single incandescent centre.
    F.tongue(u=>point(u),{n:31,
      width:u=>width*cap(u)*(4.9+2.9*ease(u,0,.24)+1.6*u**3)*
        (1+.112*pulse(u,phase)+.076*sin(26*u-1.68*phase)),
      temp:1.04,cool:.68,rim:.68,burnt:u=>.18+.17*u-.14*pulse(u,phase)+.66*cut});
    F.tongue(u=>point(u,width*sin(9*u-phase)),{n:29,
      width:u=>width*cap(u)*(3.25+1.8*sin(PI*u)+1.6*u*u)*(1+.14*pulse(u,phase*1.15)),
      temp:1.31,cool:.65,rim:.52,burnt:u=>.14+.16*u+.84*cut-.21*pulse(u,phase*1.13)});
    // Slender sheaths feed into the core. The narrow end catches up with
    // the previous crest and slips beneath it, never splitting the plume.
    for(let i=0;i<6;i++){
      const n=phase*.083+i*.171,loop=floor(n),age=n-loop;
      const f=F.hash(109*loop+31*i),side=i%2?-1:1;
      const a=.69*age,b=.23+.07*f,k=width*gate(age,0,.22,.73,1);
      if(k<.05)continue;
      F.tongue(u=>point(a+b*u,side*width*(4.4+(3.1+1.5*f)*sin(PI*u)+1.8*u)),
        {n:11,width:u=>k*(2.7+f)*(1-u)**.68,
          temp:1.02,cool:.65,rim:.43,burnt:u=>.14+.77*u+.76*cut});
    }
  }

  // Thin asymmetric streaks cross the white-hot gas. A changing phase
  // carries them from the narrow throat to the floor, with pointed ends.
  function filaments(c,J){
    const {point,width,phase,reach}=J;
    if(width<.35 || reach<.33)return;
    c.save();
    for(let i=0;i<4;i++){
      const p=phase*(.67+.083*i)+i*2.7,k=i%2?1:-1;
      const a=.09+.12*sin(p*.53)+.12*i,b=min(.99,a+.54+.11*sin(.47*p));
      const strip=(u,side)=>{
        const v=mix(max(.025,a),b,u),w=sin(PI*u)**.81;
        const drift=k*(2.5*sin(7*v-p)+.78*sin(14*v-p*1.73));
        return point(v,width*(drift+side*w*(i%2?.68:.96)));
      };
      c.fillStyle=i%2?'#fffde9b3':'#ff9e27a1';
      c.beginPath();
      for(let j=0;j<=15;j++){
        const [x,y]=strip(j/15,1);
        if(j)c.lineTo(x,y);else c.moveTo(x,y);
      }
      for(let j=14;j>=0;j--)c.lineTo(...strip(j/15,-1));
      c.closePath();c.fill();
    }
    c.restore();
  }

  // The first compression launches quick, thin spits from the original
  // collision point. The sustained fan catches up as these leave the road.
  function impactBurst(S,front){
    const age=S.t-contact;
    if(age<0 || age>18)return;
    const p=S.strike(contact);
    if(!p)return;
    const F=A.fire;
    for(let i=0;i<19;i++){
      const k=F.hash(61*i+132),a=2.4*i+.27*k,x=cos(a),y=.86*sin(a);
      const u=(age+1)/(10+8*k);
      if(front!==(y>=0) || u>=1)continue;
      const span=radius*(1.34+.57*F.hash(i*81+4))*(S.short?.93:1);
      const d=span*S.run(p,x*span,y*span);
      if(d<5)continue;
      const head=1-(1-u)**3,tail=head*ease(u,.15,1);
      const size=(3.5+3*k)*gate(u,-.1,.15,.43,1)*S.strength;
      F.tongue(v=>{
        const r=d*mix(tail,head,v),h=sin(PI*u)*(6+15*k);
        return [p.x+x*r+2*y*sin(PI*v),p.y+y*r-h*(v*v+.5*u)-1];
      },{n:10,width:v=>size*(1-v)**.71*(.9+.2*sin(v*9-i+u*6)),
        temp:1.26,cool:.86,rim:.62,burnt:v=>.72*v+.62*u});
    }
  }

  // The falling core comes to a point on the street. Fast, flat sheets
  // run out first in all directions. The leading lips curl back into the
  // slower ground fire. The rear half passes behind a struck body.
  function fan(S,front){
    const {impact:p,pressure,t,run}=S,F=A.fire;
    if(!pressure)return;
    const age=t-contact,hit=gate(age,-1,2,6,14);
    const spread=.79+.21*ease(age,0,4);
    for(let i=0;i<18;i++){
      const a=i*2*PI/18+.08+.08*sin(.15*age+2*i);
      const x=cos(a),y=sin(a),k=F.wave(.123*t,47*i);
      if(front!==(y>=0))continue;
      const phi=.46*t+i*3.1;
      const span=radius*(1.21+.36*k+.34*hit)*spread;
      const scale=run(p,x*span,y*span);
      const reach=span*scale,turn=(front?4:8)*(1+k);
      if(reach<.1)continue;
      F.tongue(u=>{
        const d=reach*(1.6*u-.6*u*u),curl=turn*u**3;
        const bend=sin(PI*u)*(2+2*k)*sin(7*u-phi)*scale;
        return [p.x+x*d-y*bend-4*x*u**4*scale,
          p.y+y*(d-.49*max(0,d-.8*radius))+x*bend-1-curl-.85*sin(9*u-phi)*u];
      },{n:15,width:u=>pressure*(7.2+2.5*k)*(1-u)**.55*
          (1+.19*sin(11*u-phi))*(1+.18*hit),
        temp:1.22,cool:.99,rim:.64,burnt:u=>.04+1.04*u-.14*sin(11*u-phi)});
    }
  }

  // Lay down independent rolls. Start a new crest before its predecessor
  // sheds the thin lip. No interpolation between strikes across a wall.
  function rolls(S,front){
    const {t,at,short,strike,run}=S,F=A.fire;
    const life=short?27:58;
    if(t<contact || t>=at+life)return;
    const first=max(0,Math.ceil((t-contact-life)/2));
    for(let n=first;contact+n*2<=at;n++){
      const born=contact+n*2,p=strike(born);
      if(!p)continue;
      const seed=193*n+23,k=F.hash(seed+21),m=F.hash(seed+5);
      const theta=2.4*n+.42*(k-.5),x=cos(theta),y=sin(theta);
      if(front!==(y>0))continue;
      const u=(t-born)/(life*(.69+.31*k));
      if(u>=1)continue;
      const travel=ease(u,0,.42),loose=ease(u,.37,.88);
      const span=radius*(.88+.55*m);
      const room=run(p,x*span,y*span);
      if(room<.11)continue;
      const d=span*room*(.27+.61*travel+.12*loose);
      const cx=p.x+x*d,cy=p.y+.82*y*d-2-(front?5:10)*loose;
      const wide=(7.4+9*m)*(.31+.69*travel)*room;
      const height=(front?6:11)+(front?8:12)*k;
      const size=gate(u,0,.18,.58,1)*(short?.67:1)*(.5+.5*room);
      function curl(v,r){
        const angle=-1.71+travel*.97+loose*1.92+v*(4.5+m);
        const bulge=wide*r*(1+.15*sin(11*v+seed-7*u));
        const out=bulge*cos(angle)-4*(1-v);
        const side=bulge*.48*sin(angle+2*m);
        return [cx+out*x-side*y,
          cy+.67*(out*y+side*x)-height*travel*v**1.4-sin(angle)*bulge*.87];
      }
      F.tongue(v=>curl(v,1),{n:16,
        width:v=>size*(4.6+4.6*k)*(1-v)**.62*(.94+.17*sin(13*v+seed-10*u))*
          (1-loose*ease(v,.5,.03)),
        temp:1.02,cool:.78,rim:.5,burnt:v=>.75*v+.6*u-.17*sin(10*v-12*u)});
      F.tongue(v=>curl(v,.55),{n:11,
        width:v=>size*(2.9+1.8*m)*sin(PI*v)**.6,
        temp:1.22,cool:.84,rim:.46,burnt:v=>.1+.74*u+.53*v-.19*sin(13*v-u*11)});
      if(u>.21){
        const [a,b]=curl(.58,1),peel=gate(u,.21,.41,.7,1);
        F.tongue(v=>[a+x*room*(5*v+5*sin(6*v+u*4)+loose*7),
          b+4*y*v-v*(6+8*m)-6*loose],{
          n:8,width:v=>peel*size*(2.8+1.6*k)*(1-v)**.7,
          temp:1.06,cool:.8,rim:.41,burnt:v=>v*.68+.52*u});
      }
    }
  }

  // Cooler returning gas under the curling lips. Each puff has a single
  // fixed emission point, including in the brief, steerable jump branch.
  function cloud(c,S){
    const {t,until,strike,short,run}=S,F=A.fire;
    if(t<=contact || t>=until+(short?26:50))return;
    for(let i=0;i<5;i++){
      const a=i*2*PI/5+.32,x=cos(a),y=sin(a),seed=189+i*13;
      F.stream(k=>{
        const p=strike(k);
        if(!p)return null;
        const d=run(p,x*radius,y*radius),v=d*(2.2+1.9*F.wave(k*.11,seed));
        return {x:p.x,y:p.y-1,vx:x*v,vy:y*v*.67,k:d*(short?.51:1)};
      },t,{from:contact,to:until,step:2,seed,life:short?18:36,size:14,
        rise:.7-.18*y,drag:.084,sway:6,spread:3,inherit:.84,rate:.13,puff:.59,
        density:.68,temp:.89,stretch:1.58,cool:.85});
    }
    F.paint(c,t,{alpha:.57,cut:.32,bite:.8,hollow:.93,tongue:8,lick:4,shade:.11});
  }

  // Short-lived splinters peel from the flare in a low arc. They run much
  // faster than the rolling wave and cool as they skim the pavement.
  function spindrift(S,front){
    const {t,at,strike,short,run}=S,F=A.fire;
    if(t<contact || t>=at+25)return;
    for(let n=max(0,t-contact-24);contact+n<=at;n++){
      const born=contact+n,seed=n*43,k=F.hash(seed+6),p=strike(born);
      const u=(t-born)/(13+11*k);
      if(!p || u>=1)continue;
      const a=2.4*n+F.hash(seed+22),x=cos(a),y=sin(a);
      if(front!==(y>=0))continue;
      const span=46+19*F.hash(seed+83),room=run(p,x*span,y*span);
      if(room<.17)continue;
      const heat=gate(u,0,.17,.49,1)*(short?.66:1),h=4+9*k;
      F.tongue(v=>{
        const speed=u*(2-u),d=room*span*(.36+.64*speed)-v*(7+9*k)*room;
        return [p.x+x*d-3*y*sin(PI*v),p.y+.85*y*d-1-h*sin(PI*u)-v*v*(2+7*k)];
      },{n:8,width:v=>heat*(1.8+2.4*k)*(1-v)**.7,
        temp:1.22,cool:.78,rim:.46,burnt:v=>.11+.72*v+.46*u});
    }
  }

  function glow(c,S,front,K,J){
    const {q,t,hand,other,impact,pressure,feed,at,strike,short}=S,F=A.fire;
    if(front){
      if(feed && !q.detached){
        K.relight(c,S,(.82-.42*ease(-S.dy,.6,1))*feed);
        F.light(c,other.x,other.y+2,17,18,(.68-.34*ease(-S.dy,.6,1))*feed);
      }
      return;
    }
    if(feed)F.light(c,hand.x,hand.y+3,29,27,feed*.88);
    if(J)for(const u of [.26,.62]){
      const [x,y]=J.point(u);
      F.light(c,x,y,26,26,J.width*.51);
    }
    if(pressure){
      F.light(c,impact.x,impact.y,75,60,pressure);
      F.light(c,impact.x,impact.y-10,52,55,.72*pressure);
    }
    const life=short?22:47;
    for(let k=contact+12*floor((at-contact)/12);k>=contact && t-k<life;k-=12){
      const p=strike(k);
      if(p)F.light(c,p.x,p.y-4,49,37,.34*gate(t-k,0,11,15,life));
    }
  }

  // Incandescent flakes are fastest at contact. Trace the full path before
  // sending each one out, so a skipped cast or narrow alley leaves a gap.
  function flakes(c,S,front){
    const {t,at,strike,run,strength}=S,F=A.fire;
    if(t<=contact || t>at+19)return;
    c.save();
    const opacity=c.globalAlpha;
    for(let k=max(contact,t-18);k<=at;k++){
      const p=strike(k);
      if(!p)continue;
      for(let j=0;j<3;j++){
        const seed=13*k+j*37,f=F.hash(seed),u=(t-k)/(11+7*f);
        if(u>=1)continue;
        const a=6.28*F.hash(seed+76),x=cos(a),y=.82*sin(a);
        if(front!==(y>0))continue;
        const span=43+24*F.hash(seed+14),d=span*run(p,span*x,span*y);
        if(d<8)continue;
        const r=d*(.25+.75*u*(2-u)),h=4+10*F.hash(seed+65);
        const px=p.x+x*r,py=p.y+y*r-h*sin(PI*u)-1;
        const size=strength*gate(u,0,.22,.68,1)*(.72+.72*f);
        const vx=x*(1+6*(1-u)),vy=y*(1+6*(1-u))-2*cos(PI*u);
        c.fillStyle=u<.34?'#fff3ad':u<.58?'#ffc043':u<.79?'#ff7324':'#c32c14';
        c.globalAlpha=opacity*min(1,size*.83);
        c.beginPath();c.moveTo(px+vx,py+vy);
        c.lineTo(px-y*size,py+x*size);c.lineTo(px-vx*.76,py-vy*.76);
        c.lineTo(px+y*size,py-x*size);c.fill();
      }
    }
    c.restore();
  }

  function embers(c,S){
    const {t,until,strike,short,run}=S,F=A.fire;
    if(t<contact || t>until+47)return;
    F.sparks(c,(k,i)=>{
      const p=strike(k);
      if(!p)return;
      const a=F.hash(3+i*19)*2*PI,d=14+20*F.hash(4+i*7);
      const x=cos(a),y=sin(a),v=2.9+F.hash(i+94)*4.5;
      const room=run(p,55*x,55*y);
      return {x:p.x+room*d*x,y:p.y+room*d*y*.83-2,vx:room*x*v,vy:room*y*v*.39-2,
        k:S.strength*room};
    },t,t,{count:55,life:short?20:35,rise:.81,drift:8,seed:72});
  }

  // Only a confirmed strike lights a body. Follow the actor through lift,
  // knockback and recovery, independently of where the jet moved next.
  const burn=61;
  // Keep one stream per victim. Each real impact renews the base and
  // the flare, while gas already above the shoulders continues to rise.
  function fuel(q,actor){
    const {t,hits}=q;
    if(actor.tags?.['tag:invulnerable'])return;
    if(!q.live)return {first:contact,at:contact+pulseIndex(t)*hover.pulseEvery,seed:17};
    const until=q.airFallback?airFallback.until:hover.until;
    let at,first=t,seed;
    for(let i=(hits?.length??0)-1;i>=0;i--){
      const hit=hits[i];
      if(hit.at<=first-burn)break;
      if(hit.targetId!==actor.id || hit.at>t || hit.at>until || hit.at<contact ||
          hit.group!==zones[hit.at-contact].group)continue;
      at??=hit.at;
      first=hit.at;
      seed=floor(hit.x+hit.y*7);
    }
    if(at!==undefined)return {first,at,seed};
  }
  function igniteTargets(c,q,actors,front){
    const {t}=q,F=A.fire;
    if(t<contact)return;
    for(const actor of actors){
      const source=fuel(q,actor);
      if(!source)continue;
      const {first,at,seed}=source,age=t-at;
      if(age>=burn)continue;
      const p=A.projected(actor),x=p.x,y=p.y-p.z;
      const heat=1-ease(age,39,burn),flash=1-ease(age,6,19);
      const shove=(actor.dx??1)*flash;
      if(front)F.tint(c,x,y-16,17,24,(.68+.23*flash)*heat);
      else{
        F.light(c,x,y-19,27,35,heat);
        F.lick(k=>({x:x+3*sin(.29*k),y:y-22,vx:.46*sin(.21*k+seed),
          k:ease(k,first+2,first+8)*(1-ease(k,at+30,at+48))}),t,{
          from:first+2,to:at+47,seed:seed+39,size:8.3,life:27,beat:12,rise:1.94,
          sway:5,hook:7,temp:1.11,cool:.91,rim:.5,tear:.27});
      }
      // A fast wrap around the shins leads the slower climbs up the sides.
      for(const side of [-1,1]){
        if(flash){
          const climb=(front?13:28)*ease(age,-3,12);
          const drift=shove*(front?4:9)*ease(age,0,7);
          F.tongue(u=>[x+side*(3+(front?5:10)*sin(PI*u*.84)+3*u)+2*u*sin(7*u-.33*t)
              -drift*u*u,
            y-5-u*(9+climb)-2*side-.37*age],{
            width:u=>flash*(front?4.6:7.7)*(1-u)**.64,temp:1.23,cool:.82,rim:.5});
        }
        const toe=side<0?5:10;
        F.lick(k=>({x:x+side*(front?6:9)+1.8*sin(.27*k+side),y:y-(front?toe:toe+8),
          ax:x+side*6,vx:side*(front?.35:.61),k:1-ease(k,at+33,at+53)}),t,{
          from:first,to:at+52,seed:seed+side*7,size:front?5:8.8,life:front?19:27,
          beat:front?11:14,rise:front?1.47:1.83,sway:4,hook:5,gather:.36,
          temp:1.1,cool:.86,rim:.48,tear:front?.1:.31});
      }
      // A narrow crest travels past one shoulder on each shove. Leave a
      // trailing curl as it tears free, exposing the body between pulses.
      if(front && age<19){
        const side=F.hash(seed+at)>.45?1:-1;
        const crest=gate(age,0,3,11,19),tail=ease(age,7,19);
        const height=12+34*ease(age,0,11)+7*tail;
        F.tongue(u=>{
          const v=mix(tail,1,u);
          return [x+side*(6+6*sin(PI*v)+3*v)+2.4*v*sin(9*v-.37*age)
              -shove*6*v*v,
            y-6-height*v+side*2*sin(PI*v)];
        },{n:16,width:u=>crest*(4.9+.9*sin(9*u-.35*age))*(1-u)**.62,
          temp:1.23,cool:.87,rim:.55,burnt:u=>.09+.94*u+.53*tail});
      }
      F.flame(c,t,{alpha:heat,rough:.85,clear:front?[[x,y-29,7,8,1]]:[]});
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence,K=arts.kiln?.palmFire;
    if(!K || q.idle || q.t<ignite || q.t>=end)return;
    if(q.airFallback && q.t>=airFallback.release){
      if(q.t<airFallback.until+burn && on('updraft-hit')){
        c.save();igniteTargets(c,q,s.targets,front);c.restore();
      }
      return;
    }
    const S=scene(p,s,K),{head,chest}=S.hands,J=column(S);
    c.save();
    if(on('updraft-light'))glow(c,S,front,K,J);
    // Looking up the street, the entire footprint is behind the caster.
    // Keep the body's silhouette even when depth foreshortens the jet.
    const behind=S.dy<-.38;
    if(!front && on('updraft-plume'))cloud(c,S);
    for(const near of [false,true]){
      if(front!==(near && !behind))continue;
      if(on('updraft-plume'))rolls(S,near);
      if(on('updraft-fan')){
        impactBurst(S,near);
        fan(S,near);
        spindrift(S,near);
      }
    }
    if(on('updraft-palm'))palms(S,front,K);
    const beam=J && J.front===front && on('updraft-jet');
    if(beam)jet(J);
    const clear=front && !q.detached?[[head.x,head.y,9,9,1],[chest.x,chest.y,6,7,1]]:[];
    if(front && !behind)for(const actor of s.targets){
      const a=A.projected(actor);
      // Keep the face and the centre of the recoil visible above the lip.
      if(!S.impact || a.y>=S.impact.y-3)
        clear.push([a.x,a.y-a.z-29,8,9,1],[a.x,a.y-a.z-17,6,7,1]);
    }
    A.fire.flame(c,S.t,{rough:beam?.61:1.07,clear});
    if(beam)filaments(c,J);
    if(on('updraft-hit'))igniteTargets(c,q,s.targets,front);
    if(on('updraft-coal')){
      flakes(c,S,front);
      if(front)embers(c,S);
    }
    c.restore();
  }
  arts.updraft={id,title:'双焰凌空',tier:3,element:'E-04',kind:'combo',plan,
    source:'Arena/samples/updraft.js',ready:1798401882124,
    idea:'起跳时锁定喷焰方向，双掌合焰，沿手臂向斜前下方喷出火柱。接上位移后借焰升高，火柱撞地铺开，一阵阵推开并点燃落点内的对手。后退时仍能向前喷火。',
    scale:'K3 · 用轰炉掌的平射距离换取滞空追击。让落火处追着对手，每隔 0.2 秒就能再推一次。身上余火不追加伤害。没接位移就短喷一次，顺势落地。',
    poseNote:'略俯身，提起一膝，另一腿自然下垂。双臂向斜下方齐压，肩肘微屈承住反冲。收掌断火后伸腿探地，屈膝卸力。',
    inputSources:[{key:1,branch:'jump',detail:'起跳时锁定喷焰方向'},
      {key:2,ability:'kiln',detail:'双掌合焰，向斜前下方短喷'},
      {key:3,branch:'rush',detail:'借焰升空，移动落点连续推敌，松开方向键悬停'}],
    study,react,poses,variantPoses:[shortPoses],draw,drawLive:draw,layers:[
      {id:'updraft-jet',name:'合焰斜贯',at:110},{id:'updraft-palm',name:'掌底引火',at:36},
      {id:'updraft-fan',name:'撞地迸火',at:86},{id:'updraft-plume',name:'火云翻卷',at:132},
      {id:'updraft-light',name:'焰光映身',at:100},{id:'updraft-hit',name:'续焰推敌',at:99},
      {id:'updraft-coal',name:'碎火升空',at:127}
    ]};
})();
