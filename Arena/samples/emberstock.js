// 灼炎斩 · Original E-04 study. PR 5 (cfa041ef) supplied the choice between
// spending an ember on a real attack and saving three for the next cut.
// One action ID, two independent presses. The street owns all stock, hits
// and expiry. The cut, dock, spend and reaction are sampled without history.
//
// Process references, read only. No imported assets.
// https://www.runjeetsingh.com/antiques/artworks/jian
// Inspected both hilt photographs. Use a dark wrapped grip, stepped
// collar, gilded guard rim and pommel silhouette at street scale.
// https://www.leagueoflegends.com/en-us/champions/irelia/
// https://lol.dyn.riotcdn.net/x/videos/champion-abilities/0039/ability_0039_R1.mp4
// Riot, R frames 26–41. Narrow bright tips clear the cast before the
// recipient becomes the brightest point. Keep the arrival separation.
// https://www.leagueoflegends.com/en-us/champions/kaisa/
// https://lol.dyn.riotcdn.net/x/videos/champion-abilities/0145/ability_0145_Q1.mp4
// Q frames 13–33. Small launch curls open into stretched bright points,
// then the impact closes the motion. Our one sword has a straight finish.
// Compare edgecall.js travel / flight / ribbons. Only the departing heel
// curls. The street owns each spend's lifetime. Read it at draw time.
// Zach Britton, Cinderbrand. Viewed the concept and read the artist notes.
// https://zachbrittonart.com/cinderbrand
// Contrast the cooler hilt with a hot asymmetric cutting edge. Here a pair
// of swept brass quillons and a dark fuller frame the white-hot channel.
// https://world.honorofkings.com/zlkdatasys/ip/hero/en/519.html
// https://world.honorofkings.com/zlkdatasys/ip/hero/en/image/20240701/17198281811101.jpg
// Ao'yin, official hero painting. The tips separate beyond the shoulder
// line. Our three independent fire blades pivot around the back of BODY-001.
// Riot, Dragonblade splash (trailing heat) and R demonstration, frames
// 145–170 (held load, quick crossing, several edges turning as one).
// https://www.leagueoflegends.com/en-gb/champions/riven/
// https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Riven_5.jpg
// https://lol.dyn.riotcdn.net/x/videos/champion-abilities/0092/ability_0092_R1.mp4
// Keep one short, clipped ground sector. The wrap and recoil are harmless.
// https://80.lv/articles/trail-impact-vfx-production
// Guillermo Rossell, Building a Trail VFX. Drive the wake from two moving
// sockets, then change its heat and thickness independently of the wrist.
// https://www.vfxapprentice.com/blog/how-to-draw-stylized-fire-flames
// Daniélle Viljoen, steps 2–5. Carve asymmetric hooks out of rising folds.
// https://unity.com/blog/real-time-fluid-simulation-fire-vfx-ignitement-breakdown
// Sørb, Fluid simulation breakdown. Separate transport, heat and extinction.
// Keep cinder's transfer to a live victim, kiln's hot hands and updraft's
// directional rolls. Shorten the outlet to the cut. No coat or constant jet.
(() => {
  'use strict';
  const A=globalThis.Arena,arts=A.arts??={},F=A.fire;
  const {sin,cos,PI,hypot,min,max}=Math;
  const sat=x=>max(0,min(1,x)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=sat((t-a)/(b-a));return u*u*(3-2*u);}
  const gate=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const xy=p=>[p.x,p.y],lerp=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
  const id='emberstock',title='灼炎斩',join=19,contact=29,release=47,end=80;
  const reach=66,angle=62.5,half=angle*PI/180;
  const plan={id,element:'E-04',tier:3,path:[id],delivery:'authored',aim:'manual',
    state:{field:'emberStock',at:release,ticks:600},
    contact:{at:contact,shape:'arc',reach,angle},commit:join,release,tail:end,stops:[],focusAfter:null};
  const study={join,contact,hold:3,peak:31,recoverAt:release,fade:60,end,tint:'#ff862b',
    response:{push:18,span:18,lift:3,hang:15},inputs:[[1,title,0]],dust:[],
    beats:[[0,'两掌相迎'],[7,'掌缝点火'],[14,'抽火为刃'],[join,'后脚蹬地'],
      [25,'前脚踏实'],[contact,'横斩破开'],[32,'火压铺满'],[36,'挑出三刃'],
      [release,'背后列刃'],[57,'腕火退尽'],[68,'碎焰上浮'],[end,'还势']],
    x:[[0,397],[12,394],[19,395,.52],[24,402,1.55],[29,408,.38],
       [33,409],[39,408.7],[47,407],[end,407]],z:[[0,0],[end,0]]};

  // Right hand pulls away from the left palm at waist height. The heel
  // pushes through the winding hip, the chest passes it, then the hand.
  // Feet compensate for the root travel until their actual lift-off.
  function poses({ready,key}){
    return [ready(0),
      key(6,[.5,-1,14.8],[.22,.05,.39,.27,-1],[5,5,19],[-1,7,21],[5,-4.4,1],[-5,7.6,1]),
      key(10,[1.4,-2.4,12.4],[.42,.15,.73,.43,-1],[5,1,16],[1,5,18],[5,-3.2,1],[-5,8.8,1]),
      key(15,[2.4,-3.5,11.3],[.45,.24,1.16,.64,-1],[10,-11,16],[-4,9,23],[5,-3.2,1],[-5,8.8,1]),
      key(19,[2.5,-3.5,10.5],[.38,.22,1.44,.67,-2],[8,-17,19],[-4,13,24],[5,-4,1],[-5,9,4]),
      key(22,[1.9,-1.3,11.3],[.37,.21,1.35,.28,-2],[10,-15,18],[-6,15,25],[5,-7.6,1],[-5,14,6]),
      key(25,[.8,1.8,12.1],[.54,.13,.84,-.15,-2],[16,-6,15],[-10,14,23],[6,-12.5,2.8],[-6,14,1]),
      key(27,[.1,4.1,12.7],[.57,.03,.14,-.5,-2],[17,10,16],[-13,8,24],[6,-15.2,4],[-6,11.6,1]),
      key(29,[-.9,5.6,13.2],[.46,-.13,-.64,-.76,-2],[8,28,19],[-13,-2,25],[6,-15.6,5],[-6,10,1]),
      key(31,[-1.5,5,12.4],[.43,-.21,-1.11,-.85,-1],[-6,25,22],[-10,-9,22],[6,-14.6,6],[-6,9.3,1]),
      key(34,[-2.1,3.4,11.9],[.35,-.16,-1.54,-.96,-1],[-15,14,27],[-5,-10,17],[6,-12,4],[-6,9,1]),
      key(37,[-1.6,2.7,12.6],[.26,-.14,-1.43,-.79,-1],[-13,9,31],[-7,-7,18],[6,-10,2],[-6,9,1]),
      key(40,[-.4,1.6,13.5],[.21,-.11,-.94,-.4],[-6,9,30],[-10,-3,18],[6,-8,1],[-6,9.3,1]),
      key(43,[.3,.6,14.4],[.15,-.03,-.48,-.2],[4,10,26],[-9,3,20],[6,-7,1],[-6,10,1]),
      key(47,[.4,-.3,15.4],[.12,.02,.08,.09],[9,5,21],[-7,10,23],[6,-6,1],[-6,10,1]),
      key(53,[.3,-.9,15.8],[.1,.03,.31,.23],[9,2,17],[-5,12,24],[6,-6,1],[-5,8,3]),
      key(62,[0,0,16.6],[.06,0,.26,.21],[8,3,19],[-5,10,24]),ready(end)];
  }
  // A high draw with the off hand pushing the forearm upward. The blade
  // hangs back until the planted foot catches the body. Sink through the
  // low point instead of rewinding the arm at the instant of contact.
  function returnPoses({ready,key}){
    return [ready(0),
      key(6,[.8,-1.4,14.3],[.22,.08,.56,.29,-1],[10,-1,22],[0,7,23],[5,-4.4,1],[-5,7.6,1]),
      key(11,[1.6,-2.8,13.1],[.19,.21,.96,.53,-1],[13,-8,27],[4,4,24],[5,-3,1],[-5,9,1]),
      key(16,[1.9,-3,15.2],[-.16,.18,1.08,.58,-1],[11,-11,37],[5,2,32],[5,-3.3,1],[-5,8.7,1]),
      key(19,[1.8,-2.6,16.5],[-.33,.1,1.12,.54,-1],[9,-11,42],[4,-2,36],[5,-4,1],[-5,9,3]),
      key(23,[1.6,-2.7,16.7],[-.36,.08,1.04,.27,-1],[9,-11,43],[4,-2,37],[5,-9.4,2],[-5,16,5]),
      key(25,[.7,-.2,15.8],[-.24,.05,.77,-.08,-1],[10,-6,44],[3,2,39],[6,-12.5,2],[-6,14,1]),
      key(26,[.4,1.7,15.2],[-.08,.04,.47,-.26,-2],[9,3,44],[0,9,38],[6,-14,3.4],[-6,12.6,1]),
      key(27,[-.3,3.8,14.6],[.18,-.02,.1,-.44,-2],[7,16,40],[-3,14,31],[6,-15.1,4],[-6,11.6,1]),
      key(29,[-1.1,6.2,12.6],[.66,-.15,-.61,-.71,-2],[4,29,22],[-10,6,19],[6,-15.3,5],[-6,10,1]),
      key(31,[-1.6,6.6,9.7],[.9,-.18,-.91,-.77,-2],[-2,26,9],[-11,-5,20],[6,-15.6,5],[-6,9.4,1]),
      key(34,[-1.3,6,8.7],[1,-.08,-1.04,-.72,-1],[-7,20,5],[-11,-8,23],[6,-15.4,4.2],[-6,9,1]),
      key(37,[-.7,5.4,9.2],[.93,.01,-.97,-.65,-1],[-6,17,6],[-12,-7,22],[6,-14,3],[-6,9.1,1]),
      key(40,[.3,3.4,10.8],[.67,.07,-.63,-.31,-1],[-1,16,9],[-11,-2,20],[6,-11,3],[-6,9.6,1]),
      key(44,[1,.5,13.6],[.34,.13,-.13,-.02,-1],[6,10,14],[-9,6,21],[6,-7,1],[-6,10.6,1]),
      key(47,[.6,-.7,15],[.14,.05,.2,.14],[9,4,17],[-7,10,23],[6,-6,1],[-6,10,1]),
      key(54,[0,-1,16.3],[.04,.03,.38,.21],[10,1,21],[-5,11,25],[5,-6,1],[-5,7,2]),
      key(65,[0,0,16.9],[.05,0,.21,.2],[8,5,21],[-6,10,24]),ready(end)];
  }

  // A fixed length of hot spine bends into each hook. Its two hot facets
  // remain distinct from the gas flowing back along the cooler concave side.
  function spine(c,base,tip,w,power,curve=1){
    const x=tip.x-base.x,y=tip.y-base.y,d=hypot(x,y);
    if(d<1 || power<=.025)return;
    const a=-y*w*curve/d,b=x*w*curve/d;
    const point=(u,v)=>[base.x+x*u+a*v,base.y+y*u+b*v];
    function slice(color,...points){
      c.fillStyle=color;c.beginPath();c.moveTo(...point(...points[0]));
      for(let i=1;i<points.length;i++)c.lineTo(...point(...points[i]));
      c.closePath();c.fill();
    }
    c.save();c.globalAlpha*=power;
    slice('#922014',[0,0],[.15,-.91],[.56,-1.1],[.83,-.58],[1,0],[.61,.25],[.31,1]);
    slice('#ff711b',[0,0],[.19,-.71],[.66,-.73],[1,0],[.58,.12],[.24,.78]);
    slice('#ffdb61',[.07,.04],[.24,-.49],[.62,-.57],[1,0],[.57,-.15],[.27,.37]);
    slice('#fff6c9',[.13,-.06],[.54,-.49],[.9,-.1],[.5,-.23]);
    c.restore();
  }
  // The three guards sit on an arc. The points sweep up, away from the
  // shoulders. Keep the middle, longest sword for the last native spend.
  // The event carries the launch position, facing and world tick. Using
  // only those values makes the dock exactly recoverable after a turn.
  const bladeSide=dx=>dx<-.001?-1:1;
  function dock(p,dx,dy,i,t){
    const y=p.y-p.z,low=1-ease(y,55,126),edge=ease(Math.abs(p.x-400),304,356);
    // At a north-facing melee contact the target can project directly
    // under the middle point. Set the fan off one shoulder in that view.
    const north=ease(-dy,.77,.99)*(1-low)*(1-edge);
    const side=Math.abs(dx)>.35?-bladeSide(dx):p.x<105?1:p.x>695?-1:north>.5?-1:-bladeSide(dx);
    const sweep=mix(mix(-.81*dx,-.83,north),0,edge);
    const turn=mix(sweep,side*1.67,low);
    const order=(i===0?0:i===1?-1:1)*side;
    const lift=sin(.072*t+i*1.9),sway=sin(.042*t+i*1.9);
    // A tight upper corner needs a shorter projection on the *rear*
    // shoulder. Crossing over to the open side there could put the
    // waiting points directly on a victim before an attack even starts.
    const room=side<0?p.x:800-p.x,small=low*(1-ease(room,46,105));
    const scale=mix(1,sat((room-6)/83),small);
    const angle=turn+order*(.6-.15*low+.22*small)+.018*sway;
    const arm=((i===0?39:35)+1.4*lift-4*low)*scale;
    const ox=p.x+mix((-7*dx-21*north)*(1-edge),side*6*scale,low),oy=y-21+1.6*sway+6*low;
    const base={x:ox+arm*sin(angle),y:oy-arm*cos(angle)};
    const axis=angle-.19*sweep*(1-low)+.038*order+.035*lift;
    const len=(i===0?49:43)*(1-.22*low)*scale;
    return {base,tip:{x:base.x+len*sin(axis),y:base.y-len*cos(axis)}};
  }

  // Unit coordinates along a single swept edge. Both the fire and the
  // cutting facets use the same spine through the pivot and through flight.
  function bladeFrame(base,tip,side,held){
    const x=tip.x-base.x,y=tip.y-base.y,d=hypot(x,y);
    if(d<3)return;
    const scale=min(1,d/26),collar=held?min(4,d*.19):0,length=d-collar;
    const ux=x/d,uy=y/d,nx=-uy*side,ny=ux*side;
    const point=(a,b)=>[base.x+ux*a+nx*b,base.y+uy*a+ny*b];
    const curve=u=>-scale*(3.6+.5*u)*sin(PI*u)*u*(2-u);
    const at=(u,w=0)=>point(collar+length*u,curve(u)+w*scale);
    return {scale,at,point,collar,ux,uy,d};
  }
  function polygon(c,color,points){
    c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);
    for(let j=1;j<points.length;j++)c.lineTo(...points[j]);
    c.closePath();c.fill();
  }
  function sword(c,base,tip,t,k,side=1,held=false){
    const B=bladeFrame(base,tip,side,held);
    if(k<.025 || !B)return;
    const {scale,at,point,collar}=B;
    const cut=(color,...points)=>polygon(c,color,points.map(([u,w])=>at(u,w)));
    const mount=(color,...points)=>polygon(c,color,points.map(([u,w])=>point(collar+u*scale,w*scale)));
    const gleam=c.createLinearGradient(...at(0),...at(1));
    for(const [u,color] of [[0,'#992317'],[.18,'#ff6d0b'],[.46,'#ffca3b'],[.73,'#ff8117'],[1,'#fff1a7']])
      gleam.addColorStop(u,color);
    c.save();c.globalAlpha*=k;
    // Carbon back, hot bevel, hairline groove, long unbroken point.
    cut('#291023',[0,-2.6],[.12,-3.9],[.19,-3.8],[.28,-3.12],[.47,-3.2],[.63,-2.85],
      [.78,-2.04],[.91,-1.21],[1,0],[.8,1.5],[.57,2.55],[.32,3.13],[.12,3.67],[0,2.15]);
    cut(gleam,[0,-1.48],[.13,-3.03],[.26,-2.16],[.49,-2.47],[.65,-2.02],
      [.81,-1.28],[1,0],[.78,.92],[.45,1.9],[.19,2.32],[0,1.2]);
    cut('#fb5130',[.04,-1.5],[.135,-3.03],[.25,-2.15],[.44,-2.41],[.55,-1.65],[.18,-.4]);
    cut('#6b1027',[.06,-.15],[.19,-1.65],[.38,-1.63],[.55,-1.54],[.8,-.91],
      [.49,-.72],[.22,-.32]);
    cut('#fff09a',[.05,.55],[.32,-.05],[.54,-.43],[.77,-.5],[1,0],
      [.8,.72],[.57,1.65],[.31,2.24],[.13,2.85]);
    cut('#fffef5',[.1,2.46],[.29,1.21],[.5,.68],[.74,.09],[1,0],[.79,.68],
      [.58,1.52],[.33,2.19],[.14,2.78]);
    cut('#fff3ad',[.08,-1.1],[.125,-2.74],[.19,-1.7],[.16,-1.25]);
    // One diagonal hot facet runs from the guard all the way to the point.
    const pulse=.5-.5*cos(.154*t),atGlint=.17+.7*pulse;
    cut('#ffffff',[atGlint-.07,1.52],[atGlint+.035,-1.9*(1-pulse)],
      [atGlint+.088,-1.27*(1-pulse)],[atGlint+.01,1.3]);
    if(!held){
      mount('#230e21',[-15,0],[-12,-2.4],[-9,-1.7],[-1,-2.1],[0,1.9],[-9,1.52],[-12,2.4]);
      mount('#c74420',[-12,-.9],[-1,-1.26],[-1,.85],[-12,.48]);
      for(const a of [-10,-7,-4])mount('#ffb342',[a,-1.22],[a+1,-1.22],[a+2.1,1],[a+1.3,1]);
      mount('#ff8123',[-14,0],[-12,-1.7],[-10.3,0],[-12,1.6]);
      mount('#fff4ae',[-13.1,0],[-12,-.85],[-11,0],[-12,.85]);
    }
    // Two swept quillons with air between their tips and the blade.
    // The socket and the hilt stay dark enough to read against the flame.
    for(const j of [-1,1]){
      const g=j*(held?8.1:10.1);
      mount('#210c1b',[-3.65,0],[-3.1,.46*g],[-.44,.83*g],[6.1,g],
        [2.4,.61*g],[2.7,.3*g],[6,0]);
      mount('#dc5023',[-2.4,0],[-2.1,.41*g],[.22,.74*g],[4.1,.91*g],
        [1.1,.56*g],[1.4,.23*g]);
      mount('#ffd779',[-1.78,.14*g],[-1.5,.41*g],[.65,.705*g],[4.04,.91*g],
        [1.8,.6*g],[.39,.32*g]);
      mount('#fff7d1',[-1.21,.37*g],[.64,.696*g],[3.1,.82*g],[.51,.55*g]);
    }
    mount('#47142a',[-4.1,0],[-.3,-3.55],[6,-1.8],[10,0],[6,1.81],[-.3,3.54]);
    mount('#e85c13',[-2.6,0],[0,-2.53],[7.9,0],[0,2.52]);
    mount('#fff6af',[-1.26,0],[.55,-1.42],[4.7,0],[.55,1.42]);
    c.restore();
  }

  // Fire unfurls down one side, leaving a dark notch at the guard and
  // exposing the white edge. In flight the same tongues stream backward.
  function shard(c,base,tip,t,i,k,side,fast=0){
    const B=bladeFrame(base,tip,side,false);
    if(!B || k<.02)return;
    const {at,scale,ux,uy,d}=B,phase=t+17*i;
    const mid=at(.43,-2);
    F.light(c,...mid,23,21,.41*k);
    const flow=1-fast;
    // Thin crimson wick. The separate tongues take turns leaving it.
    F.tongue(u=>at(.09+.83*u,-2.65-.6*sin(13*u-.28*phase)),{
      width:u=>scale*k*(1.45+1.15*sin(PI*u))*(1-u*u),n:20,temp:1.02,cool:.78,
      burnt:u=>.28+.17*sin(9*u-.28*phase),rim:.52});
    for(let j=0;j<5;j++){
      const cycle=phase*.031+.39*j,age=cycle-Math.floor(cycle);
      const rand=F.hash(29*i+47*j+Math.floor(cycle)),power=gate(age,0,.18,.59,1);
      const from=.09+j*.117+.14*age,peel=ease(age,.37,.97);
      const span=.16+.16*rand,push=4+6*rand;
      const fuel=scale*k*power;
      if(fuel<.03)continue;
      F.tongue(v=>{
        const turn=sin(PI*v),curl=sin(1.65*PI*v+2*age);
        const rise=v*v*(6+9*rand)+peel*5;
        const [x,y]=at(from+span*(v+.33*turn)*flow-fast*.52*v,
          -2.5-(turn*push*(.53+.47*flow)+peel*4+2.9*curl*v)*(.48+.52*flow));
        const pull=fast*v*v*d*.39;
        return [x-ux*pull+flow*v*(1.8*curl-2.6*side),y-uy*pull-
          flow*(rise+2.8*sin(7*v)*v)];
      },{n:13,width:v=>fuel*(2.78+.79*rand)*(1-v)**.64*(1-peel*ease(v,.42,0))*
          (1+.15*sin(12*v-.24*t+j)),temp:1.17,rim:.58,cool:.9,burnt:v=>.83*v+.58*peel});
    }
    // Two long curls peel off the feed. Their tips coast past the spine,
    // rising across the axis of a flat blade and away from a raised one.
    for(let j=0;j<2 && flow>.15;j++){
      const cycle=.029*phase+j*.5,age=cycle-Math.floor(cycle);
      const seed=F.hash(410+Math.floor(cycle)+i*73+j*5);
      const roll=ease(age,0,.46),free=ease(age,.35,.94);
      const size=k*scale*flow*gate(age,0,.16,.62,1);
      const from=.26+.21*j+.19*age;
      const lift=(11+9*seed)*(.32+.68*roll);
      F.tongue(v=>{
        const n=sin(PI*v),swell=sin(1.64*PI*v+age*.96);
        const u=from+(.29+.16*roll)*v+.09*n;
        const [x,y]=at(u,-4.6-4.4*n-4.1*swell-2.6*free);
        return [x+side*v*(3.3*sin(6*v-4*age)-4*n),y-lift*(v*v+.48*free)];
      },{n:16,width:v=>size*(3.2+seed)*(1-v)**.62*(1-free*ease(v,.56,0)),
        temp:1.24,cool:1.12,rim:.46,burnt:v=>v+.47*free});
    }
    F.flame(c,t,{rough:.58,alpha:k});
    sword(c,base,tip,phase,k,side);
    if(fast<.6)F.sparks(c,(_,j)=>{
      const [x,y]=at(.18+.6*F.hash(7*j+i),-5);
      return {x,y,vx:ux*.45,vy:uy*.58-.16,k};
    },phase+70,phase,{count:9,life:21,rise:.8,drift:3,seed:i*11+17,power:.92*k*flow});
  }

  function rack(c,p,dx,dy,t,n,k){
    if(k<=0)return;
    for(let i=2;i>=0;i--){
      const {base,tip}=dock(p,dx,dy,i,t);
      if(i<n){
        shard(c,base,lerp(base,tip,.33+.67*k),t,i,k,bladeSide(dx));
        continue;
      }
      // A spent guard leaves a small hollow seat until the return expires.
      c.save();c.globalAlpha*=k*(.77+.14*sin(.12*t));
      c.beginPath();c.moveTo(base.x,base.y-3.8);c.lineTo(base.x+2.5,base.y);
      c.lineTo(base.x,base.y+3.8);c.lineTo(base.x-2.5,base.y);c.closePath();
      c.lineWidth=2.5;c.strokeStyle='#581022';c.stroke();
      c.lineWidth=1;c.strokeStyle='#ffad35';c.stroke();c.restore();
    }
  }
  // The collision solver turns the full ground sector. The forearm uses
  // BODY-001 foreshortening. Interpolate between the actual cap and the
  // world-space crest so a north or diagonal strike keeps both endpoints.
  function scene(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,down=q.variant===1;
    const space=A.direction.space(p,q),hands=new Map();
    function grip(k,side=1){
      const key=(k+1)*side;
      if(!hands.has(key)){
        const pos=k===t?p:A.projected(space.root(k));
        hands.set(key,A.performance.grip(pos,{...q,t:k},side));
      }
      return hands.get(key);
    }
    function ray(o,r,theta,h){
      const x=dx*cos(theta)-dy*sin(theta),y=dy*cos(theta)+dx*sin(theta);
      const d=q.live && s.map?A.street.limit(s,o,{dx:x,dy:y},r,true):r;
      return {x:o.x+x*d,y:o.y+y*d-h};
    }
    const edgeRoot=k=>k===t?p:space.root(k);
    const steel=new Map();
    function blade(k){
      if(!steel.has(k))steel.set(k,sampleBlade(k));
      return steel.get(k);
    }
    function sampleBlade(k){
      const hand=grip(k),root=edgeRoot(k);
      const grow=ease(k,6,17),sense=dx<0?-1:1;
      let tip;
      if(down){
        // Seat the hilt above the loaded shoulder. The blade lags the
        // rising elbow, holds, then traverses the last quadrant in 3 ticks.
        const pitch=2.88-.64*ease(k,9,18)-.08*ease(k,19,24)-2.41*ease(k,24,30.6);
        const len=(37+1.8*(q.stock??0))*grow;
        const along=len*cos(pitch),lateral=sense*ease(k,13,22)*
          (8+Math.abs(dy)*(15+13*sin(PI*ease(k,24,29))));
        const high={x:hand.x+dx*along-dy*lateral,
          y:hand.y+dy*along*.74+dx*lateral*.42-len*sin(pitch)};
        const tipTurn=ease(k,29,37);
        const low=ray(root,reach-17*tipTurn,sense*(.11-.59*tipTurn),21-17*ease(k,29,32));
        tip=lerp(high,low,ease(k,27,29));
      }else{
        const turn=sense*(3.33-.48*ease(k,11,20)-2.68*ease(k,22,29));
        const x=dx*cos(turn)-dy*sin(turn),y=dy*cos(turn)+dx*sin(turn);
        const drawn={x:hand.x+x*39*grow,y:hand.y+y*31*grow-(4+6*cos(turn))*grow};
        // The tip follows through the sector and hooks back over the far
        // shoulder. After the last active sample only the grip draws it in.
        const pass=ease(k,28.6,35.8),theta=sense*(1.51*(1-ease(k,25.5,29.3))-1.39*pass);
        const arc=ray(root,reach-11*ease(k,33,36),theta,19+pass*8);
        const peel={x:hand.x-dx*22*grow-dy*18*sense,y:hand.y-25*grow-8*dy};
        tip=lerp(lerp(drawn,arc,ease(k,25,29)),peel,ease(k,34,40));
      }
      const loss=ease(k,35,41);
      return {hand,tip:lerp(tip,hand,loss),grow:grow*(1-loss)};
    }
    const ground=edgeRoot(min(t,35));
    return {q,t,dx,dy,down,p,grip,blade,space,ray,
      fan:(v,r,h)=>ray(ground,r,v*half,h),n:down?q.stock:3};
  }

  function forge(S,front){
    const {t,grip,blade,dx,dy,down}=S;
    if(t<3 || t>=release)return;
    const hand=grip(t),other=grip(t,-1);
    const press=gate(t,3,9,14,22);
    if(press){
      const a=front?hand:other,b=front?other:hand;
      F.tongue(u=>[mix(a.x,b.x,u)+u*3.7*sin(6*u-.33*t),
        mix(a.y,b.y,u)-press*(6+sin(.3*t)*3)*sin(PI*u)-3*u],
        {width:u=>press*(front?3.4:5.5)*(1-.5*u),temp:1.18,cool:.65});
    }
    // Reconstruct the gas emitted on the wrist's way through. It cannot
    // inherit a later step, reversal or the idle-return pose.
    F.lick(k=>{
      const a=grip(k),b=grip(max(0,k-1));
      return {x:a.x,y:a.y,vx:(a.x-b.x)*.38+dx*.47,vy:(a.y-b.y)*.38+dy*.47,
        k:gate(k,4,12,28,39),rag:.4};
    },t,{from:4,to:39,life:front?10:15,size:front?3.9:6.6,beat:8,
      seed:front?39:83,tear:.15,rise:1.25,sway:3,hook:5,temp:1.16});
    const {tip,grow}=blade(t);
    if(!grow || front!==hand.front)return;
    F.tongue(u=>[mix(hand.x,tip.x,u)+sin(8*u-.45*t)*u*1.9,
      mix(hand.y,tip.y,u)-2.5*sin(PI*u)],
      {n:18,width:u=>grow*(4.3+2.4*sin(u*4-.2*t))*(1-u)**.43,
        temp:1.22,cool:.62,rim:.55,burnt:u=>.17+.4*u});
    // Tear the back edge of the drawn blade into heated hooks before the cut.
    for(let i=0;i<4;i++){
      const v=.15+.21*i,src=lerp(hand,tip,v),r=sin(i*3+.38*t),size=3.4+r;
      F.tongue(u=>{
        const adv=u*(.18+.15*r),curl=sin(PI*u)*(4+2*r);
        return [src.x+(tip.x-hand.x)*adv-curl*dx+sin(.35*t+i)*u*3,
          src.y+(tip.y-hand.y)*adv-u*(down?13:9)-curl*dy+2.5*sin(6*u)*u];
      },{width:u=>grow*size*(1-u)**.77,temp:1.06,cool:.98});
    }
  }

  // The history is the actual swing, from the low rear wind-up around
  // the torso to the far edge. Sweep a hot outer seam over an irregular
  // inner ribbon. The late sample rolls upward and folds back on itself.
  function wrap(S,front){
    const {t,blade,dx}=S;
    if(t<12 || t>=48)return;
    const force=gate(t,12,25,34,44),reel=ease(t,30,45);
    const first=max(8,t-12-4*ease(t,22,31)),last=min(36,t);
    const track=Array.from({length:26},(_,i)=>blade(mix(last,first,i/25)));
    function path(f,u){
      const {tip,hand}=track[Math.round(25*u)],a=lerp(hand,tip,f);
      return [a.x-dx*reel*u*8,a.y-reel*(11+13*u)-sin(PI*u)*2];
    }
    // The right hand crosses the near half, the free arc turns behind
    // the head. The two paths meet under the cutting line at t29.
    for(const r of (front?[.79,.97]:[.56,.9])){
      F.tongue(u=>path(r,u),{n:26,width:u=>{
        const k=mix(last,first,u),near=ease(k,18,22)*(1-ease(k,28,31));
        const plane=front?near:1-.83*near;
        const flare=1-ease(k,34,36)*.64;
        const roll=.79+.34*sin(u*21-.54*t+.7*r)+.15*cos(u*16+.25*t);
        const heat=r<.84?5.6:3.5;
        return plane*force*flare*heat*roll*(1-u)**.79*(1-.74*reel*sin(8*u+.27*t)**2);
      },temp:r>.8?1.15:1.03,cool:.83,rim:.55,burnt:u=>.91*u+reel*.53});
    }
    // Slip individual tongues along the outer edge before they tear
    // away. A parcel never takes the next input's direction.
    for(let i=0;i<13;i++){
      const b=14+i*1.75,seed=F.hash(i*21+9),age=(t-b)/(9+6*seed);
      if(age<0 || age>=1 || front!==(b>=19 && b<29))continue;
      const a=blade(b),old=blade(b-1),f=.61+.34*F.hash(i+93);
      const root=lerp(a.hand,a.tip,f),prev=lerp(old.hand,old.tip,f);
      const vx=root.x-prev.x,vy=root.y-prev.y,speed=hypot(vx,vy)||1;
      const clip=min(1,7/speed),size=(4+3*seed)*gate(age,0,.25,.51,1);
      F.tongue(v=>{
        const drift=clip*(.46+age*.87)*v,hook=sin(PI*v)*(3+seed*5);
        return [root.x+vx*drift+vy/speed*hook,
          root.y+vy*drift-vx/speed*hook-v*v*(7+8*age)-13*age*age];
      },{width:v=>size*(1-v)**.65*(.7+.33*sin(v*5)),temp:1.13,cool:.91,
        burnt:v=>.86*v+.48*age});
    }
  }

  // Keep an edge on the entire live arc. Its hot seam rushes around the
  // body with the wrist. The reverse cut drives the same edge downward.
  function crest(S,front){
    const {t,down,fan,blade}=S;
    if(t<25 || t>=56)return;
    const blast=gate(t,26,29,35,45),open=ease(t,26,29);
    const h=down?mix(21,5,ease(t,29,33)):18+4*ease(t,28,34);
    const crown=ease(t,34,45),pressure=down?.77+.045*S.n:1;
    const sense=S.dx<0?-1:1;
    if(blast && !front){
      // An outer edge, a hot undercut and a broad inner belly. The three
      // ends peel off on different beats after the last active sample.
      for(let row=0;row<3;row++){
        const sweep=down?.52:ease(t,27,35);
        const rise=(down?5:11)*crown;
        F.tongue(u=>{
          const v=sense*(1-2*u),a=sin(PI*u),curl=sin(7*u-.35*t);
          const d=(reach-1-row*(6.8+1.4*curl))*open-crown*(7+row*3)*a;
          const p=fan(v,d,h+row*1.7+row*curl*1.6+rise*(1.4-.7*u));
          return xy(p);
        },{n:32,width:u=>{
          const load=1-.41*Math.abs(u-sweep),edge=.08+.96*sin(u*PI)**.62;
          const gap=1-.96*ease(t,34,43)*sin(15*u+.65*row)**2;
          const grain=1+row*.13*sin(20*u-.7*t)+.1*sin(30*u-t*.44);
          return blast*pressure*[2.55,6.1,7.2][row]*edge*load*grain*gap;
        },temp:[1.46,1.23,1.04][row],rim:.55,cool:.82,
        burnt:u=>.12+.091*row+.39*Math.abs(u-sweep)+.82*crown+.09*sin(18*u-.37*t)});
      }
    }
    if(blast && front){
      const {hand}=blade(min(34,t));
      const lead=fan(sense*(.4-.93*ease(t,27,35)),(reach-3)*open,h);
      const retract=ease(t,33,39);
      F.tongue(u=>{
        const v=mix(retract,1,u);
        return [mix(hand.x,lead.x,v),mix(hand.y,lead.y,v)-sin(PI*v)*(5+3*sin(.36*t))];
      },{n:21,width:u=>blast*pressure*(3.3+2.3*sin(PI*u))*(1-retract),temp:1.24,cool:.51,rim:.51,
          burnt:u=>.14+.32*u+crown});
    }
    // Staggered folded lips climb and outrun the moving seam. Each keeps
    // its own origin on the last active sector after the body is released.
    for(let i=0;i<25;i++){
      const r=F.hash(i*91+5),j=F.hash(i*57+6),v=.98-1.96*i/24;
      const near=v*S.dx+S.dy*(.42+.44*r)>.13;
      if(front!==near)continue;
      const birth=26.1+5.9*j+2.4*(1-v),u=(t-birth)/(13+10*r);
      if(u<=0 || u>=1)continue;
      const open=ease(u,0,.27),free=ease(u,.33,.96),k=open*(1-ease(u,.48,1));
      const size=pressure*k*(3.6+4.9*j),d=26+24*r+open*(12-6*r);
      const lift=(down?13:21)*(r+.45)*open;
      F.tongue(a=>{
        const side=sat(.5+.5*v-.095*free-.1*a+.09*sin(5*a+4*r))*2-1;
        const len=d+min(reach-d,16)*sin(a*2.2)*open-(11+7*j)*a*a*a;
        const base=fan(side,len,h+free*18+lift*a+sin(6*a+5*r+u*5)*4*a);
        return [base.x+2.8*a*sin(i-.24*t),base.y];
      },{n:13,width:a=>size*(1-a)**.69*(.65+.58*sin(PI*a))*(1+.28*sin(13*a-7*u+i))*
        (1-free*ease(a,.48,0)),temp:1.11,cool:.94,rim:.46,burnt:a=>.79*a+.67*free});
    }
  }

  // Follow the outer third of the moving blade through the overhead turn.
  // Its downstroke straightens into a vent right at the low point, then
  // two unequal lips peel off the ground. No strike beyond the sector.
  function downstroke(S,front){
    const {t,dx,dy,blade,fan,n}=S;
    if(t<20 || t>=52)return;
    const thrust=gate(t,22,27,32,41),cut=ease(t,27,36),boost=.79+.12*n;
    if(thrust && !front){
      const left=max(18,t-10),right=min(t,34);
      const curve=Array.from({length:24},(_,i)=>blade(mix(right,left,i/23)));
      for(const radius of [.61,.95]){
        F.tongue(u=>{
          const sample=curve[Math.round(23*u)],pt=lerp(sample.hand,sample.tip,radius);
          return [pt.x+dx*cut*(4-u*8),pt.y+dy*cut*(4-u*8)+cut*11*u];
        },{n:24,width:u=>boost*thrust*(radius>.7?6.8:4.8)*(1-u)**.63*
            (.87+.22*sin(19*u-.71*t+radius*5))*(1-.93*cut*sin(13*u)**4),
          temp:1.18,rim:.52,cool:.91,burnt:u=>.14+u+.32*cut});
      }
    }
    for(let i=0;i<9;i++){
      const v=F.hash(i+928),j=(i%2?-1:1),u=(t-29-i*.55)/(13+v*6);
      if(u<0 || u>=1 || front!==(j>0))continue;
      const k=boost*gate(u,0,.21,.47,1),open=ease(u,0,.64),loose=ease(u,.3,.95);
      F.tongue(a=>{
        const side=j*(.05+(.52+.37*v)*open*(.28+.72*a));
        const p=fan(side,31+6*v+open*16*sin(2.3*a),
          4+loose*13+(12+18*v)*a*a*open+sin(a*6+u*7)*3*a);
        return [p.x-dx*10*a**3,p.y-dy*10*a**3];
      },{width:a=>k*(5+2.8*v)*(1-a)**.57*(1-loose*ease(a,.6,0)),
        temp:1.27,cool:1.06,rim:.48,burnt:a=>a+.47*loose});
    }
  }

  // The rigid edge flashes along a fraction of the cutting front. Its
  // two seams move at different speeds, then fragment into tangential
  // sparks. No centre fill, projectile or lingering ground ring.
  function edgeLight(c,S){
    const {t,dx,down,fan}=S;
    if(t<28 || t>=41)return;
    const active=gate(t,28,29,34,41),progress=ease(t,28,37),side=dx<0?-1:1;
    const h=down?mix(21,5,ease(t,29,33)):18+4*ease(t,28,34);
    c.save();
    for(let i=0;i<3;i++){
      const a=i===0?0:.14*i+.43*progress,b=i===0?1:min(1,a+.29);
      const r=reach-[.7,4.6,9.2][i],w=i===0?1.22:.78;
      const v0=down?.5:progress;
      c.globalAlpha*=i===0?.91:.87;
      for(let j=0;j<24;j++){
        const u=j/24,v=(j+1)/24;
        function edge(q,sign){
          const f=mix(a,b,q),wave=sin(PI*q)**.63,weight=1-Math.abs(f-v0)*.74;
          return fan(side*(1-2*f),r+sign*w*active*wave*weight,h+i*1.1);
        }
        const p=edge(u,-1),q=edge(v,-1);
        if(hypot(p.x-q.x,p.y-q.y)>9)continue;
        c.fillStyle=i===0?'#fffed9':'#ffd755';
        c.beginPath();c.moveTo(...xy(p));c.lineTo(...xy(q));
        c.lineTo(...xy(edge(v,1)));c.lineTo(...xy(edge(u,1)));c.closePath();c.fill();
      }
    }
    c.restore();
  }

  // Lit folds flip off the wake and break apart. The hot grip is the
  // source, so a missed cut produces only this wake and the free sparks.
  function wake(c,S,front){
    const {blade,t,dx,dy,down}=S;
    if(t<17 || t>=49 || (down && front))return;
    const count=down?14:19;
    for(let i=0;i<count;i++){
      const h=F.hash(i*43+7),m=F.hash(i*13+3),at=down?24+i*.42:17+i*.87;
      const age=t-at,u=age/(8+8*h);
      if(u<0 || u>=1 || (!down && front!==(at>20 && at<28)))continue;
      const a=blade(at),b=blade(at-.65),r=.66+.34*m;
      const p=lerp(a.hand,a.tip,r),prior=lerp(b.hand,b.tip,r);
      const vx=p.x-prior.x,vy=p.y-prior.y,len=hypot(vx,vy)||1;
      const x=vx/len,y=vy/len,coast=(1-(1-u)**3)*min(18,len*1.7);
      const scale=gate(u,0,.16,.49,1);
      const advance=coast*(.25+.75*h),bend=(i%2?-1:1)*(2+4*m);
      const head=4.5+8*h,roll=sin(PI*u);
      F.tongue(v=>{
        const d=advance+head*(v-.4)*roll,hook=bend*v*roll*(1+sin(4*v));
        return [p.x+x*d-y*hook-dx*u*u*6,p.y+y*d+x*hook-(5+8*h)*u*u-v*v*8];
      },{n:10,width:v=>scale*(2.3+2*m)*(1-v)**.6*(.76+.26*sin(9*v-u*5)),
        temp:1.18,cool:.87,rim:.52,burnt:v=>.91*v+.5*u});
    }
    F.flame(c,t,{rough:.96});
    c.save();
    for(let i=0;i<29;i++){
      const a=F.hash(i+6),b=F.hash(7*i+3),born=down?24+6*a:18+15*a;
      const age=t-born,u=age/(8+9*b);
      if(u<=0 || u>=1 || (!down && front!==(born>20 && born<28)))continue;
      const tip=blade(born).tip,old=blade(born-.4).tip;
      const vx=tip.x-old.x,vy=tip.y-old.y,d=hypot(vx,vy)||1;
      const scale=gate(u,0,.12,.52,1),speed=min(16,d*2.8);
      const up=(4+11*a)*u*u,drift=speed*(1-(1-u)**3);
      const x=tip.x+vx*drift/d+dy*4*b,y=tip.y+vy*drift/d-up-dx*6*b;
      const l=.6+speed*.58*(1-u)**1.7;
      c.strokeStyle=u<.32?'#fff4bc':u<.64?'#ffb120':'#ef4e14';
      c.globalAlpha=scale;c.lineWidth=.64+.83*b;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+vx*l/d,y+vy*l/d-1.2*u);c.stroke();
    }
    c.restore();
  }

  function split(c,S){
    const {t,p,dx,dy,blade}=S;
    if(t<34 || t>=release)return;
    const source=blade(34);
    for(const i of [1,0,2]){
      const a=[35,34,36.5][i],u=ease(t,a,release);
      if(!u)continue;
      const start=lerp(source.hand,source.tip,[.51,.88,.16][i]);
      const end=dock(p,dx,dy,i,(S.q.worldTick??t)+release-t);
      function pos(v){
        const mid=lerp(start,end.base,v),wind=sin(PI*v);
        return {x:mid.x-wind*dx*(6+3*i),y:mid.y-wind*[11,17,4][i]};
      }
      const base=pos(u),size=ease(u,.1,.93);
      const tip={x:base.x+(end.tip.x-end.base.x)*size,y:base.y+(end.tip.y-end.base.y)*size};
      F.tongue(v=>xy(pos(max(0,u-v*.48))),{width:v=>4.9*sin(PI*u)*(1-v)**.66,temp:1.23});
      F.flame(c,t,{rough:.81});
      shard(c,base,tip,S.q.worldTick??t,i,ease(u,.13,.52),bladeSide(dx));
    }
  }
  // Recall the high point first. Each blade loosens from the guard and
  // dissolves into the drawn spine before the next one crosses that gap.
  // The empty return still makes a sword, without any borrowed trails.
  function drawIn(c,S){
    const {t,p,n,dx,dy,blade}=S;
    if(!n || t<0 || t>=contact)return;
    const {hand,tip}=blade(t);
    for(let i=0;i<n;i++){
      const start=dock(p,dx,dy,i,S.q.worldTick??t),delay=[11,7,14][i],u=ease(t,delay,delay+11);
      const axis=lerp(hand,tip,.44+.08*i);
      const arc=sin(PI*u),pull=ease(u,.15,.97);
      const base=lerp(start.base,axis,pull),point=lerp(start.tip,tip,u);
      const rise=arc*(9+i*4),sweep=arc*(9+i*4);
      base.x-=sweep*dx;base.y-=rise;point.x-=sweep*dx;point.y-=rise;
      const k=1-ease(u,.12,.72);
      shard(c,base,point,S.q.worldTick??t,i,k,bladeSide(dx));
      if(arc<.015)continue;
      F.tongue(v=>{
        const a=lerp(base,start.tip,v),b=sin(PI*v);
        return [a.x-dx*b*6,a.y-(11+i)*b];
      },{width:v=>5.2*arc*(1-v)**.59,temp:1.22,cool:.91});
      F.tongue(v=>{
        const a=lerp(axis,point,v),b=sin(PI*v);
        return [a.x+b*dx*4,a.y-(4+i)*b];
      },{width:v=>3.9*arc*(1-v)**.67,temp:1.26,cool:.72});
      F.flame(c,t,{rough:.66});
    }
  }
  // The committed return has already drawn all its swords into the cut.
  // Only it gets an immediate streak on the chosen contact.
  function streak(c,src,goal,age,j,dx,dy){
    if(age<0 || age>=13)return;
    const k=1-ease(age,3,13),lag=ease(age,0,11),bow=8+j*10;
    const at=u=>{
      const v=mix(lag,1,u),a=lerp(src,goal,v),arc=sin(PI*v);
      a.x+=arc*(dy*bow-3*dx);
      a.y-=arc*(bow+5+j*4)+age*.51;
      return a;
    };
    F.tongue(u=>xy(at(u)),{n:19,width:u=>k*(1.1+2.5*u)*(.8+.25*sin(9*u-.3*age)),temp:1.25,
      cool:.85,rim:.62,burnt:u=>.65*(1-u)+.61*lag});
    F.flame(c,age,{rough:.52});
    spine(c,at(.49),at(1),2.8*k,k,j%2?1:-1);
  }
  function caught(c,actor,age,dx,dy,count,front){
    if(age<0 || age>=29)return;
    const p=A.projected(actor),x=p.x,y=p.y-p.z-19;
    const k=1-ease(age,6,29),force=1+.17*count,drive=ease(age,-2,9);
    if(!front)F.light(c,x,y,27*force,25*force,k*.9);
    for(let i=0;i<(front?2:4);i++){
      const seed=i+(front?4:0),side=sin(seed*7.83),height=(front?11:26)+7*cos(i*2.3);
      const f=1-ease(age,5+i*2,front?18+i*4:26+i);
      if(!f)continue;
      F.tongue(u=>{
        const push=(5+drive*14)*u*force-4;
        const roll=side*(sin(4*u+.2*age)*6*u+6)+3*sin(7*u+.37*age+i);
        return [x+dx*push+roll,y+dy*push-drive*height*u*u+side*3-4*u-age*.24];
      },{width:u=>force*f*(front?3.7:5.8)*(1-u)**.68*(1+.22*sin(i+11*u-.48*age)),
        temp:1.16,cool:.88,rim:.59,burnt:u=>.92*u+.54*(1-k)});
    }
    F.flame(c,age,{rough:.86,clear:front?[[x,y-18,7,7,1]]:[]});
    if(front && age<6){
      const w=force*(1-ease(age,0,6));
      spine(c,{x:x-dx*6,y:y-dy*6+6},{x:x+dx*14,y:y+dy*14-8},w*4,w);
    }
  }
  function reactions(c,S,s,front){
    const {q,t,dx,dy,n,down,grip}=S;
    if(t<contact)return;
    for(const actor of s.targets){
      const hit=q.live?q.hits?.find(h=>h.targetId===actor.id):{at:contact};
      if(!hit || hit.at>t || actor.tags?.['tag:invulnerable'])continue;
      const age=t-hit.at,count=down && (!q.live || q.stockTargetId===actor.id)?n:0;
      if(front && count && age<13){
        const palm=grip(hit.at),a=A.projected(actor);
        for(let i=0;i<count;i++)streak(c,{x:palm.x-dx*(28+i*6)+(i-1)*11,y:palm.y-32-6*i},
          {x:a.x,y:a.y-a.z-16},age,i,dx,dy);
      }
      caught(c,actor,age,dx,dy,count,front);
    }
  }
  // Let the viewer see the hilt spring free, turn, hang and then race
  // down the line. The street owns the arrival and ignition tick.
  const clearAt=10,alignAt=25,fireAt=32;
  function departure(e,actor,bank){
    const {arriveAt}=A.trialDelivery.emberFlight;
    const o=A.projected(e),{at,dx,dy,slot}=e,side=bladeSide(dx);
    const docked=dock(o,dx,dy,slot,at),seat=docked.base;
    const heat=bank && bank.since<=at ? .24+.76*ease(bank.until-at,0,48) : 1;
    const dockLength=hypot(docked.tip.x-seat.x,docked.tip.y-seat.y);
    const span=slot===0?49:43;
    const from=Math.atan2(docked.tip.y-seat.y,docked.tip.x-seat.x);
    const centre=lerp(seat,docked.tip,.47);
    const a=A.projected(e.impact??actor),goal={x:a.x,y:a.y-a.z-18};

    // A low blade kicks out past the other two before rising. The upper
    // point goes straight up. Leave air between the turning silhouette
    // and both the fighter and the rack, even when aiming up the street.
    const floor=o.y-o.z,vertical=ease(Math.abs(dy),.48,.96);
    const low=1-ease(floor,72,166);
    const back=vertical<.5?-side:o.x<130?1:o.x>670?-1:Math.sign(centre.x-o.x)||-side;
    const room=back<0?o.x:800-o.x;
    const corner=room<139 && floor<160-62*min(0,dy);
    const wide=mix([73,39,92][slot],126,vertical);
    const high=mix([114,124,119][slot],dy<0?111:88,vertical);
    const margin=span*.53+15;
    const clampX=x=>max(margin,min(800-margin,x));
    const clampY=y=>max(margin,min(450-margin,y));
    const x=clampX(o.x+back*mix(wide,118,low));
    // At the top of the street the rack flattens. A tight corner
    // needs the open space below the rack for a full-length turn.
    const y=clampY(corner?floor+117:floor-high+low*20);

    // Keep the spring attached to the launch tick, never to a later
    // walk, dash, return or second attack. Only the aim reads the victim.
    const distance=slot===1?15:slot===2?49:37;
    const springX=clampX(centre.x+back*(distance+low*30));
    const springY=clampY(centre.y+(corner?74:low*7-[39,38,50][slot]));
    const line=Math.atan2(goal.y-y,goal.x-x),ux=cos(line),uy=sin(line);
    // Choose which way to turn at departure. Recoil may carry the
    // recipient across the half-turn without reversing the sword.
    const heading=Math.atan2(floor+dy*40-18-y,o.x+dx*40-x);
    let spin=Math.atan2(sin(heading-from),cos(heading-from));
    if(Math.abs(spin)>2.58 && side*spin<0)spin+=side*2*PI;
    const wind=(Math.sign(spin)||side)*max(0,1.38-Math.abs(spin));
    spin+=Math.atan2(sin(line-heading),cos(line-heading));
    const launch={x:x+.53*span*ux,y:y+.53*span*uy};
    const heel={x:x-.47*span*ux,y:y-.47*span*uy};

    function atAge(t){
      const jump=sat(t/clearAt),lift=1-(1-jump)**2;
      const turn=ease(t,clearAt,alignAt),spring=sin(jump*PI);
      // The whole weapon clears its socket before its tip swings around.
      // When the point settles, the hilt stops too. Only its fire moves.
      const pitch=from+side*spring*.22-wind*lift*(1-turn)+spin*turn;
      const vx=cos(pitch),vy=sin(pitch);
      const seated=mix(heat,1,ease(t,0,3));
      const full=mix(dockLength,span,lift);
      const melt=ease(t,arriveAt-15,arriveAt-2);
      const length=full*(.33+.67*seated)*(1-.83*melt);
      const ox=mix(centre.x,springX,lift),oy=mix(centre.y,springY,ease(jump,0,1));
      const arc=sin(PI*turn),v={
        x:mix(ox,x,turn)+back*arc*8,
        y:mix(oy,y,turn)-arc*(slot===2?16:8)*(1-low)
      };
      const safe=ease(t,0,clearAt);
      v.x=mix(v.x,clampX(v.x),safe);v.y=mix(v.y,clampY(v.y),safe);
      const elapsed=sat((t-fireAt)/(arriveAt-fireAt));
      const u=elapsed*elapsed*(1.35-.35*elapsed);
      const tip=t>=alignAt ? lerp(launch,goal,u) :
        {x:v.x+vx*(length-.47*full),y:v.y+vy*(length-.47*full)};
      const base={x:tip.x-vx*length,y:tip.y-vy*length};
      return {base,tip,k:seated*(1-melt),melt};
    }
    return {atAge,seat,goal,ux,uy,side,slot,heel};
  }

  // Trace the real heel as the grip springs away. A second, shorter
  // stroke at the point makes the airborne rotation visible in profile.
  function drawLift(c,fly,t){
    const {atAge,seat,side}=fly;
    if(t<=0 || t>fireAt+2)return;
    const burst=gate(t,0,2,4,13),curl=gate(t,0,3,clearAt,clearAt+10);
    if(burst){
      F.light(c,seat.x,seat.y,22,19,.95*burst);
      for(const wing of [-1,1])F.tongue(u=>[
        seat.x+side*(wing*9*sin(PI*u)-9*u),seat.y-4*u-15*u*u-6*ease(t,1,10)
      ],{width:u=>4*burst*(1-u)**.74,temp:1.31,cool:.96});
    }
    if(curl){
      const last=min(t,clearAt+3),first=max(0,t-9);
      const points=Array.from({length:17},(_,i)=>atAge(mix(last,first,i/16)).base);
      for(const h of [-1,1])F.tongue(u=>{
        const q=points[Math.round(16*u)],d=h*curl*sin(PI*u);
        return [q.x+side*d*(3+2*sin(7*u)),q.y+3.6*d-8*u*u];
      },{n:17,width:u=>curl*(h===1?4.3:2.3)*(1-u)**.76,
        temp:1.29,cool:.95,rim:.6,burnt:u=>u+.34*(1-curl)});
    }
    const spin=gate(t,clearAt,clearAt+5,alignAt-1,fireAt);
    if(spin){
      const start=max(clearAt,t-8),end=min(alignAt,t);
      const tips=Array.from({length:19},(_,i)=>atAge(mix(end,start,i/18)).tip);
      F.tongue(u=>{
        const a=tips[Math.round(18*u)];
        return [a.x+side*2*sin(6*u),a.y-5*u*u];
      },{n:19,width:u=>spin*3.3*(1-u)**.68,temp:1.23,cool:1.1,rim:.52});
    }
    F.flame(c,t,{rough:.62});
  }

  // A lick of white heat travels from guard to point while the sword
  // aims. Nothing lights up at the other end until the point arrives.
  function setEdge(c,fly,t,b){
    const power=gate(t,alignAt-2,alignAt+1,fireAt,fireAt+3);
    if(!power)return;
    const frame=bladeFrame(b.base,b.tip,fly.side,false);
    if(!frame)return;
    const q=ease(t,alignAt-2,fireAt),{at}=frame;
    const r=.06+.91*q;
    F.light(c,...at(r),19,15,power*.88);
    c.save();c.globalAlpha*=power;
    polygon(c,'#fffbd1',[at(max(0,r-.37),.6),at(r,-1.6),
      at(min(1,r+.18),.2),at(r,1.8)]);
    c.restore();
  }

  // The lingering wake is one continuous taper, travelling along the
  // firing line from the lifted pommel to the current point. Keep the
  // longest bright trace through impact, then extinguish it rear first.
  function slipstream(c,fly,t,life){
    const {arriveAt}=A.trialDelivery.emberFlight;
    if(t<=fireAt || t>=life)return;
    const {atAge,ux,uy,side,slot,heel}=fly;
    const tip=atAge(t).tip;
    const fire=ease(t,fireAt,fireAt+3);
    const fade=ease(t,arriveAt+2,life);
    const heat=fire*(1-fade),loss=ease(t,arriveAt+1,life);
    const distance=hypot(tip.x-heel.x,tip.y-heel.y);
    const back=26*fire;
    const point=(u,h=0)=>{
      const d=mix(-back,distance,u);
      return [heel.x+ux*d-uy*h,heel.y+uy*d+ux*h];
    };
    const head=.78+.21*ease(t,fireAt+2,arriveAt+1);
    if(loss>=head || heat<=.005)return;
    const rise=5*(1-ease(t,fireAt+1,fireAt+6));
    const sample=v=>mix(head,loss,v);
    // A narrow heated core sits inside a much softer ribbon. Its outer
    // lips roll up into the air. Only the broken, colder tips can curl.
    c.save();
    for(const j of [0,-1,1]){
      F.tongue(v=>{
        const u=sample(v),w=sin(PI*v);
        const ripple=sin(20*u-.83*t+slot*3+j)+.5*sin(39*u-.64*t);
        const h=j*(4.1+1.23*ripple)*w+side*rise*v*v;
        return point(u,h);
      },{n:28,width:v=>heat*(j?2.6:5.5)*(.14+.88*sin(PI*(.33+.67*v))**.72)*
          (.86+.14*sin(29*v+t+j))*(1-v)**.31,
        temp:j?1.1:1.36,rim:.54,cool:.89,burnt:v=>v*.81+fade*.55});
    }
    for(let j=0;j<10;j++){
      const seed=F.hash(j+slot*61),u=(t-fireAt-1-j*.76)/(8+6*seed);
      if(u<=0 || u>=1)continue;
      const k=gate(u,0,.19,.56,1)*heat,wave=(j%2?1:-1)*side;
      const anchor=mix(loss,head,.19+.64*F.hash(j*13+slot));
      F.tongue(v=>{
        const a=max(loss,anchor-v*(.15+.11*seed)+.055*sin(PI*v));
        const h=wave*(2.4+(5+6*seed)*v*(1+.42*sin(5*v+u*3)));
        const [x,y]=point(a,h);
        return [x,y-u*u*8-v*v*(4+4*seed)];
      },{width:v=>k*(3+seed*1.6)*(1-v)**.68,temp:1.12,rim:.5,cool:.96});
    }
    F.flame(c,t,{rough:.65,alpha:.96-.38*fade});
    // The narrow cream seam stays sharply bounded by amber rails. Thin
    // interrupted splinters keep the hot centre legible even at street zoom.
    for(const [offset,last,w,color] of [[0,head,2.7,'#ffb029'],[0,head,1.35,'#fffbd6'],
        [-6,.78,.79,'#ffd253'],[6,.65,.73,'#ff8a2d']]){
      const a=loss+Math.abs(offset)*.013,b=min(last,head);
      if(b<=a)continue;
      const h=w*(1-.68*fade);
      c.globalAlpha=heat;
      polygon(c,color,[point(a,offset),point(mix(a,b,.62),offset+h),
        point(b,offset),point(mix(a,b,.71),offset-h)]);
    }
    for(let j=0;j<9;j++){
      const r=F.hash(j+31*slot),phase=(t*.063+r)%1;
      const u=mix(loss,head,.07+.78*phase);
      const h=side*(j%2?1:-1)*(8+r*5)*(1-.53*fade);
      c.lineWidth=.68+.67*r;c.strokeStyle=j%3?'#ffb435':'#fff2a1';
      c.globalAlpha=heat*sin(PI*phase);
      c.beginPath();c.moveTo(...point(u,h));c.lineTo(...point(min(head,u+.08+.1*r),h));c.stroke();
    }
    c.restore();
  }
  // The guard melts first. A white-hot point and two peeling folds keep
  // the accelerating silhouette readable all the way into the impact.
  function molten(c,fly,b,t){
    const {melt,tip}=b;
    if(melt<=0)return;
    const {ux,uy,slot}=fly;
    const reach=24+25*melt;
    for(const side of [0,-1,1]){
      F.tongue(u=>{
        const d=reach*u*(side===1?.76:1),wave=sin(PI*u);
        const h=side*wave*(6+2*sin(8*u-.34*t+slot))+u*u*3*sin(9*u-.42*t);
        return [tip.x-ux*d-uy*h,tip.y-uy*d+ux*h-5*u*u];
      },{n:19,width:u=>melt*(side?3.8:6.4)*(.32+.85*sin(PI*u)**.68)*(1-u)**.5,
        temp:side?1.21:1.46,cool:side?1.03:.82,rim:.55});
    }
    F.flame(c,t,{rough:.65});
    F.light(c,tip.x-6*ux,tip.y-6*uy,17,15,melt);
  }
  // The wake stops at the actual impact. Keep one live flame per victim
  // even if the next two swords arrive before the first has cooled.
  function burn(c,actor,e,t,front){
    const {burnTicks}=A.trialDelivery.emberFlight;
    const p=A.projected(actor),x=p.x,y=p.y-p.z-18,seed=e.slot*13;
    const heat=gate(t,-2,6,burnTicks*.58,burnTicks);
    const flare=1-ease(t,5,23);
    if(!front)F.light(c,x,y-4,29,36,heat);
    else F.tint(c,x,y,18,23,heat*(.58+.32*flare));
    for(const wing of [-1,1]){
      const phase=seed+wing*4+.23*t,drift=wing*(front?5:9);
      const rise=(front?17:32)+5*sin(phase*.71)+8*flare;
      F.tongue(u=>{
        const roll=sin(6*u-phase)*u+sin(10*u-phase*.77)*u*u*.65;
        return [x+drift*(.7+.68*sin(PI*u))+roll*4+u*e.impact.dx*flare*10,
          y+9-rise*u*(.66+.34*heat)-wing*2];
      },{n:17,width:u=>heat*(front?4.3:6.6)*(1-u)**.65*(1+.23*sin(12*u-phase)),
        temp:1.18+.13*flare,cool:.96,rim:.55,burnt:u=>.8*u+.37*(1-heat)});
    }
    F.flame(c,t,{rough:.83,clear:front?[[x,y-18,7,7,1]]:[]});
    if(front)F.sparks(c,(age,i)=>({x:x+13*(F.hash(i+seed)-.5),y:y-1,
      vx:.68*sin(i*3+seed),vy:-.59,k:1-ease(age,46,74)}),t,t,
      {count:12,seed:seed+29,life:29,rise:1.23,drift:6,power:heat});
  }
  function sparkHit(c,fly,age,front,life){
    const {arriveAt}=A.trialDelivery.emberFlight;
    const {goal:{x,y},ux,uy,slot}=fly;
    const u=(age-arriveAt)/(life-arriveAt);
    if(u<0 || u>=1)return;
    const k=1-ease(u,.19,1),drive=1-(1-u)**3;
    if(!front){
      F.light(c,x,y,26,22,k*1.2);
      return;
    }
    for(let i=0;i<8;i++){
      const side=i%2?1:-1,seed=F.hash(19*i+41*slot),q=side*(.2+.6*seed);
      const d=6+drive*(11+8*seed),h=side*(6+i*.88);
      F.tongue(v=>{
        const w=v+u*.35,s=h*w*(.4+drive)+3*sin(6*v+q)*v;
        const r=d*w*(i<6?1:-.61);
        return [x+ux*r-uy*s,y+uy*r+ux*s-drive*(3+seed*12)*w*w];
      },{n:10,width:v=>k*(2.5+2.3*seed)*(1-v)**.67,temp:1.34,cool:1.06,
        rim:.56,burnt:v=>.8*v+.31*u});
    }
    F.flame(c,age,{rough:.72});
    c.save();c.globalAlpha=k;
    const at=(d,h)=>[x+ux*d-uy*h,y+uy*d+ux*h];
    if(u<.56){
      const r=1-ease(u,0,.56);
      polygon(c,'#fffce3',[at(-12*r,0),at(-2,-1.9*r),at(0,-10*r),at(2,-1.4*r),
        at(18*r,0),at(1,1.7*r),at(-1,7*r),at(-2,1.7*r)]);
    }
    for(let i=0;i<9;i++){
      const side=(i%2?1:-1),s=F.hash(i*13+slot),d=(9+18*s)*drive;
      const h=side*(3+15*F.hash(i+52))*drive;
      const end=at(d,h);
      c.strokeStyle=i%2?'#ffac29':'#fff2bc';c.lineWidth=.8+.61*s;
      c.beginPath();c.moveTo(...at(d-6*k,h*.77));c.lineTo(end[0],end[1]-6*u*u);c.stroke();
    }
    c.restore();
  }

  function spend(c,e,s,bank,front){
    const age=s.tick-e.at,{arriveAt,trailEnd}=A.trialDelivery.emberFlight;
    if(age<0 || age>=A.trialDelivery.emberSpendTicks)return;
    const actor=s.targets.find(a=>a.id===e.targetId);
    if(!actor || actor.tags?.['tag:invulnerable'])return;
    if(e.impact && s.emberSpends.findLast(other=>other.impact && other.targetId===e.targetId)===e)
      burn(c,actor,e,age-arriveAt,front);
    if(age>=trailEnd)return;
    const fly=departure(e,actor,bank);
    if(!front && e.impact)sparkHit(c,fly,age,false,trailEnd);
    // The two passes occupy complementary portions of the canvas. Let
    // the real body occult its own effects, including an immediate return
    // or a new attack crossing the old line. Keep the rest above scenery.
    const p=A.projected(s.player);
    const pose=s.sequence??{guardPose:A.nativePose(p,s.action,s.tick)};
    const joints=Object.values(A.performance.joints(p,pose));
    const xs=joints.map(a=>a.x),ys=joints.map(a=>a.y);
    const x=min(...xs)-8,y=min(...ys)-9;
    // In a corner the rise can cross the victim in projection. Keep
    // their centre in front until arrival. Intersect the two exclusions
    // separately so a close overlap cannot open a hole in the player.
    function centreMask(){
      const {x,y}=fly.goal;
      c.moveTo(x+9,y);c.arc(x,y,9,0,2*PI);
    }
    c.save();
    c.beginPath();
    if(front)c.rect(-2,-2,804,454);
    c.rect(x,y,max(...xs)-x+8,max(...ys)-y+6);
    if(!front && age<arriveAt)centreMask();
    c.clip(front?'evenodd':'nonzero');
    if(front && age<arriveAt){
      c.beginPath();c.rect(-2,-2,804,454);centreMask();c.clip('evenodd');
    }
    if(age<=fireAt+2)drawLift(c,fly,age);
    if(age>fireAt)slipstream(c,fly,age,trailEnd);
    if(age<arriveAt){
      const b=fly.atAge(age);
      shard(c,b.base,b.tip,s.tick,e.slot,b.k,fly.side,ease(age,alignAt,fireAt+2));
      setEdge(c,fly,age,b);
      molten(c,fly,b,age);
    }
    if(front && e.impact)sparkHit(c,fly,age,true,trailEnd);
    c.restore();
  }
  // The reserve and all detached blades are a pure view of the street.
  function reserve({c,p,s,front},bank){
    c.save();
    // A barrier can project over the upper back even when the player
    // stands in front of it. In that case raise only the local rack.
    const overProp=bank && s.map.props.some(a=>a.x<p.x+86 && a.x+a.w>p.x-86 &&
      a.y-30<p.y-p.z+15 && a.y+a.h>p.y-p.z-121);
    if(bank && front===overProp && s.tick<bank.until){
      const remaining=bank.until-s.tick;
      rack(c,p,p.fx,p.fy,s.tick,bank.stock,.24+.76*ease(remaining,0,48));
    }
    for(const e of s.emberSpends??[])spend(c,e,s,bank,front);
    c.restore();
  }
  function lights(c,S,front){
    const {t,grip,fan,q,p}=S;
    if(front){
      if(q.detached || t>=release)return;
      const power=gate(t,4,15,33,46),a=grip(t),b=grip(t,-1),j=A.performance.joints(p,q);
      F.tint(c,a.x,a.y,32,28,.67*power);
      F.light(c,a.x,a.y,17,16,.72*power);
      F.rim(c,[[xy(j.head),null,6],[xy(j.chest),xy(a.elbow),2.7],
        [xy(a.elbow),xy(a),2.2],[xy(b.elbow),xy(b),2.1]],a.x,a.y-2,power);
      return;
    }
    const power=gate(t,23,29,35,53);
    if(!power)return;
    for(let i=-2;i<=2;i++){
      const o=fan(i*.42,37,0);
      F.light(c,o.x,o.y,26,19,power*(.62+.19*cos(t*.55+i)));
    }
  }
  function flakes(c,S){
    const {t,fan,dx,dy}=S;
    if(t<28 || t>=end)return;
    F.sparks(c,(k,i)=>{
      const v=F.hash(i*31+4)*1.92-.96,f=F.hash(i*17+3);
      const p=fan(v,30+f*23,10+13*f),kick=f*2;
      return {...p,k:gate(k,26,31,38,44),vx:dx*kick-dy*v,vy:dy*kick+dx*v-1.1};
    },t,t,{count:43,life:30,rise:1.25,drift:7,seed:191,power:1.25});
  }
  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.idle || q.t>=end || q.t<0)return;
    const S=scene(p,s),{down,t}=S;
    c.save();
    if(on('stock-glow'))lights(c,S,front);
    if(!front && on('stock-blades')){
      if(down)drawIn(c,S);
      else if(t<release)split(c,S);
      else if(!q.live)rack(c,p,1,0,q.worldTick??t,3,1);
    }
    if(on('stock-crest')){
      if(down)downstroke(S,front);
      else wrap(S,front);
      crest(S,front);
    }
    if(on('stock-grip'))forge(S,front);
    const head=front && !q.detached && A.performance.joints(p,q).head;
    F.flame(c,t,{rough:front?.75:1.03,clear:head?[[head.x,head.y,7.5,7.5,1]]:[]});
    if(on('stock-crest')){
      wake(c,S,front);
      if(!front)edgeLight(c,S);
    }
    if(on('stock-grip') && t>=7 && t<41){
      const {hand,tip,grow}=S.blade(t);
      // Only the hilt is occluded on the far side. From the sweep's
      // opening beat the white cutting edge needs to clear the hot sheet.
      if((hand.front || t>=25 && t<=34)===front)sword(c,hand,tip,t,grow,S.dx<0?-1:1,true);
    }
    if(on('stock-hit'))reactions(c,S,s,front);
    if(front && on('stock-coals'))flakes(c,S);
    c.restore();
  }

  arts.emberstock={id,title,kind:'single',element:plan.element,tier:3,ready:1798403000011,
    source:'Arena/samples/emberstock.js',plan,study,poses,variantPoses:[poses,returnPoses],draw,drawLive:draw,reserve,
    inputSources:[{key:1,single:id,tier:3,detail:'横斩留三刃。其他攻击命中时飞出一刃，冲刺也能触发。再按本键收剑下劈。'}],
    idea:'凝火为刃，绕身横斩，三柄火剑在背后悬停五秒。之后每次用其他招式打中敌人，一剑弹起瞄准，加速化火，点燃第一个命中的对手。再按本招，余剑合入掌中，随重劈打向最近的敌人。',
    scale:'K3 · 火系凝刃。按下时定向，前方扇面内各打一次。挥空也能蓄刃。下劈挥空会耗尽余刃，三剑用完仍可下劈一次。',
    poseNote:'沉腰向后抽刀，跨步拧身，刀焰绕过腰际再向前甩开。收势可走可打。回斩时压住后脚，举刃略停，再踏地压肩，直劈到膝下。',
    layers:[{id:'stock-crest',name:'横斩卷焰',at:32},{id:'stock-grip',name:'掌间抽刃',at:19},
      {id:'stock-blades',name:'三刃归背',at:48},{id:'stock-hit',name:'触身迸火',at:35},
      {id:'stock-glow',name:'刃火映街',at:30},{id:'stock-coals',name:'碎火上浮',at:45}]};
})();
