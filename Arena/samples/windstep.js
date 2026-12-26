// E-06 · Two departures from the same physical jump. The standalone wash
// leaves under the sole. The second spring carries the wind to the kick.
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {PI,sin,cos,round}=Math, tau=2*PI;
  const unit=t=>Math.max(0,Math.min(1,t));
  const smooth=t=>{const u=unit(t);return u*u*(3-2*u);};
  const out=t=>1-(1-unit(t))**2;
  const seal=(t,a,b,c,d)=>smooth((t-a)/(b-a))*(1-smooth((t-c)/(d-c)));
  const sea='#086672bb',jade='#0ab39f',mint='#68ffcf',foam='#baffdf',ice='#f1fff5';
  const call=56,plant=66,launch=111,contact=125,breakAt=43,down=86,land=172;
  const hitX=454,street=232;
  const jump=A.motionById('motion.jump'),from=330;
  const endJump=jump.wind+jump.active,apex=jump.wind+jump.active/2;
  const stride=jump.distance/jump.active,jumpAt=t=>A.motionSample(jump,t);
  const dz=t=>4*jump.height*(1-2*(t-jump.wind)/jump.active)/jump.active;
  const at=from+jumpAt(plant).distance,high=jumpAt(plant).z,H=jumpAt(apex).z;
  const footX=at+7,footY=street-high+3,top=1.94*H;
  // The cubic with these exact endpoint velocities reproduces M-0009's
  // parabolic rise and descent, including its apex, before either wind exit.
  const jumpX=[[0,from],[jump.wind-1,from],[jump.wind,from,stride],[plant,at,stride],[plant+3,at+2,.25]];
  const jumpZ=[[0,0],[jump.wind,0,dz(jump.wind)],[plant,high,dz(plant)]];
  const steps=[[0,'屈膝起跳'],[6,'向前腾空'],[apex,'越过跳跃顶点'],[call,'风托脚底'],[plant,'脚掌压风']];
  const study={
    join:plant,contact,peak:145,end:254,hold:3,
    decisionSpan:[call,plant],focus:[call,58,64,plant,1],
    inputs:[[1,'跳跃',0],[2,'踏风',call],[3,'攻击',plant]],
    beats:[...steps,[70,'蹬风再起'],[86,'腾身转髋'],[98,'二次腾空顶点'],[104,'收膝聚风'],
      [launch,'斜下蹬踢'],[contact,'风刃触地'],[134,'旋风拔起'],[145,'借风翻身'],
      [162,'顺势分流'],[land,'折返落地'],[190,'余风送出'],[211,'人偶落地'],[254,'站定']],
    x:[...jumpX,[82,409,.47],[95,412],[105,406,-.78],[launch,400,-1.1],[118,381,-3.75],
      [126,357,-2.35],[141,336,-.76],[land,328,-.26],[179,326],[201,329],[254,329]],
    z:[...jumpZ,[69,high-1.4],[73,high+9,3.61],[98,top],[launch,top-5,-.55],
      [115,top-6.1,-.08],[121,top-6.7,-.15],[142,top*.81,-1.63],[171,3.62,-3.62],[land,0],[254,0]],
    response:{push:83,span:down,lift:46,hang:down},dust:[]
  };
  const single={
    join:plant,contact:78,peak:83,end:endJump+45,hold:2,focus:[52,56,63,69,.7],
    inputs:[[2,'踏风',0]],
    beats:[...steps,[70,'蹬风外送'],[78,'劲风掠身'],[88,'余风贴地'],[endJump,'屈膝落地'],[endJump+45,'站定']],
    x:[...jumpX,[79,405,.36],[endJump,409,.19],[endJump+7,410],[endJump+45,410]],
    z:[...jumpZ,[endJump,0,dz(endJump)],[endJump+1,0],[endJump+45,0]],
    response:{push:53,span:36,lift:8,hang:22},dust:[]
  };
  // Focus accumulation can leave a whole tick a few ulps short of landing.
  const elapsed=age=>Math.abs(age-round(age))<1e-7?round(age):age;
  function radial(t,base){
    const age=elapsed(t);
    const x=base.x-footX,y=base.y-street,r=Math.hypot(x,y)||1;
    const travel=45*out(age/21)+8*out(age/39);
    const u=unit(age/22);
    return {x:base.x+x/r*travel,y:base.y+y/r*travel,z:32*u*(1-u),
      flash:Math.max(0,17-2*age),stun:Math.max(0,22-age),recover:age<22?0:Math.max(0,34-age)};
  }

  // The dummy travels with the leaning updraft, then follows its leading edge.
  const bend=(age,q)=>q*(7+16*out(age/38)+5*sin(age*.125+q*2));
  function spin(t){
    const u=unit((t-3)/62);
    return 2*(tau*u-.32*sin(tau*u));
  }
  function react(age,base){
    const t=elapsed(age);
    const take=unit((t-breakAt)/(down-breakAt)),rise=out(t/34),turn=spin(t);
    const orbit=Math.min(t,breakAt);
    const axis=hitX+7*out(orbit/6)+rise*(bend(orbit,.63)+6*sin(spin(orbit)))+(base.x-hitX)*(1-rise);
    const x=axis+(526-axis)*take*(1.24-.24*take)+15*out((t-down)/26);
    const z=t<breakAt ? 46*rise+2*sin(turn)*rise*unit((breakAt-t)/8)
      : (1-take)*(46+35*take);
    return {x,z,roll:t<down?turn:0,control:t<breakAt?'旋风托起':null,
      flash:Math.max(0,18-t*1.72),stun:Math.max(0,down-t),recover:t<down?0:Math.max(0,down+15-t)};
  }

  // Carry the compression through the same passing key in both cuts.
  const stance=[0,[0,0,16.8],[.07,0,.22,.19],[8,4,20],[-6,10,24],[5,-6,1],[-5,6,1]];
  function stepPoses(t){
    return [
      [t-20,[1,0,16],[.08,.03,-.29,-.36,1],[9,13,31],[-7,-8,25],[6,-5,7],[-5,11,11]],
      [t-14,[0,0,16],[.07,.08,.23,.17,1],[8,3,32],[-8,7,32],[5,5,14],[-6,0,6]],
      [t-9,[0,1,15],[.26,.14,.82,.57],[8,-9,25],[-7,15,32],[5,13,10],[-6,-9,6]],
      [t-4,[1,2,16],[.34,.1,.86,.58,-1],[8,-11,22],[-7,15,29],[5,11.4,4],[-6,-13,7]],
      [t,[1,2,13],[.49,.13,.65,.47,-2],[9,-6,17],[-6,15,25],[5,7,1],[-6,-11,7]],
      [t+3,[1,2,10],[.64,.14,.54,.32,-2],[9,0,13],[-6,14,19],[5,5,1],[-6,-8,8]]
    ];
  }
  const leap=[stance,
    [4,[0,-2,10.5],[.6,.04,.22,.19,-2],[8,-7,14],[-6,2,19],[5,-6,1],[-5,6,1]],
    [8,[0,2,17.4],[.3,.03,-.04,.1,-1],[8,8,23],[-6,15,28],[5,-9,1],[-5,6,5]],
    [16,[-1,1,18],[.17,-.06,-.47,-.29],[7,15,32],[-7,-4,24],[5,-13,4],[-5,9,9]],
    [31,[0,1,16],[.22,-.04,-.74,-.51,-1],[6,15,33],[-8,-11,21],[6,-11,8],[-5,12,12]],
    ...stepPoses(plant)
  ];
  function releasePoses(){
    const t=plant,land=endJump;
    return [...leap,
      [t+7,[0,0,16.6],[.28,0,.06,.08],[10,8,26],[-9,12,29],[5,4,1],[-7,-10,11]],
      [t+13,[0,0,17.2],[-.14,-.12,-.69,-.42,2],[10,17,33],[-10,-12,26],[5,6,2],[-6,-11,9]],
      [t+17,[-1,1,16],[.09,.03,-.24,-.06,1],[9,8,33],[-6,-6,26],[5,9,5],[-5,-10,6]],
      [land-9,[0,1,16],[.15,.1,.55,.24],[7,-9,23],[-6,15,29],[5,12,4],[-5,-10,5]],
      [land,[0,0,15],[.28,.08,.52,.31],[8,-6,22],[-6,14,26],[5,9,1],[-5,-10,2]],
      [land+6,[0,1,9.3],[.68,.13,.32,.21,-2],[8,4,13],[-6,14,19],[5,8,1],[-5,-10,1]],
      [land+16,[0,0,14],[.31,.03,.06,.18],[8,5,16],[-6,12,24],[5,7,1],[-5,-10,1]],
      [land+26,[0,0,15.6],[.13,.02,.17,.19],[8,5,20],[-6,11,25],[5,-3,4],[-5,-2,3]]
    ];
  }
  const keys=[...leap,
    [74,[1,0,14],[.4,.15,1.34,.78,-1],[7,-11,20],[-5,15,24],[5,3,1],[-6,-8,12]],
    [81,[0,0,17],[.13,.05,1.77,1.15],[7,-13,27],[-6,14,31],[6,-8,3],[-6,7,13]],
    [88,[0,-1,17],[.05,.25,2.19,1.57,-1],[1,-16,31],[3,11,26],[-1,-11,6],[-3,10,10]],
    [94,[0,-1,15],[.08,.36,2.5,1.96,-1],[-6,-12,28],[7,12,22],[-5,-10,8],[2,4,7]],
    [103,[-1,0,15],[.24,.24,1.64,2.33,-1],[-9,-8,25],[10,11,24],[5,1,14],[3,8,6]],
    [108,[0,1,16],[-.38,-.11,-.23,.04,1],[8,7,26],[-9,-11,23],[8,12,13],[-6,-7,9]],
    [111,[0,1,16],[-.82,-.08,-1.05,-.99,3],[7,7,25],[-8,-18,17],[5,16,1],[-6,-11,10]],
    [116,[0,1,16],[-.94,.03,-1.33,-1.22,4],[6,6,24],[-7,-21,15],[5,18,1],[-6,-10,9]],
    [123,[0,0,15],[-.71,.07,-.97,-.84,3],[7,8,24],[-7,-18,18],[5,16,4],[-6,-11,8]],
    [137,[1,0,16],[-.29,.15,-.35,-.23,2],[9,8,28],[-9,-7,29],[8,7,12],[-5,-9,5]],
    [157,[0,0,16],[.16,.12,.32,.26],[7,-4,24],[-6,14,27],[6,-9,3],[-5,11,8]],
    [172,[0,0,15],[.28,.08,.53,.31],[9,-5,21],[-6,13,23],[6,-10,1],[-6,10,2]],
    [179,[0,-2,9],[.7,.06,.26,.13,-2],[10,2,10],[-7,15,17],[6,-8,1],[-6,12,1]],
    [191,[0,-1,13],[.4,.09,.36,.19,-1],[8,-1,16],[-6,12,22],[6,-10,1],[-6,9,1]],
    [207,[0,0,16],[.1,.08,.44,.31,1],[9,2,22],[-6,12,26],[5,-8,1],[-5,10,1]],
    [226,[0,0,15.7],[.13,0,.21,.12],[9,5,20],[-6,11,24],[5,-6,3],[-5,8,1]],
    [245,[0,0,16.5],[.1,0,.21,.17],[8,4,21],[-6,11,24],[5,-6,1],[-5,6,1]]
  ];
  const track=(rows,end)=>({ready,key})=>[...rows.map(args=>key(...args)),ready(end)];

  // Uppercut brush, viewed edge-on. A torn flank exposes a few bright
  // facets of the same sheet. Thin slip lines travel beyond the heavy edge.
  function ink(c,color,points){
    let low=Infinity,high=-Infinity;
    for(const [,y] of points){low=Math.min(low,y);high=Math.max(high,y);}
    c.fillStyle=color;c.beginPath();
    const crossings=[];
    for(let y=round(low);y<round(high);y++){
      crossings.length=0;
      const row=y+.5;
      let [a,b]=points.at(-1);
      for(const [x,h] of points){
        if((h>row)!==(b>row))crossings.push(a+(x-a)*(row-b)/(h-b));
        a=x;b=h;
      }
      crossings.sort((a,b)=>a-b);
      for(let i=1;i<crossings.length;i+=2){
        const x0=round(crossings[i-1]),x1=round(crossings[i]);
        if(x1>x0)c.rect(x0,y,x1-x0,1);
      }
    }
    c.fill();
  }
  function tuft(c,path,a,b,w,phase,side=1,near=true){
    if(b-a<.012 || w<.2)return;
    const pts=[],n=32;
    for(let i=0;i<=n;i++)pts.push(path(a+(b-a)*i/n));
    for(let i=0;i<=n;i++){
      const p=pts[Math.max(0,i-1)],q=pts[Math.min(n,i+1)];
      const dx=q[0]-p[0],dy=q[1]-p[1],d=(Math.hypot(dx,dy)||1)*side;
      pts[i].push(-dy/d,dx/d);
    }
    const notch=.48+.14*sin(phase*.87);
    function paint(color,start,end,width,offset,cut=0){
      const l=[],r=[],first=round(n*start),last=round(n*end);
      if(last-first<2)return;
      for(let i=first;i<=last;i++){
        const u=(i-first)/(last-first),[x,y,nx,ny]=pts[i];
        const tip=sin(u*PI)**.73*(.43+.91*u),fold=1-.18*cos(phase+u*9);
        const nick=unit(1-Math.abs(u-notch)/(u<notch?.13:.038));
        const h=.34+width*tip*fold,shift=offset*(.36+.64*tip);
        const left=shift+h*(1-cut*nick),right=shift-h*(.73+.22*sin(6*u+.8*phase));
        l.push([x+left*nx,y+left*ny]);r.push([x+right*nx,y+right*ny]);
      }
      ink(c,color,l.concat(r.reverse()));
    }
    paint(near?sea:'#0269699a',0,1,w*.69,0,.95);
    paint(near?jade:'#08b59dbe',.04,1,w*.51,w*.09,1.4);
    paint(near?mint:'#66efcdcc',.13,.97,w*.235,w*.29,1.3);
    if(near)paint(ice,.32+.08*sin(phase),.93,w*.081,w*.41);
    // Unequal facets are left open along their inner edge.
    if(w>4){
      const q=.15+.11*cos(phase);
      paint(near?foam:mint,q,q+.24,w*.12,w*.88);
      paint(near?mint:'#72efd566',.61,.97,w*.082,-w*.67);
    }
  }
  // A separate pointed scrap crosses the current with its own velocity.
  function chip(c,x,y,dx,dy,size,color){
    const z=size/(Math.hypot(dx,dy)||1),nx=-dy*z,ny=dx*z;
    ink(c,color,[[x+dx,y+dy],[x+.2*dx+nx,y+.2*dy+ny],
      [x-.6*dx,y-.6*dy],[x-.1*dx-.57*nx,y-.1*dy-.57*ny]]);
  }
  function split(c,path,u,v,drift,width,shade){
    const [x,y]=path(u),[bx,by]=path(v);
    const dx=bx-x,dy=by-y,r=drift/(Math.hypot(dx,dy)||1);
        const px=x-dy*r,py=y+dx*r;
    if(width<1.55){
      chip(c,px,py,dx,dy,width,shade);
      return;
    }
    // A torn vane has one blunt corner and a missing bite. Its separated
    // point moves with the local tangent instead of rotating about a hub.
    const l=1/(Math.hypot(dx,dy)||1),sx=dx*l,sy=dy*l;
    const point=(a,b)=>[px+width*(a*sx-b*sy),py+width*(a*sy+b*sx)];
    ink(c,shade,[point(3.4,.1),point(.25,.96),point(-1.2,.52),
      point(-.2,.16),point(-2.6,-.93),point(.4,-.61)]);
    ink(c,ice,[point(3.4,.1),point(.25,.96),point(1,.34)]);
    ink(c,jade,[point(-2,-.9),point(-2.4,-1.9),point(-3.7,-2.5)]);
  }

  function glint(c,x,y,r,a){
    if(a<=0)return;
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#a4ffe8');g.addColorStop(.36,'#22d4af88');g.addColorStop(1,'#00888500');
    c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';c.fillStyle=g;
    c.fillRect(round(x-r),round(y-r),r*2,r*2);c.restore();
  }

  function dust(c,t,x,sign){
    if(t<0 || t>=19)return;
    c.save();c.globalAlpha*=1-smooth(t/19);
    for(let i=0;i<6;i++){
      const u=unit((t-i*.85)/15),p=out(u);
      if(u<=0 || u>=1)continue;
      c.fillStyle=i%2?'#b4cec9':'#8db3ac';
      c.fillRect(round(x+sign*(6+4*i)*p),round(street+2+i%3-4*(6+i%4)*u*(1-u)),3-i%2,1+i%2);
    }
    c.restore();
  }

  // Two pressure fronts meet the underside of the arriving foot at different
  // angles. The load flattens the wind, compresses it and throws a torn
  // back edge down the trajectory of the previous jump.
  function tread(c,t,front){
    const k=t-plant,gather=out((t-call)/10),press=seal(k,-3,3,4,9);
    const power=seal(k,-10,-5,4,15),shed=out((k-3)/11);
    if(!power)return;
    c.save();c.globalAlpha*=power;
    if(!front){
      glint(c,footX,footY,27,.48*power);
      const low=q=>[footX-61+73*q-20*shed,footY+3+13*(1-q)**2-6*sin(5*q)
        +8*(1-gather)+13*shed*(1-q)+2*press];
      const far=q=>[footX+39-53*q+10*shed,footY+1+8*(1-q)+4*sin(4*q)-4*gather+3*press];
      tuft(c,low,.09+.42*gather+.3*shed,gather,7.2+3*press,k*.21,1,true);
      tuft(c,far,.42*gather+.32*shed,gather,5.3+2*press,1-k*.24,-1,false);
      for(let i=0;i<6;i++){
        const u=(k+10-i*1.7)/14;
        if(u<=0 || u>=1)continue;
        const path=i%3?low:far;
        split(c,path,u,u+.046+i*.005,(5+i%3*3)*(1-u),(i%3?1.2:2.6)*sin(PI*u),i%2?mint:jade);
      }
    }else{
      const shear=q=>[footX-26+48*q-18*shed,
        footY+2+2*press+4*cos(2.4*q)+2*(1-q)**2+8*shed*(1-q)];
      tuft(c,shear,shed*.72,gather,3.8+1.8*press,.23*k,-1);
    }
    c.restore();
  }

  // Solo pressure is carried out along the street. The fast downhill lip
  // gets to the target's near side on tick 78. A broader fold overtakes it
  // below the waist and the backwash skims off to the caster's left.
  function wash(c,t,front){
    const dt=t-69;
    if(dt<=0 || dt>=53)return;
    const lobes=[
      [1,0,109,23,10.8,1],[1,4,117,39,7,-1],
      [-1,3,91,12,7.6,-1]
    ];
    for(const [side,delay,run,fall,w,bank] of lobes){
      const k=dt-delay;
      if(k<=0 || k>44)continue;
      const fast=delay===0,head=out(k/(fast?39:32)),tail=out((k-11)/32);
      const open=out(k/6),fade=1-smooth((k-18)/26);
      const band=q=>[footX+side*run*q,
        footY+2+fall*out(q*1.32)+bank*(6+4*q)*sin(6*q-.16*k+delay*.45)*q+3*sin(PI*q)];
      c.save();c.globalAlpha*=fade*open;
      if(!front){
        tuft(c,band,tail,head,w*(1-.53*tail),k*.28+fall,bank,fast||side<0);
        const fringe=q=>{
          const [x,y]=band(q);
          return [x-3*side,y+bank*(5+5*sin(q*5+.12*k))];
        };
        tuft(c,fringe,tail+.04,head-.05,w*.32,1+.17*k,bank);
        for(let j=0;j<4;j++){
          const z=(k-2-j*2)/21;
          if(z<=0 || z>=1)continue;
          const q=tail+(head-tail)*(.14+.22*j);
          split(c,band,q,q+.04+.03*sin(z*PI),bank*(7+z*16),(.76+(j===1?1.87:.44))*sin(PI*z),j%2?mint:foam);
        }
      }else if(bank>0){
        const rim=q=>{
          const [x,y]=band(q);
          return [x,y+5*sin(PI*q)+2];
        };
        tuft(c,rim,tail+.04,head,3.1,1+k*.17,-1);
      }
      c.restore();
    }
  }

  // Follow the same reach-limited kicking leg through the rising turn.
  function ankle(p,t){
    let i=1;
    while(i<keys.length-1 && keys[i][0]<t)i++;
    const a=keys[i-1],b=keys[i],dt=b[0]-a[0],u=unit((t-a[0])/dt),v=1-u;
    const leg=a[5].map((value,j)=>{
      const slope=k=>(keys[k+1][5][j]-keys[k][5][j])/(keys[k+1][0]-keys[k][0]);
      const tangent=k=>{
        const m=slope(k-1),n=slope(k);
        return m*n>0?2*m*n/(m+n):0;
      };
      return value+(b[5][j]-value)*smooth(u)+dt*u*v*(v*tangent(i-1)-u*tangent(i));
    });
    return [p.x+leg[1],p.y-p.z+.53*leg[0]-leg[2]];
  }
  function spring(c,p,t,front){
    if(t<=69 || t>=launch+5)return;
    const [x,y]=ankle(p,t),dt=t-69;
    const take=out(dt/9),gather=smooth((dt-15)/21);
    const tail=.73*gather,power=seal(t,69,75,launch,launch+5);
    c.save();c.globalAlpha*=power;
    if(!front)glint(c,x,y,16+7*gather,.44);
    for(const s of [-1,1]){
      // The far side leaves the supporting ankle first. Its narrow edge
      // trails down the takeoff path while the heavy bank drives upward.
      const far=s>0;
      const path=q=>{
        const drift=(1-q)*(far?20:-26)*take;
        const fold=(far?6:13)*sin(q*5-.155*dt+1.4*s)*sin(PI*q);
        return [footX+(x-footX)*q+drift+fold,
          footY+(y-footY)*q+(far?-7:4)*(1-q)-8*sin(PI*q)+s*2*q];
      };
      if(!front){
        const start=tail+(far?.12:.02),tip=take-(far?.06:0);
        tuft(c,path,start,tip,(far?5:11.5)*(1-.32*gather),.16*dt+s,s,!far);
        const wisp=q=>{const [px,py]=path(q);return [px+11*s*(1-q),py+3];};
        tuft(c,wisp,start+.11,tip-.06,far?1.7:3.5,s*dt*.25,s);
        for(let i=0;i<4;i++){
          const u=(dt-i*4)/24;
          if(u>0 && u<1)split(c,path,u,u+.105,s*(7+u*11),i===1?2.8:1.1,i===2?foam:mint);
        }
      }else if(s>0){
        const lip=q=>[x-20*(1-q)+5*q,y+(1-q)*(3+6*sin(4*q-.23*dt))+1];
        tuft(c,lip,0,take,2.1+1.5*gather,.3*dt,-1);
      }
    }
    c.restore();
  }

  const atLaunch=track=>track.find(([tick])=>tick===launch)[1];
  const [releaseX,releaseY]=ankle({x:atLaunch(study.x),y:street,z:atLaunch(study.z)},launch);
  // The visible leading edge and its fragments stay on the same diagonal.
  // The widening tail follows the actual recoil until the pressure separates.
  function kick(c,p,t,front){
    if(t<=launch || t>=contact+17)return;
    const k=t-launch,age=t-contact,head=unit(k/(contact-launch))**1.7;
    const [x,y]=ankle(p,t);
    const tail=out((age-1)/16),stay=1-out((age+3)/11);
    const fade=1-smooth((age-2)/15);
    const center=q=>[releaseX+(hitX-releaseX)*q-12*sin(PI*q)+(x-releaseX)*stay*(1-q)**2,
      releaseY+(street-releaseY)*q+(y-releaseY)*stay*(1-q)**2];
    c.save();c.globalAlpha*=fade;
    if(!front){
      const [fx,fy]=center(head);
      glint(c,fx-3,fy-6,head===1?24:10,.6);
      const path=q=>{
        const [px,py]=center(q),wave=sin(q*7-.33*k)*7*sin(PI*q);
        return [px+wave,py-.45*wave];
      };
      tuft(c,path,tail,head,12*(1-.5*tail),.25*k,1);
      for(const s of [-1,1]){
        const veil=q=>{
          const [px,py]=center(q);
          const wing=((s>0?9:-14)+7*sin(7*q-.24*k+2*s))*sin(PI*q)**.76;
          return [px+wing,py-.45*wing];
        };
        tuft(c,veil,tail+(s>0?.27:.05),head-(s>0?.1:.19),s>0?6:8,.21*k+s,-s,s<0);
        for(let i=0;i<4;i++){
          const q=unit((k-i*2.2-1)/17);
          if(q<=tail || q>=head-.07)continue;
          split(c,veil,q,q+.055,s*(5+i*2)*sin(q*PI),i===1?2.75:1.15, i%2?foam:mint);
        }
      }
    }else{
      tuft(c,center,tail+.2,head,3.2,.43*k,-1);
      if(age>=0){
        const edge=q=>[hitX-21+57*q,street-1-9*q*q+3*sin(PI*q)];
        tuft(c,edge,smooth(age/11),out((age+3)/8),5.4,.39*k);
      }
    }
    c.restore();
  }

  function recoil(c,p,t,front){
    const k=t-launch;
    if(k<=0 || k>=27 || front)return;
    const [x,y]=ankle(p,t);
    c.save();c.globalAlpha*=seal(k,0,7,15,27);
    for(const side of [-1,1]){
      const path=q=>[x-(side<0?44:35)*q,
        y-16*q+side*8*q+6*sin(q*6-k*.26)*q];
      const tail=out((k-4)/22),head=out(k/18);
      tuft(c,path,tail,head,side>0?4:6,side+.34*k,side,false);
    }
    c.restore();
  }

  // Rising's updraft and gusts are the style anchor. A broad, broken
  // pressure face leans downrange. The thinner bank turns more slowly.
  // Both climb along the lift axis, so no stroke circles a screen-space eye.
  const banks=[
    [0,1.26,5.96,.129,38,107,15],
    [3,-1.7,5.25,.096,28,88,8.5]
  ];
  function column(age,i,q,d=0){
    const [delay,origin,turn,pace,width,height]=banks[i],k=age-delay;
    const angle=origin+q*turn-k*pace;
    const r=(6+q*width)*out(q*4)+d;
    const x=hitX+7*out(q*6)+bend(age,q)+r*sin(angle);
    return [x,street-height*q+r*.19*cos(angle)-4*sin(PI*q)];
  }
  function lift(c,age,front){
    if(age<0 || age>61)return;
    for(const [i,[delay,,,,,,width]] of banks.entries()){
      const k=age-delay;
      const head=out((k+1)/(i?32:24)),tail=smooth((k-12)/43);
      const fade=seal(k,-1,4,27,56);
      if(!fade || head-tail<.02)continue;
      const path=q=>column(age,i,q);
      const w=width*(.42+.58*out(k/9))*(1-.47*tail);
      c.save();c.globalAlpha*=fade*(i?.83:1);
      if(!front){
        const q=tail+.63*(head-tail);
        if(!i)glint(c,...path(q),39,.33);
        tuft(c,path,tail,head,w,.25*k+i,i?-1:1,!i);
        const gust=q=>column(age,i,q,11+4*sin(6*q-.21*k));
        tuft(c,gust,tail+.09,head-.03,w*.28,.14*k,-1);
        // Chipped dark edges, fast white slivers and loose fragments
        // arrive in separate groups and overtake the softer flank.
        for(let j=0;j<5;j++){
          const u=(k+2-j*4)/(j%2?25:32);
          if(u<=0 || u>=1)continue;
          const q=tail+out(u)*(head-tail),s=(j%2?1:-1);
          const loose=v=>column(age,i,v,s*(11+j*1.5+8*u));
          const length=.15*sin(PI*u);
          if(j%2)tuft(c,loose,Math.max(tail,q-length),q,3.1,.18*age+j,s);
          split(c,loose,q,q+.048,s*(2+u*9),(j%3===0?3:1.2)*sin(PI*u),j%2?foam:mint);
        }
      }else{
        // Only an interrupted near edge crosses the target. Its wider
        // underside passes behind the body and reappears on the far side.
        const [,,turn,pace]=banks[i],start=banks[i][1]-pace*k;
        for(let j=-2;j<=2;j++){
          const left=(tau*j-1.22-start)/turn,right=(tau*j+1.37-start)/turn;
          const a=Math.max(left,tail),b=Math.min(right,head);
          if(b-a<.06)continue;
          const thread=q=>column(age,i,q,5);
          tuft(c,thread,a,b,w*.29,.29*k+i,i?-1:1);
        }
      }
      c.restore();
    }
  }

  // Start the release at an actual moving edge of the updraft. Preserve
  // its local direction at the seam, then shear the far tips horizontally.
  const exits=[
    [23,0,.74,1,91,-8,11],[28,1,.64,-1,87,19,6],
    [34,0,.49,1,93,16,8]
  ];
  function spill(c,age,front){
    for(const [start,i,q,side,run,drop,w] of exits){
      const k=age-start;
      if(k<=0 || k>=46 || front!==(w===8))continue;
      const t=start+10*out(k/12),u=out(k/31),tail=out((k-10)/34);
      const [x,y]=column(t,i,q),[tx,ty]=column(t,i,q+.04);
      const speed=out(k/8),shed=smooth((k-7)/29);
      const travel=Math.min(run,side>0?563-x:x-312);
      const edge=(v,d=0)=>{
        const bend=1-out(v*3),lead=v*bend;
        const slip=(drop+9)*v+(14+w*.4)*sin(PI*v);
        return [x+lead*(tx-x)*10+side*travel*(v-lead),
          y+lead*(ty-y)*10+slip*(1-bend)+d+8*sin(7*v-k*.21+q)*v];
      };
      c.save();c.globalAlpha*=speed*(1-smooth((k-19)/27));
      tuft(c,v=>edge(v),tail,u,w*(1-.6*shed),.18*k+start,side);
      tuft(c,v=>edge(v,side*(6+4*v)),tail+.04,u-.09,w*.26,.3*k,-side,false);
      for(let j=0;j<5;j++){
        const z=(k-2-j*2.8)/25;
        if(z<=0 || z>=1)continue;
        const p=tail+(u-tail)*out(z),shift=(j%2?1:-1)*(5+z*(6+j));
        const fray=v=>edge(v,shift+3*sin(5*v+z*5));
        if(j===1 || j===4)tuft(c,fray,p-.23*sin(PI*z),p,2.9,.21*k+j,-side);
        split(c,fray,p,p+.063,shift*.67,(1+j%2*1.5)*sin(PI*z),j%3?mint:foam);
      }
      c.restore();
    }
  }

  // Small near and far fragments make the changing world pace visible.
  function shards(c,t,world,solo){
    const dt=solo?t-69:t-contact;
    if(dt<=0 || dt>60)return;
    for(let i=0;i<8;i++){
      const u=(dt-i*2.8)/(solo?21:35);
      if(u<=0 || u>=1)continue;
      const s=i%3?1:-1,wave=world*.19+i*1.8;
      const [x,y]=solo?[footX+s*92*out(u),footY+8+24*u+8*sin(wave)]
        :column(dt,i%2,out(u)*.92,12+4*(i%4));
      const size=sin(PI*u)**.7*(i%3?1.3:2.5);
      chip(c,x+4*cos(wave),y,3*cos(wave),2*sin(wave)-1,size,i%2?mint:jade);
    }
  }
  function draw(c,p,s,front,on){
    const {t,id,worldTick}=s.sequence,solo=id==='windstepbase',age=t-contact;
    if(t<=call)return;
    if(on('step-sole'))tread(c,t,front);
    if(!front && on('step-leaves'))shards(c,t,worldTick,solo);
    if(solo){
      if(on('step-wake'))wash(c,t,front);
      if(front && on('step-land')){
        dust(c,t-endJump,409,-1);
        dust(c,t-single.contact-22,509,1);
      }
      return;
    }
    if(on('step-focus'))spring(c,p,t,front);
    if(on('step-edge'))kick(c,p,t,front);
    if(on('step-wake'))recoil(c,p,t,front);
    if(on('step-shear'))lift(c,age,front);
    if(on('step-counter'))spill(c,age,front);
    if(front && on('step-land')){
      dust(c,t-land,328,1);
      dust(c,age-down,526,1);
    }
  }

  const identity={tier:3,element:'E-06',ready:1798313011621,draw};
  arts.windstep={
    ...identity,id:'windstep',title:'踏风折返',kind:'combo',
    idea:'向前跳起，刚开始下落就踏风再跃。借第二次腾空转身斜踢，风流击地后向前上方卷起，把对手带离地面，再分股掠走。',
    scale:'K3 · 一次跳跃、一次踏风、一记踢击。两次借力登高，落点的旋风只卷起一个对手。',
    poseNote:'跳到顶点后落脚踩风，屈膝蹬起。转身收膝，斜向下蹬出，借反冲后撤，落地屈膝站稳。',
    study,poses:track(keys,study.end),react,
    layers:[
      {id:'step-edge',name:'斜踢击地',at:contact},{id:'step-sole',name:'空中踏风',at:plant},
      {id:'step-counter',name:'分流掠出',at:174},{id:'step-focus',name:'蹬风再起',at:88},
      {id:'step-wake',name:'反喷风流',at:119},{id:'step-shear',name:'旋风上卷',at:145},
      {id:'step-leaves',name:'碎风飞掠',at:151},{id:'step-land',name:'落地滑尘',at:219}
    ]
  };
  arts.windstepbase={
    ...identity,id:'windstepbase',parent:'windstep',title:'踏风',kind:'single',
    idea:'正常跳起，落脚时风从下方托住脚掌。向下一蹬，风沿地面向两侧扫出，推开近处的对手。',
    scale:'K3 · 只按 2。一次起跳，借下踏的势头向外送风，过身即散。',
    poseNote:'单独施放时跳到正常高度，脚掌压风后顺势落地。整招从跳跃直接接入相同的落脚姿势，再借风登高。',
    study:single,poses:track(releasePoses(),single.end),react:radial,
    layers:[{id:'step-sole',name:'空中踏风',at:plant},{id:'step-wake',name:'掠风外推',at:83},
      {id:'step-leaves',name:'碎风飞掠',at:88},{id:'step-land',name:'落地滑尘',at:endJump+8}]
  };
})();
