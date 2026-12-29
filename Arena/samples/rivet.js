// 冲拳贯铆 · E-01 K3 · BODY-001 / M-0004 rush → M-0006 punch → lance.
// Preserve the solo's hand-drawn gold, direction and piercing point. Choose
// this when a blocker and a distant file line up. The rush commits space,
// the jab sets the line, and a piston stroke seats one heavy flying rivet.
// Trade forgepalm's expanding throw for a narrow grounded shove to 246.
// The open file can set up a pursuit. A sidestep beats the spent wake.
//
// Written references only, no clips or assets imported.
// https://www.bungie.net/en/Explore/Detail/DestinyInventoryItemDefinition/2130065553
// https://www.warframe.com/en/game/warframes/styanax
// Arbalest's deliberate slug and Axios Javelin's wall-dependent payoff
// suggested making lane choice matter. Here solid cover kills the shot.
// https://www.boxingcanada.org/wp-content/uploads/2025/06/Instruction-Beginners-Reference-Manual-EN-2025.pdf#page=55
// Boxing Canada §5.3. The rear shoe pivots, hips turn before the arm,
// the striking fist returns along the firing line and the far hand guards.
// https://80.lv/articles/visual-weapon-design-tutorial
// Alex Senechal, shape contrast. A rounded upset cap against chamfered flats.
// https://80.lv/articles/constructing-vfx-worthy-of-league-of-legends
// Kevin Leroy, projectile hot point. Keep the brightest edge on the live
// nose, cut the impact flash before the last spent shaving lands.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const {min,max,cos,sin,PI}=Math;
  const {mix,clamp,ease,axes,shape,ramp,light,bead,thread,noise}=A.arts.lance.forge;
  const id='rivet',title='冲拳贯铆',punchAt=20,join=34,contact=47,end=98;
  const length=33,half=6.5,height=19;
  // Rear face of the moving mass, measured along the actual launch heading.
  // All hit sections share a group. A crossing target behind the cap is safe.
  const stations=[12,26,48,73,97,120,141,160,177,192,204,213];
  const release=contact+stations.length,range=stations.at(-1)+length;
  const zones=stations.map((along,i)=>({shape:'lane',group:1,at:contact+i,until:contact+i,
    anchor:contact,side:0,along,reach:length,width:half}));
  const plan={id,element:'E-01',tier:3,delivery:'strike',path:['dash','attack','lance'],
    aim:'manual',stops:[['dash'],['dash','attack']],focusAfter:2,commit:join,release,tail:end,
    contact:{at:contact,strike:'bolt',cover:'solid',zones}};
  const start=324,rush=A.motionById('motion.rush'),jab=A.motionById('motion.punch');
  const study={
    join,contact,peak:50,hold:1,strike:'bolt',tint:'#ffbd66',dust:[],
    // The last active section is t58. The actor yields at 59 even when
    // the shell, chips and an idle return are still in view.
    recoverAt:release,fade:69,end,response:{push:56,span:21,lift:0,hang:0},
    inputs:[[1,'位移',0],[2,'攻击',punchAt],[3,'错金穿阵锥',join]],decisionSpan:[26,join],
    beats:[[0,'提踵'],[5,'低身抢步'],[20,'前脚钉地'],[25,'直拳开路'],[31,'回肘'],
      [join,'翻掌接金'],[39,'错齿合模'],[43,'后脚碾地'],[46,'沉肩撞铆'],
      [contact,'一拳出膛'],[51,'穿过前排'],[56,'贯向阵尾'],[release,'折肘卸力'],
      [64,'金屑脱壳'],[77,'坠地弹跳'],[end,'余光收尽']],
    // Only rehearsal needs the first 31 samples. During play the native
    // prefix owns its movement and contacts right up to the third cue.
    x:[...Array.from({length:31},(_,i)=>[i,start+(i<punchAt?A.motionSample(rush,i).distance:
      rush.distance+A.motionSample(jab,i-punchAt+1).distance)]),
      [join,410],[38,408.5,-.52],[41,407],[43,408,.8],[45,410,1.3],[47,413,1.05],
      [49,414],[52,412,-.9],[56,410],[release,410],[end,410]],z:[[0,0],[end,0]]
  };
  function poses({key,ready,push,pass}){
    const x=t=>study.x.find(([at])=>at===t)[1];
    const step=(t,hip,turn,r,l,heel,toe=1,lead=416,rear=398)=>
      key(t,hip,turn,r,l,[5,rear-x(t),heel],[-5,lead-x(t),toe]);
    return [ready(0),
      key(4,[-1,-2,11.9],[.49,-.09,-.5,-.32,-1],[6,11,23],[-9,-7,16]),
      push(6),pass(10),
      key(15,[0,3,13.4],[.71,-.08,.77,.47,-3],[10,-9,15],[-5,15,19],[5,-13,5],[-5,8,6]),
      step(20,[-.6,3,12.6],[.49,-.03,.82,.54,-2],[9,0,19],[-4,13,19],2,1,416,391),
      step(23,[1,1,12.9],[.41,.09,-.11,.19,-2],[7,10,24],[-8,5,22],1,1,416,391),
      step(25,[0,3.6,14.4],[.37,.03,.86,.53,-2],[6,5,23],[-2,27.2,22],3,1,416,393),
      step(27,[0,4.3,14.1],[.43,.04,1,.61,-2],[6,3,24],[-2,29.3,22.6],4,1,416,394),
      step(30,[0,3.9,13.6],[.38,.05,.85,.54,-2],[7,4,24],[-3,26.1,21.9],5,1,416,396),
      step(join,[1,1,13],[.28,.12,.62,.43,-1],[8,1,22],[-5,17,17],2),
      step(38,[1.9,-1.8,11.4],[.32,.15,.79,.47,-1],[10,-4,19],[-4,17,12],1),
      step(41,[2,-2.7,10.1],[.39,.19,1.06,.52,-1],[9,-8,17],[-3,15,11],1,3,418),
      // A short change of footing. The back knee starts the turn while
      // the right fist is still behind the hip. The left palm clears down.
      step(43,[1,-1.6,10.8],[.43,.14,.9,.05,-1],[8,-6,18],[-4,15,11],1,4,421),
      step(45,[.3,1,11.1],[.46,.06,.25,-.44,-1],[4,2,20],[-7,14,11],1.8,1,424),
      step(47,[0,3.6,12],[.46,-.04,-.45,-.62,-1.5],[.9,10.5,19.5],[-9,8,15],3.2,1,424),
      step(49,[0,4.8,12.9],[.52,-.12,-1.02,-.74,-2],[1,26.6,19.5],[-7,-2,22],4.9,1,424,400),
      step(52,[0,4,12.3],[.48,-.09,-.88,-.61,-2],[2,25,20],[-7,1,25],4,1,424,400),
      step(56,[.6,1.4,11.9],[.32,.03,-.46,-.32,-1],[6,15,21],[-6,9,25],1.8,1,424,400),
      step(release,[.8,.2,12.7],[.25,.09,-.22,-.14,-1],[8,9,22],[-6,11,25],1,1,424,400),
      key(66,[.5,-.6,14.7],[.16,.06,.13,.1],[8,6,21],[-6,13,24],[5,-10,1],[-5,10,4]),
      key(73,[0,0,16.1],[.1,.02,.2,.18],[8,4,20],[-6,11,24],[5,-8,2],[-5,6,1]),
      ready(79)];
  }

  const ink='#201428',copper='#e66c37',amber='#ffb539',ivory='#fff8dc',cool='#a5ded6';
  const gate=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
  const vec=(p,q,u)=>[mix(p[0],q[0],u),mix(p[1],q[1],u)];
  const facet=(c,at,color,...row)=>shape(c,row.map(([u,v])=>at(u,v)),color);
  const first=stations[0],last=release-1;
  // lane() is in the projectile plane, deck() is the same point on the
  // street. Turning west keeps the sky reflection on the upper bevel.
  function stage(p,s){
    const q=s.sequence,{t,dx=1,dy=0}=q,root=A.direction.space(p,q).root(min(contact,t));
    const face=dx<0?-1:1,turn=Math.atan2(dy,dx),deck=axes([root.x,root.y],dx,dy,face);
    const lane=axes([root.x,root.y-height],dx,dy,face);
    const wall=q.live && s.map && A.street.trace(s,root,{x:root.x+dx*range,y:root.y+dy*range},plan.contact);
    const limit=wall?max(0,wall.distance-.3):range;
    const stop=wall ? contact+stations.findIndex(a=>a+length>=limit) : last;
    const age=t-contact,spent=t-stop;
    const back=age<0 ? 17-5*ease(t,36,45) : stations[min(stop-contact,Math.floor(age))];
    const stretch=.14+.27*ease(t,36,44)+.59*ease(t,45,contact);
    const tip=min(limit,back+length*stretch);
    const at=(u,v=0)=>lane(back+u*stretch,v);
    return {q,t,dx,dy,root,face,turn,deck,lane,limit,wall,age,spent,back,tip,at};
  }
  function clipEnd(c,axis,limit){
    c.beginPath();
    c.moveTo(...axis(-95,-140));
    c.lineTo(...axis(limit,-140));c.lineTo(...axis(limit,140));c.lineTo(...axis(-95,140));
    c.closePath();c.clip();
  }

  // The cap is rounded and twice as deep as the neck. Broad bevel at the
  // base, shallow one on the sky side. The dark horizon moves around the
  // waist as the piece rolls. A separate narrow glint traverses the flats.
  function iron(c,p,S){
    const {q,t,age,spent,at,turn,tip,back}=S;
    if(t<join || spent>=5)return;
    if(t<41){
      const h=A.performance.hand(p,q,-1),u=ease(t,join,40);
      const pool=vec([h.x,h.y],at(6),u);
      bead(c,pool,4.9*ease(t,join,37),.6*u,turn,'gold',1-ease(t,38,41));
    }
    const alpha=ease(t,36,40)*(1-ease(spent,0,5));
    if(!alpha)return;
    c.save();c.globalAlpha*=alpha;
    // The first harmless sample loses the point. The remaining planes
    // peel back toward the cap in the same order as the falling chips.
    if(spent>0)clipEnd(c,at,max(0,tip-back)*(1-ease(spent,0,5)));
    const roll=.55*sin(.58*(t-41)),k=roll*.06;
    const body=ramp(c,at(9,-5),at(9,5),[
      [0,'#fffbe6'],[.12,'#ffe7a1'],[.32+k,amber],[.43+k,'#ffdb75'],
      [.46+k,'#813139'],[.57+k,'#321630'],[.63+k,'#663143'],
      [.74,'#c34f2c'],[.91,'#ff9650'],[1,'#ffebae']]);
    // Continuous dark silhouette carries across the fluted steel and collar.
    facet(c,at,ink,[0,-4.3],[1.3,-6.5],[6,-6.5],[8,-4.1],[13,-4.1],[15,-5.7],
      [21,-5.7],[33,0],[19,5.8],[14,5.8],[12,4.2],[8,4.2],[6.6,6.5],[1.4,6.5],[0,4.5]);
    facet(c,at,body,[4,-3.4],[13,-3.4],[15,-5],[20,-5],[32.5,0],[19,5],[14,5],[12,3.5],[4,3.5]);
    // The lower cutting plane is a cool counter-reflection. No duplicate
    // moving outline, the chisel point is the actual end of the section.
    const ridge=-.65+roll;
    facet(c,at,'#8e372e',[14,ridge],[33,0],[19,5],[15,4.7]);
    facet(c,at,'#ffba52',[16,3.2],[33,0],[19,5],[15,4.7]);
    facet(c,at,cool,[18.5,4.6],[30,1.1],[19,5]);
    facet(c,at,'#fff4ca',[15,-4.8],[20,-5],[33,0],[19.5,-2.7]);
    facet(c,at,'#e77a25',[14.2,-1.8],[19.4,-2.8],[33,0],[15,ridge]);
    facet(c,at,ivory,[13.5,ridge],[16,ridge-.9],[33,0],[17,ridge+.53]);
    facet(c,at,'#f5863b',[12,-3.9],[15,-5],[14.3,-.4],[12,1]);
    facet(c,at,ink,[11.2,-3.6],[12.4,-3.7],[11.7,3.4],[10.4,3.4]);
    facet(c,at,ivory,[10.5,-3.4],[11.4,-3.4],[10.9,.8],[10,.9]);
    const cap=ramp(c,at(2,-6),at(2,6),[
      [0,'#fffadf'],[.16,'#ffb868'],[.27,'#f98134'],[.4,ivory],
      [.46,'#ad3d31'],[.69,'#602035'],[.83,'#f58b38'],[1,'#ffe6b1']]);
    facet(c,at,cap,[.8,-4],[1.9,-5.6],[5.4,-5.6],[7.2,-3.5],[7.2,3.4],[6.1,5.7],[2,5.7],[.8,4]);
    facet(c,at,'#6f2940',[.8,-4],[2.3,-5.6],[2.9,5.7],[2,5.7],[.8,4]);
    facet(c,at,'#ffd880',[1.4,-4.7],[2.4,-5],[2.1,1],[1.3,2]);
    facet(c,at,ivory,[3.2,-5.7],[5.5,-5.7],[7.1,-3.6],[3.1,-4.4]);
    const scan=2+29*ease(t,39,49);
    const flare=gate(t,38,43,48,53);
    if(flare){
      c.save();c.globalAlpha*=flare;
      const w=scan>20?max(.6,(33-scan)*.32):3.8;
      facet(c,at,'#fffdf7',[scan-2,-w],[scan+.1,-w],[scan+2,.6*w],[scan+.78,w]);
      light(c,at(scan,-w*.5),8,5,.61,'#ffcd72',turn);c.restore();
    }
    if(age>=0 && spent<=0){
      light(c,at(28),12,4.8,.52,'#ff8d31',turn);
      light(c,at(32),6,2.5,.91,'#ffffcc',turn);
    }
    c.restore();
  }

  // A die closes from two sides around the emerging billet. The small
  // driving shoe stays on the projected striking hand until it meets the
  // flat end of the rivet. Empty jaws split back along separate paths.
  function shoe(c,p,S,front){
    const {q,t,turn,lane}=S;
    if(t<=38 || t>contact || q.detached)return;
    const grip=A.performance.grip(p,q);
    if(grip.front!==front)return;
    const hand=[grip.x,grip.y],nose=lane(first);
    const pin=vec(hand,nose,ease(t,45,47));
    const rail=axes(pin,S.dx,S.dy,S.face);
    // The palm is foreshortened on the north/south view. Keep the
    // projected heel of the driving shoe seated against the knuckles.
    const heel=-4-2*S.dy*S.dy*ease(t,45,47);
    c.save();if(S.wall)clipEnd(c,lane,S.limit);
    c.globalAlpha*=ease(t,38,44);
    light(c,hand,10,7,.42,'#ff9d3d',turn);
    facet(c,rail,ink,[heel,-2],[.6,-4.3],[2,3.9],[heel+.5,3.3]);
    facet(c,rail,copper,[heel+1,-1.6],[.2,-3.1],[1.2,2.9],[heel+1,2.1]);
    facet(c,rail,ivory,[heel,-1.6],[0,-3.2],[1.1,-1.4],[heel+2,-.4]);
    c.restore();
  }
  function press(c,S){
    const {t,turn,age,lane}=S;
    if(t<join || age>=15)return;
    const set=ease(t,join,39),locked=ease(t,37,44),open=ease(age,0,9);
    for(const sign of [-1,1]){
      const out=sign<0?1:.68,late=clamp(age/15);
      const origin=lane(16-2*locked-11*open*out,sign*(12-6.2*locked+12*open*out));
      const a=turn+sign*S.face*(.65*(1-set)-open*(sign<0?1.8:1.15));
      const rail=axes([origin[0],origin[1]+13*late*late],cos(a),sin(a),sign*S.face);
      c.save();c.globalAlpha*=set*(1-ease(age,6,15));
      facet(c,rail,ink,[-5,-1],[8,-1],[11,1.1],[7,4],[1,4],[-2,2.6],[-5,2]);
      facet(c,rail,copper,[-4,.1],[8,.1],[10,1],[7,3],[1.3,3],[-1.9,1.8]);
      facet(c,rail,ivory,[-4,-.2],[8,-.2],[9,1],[-1.6,.9]);
      facet(c,rail,'#602038',[1,.8],[3,1],[5,3],[2.7,3]);
      facet(c,rail,'#ffdf88',[6,.5],[8,.4],[9,1],[7,2.7]);
      c.restore();
    }
    if(age<0 || age>=7 || S.limit<=first+4)return;
    const flash=1-ease(age,0,7),unfold=ease(age,0,5);
    light(c,lane(first+1),17,7,flash*.9,'#ffe492',turn);
    light(c,lane(first+1),6,15+unfold*7,flash*.8,'#ffae42',turn);
    for(const side of [-1,1]){
      const push=side<0?1:.72;
      c.save();c.globalAlpha*=flash;
      facet(c,lane,ivory,[first+2,0],[first-1,side*7],[first-(4+12*unfold)*push,side*(15+9*unfold)*push],
        [first+3.6,side*6],[first+5,0]);
      c.restore();
    }
  }

  // The outer gold feeds out of the cap. Its light lags on the original
  // line while the hot wedge runs ahead. The fine red shaving leaves first.
  function wake(c,S){
    const {age,spent,tip,lane,turn}=S;
    if(age<=0 || spent>=15)return;
    const front=tip-18,back=mix(max(13,front-145),front,ease(spent,0,15)),span=front-back;
    if(span<1)return;
    const hot=ease(age,0,2)*(1-ease(spent,0,12));
    light(c,lane(front-span*.37),span*.62,8,.28*hot,'#ff9230',turn);
    c.save();c.globalAlpha*=hot;
    facet(c,lane,'#57203999',[back,0],[front-8,-3.2],[front,0],[front-10,3.1]);
    facet(c,lane,'#ffaa38',[back,0],[front-6,-1.5],[front,0],[front-2,1.2]);
    facet(c,lane,ivory,[back+.27*span,.2],[front,-.9],[front,.85]);
    c.restore();
    for(const sign of [-1,1]){
      const w=sign===1?1.05:.74,peel=ease(spent,0,8);
      const pts=Array.from({length:14},(_,i)=>{
        const u=i/13,loose=sin(PI*u)*sin(3.7*u+.17*age+sign);
        const v=sign*(3.7*u+loose*(5.7+8*peel)*w);
        return lane(mix(back,front,u),v*min(1,span/35));
      });
      thread(c,pts,w,sign===1?'#ff8235':'#ffdfa0',hot,{glow:.6});
    }
  }

  function floor(c,S){
    const {t,age,spent,deck,tip,back,turn}=S;
    if(t<join || spent>10)return;
    const k=ease(t,join,41)*(1-ease(spent,0,10));
    const a=min(tip,back),d=tip-a;
    if(d<.2)return;
    const flight=ease(age,0,3),tail=min(a-2,62*flight);
    c.save();c.globalAlpha*=k;
    facet(c,deck,'rgba(29,9,32,.48)',[a-2,0],[a+2,-3.7],[a+d*.65,-2.6],
      [tip,0],[a+d*.56,2.5],[a+1,3.8]);
    light(c,deck((a+tip)*.5),d*.84+3,10,.31,'#ffa04a',turn);
    if(tail>0){
      facet(c,deck,'#ffa8436e',[a-tail,0],[a+2,-1.5],[tip,0],[a,1.4]);
      facet(c,deck,'#ffe299ad',[a-tail*.46,1.3],[a,1],[a+d*.5,1.8]);
    }
    c.restore();
  }

  // Each shaving is a physical strip with a bevel. Rolling it once exposes
  // a dark edge and a bright inner face before the fragment falls flat.
  function chip(c,point,angle,w,h,spin,alpha){
    if(alpha<=0)return;
    const a=axes(point,cos(angle),sin(angle)),k=cos(spin);
    const v=h*(.18+.82*Math.abs(k));
    c.save();c.globalAlpha*=alpha;
    facet(c,a,ink,[-w,-v*.55],[w*.56,-v-.32],[w,v*.37],[w*.33,v+.35],[-w*.72,v*.8]);
    facet(c,a,k>0?'#ffba50':'#b85435',[-w,-v*.45],[w*.56,-v],[w,v*.34],[w*.33,v],[-w*.67,v*.36]);
    facet(c,a,k>0?ivory:'#ffcc7b',[-w,-v*.45],[w*.56,-v],[w,v*.28],[-w*.37,.06]);
    c.restore();
  }
  // Real launch and contact clocks are independent. The fixed footprints
  // outlive the cast and stay put if a victim walks away or a new dash starts.
  function strike(c,S,hit,front){
    const {t,turn,dx,dy,face}=S,a=t-hit.at;
    if(a<0 || a>=29)return;
    const point=[hit.x,hit.y-height-(hit.z||0)],at=axes(point,dx,dy,face);
    const seed=hit.at*17,bright=1-ease(a,1,7),go=ease(a,0,7);
    if(front && bright){
      light(c,point,26,17,.66*bright,'#ff9a45',turn);
      light(c,at(5),24,3.7,.92*bright,'#fff0bc',turn);
      c.save();c.globalAlpha*=bright;
      facet(c,at,ivory,[-8,-.3],[-1,-2],[3,-9],[3,-2],[19,-.6],[4,1],[7,7],[0,1.7]);
      for(const side of [-1,1]){
        const n=side<0?1:.68;
        const x=3+13*go,y=(7+16*go)*side*n;
        facet(c,at,side===-1?'#fff9e7':'#ffca63',[1,side*1.7],[x*.44,y*.62],
          [x,y],[x*.45+3,y*.57],[5,side*2]);
      }
      c.restore();
    }
    // Short, low side of the exit spray, tall side and a reverse chip.
    for(let i=0;i<5;i++){
      const j=seed+11*i,u=(a-1-i*.53)/(14+9*noise(j,4));
      if(u<=0 || u>=1)continue;
      const n=1-(1-u)**1.8,along=(i===4?-1:1)*(13+30*noise(j,1))*n;
      const side=(i%2?-1:1)*(7+15*noise(j,2))*n;
      if((dy*along+dx*face*side>=0)!==front)continue;
      const z=(height+(hit.z||0))*(1-u*u)+(9+17*noise(j,3))*4*u*(1-u);
      const v=at(along,side);v[1]+=height+(hit.z||0)-z;
      chip(c,v,turn+.19*i+(i%2?1:-1)*4*u,1.5+2.1*noise(j,5),.7+.54*noise(j,6),
        5.2*u+i,gate(u,0,.11,.61,1));
    }
  }

  // At the limit the hot shaft breaks at its milled seams, tip first.
  // The cap drops last and skips once. A wall sends the pieces back toward
  // the caster. The miss path shares these pieces and has no victim sparks.
  function fall(c,S,front){
    const {spent,wall,tip,turn,deck,dx,dy,face}=S;
    if(spent<=0)return;
    for(let i=0;i<6;i++){
      const life=15+7*noise(i,7),a=spent-i*.75;
      if(a<=0 || a>=life+10)continue;
      const u=clamp(a/life),hop=clamp((a-life)/8),cap=i===5;
      const side=(i%2?-1:1)*(3+16*noise(i,3))*u;
      const dx1=wall?-14-16*noise(i):4+9*noise(i);
      const d=min(S.limit-.4,tip-4-i*4.9+dx1*(1-(1-u)**2)+hop*(wall?-2:1));
      if(d<0 || (dy*dx1+dx*side*face>0)!==front)continue;
      const point=deck(d,side),h=height*(1-u*u)+(5+12*noise(i,5))*4*u*(1-u)+4*hop*(1-hop)*(cap?5:2);
      const angle=turn+(i%2?1:-1)*u*(1.6+3.8*noise(i,6))*(1-hop*.7);
      const k=gate(a,0,2,life+3,life+10);
      if(a>=life)light(c,point,6.5,2.2,k*.38,'#ffa043',turn);
      chip(c,[point[0],point[1]-h],angle,cap?4.4:2+2*noise(i,4),cap?2.4:1.2+noise(i),
        .2+i+u*4.8,k);
    }
  }

  // A blocked nose buckles against the actual face, including a wall too
  // close for the die to open. Only confirmed victims get the exit spray.
  function buckle(c,S){
    const {spent,lane,wall,limit}=S;
    if(!wall || spent<0 || spent>=8)return;
    const u=ease(spent,0,8),d=min(limit,5+9*u);
    c.save();c.globalAlpha*=1-u;
    for(const side of [-1,1]){
      const h=side*(side<0?1:.67);
      facet(c,lane,ink,[limit,0],[limit,6*h],[limit-d,13*h],[limit-.47*d,4*h]);
      facet(c,lane,copper,[limit,h],[limit,5*h],[limit-d,12*h],[limit-.37*d,4*h]);
      facet(c,lane,ivory,[limit,3*h],[limit,5*h],[limit-d,12*h]);
    }
    c.restore();
  }

  // edgecall's two depth passes, restricted to the current piece and wake.
  // A bystander just outside the lane can cover the foil with their head
  // without becoming a target. Rectangles only move paint behind actors.
  function foreground(s,S){
    const {age,spent,dx,dy,root,tip}=S,boxes=[];
    if(!s.someBody || age<0 || spent>=15 || Math.abs(dy)>.3)return boxes;
    s.someBody((x,y)=>{
      const d=(x-root.x)/dx,depth=y-root.y-d*dy;
      if(d>=max(0,tip-188) && d<=tip+20 && depth>half && depth<44)
        boxes.push([x-15,y-51,30,54]);
      return boxes.length===10;
    });
    return boxes;
  }

  function draw(c,p,s,front,on){
    const q=s.sequence;
    if(q.t<join || q.t>=end || q.idle || q.live && !q.committed)return;
    const S=stage(p,s);
    if(!front && on('rivet-floor')){
      c.save();if(S.wall)clipEnd(c,S.deck,S.limit);
      floor(c,S);c.restore();
    }
    // An up-street shot passes behind the shoulders and reappears above
    // the head. Keep the leading point visible over the next row of bodies.
    if(on('rivet-press'))shoe(c,p,S,front);
    const away=S.dy<-.3,boxes=foreground(s,S);
    if(away || front || boxes.length){
      c.save();
      if(S.wall)clipEnd(c,S.lane,S.limit);
      if(away){
        const brow=S.root.y-43;
        c.beginPath();c.rect(S.root.x-400,front?brow-400:brow,800,400);c.clip();
      }else if(boxes.length){
        if(front)for(const box of boxes){
          c.beginPath();c.rect(S.root.x-400,S.root.y-400,800,800);c.rect(...box);c.clip('evenodd');
        }else{
          c.beginPath();for(const box of boxes)c.rect(...box);c.clip();
        }
      }
      if(on('rivet-wake'))wake(c,S);
      if(on('rivet-press'))press(c,S);
      if(on('rivet-iron'))iron(c,p,S);
      if(on('rivet-cap'))buckle(c,S);
      c.restore();
    }
    if(on('rivet-bite') && q.t>=contact){
      const hits=q.live ? q.hits || [] : [{x:458,y:232,at:contact,group:1}];
      for(const hit of hits)if(hit.group===1)strike(c,S,hit,front);
    }
    if(on('rivet-cap'))fall(c,S,front);
  }

  A.arts[id]={
    id,title,element:plan.element,tier:plan.tier,kind:'combo',ready:1798499700021,
    source:'Arena/samples/rivet.js',
    idea:'贴身一记直拳，收肘时掌心翻出流金。上下两片铜模咬合，后拳撞在铆帽上，金铆沿拳路穿过前排，直贯队尾。',
    scale:'三阶金系连招。适合前后排站成一线时抢进开路。窄道里的人依次被推出去，侧身就能避过。遇墙即碎，尾光无伤。',
    poseNote:'左脚抢地，左拳探路。翻掌托住铆身，后脚碾地，转胯先于送肩。右拳打实铆帽后向前送足，屈肘卸力就能转身。',
    inputSources:[
      {key:1,branch:'rush',detail:'迎着纵队抢进，单按保留整段横冲'},
      {key:2,branch:'punch',detail:'左拳打开近身空隙，停在这里仍能打中'},
      {key:3,ability:'lance',detail:'借回拳之势合模，右拳击出一枚贯阵金铆'}
    ],
    plan,study,poses,draw,drawLive:draw,
    layers:[
      {id:'rivet-iron',name:'错金重铆',at:50},
      {id:'rivet-press',name:'合模撞膛',at:45},
      {id:'rivet-wake',name:'剥金长迹',at:54},
      {id:'rivet-floor',name:'掠地映金',at:53},
      {id:'rivet-bite',name:'穿身溅屑',at:51},
      {id:'rivet-cap',name:'落铆余响',at:72}
    ]
  };
})();
