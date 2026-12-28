// E-01 · One formed saber shared by four actions.
// The blade is a rigid tool in body space. It leaves the fist on the thumb
// side, guard first, with a short pommel behind the hand in every stance.
// The sword light is one drawn sweep with its own timing, not a pose trail.
// The tier held by the saber changes its finish and its light, nothing else.
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {sin,cos,acos,atan2,PI,min,max,hypot,sqrt,abs,ceil,exp}=Math;
  const unit=x=>max(0,min(1,x));
  const mix=(a,b,u)=>a+(b-a)*u;
  function ease(t,a,b){const u=unit((t-a)/(b-a));return u*u*(3-2*u);}

  const ready=1798313175774;
  // The draw is planted. All four branches share one mark until tick 60.
  const opener=[[0,370],[60,370]];
  const beats=[[0,'沉身蓄势'],[9,'双脚扎稳'],[17,'昂首举臂'],[24,'天光垂落'],[40,'凝刃迸光'],[49,'落刃正握']];
  const summon=[1,'凝刃',0];
  // The live pass checks its own confirmed hits, so a miss keeps the sweep.
  const common={tier:3,element:'E-01',ready,draw,drawLive:draw};
  function layers(impact,peak,glint,after=impact+12){
    const list=[
      {id:'metal-blade',name:'金光化刃',at:54},
      {id:'metal-filings',name:'天光贯身',at:36},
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
    idea:'双脚扎稳，举臂凝出金刃。落刃正握后蹬地跃起，把刀锋留在身后。下落时右肩带臂越过头顶，借全身重量劈下，触靶一瞬金光沿斩面倾泻。',
    scale:'K3 · 原地凝刃，跃起下劈。凝成起持刀 10 秒，按战斗时间计。K4、K5 只提升刀形与光效。',
    poseNote:'共用原地凝刃起手。新增屈膝起跳、空中反弓、伸臂下劈和落地压身。刀刃始终朝指节一侧。',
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
    idea:'双脚扎稳，昂首把右臂笔直举过头顶，长刀斜指前上方。天光自高处垂落，贯满全身后向外迸开，随即落刃正握。行走、冲刺和起跳都能带着刀，攻击改为刀斩。持刀时再按凝刃键即碎刃，刀尖刺地，碎成金光。',
    scale:'K3 · 原地凝刃。凝成起持刀 10 秒，按战斗时间计。K4、K5 只提升刀形与光效。',
    poseNote:'原地凝刃由四招共用，落下就是正握架势。右肘下沉，护手在虎口前，短柄头露在拳后。碎刃另用双手举刀、刀尖直刺地面的短姿势。',
    followUp:{id:'metalstrike',key:3,at:60},
    study:{
      join:0,contact:-1,peak:60,end:180,hold:0,response:null,dust:[],
      inputs:[summon],focus:[43,58,68,84,.88],
      beats:[...beats,[60,'持刀待发'],[120,'蓄刃'],[180,'持刀待发']],
      x:[...opener,[180,370]],z:[[0,0],[180,0]]
    },
    poses:form,layers:layers(-1,60,93),drawBreak,
    // Index 3 belongs to the dismissal. Every other variant holds the form.
    variantPoses:[,,,dismiss]
  };
  arts.metalstrike={
    ...common,id:'metalstrike',parent:'metal',kind:'combo',title:'持刀斜劈',
    idea:'前脚轻抬，重心移到后脚。进步落脚，转肩送出一刀。连续出手时，斜劈、反手横斩和正劈依次轮换。',
    scale:'K3 · 持刀时把徒手横扫换成短促刀斩。刀光散去，刀留在手里，持刀 10 秒从凝成起算。',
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
    idea:'沉肩横冲，刀尖留在身后。转腰带刀从身侧掠到身前，人随刀走，刀锋压着金光扫过整条走道，后脚追上收势。',
    scale:'K4 · 接上攻击后冲出普通位移的两倍距离，沿途横扫。漏按攻击只走一次普通位移。',
    poseNote:'共用原地凝刃起手。起冲取自横冲，新增侧身扛刀、低位横斩、贴地滑步与前移收步。',
    study:{
      join:94,contact:100,peak:104,end:182,hold:2,
      inputs:[summon,[2,'位移',60],[3,'攻击',94]],focus:[43,58,84,96,.88],
      beats:[...beats,[60,'沉肩引刃'],[76,'后脚蓄力'],[84,'蹬地横冲'],[94,'转胯带肩'],
        [98,'拖锋疾扫'],[100,'横锋触靶'],[104,'金光横贯'],[110,'落脚刹步'],
        [119,'追步换重'],[128,'顺势收刀'],[151,'回身'],[182,'站定']],
      // The approach to the third key is one ordinary rush. The committed
      // cut drives on to twice that distance and brakes on the lead foot.
      x:[...opener,[71,363,-.92],[80,356],[84,356],[88,359,1.7],[91,367,3.68],
        [94,382,5.49],[97,403,8.4],[100,430,9],[103,456,8],[106,477,6.1],
        [110,498,4.3],[114,512.5,3],[119,526,2.3],[126,535,.5],[136,536],
        [160,533],[182,534]],
      z:[[0,0],[182,0]],response:{push:42,span:35,lift:9,hang:26},dust:[]
    },
    poses:cleave,layers:layers(100,104,93)
  };

  // BODY-001 keys in [across, forward, height]. One formation serves every
  // branch. Each foot takes one short lifted step, then both stay planted on
  // the flat root. The head comes up with the straight arm and holds.
  const feet=[[6,-10,1],[-5,10,1]];
  function raise({key,ready}){
    const set=(t,pelvis,turn,right,left)=>key(t,pelvis,turn,right,left,...feet);
    return [
      ready(0),
      key(5,[.6,-1.2,14],[.24,.05,.4,.26,-.6,-.8],[9.4,0,17],[-5,10,22],[5,-6,1],[-5,8.4,3]),
      key(9,[1,-1.6,12],[.36,.08,.5,.3,-1,-1.2],[9.8,-1,15.4],[-4,10,21],[5.2,-6.8,1.8],[-5,10,1]),
      key(13,[1,-1.2,11.8],[.34,.07,.5,.29,-.8,-1],[10.6,1.4,17.4],[-5,9,20],[5.8,-9.2,2.4],[-5,10,1]),
      set(17,[.6,-.2,13.4],[.19,.04,.54,.29,-.2,.2],[10.6,3,28],[-7,6,19]),
      set(21,[.2,.7,15.8],[.02,0,.76,.35,.4,1.8],[7,-1.4,40],[-9,3,18]),
      set(24,[0,1.1,17],[-.08,-.03,.86,.4,.6,2.8],[6.4,-4.4,45.4],[-9.8,1,18]),
      set(28,[0,1.2,17.2],[-.12,-.04,.9,.41,.6,3.4],[5.8,-5,46.4],[-10,.4,18]),
      set(38,[0,1.2,17.2],[-.12,-.04,.9,.41,.6,3.4],[5.8,-5,46.4],[-10,.4,18]),
      set(41,[0,1.4,17.6],[-.17,-.04,.91,.41,.8,3.8],[5.8,-5.4,47],[-11.4,-1,20]),
      set(49,[0,1.2,17.2],[-.12,-.04,.89,.41,.6,3.2],[5.8,-4.8,46.4],[-10.4,0,18.6])
    ];
  }
  // The arm drops straight into the hold it will fight from. The last two
  // grips match, so frame 60 does not depend on the pose that follows.
  function open(h){
    return [...raise(h),armed(57,h.brace),armed(60,h.brace)];
  }
  function armed(t,brace){
    return brace(t,0,[0,1,15],[.09,-.03,-.45,-.1],[8,17,24],[-6,1,19]);
  }
  // The grounded techniques keep the right elbow below and to the rear
  // of the wrist. The free hand balances the torso instead of meeting it.
  function guard(t,brace){
    return brace(t,0,[0,1,15.4],[.09,-.05,-.28,-.15],[9,16.7,25],[-7,-4,20]);
  }
  function drawSaber(h){
    return [...raise(h),guard(57,h.brace),guard(60,h.brace)];
  }
  function form(h){
    return [...drawSaber(h),guard(180,h.brace)];
  }
  // Both hands lift the hilt over the brow and the hips drop behind the
  // point. The hands spring open on the break and the body is already free.
  function dismiss(h){
    const {key,brace,ready}=h;
    return [guard(0,brace),
      brace(6,0,[0,.6,16],[.02,-.02,-.12,-.06,.4,.8],[6.6,14.4,35],[-1.6,12,33]),
      brace(12,0,[0,.6,17.6],[-.1,0,.06,.03,.6,1.8],[3.4,12,44],[.4,9.8,45]),
      brace(18,0,[0,.3,17.9],[-.14,0,.1,.05,.6,2],[2.8,11,46],[-.2,8.6,47]),
      brace(23,0,[0,.5,17.5],[-.1,0,.08,.04,.2,1.2],[2.7,11.8,45.6],[-.2,9.4,46.8]),
      brace(26,0,[0,1.9,13.6],[.24,0,.02,.01,-1,-.4],[2.4,16.2,36.4],[0,13.8,38.8]),
      brace(28,0,[0,2.6,10.4],[.5,0,-.04,-.03,-2,-1],[2.2,19,23],[.4,16.4,26.4]),
      brace(31,0,[0,2.4,10],[.52,0,-.04,-.03,-2,-1],[4.4,18.6,20.4],[-2.6,16.4,22]),
      brace(38,0,[0,.6,13.4],[.24,.01,.06,.05,-1],[8,12.4,19],[-6,11.4,20]),
      key(45,[.2,0,15.4],[.13,.01,.14,.12],[8.4,7,19.6],[-6,10.6,22.4],[5.4,-8,2.4],[-5,10,1]),
      key(51,[0,0,16.4],[.09,0,.2,.17],[8.2,4.8,20],[-6,10.2,23.6],[5,-6,1],[-5,8,2.2]),
      ready(58)
    ];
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
    // comes around the near side and carries the fist across on exit. Both
    // feet skim from the push to the braking step, so neither one skates.
    return [...drawSaber(h),
      key(67,[1,0,14.2],[.17,.07,.3,.13],[12,10,27],[-5,5,21],[6,-9,2],[-5,13.4,1]),
      key(74,[1,-3,11.6],[.31,.15,.93,.54,-1],[15,-2,27],[-5,14,24],[6,-12,2],[-5,15.4,3.4]),
      key(80,[1,-3,10.1],[.48,.14,1.23,.62,-2],[15.5,-8,26],[-4,16,23],[6,-8,1],[-5,13,1]),
      key(84,[1,-2,9.6],[.61,.09,1.34,.59,-2],[15,-8,26],[-4,15,20],[6,-8,1],[-5,13,1]),
      key(89,[0,3,11.4],[.76,.05,1.31,.43,-3],[14.5,-2,27],[-5,17,23],[6,-13,2],[-6,9,4]),
      key(94,[0,4,12.3],[.69,.06,1.19,.02,-3],[16,1.5,27.5],[-6,18,25],[6,-16,6],[-6,15,6]),
      key(97,[0,4,12],[.58,.03,.81,-.36,-2],[18.4,7,27.5],[-7,14,26],[6,-17,6.4],[-6,16.6,4.6]),
      key(98,[0,4,11.9],[.54,0,.48,-.5,-2],[17.8,13.4,26],[-7.6,9,25],[6,-17,6.4],[-6,17,4.2]),
      key(99,[0,4,11.8],[.49,-.03,.1,-.63,-2],[14.2,20.2,24.2],[-8,4,23],[6,-17,6.4],[-6,17.2,3.8]),
      key(100,[0,4,11.7],[.41,-.07,-.5,-.75,-2],[5.6,25.6,22.2],[-7,-3,21],[6,-17,6.4],[-6,17.2,3.6]),
      key(101,[0,4.4,11.7],[.41,-.09,-.8,-.81,-2],[-1.2,26.4,19.4],[-6,-6,21],[6,-17,6.4],[-6,17.2,3.4]),
      key(103,[0,5,11.7],[.41,-.11,-1.26,-.89,-2],[-9.8,23.6,15.8],[-4,-11,20],[6,-16.6,6.2],[-6,17.2,3]),
      key(106,[0,5,11.3],[.45,-.17,-1.6,-1.07,-2],[-16,16.6,15.2],[-2,-12,20],[6,-15,6],[-6,17.4,2]),
      key(109,[0,3.6,11],[.47,-.16,-1.71,-1.17,-1.6],[-16.6,12.8,15.2],[-.4,-11.6,20.6],[6,-11,5.6],[-6,16.4,1]),
      key(112,[0,2.4,11.5],[.45,-.14,-1.75,-1.22,-1],[-16.4,10.5,15.6],[1,-11,21],[6,-3,4.6],[-6,6,1]),
      key(119,[0,2,12.7],[.28,-.1,-1.6,-1.1,-1],[-13,11,18],[1,-9,22],[6,9,1],[-6,-12.4,2.4]),
      key(128,[0,1,14],[.14,-.03,-1.1,-.7],[-5,13,20],[-4,-4,22],[6,-.2,1],[-6,-7,2.4]),
      key(142,[0,0,15.4],[.12,.06,-.4,-.14],[6,13,21],[-6,6,21],[6,-1,3],[-6,4,1]),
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
  const drawn=track([[0,-2,18],[9,0,18],[15,3,30],[20,10,58],[25,15,52],[49,15,49],[57,4,42],[60,4,42]]);
  // The point turns over in front of the brow and goes in ahead of the toes.
  const plunge=track([[0,4,42],[5,3,36],[10,2,6],[15,1,-32],[19,1,-43],[23,1,-46],[26,1,-54],[28,0,-63],[36,2,-20],[50,5,20],[60,5,20]]);
  // Overhead, a depth heading would hide the diagonal, so it opens sideways.
  const aloft=t=>ease(t,14,24)*(1-ease(t,49,57));
  // The forearm passes the blade once going up and once coming down.
  const limber=t=>max(ease(t,12,16)*(1-ease(t,24,28)),ease(t,49,52)*(1-ease(t,56,60)));
  const paths={
    metal:[track([[60,4,42],[67,0,80],[73,-6,112],[79,-10,132],[92,-8,142],[109,-6,146],
      [118,-5,145],[124,-4,138],[126,-3,130],[128,-2,112],[130,0,82],[131,0,56],[132,0,22],
      [133,0,6],[134,0,0],[138,0,-2],[160,0,-1],[176,3,12],[196,4,20],[218,4,20]])],
    metalstrike:[
      track([[60,4,42],[71,64,64],[77,116,60],[81,134,50],[84,140,46],[86,128,56],[87,110,63],
        [88,80,60],[89,42,42],[90,13,21],[91,-5,6],[92,-16,-1],[94,-32,-7],[97,-46,-9],
        [101,-52,-9],[104,-50,-7],[114,-32,4],[130,0,16],[152,4,20]]),
      track([[60,4,42],[65,-8,66],[71,-78,76],[77,-128,54],[81,-146,42],[84,-150,33],[86,-140,6],[87,-122,-12],
        [88,-92,-20],[89,-54,-14],[90,-18,-3],[91,9,8],[92,26,15],[94,38,20],[97,40,24],
        [101,37,26],[104,34,27],[114,28,26],[130,12,22],[152,4,20]],.35),
      track([[60,4,42],[71,2,88],[77,-3,124],[81,-6,138],[84,-6,138],[86,-5,130],[87,-3,118],
        [88,-1,96],[89,1,62],[90,2,28],[91,2,9],[92,2,0],[94,2,-6],[97,2,-8],
        [101,2,-8],[104,2,-6],[114,3,6],[130,4,17],[152,4,20]])
    ],
    metalcut:[track([[60,4,42],[67,40,58],[74,104,56],[80,142,46],[84,152,42],[90,156,40],[94,152,38],
      [96,140,32],[97,126,26],[98,102,18],[99,66,13],[100,26,10],[101,-6,4],[102,-24,0],
      [104,-42,-4],[107,-54,-5],[112,-58,0],[119,-52,6],[130,-30,14],[146,-6,19],[164,3,20],[182,4,20]],.5)]
  };
  const stabbing=q=>q.id==='metalform'&&q.variant===3;
  // Straight towards the viewer a forward blade shrinks to a stub, so the
  // guard stands taller on that heading until the cut takes over.
  function direction(q,t){
    const {id,variant,dx=1,dy=0}=q;
    if(stabbing(q)){
      // On a depth heading the stab leans out past the body to be seen.
      const a=plunge(t),lean=.8*dy*dy*(1-(2*dx*dy)**2)*ease(t,3,13)*(1-ease(t,30,44));
      return lean?norm([a[0]+lean,a[1],a[2]]):a;
    }
    const path=paths[id],a=!path||t<=60?drawn(t):(path[variant]??path[0])(t,dx);
    const tall=.42*max(0,dy)*(path?1-ease(t,60,70):1),slant=2*dx*dy;
    const wide=(.8*dy*dy*(1-slant*slant)-.42*slant)*aloft(t);
    return tall||wide?norm([a[0]+wide,a[1]-tall*a[2],a[2]+tall*a[1]]):a;
  }

  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const sum=(a,b,k=1)=>[a[0]+k*b[0],a[1]+k*b[1],a[2]+k*b[2]];
  const norm=a=>{const n=hypot(...a)||1;return [a[0]/n,a[1]/n,a[2]/n];};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const project=([a,f,h],{dx,dy})=>[dx*f-dy*a,.53*(dx*a+dy*f)-h];
  const LENGTH=58, COLLAR=4.8, still={x:0,y:0,z:0};
  // Half breadth of the steel at K3, K4 and K5. The length never changes.
  const BREADTH=[2.15,2.55,2.75];
  const tierOf=q=>max(3,min(5,q.metalTier??arts[q.id].tier));
  // Relaxed carry for walking and ordinary actions. The point leads at waist
  // height. Towards the viewer it dips and opens to the side, or it would
  // foreshorten to a stub.
  function carry({dy}){
    const near=max(0,dy)**2,rise=(20-34*near)*PI/180,turn=(5+34*near)*PI/180;
    return [sin(turn)*cos(rise),cos(turn)*cos(rise),sin(rise)];
  }

  // Two quarter-turn views of the same rig recover the depth that a single
  // projection hides. No second skeleton or authored socket is kept here.
  function arm(p,q){
    const P=A.performance, pose=P.frame(p,q);
    const side=P.grip(still,{guardPose:{...pose,dx:1,dy:0}});
    const face=P.grip(still,{guardPose:{...pose,dx:0,dy:1}});
    const solid=(a,b)=>[-b.x,a.x,-.53*b.x-a.y];
    const palm=solid(side.palm,face.palm);
    return {pose,palm,forearm:norm(sum(palm,solid(side.elbow,face.elbow),-1)),
      depth:pose.dx*side.depth+pose.dy*face.depth};
  }
  // The thumb points along the blade and the edge faces the knuckles. The
  // wrist can cock back or reach forward, never fold past either stop. Full
  // reach still leaves an angle, so the pommel clears the forearm.
  // A resting hand keeps its thumb on top. The edge cannot flip mid-stride.
  const top=norm([0,.3,.95]);
  function hold(want,forearm,floorAt,calm=false,slack=0){
    let a=want;
    if(a[2]<floorAt){
      const k=sqrt(max(0,1-floorAt*floorAt))/(hypot(a[0],a[1])||1);
      a=[a[0]*k,a[1]*k,floorAt];
    }
    const along=dot(a,forearm);
    let thumb=sum(a,forearm,-along);
    if(calm){
      const up=norm(sum(top,forearm,-dot(top,forearm)));
      thumb=sum(thumb,up,max(0,.48-dot(thumb,up)));
    }
    if(hypot(...thumb)<.02)thumb=sum([0,0,1],forearm,-forearm[2]);
    thumb=norm(thumb);
    const k=max(-.5-.45*slack,min(.88+.12*slack,along)),s=sqrt(1-k*k);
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
  // The carry, or the remainder of the last cut while the body settles. The
  // second value is how far the hand has relaxed, the third how loose the
  // wrist is halfway between two holds.
  const midway=u=>4*u*(1-u);
  function resting(from,pose){
    if(!from||!Object.hasOwn(arts,from.id)||!from.id.startsWith('metal'))return [carry(pose),1,0];
    const calm=ease(from.settle??1,0,1);
    return [swing(direction(from,from.t),carry(pose),calm),calm,midway(calm)];
  }
  // An armed action leaves that aim on the same weight as the body.
  function wanted(q,pose){
    if(q.guard)return resting(q.from,pose);
    const cut=direction(q,q.t),bridge=q.bridge,t=q.t;
    // In the dismissal the forearm passes the blade as the hands go up.
    const free=stabbing(q)?ease(t,0,2)*(1-ease(t,9,13)):limber(t);
    if(!bridge?.pose)return [cut,0,free];
    const [aim,calm,loose]=resting(bridge.from,pose),u=ease(bridge.weight,0,1);
    return [swing(cut,aim,u),calm*u,max(loose*u,midway(u),free)];
  }
  // A quick handoff can whip the native forearm round in a tick or two. Ease
  // both wrist stops meanwhile, or they catch the blade and let it go again.
  // The resting thumb then settles in between two solved holds.
  function grasp([want,calm,loose],forearm,floorAt){
    if(calm>=1)return hold(want,forearm,floorAt,true);
    const a=hold(want,forearm,floorAt,false,loose),u=ease(calm,.6,1);
    if(!u)return a;
    const b=hold(want,forearm,floorAt,true),axis=swing(a.axis,b.axis,u),edge=swing(a.edge,b.edge,u);
    return {axis,edge:norm(sum(edge,axis,-dot(edge,axis)))};
  }
  function saber(p,q){
    const {pose,palm,forearm,depth}=arm(p,q),z=p.z||0,t=q.t,stab=stabbing(q),tier=tierOf(q);
    // Only the dismissal may drive the point below the street.
    const {axis,edge}=grasp(wanted(q,pose),forearm,stab?-1:(1-palm[2]-z)/LENGTH);
    const [px,py]=project(palm,pose),{x,y}=A.performance.grip(p,q);
    const [ax,ay]=project(axis,pose),[ex,ey]=project(edge,pose),n=hypot(ax,ay)||1;
    const nx=-ay/n,ny=ax/n,turn=ex*nx+ey*ny,half=(turn<0?-1:1)*max(1.2,BREADTH[tier-3]*abs(turn));
    // Knuckles and back of the hand face the viewer on the outer side.
    const back=cross(edge,axis);
    const formed=stab||equipped(q);
    return {x,y,t,tier,palm,axis,edge,depth,dx:pose.dx,dy:pose.dy,run:pose.dx*axis[0]+pose.dy*axis[1],
      outer:.83*(pose.dx*back[0]+pose.dy*back[1])+.55*back[2]>=0,
      sunk:stab&&axis[2]<0?min(LENGTH,-(palm[2]+z)/axis[2]):LENGTH,
      reach:formed?1:ease(t,26,40),strength:formed?1:ease(t,6,17),formed,
      light:q.lightTick??(q.live?q.worldTick:t),
      flip:half<0?-1:1,
      ground:s=>{const v=project([palm[0]+s*axis[0],palm[1]+s*axis[1],0],pose);return [x-px+v[0],y-py+v[1]+z];},
      at:(s,v=0,pad=0)=>{const w=half*v+(half<0?-pad:pad);return [x+s*ax+w*nx,y+s*ay+w*ny];},
      solid:(s,w)=>[x+s*ax+w*ex,y+s*ay+w*ey]};
  }
  // Split the straight blade once where it passes the torso in depth. A
  // point driven into the street stops at the surface.
  function visible(r,front){
    const cross=-r.depth/(r.run||1e-9),near=r.depth>=0;
    const part=cross<=COLLAR||cross>=LENGTH
      ? (cross>0&&cross<=COLLAR?!near:near)===front?[COLLAR,LENGTH]:null
      : near===front?[COLLAR,cross]:[cross,LENGTH];
    return part&&part[0]<r.sunk?[part[0],min(part[1],r.sunk)]:null;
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
  // A tapered band through arbitrary points, widest at its middle unless the
  // caller moves its weight.
  function ribbon(c,col,points,w,shape=u=>sin(PI*u)) {
    const a=[],b=[],n=points.length-1;
    for(let i=0;i<=n;i++){
      const [x,y]=points[i],prev=points[max(0,i-1)],next=points[min(i+1,n)];
      const dx=next[0]-prev[0],dy=next[1]-prev[1];
      const d=w*shape(i/n)/(hypot(dx,dy)||1);
      a.push([x+dy*d,y-dx*d]);b.push([x-dy*d,y+dx*d]);
    }
    poly(c,col,a.concat(b.reverse()));
  }

  // One outline for the whole weapon. The spine is ruler-straight to the
  // point. The edge runs parallel to it and turns up only over the last few
  // pixels, so the tip is sharp and sits on the spine side.
  const TIP=9;
  const setback=v=>{const w=(v+1)/2;return TIP*w*(.72+.28*w);};
  const endOf=r=>mix(COLLAR,LENGTH,r.reach);
  const edgeAt=(r,v)=>{const end=endOf(r);return end-setback(v)*unit((end-COLLAR)/(2*TIP));};
  function facet(c,r,color,[lo,hi],v0,v1,pad=0) {
    const stop=v=>edgeAt(r,v)+1.5*pad;
    if(stop(v0)<=lo)return;
    // A body can cross the blade inside the turn of its edge. Only the part
    // of the breadth that still has steel there is drawn.
    if(stop(v1)<lo){
      let a=v0,b=v1;
      for(let i=0;i<12;i++){const m=(a+b)/2;if(stop(m)<lo)b=m;else a=m;}
      v1=a;
    }
    const pts=[r.at(lo,v0,-pad)];
    for(let i=0;i<=5;i++){
      const v=mix(v0,v1,i/5);
      pts.push(r.at(max(lo,min(hi,stop(v))),v,pad*(i/2.5-1)));
    }
    pts.push(r.at(lo,v1,pad));
    poly(c,color,pts);
  }
  function gradient(c,r,bands,tilt=0){
    const g=c.createLinearGradient(...r.at(COLLAR,-1),...r.at(LENGTH,-1,tilt));
    for(const [u,color] of bands)g.addColorStop(unit(u),color);
    return g;
  }
  // Warm at the collar, bright steel towards the point.
  const steel=[
    [[0,'#b9741b'],[.18,'#efb53a'],[.44,'#ffe391'],[.62,'#f0cd68'],[.82,'#fff2c4'],[1,'#fffdf2']],
    [[0,'#cf881d'],[.18,'#ffcb48'],[.44,'#fff0ac'],[.64,'#ffdc6c'],[.84,'#fff8dc'],[1,'#ffffff']],
    [[0,'#dc9622'],[.2,'#ffda62'],[.46,'#fffbe2'],[.66,'#ffe78c'],[.86,'#fffdf2'],[1,'#ffffff']]
  ];
  function blade(c,r,part) {
    if(r.reach<=0)return;
    const {tier}=r,[lo,hi]=part,end=endOf(r);
    c.save();c.globalAlpha*=r.strength;
    facet(c,r,'#2a1408',part,-1,1,.9);
    facet(c,r,'#8a4a10',part,-1,-.6);
    facet(c,r,gradient(c,r,steel[tier-3]),part,-.6,.5);
    // K4 opens a groove along the broad face. K5 also hones the back of the
    // point, so the light finds a second plane.
    const groove=[max(lo,COLLAR+5),min(hi,end-15)];
    if(tier>3&&groove[1]>groove[0]+2){
      facet(c,r,'#a2600f',groove,-.36,-.04);facet(c,r,'#fffbe4',groove,-.04,.12);
    }
    const back=[max(lo,mix(COLLAR,LENGTH,.62)),hi];
    if(tier===5&&back[1]>back[0]+2)facet(c,r,'#ffeaa6',back,-1,-.56);
    facet(c,r,'#fff0b8',part,.5,1);
    const rim=edgeAt(r,.84)>lo?[r.at(lo,.84)]:[];
    for(const v of [.84,.5,.1,-.35,-.8])if(edgeAt(r,v)-.5>lo)rim.push(r.at(min(hi,edgeAt(r,v)-.5),v));
    if(rim.length>1)line(c,'#ffffff',.8,rim);
    if(r.reach<1&&hi===LENGTH)spark(c,r.at(end-4,-.1),.7+.7*sin(PI*r.reach));
    c.restore();
  }
  // Light crosses the broad plane first and catches the honed edge later.
  // Both bands use the blade's own outline, so none of it leaves the steel.
  function polish(c,r,part) {
    if(r.reach<=.18)return;
    c.save();c.globalAlpha*=r.strength;
    const u=1.5*((r.light+14)%60)/60-.25;
    facet(c,r,gradient(c,r,[[u-.2,'#fff19200'],[u-.05,'#fff6bbf0'],[u,'#ffffff'],[u+.03,'#7a3a0cb0'],[u+.15,'#7a3a0c00']],-22),part,-.6,.5);
    facet(c,r,gradient(c,r,[[u-.16,'#fff4a900'],[u-.07,'#ffffff'],[u-.01,'#fff3b100']],14),part,.5,1);
    c.restore();
  }
  function pulse(c,r,part) {
    if(r.reach<.22)return;
    const u=((r.light+4)%30)/30,a=max(part[0],mix(COLLAR,LENGTH,u-.1)),b=min(part[1],mix(COLLAR,LENGTH,min(u+.16,r.reach-.2)));
    if(b-a<2)return;
    c.save();c.globalAlpha*=.8*r.strength;
    const pts=Array.from({length:9},(_,i)=>r.at(mix(a,b,i/8),-.1));
    ribbon(c,'#fffbe0',pts,.7);
    c.restore();
  }
  // Keep the aura inside the steel's own length. It never adds reach. From
  // K4 a few slivers of light lift off the spine at an unhurried pace.
  function mantle(c,r,part) {
    if(r.reach<=0)return;
    const {tier}=r,end=endOf(r),size=[9,12,13][tier-3],power=[.1,.17,.2][tier-3];
    c.save();c.globalAlpha*=r.strength;
    for(let i=1;i<=5;i++){
      const s=mix(COLLAR,end-size,i/5);
      if(s>=part[0]&&s<=part[1])glow(c,r.at(s),size,size,power);
    }
    if(r.reach===1&&!r.stab)for(let i=0;i<[0,3,5][tier-3];i++){
      const u=((r.light+i*(tier>4?13:19))%(tier>4?65:57))/(tier>4?65:57),s=13+(i*17.3)%31;
      if(s<part[0]||s>part[1])continue;
      const [x,y]=r.at(s,-1.2),[X,Y]=r.at(s+10*(1-.4*u),-1.2),rise=1+8*u,w=.95*sin(PI*u);
      ribbon(c,i%2?'#fff3b4':'#ffc63c',[0,.33,.66,1].map(k=>[mix(x,X,k),mix(y,Y,k)-rise-1.4*k*k]),w);
    }
    c.restore();
  }
  // Pommel, dark grip, fist, guard, blade: five separate steps along one
  // axis, so the forward hold reads before any edge detail. The long horn of
  // the guard sweeps towards the point on the cutting side.
  function hilt(c,r){
    c.save();c.globalAlpha*=r.strength;
    const p=r.solid,{tier}=r;
    line(c,ink,4.2,[p(-10,0),p(4.6,0)]);
    line(c,'#5b3a2c',2.1,[p(-8.6,0),p(4.2,0)]);
    line(c,ink,5.8,[p(-10.6,-.2),p(-10.2,.2)]);line(c,gold,3.4,[p(-10.6,-.2),p(-10.2,.2)]);
    if(tier>3&&r.reach>.3){
      // A collar grips the wider blade. At K5 it opens into two swept wings,
      // the long one along the spine and a short one above the edge.
      const b=BREADTH[tier-3]+.9;
      if(tier>4){
        poly(c,ink,[p(8,-b+.7),p(11,-b-4.6),p(15,-b-3.1),p(27.6,-b+.8)]);
        poly(c,'#ffd257',[p(9.4,-b+.4),p(11.5,-b-3.2),p(14.8,-b-2),p(24,-b+.5)]);
        poly(c,'#fffef4',[p(11.5,-b-3.2),p(14.8,-b-2),p(24,-b+.5),p(14.4,-b-.9)]);
        poly(c,ink,[p(9.6,b-.7),p(12.8,b+2.6),p(19.4,b-.6)]);poly(c,'#ffe183',[p(10.8,b-.6),p(13,b+1.4),p(17.2,b-.6)]);
      }
      poly(c,ink,[p(5,-b-.7),p(11,-b-.3),p(12.4,0),p(11,b+.3),p(5,b+.7)]);
      poly(c,'#ffc437',[p(5.6,-b),p(10.2,-b+.4),p(11.2,0),p(10.2,b-.4),p(5.6,b)]);
      if(tier>4)poly(c,'#fffef4',[p(6.8,0),p(8.5,-1.3),p(10.4,0),p(8.5,1.3)]);
    }
    const horn=tier>3?[p(3.2,-5.6),p(4.6,-3.4),p(4.9,0),p(5.2,4.3),p(8.4,7.4)]:[p(4.6,-3.4),p(4.9,0),p(5.2,3.9),p(7.6,6.2)];
    line(c,ink,4.8,horn);line(c,'#f0b128',2.8,horn);
    line(c,pale,1,[p(5.5,-2.9),p(5.8,1.2),p(6.1,3.8)]);
    c.restore();
  }
  // One hand, on the rig's own palm. The roll decides whether the viewer
  // sees the back with its knuckles or the closed fingers and thumb.
  function fist(c,r){
    c.save();c.globalAlpha*=r.strength;
    const p=r.solid;
    line(c,ink,7,[p(-1.5,.3),p(1.6,.3)]);
    line(c,ivory,4.5,[p(-1.5,.3),p(1.6,.3)]);
    if(r.outer){
      line(c,'#c9d3cb',1.2,[p(-1.9,-1.3),p(1.9,-1.3)]);
      for(const s of [-1.6,.1,1.8])line(c,'#637c80',.75,[p(s,1.4),p(s,2.5)]);
    }else{
      for(const s of [-1.6,.1])line(c,'#637c80',.75,[p(s,-.8),p(s,2.1)]);
      line(c,ink,2.9,[p(.9,-1.8),p(3.3,-.5)]);line(c,ivory,1.7,[p(.9,-1.8),p(3.3,-.5)]);
    }
    c.restore();
  }
  // Loose light is drawn into the low palm before the arm goes up.
  function gather(c,r,q) {
    if(r.formed||r.t<3)return;
    const draw=ease(r.t,3,10)*(1-ease(r.t,18,27));
    if(draw<=0)return;
    c.save();c.globalAlpha*=draw;
    glow(c,[r.x,r.y],18,16,.42);
    for(let i=0;i<13;i++){
      const u=(q.worldTick*.031+i*.618)%1, a=i*2.4+q.worldTick*.058;
      const from=k=>[r.x+(1-k)*(36+i%5*4)*cos(a+k*.72),
        r.y+(1-k)*23*sin(a+k*.72)-10*(1-k)];
      ray(c,i%3?gold:pale,from(u),from(max(0,u-.17)),1+.4*(i%3));
    }
    c.restore();
  }
  // A tall shaft falls onto the planted figure. Its point leads, the column
  // fills behind it, and on the grant it opens for one beat and lets go.
  const TALL=176;
  function shaft(c,p,r,front){
    const {t,tier}=r;
    if(r.formed||t<=22||t>=54)return;
    const x=p.x,y=p.y-(p.z||0)+1,off=ease(t,41,54);
    const swell=1+.7*ease(t,38,41)*(1-ease(t,41,49));
    function column(cx,width,late,power){
      const fall=ease(t,22+late,34+late),foot=mix(y-.7*TALL,y,fall),w=width*ease(t,22+late,28+late)*swell*(1-off);
      if(w<.4)return;
      power*=unit(w/(.3*width))*(late?1-ease(t,43,49):1);
      const point=mix(20,3,ease(t,31+late,35+late));
      const beam=(k,color,alpha)=>{
        const g=c.createLinearGradient(cx,y-TALL,cx,foot),a=v=>('0'+Math.round(255*v*power).toString(16)).slice(-2);
        g.addColorStop(0,color+'00');g.addColorStop(.3,color+a(.45*alpha));g.addColorStop(1,color+a(alpha));
        poly(c,g,[[cx-.5*k*w,y-TALL],[cx+.5*k*w,y-TALL],[cx+k*w,foot-point],[cx+.5*k*w,foot-.2*point],[cx,foot+2.4],[cx-.5*k*w,foot-.2*point],[cx-k*w,foot-point]]);
      };
      if(front)beam(.86,'#ffd765',.3);
      else{beam(1.3,'#b56c10',.42);beam(1,'#ffb727',.62);beam(.62,'#ffe27a',.8);beam(.26,'#fffef4',.95);}
    }
    c.save();
    if(front)c.globalCompositeOperation='lighter';
    column(x,16+1.6*(tier-3),0,1);
    if(!front&&tier>3)for(const [k,side] of [25,-25,38,-38].slice(0,tier>4?4:2).entries())column(x+side,3.4-.5*(k>>1),3+2*k,.8);
    c.restore();
    // Solid slivers fall inside the light and give it a direction.
    c.save();c.globalAlpha*=ease(t,24,29)*(1-ease(t,41,49));
    for(let i=0;i<9;i++){
      if(i%3===0!==front)continue;
      const u=((t-22)*.052+i*.382)%1,sx=x+(16+tier)*.86*sin(i*2.3),sy=mix(y-TALL*.86,y-6,u),long=20+i%4*7;
      ribbon(c,i%2?'#fffef4':'#ffe27a',[0,.35,.7,1].map(k=>[sx,sy-long*k]),(1.1+.35*(i%3))*sin(PI*u),k=>sin(PI*k**.6));
    }
    c.restore();
  }
  // One surge off the chest and shoulders, longest along the raised arm. It
  // leaps up, bends with the lift, then lets go of the body from below.
  const tongues=[[70,40,5.6,1],[104,28,4.2,-1],[38,31,4.8,1],[143,26,4.2,-1],[9,21,3.4,1],[173,18,3,-1]];
  function flare(c,p,q,r,front){
    const age=r.t-38.5;
    if(r.formed||age<=0||r.t>=60)return;
    const {chest}=A.performance.joints(p,q),flip=(q.dx??1)<0?-1:1,big=1+.12*(r.tier-3);
    const go=1-(1-unit(age/5))**2,off=ease(age,4,16);
    c.save();
    // The same beat reaches the street as a ring. It ends where the nearby
    // targets are nudged.
    const wide=1-(1-unit(age/13))**2,thin=(1-ease(age,5,15))*(3.4+.5*(r.tier-3));
    if(thin>.1){
      const a=curve({dx:1,dy:0},p.x,p.y-(p.z||0),s=>[mix(9,54,wide)*sin(2*PI*s),mix(9,54,wide)*cos(2*PI*s),.6],s=>[sin(2*PI*s),cos(2*PI*s),0]);
      for(const [lo,hi] of [[.04,.31],[.35,.66],[.71,.98]]){
        mass(c,'#a5630f',a,front,lo,hi,(s,u)=>{const w=thin*sin(PI*u)**.7;return [w+.8,w+.8];});
        mass(c,'#ffd257',a,front,lo,hi,(s,u)=>{const w=thin*sin(PI*u)**.7;return [w,.7*w];});
      }
    }
    if(!front&&off<1){
      glow(c,[chest.x,chest.y-2],44*go*big,42*go*big,.62*(1-off));
      for(const [i,[deg,size0,w,bend]] of tongues.entries()){
        const a=deg*PI/180,ux=cos(a)*flip,uy=-sin(a),late=.86+.05*i,size=size0*big;
        const from=4+1.25*size*off*late,to=5+size*(go+.45*off),wide=w*go*(1-off);
        if(to-from<1||wide<.2)continue;
        // Tips curl upwards, so the group reads as a surge and not a star.
        const at=(k,v)=>{const s=mix(from,to,k),x=chest.x+ux*s-uy*v,y=chest.y+uy*s+ux*v;
          return [x-bend*flip*2.5*k*k,y-(5*k*k+7*off)*abs(ux)];};
        const leaf=k=>[at(0,-.7*k),at(.3,-k),at(.68,-.5*k),at(1,0),at(.6,.62*k),at(.24,.92*k),at(0,.7*k)];
        poly(c,'#a5630f',leaf(wide+.9));poly(c,i%2?'#ffc53a':'#ffe27a',leaf(wide));
        if(age<11)poly(c,'#fffef4',leaf(wide*.45));
      }
    }
    c.restore();
  }
  // One authored sweep per cut. Three moments of the real swing fix its arc:
  // the wind-up, the touch and the end. Everything between is drawn, so small
  // motions of the arm never reach the light. Gaps and tears sit on the arc.
  const lights={
    metalstrike:[
      {from:-4,to:4,wide:23,pace:1,gaps:[.42,.74],tear:[.3,.55,.8],turn:.1},
      {from:-4,to:4,wide:20,pace:1,gaps:[.36,.68],tear:[.24,.5,.77],turn:.45},
      {from:-4,to:4,wide:24,pace:1,gaps:[.47,.8],tear:[.33,.6,.84],turn:.8}
    ],
    metalcut:[{wide:33,pace:1.5,gaps:[.3,.6],tear:[.2,.44,.7],turn:.2}],
    metal:[{from:-5,to:3,wide:29,pace:1.2,gaps:[.44,.75],tear:[.3,.56,.82],turn:.6}]
  };
  const authored=q=>lights[q.id][q.variant]??lights[q.id][0];
  // Any smooth line in body space, projected once. Its breadth runs along
  // the steel, and it splits into two passes where it crosses the body.
  function curve(view,x,y,solid,radial,shift=0,clear=0){
    const near=s=>{const w=solid(s);return view.dx*w[0]+view.dy*(w[1]-shift)>=clear;},runs=[];
    for(let i=0;i<80;i++){
      const side=near((i+.5)/80),run=runs[runs.length-1];
      if(run?.front===side)run.hi=(i+1)/80;else runs.push({front:side,lo:i/80,hi:(i+1)/80});
    }
    return {near,runs,
      // A plane seen edge-on keeps most of its breadth, as a painter would.
      at:(s,out=0,push=0)=>{
        const w=solid(s),[X,Y]=project([w[0],w[1]+push,w[2]],view);
        if(!out)return [x+X,y+Y];
        const [rx,ry]=project(radial(s),view),[x0,y0]=project(solid(s-.004),view),[x1,y1]=project(solid(s+.004),view);
        const tx=x1-x0,ty=y1-y0,m=hypot(tx,ty)||1;
        const side=(ty*rx-tx*ry)/m,along=(tx*rx+ty*ry)/m,b=(side<0?-1:1)*max(.62,abs(side));
        return [x+X+out*(b*ty+along*tx)/m,y+Y+out*(along*ty-b*tx)/m];
      }};
  }
  // Screen position of the root at any beat of this cast, past or present.
  function station(p,q){
    const space=A.direction.space(p,q),now=space.project(space.root(q.t));
    const X=q.detached?0:p.x-now.x,Y=q.detached?0:p.y-(p.z||0)-now.y;
    return t=>{const v=space.project(space.root(t));return [v.x+X,v.y+Y];};
  }
  // The rush covers so much ground that a circle cannot hold it. Six moments
  // of the real swing carry one long line down the lane and round the front.
  const reaches=[-6,-3,-1.5,0,3,7];
  function spline(us,rows){
    const last=us.length-1,slope=rows.map((_,i)=>{
      const a=max(0,i-1),b=min(last,i+1);
      return rows[i].map((_,j)=>(rows[b][j]-rows[a][j])/(us[b]-us[a]));
    });
    return s=>{
      const x=unit(s);let i=1;
      while(i<last&&x>us[i])i++;
      const h=us[i]-us[i-1],u=(x-us[i-1])/h,w=1-u;
      return rows[i].map((b,j)=>{const a=rows[i-1][j];
        return a+(b-a)*u*u*(3-2*u)+h*u*w*(w*slope[i-1][j]-u*slope[i][j]);});
    };
  }
  const memo=new WeakMap();
  function arc(p,q){
    const saved=memo.get(q);
    if(saved?.t===q.t&&saved.x===p.x&&saved.z===p.z)return saved.arc;
    const cut=authored(q),study=A.sequence.studyFor(q.id),rest=A.sequence.rootAt(study,q.contact);
    const view={dx:q.dx??1,dy:q.dy??0},[x,y]=station(p,q)(q.contact);
    const moment=d=>{
      const t=q.contact+d,root=A.sequence.rootAt(study,t);
      const {palm,forearm}=arm(p,{id:q.id,t,trial:q.trial,variant:q.variant,...view});
      const {axis}=hold(direction({...view,id:q.id,variant:q.variant},t),forearm,(1-palm[2]-root.z)/LENGTH);
      return {axis,tip:sum(sum(palm,axis,LENGTH),[0,root.x-rest.x,root.z-rest.z])};
    };
    let drawn;
    if(q.id==='metalcut'){
      const marks=reaches.map(moment),us=[0];
      for(let i=1;i<marks.length;i++)us.push(us[i-1]+hypot(...sum(marks[i].tip,marks[i-1].tip,-1)));
      const length=us[us.length-1],at=us.map(v=>v/length);
      const solid=spline(at,marks.map(m=>m.tip)),aim=spline(at,marks.map(m=>m.axis));
      const shift=A.sequence.rootAt(study,min(q.t,119)).x-rest.x;
      // The broad inner side reaches towards the body, so only a stretch
      // well in front of it may pass over it.
      const [bx,by]=project([0,shift,20],view);
      drawn={...curve(view,x,y,solid,s=>norm(aim(s)),shift,16),length,body:[x+bx,y+by],touch:at[reaches.indexOf(0)],
        // Where the steel itself is on that line.
        head:t=>{const d=t-q.contact,i=max(1,reaches.findIndex(v=>v>=d));
          return d>=reaches[reaches.length-1]?1:mix(at[i-1],at[i],unit((d-reaches[i-1])/(reaches[i]-reaches[i-1])));}};
    }else{
      const [a,b,e]=[cut.from,0,cut.to].map(d=>moment(d).tip);
      // The circle through those points, walked from the first to the last.
      const u=sum(a,e,-1),v=sum(b,e,-1),n=cross(u,v),nn=dot(n,n)||1;
      const mid=sum(e,cross(sum(v.map(k=>k*dot(u,u)),u,-dot(v,v)),n),1/(2*nn));
      const e1=norm(sum(a,mid,-1)),radius=hypot(...sum(a,mid,-1));
      let e2=cross(norm(n),e1);
      const angle=w=>{const d=sum(w,mid,-1);return (atan2(dot(d,e2),dot(d,e1))+2*PI)%(2*PI);};
      if(angle(b)>angle(e))e2=e2.map(k=>-k);
      const full=angle(e),out=s=>sum(e1.map(k=>k*cos(s*full)),e2,sin(s*full));
      drawn={...curve(view,x,y,s=>sum(mid,out(s),radius),out),length:radius*full,touch:angle(b)/full};
    }
    memo.set(q,{t:q.t,x:p.x,z:p.z,arc:drawn});
    return drawn;
  }
  // A lens along the arc: sharp at both ends, fullest past its middle. The
  // two sides are free, so one drawn mass can swell inwards only.
  function mass(c,color,a,front,lo,hi,sides,push=0){
    if(hi-lo<.01)return;
    // Every mass splits on the same lines, where the arc crosses the body
    // depth. The front pass laps over them, so no seam shows.
    for(const run of a.runs){
      if(run.front!==front)continue;
      const lap=front?.02:0,from=max(lo,run.lo-lap),to=min(hi,run.hi+lap),steps=ceil(40*(to-from)/(hi-lo));
      if(to<=from)continue;
      const near=[],far=[];
      for(let i=0;i<=steps;i++){
        const s=mix(from,to,i/steps),[out,inner]=sides(s,(s-lo)/(hi-lo));
        near.push(a.at(s,out,push));far.push(a.at(s,-inner,push));
      }
      poly(c,color,near.concat(far.reverse()));
    }
  }
  // The head arrives a breath before the steel, the full mass opens on the
  // touch, and the deep gold shell lets go last. K4 and K5 add fine outer
  // lines that run on after the mass has thinned.
  function sweep(c,p,q,front){
    const cut=authored(q),age=(q.t-q.contact)/cut.pace,tier=tierOf(q);
    if(age<=-4||age>=16)return;
    const a=arc(p,q),go=ease(age,3,16),long=!!a.head;
    if(!long&&age<=-3)return;
    const head=long?a.head(q.t+1):age<0?a.touch*mix(.5,1.04,ease(age,-3,0)):mix(1.04*a.touch,1,1-(1-unit(age/4))**2);
    const tail=mix(long?0:.04,.66,ease(age,1,15));
    const open=(.2*ease(age,long?-4:-3,-1)+.8*ease(age,-1,1))*(1-.84*ease(age,3,13))*(1+.08*(tier-3));
    const gap=s=>cut.gaps.reduce((k,g,i)=>{
      const d=mix(-.13,.03,ease(age,3.5+1.4*i,7+1.4*i));
      return k*ease(abs(s-g-.05*go),d,d+.13);
    },1);
    // Three tongues tear the inner side, each longer than the one before.
    const torn=(s,lag)=>{
      let k=1;
      for(const at of cut.tear){const d=(s-at-lag)/.17;if(d>0&&d<1)k=min(k,.6+.4*d);}
      return k*(1+.13*sin(2*PI*(1.2*s+cut.turn)));
    };
    // The long mass draws in to a line where it passes the running body, so
    // the figure stays readable on every heading.
    const clear=s=>{
      if(!long)return 1;
      const [X,Y]=a.at(s);
      return .2+.8*ease(hypot(X-a.body[0],Y-a.body[1]),20,58);
    };
    const body=(lo,hi,inner,outer,lag)=>[lo,hi,(s,u)=>{
      const w=open*cut.wide*sin(PI*u**1.55)**.85*gap(s)*clear(s);
      return [outer*w+7*go*min(1,w/3),inner*w*torn(s,lag)-7*go*min(1,w/3)];
    },10*go];
    c.save();
    c.globalAlpha*=1-ease(age,11,16);
    mass(c,'#a5630f',a,front,...body(max(0,tail-.05),head,1.08,.2,-.03));
    mass(c,'#ffb727',a,front,...body(tail,head,.9,.14,0));
    mass(c,'#ffe27a',a,front,...body(mix(tail,head,.07),head,.68,.1,.03));
    if(age<11)mass(c,'#fffef4',a,front,...body(mix(tail,head,.14+.3*ease(age,3,11)),head-.01,.46*(1-ease(age,5,11)),.05,.06));
    for(let i=0;i<tier-3;i++){
      const late=1.2*i,on=ease(age,-1+late,1+late)*(1-ease(age,8+late,15)),off=6+5*i+9*go;
      const from=mix(.1+.12*i,.72,ease(age,1+late,14)),to=min(1,head-.03-.05*i);
      if(on>.05)mass(c,i?'#fff6c8':'#ffd24f',a,front,from,to,(s,u)=>{const w=on*(2.1-.5*i)*sin(PI*u**1.3);return [off+w,w-off];},10*go);
    }
    c.restore();
  }
  // The rush lights the lane it has just crossed. Each mass is the stretch
  // of road between two moments, so it is long only while the body is fast.
  // The heads stop with the braking step and the tails run them out in turn.
  const strips=[
    [-30,17,7,2,18],[35,3,7.6,1,16],[-47,7,4.2,4,24],[53,1,4,3,22],[-16,37,2.6,3,15]
  ];
  function wake(c,p,q,front){
    if(q.t<86||q.t>=134)return;
    const root=station(p,q),view={dx:q.dx??1,dy:q.dy??0},tier=tierOf(q);
    for(const [across,height,wide,lead,lag] of strips){
      if((view.dx*across-14*view.dy>=0)!==front)continue;
      const from=max(84,q.t-lag),to=min(q.t-lead,111-lead);
      if(to-from<1)continue;
      const [X,Y]=project([across,0,height],view);
      const pts=Array.from({length:15},(_,i)=>{const [x,y]=root(mix(from,to,i/14));return [x+X,y+Y];});
      const a=pts[0],b=pts[14],w=wide*unit((hypot(b[0]-a[0],b[1]-a[1])-14)/80)*(1-ease(q.t,111,133));
      if(w<.4)continue;
      // Drawn out behind, fullest past the middle and pointed at the lead.
      const lens=u=>sin(PI*u**1.55)**1.25;
      ribbon(c,'#a5630f',pts,w+.8,lens);ribbon(c,'#ffb727',pts,w,lens);
      ribbon(c,'#ffe27a',pts.slice(4),.56*w,lens);
      if(tier>4||q.t<108)ribbon(c,'#fffef4',pts.slice(8),.26*w,lens);
    }
  }
  // A bow of pressed light leads the body and marks the real reach. Its two
  // wings trail back with speed, and it coasts on for a moment after the stop.
  function prow(c,p,q,front){
    const t=q.t;
    if(t<=90||t>=124)return;
    const view={dx:q.dx??1,dy:q.dy??0},tier=tierOf(q),[x,y]=station(p,q)(min(t,113));
    const grow=ease(t,90,96),fade=ease(t,106,123),coast=13*(1-(1-unit((t-113)/10))**2);
    const R=mix(48,80,grow),half=mix(.4,1.3,ease(t,91,103)),thick=mix(4,17+tier-3,grow)*(1-.92*fade);
    const wing=s=>(2*s-1)*half,back=s=>20*(wing(s)/1.3)**2*ease(t,92,100);
    const a=curve(view,x,y,s=>[-R*sin(wing(s)),R*cos(wing(s))-back(s)+coast,18],s=>[-sin(wing(s)),cos(wing(s)),0]);
    const split=s=>mix(1,ease(abs(s-.47),.01,.12),ease(t,108,115));
    const bow=(lo,hi,inner,outer)=>mass(c,...lo,a,front,...hi,(s,u)=>{const w=thick*sin(PI*u)**.8*split(s);return [outer*w,inner*w];});
    c.save();c.globalAlpha*=ease(t,90,93)*(1-ease(t,115,124));
    bow(['#a5630f'],[0,1],1.12,.2);bow(['#ffb727'],[.03,.97],.92,.12);
    bow(['#ffe27a'],[.1,.9],.6,.08);bow(['#fffef4'],[.18,.82],.26*(1-fade),.05);
    if(tier>4)mass(c,'#fff3b4',a,front,.12,.88,(s,u)=>{const w=1.5*sin(PI*u)*(1-fade);return [7+w,w-7];});
    c.restore();
  }
  // What remains is a handful of solid flakes. They leave the arc at its
  // gaps, run on with the stroke and turn thin before they go out.
  const flakes=[[.2,-5,11,2.1,2],[.36,3,15,2.6,4],[.5,-9,9,1.8,3],[.64,4,17,2.9,5],[.79,-6,12,2.3,3],[.93,2,14,2.4,4],
    [.28,9,10,1.7,3],[.57,11,12,1.9,6],[.72,-13,9,1.6,4],[.86,10,11,1.8,5]];
  function dissolve(c,p,q,front){
    const cut=authored(q),t=(q.t-q.contact)/cut.pace,a=arc(p,q);
    for(const [i,[s0,out,size,w,at]] of flakes.slice(0,[6,8,10][tierOf(q)-3]).entries()){
      const life=15+i%3*3,u=(t-at)/life;
      if(u<=0||u>=1)continue;
      const go=1-(1-u)**2,s=s0+(.05+.03*(i%2))*go,half=size*(1-.35*u)/a.length;
      if(a.near(s)!==front)continue;
      const pts=[-1,-.4,.25,.7,1].map(v=>a.at(s+v*half,out*(1+.6*go)+(8+3*(i%3))*go,(12+4*(i%3))*go));
      c.save();c.globalAlpha*=ease(u,0,.12)*(1-ease(u,.7,1));
      ribbon(c,'#8f560f',pts,(w+.9)*(1-u**2));ribbon(c,i%2?'#ffe27a':'#ffc02f',pts,w*(1-u**2));
      c.restore();
    }
  }
  // Only a confirmed victim answers the edge. The dummy stands in for one
  // during rehearsal. One solid bloom leans along the force, then breaks.
  function contacts(s,q){
    if(!q.live)return q.t>=q.contact?[{at:q.contact,x:458,y:232,z:0}]:[];
    return (q.hits||[]).filter(h=>h.at<=q.t);
  }
  const bloom=[[-2.5,.02],[-.9,.3],[.05,.44],[.8,1.06],[.62,.42],[1.4,.62],[1.3,.2],[3,-.02],[1.25,-.27],[1.1,-.8],[.42,-.38],[-.3,-.36],[-1.1,-.2]];
  function burst(c,p,s,q){
    for(const hit of contacts(s,q)){
      const age=q.t-hit.at;
      if(age>=17)continue;
      const a=arc(p,q),[x0,y0]=a.at(a.touch-.04),[x1,y1]=a.at(a.touch+.04),n=hypot(x1-x0,y1-y0)||1;
      const dx=(x1-x0)/n,dy=(y1-y0)/n,big=q.id==='metal'?1.25:q.id==='metalcut'?1.12:1;
      const x=hit.x,y=hit.y-hit.z-20,go=1-(1-age/17)**3;
      const at=(u,v)=>[x+dx*u-dy*v,y+dy*u+dx*v];
      c.save();
      glow(c,[x,y],34*big,26*big,.6*(1-ease(age,0,9)));
      const shape=(color,size,slide)=>{if(size>.5)poly(c,color,bloom.map(([u,v])=>at(u*size+slide,v*size)));};
      const pop=big*(.8+.2*ease(age,0,2))*(1-ease(age,3,9));
      shape('#a5630f',13*pop,9*go);shape('#ffc93c',11*pop,9.5*go);
      shape('#fffef4',8*big*(1-ease(age,3,8)),10*go);
      c.globalAlpha*=1-ease(age,10,17);
      if(age>=4)for(const [i,[side,reach,size]] of [[-.8,30,9],[.55,38,11],[-.15,46,8],[1.05,24,7]].entries()){
        const u=reach*go*big,v=side*(5+15*go)*big,w=size*(1-.6*go);
        const chip=k=>[at(u-w*k,v-side*w*.35*k),at(u,v-1.9*k*(1-.5*go)),at(u+w*k,v+side*w*.35*k),at(u+.2*w,v+2.3*k*(1-.5*go))];
        poly(c,'#8f560f',chip(1.25));poly(c,i%2?'#fff0b4':'#ffc93c',chip(.85));
      }
      c.restore();
    }
  }
  function shade(c,p,s,q,r){
    if(r){
      const [x,y]=r.ground(.55*LENGTH*r.reach);
      glow(c,[x,y],30,8,.22*r.strength);
      if(!r.formed)glow(c,[p.x,p.y],40,13,.55*ease(r.t,28,40)*(1-ease(r.t,44,58)));
      if(r.sunk<LENGTH)glow(c,r.ground(r.sunk),20,8,.8);
    }
    if(q.contact<0)return;
    for(const hit of contacts(s,q))glow(c,[hit.x,hit.y],60,11,.5*(1-ease(q.t-hit.at,3,27)));
  }

  // The runtime freezes where the saber ended. A planted break is solved from
  // its own pose. An expiry uses the last blade that was really on screen, or
  // the plain carry when none was drawn.
  let seen;
  const broken=new WeakMap();
  function remains(event){
    const saved=broken.get(event);
    if(saved)return saved;
    let view={dx:event.dx,dy:event.dy},blade;
    if(event.manual){
      const q={id:'metalform',variant:3,t:28,trial:true,...view},{palm,forearm}=arm(still,q);
      blade={palm,axis:hold(direction(q,28),forearm,-1).axis,flip:0};
    }else if(seen&&event.at>=seen.tick&&event.at-seen.tick<=3&&hypot(event.x-seen.x,event.y-seen.y)<24){
      ({view,blade}=seen);
    }else blade={palm:[8.4,9,21],axis:carry(view),flip:view.dx<0?-1:1};
    const made={view,...blade};
    broken.set(event,made);
    return made;
  }
  function drawBreak(c,p,event,age,front){
    if(!(age>=0&&age<38))return;
    const {view,palm,axis,flip}=remains(event),tier=max(3,min(5,event.tier??3)),z=p.z||0,manual=!!event.manual;
    const at=v=>{const [x,y]=project(v,view);return [p.x+x,p.y-z+y];};
    const along=s=>at(sum(palm,axis,s));
    const sunk=manual&&axis[2]<0?min(LENGTH,-palm[2]/axis[2]):LENGTH;
    const [ax,ay]=project(axis,view),n=hypot(ax,ay)||1,ux=ax/n,uy=ay/n;
    const depthAt=s=>{const v=sum(palm,axis,s);return view.dx*v[0]+view.dy*v[1];};
    const near=depthAt(.5*sunk)>=0,core=manual?sunk:30;
    // A break beyond the body stays behind it, and one before it stays in
    // front. Beside the body the pieces pass on both sides.
    const deep=abs(depthAt(core))>9?depthAt(core)>0:null;
    const heart=manual?along(sunk):along(30);
    c.save();
    try{
      c.lineJoin=c.lineCap='round';
      if(!front){
        glow(c,heart,(manual?54:40)+5*(tier-3),(manual?34:38)+4*(tier-3),.8*(1-ease(age,1,24)));
        if(manual)scar(c,heart,age,tier);
      }
      if(near===front&&age<4){
        // One white beat of the whole blade, already cracked through.
        const k=1-ease(age,1,4),b=BREADTH[tier-3]+.8,side=v=>s=>{const [x,y]=along(s);return [x-uy*v,y+ux*v];};
        const quad=w=>[side(-w)(COLLAR),side(w)(COLLAR),side(w)(sunk-(flip>0?TIP:0)),side(-w)(sunk-(flip<0?TIP:0))];
        poly(c,'#a5630f',quad((b+1.2)*k));poly(c,'#fffef4',quad(b*k));
        for(const [i,u] of [.2,.42,.61,.83].entries()){
          const s=mix(COLLAR,sunk,u),lean=i%2?3:-3;
          line(c,'#7a3a0c',1.1*k+.01,[side(-b)(s-lean),side(.2*b)(s+.3*lean),side(b)(s+lean)]);
        }
      }
      if(front===(deep??true)){
        // The report: one uneven glint, gone within a tenth of a second.
        const k=(.6+.4*ease(age,0,2))*(1-ease(age,2,7));
        if(k>.03){
          const [x,y]=heart,q=(24+4*(tier-3))*k,star=m=>[[-.62,-.16],[-.2,-.22],[-.12,-1.12],[.1,-.24],[.74,-.34],[.24,-.02],[1,.14],[.2,.17],[.02,.42],[-.16,.16]].map(([u,v])=>[x+u*q*m,y+v*q*m]);
          poly(c,'#a5630f',star(1.12));poly(c,'#ffd257',star(1));poly(c,'#fffef4',star(.62));
        }
        if(manual&&tier>3){
          const k=ease(age,0,3)*(1-ease(age,4,15)),tall=(34+16*(tier-3))*k;
          if(tall>2)ribbon(c,'#fff0b4',[0,.3,.6,1].map(u=>[heart[0]+1.5*u,heart[1]+2-tall*u]),2.4*k,u=>sin(PI*u**.45));
        }
      }
      shards(c,{front,deep,age,tier,manual,sunk,along,ux,uy,floor:s=>at([palm[0]+s*axis[0],palm[1]+s*axis[1],-z])[1]});
    }finally{c.restore();}
  }
  // Real pieces of the blade, cut on the slant. They leave across the steel,
  // tumble, meet the street and thin out. The light outlasts the recovery.
  function shards(c,{front,deep,age,tier,manual,sunk,along,ux,uy,floor}){
    const count=[7,9,10][tier-3],long=LENGTH/count;
    for(let i=0;i<count;i++){
      const side=i%2?1:-1,rnd=(i*.618+.13)%1,wild=(i*.381+.41)%1,s=mix(COLLAR,LENGTH,(i+.5)/count);
      if((deep??side>0)!==front)continue;
      const life=20+15*rnd,u=age/life;
      if(age<1||u>=1)continue;
      const buried=s>sunk,[x0,y0]=along(min(s,sunk)),drift=11.5*(1-exp(-age/5.5));
      const vx=side*-uy*(1.5+1.7*rnd)+ux*(.9-1.5*wild)+(buried?side*(.7+wild):0);
      const vy=side*ux*(.7+.8*rnd)-(1.3+1.7*wild)-(buried?1.3:0);
      const base=floor(min(s,sunk))+2+5*side*rnd,x=x0+vx*drift,y=min(base,y0+vy*drift+.05*age*age);
      const turn=atan2(uy,ux)+side*(.35+.9*wild)*(1-exp(-age/8))*2.1;
      const k=(1-ease(u,.45,1)),L=long*(.62+.2*wild)*(.5+.5*k),W=(BREADTH[tier-3]+.3)*k;
      if(W<.25)continue;
      const cs=cos(turn),sn=sin(turn),at=(a,b)=>[x+a*cs-b*sn,y+a*sn+b*cs];
      const piece=e=>[at(-L-e,-.5*W-e),at(.55*L,-W-e),at(L+e,.35*W),at(.1*L,W+e),at(-.7*L-e,.8*W+e)];
      poly(c,'#6d360b',piece(.8));poly(c,i%3?'#ffd257':'#fff0b4',piece(0));
      poly(c,'#fffef4',[at(-.7*L,-.4*W),at(.5*L,-.8*W),at(.7*L,.1*W),at(-.3*L,0)]);
    }
    // Dust-fine rays go first and furthest.
    const total=[7,10,14][tier-3];
    for(let i=0;i<total;i++){
      if((deep??i%2>0)!==front)continue;
      const u=(age-.5-i%3)/(13+i%4*2);
      if(u<=0||u>=1)continue;
      const go=1-(1-u)**3,[x,y]=along(manual?sunk-3*(i%4):mix(COLLAR,LENGTH,(i*.618)%1));
      const a=manual?-PI*(.08+.84*((i+.5)/total))+.2*sin(5*i):i*2.4,reach=(26+i%5*6)*(1+.08*(tier-3));
      const far=k=>[x+cos(a)*reach*k,y+.8*sin(a)*reach*k+9*k*k*u];
      ray(c,i%3?'#ffd257':'#fffef4',far(go),far(max(0,go-.34*(1-u))),1.5*(1-u)+.3);
    }
  }
  // Thin gold seams in the street around the planted point, flat on the
  // ground plane, with one broken ring.
  const seams=[[-14,30],[38,19],[97,24],[151,28],[203,17],[262,25],[318,21]];
  function scar(c,[x,y],age,tier){
    const go=1-(1-unit(age/5))**3,off=ease(age,12,34);
    for(const [i,[deg,size]] of seams.slice(0,tier+2).entries()){
      const a=deg*PI/180,k=u=>[x+cos(a)*size*u+(i%2?1.6:-1.6)*sin(PI*u),y+.53*sin(a)*size*u];
      const pts=[.08,.35,.62,.85,1].map(u=>k(mix(.7*off,go,u)));
      ribbon(c,'#7a3a0c',pts,1.7*(1-off)+.1,u=>1-u);ribbon(c,i%2?'#ffd257':'#fff3b4',pts,.95*(1-off),u=>1-u);
    }
    const wide=mix(7,34+4*(tier-3),1-(1-unit(age/11))**2),thin=2.6*(1-ease(age,4,14));
    if(thin<.1)return;
    const a=curve({dx:1,dy:0},x,y,s=>[wide*sin(2*PI*s),wide*cos(2*PI*s),0],s=>[sin(2*PI*s),cos(2*PI*s),0]);
    for(const front of [false,true])for(const [lo,hi] of [[.06,.4],[.47,.7],[.76,.97]])
      mass(c,'#ffc437',a,front,lo,hi,(s,u)=>{const w=thin*sin(PI*u);return [w,w];});
  }

  // An approach whose saber has run out keeps the body and loses the steel.
  // A committed strike still carries its own saber until the release.
  const bare=q=>stabbing(q)&&q.t>=28||q.live&&!q.detached&&!q.saber&&q.t>=(q.dismiss?28:60);
  function draw(c,p,s,front,on) {
    const q=s.sequence, study=arts[q.id].study, struck=study.contact>=0;
    // A released cut keeps only its light. The live guard owns the weapon.
    const r=q.detached||bare(q)||q.t<3&&!equipped(q)&&!stabbing(q)?null:saber(p,q);
    if(!r&&!q.detached)return;
    if(r&&q.live&&front)seen={tick:q.worldTick,x:p.x,y:p.y,view:{dx:r.dx,dy:r.dy},blade:{palm:r.palm,axis:r.axis,flip:r.flip}};
    c.save();
    try{
      c.lineJoin=c.lineCap='round';
      if(!front&&on('metal-shadow'))shade(c,p,s,q,r);
      if(r&&on('metal-filings')){
        if(!front)gather(c,r,q);
        shaft(c,p,r,front);flare(c,p,q,r,front);
      }
      if(struck&&on('metal-sweep')){
        // The approach is still a plain dash until the third key is in.
        if(q.id==='metalcut'&&(!q.live||q.committed)){wake(c,p,q,front);prow(c,p,q,front);}
        sweep(c,p,q,front);
      }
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
