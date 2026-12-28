// E-08 · K3. Keep the rush / M-0006 opener, then chase the line with seven
// weight transfers. The third input commits a short vault. Use only BODY-001.
// BP-ATK M-0006 (motion.punch, performance.js drive) supplies the loaded rear
// shoulder and heel-before-fist. M-0007 (motion.kick) supplies a folded knee,
// heel thrust and folded return. Both finishers recover under live controls.
//
// Reference observations. The studies below supplied principles only.
// - PFL's pad-work clip, sampled frames 23–45 of the Tenor MP4. The head
//   stays behind the returning glove as the other hand changes level.
//   https://tenor.com/view/sparring-practice-fitness-boxing-punching-gif-13534318
// - Riot, 2XKO, The Vander Triple, sampled official 60 fps clip. Separate
//   contacts around frames 39, 57 and 69, with a longer driving last step.
//   Borrow contrasting intervals and short contact accents, no game assets.
//   https://2xko.riotgames.com/en-us/champions/vi/
//   https://cmsassets.rgpub.io/sanity/files/dsfx7636/news_live/157dc67b09d7f62a3f62e66db8156f02a3d5761b.webm
// - Boxing Canada, Instruction Beginners, p.53, and Aaron Swenson's second
//   and third combinations, text. Check the advance with the footfall;
//   the kicking leg becomes the support for the next change of level.
//   https://www.boxingcanada.org/wp-content/uploads/2025/06/Instruction-Beginners-Reference-Manual-EN-2025.pdf
//   https://blog.joinfightcamp.com/training/3-advanced-kickboxing-combos-to-add-to-your-training/
// - Minh Nguyen's artist interview, text. Separate the deep load from the
//   fast shoulder turn. Retiming the contact cuts leaves the hand readable.
//   https://80.lv/articles/animating-guilty-gear-inspired-fighting-game-combo-in-maya
// - Kim, Kim & Im, JSSM 10, pp.31–38. Couple hip and knee at extension.
//   https://www.jssm.org/volume10/iss1/cap/jssm-10-31.pdf
(() => {
  'use strict';
  const A=globalThis.Arena, arts=A.arts??={};
  const {min,max}=Math;
  const unit=x=>max(0,min(1,x));
  const out=x=>1-(1-unit(x))**2;
  const join=38,release=171,end=223;
  // First contact can be on the passing forearm or the extended fist.
  // Both spans debit one ledger. Resolve along the aimed line on either
  // flank and leave enough time for the push to finish even on late hits.
  function blow(group,at,until,reach,push,span,lift,hang){
    return {shape:'lane',at,until,anchor:at,along:0,side:0,reach,width:24,group,
      response:{push,span,lift,hang}};
  }
  const zones=[
    blow(1, 45, 48,30,25,16, 1, 8),  // Slip to the body
    blow(2, 64, 67,31,22,17, 3,17),  // Rising right or low kick
    blow(3, 84, 88,32,30,17, 5,18),  // Airborne heel or overhand
    blow(4,105,108,32,18,18, 7,20),  // Step through on the right
    blow(5,126,129,33,17,10, 9,21),  // Left hook or snapping kick
    blow(6,139,142,33,25,21,13,22),  // Short right under the guard
    blow(7,164,168,34,104,38,28,36)  // Left cross or thrust kick
  ];
  const contact=39,finish=zones.at(-1).at;
  const entry={...zones[0],at:contact,anchor:contact,until:44,reach:22};
  const plan={
    id:'vault',element:'E-08',tier:3,path:['dash','attack','jump'],
    delivery:'strike',aim:'manual',contact:{strike:'punch',at:contact,zones:[entry,...zones]},
    release,tail:end,commit:join,steer:true,stops:[['dash'],['dash','attack']],focusAfter:2
  };

  // Stage X at seven extensions. The short fifth-to-sixth transfer
  // and the longer seventh stride contrast in both distance and time.
  // Keep advancing through the checks, stopping only at release.
  const scores=[
    {marks:[445,470,492,522,540,557,582],turn:56,low:false,stepKick:false,snap:true, thrust:false},
    {marks:[447,468,496,522,542,560,583],turn:59,low:true, stepKick:false,snap:false,thrust:true},
    {marks:[444,466,492,521,541,557,580],turn:58,low:false,stepKick:false,snap:false,thrust:true},
    {marks:[446,469,498,521,542,558,584],turn:57,low:true, stepKick:true, snap:false,thrust:false}
  ];
  function travel({marks:[a,b,c,d,e,f,g],turn,stepKick,snap,thrust}){
    // Project the drive through lift-off. Contact checks horizontal speed
    // in the air, and the left foot takes the landing before the next rush.
    const speed=(c-b-7.15)/7.4;
    return [
      [0,339],[4,339],[5,348.4453125,9.140625],[20,417],[24,417],[30,425],
      [37,425],[join,425.55,1.1],[contact,427,1.9],[41,a-12.8,3.18],
      [45,a,2.8],[48,a+5,.7],[turn,a+8.2,.22],[61,b-7.9,2.5],
      [64,b,2.45],[67,b+4.8,.68],[71,b+6.15,.21],[75,b+7.15,.33],
      [79,c-5*speed,speed],[84,c,speed],[86,c+3.1,.9],[90,c+5.8,.6],
      [95,c+8.8,.6],[98,c+9.9,.15],[stepKick?101:100,c+10.5,.55],
      [103,d-8,4.1],[105,d,3.1],[108,d+5.6,.82],[111,d+7.2,.36],
      [114,d+7.95,.16],[snap?119:117,d+8.6,.32],[123,e-6.4,1.48],
      [126,e,2.1],[129,e+3.9,.53],[132,e+5,.23],
      ...(snap?[[134,e+5.72,.58]]:[]),[135,e+6.45,1.06],
      [137,f-5.2,2.65],[139,f,2.35],[142,f+4.2,.63],[146,f+5.9,.28],
      [151,f+7.2,.22],[155,f+8.1,.33],...(thrust?[[158,f+10.05,1.25]]:[]),
      [160,g-10.4,2.32],
      [162,g-5.9,2.77],[164,g,3.28],[168,g+8.6,1.2],[release,g+10.5],[end,g+10.5]
    ];
  }
  const strides=scores.map(travel);
  const study={
    join,contact,peak:finish,hold:2,fade:release-1,recoverAt:release,end,
    strike:'punch',tint:'#faf7ef',dust:[],decisionSpan:[28,join],
    inputs:[[1,'位移',0],[2,'攻击',20],[3,'跳跃',join]],
    beats:[[0,'沉肩抢步'],[5,'贴地前冲'],[20,'踩实右脚'],[25,'右拳直进'],
      [join,'压肩追步'],[contact,'左手截击'],[45,'拳抵肋下'],[64,'上挑换步'],[79,'蹬地腾身'],
      [84,'送髋追蹬'],[95,'屈膝着地'],[105,'右拳抢进'],[126,'左脚弹踢'],
      [139,'跟步挑拳'],[151,'踏步沉胯'],[finish,'左重拳或正蹬'],[release,'踏稳回防'],[end,'收架']],
    x:strides[0],strides,pursuit:{gap:24,cap:15},
    z:[[0,0],[78,0],[79,0,3],[95,0,-3],[96,0],[end,0]],
    response:entry.response
  };

  function build({ready,key,pass},index){
    const {marks:[a,b,,d,e,f,g],low,stepKick,snap,thrust,turn}=scores[index];
    // The stance keys below fall on knots of the matching root curve.
    // Set a supporting ankle in street X until the other shoe takes over.
    const x=t=>strides[index].find(k=>k[0]===t)[1];
    const right=(t,mark)=>[5,mark-x(t),1], left=(t,mark)=>[-5,mark-x(t),1];
    const lead=a+12,drive=b+10,catchAt=x(95)+12,step=d+11,brace=e+9;
    const punch=A.motionById('motion.punch');
    const plant=t=>[3.5,t<38 ? 12-A.motionSample(punch,t-19).distance : 3.45,1];
    const opening=[
      ready(0),
      key(4,[0,-2,11.8],[.54,.12,.58,.32,-2],[9,-6,16],[-6,12,24]),
      pass(8),
      key(14,[0,3,14],[.69,.03,-.76,-.43,-3],[6,15,20],[-9,-9,18],[4,7,5],[-4,-13,7]),
      key(18,[0,4,13],[.55,.07,-1.04,-.53,-3],[1,13,17],[-9,-7,16],[3.5,13.2,1],[-4,-12,3]),
      key(20,[0,5,13],[.5,0,-1.15,-.6,-3,-1],[-3,11,16],[-9,-4,15],plant(20),[-4.5,-11,1]),
      // Fold back from the rushing shoulder before punching. The rear
      // foot rolls off the pavement as the lead shoe takes the weight.
      key(23,[1,1,12.8],[.31,.17,-.12,-.32,-1],[9,3,21],[-5,11,25],plant(23),[-4.5,-11,1]),
      key(25,[1,4.4,14.5],[.39,.04,-.91,-.51,-1],[4,29,25],[-7,6,23],plant(25),[-5,-11.6,1.6]),
      key(27,[1,4.2,14.3],[.42,-.03,-1.04,-.6,-1],[3,29,24],[-8,2,22],plant(27),[-5,-14,4]),
      key(30,[1,2.4,14.2],[.33,.04,-.85,-.47,-1],[4,25,25],[-8,4,24],plant(30),[-6,-14,7]),
      key(34,[2,1,12.4],[.47,.13,-.52,-.29,-2],[7,17,22],[-6,10,26],plant(34),[-6,-11,8]),
      key(38,[2,1,10.1],[.55,.16,-.18,-.07,-2],[10,2,17],[-5,16,24],plant(38),[-7,-9,6]),
      // Intercept at the elbow, then step past the rear shoe and carry
      // the fist to full reach. Recoil belongs in the arms and knees.
      key(39,[1.8,1.3,10.4],[.56,.19,.09,.07,-2],[10,4,20],[-6,21,20],right(39,429),[-6,-6,7]),
      key(41,[1,2,11],[.56,.31,.44,.3,-2],[9,9,24],[-9,22,16],right(41,429),[-6,14,6]),
      key(45,[-1,3.2,11.8],[.57,.12,1.03,.72,-2],[8,4,24],[-6,26,13],[4,-13,4],left(45,lead)),
      key(48,[-2,3.4,12],[.48,-.13,1.2,.75,-2],[8,2,23],[-2,27,16],[5,-7,8],left(48,lead))
    ];
    // The low kick needs its support under the hip. For the uppercut
    // the right foot passes through and receives the rising shoulder.
    const second=low?[
      key(turn,[-2,2.95,12.7],[.44,-.36,.64,.41,-1],[9,9,26],[-7,14,24],right(turn,a+9),[-5,9,4]),
      key(61,[-2,2.6,15.4],[.14,-.26,.16,-.17,1],[12,2,25],[-7,12,29],[10,9,12],left(61,b-2)),
      key(64,[-1,3.1,15.1],[-.18,-.22,-.61,-.83,2],[12,-11,18],[-7,7,27],[6,24,11],left(64,b-2)),
      key(67,[-1,3.2,14.6],[-.22,.03,-1.02,-1,2],[11,-14,16],[-6,5,28],[-6,23,12],left(67,b-2)),
      key(71,[0,2.8,13.2],[.05,.08,-.63,-.38,0],[11,2,20],[-9,9,26],[5,5,10],left(71,b-2))
    ]:[
      key(turn,[2,2.65,10.3],[.45,.31,.76,.26,-2],[11,2,12],[-5,14,26],[5,13,5],left(turn,lead)),
      key(61,[1,2.7,11.6],[.45,.19,-.16,-.25,-2],[8,11,14],[-8,11,24],right(61,b+3),left(61,lead)),
      key(64,[0,3,15.5],[.3,-.1,-.96,-.57,0],[4,25,30],[-8,3,22],right(64,b+3),[-5,-12,3]),
      key(67,[0,2.7,16.8],[.2,-.08,-.9,-.15,0],[4,18,38],[-8,0,20],right(67,b+3),[-5,-6,7]),
      key(71,[0,2.2,14.3],[.23,.07,-.58,-.23,0],[7,12,30],[-9,3,22],[5,1,4],left(71,b+6))
    ];
    const leap=low?[
      key(75,[1,2.5,10.8],[.38,.19,-.77,-.33,-2],[7,14,24],[-12,-3,25],right(75,drive),left(75,b-2)),
      key(79,[1,2.4,16.2],[.34,.28,-.48,.05,-2],[6,13,26],[-14,-4,31],right(79,drive),[-6,9,8]),
      key(82,[0,2.7,15.5],[.48,.37,.14,.3,-2],[8,8,23],[-12,13,29],[6,-10,6],[-6,12,12]),
      key(84,[-1,3,14.2],[.61,.26,1.04,.63,-3],[10,0,22],[-4,28,17],[6,-12,8],[-5,12,10]),
      key(86,[-1,3.3,13.3],[.63,.09,1.32,.62,-3],[10,-4,19],[1,29,12],[5,-14,8],[-5,13,9]),
      key(90,[0,2.9,13.7],[.53,-.1,1.05,.59,-2],[11,3,20],[4,21,13],[6,-12,5],[-6,12,6])
    ]:[
      key(75,[1,2,10.5],[.31,.16,-.64,-.1,-1],[7,14,24],[-10,-3,17],right(75,drive),left(75,b+6)),
      key(79,[1,2.3,16.8],[.13,.07,-.39,.28,1],[8,12,30],[-10,-11,20],right(79,drive),[-6,9,10]),
      key(82,[-1,2.7,14.6],[-.09,.14,.23,.68,2],[9,8,29],[-9,-18,18],[5,-9,4],[-5,13,13]),
      key(84,[-1,3.2,14.5],[-.24,.17,.57,.84,3,1],[8,5,28],[-9,-19,19],[6,-12,6],[-4,23,15]),
      key(86,[-1,3.5,14],[-.28,.19,.68,.9,3,1],[8,1,28],[-8,-20,17],[6,-11,7],[-4,25,17]),
      key(90,[0,2.7,14.5],[-.05,.04,.39,.57,2],[7,10,28],[-9,-6,20],[5,-8,5],[-6,11,14])
    ];
    const land=[
      key(95,[0,2.5,14.9],[.38,.08,.55,.45,-1],[9,10,23],[-7,12,24],[5,-7,3],left(95,catchAt)),
      key(98,[1,2.2,10.4],[.45,.19,.94,.6,-1],[10,-3,16],[-6,13,24],right(98,x(95)-7),left(98,catchAt))
    ];
    // Switch the support leg on landing. The next kick pivots on that
    // ankle while the straight passes over a second advancing step.
    const fourth=stepKick?[
      key(101,[-1,2.45,12.9],[.4,-.25,.77,.34,-1],[10,6,25],[-7,14,28],[8,1,10],left(101,catchAt)),
      key(105,[-1,3.1,16.5],[-.24,-.37,-.59,-.73,2],[13,-9,22],[-6,8,29],[8,23,19],left(105,catchAt)),
      key(108,[0,3.2,16.1],[-.31,-.24,-.94,-.95,2],[10,-15,19],[-7,6,28],[-8,24,21],left(108,catchAt)),
      key(111,[0,2.8,14.5],[-.1,-.1,-.77,-.72,1],[11,0,25],[-8,9,24],[2,15,12],left(111,catchAt))
    ]:[
      key(100,[1,2.4,11.3],[.45,.12,.84,.23,-1],[12,-4,18],[-5,16,25],[5,-3,5],left(100,catchAt)),
      key(103,[1,3,12.6],[.51,.1,.02,-.39,-2],[9,13,23],[-8,9,25],[5,14,5],left(103,catchAt)),
      key(105,[0,3.6,14.1],[.46,-.07,-.92,-.72,-2],[4,29,25],[-8,2,24],right(105,step),left(105,catchAt)),
      key(108,[1,3.6,13.9],[.49,-.12,-1.1,-.82,-2],[2,31,25],[-10,-4,19],right(108,step),[-5,-13,4])
    ];
    const fifth=snap?[
      key(114,[1,3.3,13.2],[.45,.08,-.68,-.62,-1],[6,14,26],[-10,2,23],right(114,step),left(114,d+15)),
      key(119,[2,3.2,13.7],[.45,.23,-.44,-.32,-1],[7,11,26],[-9,7,25],[5,11.5,4],left(119,d+15)),
      key(123,[2,3.3,16.4],[.25,.21,-.08,.34,1],[6,11,29],[-12,3,26],right(123,e-1),[-6,11,16]),
      key(126,[0,3.3,17],[-.19,.14,.37,.64,2.85],[7,7,30],[-12,-7,23],right(126,e-1),[-6,23,21]),
      key(129,[0,3.4,16.3],[-.28,.15,.71,.8,2],[8,5,28],[-10,-13,20],right(129,e-1),[-4,25,25]),
      key(132,[0,2.8,14.6],[-.09,.1,.62,.65,1],[7,9,27],[-8,0,24],right(132,e-1),[-5,9,10]),
      key(134,[0,2.8,12.8],[.31,.19,.76,.55,-1],[10,3,18],[-5,12,24],right(134,e-1),left(134,brace))
    ]:[
      key(114,[1,3.3,12.6],[.45,-.11,-.63,-.64,-1],[8,14,26],[-13,0,18],right(114,step),[-5,-7,6]),
      key(117,[1,3.2,11.6],[.45,-.32,-.72,-.49,-1],[7,13,25],[-17,-3,18],right(117,step),[-5,-1,5]),
      key(123,[1,3,11.9],[.55,-.38,-.03,.31,-3],[8,9,24],[-20,9,19],right(123,step),[-6,10,5]),
      key(126,[-1,3.7,13.8],[.53,-.12,.92,.67,-2],[8,4,25],[-7,25,21],[5,-11,4],left(126,brace)),
      key(129,[-1,3.8,14.3],[.46,.06,1.38,.8,-2],[10,-3,20],[6,23,25],[5,-10,6],left(129,brace)),
      key(132,[0,3.5,13.4],[.44,.1,1.15,.71,-1],[11,-4,15],[-3,15,25],[5,-7,4],left(132,brace))
    ];
    // The fifth blow closes the left side. Set that foot under the
    // returning arm, drop the right fist below the elbow, then step
    // through as the glove rises. The head stays behind the high guard.
    const toe=f+10,rear=f+5,plantAt=g+2;
    const sixth=[
      key(135,[1,3,10.4],[.49,.27,.85,.39,-1],[10,1,11],[-5,14,25],[6,-3,5],left(135,brace)),
      key(137,[1,3.5,11.6],[.52,.19,-.06,-.36,-2],[8,13,15],[-7,10,25],[5,12,4],left(137,brace)),
      key(139,[0,4.1,14.8],[.42,-.05,-.96,-.72,-1],[4,26,29],[-8,6,25],right(139,toe),left(139,brace)),
      key(142,[0,4.2,16.4],[.31,-.17,-1.16,-.8,0],[2,22,36],[-10,1,22],right(142,toe),[-5,-11,4])
    ];
    // The rising right leaves the left side wound up. Fold the rear
    // knee to load the longer drive with the opposite side.
    const load=[
      key(146,[0,3.65,13.2],[.37,-.11,-1,-.63,-1],[4,14,26],[-10,-2,20],right(146,toe),[-5,-5,5]),
      key(151,[-2,3.25,10.4],[.41,-.29,-1.18,-.78,-1],[5,16,27],[-10,-9,16],right(151,toe),left(151,rear))
    ];
    const last=thrust?[
      key(155,[1,3,11.8],[.4,.12,-.74,-.4,-1],[8,15,26],[-9,7,24],[5,9,5],left(155,rear)),
      key(158,[1.7,3.08,13.1],[.32,.27,-.58,-.23,0],[8,14,27],[-8,10,27],right(158,plantAt),left(158,rear)),
      key(160,[2,3,15.6],[.15,.27,-.26,-.02,1],[8,13,30],[-8,11,28],right(160,plantAt),[-6,3,10]),
      key(162,[1,3.2,16.2],[-.095,.16,-.09,.41,1.4],[7,10,29],[-9,5,30],right(162,plantAt),[-6,13,17]),
      key(164,[0,3.6,17.2],[-.36,.12,.45,.74,3],[7,7,29],[-9,-11,19],right(164,plantAt),[-4,24,23]),
      key(168,[0,4.6,16.4],[-.5,.16,.76,.9,3],[8,3,27],[-10,-18,17],right(168,plantAt),[-3,26,26]),
      key(release,[0,4.6,15.8],[-.37,.09,.39,.63,2],[7,9,28],[-10,-6,21],right(release,plantAt),[-5,16,18]),
      key(176,[0,2.4,12.8],[.23,-.06,.21,.34,0],[6,11,25],[-9,8,24],[5,-8.5,1],[-6,6,2]),
      key(181,[0,1,14.3],[.22,-.05,.16,.19,-1],[7,9,24],[-7,10,25],[5,-7,1],[-5,6,1])
    ]:[
      key(155,[-2,3,10.1],[.49,-.19,-1.19,-.16,-2],[5,17,24],[-11,-11,17],[6,11,5],left(155,rear)),
      key(160,[0,3.2,11.1],[.53,-.14,-.64,.37,-3],[7,13,24],[-12,-2,16],right(160,plantAt),left(160,rear)),
      key(162,[0,3.7,12.3],[.56,-.07,.05,.62,-3],[8,7,24],[-10,13,18],right(162,plantAt),[-5,-16,4]),
      key(164,[0,4.5,13.8],[.56,.06,.89,.73,-3],[8,2,23],[-5,28,22],right(164,plantAt),[-5,-15,5]),
      key(168,[0,5.2,13.2],[.59,.12,1.24,.85,-3],[8,-7,21],[-3,33,24],right(168,plantAt),[-5,-14,6]),
      key(release,[0,5.2,11.7],[.59,.12,1.03,.69,-3],[7,-2,20],[-4,28,24],right(release,plantAt),[-5,-12,3]),
      key(176,[0,2.5,12.7],[.41,-.05,.51,.31,-1],[7,8,24],[-7,18,24],[5,-8.5,1],[-5,-5,3]),
      key(181,[0,1,15],[.16,-.04,.22,.19],[6,9,26],[-8,9,24],[5,-8,1],[-5,6,1])
    ];
    return [...opening,...second,...leap,...land,...fourth,...fifth,...sixth,...load,...last,ready(188),ready(end)];
  }
  const variantPoses=scores.map((_,i)=>helpers=>build(helpers,i));

  // The rehearsal dummy catches the forearm. Its displacement follows
  // the same gap correction as practice.js. On the short one-two, the
  // rising glove meets the victim still aloft from the fifth hit. Follow
  // the arc in world.js through the next landing.
  const recoil=A.motionById('motion.recoil').duration;
  const recovery=A.motionById('motion.recover').duration;
  const rehearsal=[entry,...zones.slice(1)];
  function react(age,base){
    let x=base.x,z=0,flash=0,stun=0,recover=0,vaultHit;
    const {gap,cap}=study.pursuit;
    for(const {at,group,response} of rehearsal){
      const a=age+contact-at;
      if(a<0)break;
      vaultHit={at,group,x,y:base.y,z};
      const next=rehearsal[group];
      const elapsed=next?min(a,next.at-at):a;
      const {span,hang,lift}=response,u=unit(elapsed/hang);
      let push=response.push;
      if(next){
        const root=A.sequence.strideAt(study,0,at);
        const step=A.sequence.strideAt(study,0,next.at)-root;
        push=max(0,step+max(-cap,min(cap,gap-(x-root))));
      }
      x+=push*(1-(1-unit(elapsed/span))**3);
      const peak=max(z,lift);
      z=u===1?0:peak-((1-u)*Math.sqrt(peak-z)-u*Math.sqrt(peak))**2;
      flash=max(0,23-a);
      stun=max(0,max(recoil,hang)-a);
      recover=stun?0:max(0,max(recoil,hang)+recovery-a);
    }
    return {x,z,flash,stun,recover,vaultHit};
  }

  // All marks use projected, reach-limited sockets. A sample left in the air
  // keeps the root correction from its own tick when the actor meets cover.
  function scene(p,q){
    const space=A.direction.space(p,q),dx=q.dx??1,dy=q.dy??0;
    const at=(o,f,b,h)=>({x:o.x+dx*f-dy*b,y:o.y+.53*(dx*b+dy*f)-h});
    const joints=t=>{
      if(t===q.t && !q.detached)return A.performance.joints(p,q);
      const pose={id:q.id,t,dx,dy,trial:q.trial,variant:q.variant};
      if(q.bridge && t>=20 && t<28)pose.bridge={...q.bridge,weight:(28-t)/9};
      return A.performance.joints(A.projected(space.root(t)),pose);
    };
    const i=q.variant??0;
    return {at,joints,dx,dy,cuts:cuts[i],steps:steps[i]};
  }

  const ivory='#fffdf3',ink='#15242d',slate='#899ea5',pearl='#dce6e2';
  function fill(c,color,points,opacity=1){
    if(opacity<=0)return;
    const alpha=c.globalAlpha;
    c.globalAlpha=alpha*unit(opacity);
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(points[0].x,points[0].y);
    for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y);
    c.closePath();c.fill();
    c.globalAlpha=alpha;
  }
  const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
  // A narrow exposure of the moving limb. The back pass is the dark
  // trailing plane and the front pass catches just the outer bevel. Both
  // disappear as soon as the wrist turns. There is no travelling air mass.
  // Zone, striking socket, exposure, contact height, slope and weight.
  // Each limb change also changes the contact plane and the supporting leg.
  const openingCut=[{at:25,until:30},'rh',3,23,.10,.71];
  const cuts=scores.map(({low,stepKick,snap,thrust})=>[
    openingCut,
    [zones[0],'lh',7,14,-.22,.8],
    low?[zones[1],'rf',5,11,-.14,.94]:[zones[1],'rh',5,27,.85,.94],
    low?[zones[2],'lh',5,27,-.62,1.06]:[zones[2],'lf',6,27,.34,1.06],
    stepKick?[zones[3],'rf',5,19,.19,1.16]:[zones[3],'rh',5,25,.08,1.16],
    snap?[zones[4],'lf',4,21,.43,1.29]:[zones[4],'lh',6,21,.05,1.29],
    [zones[5],'rh',5,21,.88,1.43],
    thrust?[zones[6],'lf',5,23,.36,1.78]:[zones[6],'lh',6,22,.16,1.78]
  ]);
  function exposure(c,w,t,front,[zone,part,wind,,,weight]){
    const {at,until}=zone;
    if(t<=at-wind||t>until)return;
    const through=min(t,at+1),follow=unit((t-at)/(until-at+1));
    const start=max(at-wind,through-wind*(1-follow));
    const first=w.joints(start)[part],last=w.joints(through)[part];
    const dx=last.x-first.x,dy=last.y-first.y,length=Math.hypot(dx,dy);
    if(length<2)return;
    const v=weight*(w.dx<0?-1:1)/length;
    const nx=-dy*v,ny=dx*v;
    const mid=w.joints((start+through)/2)[part];
    const point=(u,d)=>{
      const p=u<.5?mix(first,mid,2*u):mix(mid,last,2*u-1);
      return {x:p.x+nx*d,y:p.y+ny*d};
    };
    const gain=unit(length/10)*(1-follow);
    if(!front){
      fill(c,ink,[point(0,0),point(.43,-4),point(.89,-5),point(1,0),
        point(.83,5),point(.53,3),point(.26,4)],.86*gain);
      fill(c,slate,[point(.04,0),point(.59,-3),point(.98,-1),point(.88,3.4),point(.45,2)],gain);
      fill(c,pearl,[point(.18,0),point(.64,-3.8),point(.97,-2),point(.51,-1.6)],.85*gain);
    }else{
      fill(c,ivory,[point(.16,3.3),point(.63,4.5),point(.95,3.2),
        point(.7,3.4),point(.53,3)],.94*gain);
      fill(c,slate,[point(.21,4.8),point(.55,5.7),point(.61,5)],gain);
    }
  }

  // Grit is deliberately heavier and warmer than the pale air. A compressed
  // contact shadow, short skid, and two uneven parcels kicked off the sole
  // all start in the same place. The second parcel lifts late and falls first.
  function scrape(c,w,age,sole,front,dir,power){
    const side=w.dx<0?-1:1;
    const ground=(f,b,h=0)=>w.at(sole,f*dir,b*side,h);
    const drag=out(age/14)*power;
    if(!front && age<12){
      const u=unit(age/12),d=3+21*drag;
      fill(c,ink,[ground(-5,-1),ground(4,-4),ground(d+5,0),ground(7,4),ground(-3,2)],.76*(1-u));
      fill(c,'#dbd4c4',[ground(1,-1),ground(d+1,-2),ground(6,1),ground(2,1)],1-u);
    }
    for(const [wait,span,run,depth,high,size] of [
      [0,17,28,-5,5,5],[2,11,16,6,4,3.6],[1,13,38,-9,8,1.8],
      [3,15,21,12,7,1.7],[1,8,13,-11,4,1.3],[3,11,29,4,3,1.2]
    ]){
      if(front!==(depth>0))continue;
      const u=(age-wait)/span;
      if(u<0||u>=1)continue;
      const d=power*run*out(u),b=depth*out(u),h=4*u*(1-u)*high*power;
      const r=size*(1-.77*u)*power,fade=unit((1-u)*2.4);
      const pt=(x,y,z)=>ground(d+x*r,b+y*r,h+z*r);
      fill(c,ink,[ground(d-2*r,b),ground(d,b-r),ground(d+1.4*r,b),ground(d,b+r)],.53*fade);
      if(size>2){
        fill(c,'#857e74',[pt(-3,0,-.4),pt(-1,-.6,.33),pt(-.5,0,.24),pt(.2,0,.96),
          pt(1,.2,.77),pt(1.4,1,-.24),pt(.1,.7,-.64)],.79*fade);
        fill(c,'#c6bfb1',[pt(-2,0,0),pt(-.7,-.6,.52),pt(.1,-.6,.4),
          pt(.32,0,1.1),pt(1,0,.85),pt(1.3,.6,.22),pt(0,.6,.1)],.87*fade);
        fill(c,'#ede6d7',[pt(-.2,0,.55),pt(.45,0,1.18),pt(.98,0,.9)],fade);
      }else{
        fill(c,'#ded7ca',[pt(-1.6,0,-.3),pt(-.4,0,.65),pt(.8,.3,.23),pt(.5,.3,-.6)],fade);
      }
    }
  }

  // The release rides each recipient for a few frames. Measure the gap
  // from the recorded hit to the moving torso, so a wall cuts the folds
  // short. A second attack can interrupt the original recoil at any time.
  function releaseFold(c,w,front,h,actor,age,height){
    if(age>=14 || actor.reaction && (actor.reaction.age!==age ||
        actor.reaction.push!==zones.at(-1).response.push))return;
    const distance=(actor.x-h.x)*w.dx+(actor.y-h.y)*w.dy;
    const p=A.projected(actor),o={x:p.x,y:p.y-p.z-height};
    const side=w.dx<0?-1:1;
    const crush=1-unit(age/4),strength=1-(age/14)**2;
    const gap=min(39,max(0,distance)),spread=out(age/9);
    const pt=(f,b,h)=>w.at(o,f,b*side,h);
    if(front && crush){
      // Pinch the near side around a narrow, dark line of contact.
      fill(c,ink,[pt(-8,1,13),pt(-2,4,6),pt(2,5,1),pt(-3,5,-8),pt(-7,2,-14),
        pt(-5,3,-4),pt(-2,3,0),pt(-6,2,5)],crush);
      fill(c,ivory,[pt(-6,3,11),pt(-1,4,4),pt(1,5,1),pt(-4,4,-9),pt(-1,5,0)],crush);
    }
    if(gap<2)return;
    // Two unequal folds stretch behind the separating shoulder and hip.
    // Only the slim near edge crosses the silhouette of the outgoing body.
    const sign=front?-1:1,run=gap*(front ? .68 : 1);
    const edge=(x,y)=>pt(-4-run*x,sign*-4,sign*(y-9*spread*x));
    fill(c,ink,[edge(0,2),edge(.18,9),edge(.52,10),edge(1,7),
      edge(.6,6),edge(.9,2),edge(.24,4)],strength*.88);
    fill(c,pearl,[edge(.06,4),edge(.2,8),edge(.52,9),edge(.94,7),
      edge(.52,6),edge(.29,5)],strength);
    fill(c,ivory,[edge(.04,8),edge(.19,11),edge(.72,12),edge(.28,10)],strength);
  }

  // Short, angular creases break out of the actual contact. Keep the
  // direction of the blow but place the compression on the victim, including
  // on the camera-side flank. A moving victim never drags a previous hit.
  function impact(c,w,t,front,h,actor){
    const [zone,part,,level,slope,weight]=w.cuts[h.group];
    // The lead hand passes from its high guard down to the ribs.
    const height=level+(h.group===1?max(0,zone.at-h.at):0);
    const age=t-h.at,heavy=h.group===zones.length,life=heavy?15:9;
    if(age<0||age>=life)return;
    if(heavy)releaseFold(c,w,front,h,actor,age,height);
    const u=age/life,fade=1-u*u,travel=out(u);
    const mark=A.projected({x:h.x,y:h.y,z:h.z??0});
    const o=w.at({x:mark.x,y:mark.y-mark.z},heavy?-2:-4,0,height);
    const side=w.dx<0?-1:1;
    const plane=(front?1:-1)*side;
    const mass=weight*(heavy ? .96 : .78)/Math.hypot(1,slope);
    const pt=(f,b,z)=>w.at(o,(f-slope*z)*mass,b*plane*mass,(z+slope*f)*mass);

    // Compress the glove against the near edge of the target. At an oblique
    // view the contacting flank can project above or below the moving hand.
    if(front && age<4){
      const hand=w.joints(h.at)[part],x=o.x-hand.x,y=o.y-hand.y;
      const k=weight/max(1,Math.hypot(x,y));
      const seam=(v,d)=>{
        const p=mix(hand,o,v);
        return {x:p.x-y*d*k,y:p.y+x*d*k};
      };
      const gain=1-age/4;
      fill(c,ink,[seam(.04,0),seam(.65,-3),seam(1,-2),seam(1,3),seam(.8,2.8)],.86*gain);
      fill(c,ivory,[seam(.07,0),seam(.79,-1.9),seam(1,0),seam(.82,2.3)],gain);
    }
    if(!front && age<4){
      const k=1-age/4;
      fill(c,ink,[pt(-5,0,0),pt(0,3,9),pt(5,2,4),pt(13,3,2),pt(5,3,-6),pt(0,0,-9)],k);
      fill(c,ivory,[pt(-4,1,0),pt(1,1,7),pt(3,2,3),pt(13,2,2),pt(4,2,-4),pt(1,0,-6)],k);
    }
    // The upper chip shears first, the lower one stays attached for the
    // compression. Travel lies in the blow's own plane, including depth.
    for(const sign of [-1,1]){
      const long=sign===(h.group===1||h.group===4?-1:1);
      const d=out((age-(long?0:1))/(life-1)),z=sign*(long?1:.69);
      const chip=(f,b,a)=>pt(f+travel*11,b+d*4,z*(a+9*d));
      const edge=(long?17:12)*(1-u);
      if(front){
        fill(c,ink,[chip(-3,0,1),chip(1,3,9),chip(5+edge,4,14),chip(6,2,7),chip(3,1,2)],.91*fade);
        fill(c,ivory,[chip(-2,0,1),chip(2,3,8),chip(5+edge,4,14),chip(5,2,6)],fade);
        if(long)fill(c,pearl,[chip(-1,2,6),chip(1,3,12),chip(4,3,14),chip(2,3,10)],.93*fade);
      }else{
        fill(c,slate,[chip(0,0,3),chip(5,2,13),chip(10,4,12),chip(16,3,9),chip(7,1,7)],.87*fade);
        fill(c,pearl,[chip(3,2,6),chip(7,3,12),chip(13,4,13)],fade);
        if(heavy)fill(c,ivory,[chip(4,3,12),chip(7,4,17),chip(13,3,19),chip(8,2,15)],fade);
      }
    }
    if(heavy && front && age<9){
      const d=travel*18;
      // A dark notch in the high-contrast planes lets the striking limb
      // read clearly through the engine's standard white contact flash.
      fill(c,ink,[pt(-2,0,0),pt(5+d,1,4),pt(17+d,2,4),pt(8+d,0,1),
        pt(16+d,1,-3),pt(5+d,0,-4)],.95*(1-age/9));
      fill(c,ivory,[pt(1+d,1,2),pt(11+d,3,6),pt(29+d,4,5),pt(12+d,3,4)],1-age/9);
      fill(c,pearl,[pt(3+d,3,-2),pt(9+d,5,-5),pt(23+d,7,-5)],1-age/9);
    }
  }

  const steps=scores.map(({low,stepKick,snap,thrust})=>[
    [45,'lf',1,.5],[64,low?'lf':'rf',-1,.61],[79,'rf',-1,1],[95,'lf',1,.89],
    [105,stepKick?'lf':'rf',stepKick?-1:1,.79],[126,snap?'rf':'lf',snap?-1:1,.94],
    [139,'rf',1,.93],[thrust?158:160,'rf',1,.71],[thrust?164:160,thrust?'rf':'lf',-1,1.38]
  ]);
  function draw(c,p,s,front,on){
    const q=s.sequence,{t}=q;
    if(t<23||t>=end)return;
    const w=scene(p,q);
    if(on('vault-cross'))exposure(c,w,t,front,openingCut);
    if(t<join||q.live&&!q.committed)return;
    for(let i=1;i<w.cuts.length;i++){
      const cut=w.cuts[i];
      const layer=i===zones.length?'vault-drive':i===6?'vault-lift':
        cut[1].endsWith('f')?'vault-heel':'vault-cross';
      if(on(layer))exposure(c,w,t,front,cut);
    }
    if(on('vault-plant'))for(const [at,part,dir,scale] of w.steps){
      if(t>=at&&t<at+18)scrape(c,w,t-at,w.joints(at)[part],front,dir,scale);
    }
    if(t<contact)return;
    // By touchdown the player can already be attacking elsewhere. Keep
    // this small skid on the real recipient, including collisions with
    // scenery. Interrupting its recoil with another move cancels the skid.
    if(t>=finish+zones.at(-1).response.hang){
      if(!on('vault-land'))return;
      const last=zones.at(-1);
      for(const target of s.targets){
        const hit=q.live?q.hits?.find(h=>h.group===last.group&&h.targetId===target.id):last;
        if(!hit)continue;
        const age=t-hit.at,skid=age-last.response.hang;
        if(skid<0||skid>=16||target.z>0)continue;
        if(q.live&&(target.reaction?.age!==age||target.reaction.push!==last.response.push))continue;
        scrape(c,w,skid,target,front,1,.83);
      }
      return;
    }
    if(q.live){
      for(const h of q.hits??[]){
        if(!on(h.group===zones.length?'vault-finish':'vault-break'))continue;
        const actor=s.targets.find(a=>a.id===h.targetId);
        if(actor)impact(c,w,t,front,h,actor);
      }
    }else{
      // The scripted hit is local to this rehearsal frame. Keep the cut
      // fixed to its point of contact while the dummy flies away.
      const dummy=s.targets[0],h=dummy?.vaultHit;
      if(h && on(h.group===zones.length?'vault-finish':'vault-break'))
        impact(c,w,t,front,h,dummy);
    }
  }

  arts.vault={
    id:'vault',source:'Arena/samples/vault.js',kind:'combo',tier:3,element:'E-08',
    title:'错步连环击',ready:1798393090989,plan,study,poses:variantPoses[0],react,variantPoses,
    idea:'横冲接右直拳，按跳跃错步追击。腾空追蹬，或低踢后跃起砸拳。落地抢进，左侧摆拳或弹踢刚收，右拳便从下方挑起对手。再跨一大步，以左重拳或正蹬送走整排敌人。',
    scale:'K3 · 五拳两踢，共七击，四种步法。第五、六击一气呵成，第七击蓄力打远。追击沿出手方向打到底，中途不能转向。',
    poseNote:'落地屈膝，左脚撑稳，右脚抢进，右拳随腰胯上挑。重心压到前脚，再送左肩或提左膝。',
    inputSources:[
      {key:1,branch:'rush',detail:'横冲逼近，右脚抢位。'},
      {key:2,branch:'punch',detail:'右拳直进，不追击就收拳回防。'},
      {key:3,branch:'jump',detail:'错步起跳接七击，最后以左重拳或正蹬打飞对手。'}
    ],
    layers:[
      {id:'vault-cross',name:'连拳掠影',at:63},
      {id:'vault-heel',name:'追踢掠影',at:84},
      {id:'vault-plant',name:'蹬地碎尘',at:82},
      {id:'vault-break',name:'拳脚着力',at:107},
      {id:'vault-lift',name:'跟步挑拳',at:139},
      {id:'vault-drive',name:'拳脚追身',at:164},
      {id:'vault-finish',name:'收势重击',at:168},
      {id:'vault-land',name:'摔落擦地',at:205}
    ],
    draw
  };
})();
