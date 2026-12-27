// E-06 rehearsal art. Every stroke is a function of the projected palm and
// the cut's own frame, including the two halves of the helix around the actor.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {sin,cos,PI,round}=Math, tau=2*PI;
  const unit=n=>Math.min(1,Math.max(0,n));
  function ramp(t,a,b){ const u=unit((t-a)/(b-a)); return u*u*(3-2*u); }
  const teal='#087981', jade='#12bcaa', mint='#68ffcf', foam='#baffdf', white='#f1fff5';
  const layer=(id,name)=>Object.freeze({id,name});
  const seed=Object.freeze([layer('wind-orb','掌中风核'),layer('wind-spiral','球面旋流'),layer('wind-pull','引风入掌')]);
  const layers={
    orb:Object.freeze([layer('wind-orb','风球本体'),...seed.slice(1),layer('wind-trail','飞行尾流'),
      layer('wind-burst','触靶散风'),layer('wind-eddy','剥离余流')]),
    // Keep the saved mask key when replacing the old artwork.
    rising:Object.freeze([...seed,layer('wind-wrap','绕身风环'),layer('wind-fist','上冲风涡'),layer('wind-gust','分流余风')]),
    drive:Object.freeze([layer('wind-pressure','掌前聚压')])
  };
  const beats={
    orb:Object.freeze({'wind-orb':97,'wind-spiral':64,'wind-pull':52,'wind-trail':103,'wind-burst':112,'wind-eddy':126}),
    rising:Object.freeze({'wind-orb':67,'wind-spiral':73,'wind-pull':58,'wind-wrap':85,
      'wind-fist':105,'wind-gust':111,mass:101,sparks:100,'lift-ring':99,'lift-split':101}),
    drive:Object.freeze({'wind-pressure':58})
  };

  // Cut the painted facets into integer scanlines after projection. The same
  // brush handles the tiny orb rims and the broadest wind sheets.
  function plane(c,color,points){
    let low=Infinity,high=-Infinity;
    for(const [,y] of points){low=Math.min(low,y);high=Math.max(high,y);}
    c.fillStyle=color;c.beginPath();
    const edges=[];
    for(let y=round(low);y<round(high);y++){
      edges.length=0;
      const v=y+.5;
      let [x0,y0]=points.at(-1);
      for(const [x1,y1] of points){
        if((y0>v)!==(y1>v))edges.push(x0+(x1-x0)*(v-y0)/(y1-y0));
        x0=x1;y0=y1;
      }
      if(edges.length>1)edges.sort((a,b)=>a-b);
      for(let i=1;i<edges.length;i+=2){
        const left=round(edges[i-1]),right=round(edges[i]);
        if(right>left)c.rect(left,y,right-left,1);
      }
    }
    c.fill();
  }
  function ribbon(c,color,width,path,from=0,to=1){
    if(to<=from)return;
    const left=[],right=[];
    for(let i=0;i<=28;i++){
      const u=i/28,t=from+(to-from)*u;
      const [x,y]=path(t),[ax,ay]=path(Math.max(from,t-.001)),[bx,by]=path(Math.min(to,t+.001));
      const k=sin(PI*u)**.7*(.64+.65*u);
      const h=(.48+width*k*.5)/(Math.hypot(bx-ax,by-ay)||1);
      const rx=(by-ay)*h,ry=(ax-bx)*h;
      left.push([x-rx,y-ry]);right.push([x+rx,y+ry]);
    }
    plane(c,color,left.concat(right.reverse()));
  }
  function pool(c,x,y,r,alpha){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#79ffbe');g.addColorStop(.42,'#13cdaf88');g.addColorStop(1,'#00949200');
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=alpha;
    c.fillStyle=g;c.fillRect(round(x-r),round(y-r),round(2*r),round(2*r));c.restore();
  }
  function disk(c,color,x,y,r,aspect=1){
    c.fillStyle=color;
    for(let j=round(-r);j<round(r);j++){
      const w=round(aspect*Math.sqrt(Math.max(0,r*r-(j+.5)**2)));
      if(w)c.fillRect(round(x)-w,round(y)+j,2*w,1);
    }
  }

  // A vortex with a still, bright eye. Two opposed sheets of air feed into
  // the same center. They accelerate as the larger sphere compresses.
  function seedPass(c,hand,s,front,on,dissolve=0){
    const solo=s.id==='orb',t=s.t,start=solo?4:36;
    const load=ramp(t,start,solo?64:69),squeeze=ramp(t,74,solo?s.projectile.release:93);
    // A missed throw unravels in flight. Only a collision flattens the eye.
    const age=solo && s.projectile.miss ? -1 : t-s.contact;
    const fade=ramp(t,start,start+12)*(solo?1-ramp(age,1,7):1-ramp(t,94,101));
    if(!fade)return;
    const phase=(t-start)*.142+1.8*squeeze+(solo?.18*Math.max(0,t-s.projectile.release):0);
    const pinch=solo?ramp(age,-1,3):0;
    const r=(2+load*(solo?12:10.5)-4*squeeze+.4*sin(phase*1.5))*fade**.32*(1+.35*pinch)*(1-.8*dissolve);
    const aspect=1-.67*pinch;
    c.save();c.translate(round(hand.x),round(hand.y));c.globalAlpha*=fade*(1-dissolve);
    if(!front && on('wind-orb'))pool(c,0,0,3.3*r,.69);
    if(!front && on('wind-pull') && squeeze<1){
      // Three long, uneven inhalations leave air between the silhouette
      // and the ball. The tip moves inward faster than the outer tail.
      const opacity=c.globalAlpha*(1-squeeze);
      for(let i=0;i<3;i++){
        const u=((t-start)/32+i*.36)%1,angle=i*tau/3+phase*.36;
        c.globalAlpha=opacity*ramp(u,0,.14)*(1-ramp(u,.82,1));
        const path=q=>{
          const a=angle+1.92*q+.53*u,d=r*.69+(1-q)*(17+10*(i===1)+9*(1-u));
          return [cos(a)*d*1.18,sin(a)*d*.81-3*(1-q)];
        };
        const head=.54+u*.46,tail=Math.max(0,u*1.45-.66);
        ribbon(c,'#1ac6abbd',2.2,path,tail,head);
        ribbon(c,foam,.8,path,tail+.13,head);
        const [x,y]=path(Math.max(0,tail-.08));
        c.fillStyle=mint;c.fillRect(round(x),round(y),2,1);
      }
    }
    if(front && on('wind-orb')){
      disk(c,'#053d52cd',0,0,r,aspect);
      disk(c,'#09a798dc',0,0,r*.89,aspect);
      disk(c,'#076274dc',-r*.06,r*.05,r*.72,aspect);
      disk(c,'#3be9c8',0,0,r*.48,aspect);
      disk(c,foam,0,0,r*.33,aspect);
      disk(c,white,0,0,Math.max(1.3,r*.21),aspect);
      pool(c,0,0,r*1.35,.4);
    }
    if(front && on('wind-spiral')){
      for(let i=0;i<2;i++){
        const arm=q=>{
          const a=phase+i*PI+q*3.88,d=r*(1.24-q*.9);
          return [d*cos(a)*aspect,d*sin(a)*.98];
        };
        ribbon(c,mint,Math.max(.8,r*.23),arm);
        ribbon(c,white,r*.085,arm,.12,.78);
        const cap=q=>{
          const a=phase*.64+i*PI+q*1.96;
          return [r*1.07*cos(a)*aspect,r*1.07*sin(a)];
        };
        ribbon(c,i?foam:mint,r*.105,cap);
      }
      const orbit=q=>{
        const a=q*tau+phase,tilt=-.44+.23*sin(phase*.65);
        return [r*1.39*cos(a)*aspect,r*(.39*sin(a)+tilt*cos(a))];
      };
      ribbon(c,white,1.1,orbit,.06,.43);
    }
    c.restore();
  }

  // Ground currents have their own world-space center. Keep them outside
  // the palm's shear so even a northward charge draws from the whole pocket.
  function gather(c,s,space){
    const {x,y,radius,targets}=s.pull;
    const power=ramp(s.t,41,51)*(1-ramp(s.t,89,99));
    const opacity=c.globalAlpha*power,heading=Math.atan2(s.dy,s.dx);
    const sample=(a,r,z)=>{
      const p=space.project({x:x+r*cos(a),y:y+r*sin(a),z});
      return [p.x,p.y];
    };
    c.save();
    // Sparse, staggered wisps accelerate and brighten toward the eye.
    for(let i=0;i<6;i++){
      const u=((s.t-42)/(28+i%3*4)+i*.39)%1;
      const angle=heading+i*tau/6+.38*sin(i*4)+u*.74;
      const r=radius*(.92-.82*u*u),gain=(1-r/radius)**2;
      const path=v=>sample(angle+.51*u*v,r*(1-v*.33),2+v*(3+9*gain));
      c.globalAlpha=opacity*(.25+.66*gain)*ramp(u,0,.16)*(1-ramp(u,.76,1));
      ribbon(c,jade,1.3+gain,path);
      ribbon(c,foam,.55,path,.32,1);
    }
    // The short wake at each affected foot uses the actual pull strength,
    // including the weak outer reach. Occluded actors get no such wake.
    for(const target of targets){
      const dx=target.x-x,dy=target.y-y,d=Math.hypot(dx,dy);
      if(d<.01)continue;
      const a=Math.atan2(dy,dx),k=target.strength;
      const length=7+22*k,bow=sin(s.t*.32+a)*(.8+3*k);
      const path=u=>sample(a+bow*sin(PI*u)/(d+6),d+length*(1-u)-Math.min(d*.52,6)*u,2+u*u*(3+6*k));
      c.globalAlpha=opacity*(.23+.77*k);
      ribbon(c,teal,1.7+2*k,path);
      ribbon(c,mint,.7+1.3*k,path,.12,1);
      ribbon(c,white,.55,path,.58,1);
    }
    c.restore();
  }

  // A few thin tips escape the rising column along the confirmed arc.
  // Anchor them at the contact tick while the caster continues to advance.
  function spill(c,s,space,arc){
    const age=s.t-s.impactAt;
    if(!arc || !s.confirmedTargets?.length || age<0 || age>=20)return;
    const root=space.root(s.impactAt),heading=Math.atan2(arc.dy,arc.dx);
    const span=arc.angle*PI/180;
    c.save();
    const opacity=c.globalAlpha;
    for(const side of [-1,1])for(let i=0;i<2;i++){
      const dt=age-3*i-(side<0?1:0);
      if(dt<0)continue;
      const tip=1-(1-unit((dt+1)/12))**2,tail=ramp(dt,2,16);
      const path=u=>{
        const a=heading+side*span*(.27+.34*i+.34*u);
        const r=arc.reach*(.19+(.83-.13*i)*u);
        const p=space.project({x:root.x+cos(a)*r,y:root.y+sin(a)*r,
          z:root.z+3+u*(7+12*i)+7*sin(PI*u)});
        return [p.x,p.y];
      };
      c.globalAlpha=opacity*.8*(1-ramp(dt,6,16));
      fold(c,path,tail,tip,i?1.4:2.5);
    }
    c.restore();
  }

  function wrap(c,p,hand,t,front){
    const open=ramp(t,60,82),close=ramp(t,88,102),power=open*(1-close);
    if(!power)return;
    c.save();c.globalAlpha*=power*(front?1:.76);
    // Split on the two depth crossings of each turn, so the near ribbons
    // occlude the waist and the far ribbons disappear behind the shoulders.
    const head=(t-60)*.245+open*1.4+close*1.8,tail=head-(.54+open*.98)*tau;
    const centerX=p.x+2,centerY=p.y-p.z-3;
    const point=a=>{
      const u=(a-tail)/(head-tail),r=(14+19*power)*(1-.17*u);
      const x=centerX+r*cos(a),y=centerY-u*(21+10*power)+r*(.31*sin(a)-.18*cos(a));
      const pull=(1-power)*u**3;
      return [x+(hand.x-x)*pull,y+(hand.y-y)*pull];
    };
    for(let turn=Math.floor(tail/PI);turn*PI<head;turn++){
      if((turn%2===0)!==front)continue;
      const a=Math.max(tail,turn*PI),b=Math.min(head,(turn+1)*PI);
      const w=Math.min(1,(b-a)*1.5)*power;
      ribbon(c,front?'#09818fb8':'#0e837e',w*5.7,point,a,b);
      ribbon(c,front?mint:jade,w*2.9,point,a,b);
      ribbon(c,front?white:foam,w*.86,point,a+.15*(b-a),b);
    }
    c.restore();
  }

  // The smaller jab winds up across the wrist. The two open folds compress
  // horizontally and peel off before the punch kit's contact front arrives.
  function pressure(c,hand,t){
    const q=ramp(t,37,62),power=ramp(t,37,50)*(1-ramp(t,62,70));
    if(!power)return;
    c.save();c.translate(round(hand.x),round(hand.y));c.globalAlpha*=power;
    pool(c,0,0,17,.29);
    for(const side of [-1,1]){
      const path=u=>[-(21+5*side)*(1-u)**1.65+u*(6-2*q),
        side*((1-u)*(8+12*(1-q))+sin(PI*u)*(2+q)+1)];
      ribbon(c,teal,3.4,path);
      ribbon(c,mint,1.9,path,.18,1);
      ribbon(c,white,.8,path,.48,1);
    }
    const arc=u=>[4+sin(PI*u)*(6-3*q),(u-.5)*(25-11*q)];
    ribbon(c,foam,1.6,arc);
    c.restore();
  }

  // The dark underside and the fast edge arrive at slightly different
  // times. A gap between the two ends lets the air turn over on itself.
  function fold(c,path,a,b,width,shade='#087f87b8'){
    if(b-a<.012)return;
    ribbon(c,shade,width*1.42,path,a,b);
    ribbon(c,jade,width,path,a+(b-a)*.04,b);
    ribbon(c,mint,width*.53,path,a+(b-a)*.18,b);
    ribbon(c,white,width*.16,path,a+(b-a)*.42,b-(b-a)*.04);
  }

  // Material advances from the compressed eye along a pair of diverging
  // paths. The leading edge outruns the eddy shed above the shoulder.
  function updraft(c,p,hand,s,front){
    const age=s.t-s.contact;
    if(!front && age>1 && age<24){
      const rise=1-(1-unit((age-1)/15))**2;
      const cx=p.x+2+10*cos(age*.22),cy=p.y-62-28*rise;
      const start=ramp(age,7,22)*.86,end=ramp(age,-1,6);
      const roll=u=>{
        const a=PI*(.69+u*2.42)-age*.25;
        const r=(1-u)*21+4+3*sin(.5*age-.88*u);
        return [cx+1.24*r*cos(a),cy+.9*r*sin(a)];
      };
      c.save();c.globalAlpha*=ramp(age,1,5)*(1-ramp(age,14,23));
      fold(c,roll,start,end,6.8);
      ribbon(c,foam,1.8,u=>{const [x,y]=roll(u);return [x-4,y+2];},start,end*.84);
      c.restore();
    }
    for(let i=0;i<2;i++){
      const dt=age-i*2.8,crest=unit(dt/12),spill=ramp(dt,6,24);
      const head=.28*ramp(dt,-7,0)+(i?.42:.72)*(1-(1-crest)**2.72);
      const tail=.99*ramp(dt,0,24);
      const power=ramp(dt,-7,-1)*(1-ramp(dt,13,25));
      if(!power || head-tail<.02)continue;
      const point=(u,offset=0)=>{
        const theta=u*(i?6.5:7.2)-(i?3.15:1.08)-.112*dt;
        const r=(i?10:13)+u*(i?11:24)+offset;
        const bend=sin(theta);
        const flank=i?0:24*ramp(dt,0,4)*(1-ramp(u,.27,.60));
        const x=p.x+8+21*u+bend*r+6*spill*(i?1:-1)+(12*spill+flank)*sin(PI*u);
        const y=p.y-3-109*u+cos(theta)*r*.09-4*sin(PI*u);
        const pull=(1-ramp(dt,-3,2))*ramp(u,.04,.28);
        return [x+(hand.x-x)*pull,y+(hand.y-y)*pull];
      };
      c.save();c.globalAlpha*=power*(i?.77:1);
      const thick=(i?8:17)*(.38+.62*ramp(dt,-3,4))*(1-.65*ramp(dt,9,22));
      if(!front){
        c.globalAlpha*=i?.78:.86;
        ribbon(c,'#0c626dc6',thick*1.45,u=>point(u),tail,head);
        ribbon(c,'#0daf9ebd',thick,u=>point(u,2),tail,head);
        ribbon(c,'#65ffdcc0',thick*.37,u=>point(u,5),tail+.01,head);
        ribbon(c,'#40eacb77',thick*.46,u=>point(u,-12),tail+.09,head-.06);
        if(!i){
          pool(c,...point(tail+(head-tail)*.76),42,.46);
          for(let j=0;j<3;j++){
            const section=unit((age-j*2+3)/17),a=Math.max(tail+.03,section-.16),b=Math.min(head,section+.13);
            ribbon(c,j?foam:mint,1.9-j*.42,u=>{
              const [x,y]=point(u,j?16+5*j:-13);
              return [x+5*sin(PI*u*3+j+age*.2),y+4*j];
            },a,b);
          }
        }
      }else{
        const edge=Math.max(tail,i?.49:.05);
        if(head>edge+.03){
          ribbon(c,mint,thick*.26,u=>point(u,5),edge,head);
          ribbon(c,white,thick*.1,u=>point(u,6),edge+.02,head);
          ribbon(c,'#8cffe2c9',1.1,u=>point(u,15),edge,head-.03);
        }
      }
      c.restore();
    }
  }

  // Slower flank currents continue travelling after the central vortex has
  // unwound. Distinct paths and phase offsets make each break a separate cut.
  function gusts(c,p,s,front){
    const age=s.t-s.contact;
    if(!front && age>=0 && age<30){
      // A third pocket of air peels off the open flank. It outruns the
      // vertical wake, rolls across the top, then tears into two tips.
      const lift=1-(1-unit(age/17))**2,open=ramp(age,0,7),shed=ramp(age,11,30);
      const cx=p.x-4+23*lift,cy=p.y-47-42*lift;
      const shoulder=(u,band=0)=>{
        const angle=(u*1.36-.12)*PI+.112*age;
        const r=20+22*u+band;
        return [cx+r*1.35*cos(angle)-21*shed,cy+r*.63*sin(angle)+9*(1-open)];
      };
      c.save();c.globalAlpha*=ramp(age,0,5)*(1-shed);
      ribbon(c,'#08979499',11,u=>shoulder(u),.83*shed,.3+.7*open);
      ribbon(c,'#5df7ccd6',3.2,u=>shoulder(u,4),.92*shed,.3+.7*open);
      ribbon(c,foam,1.35,u=>shoulder(u,8),.24+.75*shed,.3+.7*open);
      c.restore();
    }
    for(const side of [-1,1]){
      const dt=age-(side<0?3:0),power=ramp(dt,-5,3)*(1-ramp(dt,16,33));
      if(!power)continue;
      const head=1-(1-unit((dt+6)/20))**2,tail=ramp(dt,2,34)*.94;
      const spill=ramp(dt,6,27),bend=side*(29+14*spill);
      const arc=u=>[p.x+10+26*u+bend*sin(PI*u*.91)+side*(9+21*spill)*u+7*sin(5*u-dt*.16),
        p.y-3-105*u+side*7*sin(PI*u)-8*spill];
      c.save();c.globalAlpha*=power;
      if(!front){
        fold(c,arc,tail,head,6.5-3*spill);
        const wake=u=>{
          const [x,y]=arc(u);
          return [x+side*(6+9*u),y+10*(1-u)];
        };
        ribbon(c,'#64efcfb3',2.7,wake,tail,head*.94);
      }else{
        for(let i=0;i<3;i++){
          const u=unit((dt+1-i*4)/21);
          if(!u || u===1)continue;
          const lead=1-(1-u)**1.7;
          const strand=q=>{
            const [x,y]=arc(q);
            return [x+side*(7+i*5+8*spill),y+3*i];
          };
          ribbon(c,i?mint:white,i?1.2:2.3,strand,Math.max(0,lead-.16*sin(PI*u)),lead);
        }
      }
      c.restore();
    }
  }

  // Samples of the actual flight keep the wake independent of the recoiling wrist.
  function slipstream(c,s,dissolve){
    const {trail,x,y,release,miss}=s.projectile,age=s.t-s.contact;
    if(trail.length<2)return;
    const points=[[x,y],...trail];
    // Orient the two lips across the actual sampled flight, including a
    // slanted shot toward a target that has since left the line of fire.
    const [tx,ty]=trail.at(-1);
    const angle=s.live && s.trial===true ? Math.atan2(y-ty,x-tx) : 0;
    const dx=cos(angle),dy=sin(angle);
    c.save();c.globalAlpha*=ramp(s.t,release,release+6)*(miss?1-dissolve**2:1-ramp(age,0,10));
    for(const side of [-1,1]){
      const path=q=>{
        const f=(1-q)*trail.length,i=Math.min(trail.length-1,Math.floor(f)),u=f-i;
        const [x0,y0]=points[i],[x1,y1]=points[i+1];
        const spin=sin(6*q-s.t*.41+side*.82);
        const spread=side*(3+5*q+dissolve*(10-17*q))+spin*(1-q)*(3+5*dissolve);
        return [x0+(x1-x0)*u-dy*spread,y0+(y1-y0)*u+dx*spread];
      };
      fold(c,path,side<0?0:.19,1,(side<0?3.2:2.1)*(1-.83*dissolve));
      const thread=q=>{
        const [a,b]=path(q),lag=6*(1-q),curl=side*(2+4*sin(PI*q));
        return [a-dx*lag-dy*curl,b-dy*lag+dx*curl];
      };
      ribbon(c,foam,1.1,thread,.09,.76-.35*dissolve);
    }
    c.restore();
  }

  // Split at the impact plane. A fast sheet rides over the shoulder and
  // curls back. A lower, delayed tongue shears off along the street.
  function scatter(c,s,front){
    const age=s.t-s.contact,{x,y}=s.projectile;
    if(age<0 || age>=26)return;
    if(!front)pool(c,x,y,34+age,.55*(1-ramp(age,0,14)));
    for(const side of [-1,1]){
      const high=side<0,dt=age-(high?0:1);
      if(dt<0)continue;
      const h=1-(1-unit((dt+1)/(high?14:11)))**2;
      const tail=ramp(dt,2,25),drift=(high?34:42)*(1-(1-unit(dt/25))**2);
      const path=(q,offset=0)=>{
        const a=q*(high?4.25:2.66)+dt*.034;
        const run=high?26+q*14:46*q+7;
        const along=high?(1-cos(a))*run*.66+q*4:run*q;
        const across=high?sin(a)*20+q*46:18*(1-(1-unit(q*1.8))**2)+sin(a*2)*2;
        return [x+along+drift-8*(1-q),y+side*(across+offset)-q*dt*.28];
      };
      c.save();c.globalAlpha*=1-ramp(dt,10,25);
      if(!front){
        fold(c,q=>path(q),tail,h,(high?10:6)*(1-.76*tail));
        ribbon(c,'#89ffdfbd',2.2,q=>path(q,5+3*q),tail,h-.03);
        ribbon(c,foam,1.1,q=>path(q,-5),tail+.09,h);
      }else if(dt<9){
        // A narrow tangent crosses the target only as the shell comes apart.
        ribbon(c,white,3.5*(1-dt/9),q=>[x-3+dt+sin(q*PI)*8,y+side*(1+20*q)],dt/10,1);
      }
      c.restore();
    }
  }

  // Each parcel inherits the jet's direction at a different instant. Lose
  // forward speed to rotation, unwind the rolled edge, then shed its tail.
  const parcels=[
    // delay, lifetime, initial x/y, travel x/y, radius, curl direction
    [2,30, 2,-10,68,-19,16,-1], [5,27, 8,10,75,6,8,1],
    [8,33,22,-26,58,-25,12,1], [11,24,27,11,43,-15,9,-1]
  ];
  function eddies(c,s,front){
    const age=s.t-s.contact,{x,y}=s.projectile;
    for(const [delay,life,dx,dy,travel,rise,r,side] of parcels){
      const u=(age-delay)/life;
      if(u<=0 || u>=1)continue;
      const coast=1-(1-u)**2.45,spin=5.5*coast;
      const cx=x+dx+travel*coast,cy=y+dy+rise*coast;
      const tip=ramp(u,0,.42),tail=ramp(u,.25,1);
      const line=(q,peel=0)=>{
        const a=-2.64+q*5.72+spin*.58;
        const radius=r*(1.28-.87*q)*(1-.41*u)+peel;
        return [cx+radius*cos(a)*1.22-(1-q)**2*(18+u*14),
          cy+side*radius*sin(a)-9*u*q];
      };
      c.save();c.globalAlpha*=ramp(u,0,.11)*(1-ramp(u,.36,1));
      if(!front){
        const w=(1-u)*r*.33;
        ribbon(c,'#10b7a6b5',w*1.7,q=>line(q),tail,tip);
        ribbon(c,mint,w*.72,q=>line(q,1),tail,tip);
        ribbon(c,white,w*.22,q=>line(q,1.5),tail+.07,tip);
      }else{
        const peel=q=>line(q,4+u*6+sin(PI*q)*2);
        ribbon(c,foam,1.1,peel,tail+.04,tip*.73);
        ribbon(c,mint,1.3,q=>line(q,-3),tail+.24,tip-.03);
      }
      c.restore();
    }
  }
  function paint(c,p,state,front){
    const s=state.sequence;
    if(!s || !Object.hasOwn(layers,s.id) || !A.performance)return;
    const on=key=>A.direction.has(s.id,key,s);
    if(!layers[s.id].some(layer=>on(layer.id)))return;
    function along(point,draw) {
      if(!s.live)return draw();
      c.save();c.translate(point.x,point.y);c.rotate(Math.atan2(s.dy,s.dx));
      c.translate(-point.x,-point.y);draw();c.restore();
    }
    if(s.id==='drive'){
      if(front && s.t>37 && s.t<70){
        const hand=A.performance.hand(p,s);
        along(hand,()=>pressure(c,hand,s.t));
      }
      return;
    }
    if(s.id==='orb'){
      const shot=s.projectile;
      if(!shot || s.t<=4 || shot.phase==='spent' || s.detached && shot.phase==='held')return;
      // Old fixed-slot casts keep their contact list on the active cast.
      // A detached shot must never borrow evidence from the next attack.
      const contacts=s.confirmedTargets ?? (!s.detached && state.practiceCast?.confirmedTargets);
      if(s.live && shot.phase==='impact' && !contacts?.length)return;
      const dissolve=s.live && s.trial===true && shot.miss ? unit((s.t-s.contact)/(shot.arrival-s.contact)) : 0;
      if(!front && on('wind-trail'))slipstream(c,s,dissolve);
      if(seed.some(layer=>on(layer.id)))seedPass(c,shot,s,front,on,dissolve);
      if(shot.phase!=='impact' || shot.miss)return;
      along(shot,()=>{
        if(on('wind-burst'))scatter(c,s,front);
        if(on('wind-eddy'))eddies(c,s,front);
      });
      return;
    }
    if(s.detached || s.t<=36 || s.t>=136)return;
    if(!front && s.live && s.trial===true){
      if(s.pull && on('wind-pull'))gather(c,s,A.direction.space(p,s));
      if(s.impactAt!=null && on('wind-gust'))spill(c,s,A.direction.space(p,s),state.action?.lastShape);
    }
    const hand=A.performance.hand(p,s);
    // Turn the upward column around the root while leaving gravity vertical.
    // Inverse-transform the palm so both passes still meet the wrist exactly.
    if(s.live){
      const side=s.dx<0?-1:1, k=side*(.72+.28*Math.abs(s.dx)), lean=.46*s.dy;
      c.save();c.translate(p.x,p.y);c.transform(k,lean,0,1,0,0);c.translate(-p.x,-p.y);
      hand.x=p.x+(hand.x-p.x)/k;
      hand.y-=lean*(hand.x-p.x);
    }
    if(on('wind-wrap'))wrap(c,p,hand,s.t,front);
    if(s.t<101 && seed.some(layer=>on(layer.id)))seedPass(c,hand,s,front,on);
    if(on('wind-fist'))updraft(c,p,hand,s,front);
    if(on('wind-gust'))gusts(c,p,s,front);
    if(s.live)c.restore();
  }
  A.wind=Object.freeze({layers:id=>layers[id]||[],beats:id=>beats[id]||{},
    behind:(c,p,state)=>paint(c,p,state,false),front:(c,p,state)=>paint(c,p,state,true)});
})();
