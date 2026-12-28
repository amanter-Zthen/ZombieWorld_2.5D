// E-03 K3 · one press. Keep tide.js pools -> wet, then spend the water on
// a narrow, stationary interruption. The hand releases at t20, before any
// ice bites. A future sweep could shear the same raised edges sideways.
//
// Design references read for this study. All shapes and poses are original.
// https://www.bungie.net/7/en/News/article/49483
// Destiny 2, Glacial Quake: the ground transmits the blow before crystals
// erupt. Keep that order on a smaller scale. No wall or freeze mechanic.
// https://artistderai.artstation.com/projects/k4X95x
// https://80.lv/articles/ice-spikes-vfx-production-tips-and-tricks
// David Dessantis, Maya and Assembly: offset the groups within one wave,
// raise the floor first and sync the smaller pieces to each local event.
// https://80.lv/articles/developing-artistic-ice-in-unreal-engine-4
// Taizyd Korambayil, Patterns and Depth: offset a buried fissure beneath
// the bright edge. Here the separation lives in the faces of each prism.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,sin,cos,hypot,PI}=Math;
  const clamp=u=>max(0,min(1,u));
  const mix=(a,b,u)=>a+(b-a)*u;
  const ease=(x,a,b)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
  const pulse=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d));
  const id='rime', title='凝霜截步', tier=3, element='E-03';
  const commit=16, release=20, contact=24, peak=51, end=106, rootX=384;
  // M-0012 lends the disc strike. A small grounded recoil leaves the
  // victim in reach. The whole line spends one hit per body.
  const recoil={push:3,span:9,lift:0,hang:32};
  // Forward, lateral, radius, first and last active ticks. Water arrives
  // just ahead of each root. The crystal grows from this exact spot.
  const zones=[
    [24, 0,10, contact,30],
    [39,-7,13, 29,36],
    [50, 8,11, 32,40],
    [63,-4,15, 36,45],
    [75,10,13, 40,49],
    [87,-6,15, 44,54],
    [103,2,11, 49,57]
  ].map(([along,side,reach,at,until])=>({
    shape:'disc',along,side,reach,at,until,anchor:release,group:1,response:recoil
  }));
  const plan={id,tier,element,delivery:'strike',path:[id],aim:'lane',
    commit,release,tail:end,stops:[],focusAfter:null,
    contact:{strike:'slam',at:contact,cover:'solid',detached:true,zones}};
  const study={
    inputs:[[1,title,0]],join:commit,contact,peak,hold:0,fade:58,
    end,recoverAt:release,strike:plan.contact.strike,response:recoil,tint:'#97eeff',dust:[],
    beats:[[0,'沉腕'],[6,'脚边聚水'],[12,'拧腰引流'],[commit,'掌缘掠水'],[release,'送流离手'],
      [contact,'近处结冰'],[29,'斜生冰棱'],[36,'中段截步'],[44,'霜脊推进'],[peak,'冰锋交错'],
      [58,'裂冰剥落'],[73,'碎晶落水'],[88,'薄水回渗'],[end,'归静']],
    x:[[0,379],[8,377],[12,378,.68],[16,382,1],[release,rootX],[end,rootX]],
    z:[[0,0],[end,0]]
  };

  // The near hand combs water out of the rear pool. The lead foot
  // plants before the palm turns over. Only idle play uses the return.
  function poses({key,ready}){
    return [
      ready(0),
      key(5,[.6,-1.3,13.4],[.31,.12,.49,.35,-1],[11,0,13],[-7,13,22],[5,-4.6,1],[-5,7.4,1]),
      key(9,[1.6,-2.2,10.3],[.57,.26,.81,.45,-2],[12,-6,7],[-6,13,22],[5,-4.1,1],[-5,8,1]),
      key(12,[1.4,-1,10],[.66,.28,.76,.17,-2],[12,-4,4],[-9,12,24],[5,-5,1],[-5,10,4]),
      key(14,[.6,.8,9.4],[.78,.22,.44,-.17,-2],[11,3,3],[-11,7,23],[5,-7,1],[-5,13,2]),
      key(commit,[0,2,9.3],[.82,.15,-.24,-.38,-2],[8,12,4],[-11,1,21],[5,-9,1],[-5,11,1]),
      key(18,[-.7,2.6,9.7],[.79,.02,-.63,-.45,-2],[4,17,5],[-10,-4,21],[5,-10.5,2],[-5,9.5,1]),
      key(release,[-1,2.5,10.5],[.69,-.13,-.84,-.47,-1],[2,20,8],[-8,-6,23],[5,-11,3],[-5,9,1]),
      key(24,[-.6,1.8,12.6],[.46,-.13,-.64,-.35,-1],[4,21,14],[-9,-4,21],[5,-11,3],[-5,9,1]),
      key(29,[0,.6,14.8],[.19,-.05,-.14,-.06],[10,11,19],[-8,6,22],[5,-8,2],[-5,8,1]),
      ready(36),ready(end)
    ];
  }
  // The fixed rehearsal dummy first overlaps the middle disc. Match
  // the street's radial push and clock even though earlier discs fired.
  const mark=zones.find(z=>hypot(458-rootX-z.along,z.side)<=z.reach+10);
  function react(age,base){
    const t=age+contact-mark.at;
    if(t<0)return base;
    const x=base.x-rootX-mark.along,y=-mark.side;
    const length=hypot(x,y)||1;
    const k=recoil.push*(1-(1-clamp(t/recoil.span))**3)/length;
    return {x:base.x+x*k,y:base.y+y*k,z:0,dx:x/length,dy:y/length,
      flash:max(0,23-t),stun:max(0,recoil.hang-t),recover:t<recoil.hang?0:max(0,recoil.hang+14-t)};
  }

  const shift=([x,y],a,b)=>[x+a,y+b];
  const between=([x,y],[u,v],k)=>[mix(x,u,k),mix(y,v,k)];
  function face(c,paint,points){
    c.fillStyle=paint;
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fill();
  }
  function edge(c,paint,width,...points){
    c.strokeStyle=paint;c.lineWidth=width;
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.stroke();
  }
  function glow(c,[x,y],r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,'#67cbff00');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  }
  function sheen(c,p,q,a,b,d){
    const g=c.createLinearGradient(...p,...q);
    g.addColorStop(0,a);g.addColorStop(.58,b);g.addColorStop(1,d);
    return g;
  }

  // Each detached pass keeps its own corrected, planted root. Trim the
  // arriving water against cover and check both legs of a raised facet.
  function field(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q;
    const root=A.direction.space(p,q).root(min(t,release));
    const offset=([x,y],a,b)=>[x+dx*a-dy*b,y+dy*a+dx*b];
    const base=[root.x,root.y];
    const trace=([x,y],[u,v])=>q.live && s.map && A.street.trace(s,{x,y},{x:u,y:v},plan.contact);
    function trim(o,a,b){
      const tip=offset(o,a,b),wall=trace(o,tip);
      return wall ? between(o,tip,clamp((wall.distance-.45)/(hypot(a,b)||1))) : tip;
    }
    const at=(a,b,h=0)=>shift(trim(base,a,b),0,-h);
    const sites=[];
    for(const [i,z] of zones.entries()){
      if(t<z.at-7 || t>=z.until+49)continue;
      const o=offset(base,z.along,z.side);
      if(trace(base,o))continue;
      sites.push({i,z,o,age:t-z.at,point:(a,b)=>trim(o,a,b)});
    }
    const someBody=s.someBody || (test=>[p,...s.targets].some(v=>test(v.x,v.y-v.z)));
    return {p,s,q,t,dx,dy,root,at,sites,offset,trace,someBody};
  }

  // Several shallow pans meet under the moving wrist. Wet scallops form
  // first, a single reflective filament rides the actual hand out of them.
  const pools=[[-9,6,9,0],[4,-8,8,2],[9,7,7,5],[-15,-3,6,4],[3,14,5,6]];
  function scoop(c,f,front){
    const {p,q,t,at}=f;
    if(t<=0||t>=36)return;
    const pull=ease(t,7,19);
    if(!front)for(const [a,b,r,lag] of pools){
      const u=pulse(t,lag,lag+8,15+lag,30+lag);
      if(!u)continue;
      const x=mix(a,11+lag,pull),y=b*(1-.69*pull),walk=.14*t+lag;
      const ring=(angle,k)=>{
        const d=r*u*k*(1+.13*sin(3*angle+walk)+.08*sin(5*angle-2*walk));
        return at(x+1.3*d*cos(angle),y+.76*d*sin(angle));
      };
      const rim=Array.from({length:19},(_,i)=>ring(i*2*PI/19,1));
      face(c,'#1551b36c',rim);
      face(c,'#269dff5f',rim.map(v=>between(v,at(x,y),.21)));
      for(let i=0;i<3;i++){
        const angle=.2*t+2.1*i;
        edge(c,i?'#82efffc9':'#f7ffff',.85,ring(angle,.58),ring(angle+.42,.64),ring(angle+.93,.62));
      }
    }
    if(q.detached || t>release || t<4)return;
    const hand=A.performance.grip(p,q);
    if(front!==hand.front)return;
    const u=pulse(t,3,10,16,21),palm=[hand.x,hand.y],heel=at(mix(-10,9,pull),7*(1-pull));
    const cord=(k,w)=>shift(between(heel,palm,k),
      sin(PI*k)*(w+3*cos(t*.23)),sin(PI*k)*(3+.42*w));
    const path=[0,.15,.35,.58,.76,.94,1];
    c.save();c.globalAlpha*=u;
    face(c,'#318eeed1',path.map(k=>cord(k,4)).concat(path.slice().reverse().map(k=>cord(k,-2))));
    edge(c,'#c6fcff',1.1,...path.map(k=>cord(k,3)));
    glow(c,palm,10,'#7ff8ff99');
    for(let i=0;i<6;i++){
      const a=i*1.1+t*.23,j=1.2+i*.74;
      const [x,y]=shift(palm,j*cos(a),.68*j*sin(a));
      c.fillStyle=i%3?'#abfaff':'#f9ffff';c.fillRect(x,y,1.6,1.1);
    }
    c.restore();
  }

  // The nose crosses the outer edge of each disc on its first active
  // tick. Water runs up the shoulder, rolls over and leaves a thin film.
  function nose(t){
    let a=commit,x=8;
    for(const z of zones){
      const b=z.at,y=z.along+z.reach;
      if(t<=b)return mix(x,y,clamp((t-a)/(b-a)));
      a=b;x=y;
    }
    return x;
  }
  function current(c,f){
    const {t,at}=f;
    if(t<commit||t>=69)return;
    const tip=nose(t),life=pulse(t,15,21,49,69);
    c.save();c.globalAlpha*=life;
    for(const sign of [-1,1,0]){
      const lag=sign<0?2:sign?4:0;
      const end=max(5,tip-lag*1.6),length=min(end+3,43+4*sin(t*.22));
      const top=[],bottom=[],rim=[],shine=[];
      const level=sign ? .61 : 1;
      for(let j=0;j<=20;j++){
        const k=j/20,a=end-length*(1-k);
        const wave=sin(k*PI)**.62;
        const b=sign*(3+5*wave)+1.45*sin(.18*a-t*.35+sign)+2.3*sin(.086*a);
        const h=level*wave*(1.5+12.8*ease(k,.43,.92))*life;
        const curl=4.1*sin(k*PI)*ease(k,.57,.84);
        const width=(2.2+2.4*sin(.12*a+sign)*.54)*wave;
        bottom.push(at(a,b+width,.06));
        top.push(at(a+curl,b-width,h));
        if(j>=12)rim.push(at(a+curl,b-width,h+.37));
        if(j>=4 && j<16)shine.push(at(a,b-.5*width,h*.65));
      }
      face(c,sheen(c,bottom[8],bottom[20],'#1b56d332','#1370f0b8','#57e8ffe2'),top.concat(bottom.reverse()));
      face(c,'#62cfff78',top.slice(8,19).concat(shine.reverse()));
      edge(c,'#eaffffec',1.25,...rim);
      edge(c,'#8cecffca',.7,...shine);
      for(let j=0;j<5;j++){
        const k=(.088*t+.43*j+.28*sign+2)%1;
        const a=end-k*(10+j*3),b=sign*(4+j*1.1)+2*sin(t*.14+j);
        const h=(1-k)*sin(k*PI)*(j+3)*2.4;
        const [x,y]=at(a,b,h);
        c.fillStyle=k>.55?'#8eddff':'#e6feff';c.fillRect(x,y,1.5,1);
      }
    }
    c.restore();
  }

  // Fracture lines split as the water skins over. The surface retains
  // varying thickness. A dim displaced fork shows underneath the clear ice.
  function skin(c,site){
    const {i,z,age,point}=site;
    const life=pulse(age,-6,-1,18,50+i%3*3);
    if(!life)return;
    const wet=ease(age,-7,-.3),ice=ease(age,-2,1),thaw=ease(age,15,38);
    const radius=z.reach*wet;
    // Irregular tongues connect along the current. Water drains off
    // parallel to the cast, breaking the edge into small glancing strokes.
    const local=(x,y)=>point(x*radius,y*radius);
    const left=[],right=[];
    for(let j=0;j<=15;j++){
      const x=j/15,w=sin(PI*x)**.56;
      const a=mix(-1.45,1,x)+.11*sin(j*5.6+i);
      const b=.12*sin(x*6.2+i*1.3);
      left.push(local(a,b-w*(.7+.16*cos(2*j+i))));
      right.push(local(a+.11*sin(j*4.6),b+w*(.77+.19*sin(2.78*j-i))));
    }
    c.save();c.globalAlpha*=life;
    const pan=left.concat(right.slice().reverse());
    face(c,sheen(c,left[2],right[11],'#0c379645','#1058c58b','#2885e055'),pan);
    for(let j=0;j<12;j++){
      const x=.67*sin(j*3.7+i*1.1)-.25,y=.65*cos(j*1.48+i*.85);
      const slide=.15*sin(i+j+.19*age),width=.15+.22*sin(j*1.72)**2;
      face(c,j%2?'#81eaf44f':'#4e9af873',[local(x-width+slide,y),local(x+slide,y-.12),
        local(x+width+slide,y+.02),local(x+slide,y+.03)]);
    }
    const u=ice*(1-thaw);
    if(u>0){
      c.save();c.globalAlpha*=u;
      face(c,sheen(c,left[5],right[12],'#65ceff5b','#3da2e338','#85ecff6d'),pan);
      for(let j=0;j<4;j++){
        const arm=j%2?-1:1,run=j>1?-1:1;
        const length=ease(age,-2+j%3,.8+j%2*1.5);
        const line=(x,y)=>local((x*run+.08*sin(j+i))*length,(y*arm+.27*cos(i*2+j))*length);
        const a=line(-.1,.12),b=line(.27,.44),m=line(.54,.4),d=line(.88,.58);
        edge(c,'#143a9eb7',1.1,shift(a,-1,.8),shift(b,-1,.8),shift(m,-1,.8),shift(d,-1,.8));
        edge(c,'#bdfbffbf',.86,a,b,m,d);
        edge(c,'#bbfaffbf',.72,b,line(.37,.72));
        face(c,'#c3ffff82',[m,line(.74,.32),line(.52,.48)]);
      }
      edge(c,'#96f7ffc7',.72,...right.slice(7,13));
      c.restore();
    }
    c.restore();
  }

  // [root along/side, height, half breadth, tip along/side, birth lag].
  // Each bed carries a different fan. Bright outward faces and deep,
  // clear bevels repeat over widely varying lengths. Open spaces between
  // fans keep the water underneath and the target silhouette visible.
  const fans=[
    [[-2,-1,16,4.2,8,-2,0],[-5,2,9,2.4,-3,2,2],[4,3,7,2.5,5,1,3]],
    [[-3,-2,29,7,6,-2,0],[-5,2,19,4,-5,-1,2],[4,4,13,4,8,0,1]],
    [[-3,1,17,4.7,10,-2,0],[4,-3,10,3.5,5,-4,2],[-5,4,9,2.7,-4,4,4]],
    [[-5,-3,44,9.1,11,0,0],[-6,3,25,5,-5,4,2],[4,1,19,4.6,7,-2,3],[2,7,10,3,-5,3,1]],
    [[-4,2,16,5.3,11,-1,0],[3,4,9,3.3,7,1,3],[-8,-3,11,3.2,1,-2,2]],
    [[-4,-3,33,7.6,18,-2,0],[-6,1,21,4.6,-6,-1,2],[5,2,24,4.6,8,2,1],[3,6,11,3,6,3,4]],
    [[-2,1,17,5,10,2,0],[-3,-2,11,3.4,3,-4,2],[2,3,7,2.5,6,2,3]]
  ];

  // The crown projects upward even when the cast points down the street.
  // The ribs stop growing before the cap. A fracture divides the cap from
  // the foot and the two pieces slip on independent paths as they subside.
  function prism(f,site,spec,j){
    const [a,b,H,W,u,v,lag]=spec,{age,i,z,o}=site;
    const born=age-lag;
    if(born<0)return;
    const seed=i*7+j*11,crack=age-(z.until-z.at)-10-(seed%5);
    if(crack>16)return;
    const start=f.offset(o,a,b);
    if(f.trace(o,start))return;
    const rise=1-(1-clamp((born+.6)/(4+.13*H)))**2.4;
    const grow=ease(born,-1.3,3.5),fall=ease(crack,0,15);
    const len=rise*(1-.88*fall);
    const top=site.point(a+u*len,b+v*len);
    const base=shift(start,0,-.4);
    const height=H*len+.52*(top[1]-base[1]);
    const apex=shift(top,0,-A.projected({y:top[1],z:max(0,height)}).z);
    const width=W*(.42+.58*grow)*(1-.37*fall);
    const sign=f.dx<0?-1:1;
    const lean=sin(2.37*seed),split=sin(seed+.5);
    const at=(k,w,lift=0)=>shift(between(base,apex,k),sign*w*width,-lift*grow);
    const footL=at(0,-.76,1.2),footR=at(0,.84,.24),foot=at(0,-.13,-1);
    const left=at(.68+.11*lean,-.97),ridge=at(.52+.07*split,-.07+.24*lean),right=at(.76-.08*lean,.78);
    const tip=shift(apex,fall*sign*(2+W*.68),-sin(PI*fall)*W);
    const crown=shift(at(.87+.036*split,.44),fall*sign*W*.52,-sin(PI*fall)*W*.64);
    const power=(1-ease(crack,5,15))*ease(born,-.6,1.6);
    // Small leading shards can cover a shoe. Keep every face clear of
    // torsos when looking down the lane. A tall tip on the player's side
    // of a low barrier must stay joined to its stem in front of the prop.
    const near=H<=17 && start[1]>f.root.y+.8 || f.trace(start,tip)?.kind==='prop';
    const front=near && !f.someBody((x,y)=>x>min(tip[0],base[0])-W-8 &&
      x<max(tip[0],base[0])+W+8 && tip[1]<y-11 && base[1]>y-38);
    return {H,W,seed,base,tip,at,footL,footR,foot,left,ridge,right,crown,power,crack,born,
      front,depth:start[1]};
  }

  function crystal(c,g){
    const {base,tip,at,footL,footR,foot,left,ridge,right,crown,power,crack,seed,H,W}=g;
    if(power<=0)return;
    c.save();c.globalAlpha*=power;
    // Absorption by the deeper face, transmission through the thin one.
    face(c,'#18336585',[footL,left,tip,crown,right,footR,foot]);
    face(c,sheen(c,base,tip,'#2169bfa0','#32e9ffcd','#dafffdf4'),[footL,left,ridge,foot]);
    face(c,sheen(c,base,tip,'#252b9ab8','#2164c28c','#8bdbffe2'),[foot,ridge,right,footR]);
    face(c,'#76ffefce',[left,tip,ridge]);
    face(c,'#f2ffffdf',[tip,crown,ridge]);
    face(c,'#62bdf7ba',[crown,right,ridge]);
    const lower=between(foot,ridge,.36);
    face(c,'#43e9ff88',[footL,at(.33,-.65),lower,ridge,foot]);
    face(c,'#caffff7a',[footR,between(right,footR,.31),lower,at(.11,.42)]);
    face(c,'#2357bb86',[between(footL,left,.28),ridge,at(.29,.07)]);
    face(c,'#b6fcff7d',[left,between(left,ridge,.37),at(.14,-.52)]);
    // A buried split and trapped air pockets. The surface's separate
    // thin reflection climbs toward the chisel tip after growth has begun.
    if(H>13){
      const fork=[at(.22,-.8),at(.35,-.23),at(.32,.21),at(.47,.6)];
      edge(c,'#0b48abb5',1.2,...fork.map(p=>shift(p,.72,1.25)));
      edge(c,'#dbffffc9',.62,...fork);
      edge(c,'#a5faffdc',.6,fork[1],at(.39,-.38),at(.48,-.12));
      for(let k=0;k<3;k++){
        const [x,y]=at(.14+.115*k,.28+.14*cos(k+seed));
        c.fillStyle='#cbfaffb9';c.fillRect(x,y,1,.9);
      }
    }
    const bevel=between(left,ridge,.14);
    face(c,'#d9ffffae',[between(footL,left,.18),left,bevel]);
    edge(c,'#9deffecc',.87,footL,left,tip);
    edge(c,'#b0e9ffcc',.73,crown,right,footR);
    edge(c,'#eefeff',W>5?1.16:.8,left,tip,crown);
    edge(c,'#eaffffd2',.8,lower,ridge,tip);
    if(crack>-3){
      c.globalAlpha*=ease(crack,-3,1);
      edge(c,'#f4ffff',1.3,between(left,ridge,.3),ridge,between(ridge,crown,.28),right);
    }
    c.restore();
  }

  function glint(c,g){
    const {tip,left,ridge,right,footL,foot,footR,crown,power,born,H,seed}=g;
    if(power<=0)return;
    const k=clamp((born-1)/(8+.1*H));
    if(k>=1 || k<=0)return;
    const travel=(p,m,q,x)=>x<.64?between(p,m,x/.64):between(m,q,(x-.64)/.36);
    const a=travel(footL,left,tip,k),b=travel(foot,ridge,tip,k*.96),d=travel(footR,right,crown,k*.93);
    c.save();c.globalAlpha*=power*sin(PI*k);
    face(c,'#ccfffeac',[a,b,d,travel(foot,ridge,tip,k*.74)]);
    edge(c,'#ffffff',1.16,a,b,d);
    if(H>15){
      glow(c,a,8,'#c9ffffa9');
      const flash=ease(k,.34,.87)*(3+1.7*sin(seed));
      face(c,'#f6ffff',[shift(a,-flash,0),shift(a,-.54,-.67),shift(a,.35,-1.4*flash),
        shift(a,.5,-.52),shift(a,flash,0),shift(a,.4,.43),shift(a,.16,flash),shift(a,-.6,.4)]);
    }
    c.restore();
  }

  // Chips are thin wedge cuts tumbling on short parabolas. Each flight
  // ends at the street and leaves the next site free to take the light.
  function flake(c,p,size,a){
    const x=size*cos(a),y=size*sin(a),m=shift(p,-.6*x,-.6*y),tip=shift(p,x,y);
    face(c,'#54bdf2da',[m,shift(p,-.48*y,.48*x),tip,shift(p,.35*y,-.35*x)]);
    face(c,'#efffff',[m,shift(p,.35*y,-.35*x),tip]);
  }
  function splinter(c,site,front){
    const {i,z,age,point}=site;
    if(age<0||age>43)return;
    for(let j=0;j<13;j++){
      const seed=i*39+j*17;
      const peel=j>4;
      const t=age-(peel?z.until-z.at+10+seed%5:seed%3);
      const span=peel?12+seed%8:8+seed%6;
      if(t<0 || t>=span || (j%3===0)!==front)continue;
      const a=seed*2.36,u=t/span;
      const h=peel?fans[i][0][2]*(.25+.45*(j%4)/3):0;
      const height=(1-u)*h+4*u*(1-u)*(4+seed%10);
      const along=peel?fans[i][0][3]*.58:0;
      const d=(.14+u)*z.reach;
      const pos=shift(point(along+d*cos(a),d*sin(a)),0,-height);
      c.save();c.globalAlpha*=(1-ease(u,.47,1))*(peel?.9:.84);
      flake(c,pos,(peel?1.6:1.2)+.3*(seed%5),a+u*4);
      c.restore();
    }
  }

  // Only a resolved actor gets a burst at the feet. The outer fragments
  // fly from the original contact, never from an actor's later position.
  function impact(c,f,front){
    const {t,q,s}=f;
    const hits=q.live?q.hits??[]:[{x:458,y:232,z:0,at:mark.at,targetId:s.targets[0]?.id}];
    for(const hit of hits){
      const age=t-hit.at;
      if(age<0 || age>=21 || !s.targets.some(a=>a.id===hit.targetId && !a.tags?.['tag:invulnerable']))continue;
      const o=[hit.x,hit.y-(hit.z??0)],k=1-ease(age,5,21);
      c.save();c.globalAlpha*=k;
      if(!front)glow(c,shift(o,0,-6),21,'#c2ffffbe');
      else {
        const u=1-(1-clamp((age+1)/9))**2;
        const base=shift(o,0,-2);
        for(let i=0;i<9;i++){
          const a=-PI*(.09+i*.102),d=6+i*7%13;
          const x=d*u*cos(a),y=d*u*sin(a);
          const pos=shift(base,x,y+age*age*.03);
          if(age<8)face(c,'#d5ffffcf',[shift(base,x*.16+1,1),pos,shift(base,x*.15-1,-1)]);
          flake(c,pos,1.35+i%3*.62,a+.17*age);
        }
        if(age<=9)edge(c,'#f3ffff',1.4,shift(base,-7,-5),shift(base,-2,-3),shift(base,2,-5),shift(base,8,-4));
      }
      c.restore();
    }
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.idle || q.guard || q.live && !q.committed || q.t<=0 || q.t>=end)return;
    const f=field(p,s);
    c.save();
    try{
      if(on('rime-scoop'))scoop(c,f,front);
      if(!front && on('rime-skin'))for(const site of f.sites)skin(c,site);
      if(!front && on('rime-flow'))current(c,f);
      const main=on('rime-crown'),shine=on('rime-light');
      if(main||shine){
        const shards=[];
        for(const site of f.sites)for(const [j,spec] of fans[site.i].entries()){
          const g=prism(f,site,spec,j);
          if(g && g.front===front)shards.push(g);
        }
        shards.sort((a,b)=>a.depth-b.depth);
        for(const g of shards){
          if(main)crystal(c,g);
          if(shine)glint(c,g);
        }
      }
      if(on('rime-fall'))for(const site of f.sites)splinter(c,site,front);
      if(on('rime-hit'))impact(c,f,front);
    } finally {c.restore();}
  }

  (A.arts??={})[id]={
    id,title,tier,element,kind:'single',source:'Arena/samples/rime.js',ready:1798404000007,
    inputSources:[{key:1,single:id,tier,detail:'压低手掌，向身前送出一道贴地结冰的浅流'}],
    idea:'脚边几处水洼被手掌带成一股浅流。水头贴地窜出，身后一簇簇冰棱斜着长起，截住迎面冲来的脚步。冰尖裂落，薄水渗回街面。',
    scale:'水系三阶 · 冰。引潮把人冲远，这一招让前方一线的对手短暂后仰，留在近处方便追击。水流离手就能撤步，每人只受一次冲击。',
    poseNote:'按下时定向，松开方向就朝面前出手。沉腰拧肩，后手贴着脚边的水洼向前一抹，前脚踩稳，掌缘翻起送水。收掌时已经能转身。',
    plan,study,poses,react,draw,drawLive:draw,
    layers:[
      {id:'rime-crown',name:'冰棱错生',at:peak},
      {id:'rime-scoop',name:'掠掌聚水',at:14},
      {id:'rime-flow',name:'贴地奔流',at:32},
      {id:'rime-skin',name:'薄冰生纹',at:42},
      {id:'rime-light',name:'棱面流光',at:43},
      {id:'rime-hit',name:'触足迸晶',at:40},
      {id:'rime-fall',name:'碎冰回落',at:66}
    ]
  };
})();
