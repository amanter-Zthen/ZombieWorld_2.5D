// Local mannequin experiment. Timing, route gates and effects have no campaign authority.
(() => {
  'use strict';
  const A = globalThis.Arena = globalThis.Arena || {};
  if (!Array.isArray(A.tags)) throw new Error('Load Arena/content/tags.js before Arena/samples/catalog.js');

  // Baseline for the bundled practice set. Sessions copy mutable slot and weight data.
  const policy = {
    slots:['dash','attack','jump'],
    weights:{rush:55,slide:45,punch:40,kick:35,sweep:25,jump:100,spray:100,gust:100,bolt:100,blaze:0,wheel:0},
    window:72, cooldown:0, queueLimit:5, historyLimit:24, blend:5,
    stepSpeed:1.5, returnDelay:144, elementCap:2, seed:7, Hz:120
  };

  const abilities = [
    {id:'dash',   name:'位移', storyId:'BP-DASH', kind:'body',    outcomes:['rush','slide']},
    {id:'attack', name:'攻击', storyId:'BP-ATK',  kind:'body',    outcomes:['punch','kick','sweep']},
    {id:'jump',   name:'跳跃', storyId:'BP-JUMP', kind:'body',    outcomes:['jump']},
    {id:'fire',   name:'火焰', storyId:'E-04',    kind:'element', outcomes:['spray','blaze','wheel']},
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

  // Phase 0..1 is preparation, 1..2 is extension, 2..3 is release in MannequinPoses.
  // All offsets are in the existing rig's local [across, along, up] coordinates.
  const accents = {
    'visual.drive': [
      {at:.6, lean:.22, turn:.3, rh:[0,-4,-5]},
      {at:1.14, lean:.17, turn:-.22, rh:[0,3,-4], lh:[-2,-6,1], rf:[0,-3,2]},
      {at:2, lean:.23, rh:[0,2,-6]}
    ],
    'visual.ram': [
      {at:.8, lean:.25, rh:[2,6,5], lh:[-1,7,3]},
      {at:1.2, lean:.23, turn:-.18, rf:[0,4,5], lf:[0,-5,5]},
      {at:2, lean:.12, rf:[0,3,2]}
    ],
    'visual.breakthrough': [
      {at:.32, turn:.3, rh:[2,2,1], lh:[-2,3,-5]},
      {at:1.1, lean:.13, rh:[-4,4,0], lh:[4,4,0], rf:[0,-5,1]}
    ],
    'visual.spray': [
      {at:.6, turn:-.2, rh:[-3,5,-3], lh:[1,-3,-4]},
      {at:1.15, lean:-.15, turn:.5, rh:[0,-7,-6], lh:[3,14,-1]},
      {at:2, lean:-.15, turn:.45, rh:[0,-5,-5], lh:[3,13,-1]}
    ],
    'visual.wall': [
      {at:.5, lean:.27, turn:-.6, rh:[0,7,-10], lh:[0,-5,-10]},
      {at:1.12, lean:-.54, turn:.76, rh:[14,-25,7], lh:[-11,-2,14]},
      {at:2, lean:-.34, turn:.6, rh:[14,-21,1], lh:[-9,3,6]}
    ],
    'visual.wing': [
      {at:.84, lean:.22, turn:.45, rh:[3,5,-7]},
      {at:1.4, turn:.2, rh:[13,-9,9], lh:[-6,11,10]},
      {at:2, turn:-.62, rh:[0,13,5], lh:[-7,0,5]}
    ],
    'visual.ember': [
      {at:.8, lean:.26, rh:[1,1,-12], lh:[1,4,3]},
      {at:1.22, rh:[0,5,-6], turn:-.24},
      {at:1.82, rh:[2,0,10], turn:.31, lf:[0,4,3]}
    ],
    'visual.gust': [
      {at:.72, lean:.05, turn:.18, rh:[3,2,-3], lh:[1,2,0]},
      {at:1.28, lean:-.1, turn:.1, rh:[3,1,-2], lh:[2,5,-3]},
      {at:1.87, turn:-.26, rh:[-6,6,-2], lh:[1,3,-2]}
    ],
    'visual.bolt': [
      {at:.55, lean:-.1, turn:.15, rh:[-3,3,2], lh:[-1,-1,0]},
      {at:1.08, lean:.08, rh:[-2,-5,-5], lh:[1,-3,-2]},
      {at:1.85, lean:.03, rh:[-2,-4,-5], lh:[2,0,1]}
    ],
    'visual.storm': [
      {at:.68, lean:.08, turn:-.3, rh:[-6,5,-4], lh:[1,2,-3]},
      {at:1.12, lean:.2, turn:.12, rh:[-3,-4,-6], lh:[-1,-6,0]},
      {at:1.62, lean:.14, turn:.1, rh:[-3,-4,-5], lh:[0,-4,1]},
      {at:2, lean:.06, rh:[-2,-6,-4], lh:[1,2,1]}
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
    visual('visual.blaze','灼炎凝剑','sweep','adapted','聚火成剑，横斩后分出三柄背剑。再按火键举剑下劈，余剑齐发。',strike),
    visual('visual.wheel','赤焰凝轮','sweep','adapted','回吸火焰，抬臂凝成高速旋转的火轮，朝前方落点斜砸。',strike),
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
      '站定后随呼吸轻微起伏。','确认双脚着地和呼吸循环的接缝。'),
    motion('M-0002','walk','行走','visual.locomotion',clip(36,0,0,0),['bridge.step','bridge.turn','bridge.enter'],
      '沿移动方向迈步，双臂反向摆动。','检查斜向迈步时前后脚遮挡与滑步。'),
    motion('M-0003','turn','转身','visual.locomotion',clip(18,0,0,0),['bridge.turn','bridge.step'],
      '改变朝向，重排四肢的前后关系。','确认换向支点，评估是否补画转身姿态。'),
    motion('M-0004','rush','横冲','visual.rush',clip(32,4,16,14,'rush',78),ground,
      '沉肩向前突进，撞开沿途目标。','检查触肩时的重心与转向后的轮廓。'),
    motion('M-0005','slide','下铲','visual.slide',clip(38,5,20,16,'slide',88),ground,
      '压低身体滑行，以双脚铲开前方目标。','检查贴地腿形与起身接招。'),
    motion('M-0006','punch','直拳','visual.punch',clip(24,5,6,14,'lunge',8),ground,
      '向正前方快速出拳。','检查拳峰伸展和收手时机。'),
    motion('M-0007','kick','正踢','visual.kick',clip(31,8,8,18,'lunge',11),ground,
      '提膝前蹬，把近身目标踢开。','检查支撑脚、膝盖和出脚方向。'),
    motion('M-0008','sweep','横扫','visual.sweep',clip(38,9,14,23,'lunge',9),ground,
      '转身挥臂，扫开前方一片目标。','确认手臂越过躯干时的遮挡顺序。'),
    motion('M-0009','jump','跳跃','visual.jump',clip(108,5,90,13,'even',102,51),airborne,
      '原地跃起，按住方向可向该方向跳跃。','检查起跳、最高点和着地缓冲。'),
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
      '训练试招。用一道窄电刺追击刚被回风击中的一个目标。','检查回风收势与追刺起手的衔接。'),
    motion('M-0025','blaze','灼炎斩','visual.blaze',clip(96,41,12,88),ground,
      '横斩分三剑，五秒内普攻命中引剑。追剑附六秒灼烧，每层每秒 5 点，最多两层。再按火键下劈，向命中目标齐发一、二、三剑时，立即按 100%、125%、150% 结算其剩余灼烧，余时减半。零剑只下劈，齐射只造成直接剑伤。',
      '比较零至三把余剑。只有获配齐射的目标结算旧灼烧，飞行中的普通追剑独立命中。'),
    motion('M-0026','wheel','赤焰坠轮','visual.wheel',clip(132,83,1,112),ground,
      '起手吸附周围目标，将高速旋转的火轮举至头顶，斜砸落区。落地重击 50 点并震退敌人，留下三秒火场。圈内每半秒 5 点，出圈即停，重叠火场只计一份。',
      '检查起手吸附、上举扩轮、落地震退、三秒火场和进出边缘时的伤害。')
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
    outcome('storm','branch.storm','motion.storm',contact('lane',118,7,11,0,0,4),'#a5efff',['wind','thunder']),
    // End-of-step ages match the preview. All combat parameters travel in the tape signature.
    outcome('blaze','branch.blaze','motion.blaze',{
      ...contact('arc',95,40,4,0,0,3), tier:2, mastery:30,
      cuts:[{start:42,end:53,damage:18},{start:38,end:49,damage:24}],
      recast:{duration:78,wind:37,active:12,cancel:64,buffer:12,ground:54,multipliers:[0,1,1.25,1.5]},
      swords:{count:3,life:600,flight:42,damage:12,trainingHp:1000},
      burn:{life:720,period:120,damage:5,limit:2}
    },'#ff702b',['fire']),
    outcome('wheel','branch.wheel','motion.wheel',{
      ...contact('disc',55,0,28,14,30,8),tier:3,mastery:60,
      range:85,radius:36,release:64,damage:50,maxHeight:16,
      pull:{reach:145,speed:2.25,rest:18},
      field:{life:360,period:60,damage:5}
    },'#ff702b',['fire'])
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
