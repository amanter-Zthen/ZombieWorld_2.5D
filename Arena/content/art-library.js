// Creator decisions in presentation order. Only the visuals are approved.
// Street bindings, progression, sample ownership and tape IDs stay independent.
(() => {
  'use strict';
  const A=globalThis.Arena;
  A.arts ??= {};
  const shared=['Arena/core/sequence.js','Arena/samples/performance.js','Arena/core/direction.js','Arena/core/view.js'];
  function entry(id,title,tier,element,kind,source,extras,linked){
    return Object.freeze({id,title,tier,element,kind,source:'Arena/samples/'+source+'.js',
      status:'approved',scope:'visual',approved:true,
      ...(linked ? {linked:Object.freeze(linked)} : {}),
      dependencies:Object.freeze([...shared,...extras.map(name=>'Arena/samples/'+name+'.js')])});
  }
  A.artLibrary=Object.freeze([
    entry('rising','上勾气冲',4,'E-06','combo','lift',['wind','joins','accents']),
    entry('falling','坠地震击',3,'E-05','combo','dive',['joins','accents']),
    entry('drive','位移接直拳',3,'E-06','combo','punch',['wind','joins','accents']),
    entry('orb','掌中孕风','3–4','E-06','single','wind',[]),
    entry('briar','游藤绞缚',2,'E-02','combo','briar',['catalog'],['briarbind'])
  ]);
})();

// A study's input marks say when to press. These bindings say what occupies
// the slot. Children inherit every slot unless the linked row explicitly
// substitutes a second catalogued physical branch for a physical slot.
(() => {
  'use strict';
  const A = globalThis.Arena;
  const branches = {
    slide:['dash','BP-DASH','M-0005'], rush:['dash','BP-DASH','M-0004'],
    jump:['jump','BP-JUMP','M-0009'], sweep:['attack','BP-ATK','M-0008'],
    kick:['attack','BP-ATK','M-0007'], spray:['fire','E-04','M-0010']
  };
  // Legacy wording is accepted only on the original, explicitly sourced
  // row. It never selects a branch or supplies a displayed button label.
  const bindings = {
    briar:{element:'E-02',tier:2,slots:[
      {branch:'slide',detail:'参考下铲，贴地滑步送藤'},
      {single:'briarbind',detail:'借滑势延长藤蔓的追缚距离'}
    ]},
    strata:{element:'E-05',tier:4,slots:[
      {single:'stratalift',detail:'托起大小岩块，悬在身边蓄势'},
      {branch:'jump',detail:'携浮岩跃起，空中收腿引臂'},
      {single:'stratabreak',detail:'双掌与群岩一同砸下，撕开断层'}
    ]},
    windstep:{element:'E-06',tier:3,slots:[
      {branch:'jump',detail:'向前跳起，腾空后再接踏风'},
      {single:'windstepbase',detail:'空中踩风，收拢风丝送到脚尖'},
      {branch:'kick',detail:'由正踢改为斜下蹬踢，风流击地卷起旋风'}
    ]},
    tide:{element:'E-03',tier:3,slots:[
      {single:'tidecall',detail:'引水成洼，汇成前流'},
      {branch:'slide',legacy:'滑步',detail:'沿用下铲前半程，沿水面滑行'},
      {branch:'jump',legacy:'腾跃',detail:'借浪起跳，翻脚下踏'}
    ]},
    thunder:{element:'E-07',tier:5,slots:[
      {single:'thunderseed',detail:'蓄雷裹身'},
      {branch:'rush',detail:'带电向前冲刺'},
      {single:'thunderfall',detail:'升空引雷，沿途放电'}
    ]},
    metal:{element:'E-01',tier:4,slots:[
      {single:'metalform',detail:'凝刃持刀，下一次攻击改用刀斩'},
      {branch:'jump',detail:'举刃跃起'},
      {branch:'sweep',detail:'横扫为挥臂攻击参考，新编空中金刃下劈'}
    ]},
    cinder:{element:'E-04',tier:4,slots:[
      {single:'cindercoat',detail:'周身附火，改变跳跃、攻击或位移的表现'},
      {branch:'jump',detail:'带火前跳，不接攻击时落地收势'},
      {branch:'sweep',detail:'借横扫的转肩挥臂，蹬空后撤，离身火焰化凰掠地'}
    ]}
  };
  const linked = {
    briarbind:{parent:'briar',keys:[2],label:'缠藤',tier:2,detail:'近身落种，缠住单个目标'},
    stratalift:{parent:'strata',keys:[1],label:'浮岩',tier:3,detail:'首岩将对手砸入地面，群岩交叠成丘，只露出头部，岩堆崩开后脱困'},
    stratabreak:{parent:'strata',keys:[3],label:'撼地',tier:3,detail:'跺脚捶地，震起身边错落的岩块'},
    windstepbase:{parent:'windstep',keys:[2],label:'踏风',tier:3,detail:'正常起跳，空中踩风，脚下的风向外掠过，推开近处的对手'},
    tidecall:{parent:'tide',keys:[1],label:'引潮',tier:2,detail:'引水汇流'},
    thunderseed:{parent:'thunder',keys:[1],tier:3,detail:'蓄雷成梭，向前贯出'},
    thunderfall:{parent:'thunder',keys:[3],tier:4,detail:'独立引雷落地'},
    metalform:{parent:'metal',keys:[1],label:'凝刃',tier:4,detail:'持刀待发，按 3 用金刃替代徒手横扫'},
    metalstrike:{parent:'metal',keys:[1,3],tier:4,detail:'持刀后将横扫换成一步斜劈'},
    metalcut:{parent:'metal',keys:[1,2,3],tier:4,detail:'沉肩横冲，借前势平斩过靶，后脚追步收势',
      slotOverrides:{2:{branch:'rush',detail:'沉肩横冲，贴地逼近后踩实前脚'}}},
    cindercoat:{parent:'cinder',keys:[1],tier:4,label:'火焰附身',detail:'短时附火，火焰随全身动作流动'},
    cinderjump:{parent:'cinder',keys:[1,2],tier:4,detail:'第 2 键装跳跃，腾空带起两股焰流'},
    cinderstrike:{parent:'cinder',keys:[1,3],tier:4,detail:'近身横扫带出短火弧'},
    cinderdash:{parent:'cinder',keys:[1,2],tier:4,detail:'附焰冲刺',
      slotOverrides:{2:{branch:'rush',detail:'第 2 键换装位移，横冲带出火尾'}}}
  };
  const own = (obj,id) => obj && Object.hasOwn(obj,id) ? obj[id] : undefined;
  const art = id => own(A.arts,id);
  function unique(list,id) {
    if (!Array.isArray(list)) return;
    const matches = list.filter(item=>item?.id===id);
    return matches.length===1 ? matches[0] : undefined;
  }
  function branch(id,element) {
    const [family,story,code] = own(branches,id) || [];
    if (!story) return;
    const ability = unique(A.catalog?.abilities,family), outcome = unique(A.catalog?.outcomes,id);
    const motion = unique(A.catalog?.motions,'motion.'+id);
    const body = story.startsWith('BP-');
    if (!ability || !outcome || !motion || ability.storyId!==story ||
        ability.kind!==(body?'body':'element') || !Array.isArray(ability.outcomes) ||
        ability.outcomes.filter(key=>key===id).length!==1 ||
        (!body && (story!==element || !Array.isArray(outcome.elements) || !outcome.elements.includes(family))) ||
        outcome.branchId!=='branch.'+id || outcome.motionId!==motion.id ||
        motion.code!==code || motion.role!==id ||
        A.outcomeById?.(id)!==outcome || A.motionById?.(motion.id)!==motion) return;
    return {label:body?ability.name:outcome.name,
      source:[story,family,outcome.branchId,motion.id,code].join(' · ')};
  }

  function playable(a) {
    const s=a?.study;
    return typeof a?.title==='string' && !!a.title.trim() && Number.isSafeInteger(a.ready) && a.ready>0 &&
      typeof a.poses==='function' && typeof a.draw==='function' && Array.isArray(a.layers) && a.layers.length>0 &&
      [s?.x,s?.z,s?.beats,s?.inputs].every(v=>Array.isArray(v) && v.length) &&
      [s.join,s.peak,s.end,s.contact,s.hold].every(Number.isInteger) && s.peak>0 && s.peak<s.end &&
      (s.contact===-1 ? s.join===0 && s.hold===0 && s.response===null :
        s.join>=0 && s.join<=s.contact && s.contact<=s.peak && s.hold>=0 && !!s.response);
  }
  // Resolve the live registration on every inspection. A removed or
  // replaced single must never leave a previously successful lookup behind.
  function solo(id,parent,key) {
    const a=art(id), main=art(parent), ref=own(linked,id);
    const s=a?.study, input=s?.inputs?.[0], press=main?.study?.inputs?.[key-1];
    if (ref?.parent!==parent || ref.keys.length!==1 || ref.keys[0]!==key ||
        a?.id!==id || a.kind!=='single' || a.parent!==parent || !playable(a) ||
        main?.id!==parent || main.kind!=='combo' || a.element!==main.element ||
        a.tier!==ref.tier || a.ready!==main.ready || s===main.study || a.layers===main.layers ||
        s.inputs.length!==1 || !Array.isArray(input) || input.length!==3 ||
        !Array.isArray(press) || press[0]!==key || input[0]!==key || input[2]!==0 ||
        input[1]!==press[1] || input[1]!== (ref.label || a.title)) return;
    return a;
  }
  function inspect(id) {
    const counts={body:0,element:0,total:0};
    if (typeof id!=='string') return {status:'invalid',rows:[],issues:['招式标识无效'],counts};
    const a=art(id), child=own(linked,id), parent=child?.parent || id;
    const main=art(parent), spec=own(bindings,parent), inputs=a?.study?.inputs;
    const issues=[], rows=[];
    if (!spec || !a || !Array.isArray(inputs))
      return {status:'invalid',rows,issues:['缺少招式或按键来源登记'],counts};
    const keys=child?.keys || spec.slots.map((_,i)=>i+1);
    const kind=keys.length===1?'single':'combo';
    if (!playable(a) || a.id!==id || a.parent!==child?.parent || a.kind!==kind || a.element!==spec.element ||
        main?.id!==parent || main.parent || main.kind!=='combo' || main.tier!==spec.tier ||
        main.element!==spec.element || (child && (a.tier!==child.tier || a.ready!==main.ready ||
          a.study===main.study || a.layers===main.layers))) issues.push('招式、阶位或所属主招不匹配');
    if (inputs.length!==keys.length || inputs.length>3) issues.push('按键数量与来源不符');
    const overrides=child?.slotOverrides;
    if (overrides) {
      for (const [key,replacement] of Object.entries(overrides)) {
        const base=spec.slots[Number(key)-1];
        if (kind!=='combo' || !keys.some(k=>String(k)===key) || base?.single ||
            !own(branches,base?.branch)?.[1].startsWith('BP-') || replacement?.single ||
            !own(branches,replacement?.branch)?.[1].startsWith('BP-') ||
            typeof replacement.detail!=='string' || !replacement.detail.trim())
          issues.push('替换槽位必须对应两项体术分支');
      }
    }
    if (!child) {
      for (const [base,ref] of Object.entries(linked)) {
        if (ref.parent===id && ref.keys.length>1 && inspect(base).status!=='complete')
          issues.push('缺少有效关联连招 '+base);
      }
    }
    const invalidHeader=issues.length>0;
    const used=new Set();
    let previous=-1;
    for (const [i,input] of inputs.entries()) {
      const [key,text,t]=Array.isArray(input)?input:[];
      const inherited=spec.slots[keys[i]-1], override=own(overrides,keys[i]);
      const slot=override || inherited;
      const row={key:Number.isInteger(key)?key:0,label:'未绑定',source:'',detail:slot?.detail || '',
        kind:slot?.single?'element':'body',status:'complete'};
      const fail=message=>{row.status='invalid';issues.push('第'+(i+1)+'步'+message);};
      rows.push(row);
      if (used.has(key)) { fail('按键重复或冲突'); continue; }
      used.add(key);
      if (!slot || ![1,2,3].includes(key) || key!==keys[i] || input.length!==3 ||
          !Number.isInteger(t) || !Number.isInteger(a.study.end) || t>a.study.end ||
          t<=previous || (!i && t!==0)) {
        fail('按键或时机无效'); continue;
      }
      previous=t;
      const press=main?.study?.inputs?.[key-1];
      const parentLabel=override?branch(inherited?.branch,spec.element)?.label:text;
      if (child && (!Array.isArray(press) || press[0]!==key || !parentLabel || press[1]!==parentLabel))
        fail('按键与主招绑定冲突');
      if (child && !override && i===keys.length-1) row.detail=child.detail;
      if (slot.branch) {
        const source=branch(slot.branch,spec.element);
        if (source) Object.assign(row,source);
        else fail('缺少有效动作分支 '+slot.branch);
      }
      if (slot.single) {
        const single=solo(slot.single,parent,key);
        if (!single) fail('缺少匹配的独立单招 '+slot.single);
        else {
          if (!slot.branch) row.label=linked[slot.single].label || single.title;
          row.source=[row.source || spec.element,slot.single,'K'+single.tier].join(' · ');
        }
      }
      if (row.status!=='invalid' && (!row.source || typeof text!=='string' || !text.trim() ||
          (text!==row.label && text!==slot.legacy))) fail('按键名称与来源不符');
      if (row.status==='complete') { counts[row.kind]++; counts.total++; }
    }
    const invalid=invalidHeader || rows.some(r=>r.status==='invalid');
    return {status:invalid?'invalid':'complete',rows,issues,counts};
  }
  A.artInputs=Object.freeze({inspect});
})();
