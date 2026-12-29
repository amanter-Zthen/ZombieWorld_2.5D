/* 伏烬断追 · E-04 / K3 · BODY-001, M-0004 → M-0009 → geyser.
   Cross one crowded spot. Concentrate geyser's scattered coals there and
   lift anyone arriving behind the first rank. A standing trap could keep
   the banked seam for a longer delay. This cut spends it during flight.

   Written references, original choreography and drawing.
   Blizzard, Vault / Trail of Cinders and Digital Extremes, Fire Walker
   https://kr.diablo3.blizzard.com/en-gb/class/demon-hunter/active/vault
   https://www.warframe.com/en/game/warframes/nezha
   Treat ground left behind as a resource. Only one crossing is hot here.
   Iona Dolidze, Jump Animations and When an Object Is Involved
   https://80.lv/articles/insight-into-character-action-animation
   Separate toe-off, impact and absorption. The coals trail the folding wrist.
   Kazunori Ozawa, Fire Column, and Daniélle Viljoen, C and Hook Shapes
   https://genkosha.pictures/movie/19091027631
   https://www.vfxapprentice.com/blog/how-to-draw-stylized-fire-flames
   Lift the hot fold through a rounded back sheet. Split its hooked lip
   in front of the feet. Keep cinder.js's confirmed, body-bound ignition. */
(() => {
  'use strict';
  const A=globalThis.Arena,F=A.fire;
  const {min,max,sin,cos,PI,hypot}=Math;
  const clamp=u=>min(1,max(0,u)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const id='emberwake',title='伏烬断追',tier=3,element='E-04';
  const rush=A.motionById('motion.rush'),jump=A.motionById('motion.jump');
  const cue=A.handoff(rush),land=cue+jump.wind+jump.active-1;
  const commit=43,throwAt=56,contact=69,relight=98,end=164;
  const site={shape:'disc',anchor:throwAt,along:-7,side:0};
  const first={...site,group:1,reach:22,at:contact,until:78,response:{push:4,span:12,lift:8,hang:14}};
  const second={...site,group:2,reach:32,at:relight,until:land-1,response:{push:12,span:18,lift:31,hang:32}};
  const plan={id,element,tier,path:['dash','jump','geyser'],delivery:'strike',aim:'manual',steer:true,
    stops:[['dash'],{actions:['dash','jump'],steer:true}],focusAfter:2,commit,
    contact:{at:contact,strike:'spray',cover:'solid',zones:[first,second]},release:land,tail:end};

  // Rehearse holding forward. In the street the real jump enters at age
  // one on the handoff tick. The coals retain the corrected throw position.
  const start=351;
  const path=Array.from({length:land+1},(_,t)=>{
    const step=A.motionSample(rush,min(t,cue)),air=A.motionSample(jump,max(0,t-cue+1));
    return [t,start+step.distance+air.distance,air.z];
  });
  const study={
    inputs:[[1,'位移',0],[2,'跳跃',cue],[3,'地火连涌',commit]],decisionSpan:[32,commit],
    join:commit,contact,peak:106,hold:0,recoverAt:land,fade:131,end,
    strike:plan.contact.strike,tint:'#ff9741',response:first.response,dust:[],
    x:[...path.map(([t,x])=>[t,x]),[end,path[land][1]]],
    z:[...path.map(([t,,z])=>[t,z]),[end,0]],
    beats:[[0,'侧肩蓄步'],[5,'横冲'],[cue,'蹬地换步'],[25,'腾身'],[32,'调准落脚处'],
      [commit,'翻掌兜火'],[51,'屈膝拧腰'],[throwAt,'反掌扣炭'],[66,'三炭入地'],
      [contact,'低焰截步'],[79,'火收炭底'],[90,'炭缝透光'],[relight,'伏火复燃'],
      [106,'冲焰掀身'],[land,'踏地接招'],[131,'焦壳散落'],[end,'火尽']]
  };
  // Rehearsal supplies one stationary target at x=458. Live actors use
  // their own hit times, including anyone who only catches the second beat.
  function react(age,dummy){
    const t=age+contact-relight;
    if(t<0)return {};
    const {lift,push,hang,span}=second.response,u=clamp(t/hang);
    return {x:dummy.x+first.response.push+push*(1-(1-clamp(t/span))**3),
      z:4*lift*u*(1-u),stun:max(0,hang-t),flash:max(0,23-t),recover:t<hang?0:max(0,hang+14-t)};
  }

  function poses({ready,key}){
    const guard=ready(0);
    const native=path.slice(0,cue-2).map(([t,x,z])=>{
      if(!t)return guard;
      const p={x,y:232,z,vx:t?x-path[t-1][1]:0,vy:0,vz:0,walk:0,fx:1,fy:0,recover:0};
      const pose=A.nativePose(p,{motionId:rush.id,age:t,startZ:0},t).q;
      return {t,q:pose.map((v,i)=>mix(guard.q[i],v,i>=15?ease(t,3,4):ease(t,0,4)))};
    });
    return [
      ...native,
      key(cue,[0,3,12.3],[.49,.04,-.79,-.42,-2],[6,13,17],[-8,-7,18],[5,10,1],[-5,-9,2]),
      key(23,[0,2,10],[.61,.02,-.21,-.12,-2],[9,2,13],[-10,-5,16],[5,10,1],[-5,-9,3]),
      key(25,[.2,1,15],[.33,.05,-.06,.04,-1],[10,7,21],[-8,-4,22],[5,9,2],[-5,-8,2]),
      key(32,[0,0,17.6],[.16,.03,.13,.05],[9,8,27],[-9,-2,23],[5,6,10],[-5,-8,4]),
      key(42,[0,0,17.4],[.13,.02,.22,.08],[9,5,25],[-9,12,21],[5,5,10],[-5,-7,5]),
      // The hand cups the fuel in front of the shoulder. Fold the forward
      // knee clear of the throwing arm and let the other hand lead the jump.
      key(47,[.4,.5,16.1],[.39,.1,-.49,-.23,-1],[8,16,24],[-8,18,24],[4,-1,10],[-4,3,9]),
      key(51,[.7,1,15.2],[.56,.2,-.71,-.26,-2],[9,17,20],[-8,20,28],[5,-8,8],[-5,11,12]),
      key(54,[1,1,15.8],[.55,.29,.12,.04,-3],[12,6,11],[-8,19,30],[5,-6,11],[-4,11,13]),
      key(throwAt,[.5,-.2,16.3],[.32,.27,.82,.31,-3],[9,-6,9],[-5,17,28],[3,0,15],[-5,10,13]),
      key(60,[0,-1,17],[.14,.16,1.07,.54,-3],[7,-14,14],[-5,17,25],[4,0,9],[-6,12,11]),
      key(67,[-.5,0,17.7],[.03,-.05,.91,.43,-2],[8,-15,23],[-8,15,20],[5,-9,9],[-6,11,8]),
      key(76,[-.6,.2,17.4],[.13,-.17,.56,.17,-1],[11,-10,29],[-10,11,19],[6,-8,11],[-6,7,5]),
      key(90,[0,0,17.8],[.17,-.04,.08,-.08],[12,3,28],[-11,4,21],[5,-8,8],[-5,8,5]),
      key(104,[.1,1,16.4],[.27,.05,-.17,-.17,-1],[11,13,25],[-11,-3,20],[5,-9,4],[-5,12,2]),
      key(land,[0,2,13.9],[.37,.07,-.33,-.27,-1],[9,16,20],[-10,-6,16],[5,-8,3],[-5,9,1]),
      key(118,[.3,2,10],[.65,.05,-.19,-.18,-3],[8,12,12],[-9,-5,13],[5,-8,1],[-5,9,1]),
      key(125,[.1,1,14.1],[.31,.09,.11,.06,-1],[10,3,16],[-8,9,21],[5,-8,1],[-5,9,1]),
      ready(135),ready(end)
    ];
  }
  function fill(c,color,points){
    c.fillStyle=color;c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fill();
  }
  function coal(c,x,y,r,angle,heat){
    if(r<.1)return;
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
    fill(c,'#351526',[[-1,-.2],[-.5,-.74],[.57,-.56],[1,.1],[.36,.72],[-.86,.52]]);
    fill(c,'#6d302b',[[-1,-.2],[-.5,-.74],[.57,-.56],[.25,-.03],[-.58,.15]]);
    if(heat>0){
      c.globalAlpha*=heat;
      fill(c,'#ff5c16',[[-1,-.2],[.2,-.3],[.5,-.54],[.4,-.08],[1,.1],[.29,.36],[-.32,-.03]]);
      fill(c,'#fff199',[[-.62,-.18],[.32,-.19],[.72,.09],[.22,.05]]);
    }
    c.restore();
  }

  function gather(c,p,q,front,light,clear){
    const {t}=q,h=A.performance.grip(p,q);
    if(h.front!==front)return;
    const k=pulse(t,commit-1,50,throwAt-1,60),sign=q.dx<0?-1:1;
    if(light){
      F.light(c,h.x,h.y,24,22,k);
      F.rim(c,[[[h.elbow.x,h.elbow.y],[h.x,h.y],2]],h.x,h.y,k);
      return;
    }
    const curl=sin(.38*t);
    F.tongue(u=>[mix(h.x,h.elbow.x,.74*u)+sign*u*(5*curl+3*sin(6*u)),
      mix(h.y,h.elbow.y,.62*u)-9*u*u],{width:u=>k*6.6*(1-u)**.58,temp:1.34,rim:.53});
    F.tongue(u=>[h.x+sign*(7*sin(u*PI)-2*u),h.y-u*14+curl*u*3],
      {width:u=>k*3.7*(1-u)**.77,temp:1.16,rim:.54});
    F.flame(c,t,{rough:.71,clear});
    if(t<throwAt)coal(c,h.x,h.y,3.2*k,.11*t,1);
  }

  // All three casings leave the same measured grip. Only the tails stretch.
  const embers=[[0,0,66,1],[-6,-3,68,-1],[6,3,67,1]];
  function scatter(c,s,q,root,bed,wall,front,clear){
    const {t,dx=1,dy=0}=q;
    const h=A.performance.grip(A.projected(root),{...q,t:throwAt});
    for(const [i,[along,side,at,lean]] of embers.entries()){
      const x=bed.x+dx*along-dy*side,y=bed.y+dy*along+dx*side;
      const hit=wall || (q.live && s.map && A.street.trace(s,root,{x,y},plan.contact));
      const stop=hit?clamp(hit.distance/max(.01,hypot(x-root.x,y-root.y))):1;
      const age=t-throwAt,u=age/(at-throwAt);
      if(u>stop+.15 || front!==(u<.28?h.front:y>=root.y))continue;
      const sample=v=>{
        const a=min(stop,clamp(v)),bow=(dx<0?-1:1)*lean*(i===0?2:9)*sin(PI*a);
        return [mix(h.x,x,a)+bow,mix(h.y,y,a*(.64+.36*a))-2*i*sin(PI*a)];
      };
      const r=(i?2.8:4.2)*(1-ease(u,stop,stop+.15));
      F.tongue(v=>sample(u-.51*v),{n:16,width:v=>r*(1-v)**.64,temp:1.32,cool:1.09,rim:.58});
      F.flame(c,t,{rough:.62,clear});
      const [px,py]=sample(u);
      coal(c,px,py,r*.88,lean*(.4*age+i),1);
    }
  }

  // The coal bed never flashes away between hits. Tiny orange points race
  // inward along three fissures, heating the exposed core ahead of relight.
  function bank(c,bed,q){
    const {t,dx=1,dy=0}=q,{x,y}=bed;
    const unfold=ease(t,66,73),charge=ease(t,80,relight),hot=t<=second.until?1:0;
    const glow=hot*(.55+.45*charge),crack=1+charge*2.8;
    c.save();c.globalAlpha*=1-ease(t,124,end);
    for(let j=0;j<11;j++){
      const n=F.hash(j*73+9),a=j*2.39,d=(8+10*n)*unfold;
      const tx=x+d*cos(a),ty=y+d*sin(a)*.66;
      fill(c,'#36142399',[[x,y],[tx-3,ty],[tx+n,ty+1],[tx+2,ty-1],[x+4,y+3]]);
      if(j%3===0)coal(c,tx,ty,(1.1+n*1.6)*unfold,a,.57*glow);
    }
    for(const [i,[a,b,at]] of embers.entries()){
      if(t<at)continue;
      const px=x+a*dx-b*dy,py=y+a*dy+b*dx;
      const bounce=pulse(t,at,at+2,at+2,at+6)*3;
      coal(c,px,py-bounce,4.8-i*.58,.2+i*1.7,glow);
    }
    c.restore();
    if(!hot)return;
    for(const [i,[a,b]] of [[17,-4],[-10,-7],[-12,9]].entries()){
      const d=(1-charge)*.82,co=sin(i*3.7);
      const line=u=>[x+unfold*(a*u+2*co*sin(9*u)),y+unfold*(b*u+1.5*sin(12*u+i))];
      F.tongue(line,{n:14,width:u=>hot*(.77+crack*max(0,1-6*Math.abs(u-d)))*(1-u*.62),
        temp:1.27,cool:.61,rim:.41});
    }
    const f=(.84+.16*sin(t*.57))*crack;
    F.tongue(u=>[x+f*sin(4*u-.29*t)*u,y-(6+2*f)*u],
      {width:u=>hot*(2.5+f*.55)*(1-u)**.7,temp:1.29,cool:1.03});
    F.flame(c,t,{rough:.43});
  }

  // Each live disc is edged by broken ground jets, clipped at the same
  // scenery as the hit. The narrow toes lead the larger folds upward.
  function skirt(s,q,b,z,front){
    const {t}=q,a=t-z.at,r=z.reach;
    if(a<0 || t>z.until)return;
    const burst=1-ease(a,2,7);
    for(let i=0;i<14;i++){
      const seed=i*31+z.group*151,n=F.hash(seed),angle=(i+.38*n)*PI/7;
      const dx=cos(angle),dy=sin(angle);
      if((dy>0)!==front)continue;
      const stop=q.live && s.map && A.street.trace(s,b,{x:b.x+r*dx,y:b.y+r*dy},plan.contact);
      const d=stop?max(0,stop.distance-2):r;
      if(d<3)continue;
      const h=(3+9*n)*(1+.44*burst),w=(1.75+1.6*n)*(1+.49*burst);
      const bend=sin(n*7+a*.45);
      F.tongue(u=>{
        const v=d*(.12+.88*(1-(1-u)**2)),sweep=bend*sin(u*PI)*3;
        return [b.x+dx*v-dy*sweep,b.y+dy*v+dx*sweep-h*u**3];
      },{n:13,width:u=>w*(1-.36*u)*(1-ease(u,.72,1)),
        temp:1.27,cool:.93,rim:.46,burnt:u=>.28+.38*u+.17*sin(9*u-a*.64)});
    }
  }

  // At the apex a brief low fan runs out of fuel. The return pressure is
  // much taller, twisting around a hollow and splitting off a forked tip.
  // As a group closes the root pinches out first. Its lip keeps climbing.
  function surge(q,b,z,front){
    const a=q.t-z.at,spent=q.t-z.until,big=z===second;
    if(a<0 || spent>(big?14:8))return;
    const dir=q.dx<0?-1:1,phase=.51*a;
    const cut=spent>0 ? .16+.84*ease(spent,0,big?14:8) : 0;
    const rise=clamp((a+1)/(big?7:4)),top=(big?82:32)*rise*(2-rise)+10*cut;
    const size=(big?15.8:10.4)*(.54+.46*ease(a,-1,3))*(1-cut);
    const {x,y}=b;
    if(front){
      if(spent>0)return;
      // A short near fold leaves the torso and the face of a hit actor clear.
      const sweep=sin(phase*.58);
      F.tongue(u=>[x+dir*size*(-.94+2*u+.32*sin(6*u+phase)*u),
        y+7-(big?17:10)*u-3*sin(PI*u+sweep)],
        {n:18,width:u=>size*.29*(1+.28*sin(12*u-phase))*(1-u)**.63,
          temp:1.21,cool:1.04,rim:.62});
      return;
    }
    const axis=(u,side=0)=>{
      const v=mix(cut*.9,1,u),flow=8*v-phase*.56;
      const wind=(big?-9:-4)*v*v+v*(6.7*sin(flow)+2.6*sin(1.9*flow));
      return [x+dir*(wind+side*size*(1-.32*v)),y-v*top+v*2*sin(11*v-phase)];
    };
    // A rounded, cool outside wraps the narrower hot diagonal fold.
    F.tongue(u=>axis(u),{n:32,
      width:u=>size*(.78+.31*sin(PI*u)+.13*sin(19*u-phase))*(1-u)**.61,
      temp:1.07,cool:.89,rim:.68,burnt:u=>.12+.81*u+.72*cut-.18*sin(10*u-phase)});
    F.tongue(u=>axis(.84*u,.34*sin(9*u-phase*.68)),{n:25,
      width:u=>size*(.46+.11*sin(13*u-phase))*(1-u)**.65,
      temp:1.47,cool:.84,rim:.48,burnt:u=>.11+.74*u+cut-.2*sin(13*u-phase)});
    // Unequal outer tongues peel off at the shoulder. The little counter-
    // curl points back into the sheet while the leading tip tears free.
    for(const [i,[side,length,delay,radius]] of
      [[-1,.77,0,.38],[1,.48,1,.5],[-1,.33,2,.26],[1,.92,3,.19]].entries()){
      const k=ease(a,delay-1,delay+3);
      if(!k)continue;
      const flicker=sin(i*2+.41*a),h=top*length*k;
      F.tongue(u=>{
        const v=mix(cut*.84,1,u),hook=sin(PI*1.48*v+.21*flicker);
        const d=size*(.45+i*.13+.69*hook+.38*v+.26*flicker*v);
        return [x+dir*(side*d-6*v*v+v*3*sin(9*v-phase)),y-h*v-top*.5*cut];
      },{n:17,width:u=>size*radius*k*(.86+.21*sin(13*u-phase+i))*(1-u)**.53,
        temp:1.16,cool:.95,rim:.64,burnt:u=>.19+.73*u+cut*.74});
    }
    if(big){
      for(const side of [-1,1]){
        const v=clamp((a-(side>0?3:0))/15),k=pulse(v,0,.15,.63,1);
        if(!k)continue;
        const [cx,cy]=axis(.24+.46*v,side);
        F.tongue(u=>[cx+dir*side*(9*sin(4*u)+5*u),cy-19*u-8*v],
          {width:u=>k*4.3*(1-u)**.56,temp:1.24,cool:1.05,rim:.54});
      }
    }
  }

  // Individual chips lift off, tumble and cool. They cast no hit area.
  function chips(c,b,t,z){
    const age=t-z.at;
    if(age<1 || age>38)return;
    const big=z===second;
    for(let i=0;i<(big?11:6);i++){
      const n=F.hash(i*91+z.at),a=age-1-i%5,v=a/(18+14*n);
      if(v<0 || v>=1)continue;
      const side=i%2===0?1:-1;
      const x=b.x+side*(4+(17+20*n)*v)+3*sin(PI*v);
      const y=b.y-4*(big?22+40*n:11+13*n)*v*(1-v)-n*4;
      coal(c,x,y,(1.13+1.3*n)*(1-ease(v,.63,1)),side*(a*.3+n),1-ease(v,.27,.88));
    }
  }
  function caught(c,q,targets,front,clear){
    for(const actor of targets){
      if(actor.tags?.['tag:invulnerable'])continue;
      const hit=q.live?q.hits?.findLast(h=>h.targetId===actor.id && h.at<=q.t):
        (q.t>=relight?second:q.t>=contact?first:null);
      if(!hit)continue;
      const a=q.t-hit.at,big=hit.group===2;
      if(a>=(big?26:16))continue;
      const p=A.projected(actor),y=p.y-p.z;
      const power=1-ease(a,5,big?26:16);
      if(!front)F.light(c,p.x,y-17,19,26,power*.78);
      for(const side of [-1,1]){
        const height=(front?16:31)*ease(a,-4,7)*(big?1.12:.84);
        F.tongue(u=>[p.x+side*(4+6*sin(u*PI)+u*3*sin(.42*a+6*u+side)),
          y-3-u*height-a*.72],{n:13,width:u=>power*(front?3:5.9)*(1-u)**.68,
          temp:1.33,cool:1.06,rim:.57,burnt:u=>.13+.84*u+.6*(1-power)});
      }
    }
    F.flame(c,q.t,{rough:.8,clear});
  }
  function draw(c,p,s,front,on){
    const q=s.sequence,{t,dx=1,dy=0}=q;
    if(q.idle || q.guard || (q.live && !q.committed) || t<commit || t>=end)return;
    // Southbound the airborne head projects into the near edge of the
    // field even after the feet have cleared it. Preserve the actual face
    // and sternum without moving the cast or cutting the distant sheet.
    const clear=[];
    if(front && !q.detached && t<=land){
      const {head,chest}=A.performance.joints(p,q);
      clear.push([head.x,head.y,7.5,7.5,.93]);
      if(t>=contact && dy>0)clear.push([chest.x,chest.y,6.6,8,.9]);
    }
    if(t<60 && !q.detached){
      if(on('emberwake-light'))gather(c,p,q,front,true);
      if(on('emberwake-hand'))gather(c,p,q,front,false,clear);
    }
    if(t<throwAt)return;
    const root=A.direction.space(p,q).root(throwAt);
    const bed={x:root.x+dx*site.along,y:root.y+dy*site.along,z:0};
    const wall=q.live && s.map && A.street.trace(s,root,bed,plan.contact);
    if(t<=70 && on('emberwake-fall'))scatter(c,s,q,root,bed,wall,front,clear);
    if(wall || t<66)return;
    if(!front && on('emberwake-light')){
      const k=pulse(t,65,69,78,86)+pulse(t,88,99,113,128);
      F.light(c,bed.x,bed.y,38+14*k,21+7*k,k*.76+.18*pulse(t,65,69,112,118));
      F.light(c,bed.x,bed.y-30,36,53,.74*pulse(t,97,105,111,127));
    }
    if(!front && on('emberwake-bed'))bank(c,bed,q);
    for(const z of plan.contact.zones){
      if(on('emberwake-jet'))surge(q,bed,z,front);
      if(on('emberwake-toes'))skirt(s,q,bed,z,front);
    }
    F.flame(c,t,{rough:front?.82:1.17,clear});
    if(on('emberwake-hit'))caught(c,q,s.targets,front,clear);
    if(front && on('emberwake-shell'))for(const z of plan.contact.zones)chips(c,bed,t,z);
  }

  A.arts[id]={
    id,title,tier,element,kind:'combo',ready:1798499700019,
    source:'Arena/samples/emberwake.js',plan,study,poses,react,draw,drawLive:draw,
    inputSources:[
      {key:1,branch:'rush',detail:'横冲越过前排'},
      {key:2,branch:'jump',detail:'蹬地腾身，转向选定要越过的路口'},
      {key:3,ability:'geyser',detail:'反掌向身下扣出三颗火炭，在同一处引燃两次'}
    ],
    idea:'跃过追兵，反掌把三颗火炭扣进脚下的路面。低焰先顶开近身的追兵，炭缝一亮，更高的火柱再把赶到的后排掀起。',
    scale:'火系三阶 · 把地火连涌散开的火种压在一处。第二轮比第一轮宽，能截住从两侧追上来的人。每轮每人只中一次，落地后余烬不再伤人。',
    poseNote:'起跳后还能转向。提膝给右掌让路，拧腰向下扣炭，左手前伸稳住身体。越过火柱后前脚着地，立刻能转身接招。',
    layers:[
      {id:'emberwake-jet',name:'伏火重燃',at:106},
      {id:'emberwake-hand',name:'翻掌兜火',at:51},
      {id:'emberwake-fall',name:'三炭坠地',at:63},
      {id:'emberwake-bed',name:'炭缝回光',at:94},
      {id:'emberwake-toes',name:'扑地分焰',at:72},
      {id:'emberwake-light',name:'映掌照地',at:103},
      {id:'emberwake-hit',name:'引火上身',at:108},
      {id:'emberwake-shell',name:'焦壳翻落',at:120}
    ]
  };
})();
