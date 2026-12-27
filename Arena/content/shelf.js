// A read-only inventory of local realizations. Story references identify
// upstream material only. Playing or qualifying never promotes an item.
(() => {
  'use strict';
  const A = globalThis.Arena;
  const title = '智能体实验样板';
  const names = {
    ability:'按键技能', outcome:'出招结果', route:'连招配方', motion:'动作槽', visual:'姿势绑定',
    bridge:'动作衔接', effect:'招式特效', profile:'数值试算', policy:'试验规则', passive:'被动样板',
    discipline:'体系参照', proposal:'候选名称与材料', pair:'双系提案', preset:'试配预设', field:'试验场景'
  };
  const categories = Object.freeze(Object.entries(names).map(([id,name]) => Object.freeze({id,name})));
  const files = {
    catalog:'Arena/samples/catalog.js', tiers:'Arena/samples/tiers.js', builds:'Arena/samples/builds.js',
    presets:'Arena/samples/presets.js', absorption:'Arena/samples/absorption.js',
    rules:'Story/Contracts/README.md', combat:'Story/GameSystems/战斗与成长体系.md',
    proposal:'Story/Sandbox/技能元素与制作提案.md', model:'Story/GameSystems/Reference/战斗量化模型.md',
    dispatch:'Coordination/Dispatch.md'
  };
  const ref = (id,source) => ({id,source});
  const upstream = {
    experiment:[ref('素体试炼',files.dispatch)],
    body:[ref('BODY-001',files.dispatch)],
    combat:[ref('战斗与成长体系',files.combat)],
    proposal:[ref('§5.2',files.proposal)],
    model:[ref('balance-v4.1-proposed',files.model)]
  };
  const keyOf = (kind,key) => kind + ':' + key;
  const text = v => typeof v === 'string' && v.trim().length > 0;
  const validKey = v => text(v) && /^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(v);
  const integer = (n,min=0,max=Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(n) && n >= min && n <= max;
  function check(ok,id,message) {
    if (!ok) throw Error(title + ' · ' + id + ' · ' + message);
  }
  function checkFlags(value,id,seen=new WeakSet()) {
    if (!value || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    for (const [k,v] of Object.entries(value)) {
      if (['approved','approval','ratified','canonical','promoted'].includes(k))
        check(v === false,id,'样板不能自授批准状态');
      if (k === 'status') check(['sample','PROPOSED','TRIAL_ONLY'].includes(v),id,'样板状态无效');
      if (typeof v === 'object' && v) checkFlags(v,v.id || id,seen);
    }
  }
  function index(rows,kind) {
    const byId = new Map();
    for (const row of rows) {
      check(validKey(row?.id) && !byId.has(row.id),kind + ':' + row?.id,'标识无效或重复');
      byId.set(row.id,row);
    }
    return byId;
  }
  function validMotion(m) {
    check(/^M-\d{4,}$/.test(m.code) && m.id === 'motion.'+m.role,m.id,'永久编号或动作槽无效');
    check(integer(m.duration,1) && integer(m.wind) && integer(m.active) && m.wind+m.active <= m.duration &&
      integer(m.cancel,0,m.duration-1) && Number.isFinite(m.distance) && m.distance >= 0 &&
      Number.isFinite(m.height) && m.height >= 0 &&
      ['even','rush','slide','lunge','vault','dive','rise'].includes(m.travel),m.id,'动作时序或位移无效');
    const keys = m.poseKeys;
    check(Array.isArray(keys) && keys.length > 1 && keys.every((p,i) => Array.isArray(p) && p.length === 2 &&
      p.every(v => Number.isFinite(v) && v >= 0 && v <= 1) &&
      (!i || p[0] > keys[i-1][0] && p[1] >= keys[i-1][1])) &&
      keys[0].every(v => v === 0) && keys.at(-1).every(v => v === 1),m.id,'姿势采样曲线无效');
    check((m.drawings === null || integer(m.drawings)) && integer(m.mirrors) &&
      Array.isArray(m.bridges) && m.bridges.length > 0,m.id,'图量或衔接记录无效');
  }

  function compile() {
    const C=A.catalog, B=A.builds, T=A.tierGuide, P=A.presets, H=A.absorptionProfile;
    const time = ticks => Math.round(1000*ticks/C.policy.Hz)+' 毫秒（'+ticks+' 逻辑帧）';
    const items=[], byId=new Map(), groups=new Map(categories.map(c => [c.id,[]]));
    for (const [key,data] of Object.entries({catalog:C,builds:B,tiers:T,presets:P,absorption:H})) {
      check(data,files[key],'缺少样板数据');
      checkFlags(data,files[key]);
    }
    function add(kind,key,name,owner,dependencies,refs,description,details={}) {
      const id=keyOf(kind,key);
      check(groups.has(kind) && validKey(key) && !byId.has(id),id,'类型或标识重复');
      check(text(name) && text(description) && text(owner) && refs.length &&
        refs.every(r => text(r.id) && text(r.source)),id,'缺少名称、来源或说明');
      const row=Object.freeze({...details,id,kind,key,name,owner,description,status:'sample',approved:false,
        dependencies:Object.freeze([...new Set(dependencies)]),
        upstream:Object.freeze(refs.map(r => Object.freeze({...r})))});
      byId.set(id,row); groups.get(kind).push(row); items.push(row);
      return id;
    }
    const abilities=index(C.abilities,'ability'), outcomes=index(C.outcomes,'outcome');
    const routes=index(C.routes,'route');
    const motions=index(C.motions,'motion'), visuals=index(C.visuals,'visual');
    const roles=new Set(['idle','walk','turn','recoil','fall','recover']);
    const motionCodes=new Set(), branches=new Set(), used=new Set(), referenced=new Set();
    const poseSources = new Map([
      ['Kinetics/poses.js',new Set(['locomotion','air','punch','kick','sweep','rush','slide','uppercut','slam'])],
      ['Lab/figure.js',new Set(['target'])]
    ]);
    for (const a of C.abilities) {
      check(validKey(a.storyId) && ['body','element'].includes(a.kind) && a.outcomes.length &&
        new Set(a.outcomes).size === a.outcomes.length,a.id,'技能身份或分支无效');
      const refs = [ref(a.storyId,a.kind==='element' ? files.combat : files.rules)];
      if (a.kind === 'element') refs.push(ref('§二 · 资格',files.rules));
      add('ability',a.id,a.name,files.catalog,a.outcomes.map(id => 'outcome:'+id),refs,
        a.storyId+' · '+a.outcomes.map(id => outcomes.get(id)?.name || id).join('、'),{storyId:a.storyId});
      for (const id of a.outcomes) {
        const move = outcomes.get(id);
        check(move && !used.has(id) && (a.kind === 'element' ?
          move.elements.length === 1 && move.elements[0] === a.id : !move.elements.length),a.id,'单招和元素归属不符');
        used.add(id);
      }
    }
    for (const b of C.bridges) add('bridge',b.id,b.name,files.catalog,[],upstream.body,b.description);
    for (const v of C.visuals) {
      const keys=C.accents[v.id];
      check(validKey(v.poseId) && ['borrowed','adapted','new'].includes(v.source) && text(v.file),v.id,'姿势绑定无效');
      check(poseSources.get(v.file)?.has(v.poseId),v.id,'找不到绘制文件或姿势');
      check(v.offset === !!keys && (!keys || keys.length && keys.every((k,i) =>
        Number.isFinite(k.at) && k.at >= 0 && k.at <= 3 && (!i || k.at > keys[i-1].at))),v.id,'关节偏移不匹配');
      add('visual',v.id,v.name,files.catalog,[],[ref(v.poseId,v.file)],v.description,{poseId:v.poseId});
    }
    for (const id of Object.keys(C.accents)) check(visuals.has(id),id,'关节偏移缺少绑定');
    for (const m of C.motions) {
      validMotion(m);
      check(!motionCodes.has(m.code),m.id,'永久编号重复 · '+m.code);
      motionCodes.add(m.code);
      const v=visuals.get(m.visualId);
      check(v && v.poseId === m.poseId && v.fx === m.fx && v.offset === m.offset,m.id,'动作与姿势绑定不符');
      const deps=['visual:'+m.visualId,...m.bridges.map(id => 'bridge:'+id)];
      add('motion',m.id,m.name,files.catalog,deps,upstream.body,
        m.code+' · '+time(m.duration)+' · 绘图量'+(m.drawings===null?'待估':m.drawings+' 张')+' · '+m.description,
        {code:m.code,poseId:m.poseId,bodyId:'BODY-001'});
    }
    for (const o of C.outcomes) {
      const m=motions.get(o.motionId);
      check(m && validKey(o.branchId) && !branches.has(o.branchId),o.id,'找不到动作槽或分支标识重复');
      branches.add(o.branchId);
      check(Array.isArray(o.elements) && o.elements.every(id => abilities.get(id)?.kind === 'element') &&
        o.fire === o.elements.includes('fire'),o.id,'元素分支无效');
      const deps=['motion:'+m.id];
      const h=o.hit;
      check(m.fx === !!h && /^#[0-9a-f]{6}$/i.test(o.tint),o.id,'判定与特效不一致');
      if (h) {
        check(['lane','arc','disc'].includes(h.shape) && m.active > 0 && h.reach > 0 &&
          [h.reach,h.width,h.angle,h.push,h.lift].every(v => Number.isFinite(v) && v >= 0) &&
          integer(h.hang) && integer(h.stop) && (!h.lift || h.hang) && (!h.forks ||
          integer(h.forks,1) && Number.isFinite(h.chainRange) && h.chainRange>0),o.id,'接触时序或范围无效');
        if (o.id==='blaze') {
          const {cuts,swords,recast,burn}=h;
          check(h.shape==='arc' && integer(h.tier,1,5) && integer(h.mastery,1,100) &&
            integer(recast?.buffer,0,m.cancel-m.wind-m.active) &&
            integer(recast.ground,recast.wind+recast.active+1,recast.cancel) &&
            Array.isArray(cuts) && cuts.length===2 && [m,recast].every((clip,i) =>
              integer(clip.wind) && integer(clip.active,1) && integer(clip.duration,1) &&
              integer(clip.cancel,clip.wind+clip.active+1,clip.duration-1) &&
              cuts[i]?.start===clip.wind+1 && cuts[i].end===clip.wind+clip.active &&
              integer(cuts[i].damage,1)) &&
            swords?.count===3 && integer(swords.life,1) && integer(swords.flight,1) &&
            Array.isArray(recast.multipliers) && recast.multipliers.length===swords.count+1 &&
            recast.multipliers[0]===0 && recast.multipliers[1]===1 &&
            Array.from(recast.multipliers).every((v,i)=>Number.isFinite(v) && (!i || v>recast.multipliers[i-1])) &&
            integer(swords.damage,1) && integer(swords.trainingHp,1) &&
            integer(burn?.life,1) && integer(burn.period,1,burn.life) &&
            integer(burn.damage,1) && integer(burn.limit,1),o.id,'灼炎斩的分段、护剑或灼烧参数无效');
        }
        if (o.id==='wheel') {
          check(h.shape==='disc' && integer(h.tier,1,5) && integer(h.mastery,1,100) &&
            integer(h.range,1) && integer(h.radius,1,h.reach) && integer(h.damage,1) &&
            integer(h.release,1,m.wind) && m.active===1 && m.cancel>m.wind+m.active &&
            integer(h.maxHeight,1) && integer(h.pull?.reach,h.reach) && integer(h.pull.rest,0,h.reach) &&
            Number.isFinite(h.pull.speed) && h.pull.speed>0 && integer(h.field?.life,1,3*C.policy.Hz) &&
            integer(h.field.period,1) && integer(h.field.damage,1),
            o.id,'赤焰坠轮的吸附、凝轮、落点、重击或火场参数无效');
        }
        deps.push(add('effect',o.id,o.name+' · 打击表现',files.catalog,['visual:'+m.visualId],
          [ref('绘制','Arena/core/view.js'),ref('接触','Arena/core/world.js')],
          ({arc:'扇面',disc:'圆形',lane:'直线'})[h.shape]+' · '+h.reach+' 像素 · 停顿 '+time(h.stop)+' · '+o.tint));
      }
      add('outcome',o.id,o.name,files.catalog,deps,['gust','bolt','wheel'].includes(o.id) ?
        upstream.proposal : upstream.experiment,o.description,{branchId:o.branchId,motionId:m.id,
          ...(h?.tier ? {tier:h.tier} : {})});
    }
    const preferred=new Map(), bindings=new Map();
    for (const r of C.routes) {
      const req=r.requirements, o=outcomes.get(r.outcome);
      check(/^[a-z][a-z0-9-]{0,47}$/.test(r.id) && !(r.id in Object.prototype) &&
        !abilities.has(r.id) && o && Array.isArray(r.path) && [2,3].includes(r.path.length) &&
        r.path.every(id => abilities.has(id)),r.id,'配方与按键冲突或缺少动作');
      check(!r.trial && r.path.length===3 ? r.path.filter(id=>id==='jump').length<=1 :
        new Set(r.path).size===r.path.length,r.id,'输入重复');
      if (o.id==='storm') check(r.path.at(-2)==='wind' && r.path.at(-1)==='thunder',r.id,'必须先风后雷');
      check(typeof r.trial === 'boolean' && integer(req.tier,0,5) && integer(req.mastery,0,100) &&
        integer(req.proficiency,0,100) && typeof req.story === 'boolean' && typeof req.awakened === 'boolean' &&
        (r.trial ? req.tier === 0 && r.path.length === 3 : req.tier >= (r.path.length===3 ? 3 : 1)),r.id,'配方门槛无效');
      const elements=[...new Set(r.path.filter(id => abilities.get(id).kind === 'element'))];
      check(req.fire === (!r.trial && elements.includes('fire')),r.id,'火系门槛不符');
      if (r.trial) check(!req.awakened && !req.story && !req.mastery && !req.proficiency,r.id,'试验配方不能授予成长条件');
      else check(req.story && req.awakened && (elements.length || !req.mastery) &&
        (req.tier>1 || (r.id==='drive' && !elements.length)) && elements.length<=2,r.id,'规则配方资格不符');
      check([req.elements,o.elements].every(ids => Array.isArray(ids) && ids.length === elements.length &&
        elements.every(id => ids.includes(id))),r.id,'配方与元素标识不符');
      const group=[r.trial,req.tier,...r.path].join('/');
      A.reserveRouteBinding(bindings,r,message => check(false,r.id,message));
      if (!r.alternative) {
        check(!preferred.has(group),r.id,'默认配方与 '+preferred.get(group)+' 冲突');
        preferred.set(group,r.id);
      }
      used.add(r.outcome);
      const owner=r.extension ? r.sourcePath || 'Arena/content/routes.js' : files.catalog;
      const deps=[...r.path.map(id => 'ability:'+id),'outcome:'+r.outcome,'policy:input'];
      const gates=r.trial ? '创造模式试验' : 'K'+req.tier+' · 熟练度 '+req.proficiency+' · 精通度 '+req.mastery;
      add('route',r.id,r.name,owner,deps,[ref('技能资格',files.rules)],
        r.path.map(id => abilities.get(id).name).join(' → ')+' · '+gates+' · '+r.description,
        {tier:req.tier,trial:r.trial,extension:!!r.extension,inMemory:!!r.extension && !r.sourcePath});
    }
    for (const o of C.outcomes) check(used.has(o.id),o.id,'动作结果没有技能或配方入口');
    const p=C.policy;
    check(integer(p.Hz,1) && integer(p.window,1,240) && integer(p.cooldown,0,1200) &&
      integer(p.queueLimit,1) && integer(p.historyLimit,p.queueLimit) && integer(p.blend,1) &&
      Number.isFinite(p.stepSpeed) && p.stepSpeed>0 && integer(p.returnDelay) && integer(p.seed,0,0xffffffff) &&
      integer(p.elementCap,1,3) && p.slots.length===3 && new Set(p.slots).size===3,'policy:input','时钟或按键默认值无效');
    add('policy','input','输入与运动默认值',files.catalog,[],upstream.experiment,
      p.Hz+' Hz · 按键间隔 '+time(p.window)+' · 冷却 '+time(p.cooldown)+' · 队列 '+p.queueLimit+
      ' · 衔接 '+time(p.blend)+' · 步速 '+p.stepSpeed+' · 复位等待 '+time(p.returnDelay));
    const singles = C.abilities.flatMap(a => a.outcomes);
    check(singles.length===Object.keys(p.weights).length && singles.every(id => integer(p.weights[id],0,100)) &&
      C.abilities.every(a => a.outcomes.some(id => p.weights[id]>0)),'policy:weights','默认权重缺失或无效');
    add('policy','weights','基础招式权重',files.catalog,C.abilities.map(a=>'ability:'+a.id),upstream.experiment,
      singles.map(id=>outcomes.get(id).name+' '+p.weights[id]).join(' · '));
    for (const tag of C.tags) add('policy',tag.id,tag.name+' · 标签默认值','Arena/content/tags.js',[],
      [ref(tag.id,files.rules)],tag.description+' 默认 '+tag.default+'，玩家 '+(tag.player??tag.default)+'，人偶 '+(tag.target??tag.default));
    for (const [type,rows] of Object.entries(P)) for (const preset of rows) {
      if (preset.slots) check(preset.slots.length===3 && new Set(preset.slots).size===3 &&
        preset.slots.every(id=>abilities.has(id)),preset.id,'预设按键无效');
      else {
        const req=routes.get(preset.routeId)?.requirements;
        check(req && preset.patch.tier===req.tier && preset.patch.story===req.story &&
          preset.patch.awakened===req.awakened && preset.patch.proficiency>=req.proficiency &&
          (!req.fire || preset.patch.fire && preset.patch.mastery>=req.mastery),preset.id,'试算预设与配方不符');
      }
      const deps=preset.slots ? preset.slots.map(id => 'ability:'+id) : ['route:'+preset.routeId];
      if (preset.id==='blaze'||preset.id==='wheel') deps.push('outcome:'+preset.id);
      add('preset',type+'.'+preset.id,preset.name,files.presets,deps,upstream.experiment,preset.description);
    }
    const profile=B.profile, trial=B.trial;
    check(profile.status==='PROPOSED' && trial.status==='TRIAL_ONLY' && H.status==='PROPOSED',
      'profile','参数包状态不符');
    add('profile',profile.id,'战力与升级试算',files.builds,[],upstream.model,
      '每次升级分配 '+profile.pointsPerChoice+' 点 · 最高试算等级 '+profile.maxLevel);
    profile.tiers.forEach((row,tier) => {
      add('profile',profile.id+'.K'+tier,'K'+tier+' · 战力投影',files.builds,['profile:'+profile.id],upstream.model,
        '起始等级 '+row.level+' · 融能上限 '+row.fusionCap,{tier});
    });
    for (const choice of B.choices) add('policy','choice.'+choice.id,choice.name+' · 加点方向',files.builds,
      ['profile:'+profile.id],[ref(choice.bind,files.model)],'体质、力量、速度、精神权重 '+choice.row.join(' / '));
    add('policy',trial.id,'规则模式配招偏好',files.builds,['profile:'+profile.id,'policy:weights',
      ...trial.elements.map(e=>'ability:'+e.id)],upstream.experiment,'优先投入方向决定招式组，异能投入 '+trial.dualChoices+' 次可试双系。');
    for (const [key,weights] of Object.entries(trial.pools)) {
      add('policy','pool.'+key,({balanced:'均衡',speed:'速度',body:'体质'})[key]+' · 招式权重',files.builds,
        ['policy:'+trial.id,...Object.keys(weights).map(id=>'outcome:'+id)],upstream.experiment,
        Object.entries(weights).map(([id,n])=>outcomes.get(id)?.name+' '+n).join(' · '));
    }
    B.registry.forEach((rows,tier) => {
      for (const row of rows) {
        check(row.tier===tier && row.id==='K'+tier+':'+row.bind,row.id,'被动阶位与标识不一致');
        add('passive',row.id,row.name,files.builds,['profile:'+profile.id+'.K'+tier],
          [ref(row.bind,files.model)],'K'+tier+' · '+row.condition+' · '+row.effect,{tier,bind:row.bind});
      }
    });
    add('profile',H.id,'同系吸收试算',files.absorption,[],[ref('§§4.1–4.3、8.2',files.model)],
      '每 '+H.apPerPoint+' AP 折算 1 点 · '+H.sources.length+' 类载体 · '+H.tiers.length+' 档阶位');
    H.tiers.forEach(([soft,cap],i) => {
      const tier=i+1;
      add('profile',H.id+'.K'+tier,'K'+tier+' · 吸收试算',files.absorption,['profile:'+H.id],upstream.model,
        '软上限 '+soft+' AP · 融能上限 '+cap,{tier});
    });
    for (const source of H.sources) add('proposal','absorption.'+source.id,source.name,files.absorption,
      ['profile:'+H.id],upstream.model,'转化范围 '+source.min+'%–'+source.max+'%',{sourceId:source.id});
    const namesById=new Map();
    for (const d of T.disciplines) {
      namesById.set(d.name,d.id);
      add('discipline',d.id,d.name,files.tiers,[],[ref(d.storyId,files.combat)],d.source || d.storyId+' · 体系浏览参照',
        {disciplineId:d.id,storyId:d.storyId});
      function proposals(row,key) {
        for (const [part,label,tier] of [['start','短招',1],['forms','形态',4],['finisher','终结',4],['weapon','武装',5],['field','领域',5]]) {
          if (!row[part]) continue;
          const values=row[part].split(' / ');
          values.forEach((name,i) => {
            if (key==='fire' && part==='finisher' && name===outcomes.get('wheel')?.name) return;
            const slot=part==='forms' ? part+'.'+(i+1) : part;
            add('proposal',key+'.'+slot,name,files.tiers,['discipline:'+d.id],
              [ref(row.storyId+' §5.2',files.proposal)],d.name+' · '+label+'候选，仅供查阅',
              {disciplineId:d.id,tier:part==='start' && (d.id==='mind' || row===d.ice) ? 3 : tier});
          });
        }
      }
      proposals(d,d.id);
      if (d.ice) proposals(d.ice,d.id+'.ice');
    }
    T.pairs.forEach(([a,b,short,long],n) => {
      const id='F2-'+String(n+1).padStart(2,'0');
      add('pair',id,a+' × '+b,files.tiers,[a,b].filter(label=>label!=='任意单核')
        .map(label=>'discipline:'+namesById.get(label)),[ref(id,files.proposal)],short+' · '+long,{pairId:id});
      for (const [tier,name] of [[4,short],[5,long]]) add('proposal',id+'.K'+tier,name,files.tiers,
        ['pair:'+id],[ref(id,files.proposal)],'K'+tier+' · '+a+' × '+b+' 双系提案',{pairId:id,tier});
    });
    T.stages.forEach((description,tier) => add('policy','stage.K'+tier,'K'+tier+' · 浏览指引',files.tiers,
      [],upstream.combat,description,{tier}));
    for (const map of A.maps) {
      const origin=A.fieldOrigins[map.id];
      check(origin,map.id,'缺少场景来源');
      const refs=[origin.map,origin.encounter,...origin.enemies].map(r => r.source ?
        ref(r.id,r.source) : ref(r.id+'（未提供文件名）','Field/README.md'));
      add('field',map.id,map.name,origin.map.source || 'Arena/content/field.js',
        ['visual:city-target','policy:tag:training'],refs,map.targets.length+' 个人偶 · '+map.props.length+
          ' 个障碍 · '+(origin.offline?'内置场地快照':'本次载入的场地'),{offline:origin.offline});
    }
    for (const row of items) for (const dep of row.dependencies) {
      check(byId.has(dep),row.id,'找不到依赖 '+dep);
      referenced.add(dep);
    }
    for (const row of items) if (['visual','motion','bridge','effect'].includes(row.kind)) {
      if (row.kind==='motion' && roles.has(motions.get(row.key).role)) continue;
      check(referenced.has(row.id),row.id,'未被使用的动作或表现资源');
    }
    for (const rows of groups.values()) Object.freeze(rows);
    return {items:Object.freeze(items),byId,groups};
  }
  let snapshot;
  const empty=Object.freeze([]);
  function refresh() {
    const next=compile();
    snapshot=next;
    return next.items;
  }
  check(!Object.hasOwn(A,'shelf'),'shelf','样板索引已加载');
  refresh();
  A.shelf=Object.freeze({title,categories,refresh,
    get items(){return snapshot.items;},
    get:id=>snapshot.byId.get(id),
    find:(kind,key)=>snapshot.byId.get(keyOf(kind,key)),
    list:kind=>snapshot.groups.get(kind) || empty});
})();
