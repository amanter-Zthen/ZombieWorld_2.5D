// One decision list for review, learned abilities and legacy practice.
(() => {
  'use strict';
  const A=globalThis.Arena;
  A.arts ??= {};
  const shared=['Arena/core/sequence.js','Arena/samples/performance.js','Arena/core/direction.js','Arena/core/view.js',
    'Arena/content/skill-library.js','Arena/core/practice.js'];
  const valid=id=>typeof id==='string' && /^[a-z][a-z0-9-]*$/.test(id) && !Object.hasOwn(Object.prototype,id);
  const text=value=>typeof value==='string' && !!value.trim();
  const distinct=ids=>Array.isArray(ids) && Array.from(ids).every(valid) && new Set(ids).size===ids.length;
  const revision=value=>Number.isSafeInteger(value) && value>=0;
  // Ordinary studies share the practice input path. A stateful handler
  // owns its entire sequence, including standalone, setup and held edges.
  // The desktop can check this without running any submitted scripts.
  const special=delivery=>delivery==='authored' || delivery==='trial';
  A.deliveryIssue=(row,single)=>{
    const key=single.id;
    if(special(row.delivery)!==special(single.delivery))
      return '单招 '+key+' 与连招 '+row.id+' 的街区判定处理器不同，无法衔接';
    const owner=row.ownerId || row.family || row.id, source=single.ownerId || single.family || key;
    if(special(row.delivery) && owner!==source)
      return '单招 '+key+' 使用 '+source+' 的判定处理器，无法接入 '+owner;
    return '';
  };
  // The desktop reader runs this part in isolation. Resolve actual studies,
  // contacts and cross-bundle references once all source scripts have loaded.
  function entry(row,street,declared,owners,report){
    const {id,title,tier,element,kind,source,extras,linked,path,abilities=[],combos=[],delivery='strike',
      acceptedRevision=0,pendingRevision=false}=row;
    const route=distinct(path) && (kind==='combo' ? path.length>=2 && path.length<=3 :
      path.length===1 && path[0]===id);
    if(!route)report(title+' · 请核对按键顺序 path 和各项技能标识');
    if(!valid(delivery))report(title+' · 请核对街区判定方式 delivery');
    const basics=[],recipes=[];
    if(!Array.isArray(abilities))report(title+' · 单招资料应为数组');
    else for(const def of abilities){
      const {id:key,name,tier:level,description,finish=false,state,airStep=false,acceptedRevision:override}=def||{};
      if(override!==undefined && !revision(override)){
        report(title+' · 请核对单招修订号 '+key);
        continue;
      }
      if(!valid(key) || owners.has(key) && (kind!=='single' || key!==id) || !text(name) || !text(description) ||
          Object.keys(def).some(k=>!['id','name','tier','description','finish','state','airStep','acceptedRevision'].includes(k)) ||
          state!==undefined && (typeof state!=='string' || !valid(state.toLowerCase()) ||
            Object.hasOwn(Object.prototype,state) || delivery!=='authored' || finish) ||
          typeof airStep!=='boolean' || airStep && (delivery!=='authored' || finish || state) ||
          !Number.isInteger(level) || level<1 || level>parseInt(tier,10) ||
          typeof finish!=='boolean' || (finish && kind!=='combo') ||
          kind==='single' && (key!==id || name!==title || level!==parseInt(tier,10))){
        report(title+' · 单招资料不完整');
        continue;
      }
      // In a partial local load, allow the first *playable* definition to
      // survive even if a broken earlier entry claimed its ID.
      if(declared.has(key))report(title+' · 单招标识重复 '+key);
      declared.add(key);
      basics.push(Object.freeze({id:key,name,tier:level,description,finish,
        ...(state ? {state} : {}),...(airStep ? {airStep} : {}),...(override!==undefined ? {acceptedRevision:override} : {})}));
    }
    if(kind==='single' && !basics.length)report(title+' · 缺少可装配的单招资料');
    // Child recipes have their own rank. They inherit the parent's source,
    // discipline and delivery, and contribute their own review links.
    if(!Array.isArray(combos) || combos.length && kind!=='combo')report(title+' · 关联连招资料应为数组');
    else for(const def of combos){
      const {id:key,title:name,tier:level,path:order,acceptedRevision:override}=def||{};
      if(override!==undefined && !revision(override)){
        report(title+' · 请核对关联连招修订号 '+key);
        continue;
      }
      if(!valid(key) || owners.has(key) || !text(name) || !Number.isInteger(level) || level<1 || level>5 ||
          !distinct(order) || order.length<2 || order.length>3 ||
          Object.keys(def).some(k=>!['id','title','tier','path','acceptedRevision'].includes(k)) ||
          declared.has(key) || linked?.includes(key)){
        report(title+' · 关联连招资料无效或标识重复');
        continue;
      }
      declared.add(key);
      recipes.push(Object.freeze({id:key,title:name,tier:level,path:Object.freeze(order.slice()),
        ...(override!==undefined ? {acceptedRevision:override} : {})}));
    }
    const links=[];
    for(const key of linked || []){
      if(delivery==='authored' && !basics.some(b=>b.id===key))report(title+' · 缺少关联单招资料 '+key);
      else links.push(key);
    }
    links.push(...recipes.map(r=>r.id));
    return Object.freeze({id,title,tier,element,kind,source:'Arena/samples/'+source+'.js',
      status:'approved',scope:'visual',approved:true,acceptedRevision,pendingRevision,street:Object.freeze(street.slice()),
      path:Object.freeze(route?path.slice():[]),abilities:Object.freeze(basics),delivery:valid(delivery)?delivery:'',
      ...(links.length || linked ? {linked:Object.freeze(links)} : {}),
      ...(recipes.length ? {combos:Object.freeze(recipes)} : {}),
      dependencies:Object.freeze([...shared,...extras.map(name=>'Arena/samples/'+name+'.js'),
        ...(delivery==='authored' ? ['Arena/core/trial-delivery.js','Arena/core/trials.js'] : [])])});
  }
  // A live desktop refresh requires a complete batch. A newly opened local
  // draft can still show unaffected records and identify an incomplete one.
  A.compileLibrary=(rows,report=message=>{throw Error(message);})=>{
    if(!Array.isArray(rows)){
      report('缺少入库清单 · Arena/content/library/approved.js');
      return Object.freeze([]);
    }
    // Reserve all family IDs first. A malformed child in an earlier
    // decision cannot displace a valid family declared later in the file.
    const owners=new Set(rows.map(row=>row?.id));
    const seen=new Set(),declared=new Set(),paths=new Set();
    const entries=[];
    for(const [i,row] of rows.entries()){
      const {id,title,tier,element,kind,source,extras,linked,street,acceptedRevision=0,pendingRevision=false}=row||{};
      if(!valid(id) || seen.has(id) || declared.has(id) || !text(title) ||
        !(Number.isInteger(tier) && tier>=0 && tier<=5 || typeof tier==='string' && /^[0-5]–[0-5]$/.test(tier) && tier[0]<tier[2]) ||
        typeof element!=='string' || !/^E-\d{2}b?$/.test(element) || !['single','combo'].includes(kind) ||
        !valid(source) || !distinct(extras) || extras.includes(source) ||
        !revision(acceptedRevision) || typeof pendingRevision!=='boolean' ||
        (linked!==undefined && (!distinct(linked) || linked.includes(id)))){
        report('已入库第 '+(i+1)+' 项重复或资料不完整');
        continue;
      }
      const equipped=Array.isArray(street) && street.length===3 && Array.from(street).every(valid);
      if(!equipped)report(title+' · 请补齐街区试练的三个动作槽');
      seen.add(id);
      if(kind==='combo')declared.add(id);
      const decision=entry(row,equipped?street:[],declared,owners,report);
      if(kind==='combo')for(const recipe of [decision,...(decision.combos || [])]){
        const signature=recipe.path.join('/');
        if(paths.has(signature))report(recipe.title+' · 连招按键顺序重复');
        paths.add(signature);
      }
      entries.push(decision);
    }
    return Object.freeze(entries);
  };
  A.artLibrary=A.compileLibrary(A.approvedSkills,message=>{
    A.libraryError ||= message;
    A.routeError ||= message;
  });
  delete A.approvedSkills;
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
    kick:['attack','BP-ATK','M-0007'], punch:['attack','BP-ATK','M-0006'],
    spray:['fire','E-04','M-0010']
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
    metal:{element:'E-01',tier:3,
      trialIssue:()=>typeof A.performance?.grip==='function' ? '' : '缺少持刀手部定位',slots:[
      {single:'metalform',detail:'凝刃持刀，下一次攻击改用刀斩'},
      {branch:'jump',detail:'举刃跃起'},
      {branch:'sweep',detail:'横扫为挥臂攻击参考，新编空中金刃下劈'}
    ]},
    cinder:{element:'E-04',tier:4,
      trialIssue:()=>typeof A.fire?.paint==='function' && typeof A.performance?.hand==='function' ?
        '' : '缺少火焰图层或手部定位',slots:[
      {single:'cindercoat',detail:'周身附火，改变跳跃、攻击或位移的表现'},
      {branch:'jump',detail:'带火前跳，不接攻击时落地收势'},
      {branch:'sweep',detail:'借横扫的转肩挥臂，蹬空后撤，离身火焰化凰掠地'}
    ]}
  };
  const linked = {
    briarbind:{parent:'briar',keys:[2],label:'缠藤',tier:2,detail:'近身落种，缠住单个目标'},
    stratalift:{parent:'strata',keys:[1],label:'浮岩',tier:3,detail:'首岩将对手砸入地面，群岩交叠成丘，只露出头部，岩堆崩开后脱困'},
    stratabreak:{parent:'strata',keys:[3],label:'撼地',tier:3,detail:'跺脚捶地，震起身边错落的岩块'},
    windstepbase:{parent:'windstep',keys:[2],label:'踏风',tier:3,airStep:true,detail:'正常起跳，空中踩风，脚下的风向外掠过，推开近处的对手'},
    tidecall:{parent:'tide',keys:[1],label:'引潮',tier:2,detail:'引水汇流'},
    thunderseed:{parent:'thunder',keys:[1],tier:3,detail:'蓄雷成梭，向前贯出'},
    thunderfall:{parent:'thunder',keys:[3],tier:4,detail:'独立引雷落地'},
    metalform:{parent:'metal',keys:[1],label:'凝刃',tier:3,detail:'持刀待发，按 3 用金刃替代徒手横扫'},
    metalstrike:{parent:'metal',keys:[1,3],tier:3,detail:'持刀后将横扫换成一步斜劈'},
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
  const validId = id => typeof id==='string' && /^[a-z][a-z0-9-]*$/.test(id) && !Object.hasOwn(Object.prototype,id);
  // New studies carry their sources in press order. Normalize to the same
  // slot checks as the original studies, whose pinned contracts take priority.
  function authored(main) {
    const {id,element,tier,inputSources}=main || {};
    if (!validId(id) || main.parent!==undefined || own(linked,id) ||
        !Number.isInteger(tier) || tier<0 || tier>5 ||
        !A.tierGuide?.disciplines?.some(d=>d.storyId===element) ||
        !Array.isArray(inputSources) || !inputSources.length || inputSources.length>3) return;
    const keys=[], slots=[], singles=Object.create(null);
    for (const source of inputSources) {
      const {key,branch,single,ability,detail}=source || {};
      if (![1,2,3].includes(key) || keys.includes(key) || typeof detail!=='string' || !detail.trim() ||
          Object.keys(source).some(k=>!['key','branch','single','tier','ability','detail'].includes(k))) return;
      const story=validId(branch) && own(branches,branch)?.[1];
      if (main.kind==='single') {
        // A standalone elemental action names itself. It is neither a
        // borrowed key nor a child linked back to its own declaration.
        if (inputSources.length!==1 || single!==id || source.tier!==tier || tier<1 ||
            element==='E-08' || ability!==undefined || branch!==undefined) return;
      } else if (ability!==undefined) {
        if (!validId(ability) || ability===id || branch!==undefined || single!==undefined ||
            source.tier!==undefined || element==='E-08') return;
      } else if (single!==undefined) {
        if (!validId(single) || single===id || singles[single] || own(linked,single) || own(bindings,single) ||
            element==='E-08' || (branch!==undefined && story!==element) ||
            !Number.isInteger(source.tier) || source.tier<0 || source.tier>tier) return;
        singles[single]={parent:id,keys:[key],tier:source.tier,detail};
      } else if (!story || !story.startsWith('BP-') || source.tier!==undefined) return;
      keys.push(key);
      slots[key-1]={branch,single,ability,detail};
    }
    return {element,tier,keys,slots,singles};
  }
  const parentPress=(main,spec,key)=>main?.study?.inputs?.[spec.keys ? spec.keys.indexOf(key) : key-1];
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
    return {label:body?ability.name:outcome.name,abilityId:family,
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
  function solo(id,parent,key,spec) {
    const a=art(id), main=art(parent), ref=own(linked,id) || own(spec.singles,id);
    const s=a?.study, input=s?.inputs?.[0], press=parentPress(main,spec,key);
    if (ref?.parent!==parent || ref.keys.length!==1 || ref.keys[0]!==key ||
        a?.id!==id || a.kind!=='single' || a.parent!==parent || !playable(a) ||
        main?.id!==parent || main.kind!=='combo' || a.element!==main.element ||
        a.tier!==ref.tier || a.ready!==main.ready || s===main.study || a.layers===main.layers ||
        s.inputs.length!==1 || !Array.isArray(input) || input.length!==3 ||
        !Array.isArray(press) || press[0]!==key || input[0]!==key || input[2]!==0 ||
        input[1]!==press[1] || input[1]!== (ref.label || a.title)) return;
    return a;
  }
  function inspect(id,resolve,checkChildren=true) {
    const counts={body:0,element:0,total:0};
    if (!validId(id)) return {status:'invalid',rows:[],issues:['招式标识无效'],counts};
    const a=art(id), fixed=own(linked,id), parent=fixed?.parent ?? (own(bindings,id) ? id : a?.parent ?? id);
    const main=validId(parent) && art(parent), spec=main && (own(bindings,parent) || authored(main));
    const child=fixed || own(spec?.singles,id), inputs=a?.study?.inputs;
    const issues=[], rows=[];
    if (!spec && a?.kind==='single' && !a.parent)
      return {status:'invalid',rows,issues:['独立单招 '+id+' 须绑定自身标识与相同阶位'],counts};
    if (!spec || !a || !Array.isArray(inputs))
      return {status:'invalid',rows,issues:['缺少招式或按键来源登记'],counts};
    if (!resolve) {
      let bases;
      if (a.plan?.trialBases!==undefined) {
        const registered=A.artLibrary.some(r=>r.id===parent);
        const accepted=key=>A.skillLibrary?.ability(key) && (A.trials?.base(key) ?? A.skillLibrary.ability(key));
        try { bases=A.authoring.trialBases(a.plan,registered ? accepted : undefined); }
        catch(error){issues.push(error.message);}
      }
      resolve=key=>A.skillLibrary?.ability(key) ?? bases?.get(key);
    }
    const keys=child?.keys || spec.keys || spec.slots.map((_,i)=>i+1);
    const kind=keys.length===1?'single':'combo';
    if (!playable(a) || a.id!==id || a.parent!==child?.parent || a.kind!==kind || a.element!==spec.element ||
        main?.id!==parent || main.parent || main.kind!==(spec.keys?.length===1?'single':'combo') || main.tier!==spec.tier ||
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
    if (!child && checkChildren) {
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
        kind:slot?.single || slot?.ability?'element':'body',status:'complete'};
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
      const press=parentPress(main,spec,key);
      const parentLabel=override?branch(inherited?.branch,spec.element)?.label:text;
      if (child && (!Array.isArray(press) || press[0]!==key || !parentLabel || press[1]!==parentLabel))
        fail('按键与主招绑定冲突');
      if (child && !override && i===keys.length-1) row.detail=child.detail;
      if (slot.branch) {
        const source=branch(slot.branch,spec.element);
        if (source) Object.assign(row,source);
        else fail('缺少有效动作分支 '+slot.branch);
      }
      if (slot.ability) {
        const basic=resolve(slot.ability);
        const requested=Array.isArray(a.plan?.trialBases) && a.plan.trialBases.includes(slot.ability);
        if (!basic || basic.id!==slot.ability || basic.tier>main.tier || basic.ownerId===parent || basic.element!==main.element)
          fail((requested?'缺少有效的试招单招 ':'缺少同系且阶位相符的已入库单招 ')+slot.ability);
        else if (basic.trial && !requested)
          fail('请在方案中明确登记试招单招 '+slot.ability);
        else {
          row.label=basic.name;
          row.abilityId=basic.id;
          row.source=[basic.storyId,basic.id,'K'+basic.tier,...(basic.trial?['待审核单招']:[]),basic.source].join(' · ');
        }
      }
      if (slot.single) {
        const single=slot.single===parent ? main : solo(slot.single,parent,key,spec);
        if (!single) fail('缺少匹配的独立单招 '+slot.single);
        else {
          row.abilityId=slot.single;
          if (!slot.branch) row.label=own(linked,slot.single)?.label || single.title;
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
  // The viewer checks the entire submission. A street trial can still
  // exercise one healthy cut while an alternate combo is being repaired.
  function children(id) {
    const spec=own(bindings,id) || authored(art(id));
    return Object.keys(spec?.singles || {}).concat(
      Object.keys(linked).filter(key=>linked[key].parent===id));
  }
  A.artInputs=Object.freeze({inspect:(id,resolve)=>inspect(id,resolve),
    inspectCut:(id,resolve)=>inspect(id,resolve,false),children,
    airStep:id=>own(linked,id)?.airStep===true || art(id)?.airStep===true,
    trialIssue:id=>own(bindings,id)?.trialIssue?.() || ''});
})();
