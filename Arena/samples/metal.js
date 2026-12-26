// E-01 · One brief manifestation, with a release on the ground or from a jump.
// The three grounded studies share a one-handed guard. The airborne
// performance keeps its original pickup, projection and release.
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {sin,cos,PI,min,max,hypot}=Math;
  const unit=x=>max(0,min(1,x));
  const ramp=(t,a,b)=>unit((t-a)/(b-a));
  const mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=ramp(t,a,b);return u*u*(3-2*u);}

  const ready=1798313175774;
  const opener=[[0,360],[13,358],[28,363,.48],[44,369],[54,370],[60,370]];
  const beats=[[0,'开掌沉身'],[13,'掌中聚光'],[26,'引光成锋'],[47,'金刃凝实']];
  const summon=[1,'凝刃',0];
  const common={tier:4,element:'E-01',ready,draw};
  function layers(impact,peak,glint,after=impact+12){
    const list=[
      {id:'metal-blade',name:'金光化刃',at:54},
      {id:'metal-filings',name:'掌中聚光',at:29},
      {id:'metal-wake',name:'流光绕刃',at:49},
      {id:'metal-polish',name:'镜面走光',at:glint}
    ];
    if(impact>=0)list.push(
      {id:'metal-sweep',name:'挥斩光幕',at:peak},
      {id:'metal-contact',name:'刃光延展',at:impact+3});
    list.push({id:'metal-scrape',name:impact<0?'刃芯脉动':'散刃余晖',at:impact<0?98:after},
      {id:'metal-shadow',name:'金光映地',at:impact<0?57:impact+4});
    return list;
  }

  arts.metal={
    ...common,id:'metal',title:'孤锋凝刃',kind:'combo',
    idea:'先在掌中凝出金刃。蹬地跃起，把长刃留在身后。下落时双臂越过头顶，借全身重量劈下，触靶一瞬金光沿斩面倾泻。',
    scale:'K4 · 一次金系化形。起跳改变出刀方向，整柄刃在这一击里化光散尽。',
    poseNote:'共用凝刃起手。新增屈膝起跳、空中反弓、合臂下劈和落地压身。',
    study:{
      join:109,contact:132,peak:135,end:218,hold:5,
      inputs:[summon,[2,'跳跃',60],[3,'攻击',109]],focus:[43,58,109,124,.88],
      beats:[...beats,[60,'屈膝蓄力'],[76,'蹬地起跳'],[94,'反弓引刃'],[109,'空中举刃'],
        [121,'俯身带刀'],[127,'挥臂下劈'],[132,'刃口触靶'],[135,'落地倾光'],[141,'沉身压住'],
        [162,'余光消散'],[175,'起身收势'],[218,'站定']],
      x:[...opener,[70,367],[76,370,1.03],[88,382,.92],[99,391,.59],
        [114,398,.47],[124,404,.85],[132,413,1.26],[135,417,.84],[142,420],
        [163,419],[187,415],[218,416]],
      z:[[0,0],[76,0],[78,7,3.47],[88,32,1.63],[99,41],[110,40,-.19],
        [119,35,-1.13],[126,23,-2.4],[132,6,-3],[134,0],[218,0]],
      response:{push:29,span:28,lift:0,hang:0},dust:[]
    },
    react(age){
      // A short downwards give before the base rocks back to upright.
      return age<16 ? {recover:14*ease(age,0,4)*(1-ease(age,6,16))} : {};
    },
    poses:leap,layers:layers(132,135,123)
  };
  arts.metalform={
    ...common,id:'metalform',parent:'metal',kind:'single',title:'凝刃',
    idea:'掌心的金光凝成一把长刀，亮纹沿刀面掠过。持刀后按 3，下一次徒手横扫换为进步斜劈。',
    scale:'K4 · 短暂化形，持刀本身不伤人。这里单独排练持刀与接招。',
    poseNote:'地面两招共用正握架势。右肘下沉，前臂托腕，虎口朝向护手，刀尾露在小指后方。',
    followUp:{id:'metalstrike',key:3,at:60},
    study:{
      join:0,contact:-1,peak:60,end:180,hold:0,response:null,dust:[],
      inputs:[summon],focus:[43,58,68,84,.88],
      beats:[...beats,[60,'持刀待发'],[120,'蓄刃'],[180,'持刀待发']],
      x:[...opener,[180,370]],z:[[0,0],[180,0]]
    },
    poses:form,layers:layers(-1,60,93)
  };
  arts.metalstrike={
    ...common,id:'metalstrike',parent:'metal',kind:'combo',title:'持刀斜劈',
    idea:'前脚轻抬，重心移到后脚。进步落脚，转肩送出一记斜劈，刀锋从肩上掠到腰前。后脚跟进，顺势收刀。',
    scale:'K4 · 持刀后把一次徒手横扫换成短促斜劈。刀光随收势消散。',
    poseNote:'沿用正握持刀架势。新增移重、进步转肩和随刀追步，重心接回双脚之间。',
    study:{
      join:60,contact:90,peak:94,end:152,hold:0,
      inputs:[summon,[3,'攻击',60]],focus:[43,58,73,84,.88],
      beats:[...beats,[60,'持刀'],[70,'移重提脚'],[78,'举刀进步'],[84,'踏稳转胯'],
        [90,'触靶'],[94,'斜劈过靶'],[102,'追步换重'],[116,'顺势收刀'],[152,'站定']],
      x:[...opener,[71,366],[77,367,.52],[84,378,1.75],[90,387,1.36],
        [95,392,.68],[103,395,.23],[114,397],[129,395],[152,396]],
      z:[[0,0],[152,0]],response:{push:24,span:29,lift:0,hang:0},dust:[]
    },
    poses:stroke,layers:layers(90,94,83,110)
  };
  arts.metalcut={
    ...common,id:'metalcut',parent:'metal',kind:'combo',title:'横冲长斩',
    idea:'沉肩横冲，刀尖留在身后。转腰带刀从身侧掠到身前，金光压出一道浅弧。人随刀走，后脚追上收势。',
    scale:'K4 · 借横冲把一次平斩拉成长而薄的金色刀光，沿刀路散尽。',
    poseNote:'共用正握起手。位移取自横冲，新增侧身拖刀、低位横斩与前移收步。',
    study:{
      join:94,contact:100,peak:104,end:182,hold:2,advance:[84,106],
      inputs:[summon,[2,'位移',60],[3,'攻击',94]],focus:[43,58,84,96,.88],
      beats:[...beats,[60,'沉肩引刃'],[76,'后脚蓄力'],[84,'蹬地横冲'],[94,'转胯带肩'],
        [98,'拖锋疾扫'],[100,'横锋触靶'],[104,'金光横贯'],[112,'追步换重'],
        [128,'顺势收刀'],[151,'回身'],[182,'站定']],
      // Cover M-0004's full 78 pixels, accelerating into contact. Leave
      // momentum for the gathering step after the weapon has passed.
      x:[...opener,[71,363,-.92],[80,356],[84,356],[88,359,1.7],[91,367,3.68],
        [94,382,5.49],[97,399,5.72],[100,415,4.72],[103,427,3.25],[106,434,1.88],
        [112,443,1.05],[119,448,.46],[127,450],[146,448],[164,446],[182,447]],
      z:[[0,0],[182,0]],response:{push:42,span:35,lift:9,hang:26},dust:[]
    },
    poses:cleave,layers:layers(100,104,93)
  };

  // BODY-001 keys in [across, forward, height]. The last two grips match
  // to keep interpolation through frame 60 independent of the next pose.
  function open({key,ready,load,brace}){
    return [
      ready(0),load(8,1),
      key(14,[1,-2,11.5],[.32,.13,.56,.32,-1],[9,2,16],[-4,9,22],[6,-6,1],[-5,8,1]),
      key(22,[1,-1,12],[.35,.07,.39,.23,-1],[9,9,15],[-4,11,19],[6,-8,1],[-5,13,4]),
      key(32,[0,3,14],[.18,-.03,-.3,-.08],[7,18,22],[-4,7,20],[6,-11,2],[-5,14,1]),
      brace(44,1,[0,2,15.8],[.02,-.1,-.53,-.16,1],[7,21,26],[-6,2,20]),
      armed(54,brace),armed(60,brace)
    ];
  }
  function armed(t,brace){
    return brace(t,0,[0,1,15],[.09,-.03,-.45,-.1],[8,19,23.5],[-6,1,19]);
  }
  // The grounded techniques keep the right elbow below and to the rear
  // of the wrist. The free hand balances the torso instead of meeting it.
  // The older two-arm aerial pickup has its own untouched keys above.
  function guard(t,brace){
    return brace(t,0,[0,1,15.4],[.09,-.05,-.28,-.15],[9,16.7,25],[-7,-4,20]);
  }
  function drawSaber({key,load,ready,brace}){
    return [
      ready(0),load(8,1),
      key(14,[1,-2,12],[.29,.11,.54,.28,-1],[8,5,17],[-5,8,22],[6,-6,1],[-5,8,1]),
      key(22,[1,0,12.7],[.34,.06,.18,.08,-1],[9,10,19],[-6,3,21],[6,-8,1],[-5,12,4]),
      key(32,[0,2,14],[.19,-.04,-.21,-.12],[9,17,23.5],[-6,-2,20],[6,-11,2],[-5,14,1]),
      brace(44,1,[0,2,15.6],[.07,-.07,-.4,-.2,1],[9,18,26],[-7,-5,21]),
      guard(54,brace),guard(60,brace)
    ];
  }
  function form(h){
    return [...drawSaber(h),guard(180,h.brace)];
  }
  function stroke(h){
    const {key,ready}=h;
    // Lift the hand from the bent elbow, load the opposite leg and turn
    // the chest over a planted lead foot before the point overtakes it.
    return [...drawSaber(h),
      key(65,[0,0,14.2],[.11,.06,.05,.09],[9,12,28],[-6,0,20],[6,-8,1],[-5,11,1]),
      key(71,[2,-3,12.4],[.19,.12,.66,.43,-1],[10,5,31],[-5,10,23],[6,-6,1],[-5,10,4]),
      key(77,[1,-2,13.5],[.03,.12,1.01,.51,-1],[9,-1,35],[-5,15,26],[6,-7,1],[-5,11,7]),
      key(81,[0,0,14.6],[-.04,.04,.89,.1],[8,1,38],[-5,15,27],[6,-12,1],[-6,17,4]),
      key(84,[0,2,13.8],[.11,.02,.58,-.22,-1],[9,6,38],[-6,11,25],[6,-16,2],[-6,17,1]),
      key(87,[0,3,13.4],[.28,-.02,.06,-.53,-2],[9,17,34],[-8,1,23],[6,-17,4],[-6,12,1]),
      key(90,[0,4,13],[.39,-.08,-.63,-.7,-2],[7,26,25],[-7,-7,21],[6,-16,4],[-6,8,1]),
      key(94,[0,5,12],[.5,-.15,-1.17,-.81,-2],[4,29,20],[-5,-11,19],[6,-15,5],[-6,4,1]),
      key(100,[0,4,11.6],[.53,-.16,-1.57,-.95,-2],[-6,25,15],[-2,-12,19],[6,-12,6],[-6,1,1]),
      key(106,[0,3,12.1],[.42,-.13,-1.68,-1.03,-2],[-8,22,14],[2,-11,21],[6,-6,4],[-6,0,1]),
      key(114,[0,0,13.6],[.21,-.04,-1.25,-.64,-1],[-7,13,17],[-4,-5,23],[6,-6,1],[-6,4,3]),
      key(125,[0,-1,14.9],[.12,.08,-.38,-.16],[6,6,21],[-6,8,23],[6,-5,1],[-6,9,1]),
      key(138,[0,0,16],[.08,.02,.16,.12],[9,5,21],[-6,10,23]),
      ready(152)
    ];
  }
  function leap(h){
    const {key,brace,ready}=h;
    return [...open(h),
      brace(67,2,[1,-2,11.3],[.39,.07,.29,.26,-1],[10,6,22],[-5,11,24]),
      brace(73,2,[2,-3,8.3],[.76,.18,.82,.39,-2],[11,-6,17],[-5,15,18]),
      key(76,[0,1,13],[.51,.15,.86,.37,-2],[10,-10,18],[-6,17,25],[5,-10,1],[-4,10,5]),
      key(81,[0,3,17],[.28,.13,.92,.48,-1],[9,-11,23],[-5,16,33],[5,-10,2],[-4,13,12]),
      key(89,[0,3,17],[-.05,.09,1.07,.41,2],[8,-12,29],[-4,14,33],[6,-12,4],[-4,12,13]),
      key(98,[0,1,16.2],[-.31,.16,1.02,.45,3],[8,-12,34],[-4,8,35],[6,-12,7],[-6,10,12]),
      key(109,[0,1,16],[-.38,.12,.88,.41,3],[7,-11,37],[-4,-1,35],[6,-13,8],[-6,12,11]),
      // The hips and shoulders drive down first. Both hands stay high.
      key(118,[0,1,16],[-.24,.04,.72,.13,3],[7,-8,39],[-4,0,35],[6,-13,8],[-6,12,10]),
      key(124,[0,3,16],[.08,-.1,.21,-.29,1],[5,4,42],[-3,4,36],[6,-14,9],[-6,13,8]),
      key(128,[0,4,15.8],[.3,-.13,-.2,-.4,-1],[5,11,39],[-4,8,34],[6,-14,8],[-6,14,5]),
      key(131,[0,4,14.4],[.54,-.12,-.53,-.43,-2],[5,17,35],[-4,11,30],[6,-12,7],[-6,13,3]),
      key(132,[0,4,13.2],[.71,-.1,-.75,-.46,-2],[5,22,27],[-4,14,24],[6,-11,6],[-6,12,2]),
      key(133,[0,4,12],[.9,-.06,-.89,-.48,-3],[5,26,18],[-4,16,18],[6,-11,4],[-6,11,1]),
      key(135,[0,4,10.1],[1.02,.02,-.94,-.43,-3],[6,23,9],[-4,15,11],[6,-13,2],[-6,10,1]),
      key(141,[1,4,7.3],[1.19,.14,-.83,-.35,-3,1],[7,17,4],[-5,12,7],[6,-15,1],[-6,7,1]),
      key(159,[1,4,8],[1.1,.12,-.69,-.3,-3,1],[8,17,5],[-6,11,9],[6,-14,1],[-6,8,1]),
      key(171,[1,2,10],[.79,.12,-.45,-.17,-2],[9,15,11],[-6,11,16],[6,-12,1],[-6,10,1]),
      key(187,[0,-1,15.8],[.12,.09,.18,.1],[9,4,20],[-6,14,25],[5,-8,1],[-5,10,2]),
      key(202,[0,0,16],[.08,.04,.28,.23],[9,3,19],[-6,10,23]),
      ready(218)
    ];
  }
  function cleave(h){
    const {key,ready}=h;
    // Let the shoulder turn away before the foot drives. The right wrist
    // comes around the near hip and crosses to the far side on exit.
    return [...drawSaber(h),
      key(67,[1,0,14.2],[.17,.07,.3,.13],[10,10,27],[-5,5,21],[6,-9,2],[-5,14,1]),
      key(74,[1,-3,11.6],[.31,.15,.93,.54,-1],[11,0,24],[-5,14,24],[6,-12,2],[-5,16,1]),
      key(80,[1,-3,10.1],[.48,.14,1.23,.62,-2],[8,-8,21],[-4,16,23],[6,-8,1],[-5,13,1]),
      key(84,[1,-2,9.6],[.61,.09,1.34,.59,-2],[7,-11,20],[-4,15,20],[6,-8,1],[-5,13,1]),
      key(89,[0,3,11.4],[.76,.05,1.31,.43,-3],[7,-11,21],[-5,17,23],[6,-13,2],[-6,9,4]),
      key(94,[0,4,12.3],[.69,.06,1.19,.02,-3],[9,-10,26],[-6,18,25],[6,-16,6],[-6,15,6]),
      key(97,[0,4,12],[.58,.03,.81,-.36,-2],[14,-4,29.6],[-7,14,26],[6,-15,6],[-6,16,4]),
      key(99,[0,4,11.8],[.49,-.03,.1,-.63,-2],[20,6,31.6],[-8,4,23],[6,-16,5],[-6,17,2]),
      key(100,[0,4,11.7],[.41,-.07,-.5,-.75,-2],[17,16,32],[-7,-3,21],[6,-16,5],[-6,15,1]),
      key(103,[0,5,11.7],[.41,-.11,-1.26,-.89,-2],[6,25,25.7],[-4,-11,20],[6,-15,6],[-6,3,1]),
      key(106,[0,5,11.3],[.45,-.17,-1.74,-1.07,-2],[-5,23,19],[-2,-12,20],[6,-12,6],[-6,-4,1]),
      key(112,[0,4,11.5],[.47,-.14,-2.1,-1.24,-1],[-11,13,14],[2,-10,21],[6,7,3],[-6,-12,2]),
      key(119,[0,2,12.7],[.28,-.1,-1.96,-1.19,-1],[-12,7,16],[3,-8,22],[6,9,1],[-6,-13,4]),
      key(128,[0,1,14],[.14,-.03,-1.45,-.79],[-9,3,18],[-3,-4,22],[6,7,1],[-6,-6,2]),
      key(142,[0,0,15.4],[.12,.06,-.54,-.14],[5,5,19],[-6,8,21],[6,1,3],[-6,4,1]),
      key(160,[0,0,16],[.09,.03,.21,.21],[9,5,20],[-6,11,24],[6,-7,1],[-6,7,1]),
      ready(182)
    ];
  }

  // Uniformly timed Hermite samples of the same root keys as the cut.
  // Historical samples trace the moving wrist and never replay a game tick.
  function sample(keys,t){
    let i=1;
    while(i<keys.length-1 && t>keys[i][0])i++;
    const [a,x,v=0]=keys[i-1], [b,y,w=0]=keys[i], u=ramp(t,a,b), h=b-a;
    return mix(x,y,u*u*(3-2*u))+h*u*(1-u)*(v*(1-u)-w*u);
  }
  const commonPitch=[[0,.42],[16,.58,.012],[34,.84,.007],[45,.94],[54,.78],[60,.78]];
  const guardAngle=[[0,.68],[14,.85],[24,1.06],[43,1.19],[54,1.12],[60,1.12]];
  const strokePitch=[[60,1.12],[71,1.58,.053],[80,2.03],[84,1.94,-.067],
    [87,1.48,-.243],[89,.79,-.39],[90,.33,-.355],[92,.027,-.079],
    [96,-.16,-.026],[102,-.25],[112,-.05]];
  const wristAngle=[[0,-.2],[14,-.41],[25,-.54],[44,-.31],[54,-.26],[60,-.26]];
  const liftWrist=[[60,-.26],[67,-.94,-.074],[78,-1.21],[84,-1.19],
    [87,-.69,.21],[90,-.15],[94,-.15],[101,-.75],[106,-.7],[110,-.89]];
  // The finger, wrist and blade point do not turn in lockstep. Hold the
  // trailing point through the shoulder change, then cross in a few ticks.
  const liftPitch=[[60,1.08],[67,1.5,.086],[73,2.23,.115],[79,2.92,.059],
    [92,3.33],[109,3.44],[118,3.32,-.033],[124,3.08,-.072],[126,2.76,-.26],
    [128,2.12,-.36],[130,1.44,-.39],[131,1.02,-.54],
    [132,.312,-.43],[134,-.165,-.06],[138,-.24],[149,-.2]];
  // Rotate a rigid 60-unit sword in a banked plane. P and Q are
  // orthonormal in forward / view-down / camera-depth space. The body's
  // projection [forward, .53*across - height] scales view-down by 1.13.
  const turn=[[60,0],[69,-1,-.136],[80,-2.12,-.057],[87,-2.18,-.02],
    [94,-3.055,-.125],[96,-3.39,-.237],[98,-4.04,-.41],
    [99,-4.51,-.57],[100,-5.16,-.63],[101,-5.69,-.39],
    [103,-6.16,-.106],[105,-6.295,-.05],[111,-6.5]];
  const backdraw=[[60,1.12],[70,.94,-.05],[80,.44,-.047],[88,.108,-.02],
    [94,0],[107,0],[113,.04]];
  const bank=.14, projectedHeight=hypot(1,.53);
  function direction(id,t) {
    if(id!=='metal'){
      const driving=id==='metalcut'&&t>60;
      const pitch=driving?sample(backdraw,t):
        sample(id==='metalstrike'&&t>60?strokePitch:guardAngle,t);
      const yaw=driving?sample(turn,t):0, roll=driving?.053*ease(t,63,84):0;
      const a=cos(yaw)*cos(pitch), b=sin(yaw)*cos(pitch);
      const down=b*sin(bank)-sin(pitch)*cos(bank);
      const depth=b*cos(bank)+sin(pitch)*sin(bank);
      return [a*cos(roll)-down*sin(roll),projectedHeight*(a*sin(roll)+down*cos(roll)),depth];
    }
    if(t<=60){
      const a=sample(commonPitch,t);
      return [cos(a),-sin(a)];
    }
    const a=sample(liftPitch,t)-.3*(1-ease(t,60,67));
    const tilt=1-.38*ease(t,102,126)+.38*ease(t,130,134);
    const depth=1-.38*ease(t,63,76)+.1*ease(t,79,93)+.28*ease(t,105,131);
    return [cos(a)*depth,-sin(a)*tilt];
  }

  // BODY-001 stops at the right wrist. Continue its projected forearm
  // through the heel of the hand before placing the hilt in the palm.
  const driveWristX=[[60,3.55],[68,2.38,-.14],[76,1.97,-.15],[80,.18,-.78],[84,-2.13,-.32],
    [95,-3.5],[98,-1.65,1.13],[99,-.68,1.41],[100,1.32,1.22],[102,2.83],[108,1.1],[114,-.4]];
  const driveWristY=[[60,-.94],[69,-2.9],[76,-2.72,.08],[80,-1.13,.69],[84,1.41],[94,.43],
    [97,-.3,-.18],[99,-.43,-.17],[101,-1.13,-.22],[105,-2.62],[111,-3.34]];
  function socket(wrist,id,t) {
    if(id==='metalcut'&&t>60){
      return {x:wrist.x+sample(driveWristX,t),y:wrist.y+sample(driveWristY,t)};
    }
    const a=sample(id==='metalstrike'&&t>60?liftWrist:wristAngle,t);
    return {x:wrist.x+3.68*cos(a),y:wrist.y+3.68*sin(a)};
  }

  // Near/far wrist positions relative to the chest. Crossing the camera
  // plane changes the visible portion of the same weapon, not its length.
  const sweepDepth=[[60,10],[74,13],[84,8],[94,11],[99,24],[103,9],[106,-5],[112,-13]];
  const cutDepth=[[60,10],[79,16],[90,10],[94,4],[100,-8],[110,-12]];
  function frame(p,q,t=q.t) {
    const {id,contact}=q, sky=id==='metal', idle=id==='metalform', age=t-contact;
    const study=arts[id].study;
    const root=t===q.t?p:{x:p.x+sample(study.x,t)-sample(study.x,q.t),y:p.y,z:sample(study.z,t)};
    const hand=A.performance.hand(root,{...q,t});
    const [x,y,depth]=direction(id,t), length=hypot(x,y)||1;
    const drive=id==='metalcut', simple=id==='metalstrike';
    const terminal=simple?15:4;
    const rush=idle?0:ease(age,-15,0)*(1-ease(age,terminal,terminal+7));
    const bloom=sky?ease(age,-3,1):0;
    const strength=ease(t,6,23)*(idle?1:1-ease(age,terminal-1,terminal+6));
    const reach=.12+.88*ease(t,14,46);
    const extend=sky?ease(t,60,76):0;
    const span=sky?66+36*extend+11*bloom:60;
    const width=sky?(3.45+1.4*extend+1.95*bloom)*min(1,.36+length*.68):
      3.4*(1-.52*depth*depth);
    const grip=sky?hand:socket(hand,id,t);
    const socketZ=drive?sample(sweepDepth,t):simple?sample(cutDepth,t):10;
    return {x:grip.x,y:grip.y,wrist:hand,depth,socketZ,ax:x*span,ay:y*span,nx:-y/length,ny:x/length,
      reach,width,rush,bloom,strength,t,sky,idle,drive,simple,terminal,age,light:q.lightTick??t};
  }
  // The positive side faces the target in guard. Keep this cutting edge
  // ruler-straight. Only the back is clipped into the oblique tip facet.
  function at(r,u,v=0,pad=0) {
    const flat=(.99-.12*u)*unit((1-u)/.175);
    const side=u<.08?v:.78-(1-v)*flat;
    const curve=-11*r.bloom*u*u;
    const offset=r.width*side+curve+pad;
    return [r.x+u*r.ax+offset*r.nx,r.y+u*r.ay+offset*r.ny];
  }

  const pale='#fffde2', sun='#ffe977', gold='#ffcb34';
  function poly(c,color,pts) {
    if(pts.length<3)return;
    c.beginPath();
    for(const [x,y] of pts)c.lineTo(x,y);
    c.closePath();c.fillStyle=color;c.fill();
  }
  function line(c,color,w,pts){
    c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function ray(c,color,[x,y],[X,Y],w) {
    const dx=X-x,dy=Y-y,n=hypot(dx,dy)||1;
    const a=dy*w/n,b=-dx*w/n;
    poly(c,color,[[x,y],[x+dx*.2+a,y+dy*.2+b],[X,Y],[x+dx*.33-a,y+dy*.33-b]]);
  }
  function glow(c,[x,y],w,h,power,col='#ffbf27') {
    if(power<=0)return;
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,col);g.addColorStop(.44,col+'69');g.addColorStop(1,col+'00');
    c.globalCompositeOperation='lighter';c.globalAlpha*=power;
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function spark(c,[x,y],r) {
    poly(c,pale,[[x-1.5*r,y],[x-.17*r,y-.17*r],[x,y-r],[x+.17*r,y-.17*r],
      [x+1.5*r,y],[x+.15*r,y+.14*r],[x,y+r],[x-.16*r,y+.14*r]]);
  }
  // A tapered band through arbitrary time samples. The width is evaluated
  // on the path normal, so a rising and a receding edge keep their shape.
  function ribbon(c,col,points,w) {
    const a=[],b=[],n=points.length-1;
    for(let i=0;i<=n;i++){
      const [x,y]=points[i],prev=points[max(0,i-1)],next=points[min(i+1,n)];
      const dx=next[0]-prev[0],dy=next[1]-prev[1];
      const d=w*sin(PI*i/n)/(hypot(dx,dy)||1);
      a.push([x+dy*d,y-dx*d]);b.push([x-dy*d,y+dx*d]);
    }
    poly(c,col,a.concat(b.reverse()));
  }
  function path(fn,n=16){
    return Array.from({length:n+1},(_,i)=>fn(i/n));
  }
  // Each strip is cut from the same polygon in blade space. A hard spine
  // break at .825 is retained even when the final stroke bends the light.
  function facet(c,r,color,u0,u1,v0,v1) {
    if(u1<=u0)return;
    const stops=[u0,.24,.43,.63,.825,.92,u1].filter((u,i)=>!i||i===6||(u>u0&&u<u1));
    const pts=v=>stops.map(u=>at(r,u,v));
    poly(c,color,pts(v0).concat(pts(v1).reverse()));
  }
  function reflection(c,r,bands,tilt=0){
    const g=c.createLinearGradient(...at(r,0,0),...at(r,1,0,tilt));
    for(const [u,color] of bands)g.addColorStop(u,color);
    return g;
  }

  function handle(c,r) {
    if(!r.strength||!r.sky||r.t<=60)return;
    c.save();c.globalAlpha*=r.strength*ease(r.t,60,76);
    const p=(u,v)=>at(r,u,v);
    line(c,'#573922',4.6,[p(-.136,0),p(.11,0)]);
    line(c,'#febc3f',2.2,[p(-.136,0),p(.11,0)]);
    line(c,pale,1,[p(-.136,-.16),p(.11,-.16)]);
    poly(c,pale,[p(-.18,0),p(-.13,-.53),p(-.094,0),p(-.13,.53)]);
    for(const side of [-1,1]){
      poly(c,'#bb6917',[p(.035,0),p(.074,side*1.84),p(.146,side*2.4),p(.1,side*.61)]);
      poly(c,sun,[p(.047,0),p(.08,side*1.83),p(.146,side*2.4),p(.099,side*.83)]);
      line(c,pale,1.2,[p(.052,0),p(.083,side*1.8),p(.146,side*2.4)]);
    }
    c.restore();
  }

  // A small guard needs a distinct thumb and heel in this side view.
  // Place the knuckles over the grip with the thumb towards the quillons.
  // Work in projected pixels so drawing out the edge never grows the hand.
  function forwardGrip(c,r) {
    const alpha=r.strength*(r.sky?1-ease(r.t,60,76):1);
    if(!alpha)return;
    c.save();c.globalAlpha*=alpha;
    const scale=min(1,.34+hypot(r.ax,r.ay)/82);
    const p=(s,n=0)=>[r.x+s*scale*r.ny+n*r.nx,r.y-s*scale*r.nx+n*r.ny];
    const ink='#0d1b26', iv='#fff8de';
    line(c,ink,4.2,[p(-10),p(7)]);
    line(c,'#965618',2.8,[p(-10),p(7)]);
    line(c,sun,.95,[p(-10,-.7),p(7,-.7)]);
    poly(c,ink,[p(-13.5),p(-11,-2.9),p(-8,-2.4),p(-8,2.4),p(-11,2.9)]);
    poly(c,gold,[p(-12.2),p(-10.4,-2),p(-8.7,-1.7),p(-8.7,1.7),p(-10.4,2)]);
    line(c,pale,1,[p(-11.5,-.5),p(-10.2,-1.6),p(-9.3,-1.3)]);
    poly(c,'#723700',[p(8,-7),p(5,-3),p(5,4),p(9,8.9),p(8,3),p(9,-3)]);
    line(c,gold,2.1,[p(8,-6),p(6,-2.8),p(6,3.3),p(8,7.5)]);
    line(c,pale,1,[p(8.2,-6.1),p(7,-2.2),p(7,3.1),p(8.5,7.3)]);
    line(c,ink,7.4,[p(-1.6),p(1.8)]);
    line(c,'#87a3ab',5.1,[p(-1.6),p(1.8)]);
    line(c,iv,3.5,[p(-1.6,1),p(2,1)]);
    line(c,'#435960',.86,[p(-1,.8),p(-1,2.7)]);
    line(c,'#435960',.86,[p(1,.9),p(1,2.6)]);
    line(c,ink,3.5,[p(-.3,-1.5),p(3.4,-.95)]);
    line(c,iv,2.1,[p(-.6,-1.9),p(3.4,-1.2)]);
    c.restore();
  }

  // The wrist cuff, wrapped hilt and thumb share a single projected
  // socket. The pommel and guard foreshorten with the blade itself.
  function grasp(c,r){
    if(!r.strength)return;
    const p=(s,n=0)=>[r.x+s*r.ax/60+n*r.nx,r.y+s*r.ay/60+n*r.ny];
    const wrist=[r.wrist.x,r.wrist.y],ink='#0d1b26';
    c.save();c.globalAlpha*=r.strength;
    line(c,ink,6.6,[wrist,p(-.18)]);
    line(c,'#94afba',4.2,[wrist,p(-.18)]);
    line(c,ink,3.6,[p(-10),p(6)]);
    line(c,'#a15a19',2.1,[p(-10),p(6)]);
    line(c,'#ffc343',.9,[p(-9,-.62),p(5,-.62)]);
    poly(c,ink,[p(-11.7),p(-9.4,-2.35),p(-8,-1.92),p(-8,1.92),p(-9.4,2.35)]);
    poly(c,gold,[p(-10.5),p(-9.1,-1.56),p(-8.6,.7),p(-9.5,1.32)]);
    // The curled fingers cover the wrap. Thumb crosses the top towards
    // the index knuckle, with a gap before the front quillon.
    line(c,ink,6.55,[p(-1.86),p(1.85)]);
    line(c,'#96aeb2',4.73,[p(-1.83),p(1.73)]);
    line(c,'#fff8de',3.35,[p(-1.45,.86),p(2.03,.86)]);
    line(c,'#637c80',.81,[p(-.54,1.28),p(-.54,2.31)]);
    line(c,'#637c80',.76,[p(1.27,1.32),p(1.27,2.42)]);
    line(c,ink,2.84,[p(.5,-1.42),p(2.69,-.49)]);
    line(c,'#fff8de',1.8,[p(.18,-1.82),p(2.52,-.85)]);
    const guard=[p(7.21,-6.15),p(5.83,-2.69),p(5.85,2.5),p(7.43,6.05)];
    line(c,'#412513',3.35,guard);
    line(c,'#e4a219',2.36,guard);
    line(c,pale,.98,[p(7.9,-6),p(6.51,-2.5),p(6.53,2.41),p(8.04,5.82)]);
    c.restore();
  }

  // Polished bronze shadow, gold flat, narrow bevel and an unbroken lip.
  // Opposing light values on neighbouring planes keep the weapon legible
  // when the guard is only a few pixels high.
  function blade(c,r) {
    if(!r.strength || r.reach<=.12)return;
    c.save();c.globalAlpha*=r.strength;
    const end=r.reach;
    const face=reflection(c,r,[[0,'#8d4210'],[.23,'#efae2a'],[.48,'#cc700e'],
      [.67,'#ffd44e'],[.82,'#f39e19'],[1,'#ffefa4']]);
    facet(c,r,'#71340e',.085,end,-1.12,1.1);
    facet(c,r,'#f9bc43',.09,end,-1,-.78);
    facet(c,r,face,.09,end,-.78,.34);
    facet(c,r,'#76380e',.09,end,-.74,-.49);
    facet(c,r,'#fff4a9',.09,end,.2,.42);
    facet(c,r,'#ffbd22',.09,end,.42,.71);
    facet(c,r,'#fffde2',.09,end,.71,1.03);
    if(end>.825){
      poly(c,'#fff0a9',[at(r,.825,-1),at(r,end,-1),at(r,min(end,.945),.55)]);
      line(c,pale,.74,[at(r,.825,-1),at(r,end,-1)]);
    }
    if(end>.2){
      poly(c,'#71401b',[at(r,.09,-1),at(r,.185,-.5),at(r,.115,.91),at(r,.09,.91)]);
      poly(c,sun,[at(r,.1,-.93),at(r,.16,-.45),at(r,.11,.38)]);
    }
    if(end<1)spark(c,at(r,end),2+2.6*sin(PI*end));
    c.restore();
  }

  // The light crosses the broad plane first. Its delayed catch is narrower
  // on the honed bevel. A dark reflection travels just ahead of the light.
  function polish(c,r) {
    if(r.reach<=.18||!r.strength)return;
    c.save();c.globalAlpha*=r.strength;
    const cycle=((r.light+10)%40)/40;
    const sweep=(v0,v1,lag,tilt,stops)=>{
      const u=1.56*cycle-.27-lag;
      const g=reflection(c,r,stops.map(([d,col])=>[unit(u+d),col]),tilt);
      facet(c,r,g,.1,r.reach,v0,v1);
    };
    sweep(-.77,.29,0,-36,[[-.24,'#fff19200'],[-.09,'#fff192b8'],[-.043,'#fff6bbf7'],
      [.008,'#ffffff'],[.016,'#fffda2'],[.02,'#843c0add'],[.113,'#713011df'],[.19,'#74320700']]);
    sweep(.32,1,.058,24,[[-.09,'#fff4a900'],[-.028,'#fffed9'],[.014,'#ffffff'],[.06,'#fff3b100']]);
    const u=1.56*cycle-.328;
    if(u>.1&&u<r.reach){
      const point=at(r,u,.88), k=sin(PI*(u-.1)/(r.reach-.1));
      glow(c,point,9,9,.58*k);
      spark(c,point,(3.4+r.rush*1.2)*k);
    }
    c.restore();
  }

  function pulse(c,r) {
    if(r.reach<.22||!r.strength)return;
    c.save();c.globalAlpha*=r.strength;
    const u=((r.light+4)%30)/30,a=max(.12,u-.13),b=min(u+.19,r.reach);
    if(a<b){
      const pts=path(v=>at(r,mix(a,b,v),-.57));
      ribbon(c,'#ffcf24c5',pts,1.18);
      ribbon(c,pale,pts,.53);
    }
    c.restore();
  }

  function gather(c,r,world) {
    if(r.t<3||r.t>=60)return;
    const strength=ease(r.t,3,16)*(1-ease(r.t,42,60));
    c.save();c.globalAlpha*=strength;
    glow(c,[r.x,r.y],18,16,.36);
    for(let i=0;i<24;i++){
      const u=(world*.031+i*.618)%1, a=i*2.4+world*.058;
      const from=k=>[r.x+(1-k)*(38+i%5*4)*cos(a+k*.72),
        r.y+(1-k)*24*sin(a+k*.72)-12*(1-k)];
      ray(c,i%3?gold:pale,from(u),from(max(0,u-.18)),.58+.34*(i%3));
    }
    c.restore();
  }
  function mantle(c,r) {
    if(!r.strength)return;
    c.save();c.globalAlpha*=r.strength;
    for(let i=1;i<=6;i++){
      const u=r.reach*i/7;
      glow(c,at(r,u),16+7*r.rush,16+7*r.rush,.15+.035*r.rush);
    }
    if(!r.idle&&!r.simple){
      const u=ease(r.age,-20,-10)*(1-ease(r.age,-8,-3));
      const point=at(r,1);
      const radius=r.drive?9:11;
      glow(c,point,radius,radius,.56*u);
      if(u>0)spark(c,point,3.8*u);
    }
    if(r.rush){
      const rim=path(u=>at(r,mix(.1,r.reach,u),-1,-1-4*r.bloom*sin(u*PI)));
      ribbon(c,'#ffd55377',rim,r.rush*(1+2*r.bloom));
      ribbon(c,'#fff5babb',rim,.59*r.rush);
    }
    c.restore();
  }

  // Show the fast crossing as one continuous swath. The tip samples are
  // smoothed along the path, with each end pinned to the actual blade.
  // A normal to the path preserves the breadth through foreshortening.
  function arc(c,p,q,r) {
    const {age,t,sky,simple}=r, lead=6, terminal=4;
    const tail=ease(age,terminal,terminal+(simple?8:14));
    if(age<=-lead||tail===1)return;
    const stop=min(t,q.contact+terminal), start=mix(q.contact-lead,stop,tail);
    const points=path(u=>at(frame(p,q,mix(start,stop,u)),1),36);
    for(let j=0;j<3;j++){
      const before=points.slice();
      for(let i=1;i<points.length-1;i++){
        const d=min(3,i,points.length-i-1);
        points[i]=[0,1].map(k=>.5*before[i][k]+.25*(before[i-d][k]+before[i+d][k]));
      }
    }
    const power=ease(age,-lead,0)*(1-tail);
    const edge=points.map(([x,y],i)=>{
      const u=i/(points.length-1);
      const [a,b]=points[max(0,i-1)],[h,k]=points[min(points.length-1,i+1)];
      const width=(sky?39:13)*(.19+.81*power)*sin(PI*u**1.4)**.65;
      const f=width/(hypot(h-a,k-b)||1);
      return v=>[x-(k-b)*f*v,y+(h-a)*f*v];
    });
    c.save();c.globalAlpha*=power;
    function band(a,b,col){
      poly(c,col,edge.map(pt=>pt(a)).concat(edge.map(pt=>pt(b)).reverse()));
    }
    band(-.18,1.06,'#ff9a203d');
    band(-.1,.76,'#ffb0227a');
    band(-.03,.51,'#ffce2fcc');
    band(.04,.31,'#fff2a8');
    band(.11,.22,'#fffefa');
    band(-.14,-.108,'#ffeda2dd');
    band(.62,.68,'#fff3a0ce');
    for(let i=0;i<4;i++){
      const pts=edge.slice(2+6*i,15+6*i).map((point,j)=>point(.93+.045*i-j*.047));
      ribbon(c,i%2?sun:'#fff9bddd',pts,1.16);
    }
    c.restore();
  }

  // The light spilling through the bevel is a widening continuation of
  // the held sword. Follow the actual wrist and blade until the cut ends.
  function burst(c,p,q,r) {
    const {age,simple,drive,sky}=r,terminal=4;
    if(age<0||age>terminal+5)return;
    const hit=frame(p,q,q.contact), center=at(hit,sky?.23:drive?.82:.76,.5);
    const face=drive?-1:1;
    const power=1-ease(age,terminal-1,terminal+5);
    const spread=(sky?10:3.6)*(1+.5*ease(age,0,terminal));
    c.save();c.globalAlpha*=power;
    glow(c,center,sky?18:29,sky?31:15,.7*(1-ease(age,0,8)));
    if(age<5)spark(c,center,(simple?4:7)*(1-age/5));
    const edge=(v)=>path(k=>{
      const u=.09+.91*k;
      return at(r,u,face,v*spread*sin(PI*k)**.73);
    });
    const veil=(a,b,col)=>poly(c,col,edge(a).concat(edge(b).reverse()));
    veil(-1.7,1.15,'#ffb82755');
    veil(-.79,.62,'#ffe245a6');
    veil(-.3,.24,'#fffacd');
    for(let i=0;i<(sky?5:2);i++){
      const u=.12+.16*i;
      const trail=path(v=>{
        const h=u+v*.19;
        return at(r,h,face,face*spread*(.4+.85*v+.35*sin(11*h+age*.47)));
      });
      ribbon(c,i%2?sun:pale,trail,1.25);
    }
    c.restore();
  }

  // Preserve the last angular silhouette through release. Carry every
  // station along its own measured tangent, feather sideways, then clear
  // the guard before the tip. All travel is local to the final stroke.
  function dissolve(c,p,q,r) {
    const {terminal,simple,drive,age}=r, t=age-terminal;
    if(t<0||t>=29)return;
    const end=frame(p,q,q.contact+terminal), prev=frame(p,q,q.contact+terminal-3);
    const amount=ease(t,0,29), drift=1-(1-amount)**2;
    function slip(u,side,time) {
      const [x,y]=at(end,u,side),[px,py]=at(prev,u,side);
      const dx=x-px,dy=y-py;
      const distance=(drive?6:simple?9:16)*(1+.32*u)*time/(hypot(dx,dy)||1);
      const across=side*time*(drive?3:6), forward=time*(drive?.043:simple?.055:.084);
      return [x+dx*distance+end.ax*forward+end.nx*across,
        y+dy*distance+end.ay*forward+end.ny*across];
    }
    c.save();c.globalAlpha*=ease(t,0,3)*(1-amount);
    for(let i=0;i<9;i++){
      const v=(i-4)*.26, u0=mix(.09,1,ease(t,2+i%4,17+i%5*2));
      if(u0>=1)continue;
      const trail=path(k=>{
        const u=mix(u0,1,k);
        return slip(u,v,drift*(.9+.1*sin(i*4+7*k)));
      });
      ribbon(c,i%3?'#ffca3ed6':'#fff6ca',trail,(1-amount)*(i%3?1.3:.8));
    }
    for(let i=0;i<12;i++){
      const u=.13+.84*((7*i)%13)/13, v=i%2?1:-1;
      const trail=path(k=>slip(u+.024*k,v,max(0,drift+.21*(k-.5))*(.78+.26*sin(i*2.1))));
      ribbon(c,i%4?gold:pale,trail,1.08*(1-amount));
    }
    c.restore();
  }

  // The turn leaves one narrow ribbon swept by the real point. Keep a
  // depth at each sample so the near crossing passes over the jacket and
  // the loaded and trailing ends can disappear behind the shoulder.
  function shear(c,p,q,r,front){
    if(r.age<=-8||r.age>=16)return;
    const tail=ease(r.age,4,16);
    const end=min(q.t,q.contact+4), start=mix(q.contact-8,end,tail);
    const power=ease(r.age,-7,1)*(1-tail);
    const points=path(u=>{
      const s=frame(p,q,mix(start,end,u));
      const [x,y]=at(s,1);
      return {x,y,z:s.socketZ+60*s.depth,w:sin(PI*u)**.68*(.45+.55*power)};
    },30);
    // Depth crosses zero once between the trailing point and the hit.
    // Interpolate that seam so both passes terminate at the same pixel.
    const visible=[];
    for(const [i,b] of points.entries()){
      const a=points[i-1];
      if(a&&(a.z>=0)!==(b.z>=0)){
        const k=a.z/(a.z-b.z);
        visible.push({x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),w:mix(a.w,b.w,k)});
      }
      if(front===(b.z>=0))visible.push(b);
    }
    if(visible.length<2)return;
    c.save();c.globalAlpha*=power;
    function band(color,v0,v1){
      const side=v=>visible.map(s=>[s.x,s.y+s.w*v]);
      poly(c,color,side(v0).concat(side(v1).reverse()));
    }
    band('#ffa61748',-4.6,3.7);
    band('#ffcb35da',-2.2,2.3);
    band('#fffdee',-.15,1.65);
    band('#fff594aa',-3.6,-3.08);
    c.restore();
  }

  function grounded(c,p,q,r,front,on){
    if(on('metal-sweep')&&!r.idle){
      if(r.drive)shear(c,p,q,r,front);
      else if(!front)arc(c,p,q,r);
    }
    const near=r.socketZ>=0,tipNear=r.socketZ+60*r.depth>=0;
    if(r.strength&&(near===front||tipNear===front)){
      c.save();
      if(near!==tipNear){
        // Clip at the point where the blade passes through the torso
        // depth. The hilt stays with the wrist throughout the crossing.
        const u=-r.socketZ/(60*r.depth),end=near===front?-1:2;
        c.beginPath();
        for(const [a,d] of [[u,-45],[end,-45],[end,45],[u,45]]){
          c.lineTo(r.x+a*r.ax+d*r.nx,r.y+a*r.ay+d*r.ny);
        }
        c.closePath();c.clip();
      }
      if(on('metal-wake'))mantle(c,r);
      if(on('metal-blade'))blade(c,r);
      if(on('metal-polish'))polish(c,r);
      if(on('metal-scrape'))pulse(c,r);
      c.restore();
    }
    if(front&&!r.idle){
      if(on('metal-contact'))burst(c,p,q,r);
      if(on('metal-scrape'))dissolve(c,p,q,r);
    }
    if(front===near&&on('metal-blade'))grasp(c,r);
  }

  function draw(c,p,s,front,on) {
    const q=s.sequence;
    if(q.t<3||(q.contact>=0&&q.t>=q.contact+42)||!arts[q.id].layers.some(l=>on(l.id)))return;
    const r=frame(p,q);
    c.save();
    try{
      c.lineJoin=c.lineCap='round';
      if(!front){
        if(on('metal-shadow')){
          const [x]=at(r,.5*r.reach);
          glow(c,[x,p.y],min(55,x-291),9,.36*r.strength);
          if(!r.idle&&r.age>=0)glow(c,[s.targets[0].x,p.y],62,10,.51*(1-ease(r.age,3,27)));
        }
        if(on('metal-filings'))gather(c,r,q.worldTick);
      }
      if(!r.sky){grounded(c,p,q,r,front,on);return;}
      if(!front){
        if(on('metal-wake'))mantle(c,r);
        if(on('metal-blade'))handle(c,r);
        if(!r.idle&&on('metal-sweep'))arc(c,p,q,r);
      }else{
        if(on('metal-blade'))blade(c,r);
        if(on('metal-polish'))polish(c,r);
        if(!r.idle&&on('metal-contact')&&s.targets.length)burst(c,p,q,r);
        if(on('metal-scrape')){pulse(c,r);if(!r.idle)dissolve(c,p,q,r);}
        if(on('metal-blade'))forwardGrip(c,r);
      }
    }finally{c.restore();}
  }
})();
