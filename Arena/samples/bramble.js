/* E-02 K3 · BODY-001. M-0004 → M-0006 → reed's M-0012 contact.
   Keep reed.js's splitting pod, grounded seed and rising wood. Rootrun
   sweeps the road under a moving caster. Here a stopped fist drops a
   burr between the feet. Its short branches throw off flankers, then
   one runner forks under the line of the punch. Give up the long scatter
   and choose that line before the rush. The radial seed can stand alone
   in a future close defence. Control returns as the last tine clears.

   Written references, no video timing or imported artwork.
   https://www.leagueoflegends.com/en-us/classic/champions/xinzhao/
   Crescent Sweep separates one fight from a crowd. Use the angle of
   the second growth to choose who stays airborne, without target marks.
   https://www.warframe.com/en/game/warframes/rhino
   Compare Stomp's surrounding suspension. Only the forward fork lifts
   high here. A close enemy can be pushed into that fork by the first hit.
   https://www.slynyrd.com/blog/2025/5/23/pixelblog-56-top-down-character-attack-animation
   Raymond Schlitter, Hammer / Rebound. The wrist gives after the plant
   before the hips pull it up. Keep the return free of trailing light.
   https://www.songcaofx.com/magic-vine-growth-breakdown
   Song Cao, growth lines and time-shifted bend. Each bract opens from
   its own node and keeps turning after the stiffer wood has stopped.
   https://pure.mpg.de/pubman/item/item_2313738_4/component/file_2326354/hofhuis_cell_2016_OA.pdf#page=4
   Hofhuis et al., Fig. 1 caption and text. Curl the split valves back
   as they throw their seeds, here in two beats for the legible handoff. */
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {sin,cos,PI,hypot,min,max,abs}=Math;
  const id='bramble', title='分棘破围', tier=3, element='E-02';
  const punchAt=20,commit=38,plant=46,contact=49,liftAt=60,release=68,end=119;
  const rush=A.motionById('motion.rush'), punch=A.motionById('motion.punch');
  const burst={push:31,span:24,lift:7,hang:18},lift={push:1,span:34,lift:21,hang:35};
  const radii=[11,18,24,29,32], lengths=[24,37,44,49], lane=18, half=13;
  // A centred disc uses the street's radial recoil. The next group catches
  // anyone still in the narrow lane, including someone entering it late.
  const zones=[
    ...radii.map((reach,i)=>({shape:'disc',group:1,anchor:plant,at:contact+i,
      until:i===4?55:contact+i,along:0,side:0,reach,response:burst})),
    ...lengths.map((reach,i)=>({shape:'lane',group:2,anchor:plant,at:liftAt+i,
      until:i===3?release-1:liftAt+i,along:lane,side:0,reach,width:half,response:lift}))
  ];
  const plan={id,tier,element,path:['dash','attack','reed'],delivery:'strike',
    aim:'manual',commit,focusAfter:2,stops:[['dash'],['dash','attack']],
    contact:{at:contact,strike:'slam',cover:'solid',zones},release,tail:end};
  const start=352, mark=start+rush.distance+punch.distance;
  const study={
    inputs:[[1,'位移',0],[2,'攻击',punchAt],[3,'落籽生棘',commit]],decisionSpan:[28,commit],
    join:commit,contact,hold:1,peak:66,fade:81,end,recoverAt:release,
    strike:plan.contact.strike,tint:'#dcf689',response:burst,dust:[],
    beats:[[0,'伏身'],[5,'横冲抢位'],[punchAt,'落步出拳'],[25,'直拳打入'],[32,'收肘'],
      [commit,'回手握荚'],[42,'压腕落籽'],[plant,'种壳触地'],[contact,'侧棘破围'],
      [54,'子籽走根'],[57,'双臂蓄劲'],[liftAt,'挑腕抽枝'],[63,'分杈上挑'],
      [66,'棘锋展叶'],[release,'卸力撤手'],[78,'枝尖枯卷'],[93,'裂皮脱叶'],[end,'归静']],
    x:[...Array.from({length:31},(_,i)=>[i,start+(i<punchAt?A.motionSample(rush,i).distance:
      rush.distance+A.motionSample(punch,i-punchAt+1).distance)]),
      [34,mark],[commit,mark-1],[42,mark-2],[plant,mark],[49,mark+.5],[54,mark-1.6],
      [57,mark-2],[60,mark+.4,1.4],[63,mark+4],[66,mark+3.5],[release,mark+3],[end,mark+3]],
    z:[[0,0],[end,0]]
  };

  const unit=x=>max(0,min(1,x)), mix=(x,y,u)=>x+(y-x)*u;
  function ease(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u);}
  const gate=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const drift=(age,r)=>r.push*(1-(1-unit(age/r.span))**3);
  const arc=(age,r)=>4*r.lift*unit(age/r.hang)*(1-unit(age/r.hang));
  const firstSpan=liftAt-contact;
  // The rehearsal dummy at x458 is twenty pixels from the seed. Match
  // both blows there. Live play always uses the targets in q.hits.
  function react(age,base){
    if(age<firstSpan)return {};
    const a=age-firstSpan, rise=Math.sqrt(lift.lift-arc(firstSpan,burst));
    return {x:base.x+drift(firstSpan,burst)+drift(a,lift),
      z:lift.lift-(rise-(rise+Math.sqrt(lift.lift))*unit(a/lift.hang))**2,
      stun:max(0,lift.hang-a),flash:max(0,23-a),recover:a<lift.hang?0:max(0,lift.hang+14-a)};
  }

  function poses({ready,key,push,pass}){
    // Lock the leading shoe at the rush mark through the jab. Rear
    // heel settles as the dropping palm crosses the forward knee.
    const offset=t=>mark-study.x.find(v=>v[0]===t)[1];
    const low=(t,p,r,h,l,heel=1)=>key(t,p,r,h,l,
      [5,5+offset(t),1],[-5,-10+offset(t)+.85*(heel-1),heel]);
    return [
      ready(0),key(4,[.1,-2,12],[.46,.16,.55,.31,-2],[9,-5,15],[-7,11,23]),
      push(6),pass(10),
      key(15,[0,3,14],[.61,.05,-.79,-.48,-3],[3,15,19],[-9,-7,15],[4,8,5],[-5,-12,6]),
      key(20,[0,4,13.4],[.47,.02,-1,-.6,-2],[-2,13,17],[-9,-4,16],[5,13,1],[-5,-11,1]),
      key(23,[.5,1,13.6],[.36,.11,.28,.06,-2],[10,1,20],[-7,13,23],[5,5+offset(23),1],[-5,-12,1]),
      key(25,[.4,3.7,14.8],[.39,0,-.81,-.43,-1],[3,27,25],[-8,4,21],[5,5+offset(25),1],[-5,-13,2]),
      key(28,[0,4.1,15],[.32,0,-.94,-.54,-1],[3,29,25],[-7,1,21],[5,5+offset(28),1],[-5,-14,4]),
      key(30,[.1,3,14],[.34,.04,-.72,-.42,-1],[4,24,23],[-7,5,21],[5,5+offset(30),1],[-5,-13,5]),
      low(34,[.5,1.3,13.4],[.38,.06,-.32,-.21,-1],[7,17,19],[-4,9,22],3),
      low(commit,[1,-1,12.5],[.32,.14,.29,.12,-2],[7,6,16],[-4,9,20]),
      low(42,[1,-2,10],[.68,.24,.74,.32,-3],[8,1,11],[-7,12,24]),
      low(plant,[.6,-1,7.5],[1.02,.26,.26,-.09,-4],[2,.5,2.6],[-11,0,26]),
      low(49,[.4,-1,6.6],[1.16,.22,.09,-.1,-4],[4,-.5,5.2],[-10,-5,23]),
      low(54,[.4,-2,10.1],[.61,-.05,.6,.24,-1],[12,-5,12],[-10,13,16]),
      low(57,[.5,-2.5,10.8],[.49,.12,.84,.42,-1],[9,-4,11],[-4,10,13]),
      low(60,[-.4,2,13.8],[.31,.07,-.26,-.2],[9,17,13],[-7,13,18],2.7),
      low(63,[-.6,3,16],[.03,-.09,-.85,-.54,1],[6,21,29],[-10,3,20],5),
      low(66,[0,2,16.5],[-.17,-.07,-.74,-.48,1],[5,15,39],[-9,-1,20],4),
      low(release,[.2,1,15.8],[-.12,.02,-.54,-.31,1],[6,15,34],[-9,4,21],3),
      key(74,[.8,0,14],[.1,.1,-.13,.06],[8,9,23],[-8,8,23],[5,2,1],[-5,-7,5]),
      key(79,[0,0,15.4],[.12,.04,.18,.14],[8,4,19],[-7,10,24],[5,-3,4],[-5,6,1]),
      ready(84)
    ];
  }

  const ink='#132d28', sap='#fff8ad', gold='#ffb744';
  const add=(p,x,y)=>({x:p.x+x,y:p.y+y});
  const between=(a,b,u)=>({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)});
  function fill(c,color,points){
    c.fillStyle=color;c.beginPath();c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.closePath();c.fill();
  }
  function glimmer(c,p,r,alpha){
    if(r<.2 || alpha<=0)return;
    const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    g.addColorStop(0,'#fff597dd');g.addColorStop(.31,'#beff6995');g.addColorStop(1,'#8ce53800');
    c.save();c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(p.x-r,p.y-r,2*r,2*r);c.restore();
  }
  // A pointed, toothed blade with a light midrib. A leaf rolls about
  // that rib, alternating the blue-green underside and yellow face.
  function leaf(c,p,a,size,roll,dry=false){
    if(size<.55)return;
    const point=(u,v)=>add(p,size*(u*cos(a)-v*sin(a)),size*(u*sin(a)+v*cos(a)));
    const w=.1+.23*abs(roll),tip=point(1,-.15),rib=point(.48,-.03);
    const edge=[p,point(.2,-w*.76),point(.56,-w),point(.49,-.55*w),point(.8,-.8*w),tip];
    const lower=point(.45,.7*w);
    fill(c,ink,[...edge,point(.74,.3*w),lower,point(.2,.51*w)]);
    fill(c,dry?'#c38842':roll<0?'#41835c':'#98d348',[p,point(.28,-w*.59),point(.48,-w*.72),
      point(.43,-.4*w),point(.81,-.62*w),tip,rib]);
    fill(c,dry?'#9a592d':roll<0?'#295743':'#39844c',[p,rib,tip,point(.47,.5*w)]);
    fill(c,dry?'#f9bd68':roll<0?'#93cd94':sap,[p,point(.51,-.081),tip,rib]);
  }
  function nut(c,p,n,a){
    const point=(v,w)=>add(p,n*(v*cos(a)-w*sin(a)),n*(v*sin(a)+w*cos(a)));
    fill(c,'#4d281e',[point(-3,0),point(-1,-2.6),point(2,-2),point(4,0),point(1,2.3),point(-2,1.8)]);
    fill(c,gold,[point(-2,0),point(.2,-1.9),point(3,0),point(.3,1.4)]);
    fill(c,sap,[point(-1,-.4),point(.2,-1.9),point(1.1,-.6),point(.2,.1)]);
  }
  function pod(c,S,front){
    const {t,q,space,root}=S;
    if(t>=55)return;
    const time=min(t,42),hand=A.performance.grip(A.projected(space.root(time)),{...q,t:time});
    const f=unit((t-42)/4), p=add(between(hand.palm,root,f),0,-2.5*sin(PI*f));
    if(front!==(t<42?hand.front:true))return;
    const open=ease(t,45,51), size=gate(t,37,41,49,55), face=S.dx<0?-1:1;
    const a=-PI/2+face*(.69-.69*ease(t,38,45));
    glimmer(c,p,12*size,.74*size);
    for(const k of [-1,1]){
      const turn=ease(t,k<0?45:46,k<0?49:52);
      const val=u=>{
        const curl=(.26+turn*4.2)*u,angle=a+k*(.09+turn*1.04+curl*.5);
        const r=(9+turn*7)*size*u*(curl?2*sin(curl*.5)/curl:1);
        return add(p,2*k*size+r*cos(angle),r*sin(angle));
      };
      cane(c,val,3.6*size,.5+open*.39,false,k,true);
      leaf(c,val(.27),a+k*(.4+1.96*turn),7*size,k*.91);
    }
    nut(c,add(p,0,-3*size),size*(1.16-.85*open),a);
  }

  function frame(p,s){
    const q=s.sequence,{t}=q,dx=q.dx??1,dy=q.dy??0,space=A.direction.space(p,q);
    const root=space.root(min(t,plant));
    const world=(u,v,z=0)=>({x:root.x+u*dx-v*dy,y:root.y+u*dy+v*dx,z});
    const point=(u,v,z=0)=>space.project(world(u,v,z));
    const stop=(from,to)=>q.live && s.map && A.street.trace(s,from,to,plan.contact);
    const hub=world(lane,0),blocked=stop(root,hub);
    const ray=(a,b)=>{
      const obstacle=stop(a,b);
      return obstacle?unit((obstacle.distance-.5)/(hypot(b.x-a.x,b.y-a.y)||1)):1;
    };
    const frontEnd=t<liftAt?lane:lane+lengths[min(3,Math.floor(t-liftAt))];
    const reach=blocked?0:lane+(frontEnd-lane)*ray(hub,world(frontEnd,0));
    const wall=blocked || stop(hub,world(lane+lengths.at(-1)+21,0));
    return {t,q,space,root,dx,dy,point,world,ray,hub,reach,blocked,wall,stop,
      radius:t<contact?0:radii[min(4,Math.floor(t-contact))]};
  }

  // Keep glints and small barbs inside the same face as the woody tip.
  // Height projects upwards, so an upper wall constrains ground motion
  // only. Each radial shoot tests its own ray to preserve the free flank.
  function trim(c,wall){
    if(!wall || !(wall.nx || wall.ny<0))return false;
    const left=wall.nx>0?wall.x:0,right=wall.nx<0?wall.x:800;
    c.save();c.beginPath();c.rect(left,0,right-left,wall.ny<0?wall.y:450);c.clip();
    return true;
  }

  // Grow an asymmetric ribbon along the sampled curve. Dark heartwood,
  // split grain, a bright cambium seam and one moving sap edge share
  // the same cross-sections. Use fewer planes on the small spurs.
  function cane(c,at,width,power,dry,seed,small=false){
    const n=small?5:11;
    const lo=[],hi=[],grain=[],rim=[],line=[];
    let a=at(0),b=at(1/n);
    for(let i=0;i<=n;i++){
      const u=i/n;
      const tx=b.x-a.x,ty=b.y-a.y,len=hypot(tx,ty)||1;
      const r=width*(1-u**1.5)*(.88+.14*sin(seed+u*11)+.08*cos(u*19));
      const x=-ty*r/len,y=tx*r/len,point=k=>add(a,x*k,y*k);
      lo.push(point(-1));hi.push(point(1));
      grain.push(point(.04+.32*sin(seed*.8+5*u)));
      rim.push(point(-.79));line.push(point(-.58+.1*cos(12*u)));
      a=b;if(i+2<=n)b=at((i+2)/n);
    }
    const band=(color,a,b)=>fill(c,color,a.concat(b.slice().reverse()));
    band(ink,lo,hi);band(dry?'#975830':'#3e7340',rim,hi);
    band(dry?'#c8914c':small?'#9dcb50':'#aeac48',rim,grain);
    band(dry?'#f3b961':power>.35?sap:'#d5ef76',rim,line);
    if(small)return;
    for(const i of [2,6]){
      fill(c,dry?'#67482a':'#1f5038',[hi[i-1],grain[i],hi[i+2],between(hi[i],grain[i],.32)]);
      fill(c,dry?'#db9c5d':'#f9d765',[line[i-1],grain[i],line[i+2]]);
    }
    if(power>.1)glimmer(c,lo[n-1],width*2.4,power*.58);
  }

  // Nine differently pitched ground shoots leave gaps above the knees.
  // The tips on every side ride the expanding hit radius. Dry twigs
  // fold toward the seed while the forward offshoot is still alive.
  const spikes=[[.02,12,3.2],[.64,17,2.7],[1.37,9,3.1],[1.98,12,-3],
    [2.56,22,4.1],[3.2,17,-3.5],[3.94,27,4],[4.67,16,-4],[5.41,21,3.8]];
  function breakOut(c,S,front,on){
    const {t,root,radius,point,world,stop}=S;
    if(t<plant || t>=81)return;
    for(let i=0;i<spikes.length;i++){
      const [a,h,bow]=spikes[i], x=cos(a),y=sin(a);
      const target=world(x*32,y*32),depth=target.y-root.y;
      const wall=stop(root,world(x*39,y*39)),limit=wall?min(32,wall.distance-.5):32;
      if(limit<3)continue;
      const fall=ease(t,58+i*.62,76+i*.45),g=1-fall;
      const run=min(limit,radius)*(1-.57*fall), head=run/32;
      const side=u=>sin(PI*u)*bow*head;
      const path=(u,z)=>point(x*run*u-y*side(u),y*run*u+x*side(u),z);
      const height=h*min(1,limit/23)*g*ease(t,48+i*.17,53+i*.41);
      const axis=u=>path(u,height*(.12*u+.88*u*u)+sin(u*PI)*head*(2+i%3));
      if(!front && on('bramble-root')){
        const r=min(limit,(4+radius)*ease(t,45,50));
        const track=u=>point(x*r*u-y*sin(5*u)*1.5,y*r*u+x*sin(5*u)*1.5);
        const clipped=trim(c,wall);
        c.save();c.globalAlpha*=g*.63;
        fill(c,'#102c27',[track(0),add(track(.45),-1,-2),track(1),add(track(.6),2,2.8)]);
        fill(c,'#c1ad62',[track(.13),add(track(.55),.6,-.9),track(1),add(track(.7),0,.8)]);
        c.restore();if(clipped)c.restore();
      }
      if(front!==(depth>0) || run<2 || g<.01)continue;
      const at=axis(.54), dry=t>=62+i*.5;
      const clipped=trim(c,wall);
      c.save();c.globalAlpha*=g;
      if(on('bramble-burst')){
        cane(c,axis,(2.7+.48*(i%3))*min(1,head*2),gate(t,48,52,55,61),dry,i,true);
        const tip=point(x*run*.81+y*bow,y*run*.81-x*bow,height*.83+5*head*g);
        cane(c,u=>add(between(at,tip,u),0,sin(PI*u)*1.6),1.9*head,0,dry,i,true);
      }
      if(on('bramble-leaf')){
        const k=ease(t,50+i*.3,57+i*.4);
        const turn=Math.atan2(depth,target.x-root.x)+sin(i*4)*(.8+k*.7)+fall;
        leaf(c,axis(.46),turn,head*(7+i%4)*k,cos(t*.19+i),dry);
      }
      c.restore();if(clipped)c.restore();
    }
  }

  // Seeds escape the split husk in parallel. One hugs the road while
  // the faster one vaults it. Both meet the first knot at the lane root.
  function runners(c,S,front){
    const {t,root,hub,point,ray,dx,dy}=S;
    if(t<46 || t>92)return;
    const maxRun=lane*ray(root,hub);
    for(const k of [-1,1]){
      const a=k>0?47:49,b=k>0?55:58;
      const u=unit((t-a)/(b-a)), along=maxRun*u;
      if(!u)continue;
      const at=v=>point(along*v,k*(5+.8*k)*sin(PI*v*u),1.3*sin(PI*v));
      c.save();c.globalAlpha*=1-ease(t,73,92);
      if(!front)cane(c,at,2.4,ease(t,47,53)*(1-ease(t,60,68)),t>72,k,true);
      if(t<=b+4 && front===(dy*along+k*dx*5>=0)){
        const seed=add(at(1),0,-(k>0?12:6)*sin(PI*u));
        glimmer(c,seed,6.7,.55);nut(c,seed,.84*(1-ease(t,b,b+4)),k*4*u);
      }
      c.restore();
    }
  }

  // Sample the same joint and blade positions for the live fork and for
  // each falling leaf's last attached frame. No state survives a seek.
  const tines=[
    // endpoint along the lane, lateral, rise, crook, onset, width
    [.25,-11,47,-8,60,5.6],[1,6,26,5.7,59,5.2],[.72,12,12,-3.2,62,3.3]
  ];
  function stem(S,t){
    const two=ease(t,55,60),grow=gate(t,57,64,76,99);
    const power=gate(t,58,63,68,76), dry=t>=79;
    const length=S.reach-lane,scale=two*(.26+.74*ease(length,0,17));
    const shrink=1-ease(t,77,100),knot=lane+min(length,19)*(.8+.2*shrink);
    const z=grow*(17+2*sin((t-60)*.4)*power)*scale;
    return {t,grow,power,dry,length,scale,shrink,knot,z,turn:S.dx<0?-1:1};
  }
  function tine(S,base,i){
    const {t,scale,knot,z,turn,length}=base;
    const [fraction,v,h,bend,birth,w]=tines[i];
    if(t<=birth)return;
    const opening=ease(t,birth,birth+(i===0?8:5));
    const drop=ease(t,74+i*3,96+i*2),living=1-drop;
    const spread=opening*(.78+.22*living),roll=sin((t-birth)*.46+i)*gate(t,birth+1,birth+6,74,87);
    const size=opening*scale*living;
    if(size<=.015)return;
    const wall=S.ray(S.hub,S.world(lane+length*fraction,v*turn));
    if(wall<.15)return;
    const tip=lane+length*fraction*wall;
    function axis(u,ground=false){
      const r=u*spread, swing=sin(PI*r);
      const d=min(S.reach,max(lane,mix(knot,tip,r)+swing*bend));
      return S.point(d,(v*turn+2.4*roll*r)*r*wall,
        ground?0:z+scale*living*(h*(.64*r+.36*r*r)+swing*(i?-.7:2)+roll*r*r*2.8));
    }
    function blade(j){
      const u=.19+.25*j,open=ease(t,birth+3+j,birth+9+1.2*j);
      const sign=(j===1?-1:1)*turn;
      const angle=-PI/2+sign*(.31+open*(.74+.31*i)+drop+.24*roll);
      return {p:axis(u),floor:axis(u,true),angle,length:(13+3*sin(j*3+i))*open*size,
        bank:.16*t+i+j};
    }
    return {axis,size,width:w*size,blade};
  }
  const dropAt=(i,j)=>75+i*4+(2-j)*5;

  // The low runners define the two sides of the live lane. A taller,
  // offset Y rises between them. Its tines start at a shared hinge.
  function fork(c,S,front,on){
    const {t,point,world,hub,ray,reach,dy,dx}=S;
    if(t<55 || t>=100 || S.blocked)return;
    const base=stem(S,t);
    const {length,grow,power,dry,scale,shrink,knot,z,turn}=base;
    c.save();c.globalAlpha*=shrink;
    if(!front && on('bramble-root')){
      glimmer(c,point(knot,0),21*scale,.64*power);
      for(const k of [-1,1]){
        const far=world(reach,k*half);
        const d=ray(hub,far),tip=length*d;
        if(d<.1)continue;
        const at=u=>point(lane+u*tip,k*half*d*(1-(1-u)**4)+1.4*sin(u*7)*sin(u*PI));
        const low=at(.39),mid=at(.68),end=at(1);
        fill(c,'#182c25a9',[hub,add(low,0,3),add(mid,0,2.7),end,add(mid,0,-2),add(low,0,-2)]);
        cane(c,at,2.9*scale,power,dry,5+k,true);
        for(const v of [.35,.68,.95]){
          const p=at(v),tip=add(p,5*dx*k*v,-(7+v*6)*grow);
          fill(c,dry?'#b28649':'#659546',[p,add(p,-2,0),tip,add(p,3,1)]);
          fill(c,dry?'#dfb467':sap,[p,add(p,-1,0),tip]);
        }
      }
    }
    // Keep the high silhouette behind the fighter on a northward cast.
    const trunk=u=>point(lane+(knot-lane)*u,2.7*sin(5*u)*sin(PI*u)*scale,
      z*(u-.18*sin(PI*u)));
    const back=dy<-.22;
    if(front!==back && on('bramble-fork') && scale>.02){
      cane(c,trunk,7.2*scale,power,dry,3);
      const heel=trunk(.28),spur=point(lane+length*.08,-5*turn,21*grow*scale);
      cane(c,u=>add(between(heel,spur,u),2.7*dx*sin(PI*u),0),3.2*scale,power,dry,1,true);
    }
    for(let i=0;i<tines.length;i++){
      if(front!==(!back && i!==0))continue;
      const shoot=tine(S,base,i);
      if(!shoot)continue;
      const {axis,size,width}=shoot;
      if(on('bramble-fork')){
        cane(c,axis,width,power,t>=77+i*3,i);
        for(const v of [.32,.61]){
          const from=axis(v),sign=(v>.5?-1:1)*(i===0?-1:1)*turn;
          const barb=add(from,(i===0?10:7)*sign*size,-11*size);
          cane(c,u=>add(between(from,barb,u),sign*2*sin(PI*u),2.8*sin(PI*u)),2.6*size,power,dry,i,true);
        }
      }
      if(on('bramble-leaf')){
        for(const j of [0,1,2]){
          if(j && t>=dropAt(i,j))continue;
          const b=shoot.blade(j);
          leaf(c,b.p,b.angle,b.length,cos(b.bank),dry);
          if(j===1)nut(c,b.p,.68*ease(t,68,74),b.angle);
        }
      }
    }
    c.restore();
  }

  function impact(c,S,s){
    const {q,t,root}=S;
    const hits=q.live?(q.hits??[]):[
      {at:contact,x:458,y:232,z:0,group:1},
      {at:liftAt,x:458+drift(firstSpan,burst),y:232,z:arc(firstSpan,burst),group:2}
    ];
    for(const hit of hits){
      const age=t-hit.at;
      if(age<0 || age>13 || q.live && !s.targets.some(a=>a.id===hit.targetId && !a.tags?.['tag:invulnerable']))continue;
      const u=age/14, up=hit.group===2;
      const a=up?-PI/2:Math.atan2(hit.y-root.y,hit.x-root.x);
      const p=add(hit,cos(a)*u*13,-hit.z-7+(sin(a)-.45)*u*13);
      c.save();c.globalAlpha*=1-ease(u,.28,1);
      glimmer(c,p,up?16:12,.9);
      for(const k of [-1,0,1]){
        const angle=a+k*(.36+.51*u),l=(k?12:20)*(1-.4*u),m=add(p,l*.43*cos(angle),l*.43*sin(angle));
        const tip=add(p,l*cos(angle),l*sin(angle));
        fill(c,k?sap:'#ffffed',[p,add(m,1.7*sin(angle),-1.7*cos(angle)),tip,add(m,-sin(angle),cos(angle))]);
      }
      c.restore();
    }
  }
  function shed(c,S,front){
    const {t,dx,dy}=S;
    if(t<75 || S.blocked)return;
    for(let i=0;i<tines.length;i++){
      if(front!==(dy>=-.22 && i!==0))continue;
      for(const j of [1,2]){
        const at=dropAt(i,j),u=(t-at)/(24+i*3);
        if(u<0 || u>=1)continue;
        const base=stem(S,at),shoot=tine(S,base,i);
        if(!shoot)continue;
        const b=shoot.blade(j),flutter=sin(PI*u)*sin(9*u+.8*i);
        const drift=8+4*j+3*i,spin=(j===1?-1:1)*base.turn;
        const land=add(b.floor,dx*drift-dy*spin*9,dy*drift+dx*spin*9);
        const p=add(between(b.p,land,u*u),4*flutter+u*(1-u)*15*dx,-sin(PI*u)*5);
        c.save();c.globalAlpha*=base.shrink*(1-ease(u,.69,1));
        leaf(c,p,b.angle+spin*5*u,b.length*(1-.22*u),cos(b.bank+8*u),at>=79||u>.29);
        if(j===1)nut(c,add(between(b.p,land,unit(u*1.34)**2),0,-3*sin(PI*u)),.68*(1-u),b.angle-6*u);
        c.restore();
      }
    }
  }
  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.t<commit || q.t>=end || q.guard || q.idle || q.live && !q.committed)return;
    const S=frame(p,s);
    c.save();
    if(q.live && s.map){
      const {x,y,w,h}=s.map.bounds;
      c.beginPath();c.rect(x,0,w,y+h);c.clip();
    }
    if(on('bramble-pod'))pod(c,S,front);
    breakOut(c,S,front,on);
    const clipped=trim(c,S.wall);
    if(on('bramble-seed'))runners(c,S,front);
    fork(c,S,front,on);
    if(on('bramble-shed'))shed(c,S,front);
    if(clipped)c.restore();
    if(front && on('bramble-hit'))impact(c,S,s);
    c.restore();
  }

  A.arts[id]={id,title,tier,element,kind:'combo',ready:1798499700002,
    source:'Arena/samples/bramble.js',plan,study,poses,draw,drawLive:draw,react,
    inputSources:[
      {key:1,branch:'rush',detail:'横冲切入人群，选好迎敌方向'},
      {key:2,branch:'punch',detail:'踏稳出拳，留住正面的空当'},
      {key:3,ability:'reed',detail:'掌下落籽，近棘四散，再沿拳路分枝挑起敌人'}
    ],
    idea:'冲进人堆打出直拳，收手把荚果按在脚边。短棘向四面撑开，先把贴身的敌人推远。两粒籽顺着拳路蹿出去，木刺分杈，把正面一列挑上半空。',
    scale:'木系三阶 · 想从侧面脱身，就把拳头对准还想追打的人。近棘只推一次，分枝只挑一次。比落籽生棘撒得窄，起棘后就能换位。',
    poseNote:'前脚钉住，收拳屈膝，翻腕落荚。掌根触地微弹，双臂随短棘分开，再借后脚蹬地向上挑腕。人能转身时，老枝才开始枯折。',
    layers:[
      {id:'bramble-fork',name:'分杈挑锋',at:68},
      {id:'bramble-pod',name:'压腕裂荚',at:42},
      {id:'bramble-burst',name:'八面排棘',at:55},
      {id:'bramble-seed',name:'双籽越根',at:53},
      {id:'bramble-root',name:'爬根破土',at:63},
      {id:'bramble-leaf',name:'枝节翻叶',at:72},
      {id:'bramble-hit',name:'刺梢迸光',at:63},
      {id:'bramble-shed',name:'枯叶落籽',at:91}
    ]};
})();
