// Local mannequin experiment. Timing, route gates and effects have no campaign authority.
(() => {
  'use strict';
  const A = globalThis.Arena = globalThis.Arena || {};
  if (!Array.isArray(A.tags)) throw new Error('Load Arena/content/tags.js before Arena/samples/catalog.js');

  // Baseline for the bundled practice set. Sessions copy mutable slot and weight data.
  const policy = {
    slots:['dash','attack','jump'],
    weights:{rush:55,slide:45,punch:40,kick:35,sweep:25,jump:100,spray:100,gust:100,bolt:100},
    window:72, cooldown:0, queueLimit:5, historyLimit:24, blend:5,
    stepSpeed:1.5, returnDelay:144, elementCap:2, seed:7, Hz:120
  };

  // The native input owns assistance. A pose, a hit shape or an elemental
  // move borrowing the same strike does not inherit locomotion. Use the
  // same acquisition envelope for every roll, measured in body spacings.
  const meleeApproach=Object.freeze({mode:'pursuit',extraBodies:1,stopBodies:1.65,
    halfAngle:48,neutralHalfAngle:52,lateralCost:.25,crowdLateralRadii:.5,marginRadii:.125});
  const abilities = [
    {id:'dash',   name:'位移', storyId:'BP-DASH', kind:'body',    outcomes:['rush','slide']},
    {id:'attack', name:'攻击', storyId:'BP-ATK',  kind:'body',    outcomes:['punch','kick','sweep'],approach:meleeApproach},
    {id:'jump',   name:'跳跃', storyId:'BP-JUMP', kind:'body',    outcomes:['jump']},
    {id:'fire',   name:'火焰', storyId:'E-04',    kind:'element', outcomes:['spray']},
    {id:'wind',   name:'风系', storyId:'E-06',    kind:'element', outcomes:['gust']},
    {id:'thunder',name:'雷系', storyId:'E-07',    kind:'element', outcomes:['bolt']}
  ];

  // Bridges describe shared presentation work. Each motion references only the
  // relevant joins. The simulation owns when a transition may actually occur.
  const bridges = [
    {id:'bridge.step',    name:'起步与停步', description:'站立和行走之间改变步幅与摆臂。'},
    {id:'bridge.turn',    name:'换向承重', description:'转向时交换近侧与远侧肢体的遮挡顺序。'},
    {id:'bridge.enter',   name:'进入起手', description:'从当前支撑姿态过渡到招式的预备姿态。'},
    {id:'bridge.cancel',  name:'接招过渡', description:'在允许衔接时，从上一招的当前姿态切入下一招。'},
    {id:'bridge.return',  name:'收招归位', description:'撤回发力肢体，恢复站立或行走。'},
    {id:'bridge.takeoff', name:'蹬地离地', description:'从地面支撑过渡到腾空。'},
    {id:'bridge.land',    name:'落地缓冲', description:'脚底重新接地，屈膝吸收落势。'},
    {id:'bridge.impact',  name:'受力后仰', description:'目标由静止转入受击姿态。'},
    {id:'bridge.drop',    name:'浮空下落', description:'目标离地后转入下落，保持受力方向。'},
    {id:'bridge.reset',   name:'受击复位', description:'目标落地或停止后仰，回到直立姿态。'}
  ];

  // Phase 0..1 winds up, 1..2 strikes, 2..3 recovers. These fitted samples
  // use the 21 channels in Kinetics/poses.js. The last optional pair of feet
  // follows an airborne take. Other casts inherit their base's flight legs.
  function cast(at, pelvis, angles, rh, lh, rf = [4,-4.4,1], lf = [-4,4.4,1], airFeet) {
    const [pitch, roll, yaw, hips, look = -.65, lift = 0] = angles;
    return {at,body:[...pelvis,pitch,roll,yaw,hips,look,lift,...rh,...lh,...rf,...lf],airFeet};
  }
  const rest = at => cast(at,[0,0,18],[.105,.02,.30,.22],[7.7,-2.2,14.6],[-7.7,2.7,14]);
  const accents = {
    // UAL2 Slide_Start 3–7 and Slide_Exit 7–12 under Melee_Hook 6–14.
    // Stay over a skimming lead heel for the full slide. Recover rear foot first.
    'visual.drive': [
      rest(0),
      cast(.31,[.6,-.8,14.5],[.42,.03,.14,.12],[7,10,17],[-7,2,17],[4,-5,1],[-4,6,1.6]),
      cast(.65,[.2,1,12.4],[.5,0,-.24,.02],[5,16,17.5],[-8,1,17.5],[4,-8,2],[-4,10,2.2]),
      cast(1,[-.5,3.7,11.1],[.63,-.14,-.76,-.22,-1],[1.5,25.5,18.8],[-9,-1,18],[4,-10,2.7],[-4,14,1.4]),
      cast(1.2,[-.6,4.2,10.3],[.69,-.16,-.86,-.25,-1.4],[.8,28,18.4],[-9,-4,19],[4,-11,2.8],[-4,15,1.3]),
      cast(1.7,[-.6,3.5,10.8],[.62,-.12,-.78,-.21,-1.2],[1.1,26.6,18.7],[-9,-3,18],[4,-10,2.5],[-4,14.5,1.3]),
      cast(2,[-.8,2.8,11.6],[.54,-.09,-.61,-.14,-1],[2,24,19],[-8,0,18],[4,-8.5,2.9],[-4,12,1.1]),
      cast(2.26,[-1,1.7,13.6],[.43,-.03,-.32,0],[4,15,21],[-7,5,20],[4,-4.4,1],[-4,9,1]),
      cast(2.55,[0,.4,16],[.18,.05,.1,.18],[6,6,23],[-5,7,22],[4,-4.4,1],[-4,5.7,2.2]),
      rest(3)
    ],
    // NinjaJump_Start 3–9 tuck into the leading shoulder of a mirrored
    // Sword_Dash_RM 8–33. Let the lead knee open before the landing squash.
    'visual.ram': [
      rest(0),
      cast(.45,[.8,-.5,17.8],[.3,-.06,-.26,.13],[10,-.8,21],[-9,3,24],[4,-5,1],[-4,5,1],[3,-3,9,-3,1,13]),
      cast(1,[.3,2.7,16.6],[.70,-.18,-.87,-.16,-3],[6,7,17],[-10,-3,23],[4,-9,3],[-4,9,1],[3,-6,13,-3,1,13]),
      cast(1.24,[.3,4,15.6],[.98,-.23,-1.12,-.28,-5,.5],[5,10,14],[-10,-6,23],[4,-11,3],[-4,11,1],[3,-10,13,-3,-3,9]),
      cast(1.55,[.2,3.8,15.7],[.93,-.2,-1.09,-.3,-4.7,.5],[5,10,14],[-11,-6,22],[4,-11,3],[-4,11,1],[3,-12,11,-3,-4,8]),
      cast(1.8,[-.2,3.4,15.9],[.82,-.16,-1,-.24,-3.8],[4.5,10,15],[-11,-5,22],[4,-10,2.6],[-4,10,1],[3,-11,8,-3,4,4]),
      cast(2,[-.6,2.7,16.2],[.61,-.12,-.88,-.13,-2.4],[2,12,16],[-10,-3,21],[4,-8,2],[-4,8,1],[4,-8,3,-4,8,1]),
      cast(2.22,[-.85,1.2,15.8],[.44,-.05,-.56,.04,-1.4],[4,10,17],[-9,0,20],[4,-6.6,2.6],[-4,7,1]),
      cast(2.52,[-.3,-.5,16.2],[.28,.02,-.05,.17],[6,4,18],[-7,5,19],[4,-4.4,1],[-4,5.5,1.7]),
      rest(3)
    ],
    // NinjaJump_Start 0–9 / Land 0–20. The vault carries a paired
    // OverhandThrow 5–13, with both palms down on the first live tick.
    'visual.breakthrough': [
      rest(0),
      cast(.10,[.3,1.1,15.8],[.49,.05,-.26,.05,-1.8],[10,.5,18],[-9,1,20],[4,-5,1],[-4,5,1],[3.6,-5,5,-4,1,8]),
      cast(.24,[.8,-1,18],[.12,-.05,.27,.3],[13,-8,27],[-13,-3,25],[4,-5,1],[-4,5,1],[3.2,-2,11,-3.3,0,14]),
      cast(.40,[.8,-.6,18.2],[-.14,-.08,.27,.31],[12,-7,36],[-12,-3,34],[4,-5,1],[-4,5,1],[3.3,-1,13,-3.1,.5,15]),
      cast(.55,[.4,.2,18],[-.02,-.07,.16,.24],[7,2,42],[-8,3,41],[5,-5,1],[-5,5,1],[3.6,-2,12,-3.5,1,14]),
      cast(.74,[.1,1.9,16.5],[.39,-.03,.02,.14,-1],[6,16,35],[-7,15,34],[5,-5,1],[-5,5,1],[4,-4,9,-4,2,10]),
      cast(.89,[0,2.3,13.4],[.78,.04,-.06,.08,-1.3,.5],[6,21,16],[-7,20,17],[6,-5,1],[-6,4,1],[5.5,-5,4.5,-5,3,5]),
      cast(1,[0,1.1,10.3],[1,.08,-.07,.09,-1,1],[7,17.5,2.6],[-7.5,16.8,2.6],[6,-5,1],[-6,4,1],[6,-5,1,-6,4,1]),
      cast(1.38,[.2,.1,9.4],[1.02,.06,-.03,.1,-1,1],[7.2,17.3,2.6],[-7.5,16.6,2.6],[6,-5,1],[-6,4,1]),
      cast(2,[.2,-1,10.5],[.90,.1,.08,.14,-1,1],[8,15,3],[-7.5,14,3],[6,-5,1],[-6,4,1]),
      cast(2.3,[0,-2.1,12.7],[.65,.14,.26,.21,-1],[10,6,11],[-7,9,10],[6,-5,1],[-6,4,1]),
      cast(2.62,[0,-1.2,16.1],[.35,.09,.32,.23],[9,0,15],[-7,6,14],[4.2,-4.5,1.8],[-5,4,1]),
      rest(3)
    ],
    // Mirror the lead arm of Spell_Simple_Enter / Shoot / Exit. Keep the
    // elbow spring and the rear counterweight while aiming at the jet core.
    'visual.spray': [
      rest(0),
      cast(.38,[.5,-.4,17.4],[.12,-.03,-.06,.13],[8,6,17],[-8,-1,16]),
      cast(.72,[.6,.6,16.9],[.15,-.06,-.61,-.08],[5,13,20],[-7,-5,17]),
      cast(1,[.5,1,16.6],[.18,-.07,-.94,-.24],[1.3,17.5,20.7],[-5.8,-8.2,17]),
      cast(1.13,[.5,1.2,16.6],[.18,-.07,-1.04,-.28],[.8,19,20.7],[-5.3,-8.6,17]),
      cast(1.38,[.7,.6,16.4],[.17,-.05,-.82,-.28],[1.1,17.7,20.4],[-6,-8.3,16.5]),
      cast(1.76,[.6,1,16.5],[.19,-.07,-.96,-.28],[.9,18.7,20.6],[-5.5,-7.7,16.7]),
      cast(2,[.5,1,16.6],[.17,-.06,-.93,-.25],[1,18.3,20.5],[-5.6,-8.1,17]),
      cast(2.34,[.4,.8,17],[.14,-.04,-.65,-.1],[4,15.5,18],[-6.5,-5.7,16.2]),
      cast(2.65,[.2,.1,17.7],[.12,0,-.1,.11],[7.7,6,15],[-7.2,-.5,15]),
      rest(3)
    ],
    // OverhandThrow 3–11 opens the chest and unwinds through a low gather.
    // Keep the release radial. One palm rises as the other sweeps behind.
    'visual.wall': [
      rest(0),
      cast(.4,[.8,-.9,15.9],[.29,.1,.65,.33],[9,-1,17],[-7,9,22]),
      cast(.76,[1.2,-1.4,13.8],[.43,.08,.92,.44],[5,4,13],[-3,11,16]),
      cast(1,[.5,-.4,13.1],[.4,-.06,.43,.28],[3,12,15],[-4,11,16]),
      cast(1.16,[-.3,.5,15.5],[.15,-.17,-.22,.06],[12,13,23],[-13,7,25],[4.5,-4,1.7]),
      cast(1.38,[-.6,1,17.3],[-.11,-.15,-.63,-.17],[17,10,28],[-18,-6,31],[5,-4,2]),
      cast(1.7,[-.5,.8,17.1],[-.18,-.08,-.84,-.27],[16,10,32],[-16,-10,28],[5,-4,1.8]),
      cast(2,[-.4,.5,16.7],[-.08,-.04,-.72,-.2],[17,9,30],[-17,-9,25],[4.5,-4,1.5]),
      cast(2.42,[0,-.2,16.2],[.18,.04,-.14,.04],[15,5,20],[-14,-2,17]),
      rest(3)
    ],
    // OverhandThrow 3–9 on both arms, starting folded across the chest.
    // Open the wings, then send both hands forward as the wave travels.
    'visual.wing': [
      rest(0),
      cast(.44,[.3,-.4,16.4],[.15,.05,.48,.29],[7,5,22],[-6,9,24]),
      cast(.83,[.6,-1.3,14.9],[.31,.06,.15,.16],[-3,9,27],[3,9,21]),
      cast(1,[.4,-.7,15.1],[.25,.03,-.09,.11],[2,11,29],[-2,12,22]),
      cast(1.18,[-.1,.2,16.3],[.08,-.07,-.26,.06],[13,14,32],[-14,5,25]),
      cast(1.43,[-.4,.7,17.3],[-.06,-.08,-.5,-.07],[15.5,13,34],[-16,-11,28]),
      cast(1.62,[-.5,1.3,16.7],[.05,-.02,-.36,.03],[16.7,13,32],[-18,-5,28]),
      cast(1.89,[-.6,2,15.9],[.30,.06,-.12,.09],[11,19,25],[-12,17,23],[4.5,-4.1,1.8]),
      cast(2,[-.6,2.1,15.7],[.34,.07,-.1,.11],[9,20,23],[-10,18.5,21],[4.5,-4.1,1.8]),
      cast(2.38,[-.2,.9,16.2],[.27,.03,.03,.19],[11,12,17],[-10,11,16]),
      rest(3)
    ],
    // Reverse the hook's sweep to follow the existing left-to-right fire arc.
    // Pass the lead foot, take weight, then collect the rear over 17 U of travel.
    'visual.ember': [
      rest(0),
      cast(.39,[.5,-.8,16.1],[.06,.07,.04,.2],[5,4,24],[-6,5.5,24]),
      cast(.73,[1,-1.2,14.6],[.24,.03,-.59,-.14],[-3,7,19],[-10,-2,25],[4,-4.4,1],[-4.4,5,1.5]),
      cast(1,[.5,-.6,14.2],[.37,-.06,-1.05,-.44],[-10,9,15],[-11,-3,19],[4,-4.4,1],[-5,7.5,2.4]),
      cast(1.2,[-.5,.9,13.6],[.46,-.14,-.84,-.35],[-7,18,16],[-11,-4,17],[4,-6.2,1],[-5,13.8,3.5]),
      cast(1.45,[-1.1,2.8,12.9],[.48,-.06,-.36,-.1],[5,22,20],[-12,-3,17],[4,-11.7,1.3],[-5,14.2,1]),
      cast(1.65,[-1.2,2.7,13.7],[.32,.08,.26,.16],[15.5,15.5,24],[-11,3,18],[4,-10.4,4],[-5,9.1,1]),
      cast(1.84,[-.7,1.2,15.1],[.14,.13,.71,.32],[20,6,28],[-7,9,21],[4,-6.2,2.3],[-5,5.6,1]),
      cast(2,[-.4,.3,15.9],[.07,.1,.84,.36],[17,-3,28],[-4,11,23],[4,-4.4,1],[-5,4.4,1]),
      cast(2.35,[.1,-.5,16.5],[.12,.05,.56,.28],[12,-4,21],[-5,8,22],[4,-4.4,1],[-4.6,4.4,1.5]),
      rest(3)
    ],
    // Smaller overhand release. Open at the elbow, flick past the centre
    // during the first six active ticks, then let the wrist trail the elbow.
    'visual.gust': [
      rest(0),
      cast(.50,[.6,-.7,17],[.08,.07,.63,.36],[10,-4,25],[-4,9,24]),
      cast(.8,[.6,-.4,16.2],[-.04,.02,.54,.34],[9,3,32],[-6,10,22]),
      cast(1,[.2,.4,16],[.18,-.09,-.1,.12],[6,13,30],[-10,4,20]),
      cast(1.19,[-.5,1.2,15.7],[.32,-.15,-.55,-.07],[-1,21,22],[-10,-3,22],[4.6,-4.2,1.7]),
      cast(1.37,[-.6,1.3,15.8],[.29,-.14,-.74,-.14],[-6,18,17],[-9,-5,24],[4.8,-4,1.9]),
      cast(1.64,[-.3,.9,16.3],[.21,-.05,-.39,.03],[3,13,16],[-9,-1,22],[4.4,-4.3,1.4]),
      cast(2,[.3,0,17],[.08,.05,.23,.21],[12,4,19],[-6,6,21]),
      cast(2.4,[.1,-.4,17.5],[.07,.05,.48,.29],[10,-2,19],[-6,6,18]),
      rest(3)
    ],
    // Mirrored Punch_Jab 4–20. Fixed feet, high guard, straight withdrawal.
    'visual.bolt': [
      rest(0),
      cast(.42,[.4,-.7,17.1],[.02,.04,.24,.22],[6,5,25],[-5,7,27]),
      cast(.74,[.4,0,17.2],[.01,-.01,-.31,.08],[4,12,24],[-6,5,28]),
      cast(1,[.3,.9,17.3],[.07,-.05,-.89,-.18],[1,19.8,21.8],[-7,1,27]),
      cast(1.19,[.2,1.1,17.4],[.07,-.06,-1.02,-.23],[.7,20.6,21.5],[-7,0,27]),
      cast(1.75,[.2,.7,17.3],[.06,-.05,-.92,-.19],[.9,20,21.5],[-7,1,27]),
      cast(2,[.2,.6,17.2],[.05,-.04,-.82,-.16],[1.2,19.4,21.8],[-6.8,2,27]),
      cast(2.21,[.4,-.4,17.1],[.02,.02,-.17,.09],[4,10,25],[-5,6,27]),
      cast(2.45,[.4,-.8,17.2],[.02,.05,.27,.2],[6,3,26],[-5,7,27]),
      rest(3)
    ],
    // Punch_Cross 5–26, entered from the gust. The rear heel turns
    // under a lower centre and an opposing arm, then settles after the hand.
    'visual.storm': [
      rest(0),
      cast(.37,[1,-1.2,15.8],[.24,.13,.55,.4],[9,2,21],[-6,6,24]),
      cast(.66,[.5,.2,14.6],[.34,.04,.04,.12],[6,10.5,20],[-7,6.5,22],[4.6,-4.4,1.4]),
      cast(1,[-.8,2,14.4],[.44,-.16,-.66,-.17],[1,19.8,21.5],[-10,1,21],[5.5,-4,2.5]),
      cast(1.27,[-1,2.8,14.2],[.48,-.21,-.82,-.25],[.5,21,21.4],[-10,-4,21],[5.8,-3.9,2.8]),
      cast(1.72,[-.9,2.4,14.6],[.41,-.15,-.73,-.2],[.8,20.4,21.5],[-10,-3,21],[5.6,-4,2.5]),
      cast(2,[-.7,2,14.9],[.35,-.11,-.59,-.13],[1.2,19.7,21.3],[-9,-1,21],[5,-4.2,2]),
      cast(2.28,[-.3,1,15.3],[.29,-.04,-.24,.04],[4,12,19],[-7,5,24],[4.5,-4.3,1.5]),
      cast(2.55,[.1,-.2,16.6],[.13,.04,.21,.18],[7,3,21],[-5,8,24]),
      rest(3)
    ]
  };

  // A visual is a rendering binding. Several roles can share the same binding,
  // and several bindings can sample one source pose with different offsets.
  const rig = 'Kinetics/poses.js';
  // Joint offsets and strike overlays are independent inputs to core/view.js.
  // Environmental cues such as landing dust are separate from strike overlays.
  const strike = {fx:true}, offsetStrike = {fx:true, offset:true};
  function visual(id, name, poseId, source, description, {file = rig, offset = false, fx = false} = {}) {
    return {id, name, poseId, source, description, file, offset, fx};
  }
  const visuals = [
    visual('visual.locomotion','素体步态','locomotion','borrowed','根据朝向、步幅与步相计算支撑脚和摆臂。'),
    visual('visual.jump','素体腾空','air','borrowed','按高度与垂直速度混合上升、滞空和下落姿态。'),
    visual('visual.rush','沉肩横冲','rush','borrowed','复用沉肩前倾与腾空冲撞姿态。',strike),
    visual('visual.slide','低身下铲','slide','borrowed','复用后仰、伸腿与空中双腿前送姿态。',strike),
    visual('visual.punch','直拳出手','punch','borrowed','复用转肩出拳与收手姿态。',strike),
    visual('visual.kick','正踢伸展','kick','borrowed','复用提膝、送胯和脚掌前蹬姿态。',strike),
    visual('visual.sweep','转身挥臂','sweep','borrowed','复用双臂随躯干横向扫过的姿态。',strike),
    visual('visual.uppercut','低位挑拳','uppercut','borrowed','复用下沉、捞拳和向上伸展姿态。',strike),
    visual('visual.slam','双拳砸地','slam','borrowed','复用双手过顶、前屈与低位落地姿态。',strike),
    visual('visual.spray','前伸喷焰','punch','adapted','借用直拳手势，调整出手并衔接喷焰。',offsetStrike),
    visual('visual.ram','凌空撞肩','rush','adapted','将横冲的肩部发力用于空中飞撞。',offsetStrike),
    visual('visual.wall','推焰成墙','punch','adapted','借用直拳的前推姿态，配合外扩火墙。',offsetStrike),
    visual('visual.wing','展翼放焰','sweep','adapted','借用横扫展臂，向前释放两翼火浪。',offsetStrike),
    visual('visual.drive','低位突刺','punch','adapted','压低直拳的出手姿态，随滑步前送。',offsetStrike),
    visual('visual.breakthrough','腾跃落震','slam','adapted','借用砸地姿态，调整腾跃与落地冲击的节奏。',offsetStrike),
    visual('visual.ember','挥臂引焰','sweep','adapted','调整横扫的手臂轨迹，火弧随之展开。',offsetStrike),
    visual('visual.gust','挥腕送风','sweep','adapted','缩短横扫的收臂幅度，以手腕带出一道月牙风。',offsetStrike),
    visual('visual.bolt','引雷点刺','punch','adapted','借直拳前伸，指尖向一点放电后收回。',offsetStrike),
    visual('visual.storm','迎风追刺','punch','adapted','转肩压低出手，沿回风命中的方向补出一记电刺。',offsetStrike),
    visual('city-target','街区人偶','target','adapted','以街区靶偶为底，表现后仰、升降和回正。',{file:'Lab/figure.js'})
  ];

  // All timing uses 120 Hz world ticks. Contact is [wind, wind + active).
  // Travel is measured in ground pixels and height is the elevation at the apex.
  // Optional [world tick, pose sample tick] pairs retime the art only. The
  // exported pairs use normalized phases so an artist can swap clip lengths.
  function clip(duration, wind, active, cancel, travel = 'even', distance = 0, height = 0, samples = []) {
    const poseKeys = [[0,0], ...samples.map(([t,p]) => [t / duration,p / duration]), [1,1]];
    return {duration, wind, active, cancel, travel, distance, height, poseKeys};
  }
  const ground = ['bridge.enter','bridge.cancel','bridge.return'];
  const airborne = [...ground,'bridge.takeoff','bridge.land'];
  const descending = [...ground,'bridge.land'];
  // Codes identify permanent production slots. Keep them when translating or
  // reordering roles and reserve retired codes for their original owners.
  function motion(code, role, name, visualId, timing, joins, description, review) {
    const {poseId, source, offset, fx} = visuals.find(v => v.id === visualId);
    // Both renderers project or transform procedural geometry. No mirrored cels
    // are authored. An artist must estimate the future character drawings.
    return {
      id:'motion.' + role, code, role, name, description, ...timing,
      poseId, visualId, source, offset, fx, drawings:null, mirrors:0, bridges:[...joins], review
    };
  }
  const motions = [
    motion('M-0001','idle','待机','visual.locomotion',clip(196,0,0,0),['bridge.step','bridge.turn','bridge.enter'],
      '左脚在前，肩膀放松，手腕稍晚跟上呼吸。','确认双脚着地和呼吸循环的接缝。'),
    motion('M-0002','walk','行走','visual.locomotion',clip(36,0,0,0),['bridge.step','bridge.turn','bridge.enter'],
      '沿移动方向交替承重，全速时自然小跑。','检查摆臂、脚跟离地和斜向踩实的位置。'),
    motion('M-0003','turn','转身','visual.locomotion',clip(18,0,0,0),['bridge.turn','bridge.step'],
      '连续两次折返，脚下换步，肩胯顺势转向。','留意急转时哪只脚接住重心。'),
    motion('M-0004','rush','横冲','visual.rush',clip(32,4,16,14,'rush',78),ground,
      '沉肩向前突进，撞开沿途目标。','检查触肩时的重心与转向后的轮廓。'),
    motion('M-0005','slide','下铲','visual.slide',clip(38,5,20,16,'slide',88),ground,
      '压低身体滑行，以双脚铲开前方目标。','检查贴地腿形与起身接招。'),
    motion('M-0006','punch','直拳','visual.punch',{...clip(24,5,6,14,'lunge',8),support:'left'},ground,
      '向正前方快速出拳。','检查拳峰伸展和收手时机。'),
    motion('M-0007','kick','正踢','visual.kick',{...clip(31,8,8,18,'lunge',11),support:'left'},ground,
      '提膝前蹬，把近身目标踢开。','检查支撑脚、膝盖和出脚方向。'),
    motion('M-0008','sweep','横扫','visual.sweep',{...clip(38,9,14,23,'lunge',9),support:'left'},ground,
      '转身挥臂，扫开前方一片目标。','确认手臂越过躯干时的遮挡顺序。'),
    motion('M-0009','jump','跳跃','visual.jump',clip(108,5,90,13,'even',102,51),airborne,
      '先屈膝蹬地，空中两腿错开，落地后可直接迈步。','检查起跳、最高点和着地缓冲。'),
    motion('M-0010','spray','喷焰','visual.spray',clip(46,8,26,25),ground,
      '掌心向前持续喷出一小束火焰。','检查喷焰期间掌心和火束起点是否贴合。'),
    motion('M-0011','uppercut','上勾气冲','visual.uppercut',clip(52,7,16,39,'rise',25,37),airborne,
      '从低处向上勾拳，带起身前目标。','检查蹬地到腾空的肩肘连贯性。'),
    motion('M-0012','slam','坠地震击','visual.slam',clip(50,15,9,39,'dive',32,35),descending,
      '双拳下砸，落地时震开周围目标。','核对双拳触地与冲击扩散的起点。'),
    motion('M-0013','ram','凌空飞撞','visual.ram',clip(46,5,23,33,'rush',108),descending,
      '借跳跃之势向前飞撞。','检查空中收腿和接地后的重心。'),
    motion('M-0014','wall','旋焰火墙','visual.wall',clip(60,11,28,47),ground,
      '火墙向四周扩散，沿途推开目标。','检查手势与火墙起势的衔接。'),
    motion('M-0015','wing','双翼火浪','visual.wing',clip(56,9,25,43),ground,
      '展臂放出向前推进的双翼火浪。','检查两翼展开时双臂的轮廓。'),
    motion('M-0016','drive','滑步突刺','visual.drive',clip(42,6,17,32,'slide',69,0,[[3,2],[6,6],[23,23],[30,27]]),ground,
      '贴地滑步向前突刺，命中时短暂停顿，轻推目标。','检查滑步时髋部高度与拳尖方向。'),
    motion('M-0017','breakthrough','腾跃震击','visual.breakthrough',clip(62,30,8,52,'vault',65,44,[[17,11],[30,30],[38,38],[47,43]]),airborne,
      '向前腾跃，落地时将脚边目标小幅震起。','确认跃起弧线与双拳落地的分界。'),
    motion('M-0018','ember','焰弧横扫','visual.ember',clip(48,10,19,37,'lunge',17,0,[[6,4],[10,10],[29,29],[38,36]]),ground,
      '挥出一道短火弧，扫过身前近处。','核对手臂末端与火弧轨迹。'),
    motion('M-0019','recoil','受击','city-target',clip(16,0,0,0),['bridge.impact','bridge.drop','bridge.reset'],
      '受击人偶沿来力方向后仰。','评估后仰幅度及脚底支撑。'),
    motion('M-0020','fall','下落','city-target',clip(32,0,0,0),['bridge.drop','bridge.reset'],
      '浮空人偶向地面回落，实际时长随命中效果改变。','检查落点投影和离地高度。'),
    motion('M-0021','recover','复位','city-target',clip(14,0,0,0),['bridge.reset'],
      '受击人偶落地或停止后仰，恢复直立。','检查着地压缩与回正节奏。'),
    // Short-move names come from Story/Sandbox/技能元素与制作提案.md §5.2.
    // The two-key storm is a local exercise only. It grants no F2 unlock.
    motion('M-0022','gust','裂隙回风','visual.gust',clip(40,7,18,20),ground,
      '送出一道短促的月牙风，轻推掠过的目标。','检查挥腕方向与月牙风的前缘。'),
    motion('M-0023','bolt','惊电点刺','visual.bolt',clip(33,6,8,17),ground,
      '指尖向前短促放电，只击中一个目标。','核对指尖和放电起点，检查收腕速度。'),
    motion('M-0024','storm','风雷折击','visual.storm',clip(39,7,9,25,'even',0,0,[[4,3],[7,7],[16,16],[25,22]]),ground,
      '训练试招。用一道窄电刺追击刚被回风击中的一个目标。','检查回风收势与追刺起手的衔接。')
  ];

  // Contact belongs to the gameplay branch, independently of pose reuse.
  // Arc angle and lane width are half-extents. Push and lift are pixels, hang
  // and stop are ticks. A disc acts about the caster in every direction.
  function contact(shape, reach, extent, push, lift, hang, stop) {
    return {
      shape, reach, angle:shape === 'arc' ? extent : 0, width:shape === 'lane' ? extent : 0,
      push, lift, hang, stop
    };
  }
  const mint = '#71f6d1', gold = '#ffda71', flame = '#ff8648';
  function outcome(id, branchId, motionId, hit, tint = mint, elements = []) {
    const {name, description} = motions.find(m => m.id === motionId);
    return {id, branchId, motionId, name, description, hit, tint, elements, fire:elements.includes('fire')};
  }
  const outcomes = [
    outcome('rush','branch.rush','motion.rush',contact('lane',22,12,23,0,0,3)),
    outcome('slide','branch.slide','motion.slide',contact('lane',24,13,18,5,16,3)),
    outcome('punch','branch.punch','motion.punch',contact('lane',30,9,13,0,0,4)),
    outcome('kick','branch.kick','motion.kick',contact('lane',28,11,29,8,20,5)),
    outcome('sweep','branch.sweep','motion.sweep',contact('arc',36,100,20,0,0,4),'#a8d8ff'),
    outcome('jump','branch.jump','motion.jump',null),
    outcome('spray','branch.spray','motion.spray',contact('lane',100,8,6,0,0,1),flame,['fire']),
    outcome('uppercut','branch.uppercut','motion.uppercut',contact('arc',32,56,19,51,50,8),gold),
    outcome('slam','branch.slam','motion.slam',contact('disc',57,0,51,15,27,8),gold),
    outcome('ram','branch.ram','motion.ram',contact('lane',28,16,55,19,30,7),gold),
    outcome('wall','branch.wall','motion.wall',contact('disc',114,0,40,6,16,4),flame,['fire']),
    outcome('wing','branch.wing','motion.wing',contact('lane',143,50,52,10,22,5),flame,['fire']),
    outcome('drive','branch.drive','motion.drive',contact('lane',30,9,12,0,0,3),gold),
    outcome('breakthrough','branch.breakthrough','motion.breakthrough',contact('disc',43,0,14,16,26,4),gold),
    outcome('ember','branch.ember','motion.ember',contact('arc',47,61,10,0,0,3),flame,['fire']),
    outcome('gust','branch.gust','motion.gust',
      {...contact('arc',100,23,8,0,0,2), thickness:17},'#73e9ba',['wind']),
    outcome('bolt','branch.bolt','motion.bolt',contact('lane',108,5,5,0,0,3),'#aebdff',['thunder']),
    outcome('storm','branch.storm','motion.storm',contact('lane',118,7,11,0,0,4),'#a5efff',['wind','thunder'])
  ];

  // Trial-only routes are excluded in growth mode. The remaining gates are
  // independent test inputs. Reaching a tier never grants an element or beat.
  function route(id, path, outcome, trial, gates = {}) {
    const {name, description} = outcomes.find(o => o.id === outcome);
    const elements = [...new Set(path.filter(id => abilities.some(a => a.id === id && a.kind === 'element')))];
    const requirements = {tier:0, awakened:false, story:false, fire:false, proficiency:0, mastery:0, elements, ...gates};
    return {id, name, path, outcome, trial, description, requirements};
  }
  const routes = [
    route('rising',['dash','jump','attack'],'uppercut',true),
    route('falling',['jump','dash','attack'],'slam',true),
    route('flying',['attack','jump','dash'],'ram',true),
    route('vortex',['dash','attack','fire'],'wall',true),
    route('wings',['attack','dash','fire'],'wing',true),
    route('drive',['dash','attack'],'drive',false,{tier:1, awakened:true, story:true}),
    route('breakthrough',['dash','attack'],'breakthrough',false,{tier:2, awakened:true, story:true, proficiency:40}),
    route('ember',['fire','attack'],'ember',false,{tier:2, awakened:true, story:true, fire:true, mastery:30}),
    route('storm',['wind','thunder'],'storm',false,{tier:2, awakened:true, story:true, mastery:30})
  ];

  A.catalog = {policy, abilities, routes, outcomes, motions, tags:A.tags, visuals, accents, bridges};
})();
