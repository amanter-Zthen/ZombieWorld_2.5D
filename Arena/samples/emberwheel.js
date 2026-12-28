// E-04 K4 · PR 5 cfa041ef, raise a wheel, draw in a pocket of enemies,
// then throw them apart. A single manual press commits the bound and cast.
// BODY-001 carries the weight in the high right hand. The front knee rises
// against it. Airborne fire folds inward. Only the cast leaves a wake.
// Viewing references only, no external assets or runtime dependencies.
// Blizzard, Meteor / Molten Impact · a single falling mass and its impact
// https://eu.diablo3.blizzard.com/en-us/class/wizard/active/meteor
// Daniélle Viljoen, §§3–5 · negative space, curling tips and inner flow
// https://www.vfxapprentice.com/blog/how-to-draw-stylized-fire-flames
(() => {
  'use strict';
  const A=globalThis.Arena, F=A.fire;
  const {min,max,sin,cos,hypot,PI}=Math, turn=2*PI;
  const unit=x=>min(1,max(0,x)), mix=(a,b,u)=>a+(b-a)*u;
  function ramp(x,a,b){const v=unit((x-a)/(b-a));return v*v*(3-2*v);}
  const gate=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
  const id='emberwheel',title='赤焰坠轮';
  const takeoff=12,lift=30,apex=34,cast=37,snap=46,lag=4,land=56,hit=60,free=61,end=156;
  const gather={from:lift,radius:78,speed:1.65};
  const zone={shape:'disc',group:1,anchor:0,along:84,side:0,reach:49,at:hit,until:hit};
  const plan={id,tier:4,element:'E-04',delivery:'strike',path:[id],aim:'manual',
    commit:lift,contact:{at:hit,strike:'slam',zones:[zone],cover:'solid'},
    release:free,tail:end,stops:[],focusAfter:null};
  const study={
    inputs:[[1,title,0]],join:lift,contact:hit,peak:hit+2,hold:3,fade:hit+13,recoverAt:free,end,
    strike:'slam',tint:'#ffad2e',response:{push:74,span:32,lift:27,hang:39},gather,dust:[],
    beats:[[0,'沉肩蓄势'],[7,'八方拢焰'],[takeoff,'蹬地前跃'],[21,'提膝扬臂'],[lift,'旋焰聚敌'],
      [apex,'仰身托轮'],[cast,'转肩领投'],[snap,'甩掌掷出'],[snap+lag,'火轮追出'],[land,'屈膝落地'],
      [hit,'坠轮震散'],[free,'卸力'],[72,'碎火飞溅'],[89,'流火铺开'],[116,'浮焰卷散'],[141,'余烬冷却'],[end,'归静']],
    // The rear foot pushes for six ticks. Carry .6 px/tick through the
    // arc, then brake over the planted front foot during compression.
    x:[[0,371],[6,371],[takeoff,372.8,.6],[land,399.2,.6],[hit,400.4],[end,400.4]],
    // First height and derivative of the 44-tick parabola at t = 13.
    z:[[0,0],[takeoff,0],[13,86/55,84/55],[apex,17.6],[55,86/55,-84/55],[land,0],[end,0]]
  };

  // The M-0012 strike clock drives contact only. This authored hop has
  // its own height and landing, leaving the M-0009 jump slot independent.
  // Jason Martinsen, takeoff and lead-leg compression
  // https://www.animationmentor.com/blog/tutorial-animate-a-jump-and-land/
  // Cock the throwing shoulder with the opposite knee. The free arm
  // sights the throw, then pulls back as the throwing arm whips across.
  function poses({ready,key}){
    return [
      ready(0),
      key(6,[.7,-2.3,11.2],[.48,.1,.69,.41,-1],[10,-3,12],[-6,14,20],[5,-6,1],[-5,6,1]),
      key(9,[.9,-1.3,10.7],[.58,.15,.94,.54,-2],[9,-8,12],[-3,17,21],[5,-6.45,1],[-5,6.2,2.2]),
      key(takeoff,[.7,1.4,16.3],[.34,.08,1.01,.48,-1],[7,-12,22],[-5,15,28],[5,-7.8,1],[-5,8.5,6]),
      key(16,[.3,1.5,18.4],[.08,.01,.85,.39,.4],[7,-16,29],[-5,15,30],[5,-9.8,2.3],[-6,9.8,9]),
      key(21,[0,.9,18.9],[-.19,-.02,.74,.28,1,1],[5,-17,37],[-7,16,28],[6,-11,3],[-6,9,11]),
      key(27,[0,1.2,19.1],[-.39,-.08,.73,.18,2,1],[4,-17,43],[-9,15,27],[6,-12,3.5],[-6,7,13]),
      key(apex,[0,1.5,19.4],[-.48,-.12,.82,.09,2,1],[3,-17,44],[-10,14,27],[6,-12.8,3.9],[-6,6,13.5]),
      key(cast,[0,1.7,19.2],[-.47,-.13,.8,-.03,2,.7],[3,-17,44],[-10,15,27],[6,-13,4.1],[-6,6.5,13]),
      key(40,[0,2,18.7],[-.27,-.11,.54,-.18,1.8,.3],[2,-9,47],[-11,13,26],[6,-13,4.5],[-6,8,12]),
      key(43,[-.5,2.3,18.3],[.08,-.13,-.11,-.32,1],[1,9,46],[-13,6,22],[7,-13,4],[-6,10,10]),
      key(snap,[-.7,2.6,17.9],[.47,-.12,-.79,-.46,-1],[4,24,32],[-12,-3,20],[7,-13,5],[-5,12,8]),
      key(49,[-.7,3.4,16.8],[.74,-.08,-.99,-.53,-1.7],[2,27,20],[-10,-8,20],[7,-13,6],[-6,13,5]),
      key(53,[-.5,3.1,15.6],[.83,-.02,-1.05,-.49,-2],[-1,24,11],[-9,-9,22],[7,-13.5,6],[-5,13.6,3]),
      key(land,[-.4,2.8,13.7],[.81,.04,-.91,-.37,-2],[-2,20,8],[-9,-9,23],[7,-12.6,4.5],[-5,13.2,1]),
      key(58,[-.4,2.6,10.7],[.85,.06,-.79,-.32,-2],[0,17,6.5],[-9,-8,23],[7,-11.3,1.6],[-5,12.3,1]),
      key(hit,[-.4,2.2,9.5],[.83,.08,-.66,-.27,-2],[1,15,6],[-9,-7,23],[7,-11,1],[-5,12,1]),
      key(65,[0,1,11.6],[.58,.09,-.33,-.14,-1.2],[6,11,9],[-11,-3,19],[7,-11,1],[-5,12,1]),
      key(72,[0,.6,14.3],[.23,.05,.25,.13,-.7],[10,4,15],[-8,9,21],[6,-7,3],[-5,12,1]),
      key(78,[0,0,16],[.1,0,.29,.23],[9,3,18],[-7,12,24],[5,-6,1],[-5,8,3]),
      ready(82)
    ];
  }

  // The same anchor, heading and solid-cover test as the live gathering
  // disc. Each old hand is solved on its own collision-corrected root.
  function stage(p,s){
    const q=s.sequence,t=q.t,space=A.direction.space(p,q),root=space.root(zone.anchor);
    const {dx=1,dy=0}=q,face=dx<0?-1:1;
    const mark={x:root.x+zone.along*dx,y:root.y+zone.along*dy};
    const trace=(a,b)=>q.live && s.map && A.street.trace(s,a,b,plan.contact);
    const wall=trace(root,mark);
    const spot=wall?{x:wall.x-.5*dx,y:wall.y-.5*dy}:mark;
    const arms=new Map(),wheels=new Map();
    function rig(k){
      if(!arms.has(k)){
        const pos=k===t?p:A.projected(space.root(k));
        arms.set(k,A.performance.joints(pos,{...q,t:k}));
      }
      return arms.get(k);
    }
    // The bright lower lip rests on the casting hand during the rise.
    // At the snap the arm overtakes the load. Follow the same grip four
    // ticks behind, then let the entire mass accelerate to the locked point.
    function wheel(k){
      if(wheels.has(k))return wheels.get(k);
      const at=min(snap,k-lag*ramp(k,cast,cast+6));
      const hand=rig(at).rh,open=ramp(at,9,apex);
      const u=unit((k-snap-lag)/(hit-snap-lag));
      const size=4+30*open+2*ramp(k,apex,snap);
      const r0=min(size,max(4,(hand.y-3)*.46));
      const h0=r0*(.57+.19*open+.13*ramp(at,43,snap));
      const ox=hand.x-(.26-.24*ramp(at,cast,snap))*dx*r0;
      const oy=hand.y-h0;
      const travel=u*(.73+.27*u);
      const x=mix(ox,spot.x,travel);
      // Separate depth travel from the fall, including northbound throws.
      const floor=space.root(at).y,low=wall?5:min(31,spot.y*.42);
      const y=mix(floor,spot.y,travel)+mix(oy-floor,-low,u*(.48+.52*u*u))-2*sin(PI*u);
      const r=min(mix(r0,low,ramp(u,.66,1)),max(4,y*.76));
      const w={x,y,r,hand,at,spin:.064*k+.00144*k*k};
      wheels.set(k,w);
      return w;
    }
    // Send the foot of each flame only as far as the terrain allows.
    // The tip is free to rise above that point in projection.
    function length(x,y,r){
      const block=trace(spot,{x:spot.x+x*r,y:spot.y+y*r});
      return block?max(0,block.distance-2):r;
    }
    return {q,t,a:t-hit,rig,wheel,spot,wall,dx,dy,face,length};
  }

  // Thin creases in the rotating core. Fit a smooth quadratic on each
  // side of the sampled centerline. A central tangent stays stable when
  // the flow turns sharply, even at the little tips.
  function contour(c,points){
    for(let i=1;i+1<points.length;i++){
      const [x,y]=points[i],[u,v]=points[i+1];
      c.quadraticCurveTo(x,y,(x+u)*.5,(y+v)*.5);
    }
    const [x,y]=points.at(-1);
    c.quadraticCurveTo(x,y,x,y);
  }
  function filament(c,at,width,color,alpha){
    if(alpha<=.01 || width<.1)return;
    const path=Array.from({length:15},(_,i)=>at(i/14));
    c.globalAlpha=unit(alpha);c.strokeStyle=color;c.lineWidth=width;
    c.beginPath();c.moveTo(...path[0]);contour(c,path);c.stroke();
  }
  function fold(c,at,width,color,alpha){
    if(alpha<=.01 || width<.12)return;
    const path=Array.from({length:17},(_,i)=>at(i/16));
    const left=[path[0]],right=[path[0]];
    for(let i=1;i<16;i++){
      const [x,y]=path[i],dx=path[i+1][0]-path[i-1][0],dy=path[i+1][1]-path[i-1][1];
      const u=i/16,r=width*sin(PI*u)**.72*(1-.53*u)/max(.3,hypot(dx,dy));
      left.push([x-dy*r,y+dx*r]);right.push([x+dy*r,y-dx*r]);
    }
    left.push(path[16]);right.push(path[16]);
    c.fillStyle=color;c.globalAlpha=unit(alpha);
    c.beginPath();c.moveTo(...path[0]);contour(c,left);
    right.reverse();
    contour(c,right);c.closePath();c.fill();
  }

  // From the rounded head of a burning parcel to its swept, pointed tip.
  // Each side uses two native cubics with a common tangent at the belly.
  // Cut the hotter inner curves short along the same spine. A wide outside
  // turn and a little hot cut on its inside read at street size.
  function tongue(c,x,y,tx,ty,r,bend,hook,alpha,heat=1){
    const dx=tx-x,dy=ty-y,d=hypot(dx,dy);
    if(d<1.2 || r<.19 || alpha<.02)return;
    const nx=-dy/d,ny=dx/d;
    // A shrinking flame also loses lateral displacement. Otherwise its
    // shoulders cross as the tip reaches the root.
    bend=.34*d*Math.tanh(bend/(.34*d));
    hook=.33*d*Math.tanh(hook/(.33*d));
    const w=min(r,d*.28),tilt=.32*(hook-bend);
    const px=(u,v)=>x+dx*u+nx*v,py=(u,v)=>y+dy*u+ny*v;
    // The end of each inner fold lies on the curved outer spine.
    function inner(size,length,side,color,k){
      if(k<.015 || size*w<.13)return;
      const h=w*size,m=bend+side*w;
      const s=length,a=1-s;
      const u=.4*a*a*a+1.74*a*a*s+2.28*a*s*s+s*s*s;
      const v=bend*a*a*a+3*s*a*((bend+tilt)*a+hook*s);
      const tail=.4+.36*s;
      const turn=bend+tilt*(2*a*s)+s*s*(hook-bend);
      const left=m-h*.77,right=m+h*.77;
      c.globalAlpha=unit(k);c.fillStyle=color;c.beginPath();
      c.moveTo(px(0,0),py(0,0));
      c.bezierCurveTo(px(-.02,-1.31*h),py(-.02,-1.31*h),
        px(.22,left-tilt-.18*h),py(.22,left-tilt-.18*h),px(.4,left),py(.4,left));
      c.bezierCurveTo(px(.4+.18*s,left+(tilt+.18*h)*s),py(.4+.18*s,left+(tilt+.18*h)*s),
        px(tail,turn-.32*h),py(tail,turn-.32*h),px(u,v),py(u,v));
      c.bezierCurveTo(px(tail,turn+.32*h),py(tail,turn+.32*h),
        px(.4+.18*s,right+(tilt-.18*h)*s),py(.4+.18*s,right+(tilt-.18*h)*s),px(.4,right),py(.4,right));
      c.bezierCurveTo(px(.22,right-tilt+.18*h),py(.22,right-tilt+.18*h),
        px(-.02,1.31*h),py(-.02,1.31*h),x,y);
      c.closePath();c.fill();
    }
    const lip=bend<0?.13:-.13;
    inner(1.12,1,0,'#831c19',alpha*.84);
    inner(.98,.96,0,'#ef410a',alpha);
    inner(.79,.83,lip*.5,'#ff8712',alpha*(.46+.54*heat));
    inner(.53,.68,lip,'#ffcb32',alpha*heat);
    inner(.23,.44,lip,'#fff7ac',alpha*heat);
  }

  // A small coal has one curved tail. Its bright blunt end leads the flow.
  function thread(c,x,y,tx,ty,r,bend,color,alpha){
    const dx=tx-x,dy=ty-y,d=hypot(dx,dy);
    if(d<.65 || alpha<=.01 || r<.12)return;
    bend=.34*d*Math.tanh(bend/(.34*d));
    const nx=-dy/d,ny=dx/d,m=x+dx*.56+nx*bend,n=y+dy*.56+ny*bend;
    c.globalAlpha=unit(alpha);c.fillStyle=color;c.beginPath();c.moveTo(x,y);
    c.bezierCurveTo(x-nx*r,y-ny*r,m-nx*r*.71,n-ny*r*.71,tx,ty);
    c.bezierCurveTo(m+nx*r*.71,n+ny*r*.71,x+nx*r,y+ny*r,x,y);
    c.closePath();c.fill();
  }
  // The charge grows at the hand. Unequal arcs arrive from the whole
  // sky. Each packet keeps its own birth radius, speed and turn. Its
  // cool end follows the path the hot head just swept through.
  function kindle(c,S){
    const {t,wheel,face}=S;
    const power=gate(t,5,15,28,39);
    if(!power)return;
    const w=wheel(t);
    c.save();
    for(let i=0;i<59;i++){
      const major=i<10,small=i>=22;
      const seed=71+173*i,f=F.hash(seed),g=F.hash(seed+27);
      const life=(major?19:small?10:14)+7*f;
      const pair=71+173*(i%5);
      const delay=major?F.hash(pair+88)+.13*g:F.hash(seed+88);
      const beat=(t-5)/life+delay,lap=Math.floor(beat),age=beat-lap;
      const k=power*gate(age,0,.18,.82,1);
      if(k<.015)continue;
      // Loose opposing pairs keep the lift balanced while the individual
      // flames arrive at different speeds.
      const a=major?(i%5)*1.86+(i<5?0:PI)+lap*.77+.37*g:
        i*2.4+lap*1.74+.44*g;
      const reach=(72+44*f)*(.79+.21*ramp(t-age*life,4,16));
      const spin=.7+.77*g;
      const at=v=>{
        const advance=v*(.38+.62*v),r=mix(reach,w.r*.41,advance);
        const angle=a+spin*advance;
        return [w.x+face*cos(angle)*r,w.y+min(.81,w.y*.78/reach)*r*sin(angle)];
      };
      const [x,y]=at(age),[tx,ty]=at(age*(small?.81:major?.26:.44));
      const d=hypot(tx-x,ty-y);
      const phase=seed+t*.24;
      const curve=face*d*(.095+.11*age+.048*sin(phase));
      const width=(major?4.4+4.7*g:small?.94+f:2.3+1.7*g)*(.72+.28*k);
      if(!small && age>.24){
        // Draw the thinner, leading stream first. As the packet closes
        // on the rim, its hot head overtakes and hides the connection.
        const [u,v]=at(1);
        const pull=k*gate(age,.24,.52,.82,1)*ramp(t,9,16);
        const span=hypot(tx-u,ty-v);
        const turn=face*span*.28;
        tongue(c,u,v,x,y,width*.52,curve*.7,turn*.53,pull*.88);
        thread(c,u,v,tx,ty,width*.3,turn,'#ffce43',pull*.9);
      }
      if(small){
        thread(c,x,y,tx,ty,width,curve,g>.49?'#ffc23b':'#ff7921',k);
        thread(c,x,y,mix(x,tx,.44),mix(y,ty,.44),width*.65,curve*.15,'#fff5b1',k);
        continue;
      }
      c.globalAlpha=1;
      if(major)F.light(c,x,y,23,21,k*.43);
      const hook=face*d*(.16*sin(phase*.68)+.08*cos(t*.17+i));
      tongue(c,x,y,tx,ty,width,curve,hook,k);
      if(major){
        // A shorter flame peels from one edge and folds back into the rim.
        const [a,b]=at(age*.56);
        const side=face*(i%2?1:-1),turn=side*(.08+.14*g);
        const u=a-(ty-y)*turn,v=b+(tx-x)*turn;
        tongue(c,x,y,u,v,width*.46,curve*.55,hook*.65,k*.92);
        thread(c,x,y,tx-(ty-y)*.18*side,ty+(tx-x)*.18*side,
          1.5,curve*.9,'#ffbf35',k*.96);
      }
    }
    c.restore();
  }
  // The same handful of fire follows the actual cap throughout the lift.
  // A diminishing strip between palm and lower lip makes its inertia visible.
  function grip(c,S,front){
    const {t,rig,wheel,q,face}=S;
    if(q.detached || t<5 || t>=54)return;
    const {rh,head}=rig(t),w=wheel(t);
    if(!front){
      const span=gate(t,cast,cast+4,snap,52);
      if(span){
        for(let i=-1;i<=1;i++){
          F.tongue(u=>[mix(rh.x,w.hand.x,u)+i*face*sin(u*PI)*4,
            mix(rh.y,w.hand.y,u)-sin(u*PI)*(6+2*i)],
            {width:u=>span*(2.5+1.75*sin(PI*u)),temp:1.26,cool:.62,burnt:u=>.66*u+.17*i});
        }
      }
      F.lick(k=>{
        const p=rig(k).rh;
        return {x:p.x,y:p.y,vx:-.7*face,vy:-.44,rag:.2,k:gate(k,5,12,44,49)};
      },t,{from:5,to:49,seed:19,beat:10,life:13,rise:.98,hook:4,sway:2,size:5.3,tear:.13});
    }else{
      const heat=gate(t,5,12,snap,51);
      F.tongue(u=>[rh.x+face*(3*sin(u*4.6)-u),rh.y-8*u],
        {n:8,width:u=>heat*3.3*(1-u)**.58,temp:1.34,cool:.76,rim:.4});
    }
    F.flame(c,t,{rough:.68,clear:front?[[head.x,head.y,7,7,1]]:[]});
  }

  // Keep the mass round during the throw. Successive folds run through a
  // slower silhouette. They braid inward at the eye and tear off outside.
  // Kazunori Ozawa, rolling fire and the travel of hot interior shapes
  // https://genkosha.pictures/movie/19091027631
  function crown(c,S){
    const {t,face,wheel}=S;
    const heat=gate(t,7,15,hit-1,hit);
    if(!heat)return;
    const {x,y,r,spin}=wheel(t),size=r/34;
    const point=(angle,d)=>[x+face*r*d*cos(angle),y+r*d*sin(angle)];
    // The dense underside rolls more slowly than the white-hot leading folds.
    F.strand(u=>point(spin*.8+u*5.8,.43*u),{t,seed:142,
      width:u=>size*(11+3*u),temp:u=>.73+.22*u,density:.79,pulse:.3,power:heat});
    for(let i=0;i<3;i++){
      const a=spin*.67+2.09*i;
      F.strand(u=>point(a-2.9*u,.61+.19*sin(3.4*u)+.06*sin(8*u-t*.24)),{
        t,seed:i*35+871,density:.86,power:heat,pulse:.27,flow:-.24,
        width:u=>size*(14+4*sin(5*u+i)),temp:u=>1.01-.56*u+.09*sin(11*u+.2*t)});
    }
    F.paint(c,t,{alpha:heat,bite:.54,hollow:.59,tongue:3*size,lick:2*size,cut:.22,shade:.1});
    const seams=[];
    const angles=[0,1.59,3.65,4.82,turn];
    for(let i=0;i<4;i++){
      const seed=i*179+17,phase=F.wave(t*.086,seed),span=angles[i+1]-angles[i];
      const a=spin+angles[i]+.1*sin(.24*t+i*1.5);
      const edge=(u,bias=0)=>{
        const lift=ramp(u,.52,1),angle=a-span*(1.36*u-.063*sin(turn*u));
        const d=.69+.2*sin(3.1*u)+lift*(.2+.13*phase)+bias+.042*sin(11*u+i*1.7+.3*t);
        const p=point(angle,d);
        p[1]-=size*lift*(2+3.5*phase);
        return p;
      };
      const fat=heat*size*(8.1+3*phase+1.5*sin(i*4));
      F.tongue(u=>edge(u),{n:25,
        width:u=>fat*(1-u**2.4)**.74*(.93+.14*sin(12*u+.28*t+i)),
        burnt:u=>.21+.83*u+.13*sin(10*u+.28*t+i),temp:1.18,rim:.52,cool:.86});
      F.tongue(u=>edge(.94*u,-.072),{n:19,
        width:u=>fat*.54*(1-u**2)**.9,burnt:u=>.62*u+.13*sin(9*u+.35*t),temp:1.24,cool:.82,rim:.34});
      // The undercut runs into a bright curl, leaving a moving dark notch.
      const curl=u=>point(a-.31-2.26*u,.78-.61*u-.055*sin(u*9+i+.3*t));
      if(i!==2)F.tongue(curl,{n:18,width:u=>fat*.63*(1-u)**.68,
        burnt:u=>.03+.88*u,temp:1.22,rim:.38});
      const peel=gate(t,42,50,54,60)*phase;
      if(peel>.03){
        F.tongue(u=>point(a-.37-u*(.63+.24*phase),.89+.39*u-.07*sin(turn*u)),{
          n:13,width:u=>6.2*peel*size*(1-u)**.64,temp:1.15,cool:.82,rim:.44});
      }
      seams.push([u=>edge(.12+.64*u,-.067),1.4*size,'#fff9c0',.93],
        [u=>edge(.34+.41*u,.096),size,'#ffcf3e',.88],
        [u=>point(a-.96-.85*u,1.01+.16*u+.05*sin(4*u+.22*t)),.81*size,'#ffc430',.91]);
    }
    F.flame(c,t,{rough:.76,alpha:heat});
    c.save();
    for(const [at,width,color,alpha] of seams)filament(c,at,width,color,alpha*heat);
    for(let i=0;i<13;i++){
      const seed=F.hash(i*87+76),a=spin*.96+i*2.4,span=1.3+.76*seed;
      const d=.62+.33*seed;
      const hook=(u,bias)=>point(a-u*span,d+bias+.072*sin(6*u+2*i+.2*t)+u*u*(i%2?.3:-.35));
      fold(c,u=>hook(u,.018),size*2.15,'#b42e0c',heat*.54);
      fold(c,u=>hook(u,-.028),size*1.7,'#ffa518',heat*.94);
      fold(c,u=>hook(u*.85,-.059),size*1.12,'#fffab5',heat);
    }
    c.restore();
  }

  // 1MAFX separates the core, trails and impact in Fire Projectile VFX.
  // https://www.1mafx.com/blog/fire-projectile-vfx-breakdown
  // Read the projected flight, including the wrist's turn and the dive.
  // No travel means no wake. Earlier centers bend the tail, while its hot
  // roots always stay on the rear hemisphere of the current wheel.
  function wake(c,S){
    const {t,wheel,face}=S,k=min(hit,t);
    const heat=gate(t,42,48,hit-1,hit+4);
    if(!heat)return;
    const w=wheel(k),previous=wheel(k-1);
    const speed=hypot(w.x-previous.x,w.y-previous.y);
    if(speed<.01)return;
    const tx=(w.x-previous.x)/speed,ty=(w.y-previous.y)/speed;
    const history=[{back:0,bend:0}];
    for(let i=1;i<=min(14,k-42);i++){
      const p=wheel(k-i),x=w.x-p.x,y=w.y-p.y;
      const back=x*tx+y*ty;
      if(back<=0)break;
      history.push({back,bend:ty*x-tx*y});
    }
    if(history.length<2)return;
    const length=history.length-1,tear=ramp(t,hit-1,hit+4);
    const strips=[],reach=[.61,.37,.78,.59,1,.87,.57,.81,.43,.65,.32];
    for(let i=0;i<11;i++){
      const seed=151*i+11,f=F.hash(seed),n=F.hash(seed+18);
      const spread=(i-5)*.176;
      const span=reach[i]+.107*sin(t*.33+seed);
      const lag=length*span;
      const phase=seed+.43*t,hot=.87+.37*n;
      const path=(u,bias=0)=>{
        const v=u*(1-.52*tear),index=min(length,v*lag);
        const pos=Math.floor(index),a=history[pos],b=history[min(pos+1,length)],h=index-pos;
        const edge=sin(u*PI),swirl=sin(9*u-phase)+.57*sin(17*u-phase*.75);
        const extra=(5+35*f)*ramp(speed,1,6)*span;
        const back=w.r*(.32+.19*(1-spread*spread)+.27*v)+mix(a.back,b.back,h)+extra*v;
        const bend=mix(a.bend,b.bend,h)*.59+face*(spread*w.r*(.92-.26*v)+
          (2+4*n)*edge*swirl+(9+13*f)*v*sin(phase*.52+i)+bias);
        const x=w.x-tx*back-ty*bend,y=w.y-ty*back+tx*bend;
        if(t<hit)return [x,y];
        // The root of the last gas collapses into the landing point.
        const crush=1-ramp(u,0,.8);
        return [mix(x,S.spot.x+12*spread*face,crush),mix(y,S.spot.y-6,crush)];
      };
      const width=(6.4+7.3*f)*(1-spread*spread*.57)*heat;
      F.strand(u=>path(u),{t,seed,density:.73,pulse:.33,flow:.17,power:heat,
        width:u=>width*(1-u**1.4)**.77,temp:u=>hot*(1-.81*u)+.12*sin(11*u-phase)});
      strips.push({path,width,f,n});
    }
    F.paint(c,t,{alpha:heat,bite:.46,hollow:.73,tongue:8,lick:4,
      flow:[-tx,-ty],rise:2.2,cut:.26});
    c.save();
    for(const {path,width,f,n} of strips){
      fold(c,u=>path(.95*u,1.3),width*.49,f>.5?'#df4710':'#9e1f13',heat*.87);
      fold(c,u=>path(.88*u),width*.32,'#ff8713',heat);
      fold(c,u=>path((.44+.37*n)*u,-1),width*(.15+.14*n),'#ffd339',heat);
      if(f>.48)fold(c,u=>path(.64*u,-1.4),width*.09,'#fffac2',heat);
      filament(c,u=>path(.31+.59*u,4.1*f+2),.45+.75*n,'#ffb52c',heat*.83);
    }
    for(let i=0;i<21;i++){
      const {path}=strips[i%11],n=F.hash(i*61+9),u=(t*.076+n)%1;
      const from=.29+.59*u,alpha=heat*sin(PI*u);
      const spread=(i%2?1:-1)*(6+12*F.hash(i*37));
      fold(c,v=>path(from+v*.11,spread),n*1.45+.47,i%3?'#ffe670':'#ef6318',alpha);
    }
    c.restore();
  }

  // Loose flakes and the affected actors' heel streaks suggest suction.
  // No edge, fill, or mark is drawn on the street.
  function intake(c,S){
    const {t,q,spot,length}=S,{x,y}=spot;
    if(t<gather.from || t>=hit)return;
    const power=gate(t,lift-1,lift+5,hit-7,hit);
    c.save();
    for(let i=0;i<12;i++){
      const f=F.hash(43*i+24),u=((t-lift)/(17+7*f)+F.hash(i*17+69))%1;
      const angle=i*2.4+.25*u,dx=cos(angle),dy=sin(angle);
      const d=length(dx,dy,(.54+.4*f)*gather.radius*(1-.34*max(0,dy)));
      if(d<9)continue;
      const run=d*(1-.91*u*u),w=sin(PI*u)*power;
      const xx=x+run*dx,yy=y+run*dy-4*u;
      filament(c,v=>[xx+v*dx*(4+6*u)-2*dy*v*v,yy+v*dy*(4+6*u)+2*dx*v*v],
        .75+f*.58,i%3?'#ffad47':'#ffdc82',.82*w);
    }
    for(const p of q.gather?.targets || []){
      const dx=p.x-x,dy=p.y-y,d=hypot(dx,dy);
      if(d<6)continue;
      const u=dx/d,v=dy/d;
      c.globalAlpha=power*(.41+.58*p.strength);c.strokeStyle='#ffe6a0';c.lineWidth=1.3;
      for(const side of [-1,1]){
        const px=p.x-6*side*v,py=p.y+6*side*u;
        c.beginPath();c.moveTo(px-4*u,py-4*v);
        c.quadraticCurveTo(px+6*u-side*v*3,py+6*v+side*u*3,px+u*16,py+v*16);c.stroke();
      }
    }
    c.restore();
  }

  // The descending mass flattens at the strike, then divides into
  // broad, rolling sheets. Only their tips lift off the clear ground.
  function burst(c,S,front){
    const {a,spot,face,length}=S;
    if(a>=24)return;
    const {x,y}=spot,reach=zone.reach;
    const crush=1-ramp(a,3,14),roll=ramp(a,0,10);
    c.save();
    if(!front && crush>0){
      // Close the space under the trailing fire as the wheel collapses.
      const w=S.wheel(hit),old=S.wheel(hit-4);
      const tx=mix(w.x,old.x,.68),ty=mix(w.y,old.y,.84);
      tongue(c,x,y,tx,ty,23*crush,-10*face,9*face,crush);
      tongue(c,x,y,x+face*(16+14*roll),y-54-11*roll,17*crush,9*face,-11*face,crush);
      tongue(c,x,y,x-face*(31+5*roll),y-42,14*crush,-7*face,12*face,crush);
    }
    for(let i=0;i<14;i++){
      const seed=51+137*i,f=F.hash(seed),h=F.hash(seed+37);
      const angle=turn*(i+.8*h)/14,dx=face*cos(angle),dy=sin(angle);
      if(front!==(dy>.54))continue;
      const life=13+11*f,age=unit(a/life);
      if(age>=1)continue;
      const dist=length(dx,dy,reach*(.66+.34*h));
      if(dist<3)continue;
      const drive=1-(1-age)**3,lift=sin(PI*age);
      const start=dist*(.06+.68*drive);
      const ox=x+dx*start,oy=y+dy*start*.5-2-age*11;
      const side=dx<0?-1:1;
      const span=dist*(.66+.33*drive),height=front?8+8*f:22+32*h;
      const tx=x+dx*span+side*(5+6*f)*lift,ty=y+dy*span*.54-height*(.34+.92*lift)-age*12;
      const heat=1-ramp(age,.18,.94),power=1-ramp(age,.48,1);
      const size=(front?7:12)*(.83+.48*f)*min(1,dist/19)*(1-age**1.8);
      const bow=side*height*(.16+.16*h)*(.52+lift);
      const hook=side*height*(.19*sin(4*age+seed)-.16);
      tongue(c,ox,oy,tx,ty,size,bow,hook,power,heat);
      tongue(c,ox,oy,mix(ox,tx,.81)-side*6*lift,ty+height*.29,
        size*.65,.38*bow,-hook,power*.94,heat);
    }
    // The pressure flash rolls out from underneath the incoming mass.
    // Break up the two low skirts with a much brighter moving core.
    if(crush>0){
      const y0=y+(front?2:-4);
      for(const side of [face,-face]){
        const run=length(side,0,reach);
        if(run<4)continue;
        const f=side===face,high=(front?9:22)*(f?1:.68);
        const y1=y0-high*roll;
        const size=crush*min(1,run/18)*(front?8:13);
        const x1=x+side*run;
        const q=high*(.54+.42*sin(a*.38+side));
        const path=u=>{
          const lift=u*u*(.63+roll),tip=sin(PI*u);
          return [mix(x,x1,u*.97)+side*q*tip*.42,
            mix(y0,y1,u)-lift*q+tip*(3+5*sin(5*u-a*.5+side))];
        };
        F.strand(path,{t:S.t,seed:f?39:63,density:.89,flow:.22,pulse:.48,
          width:u=>size*(1-u*u)**.73,temp:u=>1.32-.72*u});
        tongue(c,x,y0,x1,y1-q*.79,size*.8,side*9,side*12,crush);
        tongue(c,x+side*9,y0,x1-side*(f?9:14),y1-q*1.24,
          size*.5,side*13,-side*5,crush*.77);
      }
      if(!front){
        F.strand(u=>[x+8*face*sin(u*4-a*.2),y-45*u],{t:S.t,seed:85,
          density:1,pulse:.29,flow:.21,width:u=>21*crush*(1-u**1.7),temp:u=>1.44-.86*u});
      }
      c.globalAlpha=1;
      F.paint(c,S.t,{alpha:crush,bite:.46,hollow:.51,cut:.24,tongue:front?6:8,lick:3,rise:1.8});
    }
    c.restore();
  }
  // Only confirmed bodies are handed to this live pass. The dummy in
  // rehearsal has a scripted response, with no street hit or game state.
  function impact(c,S,s,front){
    const {a,t,spot,q}=S;
    if(a<0 || a>=24)return;
    for(const body of s.targets){
      const mark=q.live?q.hits?.find(h=>h.targetId===body.id && h.at===hit):body;
      if(!mark || body.tags?.['tag:invulnerable'])continue;
      const p=A.projected(body),len=hypot(mark.x-spot.x,mark.y-spot.y);
      const dx=len?(mark.x-spot.x)/len:S.dx,dy=len?(mark.y-spot.y)/len:S.dy;
      const k=1-ramp(a,4,24),x=p.x,y=p.y-p.z;
      if(front)F.tint(c,x,y-18,14,24,.66*k);
      for(let i=0;i<(front?2:4);i++){
        const off=front?(i?6:-6):(i-1.5)*4,flap=sin(.3*t+i*3.3);
        const span=front?9:19+6*flap;
        F.tongue(v=>[x+off-dx*(v*span+2)+flap*sin(v*7)*3,
          y-7-dy*v*span-v*(front?12:25)-a*.46],{n:10,
          width:v=>k*(front?2.3:5.8)*(1-v)**.73,
          burnt:v=>.14+.74*v+.48*(1-k),temp:1.17,cool:.84,rim:.42});
      }
    }
    F.flame(c,t,{rough:.88,alpha:1-ramp(a,8,24)});
  }

  // Sparks scatter ballistically from the single impact.
  // Obstructed throws shed only a few back-sparks.
  function fragments(c,S){
    const {a,spot,wall,dx,dy,length}=S;
    if(a<0 || a>=38)return;
    c.save();
    for(let i=0;i<(wall?17:47);i++){
      const f=F.hash(392*i+87),u=a/(13+25*f);
      if(u>=1)continue;
      const angle=turn*F.hash(17*i+99),speed=F.hash(439*i+9);
      const d=wall?9+15*speed:zone.reach*(.86+.55*speed);
      const vx=wall?-dx+.73*cos(angle):cos(angle),vy=wall?-dy+.73*sin(angle):sin(angle);
      const norm=hypot(vx,vy)||1;
      const len=length(vx/norm,vy/norm,d*norm)/norm;
      const run=len*(wall?u:(.22+.78*u**.62)),up=(wall?14:40)*(1+f)*4*u*(1-u);
      const x=spot.x+run*vx,y=spot.y+run*vy-up;
      c.globalAlpha=1-ramp(u,.35,1);
      c.strokeStyle=u<.2?'#fff6b7':u<.55?'#ffb235':'#d0461b';
      c.lineWidth=.68+1.3*speed;c.beginPath();c.moveTo(x,y);
      c.lineTo(x-vx*(5-4*u),y-vy*(5-4*u)+8*(1-2*u));c.stroke();
    }
    c.restore();
  }

  // After the one live impact, fragments carry hot gas out along the
  // street. The long and short runs are interleaved in depth. They have
  // no contact, target tint or extra pulse. A blocked ray lands early.
  // The K4 lightning's advance and staggered decay inform this timing.
  const spill=[
    // forward, lateral, flight, arc, flame height, cooling end
    [   8,   2, 7,14,52,77],[ -25, 15, 8,12,36,58],
    [  38, -23,12,22,51,65],[  47, 20,13,15,29,53],
    [ -38, -19,12,20,42,61],[  -5,-39,15,26,39,65],
    [  16,  32,17,23,27,66],[ -52, 28,16,17,26,55],
    [  73,  -6,17,18,51,78],[ -76,-33,20,27,35,68],
    [  67, -47,22,33,37,71],[  87, 34,22,19,31,79],
    [ -95,  12,24,21,23,69],[ -61, 49,23,30,19,69],
    [ 102, -22,24,33,34,77],[  49, 56,23,22,24,79],
    [ 114,  16,27,31,29,83],[-126,-13,29,28,28,78],
    [ -29, -43,26,29,28,72],[  27,-60,29,32,23,76],
    [ 131, -36,32,37,24,86],[ -98,-50,31,25,21,79],
    [ 143,   6,34,33,22,89],[-117, 34,33,28,17,84],
    [  -2,  10,14,26,39,65],[  27, 19,17,18,27,61]
  ];
  function scatter(c,S){
    const {t,a,spot,length,dx,dy}=S;
    if(a<1 || a>=end-hit)return;
    const pieces=[];
    for(const [i,[forward,side,flight,arc,height,finish]] of spill.entries()){
      const seed=41+109*i,f=F.hash(seed),h=F.hash(seed+17),start=Math.floor(1+4*f);
      // Rotate the spread in street space before testing each path.
      const x=forward*dx-side*dy,y=forward*dy+side*dx;
      const d=hypot(x,y),ux=x/d,uy=y/d;
      const limit=length(ux,uy,d),run=limit<d?max(0,limit-5):d,part=run/d;
      if(part<.29 || a<start)continue;
      const at=start+flight*(.34+.66*part),age=a-at;
      const life=(finish-at)*(.57+.43*part);
      if(age>=life+20)continue;
      const v=unit((a-start)/(at-start));
      const d0=min(run*.45,12);
      const pos=u=>{
        const q=unit(u),p=mix(d0,run,.86*q+.14*(1-(1-q)**3));
        return [spot.x+ux*p,spot.y+uy*p-arc*part*4*q*(1-q)-4*(1-q)];
      };
      const [px,py]=pos(v);
      const heat=gate(a,start,start+4,at+life*.39,at+life);
      const size=height*part*(.37+.63*heat);
      pieces.push({i,seed,f,h,ux,uy,age,life,v,pos,px,py,heat,size,at,start,run,part,height});
    }
    // Fresh fragments are bright and fast. Their dimmer fallout settles
    // low, with longer wisps spilling over the illuminated paving.
    pieces.sort((a,b)=>a.py-b.py);
    c.save();
    for(const p of pieces){
      const {px,py,heat,age,size}=p;
      if(!heat)continue;
      const r=age<0?13:14+size*.58;
      F.light(c,px,py-size*.14,r*1.54,r*1.07,heat*(age<0?.29:.54));
    }
    // Gas shed in flight coasts behind each coal. A common gust carries
    // the whole low bank. The hotter rolling edges are painted separately.
    for(const p of pieces){
      const {seed,f,ux,uy,life,pos,part,at,start,height}=p;
      const fuel=k=>{
        const u=unit((k-start)/(at-start)),[x,y]=pos(u);
        const strength=gate(k,start,start+6,at+7,at+life*.73);
        const spread=part<1?.29:1;
        return {x,y:y-1,vx:spread*(ux*2.9+.49*sin(k*.25+seed)),
          vy:spread*uy*.81-.37,k:part*strength};
      };
      F.stream(fuel,a,{seed,from:start,to:at+life*.73,
        step:1.1,size:3.3+.125*height,temp:.94,rise:.91+.51*f,inherit:.47,
        life:12+.21*height,density:.43,cool:.92,puff:.49,rate:.15,sway:4,spread:4});
    }
    F.paint(c,t,{alpha:.91*(1-ramp(a,59,88)),hollow:.7,bite:.51,
      rise:1.25,cut:.26,tongue:6,lick:3});
    // The hot front of a fragment is the head of its own flame. The
    // cooler side rolls over that same parabola and joins the updraft.
    for(const p of pieces){
      const {seed,f,h,ux,uy,age,v,pos,px,py,heat,part}=p;
      if(age<6){
        const span=v*(.51+.31*f)*(1-ramp(age,0,6));
        const [tx,ty]=pos(v-span),[mx,my]=pos(v-span*.5);
        const d=hypot(tx-px,ty-py)||1;
        const bend=((ty-py)*(px-mx)+(tx-px)*(my-py))/d;
        const width=(3.2+4.8*h)*part,roll=sin(seed-.22*a);
        const k=heat*(1-ramp(age,0,6));
        tongue(c,px,py,tx,ty,width,bend+.13*d*roll,bend-ux*d*.19,k);
        thread(c,px,py,tx+uy*3,ty-ux*5,1.2,bend*1.34,'#ffdf72',k);
      }
      if(p.run>45 && [9,11,13,16,17,20,22].includes(p.i))billow(c,S,p);
      else if(p.run>59)skim(c,S,p);
      if(age>=0)flare(c,p);
    }
    for(const p of pieces)fallout(c,p);
    c.restore();
  }

  // Several larger fragments shed a rolling sheet. Its broad low edge
  // advances with the coal. The bent tip lags, lifts and rolls back over it.
  function billow(c,S,p){
    const {spot,a}=S;
    const {seed,f,h,ux,uy,start,at,run,part,age,life}=p;
    const hot=1-ramp(age,8,life*.76);
    const power=gate(a,start+3,at+1,at+life*.29,at+life*.8)*part;
    if(power<.012)return;
    const drive=unit((a-start)/(at-start)),phase=a*.2+seed;
    const stage=ramp(age,-5,life*.74);
    const length=run*drive;
    const high=(26+34*h+11*f)*(.87+.13*sin(phase))*(.37+.63*drive);
    const side=ux<0?-1:1;
    for(let i=0;i<3;i++){
      const q=f+i*.29,wave=sin(.7*phase+4*q);
      const through=(.31+.32*stage+.16*i)*length;
      const x=spot.x+ux*through,y=spot.y+uy*through-16*stage;
      const rise=high*(.52+.24*i+.21*wave);
      const reach=(length-through)*(.78-.33*stage+.14*wave);
      const tx=x+ux*reach+side*rise*.19*sin(phase+i);
      const ty=y+uy*reach*.55-rise;
      const bend=side*rise*(.24+.15*cos(.78*phase+q));
      const turn=side*rise*(.15*sin(phase*.64+i)-.21);
      const width=(7.5+7*h+3.5*wave)*power;
      tongue(c,x,y,tx,ty,width,bend,turn,power,hot);
      tongue(c,x,y,tx+side*width*.58,ty+rise*.3,width*.54,
        bend+.36*width,turn*.56,power*.92,hot);
      thread(c,x,y,tx+side*width*.42,ty+rise*.18,
        width*.29,bend*.82,'#ffdf62',power*hot);
    }
  }

  // The heaviest coals brush the road along their own cover-tested ray.
  // The flame folds out to one side and curls back up as it slows.
  function skim(c,S,p){
    const {a,spot}=S;
    const {seed,f,h,ux,uy,start,at,run,part,age,life}=p;
    const time=at-start;
    const hot=1-ramp(age,5,life*.85),side=ux<0?-1:1;
    const sweep=gate(a,start+2,at+1,at+life*.41,at+life+5)*part;
    const lead=unit((a-start)/time),front=run*lead;
    if(sweep<=.01)return;
    const tail=max(0,front-run*(.19+.34*h)*sweep);
    const x=spot.x+ux*front,y=spot.y+uy*front;
    const tx=spot.x+ux*tail,ty=spot.y+uy*tail;
    const phase=a*.23+seed,lift=(11+9*f)*(1-hot);
    const roll=side*(2+5*sin(phase*.63))*sweep;
    tongue(c,x,y-lift,tx,ty-9-lift,(3+3*f)*sweep,roll,side*11,sweep,hot);


    // Lower rolling sheets appear progressively, then lose their roots.
    // Keep their heights, bends and lifetimes independent of the arc.
    for(let j=0;j<3;j++){
      const b=seed+j*71,g=F.hash(b),n=F.hash(7*b);
      const q=.18+.69*g,t=a-start-time*q;
      const k=gate(t,0,10,18+8*n,44+18*g)*part;
      if(k<=.01)continue;
      const peel=ramp(t,13,39+16*g),turn=t*.22+b;
      const x=spot.x+ux*q*run,y=spot.y+uy*q*run-peel*16;
      const size=(17+41*n*n)*k*(.85+.15*sin(turn));
      const push=(.39+.52*f)*(1-peel);
      const head=x+size*(ux*push+.19*sin(.74*turn));
      const top=y-size*(.68+.27*g)-peel*9;
      const bend=side*size*(.28+.21*sin(turn));
      const hook=-side*size*(.26+.14*cos(turn));
      const width=size*(.11+.088*h);
      tongue(c,x,y,head,top,width,bend,hook,k,1-peel);
      if(n>.45){
        tongue(c,x+ux*2,y,head-side*size*.19,top+size*.26,
          width*.61,bend*.47,hook*.65,k,1-peel);
        thread(c,x,y,head+side*size*.12,top+1,width*.22,
          bend*1.24,'#ffbf24',k*(1-peel));
      }
    }
  }

  // Fresh gas hugs the resting coal. Its belly rolls with the last of
  // the spray while the pointed tip rises against the outward motion.
  function flare(c,p){
    const {px,py,age,life,seed,ux,uy,f,h,size,heat}=p;
    const power=ramp(age,0,7)*heat;
    if(power<=.01)return;
    const fade=ramp(age,life*.21,life);
    const side=ux<0?-1:1,phase=seed+.24*age;
    const height=size*(.73+.24*sin(phase))*ramp(age,0,5);
    const width=height*(.18+.08*f);
    const ox=px,oy=py-17*fade;
    const x=ox+height*(ux*.51*(1-fade)+.2*sin(phase*.8));
    const y=oy-height+uy*height*.12;
    const bend=height*side*(.23+.19*sin(phase));
    const hook=-height*side*(.18+.18*cos(phase*.71));
    tongue(c,ox,oy,x,y,width,bend,hook,power,1-fade);
    if(h<.34)return;
    const reach=.55+.21*h;
    tongue(c,ox,oy,mix(ox,x,reach)+width*side,mix(oy,y,reach),
      width*.73,bend*.61,hook*.86,power,1-fade);
    thread(c,ox,oy,x-width*side,y+4,width*.16,bend*.8,'#ffbc28',power*(1-fade));
  }
  // Hot flecks continue upward as the sheets break. Each comes from a
  // real piece of the burst, then coasts on the detached cast's clock.
  function fallout(c,p){
    const {age,life,seed,px,py,ux,part}=p;
    if(age<0)return;
    for(let i=0;i<6;i++){
      const f=F.hash(seed+53*i),n=F.hash(seed+37*i);
      const q=age-f*(life*.61),u=q/(19+26*n);
      if(u<0 || u>=1)continue;
      const k=gate(u,0,.09,.48,1)*part*(1-ramp(age,life+3,life+13));
      const dist=ux*(5+17*f)*u+sin(4*u+seed)*(2+5*n)+n*10-5;
      const x=px+dist,y=py-(8+u*(26+30*f))*(.8+.2*n);
      c.strokeStyle=u<.24?'#ffe16b':u<.62?'#ff9822':'#c83415';
      c.globalAlpha=k;c.lineWidth=.55+1.12*n;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-ux*2,y+1.7+f*3);c.stroke();
    }
  }

  function light(c,S,front){
    const {a,t,q,spot,wall,rig,wheel}=S;
    if(t<6 || a>=21)return;
    const w=a<0?wheel(t):spot;
    const heat=ramp(t,6,31)*(1-ramp(a,0,wall?7:21));
    if(!front){
      F.light(c,w.x,w.y,wall?44:71,wall?39:68,.88*heat);
      if(!wall)F.light(c,spot.x,spot.y-7,86,60,heat*1.31*ramp(t,54,hit));
    }else if(!q.detached && t<=free){
      const {rh,lh,head,chest}=rig(t),xy=v=>[v.x,v.y];
      F.rim(c,[[xy(head),null,7],[xy(chest),xy(rh),3],[xy(chest),xy(lh),3]],w.x,w.y,heat,55);
    }
  }

  function draw(c,p,s,front,on){
    if(s.sequence.t<5 || s.sequence.t>=end)return;
    const S=stage(p,s),{a,wall}=S;
    c.save();
    if(on('wheel-light'))light(c,S,front);
    if(!front){
      if(!wall && on('wheel-in'))intake(c,S);
      if(on('wheel-sheet'))kindle(c,S);
      if(!wall && on('wheel-field'))scatter(c,S);
      if(a>=0 && !wall && on('wheel-wake'))wake(c,S);
    }else if(a<0 && (on('wheel-wake') || on('wheel-turn'))){
      // The airborne mass passes above the street props. Preserve the
      // casting silhouette in the foreground without redrawing BODY-001.
      c.save();
      if(!S.q.detached){
        const {head,chest,rh,lh,pelvis}=S.rig(S.t);
        const elbow=A.performance.grip(p,S.q).elbow;
        for(const [o,r] of [[head,7.6],[chest,7.8],[rh,3.6],[lh,3.5],[pelvis,6]]){
          c.beginPath();c.rect(0,0,800,450);c.moveTo(o.x+r,o.y);c.arc(o.x,o.y,r,0,turn);c.clip('evenodd');
        }
        for(const [p0,p1] of [[chest,elbow],[elbow,rh]]){
          const a=Math.atan2(p1.y-p0.y,p1.x-p0.x)+PI/2;
          c.beginPath();c.rect(0,0,800,450);
          c.moveTo(p0.x+3.6*cos(a),p0.y+3.6*sin(a));
          c.arc(p0.x,p0.y,3.6,a,a+PI);c.arc(p1.x,p1.y,3.6,a+PI,a+turn);
          c.closePath();c.clip('evenodd');
        }
      }
      if(on('wheel-wake'))wake(c,S);
      if(on('wheel-turn'))crown(c,S);
      c.restore();
    }
    if(on('wheel-hand'))grip(c,S,front);
    if(front && on('wheel-chips'))fragments(c,S);
    if(a>=0){
      if(!wall && on('wheel-out'))burst(c,S,front);
      if(!wall && on('wheel-hit'))impact(c,S,s,front);
    }
    c.restore();
  }

  A.arts.emberwheel={
    id,title,element:plan.element,tier:plan.tier,kind:'single',ready:1798403000012,
    source:'Arena/samples/emberwheel.js',plan,study,poses,draw,drawLive:draw,
    inputSources:[{key:1,single:id,tier:4,detail:'蹬地前跃，扬手凝轮，向前掷落。'}],
    idea:'提膝托掌，四面飞火聚成赤轮。甩臂掷出，拖着长焰砸向被卷拢的对手。坠地一震，碎火溅上长街。',
    scale:'四阶 · 一键定下落点，移动时朝前掷，站定时沿面朝方向掷。遇墙碎散，落地只震一次。散开的余火不再伤人。',
    poseNote:'后脚蹬地，提膝前跃。仰身托轮，拧腰甩掌，前脚着地屈膝接力，火轮砸落就能接招。',
    layers:[
      {id:'wheel-turn',name:'掌上赤轮',at:34},{id:'wheel-hand',name:'翻腕引火',at:44},
      {id:'wheel-sheet',name:'八方聚焰',at:27},{id:'wheel-in',name:'卷尘聚敌',at:47},
      {id:'wheel-wake',name:'坠轮拖焰',at:57},{id:'wheel-out',name:'破地迸火',at:65},
      {id:'wheel-hit',name:'着身迸焰',at:67},{id:'wheel-chips',name:'碎炭抛落',at:72},
      {id:'wheel-field',name:'余焰铺街',at:94},{id:'wheel-light',name:'焰光映身',at:36}
    ]
  };
})();
