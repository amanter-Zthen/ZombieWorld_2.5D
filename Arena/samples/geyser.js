// Geyser · E-04 K3. One grounded M-0010 cast, two pressure beats.
// Keep the moving feed of cinder.js (blow, burning) but put its fuel on
// the street. K2 Kiln buys direct reach and K3 Updraft can steer. These
// vents trade both for a second eruption at the planted positions. The
// K4 body-wide ignition and airborne transfer stay with cinder.js.
// An eventual dash opener could narrow the scatter to a running furrow,
// trading flank coverage and a movement key for length. No branch here.
//
// Viewing references only. No external art, actors or runtime dependencies.
// Riot, Pillar of Flame (official W demo, inspected at 30 fps)
// https://www.leagueoflegends.com/en-us/champions/brand/
// https://lol.dyn.riotcdn.net/x/videos/champion-abilities/0063/ability_0063_W1.mp4
// In frames 34–38 a narrow, bright rise precedes the broad red mass at
// 42–46. By 54 the root is cooling. Telegraph each site with a live coal
// instead of a circle and stagger the crests across an irregular footprint.
// Kazunori Ozawa, drawing a fire column (article and original drawing plates)
// https://genkosha.pictures/movie/19091027631
// https://genkosha.pictures/wp-content/uploads/2019/09/01-6.jpg
// https://genkosha.pictures/wp-content/uploads/2019/09/05-2.jpg
// Lift the interior through rounded folds. A separate foreground curl has
// the same handedness, with a thin lip that outruns the supply and breaks.
(() => {
  'use strict';
  const A=globalThis.Arena,arts=A.arts??={};
  const {min,max,hypot,sin,cos,PI,floor}=Math;
  const clamp=u=>max(0,min(1,u)),mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const v=clamp((t-a)/(b-a));return v*v*(3-2*v);}
  const gate=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const id='geyser',title='地火连涌';
  const commit=16,contact=42,release=26,end=150;
  // One cast throws seven coals. Every site has a fixed launch tick and
  // landing tick. The trial selects the spread once, before any wrist motion.
  const seeds=[[20,34],[17,30],[24,37],[18,35],[26,42],[19,41],[23,44]];
  const layouts=[
    [[84,0],[47,-19],[56,24],[66,-36],[96,34],[123,-21],[138,16]],
    [[84,0],[56,-25],[40,11],[95,-32],[83,30],[137,-12],[122,24]],
    [[84,0],[42,-9],[61,32],[70,-35],[108,30],[116,-28],[135,5]],
    [[84,0],[54,-26],[46,22],[96,-39],[86,39],[133,-18],[126,19]]
  ];
  // Each entry names the seed, first strike, duration, foot radius, peak
  // height and hit group. Adjacent plumes share a hit. Four vents recharge
  // after the first discharge and can catch someone still on the hot spot.
  const bursts=[
    [0,42,11,19,58,1],[1,44, 9,16,36,1],[5,49,12,18,63,1],
    [2,54,10,17,46,1],[4,58,11,18,53,1],
    [3,69,10,17,48,2],[0,74,15,22,91,2],[2,77,12,19,59,2],
    [6,83,14,20,79,2],[1,87,10,17,44,2],[5,91,14,20,69,2]
  ];
  // Roll with the throw's layout. A vent can fan out on one pulse and
  // compress on the next. Seeking or swapping actions never rerolls it.
  const fans=[[1,4,6,9],[0,3,5,8],[2,5,9],[1,3,7,10]];
  const first={push:5,span:14,lift:9,hang:16},second={push:14,span:18,lift:20,hang:23};
  const patterns=layouts.map(points=>bursts.map(([i,at,duration,reach,,group])=>{
    const [along,side]=points[i];
    return {shape:'disc',at,until:at+duration-1,anchor:seeds[i][0],along,side,reach,
      group,response:group===1?first:second};
  }));
  const [zones,...zoneVariants]=patterns;
  const plan={id,tier:3,element:'E-04',delivery:'strike',path:[id],aim:'manual',commit,
    contact:{strike:'spray',at:contact,cover:'solid',detached:true,zones,zoneVariants},
    release,tail:end,stops:[],focusAfter:null};

  const study={
    inputs:[[1,title,0]],join:commit,contact,peak:82,hold:0,fade:112,recoverAt:release,end,
    strike:plan.contact.strike,response:first,tint:'#ffac46',dust:[],
    beats:[[0,'掌中引火'],[9,'旋身蓄势'],[commit,'踏步扬掌'],[20,'撒出火种'],
      [release,'火种离手'],[30,'余星落地'],[37,'伏火蓄热'],[contact,'第一簇喷发'],[54,'火势错落'],
      [69,'余烬复燃'],[74,'地火再起'],[82,'烈焰腾空'],
      [91,'远端迸发'],[118,'余火散落'],[137,'暗烬'],[end,'熄灭']],
    // The final seed owns the last hand sample. Once planted, the vents
    // run from that cast's anchors independently of the player's next move.
    x:[[0,362],[10,359],[13,360,1.4],[17,370],[release,370],[end,370]],
    z:[[0,0],[end,0]]
  };

  // The rehearsal target starts four units beyond the central vent.
  // Its first recoil is over before this same vent fires again.
  const echo=bursts.find(([i,,,,,group])=>i===0 && group===2)[1];
  function react(age,base){
    const t=age+contact-echo;
    if(t<0)return {};
    const {push,span,lift,hang}=second,u=clamp(t/hang);
    return {x:base.x+first.push+push*(1-(1-clamp(t/span))**3),z:4*lift*u*(1-u),
      flash:max(0,23-t),stun:max(0,hang-t),recover:t<hang?0:max(0,hang+14-t)};
  }

  function poses({ready,key}){
    // Load the rear hip. The right arm opens across the body in one fan,
    // low at its start and fully pronated as the last spark leaves it.
    const plant=(t,p,turn,r,l,heel=1)=>{
      const i=study.x.findIndex(([k])=>k>=t),[a,x]=study.x[i-1],[b,y]=study.x[i];
      const d=mix(x,y,ease(t,a,b))-370;
      return key(t,p,turn,r,l,[5,-12-d,heel],[-5,8-d,1]);
    };
    return [
      ready(0),
      key(5,[.6,-.8,14.2],[.23,.1,.49,.31,-1],[8,1,17],[-6,9,23],[5,-4,1],[-5,8,1]),
      key(10,[1,-2.1,11.8],[.46,.18,.87,.53,-2],[10,-8,14],[-6,11,23],[5,-1,1],[-5,9,3]),
      key(13,[.8,-1,12.1],[.47,.16,.64,.35,-2],[9,-5,16],[-8,10,24],[5,-2,1],[-5,14,6]),
      plant(17,[0,2.6,12.4],[.48,-.12,-.49,-.23,-2],[-4,15,21],[-10,3,21],3),
      plant(20,[-.7,2.8,13.5],[.46,-.09,-.88,-.38,-1],[1,23,26],[-9,-6,20],4),
      plant(23,[-.8,2.9,13.2],[.39,-.05,-.83,-.32,-1],[10,20,26],[-8,-5,19],4),
      plant(26,[0,2,12.5],[.45,.02,-.59,-.1,-2],[17,14,21],[-7,3,20],3),
      // Only the idle return samples these keys. A new input owns the body.
      plant(30,[.35,1.2,13.5],[.31,.13,-.17,-.08,-1],[15,9,16],[-6,8,22],2),
      key(35,[0,.6,15],[.18,.09,.13,.09,-1],[10,5,17],[-6,11,24],[5,-8,2],[-5,8,1]),
      ready(41),ready(end)
    ];
  }

  // Historical joints, launch roots and occlusion are resolved anew on
  // every seek. A clipped throw gutters out where it meets the obstacle.
  function field(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,space=A.direction.space(p,q);
    const row=q.zoneIndex??0,layout=patterns[row];
    const hands=new Map();
    function hand(k,side=1){
      const token=(k+1)*side;
      if(!hands.has(token)){
        const pos=k===t?p:A.projected(space.root(k));
        hands.set(token,A.performance.grip(pos,{...q,t:k},side));
      }
      return hands.get(token);
    }
    const sites=seeds.map(([born,land],i)=>{
      if(t<born)return null;
      const root=space.root(born),[along,side]=layouts[row][i];
      const x=root.x+dx*along-dy*side,y=root.y+dy*along+dx*side;
      const wall=q.live && s.map && A.street.trace(s,root,{x,y},plan.contact);
      const stop=wall?clamp(wall.distance/hypot(along,side)):1;
      const fall=born+(land-born)*stop;
      return {x,y,i,born,land,fall,stop,wall,inFront:y>=root.y,seed:i*149+row*59+31};
    });
    const jets=[];
    for(const [n,z] of layout.entries()){
      const [i,,,,baseHeight]=bursts[n],site=sites[i];
      if(!site || site.wall || t<site.land)continue;
      const age=t-z.at,spent=t-z.until;
      if(age>=-9 && spent<=32){
        const seed=site.seed+n*97,F=A.fire;
        const narrow=!fans[row].includes(n);
        const height=narrow?52+.69*baseHeight+9*F.hash(seed+73):baseHeight;
        jets.push({site,z,age,spent,height,seed,narrow,width:narrow?5.4+1.1*F.hash(seed):z.reach-4,
          sign:F.hash(seed)>.5?1:-1,lean:(F.hash(7+seed)-.5)*(narrow?.045:.29)});
      }
    }
    return {q,t,hand,sites,jets,layout};
  }

  // A single wrist sweep. The planted coals supply all later pressure.
  function kindle(S,front){
    const {t,hand}=S,F=A.fire;
    const power=gate(t,2,12,20,release);
    if(!power || S.q.detached)return;
    const grip=hand(t);
    if(front!==grip.front)return;
    const flick=sin(.35*t+1);
    F.tongue(u=>[mix(grip.x,grip.elbow.x,.75*u)+sin(PI*u)*4+3*flick*u*u,
      mix(grip.y,grip.elbow.y,.75*u)-11*u*u],{
      width:u=>6.8*power*(1-u)**.71,temp:1.2,cool:.97,rim:.57});
    F.lick(k=>{
      const h=hand(k),a=hand(max(0,k-1));
      return {x:h.x,y:h.y,vx:(h.x-a.x)*.24,vy:(h.y-a.y)*.15-.9,k:gate(k,2,12,20,release),rag:.23};
    },t,{from:2,to:release,seed:113,beat:8,size:6.8*power,life:14,
      hook:5,sway:4,rise:1.36,tear:.18,drag:.18,temp:1.21});
  }

  function scatter(c,S,front,luminous){
    const {hand,t}=S,F=A.fire;
    for(const p of S.sites){
      if(!p || p.stop<.03 || t>p.fall+4)continue;
      const {born,land,seed}=p,h=hand(born),v=clamp((t-born)/(land-born));
      if(front!==(v<.11?h.front:p.inFront))continue;
      const rise=7+22*F.hash(seed+32);
      const path=k=>{
        const a=min(p.stop,clamp((k-born)/(land-born)));
        return [mix(h.x,p.x,a),mix(h.y,p.y,a)-4*rise*a*(1-a)];
      };
      const power=(1-ease(t,p.fall,p.fall+4))*(.89+.14*sin(seed+.59*t));
      F.tongue(u=>path(t-u*(4+2*F.hash(seed+9))),{n:12,
        width:u=>power*(3.4-1.99*ease(u,0,.28))*(1-u)**.53,
        temp:1.26,cool:1.18,rim:.53});
      const [x,y]=path(t);
      if(luminous)F.light(c,x,y,15,14,.79*power);
      F.tongue(u=>[x+u*(3*sin(seed+t*.56)+2*u),y-u*(6+4*v)],{
        width:u=>power*2.73*(1-u)**.8,temp:1.31,cool:1.17,rim:.43});
    }
  }

  // A live coal stays orange between surges. A spent site splits, loses its
  // bright seam and becomes a small scatter of red-black scale on the floor.
  function coals(c,S){
    const {t,sites,layout}=S,F=A.fire,opacity=c.globalAlpha;
    c.save();
    for(const p of sites){
      if(!p || p.wall || t<p.land)continue;
      const {x,y,land,seed,i}=p;
      let next=Infinity,last=0;
      for(const [j,z] of layout.entries()){
        if(bursts[j][0]!==i)continue;
        if(z.at>t)next=min(next,z.at);
        last=max(last,z.until);
      }
      const ash=ease(t,last,last+46);
      if(ash===1)continue;
      const charge=next===Infinity?0:ease(t,next-12,next);
      const bounce=gate(t,land-1,land+2,land+2,land+7);
      const heat=1-ease(t,last,last+6);
      const extent=5+5*charge+4*bounce+5*ease(t,land+5,last);
      c.globalAlpha=opacity*(1-ash);
      for(let j=0;j<8;j++){
        const k=F.hash(seed+j*51),a=j*2.4+seed,r=(.42+.58*k)*extent;
        const px=x+cos(a)*r,py=y+sin(a)*r*.52;
        c.fillStyle='#351826b5';
        c.beginPath();c.moveTo(x,y-1);c.lineTo(px-1,py-1.5);c.lineTo(px+3*k,py);
        c.lineTo(x-2,y+2);c.fill();
        c.fillStyle=heat>.05?(k>.6?'#ff9822':'#d1380f'):'#78231f';
        c.fillRect(floor(px),floor(py),k>.52?2:1,1);
      }
      if(!heat)continue;
      const hot=2.1+charge*2.3+.54*sin(.47*t+seed),flicker=sin(seed+.54*t);
      // Make the little wick legible without making a dormant seed
      // look like a damaging pillar.
      F.tongue(v=>[x+v*(1.4+2*flicker)+2*sin(5*v),y-1-v*(5+6*charge+2*bounce)],{
        n:8,width:v=>heat*hot*(1-v)**.67,temp:1.31,cool:1.04,rim:.51});
      F.tongue(v=>[x-v*(2+hot),y-3*v*v+v*flicker],{
        n:7,width:v=>heat*hot*.75*(1-v)**.72,temp:1.08,cool:.86});
    }
    c.restore();
    F.flame(c,t,{rough:.74});
  }

  // A confined jet has a steady pressure axis. Heat travels up the seam
  // and strips off at the tip. Keep the sides straight even at full height.
  function spout(j,front){
    const {age,spent,height,site:p,seed,width:r,lean,sign}=j,F=A.fire;
    const rise=clamp((age+1)/6),cut=ease(spent,0,12);
    if(cut===1)return;
    const phase=age*.72+seed,top=height*rise*(2-rise)+8*cut;
    const size=r*(.56+.44*ease(age,0,3))*(1-cut);
    const line=(u,side=0)=>{
      const v=mix(cut*.94,1,u),wave=sin(13*v-phase);
      return [p.x+lean*top*v+sign*(.45+v*v)*wave+side*size*(1-.34*v),
        p.y-top*v+1.5*v*sin(9*v-phase)];
    };
    if(front){
      if(spent>2)return;
      F.tongue(u=>[p.x+sign*(1.6*u+sin(6*u-phase)),p.y+2-top*.28*u],
        {width:u=>size*.57*(1-u)**.8,temp:1.26,cool:.86,rim:.5});
      return;
    }
    F.tongue(u=>line(u),{n:34,temp:1.21,cool:.88,rim:.66,
      width:u=>size*(.90-.31*u+.08*sin(23*u-1.4*phase))*(1-ease(u,.76,1)),
      burnt:u=>.08+.81*u+.85*cut-.13*sin(13*u-phase)});
    F.tongue(u=>line(.91*u,.11*sin(11*u-phase)),{n:29,temp:1.43,cool:.83,rim:.48,
      width:u=>size*(.46+.08*sin(16*u-phase))*(1-u)**.54});
    for(const side of [-1,1]){
      const v=(age*.082+F.hash(seed+side*67))%1;
      const band=gate(v,0,.16,.67,1);
      if(band)F.tongue(u=>line(.73*v+.27*u,side*(.8+.3*sin(u*PI))),
        {n:10,width:u=>size*.22*band*sin(PI*u),temp:1.3,cool:.93,rim:.5});
    }
  }

  // Pressure and fuel have separate clocks. The fast spear arrives before
  // the widening belly. At cutoff the neck pinches off at the street first,
  // carrying the last yellow seam up into the torn crown.
  function jet(j,front){
    const {age:a,spent:s,height:h,site:p,sign,seed,width:r,lean,z}=j,F=A.fire;
    if(a<0 || s>23)return;
    if(j.narrow)return spout(j,front);
    const peak=4+h*.049,travel=clamp((a+1)/peak);
    const top=h*travel*(2-travel)+ease(s,0,15)*9;
    const cut=ease(s,0,19),grow=ease(a,-1,3);
    const size=r*(.3+.63*grow)*(1-ease(s,1,22));
    const phase=.63*a+seed*.3;
    // A shared upward current carries all the folds. The jet bends near its
    // shoulder, then the tips break free on either side of the flow.
    const path=(u,out=0)=>{
      const v=mix(cut*.84,1,u),bend=sin(9*v-.49*phase)+.49*sin(16*v-.83*phase);
      return [p.x+lean*top*v*v+sign*(.44*r*bend*v+.24*r*sin(PI*v))+out,
        p.y-top*v+v*(2.2*sin(7*v-phase))];
    };
    if(!front){
      const punch=gate(a,-1,1,3,peak+1);
      if(punch)F.tongue(u=>[p.x+lean*u*h*.7,p.y-u*h*min(1,(a+1)/3.5)],{
        n:18,width:u=>r*.31*punch*(1-u)**.51,temp:1.51,cool:.77,rim:.57});
      F.tongue(u=>path(u),{n:31,
        width:u=>size*(.62+.17*sin(PI*u))*(1-u)**.63*
          (1+.22*sin(14*u-phase)+.16*sin(23*u-1.51*phase))*
          (1-ease(s,-1,6)*ease(u,.34,0)),
        temp:1.13,cool:.81,rim:.66,burnt:u=>.09+.83*u+.69*cut-.2*sin(12*u-phase)});
      // A hot crease in the moving core, narrower than the outer flame.
      F.tongue(u=>path(.88*u,sign*size*(.16*sin(9*u-.75*phase)-.13)),{n:22,
        width:u=>size*.42*(1-u)**.59*(1+.31*sin(10*u-phase*.95))*(1-ease(s,0,5)*ease(u,.41,0)),
        temp:1.36,cool:.82,rim:.51,burnt:u=>.12+.84*u+1.08*cut-.22*sin(8*u-phase)});
      // Pressure strips away short, hot filaments on the rising edges.
      // Feed from the floor for this vent's own live interval only.
      for(const side of [-1,1]){
        const drift=side*(1.1+1.24*F.hash(seed+91*side));
        F.lick(k=>{
          const d=k-z.at;
          return {x:p.x+side*.42*r,y:p.y-1,vx:drift+.54*sin(d*.68+seed),
            vy:-h*(.077+.024*sin(.51*d+seed)),k:gate(k,z.at-1,z.at+2,z.until-1,z.until+1),rag:.31};
        },z.at+a,{from:z.at-1,to:z.until,beat:0,size:r*.39,
          seed:seed+side*571,life:15,drag:.085,rise:1.17,sway:6,
          tear:.23,hook:12,temp:1.28,cool:.94,snap:.78});
      }
      // Uneven lateral buds. Stretch their free ends along the updraft.
      for(let i=0;i<4;i++){
        const k=F.hash(47*i+seed),side=(i%2?-1:1)*sign;
        const life=12+8*k,u=clamp((a-1-i%3)/life);
        const scale=gate(u,0,.23,.55,1);
        if(!scale)continue;
        const base=.06+.23*k+.19*u;
        F.tongue(v=>{
          const [x,y]=path(base);
          return [x+side*r*(.39+.71*sin(PI*v)+.42*u*v+.44*sin(5*v+5*k)*v),
            y-v*top*(.34+.31*k)-top*u*.15+3*sin(6*v+seed)*v];
        },{n:14,width:v=>size*(.21+.2*k)*scale*(1-v)**.71*
          (1-.89*ease(u,.52,.82)*ease(v,.32,0)),temp:1.14,cool:.89,rim:.53,
          burnt:v=>.16+.83*v+.4*u-.15*sin(7*v-9*u)});
      }
    }else{
      // An asymmetric front fold rolls across the foot, leaving the
      // upper half of a struck body readable against the back column.
      const push=gate(a,-1,3,8,22),sweep=ease(a,0,10);
      const stem=size*.31*(1-ease(s,0,5));
      if(stem<.14)return;
      const y0=3.7-h*.68*cut;
      F.tongue(v=>{
        const bend=sin(PI*v);
        const x=sign*r*(-.61+1.43*v+.55*bend+.38*v*sin(8*v-phase));
        const y=(.26+.16*sweep)*top*v+.23*r*bend;
        return [p.x+x+lean*y,p.y+y0-y];
      },{n:17,width:v=>stem*(1-v)**.71*(.96+.31*push+.18*sin(11*v-phase)),
        temp:1.13,cool:.89,rim:.57,burnt:v=>.19+.83*v+cut*1.4-.17*sin(9*v-phase)});
      // The far end peels off just as the next packet rises behind it.
      F.tongue(v=>[p.x+sign*r*(.34+.58*sin(v*PI)-.35*v*v),
        p.y+y0-top*.31*v-1.8*sin(4*v+phase)],{
        n:11,width:v=>stem*.75*(1-v)**.58,temp:1.13,cool:.93,rim:.49});
    }
  }

  // Initial lateral pressure throws small rooted spits in the gaps
  // between the tall flames. Their range follows the live disc.
  function skirt(j,front){
    const {age,spent,site:p,seed,z:{reach:r},narrow}=j,F=A.fire;
    const foot=gate(age,-1,1,3,9)*(1-ease(spent,0,4));
    // Low, broken seams show the hot ground separately from column width.
    if(age>=0 && spent<=1)for(const side of [-1,1]){
      const depth=front?1:-1;
      F.tongue(u=>{
        const a=u*1.57,d=r*(.87+.08*sin(seed+side*5*a-.45*age));
        return [p.x+side*cos(a)*d,p.y+depth*sin(a)*d*.52-1.5*sin(6*a+seed)];
      },{n:12,width:u=>(1.2+foot)*sin(PI*u)**.6,temp:1.16,cool:.91,rim:.45});
    }
    if(!foot)return;
    for(let k=0;k<4;k++){
      const sign=k%2?-1:1,bias=k<2?1:-1;
      if(front!==(bias>0))continue;
      const noise=F.hash(83*k+seed),h=narrow?1.6+noise*3:5+noise*12;
      F.tongue(u=>{
        const d=r*(.79+.21*noise)*u*(2-u);
        return [p.x+sign*d,p.y+5*bias*sin(2*u)-h*u*u-age*u*(narrow?.23:.81)];
      },{n:10,width:u=>foot*((narrow?.11:.22)*r+1)*(1-u)**.7,temp:1.26,
        cool:.95,rim:.55,burnt:u=>.11+.93*u});
    }
  }

  // Unlit pockets and cooler gas appear only in the billow behind the
  // bright front. They keep rising a little after its base disappears.
  function smoke(c,S){
    const F=A.fire;
    for(const {site:p,z,age,seed,width:r,height,sign,narrow} of S.jets){
      if(age<2 || narrow)continue;
      F.stream(k=>{
        const phase=seed+.39*k;
        return {x:p.x+sign*sin(phase)*r*.31,y:p.y-3,vx:sign*(.2+.66*sin(phase)),
          vy:-height*.165,k:.6+.28*F.wave(.24*k,seed)};
      },S.t,{seed,from:z.at,to:z.until,step:1,size:r*.93,life:19,rise:1.16,sway:7,
        drag:.136,inherit:.5,rate:.14,temp:.69,cool:1.04,puff:.47,spread:4});
    }
    F.paint(c,S.t,{alpha:.64,shade:.12,cut:.29,tongue:7,lick:4,hollow:.91});
  }

  function light(c,S,front){
    const {t,hand,q}=S,F=A.fire;
    const power=gate(t,2,13,22,release);
    if(!q.detached && power){
      const h=hand(t),w=h.elbow;
      if(front){
        F.tint(c,h.x,h.y,23,21,power*.63);
        F.rim(c,[[[w.x,w.y],[h.x,h.y],2.45]],h.x+4,h.y-5,power);
      }else F.light(c,h.x,h.y,28,24,power*.91);
    }
    if(front)return;
    for(const p of S.sites)if(p && !p.wall && t>=p.land)
      F.light(c,p.x,p.y,19,13,.87*gate(t,p.land-1,p.land+2,p.land+4,p.land+13));
    for(const j of S.jets){
      const {age,spent,site:p,height:h,width:r}=j;
      const k=(.86+.22*sin(.47*t+j.seed))*ease(age,-8,1)*(1-ease(spent,0,16));
      F.light(c,p.x,p.y-2,j.z.reach*1.92,j.z.reach*.98,k);
      if(age>=0){
        const scale=.24+.76*ease(age,-1,5);
        F.light(c,p.x,p.y-h*.37*scale,r*2.14,h*.68*scale,k*.75);
      }
    }
  }

  // Larger drops break off the leading lip. Each has a fast lift and a
  // slower fall, picking up the direction of rotation at its release.
  function drops(c,S){
    const F=A.fire;
    c.save();
    const opacity=c.globalAlpha;
    for(const {age,site:p,height:h,seed,width:r,sign,narrow} of S.jets){
      if(age<1)continue;
      for(let i=0;i<(narrow?3:10);i++){
        const k=seed+i*47,f=F.hash(k+5),side=i%2?-1:1;
        const a=age-1-floor(F.hash(k+12)*6),u=a/(11+10*f);
        if(u<=0 || u>=1)continue;
        const v=.24+.73*F.hash(k+31),arc=clamp(u*1.31);
        const rise=(.23+.64*v)*h;
        const x=p.x+side*r*(.39+(.94+.73*f)*u)+sign*4*sin(PI*u);
        const y=p.y-(rise*(1-(1-arc)**2)-16*u*u)-3;
        const dx=side*(.8+f),dy=-rise*.098*(1-arc)+2.4*u;
        const w=(.62+f)*gate(u,0,.17,.7,1);
        c.globalAlpha=opacity*min(1,w*1.42);
        c.fillStyle=u<.34?'#fff1a2':u<.57?'#ffa22a':u<.78?'#f75612':'#b42918';
        c.beginPath();c.moveTo(x+dx,y+dy);
        c.lineTo(x+w,y);c.lineTo(x-.9*dx,y-1.4*dy);c.lineTo(x-w,y+.6);c.fill();
      }
    }
    c.restore();
  }

  function sparks(c,S){
    const F=A.fire;
    for(const {age,site:p,height:h,z,seed,width:r,narrow} of S.jets){
      if(age<0)continue;
      F.sparks(c,(k,i)=>{
        if(k<z.at || k>z.until)return;
        const v=2*F.hash(i*29+seed)-1;
        return {x:p.x+r*.27*v,y:p.y-2,vx:v*(narrow?.94:2.7+2.6*F.hash(i)),
          vy:-h*(.074+.104*F.hash(i*73)),k:1};
      },S.t,S.t,{count:narrow?16:30,life:24,rise:.72,seed,drift:narrow?2:7});
    }
  }

  // Only a resolved eruption can ignite an actor. Each of the two
  // impulses has its own recoil and brief, attached burn.
  function caught(c,S,actors,front){
    const {t,q}=S,F=A.fire;
    if(t<contact)return;
    for(const actor of actors){
      if(actor.tags?.['tag:invulnerable'])continue;
      const hit=q.live?q.hits?.findLast(h=>h.targetId===actor.id && h.at<=t)?.at:
        (t>=echo?echo:contact);
      if(hit==null || t-hit>=19)continue;
      const age=t-hit,p=A.projected(actor),y=p.y-p.z;
      const power=1-ease(age,5,19);
      if(!front)F.light(c,p.x,y-16,18,25,power*.78);
      for(const sign of [-1,1]){
        const lift=front?15:32;
        F.tongue(u=>[
          p.x+sign*(4+7*sin(PI*u)+3*u*sin(.52*t+6*u+sign)),
          y-4-u*lift*ease(age,-4,7)-age*.87
        ],{n:13,width:u=>power*(front?3.3:6.2)*(1-u)**.75,
          temp:1.32,cool:1,rim:.62,burnt:u=>u+.47*(1-power)});
      }
    }
    F.flame(c,t,{rough:.84});
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.idle || q.t<2 || q.t>=end)return;
    const S=field(p,s),F=A.fire;
    const head=front && !q.detached && A.performance.joints(p,q).head;
    c.save();
    if(on('geyser-light'))light(c,S,front);
    if(!front){
      if(on('geyser-coals'))coals(c,S);
      if(on('geyser-haze'))smoke(c,S);
    }
    if(on('geyser-hand'))kindle(S,front);
    if(on('geyser-throw'))scatter(c,S,front,on('geyser-light'));
    for(const j of S.jets){
      if(on('geyser-jet'))jet(j,front);
      if(on('geyser-skirt'))skirt(j,front);
    }
    F.flame(c,S.t,{rough:front?.85:1.24,clear:head?[[head.x,head.y,6,6,.86]]:[]});
    if(on('geyser-hit'))caught(c,S,s.targets,front);
    if(front && on('geyser-spark')){
      drops(c,S);
      sparks(c,S);
    }
    c.restore();
  }

  arts.geyser={
    id,title,element:'E-04',tier:3,kind:'single',ready:1798403000001,
    source:'Arena/samples/geyser.js',study,plan,poses,react,draw,drawLive:draw,
    inputSources:[{key:1,single:id,tier:3,detail:'扬掌撒出七颗火种，离手即可移动或接招'}],
    idea:'一把火种撒向前方，细长的火柱从地缝中接连蹿起，间有几簇火焰向外翻开。余烬自行复燃，再把对手掀高。',
    scale:'K3 · 火种离手就能撤步或追击。落点固定，两轮地火自行喷发，每轮对同一目标最多命中一次。',
    poseNote:'沉腰蓄火，踏出半步，右掌横拨。最后一颗火种脱手时收回重心，地火在身后也能自行喷发。',
    layers:[
      {id:'geyser-jet',name:'地火连涌',at:82},{id:'geyser-hand',name:'掌中蓄火',at:15},
      {id:'geyser-throw',name:'飞散火种',at:29},{id:'geyser-coals',name:'伏地暗燃',at:40},
      {id:'geyser-skirt',name:'贴地迸焰',at:78},{id:'geyser-haze',name:'热烟翻卷',at:88},
      {id:'geyser-light',name:'火映街面',at:84},
      {id:'geyser-hit',name:'触身燎火',at:79},{id:'geyser-spark',name:'炽星四溅',at:89}
    ]
  };
})();
