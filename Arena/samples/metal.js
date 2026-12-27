// E-01 · One formed saber shared by four actions.
// The blade is a rigid tool in body space. Its edge follows the knuckles of
// the solved forearm, so every stance, heading and cut keeps the same grip.
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {sin,cos,acos,PI,min,max,hypot,sqrt,abs,ceil,floor}=Math;
  const unit=x=>max(0,min(1,x));
  const mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u);}

  const ready=1798313175774;
  const opener=[[0,360],[13,358],[28,363,.48],[44,369],[54,370],[60,370]];
  const beats=[[0,'开掌沉身'],[13,'掌中聚光'],[26,'引光成锋'],[47,'金刃凝实']];
  const summon=[1,'凝刃',0];
  // The live pass checks its own confirmed hits, so a miss keeps the sweep.
  const common={tier:3,element:'E-01',ready,draw,drawLive:draw};
  function layers(impact,peak,glint,after=impact+12){
    const list=[
      {id:'metal-blade',name:'金光化刃',at:54},
      {id:'metal-filings',name:'掌中聚光',at:29},
      {id:'metal-wake',name:'流光绕刃',at:49},
      {id:'metal-polish',name:'镜面走光',at:glint}
    ];
    if(impact>=0)list.push(
      {id:'metal-sweep',name:'挥斩光幕',at:peak},
      {id:'metal-contact',name:'触靶迸光',at:impact+3});
    list.push({id:'metal-scrape',name:impact<0?'刃芯脉动':'散刃余晖',at:impact<0?98:after},
      {id:'metal-shadow',name:'金光映地',at:impact<0?57:impact+4});
    return list;
  }

  arts.metal={
    ...common,id:'metal',title:'孤锋凝刃',kind:'combo',
    idea:'先在掌中凝出金刃。蹬地跃起，把刀锋留在身后。下落时右肩带臂越过头顶，借全身重量劈下，触靶一瞬金光沿斩面倾泻。',
    scale:'K3 · 凝出金刃，跃起下劈。金光随斩势散去，刀仍握在手里。',
    poseNote:'共用凝刃起手。新增屈膝起跳、空中反弓、伸臂下劈和落地压身。刀刃始终朝指节一侧。',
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
    idea:'掌心的金光凝成一把长刀，亮纹沿刀面掠过。刀留在手里，行走、冲刺和起跳都能带着它。再按攻击，横扫换成刀斩。',
    scale:'K3 · 凝刃后持续持刀，持刀本身不伤人。这里单独排练持刀与接招。',
    poseNote:'地面各招共用正握架势。右肘下沉，前臂托腕，虎口朝刀尖，护手与刀刃都在指节一侧。',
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
    idea:'前脚轻抬，重心移到后脚。进步落脚，转肩送出一刀。连续出手时，斜劈、反手横斩和正劈依次轮换。',
    scale:'K3 · 持刀后把一次徒手横扫换成短促刀斩。刀光散去，刀不离手。',
    poseNote:'沿用正握持刀架势。三种刀路共用移重、进步和追步，各有自己的转肩与送臂。',
    study:{
      join:60,contact:90,peak:94,end:152,hold:0,
      inputs:[summon,[3,'攻击',60]],focus:[43,58,73,84,.88],
      beats:[...beats,[60,'持刀'],[70,'移重提脚'],[78,'举刀进步'],[84,'踏稳转胯'],
        [90,'触靶'],[94,'斜劈过靶'],[102,'追步换重'],[116,'顺势收刀'],[152,'站定']],
      x:[...opener,[71,366],[77,367,.52],[84,378,1.75],[90,387,1.36],
        [95,392,.68],[103,395,.23],[114,397],[129,395],[152,396]],
      z:[[0,0],[152,0]],response:{push:24,span:29,lift:0,hang:0},dust:[]
    },
    poses:h=>stroke(h,0),
    // Diagonal, backhand and vertical cuts. Only the arm and torso differ.
    variantPoses:[0,1,2].map(i=>h=>stroke(h,i)),
    layers:layers(90,94,83,110)
  };
  arts.metalcut={
    ...common,id:'metalcut',parent:'metal',tier:4,kind:'combo',title:'横冲长斩',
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
      key(32,[0,3,14],[.18,-.03,-.3,-.08],[8,16,22],[-4,7,20],[6,-11,2],[-5,14,1]),
      brace(44,1,[0,2,15.8],[.02,-.1,-.53,-.16,1],[8,18,25.4],[-6,2,20]),
      armed(54,brace),armed(60,brace)
    ];
  }
  function armed(t,brace){
    return brace(t,0,[0,1,15],[.09,-.03,-.45,-.1],[8,17,24],[-6,1,19]);
  }
  // The grounded techniques keep the right elbow below and to the rear
  // of the wrist. The free hand balances the torso instead of meeting it.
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
  // Every basic cut shares its pelvis, footwork and root. Rows hold the
  // spine, the sword hand and the counterweight for each of the three paths.
  const footing=[
    [65,[0,0,14.2],[6,-8,1],[-5,11,1]],[71,[2,-3,12.4],[6,-6,1],[-5,10,4]],
    [77,[1,-2,13.5],[6,-7,1],[-5,11,7]],[81,[0,0,14.6],[6,-12,1],[-6,17,4]],
    [84,[0,2,13.8],[6,-16,2],[-6,17,1]],[87,[0,3,13.4],[6,-17,4],[-6,12,1]],
    [89,[0,3.7,13.1],[6,-16.4,4],[-6,9.3,1]],[90,[0,4,13],[6,-16,4],[-6,8,1]],
    [92,[0,4.5,12.5],[6,-15.6,4.5],[-6,6,1]],[94,[0,5,12],[6,-15,5],[-6,4,1]],
    [100,[0,4,11.6],[6,-12,6],[-6,1,1]],[106,[0,3,12.1],[6,-6,4],[-6,0,1]],
    [114,[0,0,13.6],[6,-6,1],[-6,4,3]],[125,[0,-1,14.9],[6,-5,1],[-6,9,1]]
  ];
  const upper=[
    [ // Descending diagonal, from the right shoulder to the far hip.
      [[.11,.06,.05,.09],[9.5,12,29],[-6,0,20]],
      [[.19,.12,.66,.43,-1],[11,3,32],[-5,10,23]],
      [[.03,.12,1.01,.51,-1],[11,-2,35.5],[-5,15,26]],
      [[-.04,.04,.89,.1],[11,0,37],[-5,15,27]],
      [[.11,.02,.58,-.22,-1],[11,6,37],[-6,11,25]],
      [[.28,-.02,.06,-.53,-2],[9,17,33],[-8,1,23]],
      [[.35,-.06,-.4,-.64,-2],[6.5,23,24.5],[-7.4,-4.4,21.7]],
      [[.39,-.08,-.63,-.7,-2],[4,25,19],[-7,-7,21]],
      [[.45,-.12,-.94,-.76,-2],[-2,25.5,13.5],[-6,-9,20]],
      [[.5,-.15,-1.17,-.81,-2],[-6,24,12],[-5,-11,19]],
      [[.53,-.16,-1.45,-.95,-2],[-10.5,19,12],[-2,-12,19]],
      [[.42,-.13,-1.5,-1.03,-2],[-10,17,14],[1,-11,21]],
      [[.21,-.04,-1.05,-.64,-1],[-5,15,18],[-4,-5,23]],
      [[.12,.08,-.38,-.16],[6,12,21],[-6,8,23]]
    ],
    [ // Level backhand. The hip opens first, then the arm unfolds to the right.
      [[.11,-.05,-.42,-.1],[4,15,27],[-7,-2,20]],
      [[.2,-.1,-.85,-.02,-1],[-3,13,29],[-8,-3,21]],
      [[.12,-.1,-1.16,.14,-1],[-6,10.5,29.5],[-9,-4,22]],
      [[.1,-.06,-1.2,.24],[-7,12,29.5],[-9,-5,22]],
      [[.18,-.02,-1.02,.33,-1],[-6,16.5,28.5],[-9,-5,22]],
      [[.28,.02,-.5,.4,-2],[0,21.5,26.5],[-10,0,21]],
      [[.32,.05,-.12,.43,-2],[9,21.5,25],[-10,5,20]],
      [[.34,.06,.08,.44,-2],[13,18.5,24.5],[-10,8,20]],
      [[.36,.08,.33,.45,-2],[17.4,13,21.5],[-9,11,20]],
      [[.36,.09,.5,.45,-2],[18.2,9,20.5],[-8,13,20]],
      [[.32,.1,.62,.42,-2],[18,5.5,20.5],[-7,14,20]],
      [[.26,.09,.58,.38,-1],[17,5.5,21],[-7,13,21]],
      [[.18,.06,.42,.3,-1],[13,7,22],[-6,11,23]],
      [[.12,.05,.28,.22],[10,7,21],[-6,10,23]]
    ],
    [ // Vertical cut. The fist passes the brow before the point follows.
      [[.08,.02,-.1,-.02],[8,13,31],[-6,2,21]],
      [[.06,.05,.18,.12,1],[8,6,36],[-6,8,24]],
      [[-.12,.05,.3,.16,2],[7,1,39],[-6,13,27]],
      [[-.16,.03,.26,.08,2],[7,2.5,40],[-6,14,28]],
      [[.02,0,.12,-.06,1],[7,9,39.5],[-6,12,26]],
      [[.28,-.02,-.08,-.2,-1],[6.5,17.5,35],[-7,6,23]],
      [[.42,-.03,-.18,-.27,-2],[6,22.5,24],[-8,0,21]],
      [[.48,-.03,-.23,-.3,-2],[5.8,23,17],[-8,-2,20]],
      [[.56,-.03,-.28,-.32,-2],[5.5,22.5,11.5],[-8,-4,19]],
      [[.6,-.03,-.3,-.32,-2],[5.5,22,10],[-8,-5,19]],
      [[.58,-.03,-.3,-.3,-2],[5.5,21,10.5],[-8,-4,19]],
      [[.44,-.02,-.26,-.26,-1],[6,19.5,13],[-7,-1,20]],
      [[.24,.01,-.08,-.08,-1],[8,15.5,18],[-6,5,22]],
      [[.13,.03,.08,.06],[8.5,9,21],[-6,9,23]]
    ]
  ];
  function stroke(h,variant){
    const {key,ready}=h, rows=upper[variant];
    return [...drawSaber(h),
      ...footing.map(([t,pelvis,rf,lf],i)=>key(t,pelvis,rows[i][0],rows[i][1],rows[i][2],rf,lf)),
      key(138,[0,0,16],[.08,.02,.16,.12],[9,5,21],[-6,10,23]),
      ready(152)
    ];
  }
  function leap(h){
    const {key,brace,ready}=h;
    return [...open(h),
      brace(67,2,[1,-2,11.3],[.39,.07,.29,.26,-1],[12,8,24],[-5,11,24]),
      brace(73,2,[2,-3,8.3],[.76,.18,.82,.39,-2],[14,2,22],[-5,15,18]),
      key(76,[0,1,13],[.51,.15,.86,.37,-2],[13,-2,27],[-6,17,25],[5,-10,1],[-4,10,5]),
      key(81,[0,3,17],[.28,.13,.92,.48,-1],[12,-4,34],[-5,16,33],[5,-10,2],[-4,13,12]),
      key(89,[0,3,17],[-.05,.09,1.07,.41,2],[10,-8,36],[-4,14,33],[6,-12,4],[-4,12,13]),
      key(98,[0,1,16.2],[-.31,.16,1.02,.45,3],[8,-12,36],[-4,8,35],[6,-12,7],[-6,10,12]),
      key(109,[0,1,16],[-.38,.12,.88,.41,3],[7,-11,37],[-4,-1,35],[6,-13,8],[-6,12,11]),
      // The hips and shoulders drive down first. The fist stays high.
      key(118,[0,1,16],[-.24,.04,.72,.13,3],[7,-8,39],[-4,0,35],[6,-13,8],[-6,12,10]),
      key(124,[0,3,16],[.08,-.1,.21,-.29,1],[5.5,5,41.5],[-3,4,36],[6,-14,9],[-6,13,8]),
      key(128,[0,4,15.8],[.3,-.13,-.2,-.4,-1],[5,16.5,38.5],[-4,8,34],[6,-14,8],[-6,14,5]),
      key(130,[0,4,15],[.44,-.13,-.4,-.42,-2],[5,23.5,31],[-4,10,31],[6,-13,7],[-6,14,4]),
      key(131,[0,4,14.4],[.54,-.12,-.53,-.43,-2],[4.8,26,23],[-4,11,28],[6,-12,7],[-6,13,3]),
      key(132,[0,4,13.2],[.71,-.1,-.75,-.46,-2],[4.5,26,12.5],[-5,11,22],[6,-11,6],[-6,12,2]),
      key(133,[0,4,12],[.9,-.06,-.89,-.48,-3],[4.5,25.5,6.5],[-6,9,17],[6,-11,4],[-6,11,1]),
      key(135,[0,4,10.1],[1.02,.02,-.94,-.43,-3],[5,25.5,4.6],[-8,6,12],[6,-13,2],[-6,10,1]),
      key(141,[1,4,7.3],[1.19,.14,-.83,-.35,-3,1],[6.5,25.5,4],[-9,7,8],[6,-15,1],[-6,7,1]),
      key(159,[1,4,8],[1.1,.12,-.69,-.3,-3,1],[7.5,25,5],[-8,8,9],[6,-14,1],[-6,8,1]),
      key(171,[1,2,10],[.79,.12,-.45,-.17,-2],[9,19,12],[-6,11,16],[6,-12,1],[-6,10,1]),
      key(187,[0,-1,15.8],[.12,.09,.18,.1],[9,9,21],[-6,14,25],[5,-8,1],[-5,10,2]),
      key(202,[0,0,16],[.08,.04,.28,.23],[9,5,20],[-6,10,23]),
      ready(218)
    ];
  }
  function cleave(h){
    const {key,ready}=h;
    // Let the shoulder turn away before the foot drives. The straight arm
    // comes around the near side and carries the fist across on exit.
    return [...drawSaber(h),
      key(67,[1,0,14.2],[.17,.07,.3,.13],[12,10,27],[-5,5,21],[6,-9,2],[-5,14,1]),
      key(74,[1,-3,11.6],[.31,.15,.93,.54,-1],[15,-2,27],[-5,14,24],[6,-12,2],[-5,16,1]),
      key(80,[1,-3,10.1],[.48,.14,1.23,.62,-2],[15.5,-8,26],[-4,16,23],[6,-8,1],[-5,13,1]),
      key(84,[1,-2,9.6],[.61,.09,1.34,.59,-2],[15,-8,26],[-4,15,20],[6,-8,1],[-5,13,1]),
      key(89,[0,3,11.4],[.76,.05,1.31,.43,-3],[14.5,-2,27],[-5,17,23],[6,-13,2],[-6,9,4]),
      key(94,[0,4,12.3],[.69,.06,1.19,.02,-3],[16,1.5,27.5],[-6,18,25],[6,-16,6],[-6,15,6]),
      key(97,[0,4,12],[.58,.03,.81,-.36,-2],[18.4,7,27.5],[-7,14,26],[6,-15,6],[-6,16,3]),
      key(98,[0,4,11.9],[.54,0,.48,-.5,-2],[17.8,13.4,26],[-7.6,9,25],[6,-15.6,5.6],[-6,16.6,1.6]),
      key(99,[0,4,11.8],[.49,-.03,.1,-.63,-2],[14.2,20.2,24.2],[-8,4,23],[6,-16,5],[-6,16,1]),
      key(100,[0,4,11.7],[.41,-.07,-.5,-.75,-2],[5.6,25.6,22.2],[-7,-3,21],[6,-16,5],[-6,15,1]),
      key(101,[0,4.4,11.7],[.41,-.09,-.8,-.81,-2],[-1.2,26.4,19.4],[-6,-6,21],[6,-15.8,5.4],[-6,11.6,1]),
      key(103,[0,5,11.7],[.41,-.11,-1.26,-.89,-2],[-9.8,23.6,15.8],[-4,-11,20],[6,-15,6],[-6,3,1]),
      key(106,[0,5,11.3],[.45,-.17,-1.6,-1.07,-2],[-16,16.6,15.2],[-2,-12,20],[6,-12,6],[-6,-4,1]),
      key(112,[0,4,11.5],[.47,-.14,-1.75,-1.24,-1],[-16.4,10.5,15.6],[1,-11,21],[6,7,3],[-6,-12,2]),
      key(119,[0,2,12.7],[.28,-.1,-1.6,-1.1,-1],[-13,11,18],[1,-9,22],[6,9,1],[-6,-13,4]),
      key(128,[0,1,14],[.14,-.03,-1.1,-.7],[-5,13,20],[-4,-4,22],[6,7,1],[-6,-6,2]),
      key(142,[0,0,15.4],[.12,.06,-.4,-.14],[6,13,21],[-6,6,21],[6,1,3],[-6,4,1]),
      key(160,[0,0,16],[.09,.03,.15,.18],[9,7,21],[-6,11,24],[6,-7,1],[-6,7,1]),
      ready(182)
    ];
  }

  // Blade direction in degrees: turn (positive towards the near side), then
  // rise. Shape-preserving tangents pass through each key without a pause.
  // A level cut lifts its near side and drops its far side on screen. The rig
  // turns instead of mirroring, so the plane leans the other way facing left.
  function track(rows,level=0){
    const slope=rows.map((row,i)=>[1,2].map(j=>{
      const a=rows[i-1],b=rows[i+1];
      if(!a||!b)return 0;
      const u=(row[j]-a[j])/(row[0]-a[0]),v=(b[j]-row[j])/(b[0]-row[0]);
      return u*v>0?2*u*v/(u+v):0;
    }));
    return (t,dx=1)=>{
      let i=1;
      while(i<rows.length-1&&t>rows[i][0])i++;
      const a=rows[i-1],b=rows[i],h=b[0]-a[0],u=unit((t-a[0])/h),w=1-u;
      const [turn,rise]=[1,2].map(j=>(a[j]+(b[j]-a[j])*u*u*(3-2*u)+
        h*u*w*(w*slope[i-1][j-1]-u*slope[i][j-1]))*PI/180);
      const lift=rise-level*(1-dx)/2*sin(turn)*cos(rise);
      return [sin(turn)*cos(lift),cos(turn)*cos(lift),sin(lift)];
    };
  }
  const drawn=track([[0,-2,30],[14,0,44],[26,3,60],[43,4,64],[54,4,52],[60,4,52]]);
  const paths={
    metal:[track([[60,4,52],[67,0,84],[73,-6,126],[79,-10,164],[92,-8,190],[109,-6,196],
      [118,-5,190],[124,-4,174],[126,-3,157],[128,-2,124],[130,0,82],[131,0,56],[132,0,22],
      [133,0,6],[134,0,0],[138,0,-2],[160,0,-1],[176,3,22],[196,4,48],[218,4,48]])],
    metalstrike:[
      track([[60,4,52],[71,64,68],[77,120,62],[81,138,50],[84,142,45],[86,128,56],[87,110,63],
        [88,80,60],[89,42,42],[90,13,21],[91,-5,6],[92,-16,-1],[94,-32,-7],[97,-46,-9],
        [101,-52,-9],[104,-50,-7],[114,-32,10],[130,0,38],[152,4,48]]),
      track([[60,4,52],[65,-8,74],[71,-84,76],[77,-134,36],[81,-149,8],[84,-152,-5],[86,-140,-14],[87,-122,-19],
        [88,-92,-20],[89,-54,-14],[90,-18,-3],[91,9,8],[92,26,15],[94,38,24],[97,40,31],
        [101,37,36],[104,34,39],[114,28,41],[130,12,43],[152,4,48]],.77),
      track([[60,4,52],[71,2,98],[77,-3,148],[81,-6,170],[84,-6,168],[86,-5,150],[87,-3,130],
        [88,-1,100],[89,1,62],[90,2,28],[91,2,9],[92,2,0],[94,2,-6],[97,2,-8],
        [101,2,-8],[104,2,-6],[114,3,16],[130,4,40],[152,4,48]])
    ],
    metalcut:[track([[60,4,52],[67,38,54],[74,104,40],[80,152,22],[84,170,15],[90,178,13],[94,178,13],
      [96,168,16],[97,151,20],[98,120,24],[99,74,22],[100,26,12],[101,-8,3],[102,-28,-3],
      [104,-50,-9],[107,-67,-13],[112,-78,-13],[119,-74,-8],[130,-46,14],[146,-10,36],[164,3,47],[182,4,48]],.77)]
  };
  function direction({id,variant,dx},t){
    const path=paths[id];
    return !path||t<=60?drawn(t):(path[variant]??path[0])(t,dx);
  }

  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const sum=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
  const norm=a=>{const n=hypot(...a)||1;return [a[0]/n,a[1]/n,a[2]/n];};
  const project=([a,f,h],{dx,dy})=>[dx*f-dy*a,.53*(dx*a+dy*f)-h];
  const LENGTH=58, HALF=2.35, COLLAR=4.8, still={x:0,y:0,z:0};
  // Relaxed carry for walking and ordinary actions, just above eye line.
  const carry=norm([.06,.72,.7]);

  // Two quarter-turn views of the same rig recover the depth that a single
  // projection hides. No second skeleton or authored socket is kept here.
  function arm(p,q,t=q.t){
    const P=A.performance;
    const pose=P.frame(p,t===q.t?q:{id:q.id,t,trial:q.trial,variant:q.variant,dx:q.dx,dy:q.dy});
    const side=P.grip(still,{guardPose:{...pose,dx:1,dy:0}});
    const face=P.grip(still,{guardPose:{...pose,dx:0,dy:1}});
    const solid=(a,b)=>[-b.x,a.x,-.53*b.x-a.y];
    const palm=solid(side.palm,face.palm);
    return {pose,palm,forearm:norm(sum(palm,solid(side.elbow,face.elbow),-1)),
      depth:pose.dx*side.depth+pose.dy*face.depth};
  }
  // The thumb points along the blade and the edge faces the knuckles. The
  // wrist can cock back or reach forward, never fold past either stop.
  function hold(want,forearm,floorAt){
    let a=want;
    if(a[2]<floorAt){
      const k=sqrt(max(0,1-floorAt*floorAt))/(hypot(a[0],a[1])||1);
      a=[a[0]*k,a[1]*k,floorAt];
    }
    const along=dot(a,forearm);
    let thumb=sum(a,forearm,-along);
    if(hypot(...thumb)<.02)thumb=sum([0,0,1],forearm,-forearm[2]);
    thumb=norm(thumb);
    const k=max(-.5,min(.94,along)),s=sqrt(1-k*k);
    return {axis:sum(forearm.map(v=>v*k),thumb,s),edge:sum(forearm.map(v=>v*s),thumb,-k)};
  }
  // A saber made by an earlier cast is already in the hand, so its next
  // action never forms the weapon again.
  const equipped=q=>q.guard||!!(q.live&&q.saber&&q.saber.castId!==q.castId);
  // Turn at an even rate, including a wide change from carry to a windup.
  function swing(a,b,u){
    const angle=acos(max(-1,min(1,dot(a,b)))),n=sin(angle);
    return n<.001?a:sum(a.map(v=>v*sin((1-u)*angle)/n),b,sin(u*angle)/n);
  }
  // Carried angle, or the remainder of the last cut while the body settles.
  function carried(from){
    if(!from||!Object.hasOwn(arts,from.id)||!from.id.startsWith('metal'))return carry;
    return swing(direction(from,from.t),carry,ease(from.settle??1,0,1));
  }
  // An armed action leaves that angle on the same weight as the body.
  function wanted(q,t){
    if(q.guard)return carried(q.from);
    const a=direction(q,t),bridge=t===q.t&&q.bridge;
    return bridge?.pose?swing(a,carried(bridge.from),ease(bridge.weight,0,1)):a;
  }
  function saber(p,q,t=q.t,base){
    const {pose,palm,forearm,depth}=arm(p,q,t);
    const z=base?base.z:p.z||0;
    const {axis,edge}=hold(wanted(q,t),forearm,(1-palm[2]-z)/LENGTH);
    const [px,py]=project(palm,pose);
    const at0=base?{x:base.x+px,y:base.y+py}:A.performance.grip(p,q);
    const [ax,ay]=project(axis,pose),[ex,ey]=project(edge,pose),n=hypot(ax,ay)||1;
    const nx=-ay/n,ny=ax/n,turn=ex*nx+ey*ny,half=(turn<0?-1:1)*max(1.2,HALF*abs(turn));
    const {x,y}=at0;
    // Knuckles and back of the hand face the viewer on the outer side.
    const back=[edge[1]*axis[2]-edge[2]*axis[1],edge[2]*axis[0]-edge[0]*axis[2],edge[0]*axis[1]-edge[1]*axis[0]];
    const formed=equipped(q);
    return {x,y,t,axis,edge,depth,run:pose.dx*axis[0]+pose.dy*axis[1],
      outer:.83*(pose.dx*back[0]+pose.dy*back[1])+.55*back[2]>=0,
      reach:formed?1:ease(t,14,46),strength:formed?1:ease(t,6,23),formed,
      light:q.lightTick??(q.live?q.worldTick:t),
      ground:s=>{const v=project([palm[0]+s*axis[0],palm[1]+s*axis[1],0],pose);return [x-px+v[0],y-py+v[1]+z];},
      at:(s,v=0,pad=0)=>{const w=half*v+(half<0?-pad:pad);return [x+s*ax+w*nx,y+s*ay+w*ny];},
      solid:(s,w)=>[x+s*ax+w*ex,y+s*ay+w*ey]};
  }
  // Split the straight blade once where it passes the torso in depth.
  function visible(r,front){
    const cross=-r.depth/(r.run||1e-9),near=r.depth>=0;
    if(cross<=COLLAR||cross>=LENGTH)return (cross>0&&cross<=COLLAR?!near:near)===front?[COLLAR,LENGTH]:null;
    return near===front?[COLLAR,cross]:[cross,LENGTH];
  }

  const pale='#fffde2', sun='#ffe977', gold='#ffcb34', ink='#0d1b26', ivory='#fff8de';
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
  // A tapered band through arbitrary points, widest at its middle.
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

  // The edge is one ruler-straight line to the point. Only the spine is
  // clipped to meet it, so the blade never bends, stretches or reshapes.
  function facet(c,r,color,[lo,hi],v0,v1,pad=0) {
    const end=mix(COLLAR,LENGTH,r.reach), stop=v=>min(hi,end-.075*LENGTH*(1-v)+pad);
    if(stop(v1)<=lo)return;
    poly(c,color,[r.at(lo,v0,-pad),r.at(max(lo,stop(v0)),v0,-pad),r.at(stop(v1),v1,pad),r.at(lo,v1,pad)]);
  }
  function gradient(c,r,bands,tilt=0){
    const g=c.createLinearGradient(...r.at(COLLAR,-1),...r.at(LENGTH,-1,tilt));
    for(const [u,color] of bands)g.addColorStop(unit(u),color);
    return g;
  }
  function blade(c,r,part) {
    if(r.reach<=0)return;
    c.save();c.globalAlpha*=r.strength;
    facet(c,r,'#4a230d',part,-1,1,.8);
    facet(c,r,'#a9620f',part,-1,-.42);
    facet(c,r,gradient(c,r,[[0,'#8d4a12'],[.24,'#e9a52a'],[.5,'#c4760f'],[.72,'#ffce45'],[1,'#ffe9a0']]),part,-.42,.3);
    facet(c,r,'#ffe58a',part,.3,1);
    line(c,'#fffef4',.75,[r.at(part[0],.92),r.at(max(part[0],min(part[1],mix(COLLAR,LENGTH,r.reach))),.92)]);
    if(r.reach<1&&part[1]===LENGTH)spark(c,r.at(mix(COLLAR,LENGTH,r.reach),1),2+2.6*sin(PI*r.reach));
    c.restore();
  }
  // Light crosses the broad plane first and catches the honed bevel later.
  function polish(c,r,part) {
    if(r.reach<=.18)return;
    c.save();c.globalAlpha*=r.strength;
    const u=1.5*((r.light+14)%60)/60-.25;
    facet(c,r,gradient(c,r,[[u-.2,'#fff19200'],[u-.05,'#fff6bbf0'],[u,'#ffffff'],[u+.03,'#7a3a0cc8'],[u+.17,'#7a3a0c00']],-22),part,-.9,.3);
    facet(c,r,gradient(c,r,[[u-.16,'#fff4a900'],[u-.07,'#ffffff'],[u-.01,'#fff3b100']],14),part,.3,1);
    const s=mix(COLLAR,LENGTH,u-.07);
    if(u>.12&&u<r.reach&&s>=part[0]&&s<=part[1]){
      const k=sin(PI*(u-.12)/.88);
      glow(c,r.at(s,.9),8,8,.42*k);spark(c,r.at(s,.9),2.7*k);
    }
    c.restore();
  }
  function pulse(c,r,part) {
    if(r.reach<.22)return;
    const u=((r.light+4)%30)/30,a=max(part[0],mix(COLLAR,LENGTH,u-.1)),b=min(part[1],mix(COLLAR,LENGTH,min(u+.16,r.reach-.12)));
    if(b-a<2)return;
    c.save();c.globalAlpha*=.8*r.strength;
    const pts=Array.from({length:9},(_,i)=>r.at(mix(a,b,i/8),-.4));
    ribbon(c,'#fff0a4',pts,.62);
    c.restore();
  }
  // Keep the aura inside the steel's own length. It never adds reach.
  function mantle(c,r,part) {
    if(r.reach<=0)return;
    c.save();c.globalAlpha*=r.strength;
    for(let i=1;i<=5;i++){
      const s=mix(COLLAR,LENGTH,r.reach*i/6);
      if(s>=part[0]&&s<=part[1])glow(c,r.at(s),12,12,.13);
    }
    c.restore();
  }
  // Grip, guard and pommel share the blade's axis. The bow runs down the
  // knuckle side from the guard, which marks the edge before any glint does.
  function hilt(c,r){
    c.save();c.globalAlpha*=r.strength;
    const p=r.solid;
    line(c,ink,3.7,[p(-8.4,0),p(4,0)]);
    line(c,'#a15a19',2.2,[p(-8,0),p(4,0)]);
    line(c,'#ffc343',.8,[p(-7.4,-.5),p(3.6,-.5)]);
    const bow=[p(4.3,4.6),p(1.6,5.7),p(-2.4,5.5),p(-6,3.7),p(-8,.6)];
    line(c,'#412513',2.6,bow);line(c,'#e4a219',1.5,bow);
    line(c,ink,4.6,[p(-9,0),p(-8.6,0)]);line(c,gold,2.9,[p(-9,0),p(-8.6,0)]);
    const cross=[p(4.5,-3.7),p(4.5,4.8)];
    line(c,'#412513',3.5,cross);line(c,'#f0b128',2.2,cross);
    line(c,pale,.9,[p(5.1,-3.2),p(5.1,4.3)]);
    c.restore();
  }
  // One hand, on the rig's own palm. The roll decides whether the viewer
  // sees the back with its knuckles or the closed fingers and thumb.
  function fist(c,r){
    c.save();c.globalAlpha*=r.strength;
    const p=r.solid;
    line(c,ink,6.4,[p(-1.5,.3),p(1.5,.3)]);
    line(c,ivory,4.1,[p(-1.5,.3),p(1.5,.3)]);
    if(r.outer){
      line(c,'#c9d3cb',1.2,[p(-1.9,-1.2),p(1.8,-1.2)]);
      for(const s of [-1.6,.1,1.8])line(c,'#637c80',.75,[p(s,1.5),p(s,2.4)]);
    }else{
      for(const s of [-1.5,.2])line(c,'#637c80',.75,[p(s,-.8),p(s,1.9)]);
      line(c,ink,2.7,[p(1,-1.7),p(3.2,-.3)]);line(c,ivory,1.6,[p(1,-1.7),p(3.2,-.3)]);
    }
    c.restore();
  }
  function gather(c,p,r,q) {
    if(r.formed||r.t<3||r.t>=60)return;
    c.save();c.globalAlpha*=ease(r.t,3,16)*(1-ease(r.t,42,60));
    glow(c,[r.x,r.y],18,16,.36);
    for(let i=0;i<24;i++){
      const u=(q.worldTick*.031+i*.618)%1, a=i*2.4+q.worldTick*.058;
      const from=k=>[r.x+(1-k)*(38+i%5*4)*cos(a+k*.72),
        r.y+(1-k)*24*sin(a+k*.72)-12*(1-k)];
      ray(c,i%3?gold:pale,from(u),from(max(0,u-.18)),.58+.34*(i%3));
    }
    c.restore();
  }

  // Resample the real blade through its crossing. Every point keeps the
  // street position of its own tick, including collision and later release.
  const memo=new WeakMap(), lead={metal:7,metalstrike:5,metalcut:5}, settle=4;
  function crossing(p,q){
    const saved=memo.get(q);
    if(saved?.t===q.t&&saved.x===p.x&&saved.z===p.z)return saved.list;
    const space=A.direction.space(p,q), from=q.contact-lead[q.id], to=min(q.t,q.contact+settle);
    const spot=t=>{const v=space.root(t),{x,y}=space.project(v);return {x,y,z:v.z};};
    const now=spot(q.t), shift=q.detached?[0,0]:[p.x-now.x,p.y-(p.z||0)-now.y];
    const ticks=[];
    for(let t=floor(from);t<=ceil(to);t++)ticks.push(spot(min(t,q.t)));
    const n=max(2,ceil((to-from)*4)), list=[];
    for(let i=0;i<=n;i++){
      const t=mix(from,to,i/n),k=min(ticks.length-2,floor(t-floor(from))),u=t-floor(from)-k;
      const a=ticks[k],b=ticks[k+1];
      list.push(saber(p,q,t,
        {x:mix(a.x,b.x,u)+shift[0],y:mix(a.y,b.y,u)+shift[1],z:mix(a.z,b.z,u)}));
    }
    memo.set(q,{t:q.t,x:p.x,z:p.z,list});
    return list;
  }
  // Sections of the path on one side of the body. Neighbours share a seam.
  function sections(list,front){
    const out=[];let run=null;
    for(let i=1;i<list.length;i++){
      const depth=[i-1,i].reduce((n,k)=>n+list[k].depth+LENGTH*list[k].run,0);
      if(depth>=0===front){if(!run)out.push(run=[i-1]);run.push(i);}else run=null;
    }
    return out;
  }
  // A fine leading line on the point's path, with a broad sheet of energy
  // that opens behind it only once the steel has crossed the target.
  function sweep(c,p,q,front){
    const age=q.t-q.contact;
    if(age<=1-lead[q.id]||age>=20)return;
    const list=crossing(p,q),last=list.length-1,fade=ease(age,settle,20),heavy=q.id==='metal'?1.2:q.id==='metalcut'?1.1:1;
    const open=ease(age,-2,5);
    const width=i=>{const u=i/last;return ease(u,.55*fade,.5+.45*fade)*(1-.4*ease(u,.78,1));};
    const sheet=(i,v)=>{
      const w=width(i),inner=mix(2,31*heavy,open)*w*(1+.35*fade),outer=mix(1,9*heavy,open)*w*(1+1.3*fade);
      return list[i].at(LENGTH+mix(-inner,outer,v),1);
    };
    c.save();c.globalAlpha*=ease(age,-lead[q.id],-1);
    for(const run of sections(list,front)){
      const band=(col,a,b)=>poly(c,col,run.map(i=>sheet(i,a)).concat(run.map(i=>sheet(i,b)).reverse()));
      c.save();c.globalAlpha*=(1-fade)**1.5;
      band('#ff9a2040',0,1);band('#ffb52a66',.24,.96);band('#ffd548a6',.5,.9);band('#fff0a0d0',.66,.84);
      c.restore();
      const edge=run.map(i=>list[i].at(LENGTH,1)),n=edge.length-1;
      if(n<2)continue;
      c.save();c.globalAlpha*=1-ease(age,settle+1,14);
      const taper=(k,v)=>{
        const i=run[k],u=i/last,[x,y]=edge[k],a=edge[max(0,k-1)],b=edge[min(n,k+1)];
        const dx=b[0]-a[0],dy=b[1]-a[1],d=v*1.35*heavy*ease(u,0,.7)/(hypot(dx,dy)||1);
        return [x+dy*d,y-dx*d];
      };
      poly(c,'#fffef2',edge.map((_,k)=>taper(k,1)).concat(edge.map((_,k)=>taper(k,-1)).reverse()));
      c.restore();
    }
    c.restore();
  }
  // Leave the cut as loose strands. They part to both sides of the path and
  // run on along the final stroke, while the hand and blade are already free.
  function dissolve(c,p,q,front){
    const t=q.t-q.contact-2,life=q.id==='metal'?30:26;
    if(t<=0||t>=life)return;
    const list=crossing(p,q),last=list.length-1,u=t/life,drift=1-(1-u)**2;
    const a=list[max(0,last-3)].at(LENGTH,1),b=list[last].at(LENGTH,1),n=hypot(b[0]-a[0],b[1]-a[1])||1;
    const [fx,fy]=project([0,1,0],{dx:q.dx??1,dy:q.dy??0});
    c.save();c.globalAlpha*=ease(t,0,4)*(1-ease(t,.45*life,life));
    for(let i=0;i<11;i++){
      const side=i%2?1:-1,rank=.25+(i%6)/6,start=.16+.07*(i*5%9)+.2*u,stop=min(1,start+.3+.03*(i%4));
      if(stop-start<.1)continue;
      const k0=ceil(start*last),k1=floor(stop*last),pts=[];
      if(k1-k0<3||(list[(k0+k1)>>1].depth+LENGTH*list[(k0+k1)>>1].run>=0)!==front)continue;
      for(let k=k0;k<=k1;k++){
        const w=(k-k0)/(k1-k0);
        const [x,y]=list[k].at(LENGTH-7+side*rank*(6+24*drift*(.6+.4*w)),1);
        const go=drift*(6+9*rank)*w;
        pts.push([x+go*(.5*(b[0]-a[0])/n+.7*fx),y+go*(.5*(b[1]-a[1])/n+.7*fy)]);
      }
      ribbon(c,i%3?'#ffcf48d8':'#fff6ca',pts,(1-u)*(i%3?1.5:1));
    }
    c.restore();
  }
  // Only a confirmed victim answers the edge. The dummy stands in for one
  // during rehearsal. Energy is pushed above and below the line of the cut.
  function contacts(s,q){
    if(!q.live)return q.t>=q.contact?[{at:q.contact,x:458,y:232,z:0}]:[];
    return (q.hits||[]).filter(h=>h.at<=q.t);
  }
  function burst(c,p,s,q){
    for(const hit of contacts(s,q)){
      const age=q.t-hit.at;
      if(age>=16)continue;
      const list=crossing(p,q),k=min(list.length-1,(lead[q.id]+1)*4),a=list[max(0,k-5)].at(LENGTH*.8,1),b=list[k].at(LENGTH*.8,1);
      const n=hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/n,dy=(b[1]-a[1])/n;
      const x=hit.x,y=hit.y-hit.z-20,go=1-(1-age/16)**3,fade=1-ease(age,3,16),big=q.id==='metal'?1.2:1;
      c.save();c.globalAlpha*=fade;
      glow(c,[x,y],30*big,22*big,.62*(1-ease(age,0,9)));
      const cut=[-1,-.4,.2,.7,1].map(v=>[x+dx*(v*30+12*go)*big,y+dy*(v*30+12*go)*big]);
      ribbon(c,'#ffc93c',cut,3.4*(1-.7*go));ribbon(c,'#fffef0',cut,1.7*(1-.6*go));
      for(let i=0;i<8;i++){
        const side=i%2?1:-1,u=(i>>1)/3,reach=(13+20*u)*go*big,along=(-10+22*u+22*go)*big;
        const at=v=>[x+dx*(along+16*v)-side*dy*(4+reach*(.45+.55*v)),y+dy*(along+16*v)+side*dx*(4+reach*(.45+.55*v))];
        ribbon(c,i%3?gold:pale,[0,.3,.65,1].map(at),1.5*(1-.5*go));
      }
      if(age<6)spark(c,[x,y],6*big*(1-age/6));
      c.restore();
    }
  }
  function shade(c,p,s,q,r){
    if(r){
      const [x,y]=r.ground(.55*LENGTH*r.reach);
      glow(c,[x,y],30,8,.22*r.strength);
    }
    if(q.contact<0)return;
    for(const hit of contacts(s,q))glow(c,[hit.x,hit.y],60,11,.5*(1-ease(q.t-hit.at,3,27)));
  }

  function draw(c,p,s,front,on) {
    const q=s.sequence, study=arts[q.id].study, struck=study.contact>=0;
    // A released cut keeps only its light. The live guard owns the weapon.
    const r=q.detached||q.t<3&&!equipped(q)?null:saber(p,q);
    if(!r&&!q.detached)return;
    c.save();
    try{
      c.lineJoin=c.lineCap='round';
      if(!front){
        if(on('metal-shadow'))shade(c,p,s,q,r);
        if(r&&on('metal-filings'))gather(c,p,r,q);
      }
      if(struck&&on('metal-sweep'))sweep(c,p,q,front);
      if(r){
        const part=visible(r,front),held=r.depth>=0===front;
        if(part){
          if(on('metal-wake'))mantle(c,r,part);
          if(on('metal-blade'))blade(c,r,part);
          if(on('metal-polish'))polish(c,r,part);
          if((!struck||q.t<=60)&&on('metal-scrape'))pulse(c,r,part);
        }
        if(held&&on('metal-blade')){hilt(c,r);if(front)fist(c,r);}
      }
      if(struck&&on('metal-scrape'))dissolve(c,p,q,front);
      if(struck&&front&&on('metal-contact'))burst(c,p,s,q);
    }finally{c.restore();}
  }
})();
