// Browsing references, never a progression or eligibility table. See Story/GameSystems/
// 战斗与成长体系.md §§1.2, 3.1, 6.2 and Story/Sandbox/技能元素与制作提案.md §§3.4, 5.2–5.3.
(() => {
  'use strict';
  const A = globalThis.Arena;
  // Proposed names have no command, outcome, slot or gate IDs. Only the runtime
  // catalog can supply a playable move. The ice branch stays inside E-03.
  const disciplines = [
    {id:'body', name:'纯体术', storyId:'E-08', bindings:['BP-DASH','BP-ATK','BP-JUMP']},
    {id:'metal', name:'金', storyId:'E-01', start:'碎铁挑锋', forms:'锋芒 / 振甲 / 飞刃',
      finisher:'孤锋凝刃', finisherTier:3, weapon:'百炼常锋', field:'肃杀剑界'},
    {id:'wood', name:'木', storyId:'E-02', start:'盘根绊击', forms:'鞭藤 / 棘刺 / 孢寄',
      finisher:'枯木缠缚', weapon:'青木鞭镰', field:'息壤林幕'},
    {id:'water', name:'水', storyId:'E-03', start:'断流推掌', forms:'涌浪 / 凝压 / 旋涡',
      finisher:'沧澜卷柱', weapon:'潮纹长戟', field:'沉渊滞域',
      ice:{storyId:'E-03b', start:'凝霜脆击', forms:'寒刃 / 霜锥 / 冰镜',
        finisher:'凛冬冰枪', weapon:'玄冰重戟', field:'霜封绝径'}},
    {id:'fire', name:'火', storyId:'E-04', start:'曳火撞击', forms:'迅斩 / 喷涌 / 印记',
      finisher:'赤焰坠轮', weapon:'恒燃炽剑', field:'余烬灼环'},
    {id:'earth', name:'土石', storyId:'E-05', start:'沉岩崩掌', forms:'岩拳 / 地棘 / 磐垒',
      finisher:'镇地石拳', weapon:'岳甲重锤', field:'厚土沉界'},
    {id:'wind', name:'风', storyId:'E-06', start:'裂隙回风', forms:'风刃 / 旋风 / 疾羽',
      finisher:'裁空双轮', weapon:'无形风刃', field:'湍流剪域',
      source:'来源提案在地图 2 的潮角灯塔和海禽，K1 不保证取得。'},
    {id:'thunder', name:'雷', storyId:'E-07', start:'惊电点刺', forms:'掣电 / 弧链 / 蓄鸣',
      finisher:'落霄雷矛', weapon:'引雷鸣枪', field:'磁网雷池',
      source:'来源提案包括地图 2 的雷击松岭和变电所，K1 不保证取得。'},
    {id:'mind', name:'精神', storyId:'E-09', start:'神识扫波', forms:'微澜 / 蚀念',
      finisher:'折念之瞳', weapon:'静识涟漪', field:'失谐心域'},
    {id:'space', name:'空间', storyId:'E-10'}
  ];

  // Proposal order matches F2-01…10. No implicit recipe for any pair.
  const pairs = [
    ['火','风','焚风螺旋','赤岚涡界'], ['水','雷','寒潮掣电','霜雷贯穹'],
    ['木','土石','缚地岩刺','地脉荆壁'], ['金','火','炽刃贯炉','熔锋绝斩'],
    ['水','木','涌潮生蔓','浮溟蔓狱'], ['金','土石','陨铁震劈','断岳镇碑'],
    ['风','雷','疾雷穿空','磁岚绝影'], ['火','土石','裂岩喷熔','焦狱地涌'],
    ['水','风','凛雾旋刃','霜岚覆穹'], ['精神','任意单核','灵识染域','共振失谐']
  ];
  const stages = [
    '从位移、攻击、跳跃的单招起步。',
    '觉醒、剧情达标后，试炼只开放一条固定短连。位移接攻击，命中时略微停顿，轻推目标。',
    '短连开始分支。相容的两系可以接一小段追击，完整的双系合击留到 K4。',
    '设计中，同样三键换个次序就能变招，还可在空中追击。创造模式的三键样板不计入战役解锁。',
    '设计中部分短招在原键位升为化形终结技，另有双系合击。',
    '设计中化形转为常态武装，并增加个人小领域。'
  ];
  A.tierGuide = {disciplines, pairs, stages};
})();
