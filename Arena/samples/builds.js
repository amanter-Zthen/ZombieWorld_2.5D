// Allocation preview. Story/GameSystems/Reference/战斗量化模型.md §§1–3, 7 and 9.
// The separate trial policy emits preferences only. The live kernel owns application.
(() => {
  'use strict';
  const A = globalThis.Arena = globalThis.Arena || {};

  function freeze(value) {
    if (value && typeof value === 'object') {
      for (const child of Object.values(value)) freeze(child);
      Object.freeze(value);
    }
    return value;
  }

  // Integer hundredths preserve decimal ties. Columns are CON / STR / SPD / SPI.
  const choices = freeze([
    {id:'speed', name:'速度', bind:'UPG_SPD', row:[35,25,100,20]},
    {id:'body', name:'体质', bind:'UPG_CON', row:[100,55,15,10]},
    {id:'energy', name:'异能', bind:'UPG_ENE', row:[35,10,35,100]}
  ]);
  const profile = freeze({
    id:'balance-v4.1-proposed', status:'PROPOSED', pointsPerChoice:4, maxLevel:50,
    // Starting level, weights in hundredths, resistance in pp, §4.3 body point caps.
    tiers:[
      {level:1,  hp:85,  phys:85,  den:80,   energy:0,   base:2,  floor:0,  fusionCap:0},
      {level:10, hp:100, phys:100, den:100,  energy:35,  base:6,  floor:0,  fusionCap:8},
      {level:20, hp:170, phys:165, den:240,  energy:85,  base:12, floor:0,  fusionCap:20},
      {level:30, hp:280, phys:260, den:520,  energy:180, base:20, floor:0,  fusionCap:34},
      {level:40, hp:460, phys:410, den:950,  energy:360, base:38, floor:55, fusionCap:52},
      {level:50, hp:750, phys:640, den:1600, energy:680, base:50, floor:55, fusionCap:74}
    ]
  });

  function check(ok, field) {
    if (!ok) throw new RangeError('试算参数有误 · ' + field);
  }
  function stage(tier) {
    check(Number.isInteger(tier) && tier >= 0 && tier < profile.tiers.length, '阶位');
    return profile.tiers[tier];
  }
  function defaults(tier) {
    return {tier, level:stage(tier).level, counts:{speed:0, body:0, energy:0}};
  }

  // Round a nonnegative ratio only for display. All scaled numerators remain
  // safe integers within the preview bounds, including the regression vectors.
  function round(n, d, units = 100) {
    const scaled = n * units;
    check(Number.isSafeInteger(scaled) && scaled >= 0, '数值范围');
    const remainder = scaled % d, q = (scaled - remainder) / d;
    return (q + Number(2 * remainder > d || (2 * remainder === d && q % 2 === 1))) / units;
  }

  // The optional second argument is for the published §1 reference vectors
  // only. No sources, affinity, absorption or mastery are inferred from slots.
  function project({tier, level, counts}, {fusion = [0,0,0,0], affinity = 0} = {}) {
    const k = stage(tier);
    check(Number.isInteger(level) && level >= 1 && level <= (tier ? profile.maxLevel : 1), '等级');
    check(counts && Object.keys(counts).length === choices.length, '加点方向');
    const budget = level - 1;
    let spent = 0;
    const axes100 = Array(4).fill(1000 + 50 * budget);
    for (const {id, row, name} of choices) {
      const n = counts[id];
      check(Number.isInteger(n) && n >= 0 && n <= budget, name);
      spent += n;
      row.forEach((v, i) => { axes100[i] += profile.pointsPerChoice * n * v; });
    }
    check(spent <= budget, '可用升级次数');
    check(Array.isArray(fusion) && fusion.length === 4, '融能');
    let fused = 0;
    for (let i = 0; i < 4; i++) {
      const v = fusion[i], hundredths = Math.round(v * 100);
      check(Number.isFinite(v) && v >= 0 && v <= k.fusionCap &&
        Math.abs(v * 100 - hundredths) < 1e-8, '融能');
      fused += hundredths;
      axes100[i] += hundredths;
    }
    check(fused <= k.fusionCap * 100, '融能上限');
    check(Number.isInteger(affinity) && affinity >= 0 && affinity <= (tier ? 100 : 0), '亲和');
    const [c,s,v,a] = axes100;
    const hp = (8000 + 12*c + 3*s) * k.hp;
    const phys = (55*s + 30*v + 15*c) * k.phys;
    const epwr = (65*a + 20*c + 15*s) * (10000 + 25*affinity) * k.energy;
    const dodgeBase = round(35*v*c, (v+10000)*(c+4000));
    return {
      tier, level, budget, spent, remaining:budget-spent, points:spent * profile.pointsPerChoice,
      axes:{CON:c/100, STR:s/100, SPD:v/100, SPI:a/100},
      hp:round(hp, 1e4, 1), phys:round(phys, 1e6, 1), epwr:round(epwr, 1e10),
      stm:round(20000 + 5*c + 2*s + 4000*(tier-1), 200),
      den:round((70*c + 30*s) * k.den, 1e6),
      mit:round(45*c, c+10000),
      // §2.1 base rate vs §9.2 passive availability. Neither is a live roll.
      dodgeBase, dodge:tier ? dodgeBase : 0,
      res:round(Math.min(950000, Math.max(k.floor*1e4, k.base*1e4 + 11*c + 9*a)), 1e4),
      ecap:round((75*a + 25*c) * (10000 + 15*affinity) * k.energy, 1e9),
      field:tier === 5 ? round(Math.min(40000, 12000+a), 4000) : 0
    };
  }

  // Reversible Arena-only preferences. These ratios and choice counts are
  // local experiments, never level gates, damage modifiers or Story criteria.
  // Only the pairs in the registered subset of 战斗与成长体系.md §3.3 are eligible.
  const trial = freeze({
    id:'arena-loadout-trial-v1', status:'TRIAL_ONLY', dualChoices:2,
    body:[...A.catalog.policy.slots], dualBody:['attack','dash','jump'],
    elements:[
      {id:'fire', name:'火', move:'spray'},
      {id:'wind', name:'风', move:'gust'},
      {id:'thunder', name:'雷', move:'bolt'}
    ],
    pairs:[['fire','wind'], ['wind','thunder']],
    pools:{
      // Keep the five adjustable entries exposed without freezing the live policy.
      get balanced() {
        const {rush, slide, punch, kick, sweep} = A.catalog.policy.weights;
        return Object.freeze({rush, slide, punch, kick, sweep});
      },
      speed:{rush:75,slide:25,punch:60,kick:25,sweep:15},
      body:{rush:35,slide:65,punch:25,kick:30,sweep:45}
    }
  });

  function recommend(build, config) {
    const {tier, spent} = project(build);
    const {speed, body, energy} = build.counts;
    if (config?.mode !== 'growth' || tier !== config.tier)
      return {applicable:false, reasons:['仅对当前阶位的规则模式配招']};
    const reasons = [], selected = [];
    let pool = 'balanced';
    if (speed > body && speed > energy) {
      pool = 'speed';
      reasons.push('速度投入最多，横冲与直拳更常出现');
    } else if (body > speed && body > energy) {
      pool = 'body';
      reasons.push('体质投入最多，下铲与横扫更常出现');
    } else if (energy > speed && energy > body) {
      // Order never depends on existing slots. Equal mastery follows the
      // profile's stable order, so changing and undoing a choice is repeatable.
      const mastery = id => Number.isFinite(config.masteries?.[id]) ? config.masteries[id] : 0;
      const eligible = trial.elements.filter(e => config.acquired?.[e.id] === true)
        .sort((a,b) => mastery(b.id) - mastery(a.id));
      if (!tier || config.awakened !== true || config.story !== true)
        reasons.push('异能投入最多，觉醒与剧情达标后再配元素');
      else if (!eligible.length)
        reasons.push('异能投入最多，尚无已获得的可用元素，保留三体术');
      else {
        const primary = eligible[0];
        selected.push(primary);
        if (tier >= 2 && energy >= trial.dualChoices) {
          const partner = eligible.slice(1).find(e =>
            trial.pairs.some(pair => pair.includes(primary.id) && pair.includes(e.id)));
          if (partner) selected.push(partner);
        }
        reasons.push('异能投入最多，按精通度选取已获得的' +
          selected.map(e => e.name + '系（' + mastery(e.id) + '）').join('和'));
        if (selected.length === 2) reasons.push('双系可同装，连招仍需单独达标');
        else if (eligible.length > 1 && tier === 1) reasons.push('一阶只配一个元素');
        else if (eligible.length > 1 && energy < trial.dualChoices)
          reasons.push('本试验投入异能 ' + trial.dualChoices + ' 次后再试双系');
        else if (eligible.length > 1) reasons.push('其余已获元素与主选没有融洽配对');
      }
    } else {
      reasons.push(spent ? '最高投入并列，使用均衡三体术' : '尚未分配，使用均衡三体术');
    }
    const weights = {...A.catalog.policy.weights, ...trial.pools[pool]};
    return {
      applicable:true, profileId:trial.id, status:trial.status,
      body:[...(selected.length === 2 ? trial.dualBody : trial.body)],
      elements:selected.map(e => e.id), weights, reasons
    };
  }

  // Each array is a complete list of examples for that stage. Later stages
  // explicitly select their own records even when a name and binding recur.
  const space = () => ({
    track:'空间', bind:'PASSIVE-SPACE-00', name:'空间隐匿', evidence:'RULE-10.3 · §9.1',
    condition:'坠机获钥匙后，每约 10–20 秒就绪一次',
    effect:'触发瞬间只免疫这一次受击'
  });
  const tank = () => ({
    bind:'PT-BODY-TANK', name:'肉身硬抗', evidence:'§2.1 · §9.2',
    condition:'按当前体质试算普通物理减伤', effect:'体质越高，硬抗减伤越高'
  });
  const poise = () => ({
    bind:'PT-BODY-POISE', name:'受击韧性', evidence:'§1.3 · §9.2',
    condition:'体质达到 25，后续档为 55、100、150', effect:'减轻受击硬直，按体质分档'
  });
  const attach = () => ({
    bind:'PT-ATTACH', name:'元素附着', evidence:'§9.1 · §9.2',
    condition:'装备已获得的元素，该系实得至少 10 AP',
    effect:'体术对每个目标首次造成实伤时追加元素伤害'
  });
  const gale = () => ({
    bind:'PT-TRAIT-GALE', name:'残风电弧反掠', evidence:'§9.1 · §9.3',
    condition:'速度达到 100，风或雷实得至少 10 AP',
    effect:'闪避成功或极限擦身时自动反击'
  });
  const em = () => ({
    bind:'PT-TRAIT-EM', name:'周身电磁场', evidence:'§9.1 · §9.3',
    condition:'金、雷各实得至少 10 AP，无需占用按键',
    effect:'击退金属目标，削弱重甲目标，双标签两效兼有'
  });
  const pair = () => ({
    bind:'PT-SYNERGY-COMP', name:'风雷互补', evidence:'§9.2.1 · F2-07',
    condition:'三阶起，装备风与雷，各实得至少 25 AP',
    effect:'强化两系共同参与的招式，不额外触发合击'
  });
  const pure = () => ({
    bind:'PT-TRAIT-APEX', name:'极意体魄', evidence:'§9.2 · §9.2.1',
    condition:'三槽全为体术，所有常规元素实得为零',
    effect:'按纯体术掌控度提高伤害与破韧，只结算一次'
  });
  const registry = freeze([
    [space()],
    [space(), tank(), poise()],
    [space(), tank(), poise(), attach()],
    [space(), poise(), attach(), gale(), em()],
    [space(), poise(), attach(), gale(), em(), pair()],
    [space(), poise(), attach(), gale(), em(), pure()]
  ].map((rows, tier) => rows.map(row => ({
    id:'K' + tier + ':' + row.bind, tier, track:'常规', implemented:false, ...row
  }))));

  const met = reason => ({status:'met', reason});
  const missing = reason => ({status:'missing', reason});
  const unknown = reason => ({status:'unknown', reason});
  function inspect(bind, p, config) {
    const {CON, SPD} = p.axes;
    if (bind !== 'PASSIVE-SPACE-00' && config?.mode === 'growth' && config.tier === p.tier) {
      if (config.awakened === false) return missing('尚未觉醒');
      if (config.awakened !== true) return unknown('尚未确认觉醒状态');
    }
    switch (bind) {
      case 'PASSIVE-SPACE-00': return unknown('未接入钥匙与单次免疫计时');
      case 'PT-BODY-TANK': return met('当前体质试算减伤 ' + p.mit + '%');
      case 'PT-BODY-POISE':
        if (CON < 25) return missing('体质还差 ' + round(2500 - Math.round(CON*100), 100));
        return met(CON >= 150 ? '濒死抗断招' : CON >= 100 ? '重击抗打断' :
          CON >= 55 ? '受击硬直缩短 15%' : '轻擦伤硬直减免');
      case 'PT-TRAIT-GALE':
        if (SPD < 100) return missing('当前速度 ' + SPD + '，需达到 100');
        break;
    }
    // A different tier's loadout or the free-mode bypass supplies no evidence.
    if (config?.mode !== 'growth' || config.tier !== p.tier) return unknown('请在本阶规则模式中核对条件');
    const {slots, acquired} = config;
    if (bind === 'PT-ATTACH' && Array.isArray(slots)) {
      const ids = slots.filter(id => id && Object.hasOwn(acquired || {}, id));
      if (acquired && !ids.length) return missing('尚未装备元素招式');
      if (ids.length && ids.every(id => acquired[id] === false)) return missing('尚未获得已装备的元素');
    }
    if (bind === 'PT-TRAIT-GALE' && acquired?.wind === false && acquired?.thunder === false)
      return missing('尚未获得风或雷');
    if (bind === 'PT-TRAIT-EM' && acquired?.thunder === false) return missing('尚未获得雷');
    if (bind === 'PT-SYNERGY-COMP') {
      if (acquired?.wind === false || acquired?.thunder === false) return missing('需同时获得风与雷');
      if (Array.isArray(slots) && (!slots.includes('wind') || !slots.includes('thunder')))
        return missing('需同时装备风与雷');
    }
    if (bind === 'PT-TRAIT-APEX' && Array.isArray(slots) &&
      !['attack','dash','jump'].every(id => slots.includes(id))) return missing('需装备攻击、位移和跳跃');
    // Arena's route sliders do not certify G_right, lifetime M_elem or purity.
    return unknown('缺少元素实得账与掌控记录');
  }

  function passives(build, config) {
    const p = project(build);
    return registry[p.tier].map(row => ({...row, ...inspect(row.bind, p, config)}));
  }

  // Creative pins are UI state and are never consulted by rule-mode selection.
  function autoPassives(build, config) {
    if (config?.mode !== 'growth' || config.tier !== build.tier || config.awakened !== true) return [];
    return passives(build,config).filter(row => row.status === 'met');
  }

  A.builds = Object.freeze({profile, choices, defaults, project, registry, passives,
    trial, recommend, autoPassives});
})();
