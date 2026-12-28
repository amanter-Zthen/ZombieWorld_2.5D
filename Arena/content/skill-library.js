// Resolve approvals after the pose tracks and studies have registered.
// The legacy catalog and the player's configuration keep their identities.
(() => {
  'use strict';
  const A=globalThis.Arena,originals=A.arts;
  const rows=A.artLibrary || [], errors=A.libraryError ? [A.libraryError] : [];
  const abilities=new Map(), combos=new Map(), paths=new Set();
  const catalog=new Map(A.catalog.abilities.map(item=>[item.id,item]));
  const ability=id=>abilities.get(id);
  const minimum=row=>parseInt(row.tier,10);
  const check=(condition,reason)=>{if(!condition)throw Error(reason);};
  // The attack transfer currently commits a two-input strike. A longer
  // path needs a second-action handoff when the final input is omitted.
  function prefixIssue({delivery,path}){
    return delivery==='strike' && path.length===3 && path[0]==='attack'
      ? '攻击起手的三键打击尚未支持漏按第三键时独立完成 '+path[1]+'，请先接入第二键的动作与判定' : '';
  }
  // Use each caller's own projection. A draft can have a local single
  // whose ID has never appeared in the ordinary library.
  function routeIssue(row,resolve=ability){
    const {id,tier,element,path}=row || {};
    if(typeof id!=='string' || !id)return '缺少招式标识';
    if(!Array.isArray(path) || path.length<1 || path.length>3 || new Set(path).size!==path.length ||
      !path.every(key=>typeof key==='string' && key))
      return '请使用一至三个不重复的技能按键';
    if(!Number.isInteger(tier) || tier<1 || tier>5)return '请核对招式阶位 '+id;
    if(path.length===1)return path[0]===id && element!=='E-08' ? '' : '独立单招须使用自身的元素技能标识 '+id;
    const missing=prefixIssue(row);
    if(missing)return missing;
    for(const key of path){
      if(catalog.get(key)?.kind==='body')continue;
      const single=resolve(key);
      if(!single || single.id!==key || !Number.isInteger(single.tier) || single.tier<1)return '缺少可装配的单招 '+key;
      if(single.element!==element)return '单招 '+key+' 与连招 '+id+' 的元素不符';
      if(single.tier>tier)return '单招 '+key+' 需要达到 K'+single.tier;
      const issue=A.deliveryIssue(row,single);
      if(issue)return issue;
      // A finisher enters its source animation partway through. A cue
      // before that point has already closed when the first key arrives.
      if(single.finish && key===path[0]){
        const start=A.sequence.studyFor(single.studyId)?.inputs?.at(-1)?.[2];
        const cue=A.sequence.studyFor(id)?.inputs?.[1]?.[2];
        if(cue<start)return '收尾单招 '+key+' 从第 '+start+' 帧起手，第二键时机过早';
      }
    }
    return '';
  }
  function checkRoute(row,art){
    const issue=routeIssue(row,ability);
    check(!issue,issue);
    if(art?.plan===undefined)return;
    check(typeof A.authoring?.checkCut==='function','缺少招式方案检查模块 '+row.id);
    const error=A.authoring.checkCut(row,art,key=>key===row.id && row.path.length===1 ? row : ability(key));
    check(!error,error);
  }
  function resolve(id,build) {
    try { build(); }
    catch(error) {
      errors.push(id+' · '+(/[\u4e00-\u9fff]/.test(error?.message) ? error.message : '请核对招式资料和动作来源'));
    }
  }
  function track(keys,end,labels=false){
    return Array.isArray(keys) && keys.length && keys.every((key,i)=>Array.isArray(key) &&
      Number.isInteger(key[0]) && key[0]<=end && (i ? key[0]>keys[i-1][0] : key[0]===0) &&
      (labels ? typeof key[1]==='string' && !!key[1].trim() :
        Number.isFinite(key[1]) && (key.length===2 || key.length===3 && Number.isFinite(key[2]))));
  }

  // Validate one cut at a time. A missing sibling must not hide a working
  // single from a different tier. A rehearsal by itself proves no contact.
  function cut(row,id,kind,name,tier,parent,trial=false,resolve=ability) {
    const art=A.arts[id], study=A.sequence.studyFor(id), layers=A.direction.layers(id);
    check(A.tierGuide.disciplines.some(d=>d.storyId===row.element),'元素来源无效');
    check(study && layers?.length && Array.isArray(study.inputs) && study.inputs.length &&
      track(study.x,study.end) && (!art || track(study.z,study.end)) && track(study.beats,study.end,true),
      '缺少动作、按键或特效图层');
    const {join,contact,peak,hold,end,response}=study;
    check(!('cover' in study) && (!art || !('cover' in art)),'遮挡方式只能填写在 plan.contact.cover '+id);
    check(!('intercept' in study) || art?.plan!==undefined,'沿线截击须登记打击判定区和遮挡方式 '+id);
    check(!('pursuit' in study) || art?.plan!==undefined,'追击须登记步幅和多组打击判定区 '+id);
    // Revision scopes replace the art table for a single performance.
    // A visual revision cannot change the admitted terrain policy.
    if(trial && art!==originals?.[id])
      check(art?.plan?.contact?.cover===originals?.[id]?.plan?.contact?.cover,'修订须保留原有遮挡方式 '+id);
    check(study.surge===undefined || art?.plan?.contact?.zones!==undefined,'冲刺聚拢须登记打击判定区 '+id);
    const setup=(row.delivery==='authored' || trial && row.delivery==='trial') && contact===-1;
    // A planted strike may release the caster while its detached zones
    // wait for contact. The authoring gate checks the zone clocks.
    const detached=kind==='single' && row.delivery==='strike' && art?.plan?.contact?.detached===true;
    const earliestRelease=detached ? join : Math.max(0,contact);
    check([join,contact,peak,hold,end].every(Number.isInteger) && (setup ?
      join===0 && hold===0 && response===null && peak>0 && peak<end :
      join>=0 && join<=contact &&
      contact<=peak && peak<end && hold>=0 && response?.span>0 &&
      [response.span,response.push,response.lift,response.hang].every(Number.isFinite)) &&
      (study.recoverAt===undefined || Number.isInteger(study.recoverAt) && study.recoverAt>=earliestRelease && study.recoverAt<=end),
      '请核对命中、受击与收招时机');
    let inputs;
    if(art){
      check(art.kind===kind && art.title===name && art.tier===tier && art.element===row.element &&
        art.parent===parent,'演出名称、阶位、元素或归属不符');
      check(layers.every(l=>l.id && l.name && Number.isInteger(l.at) && l.at>=0 && l.at<=end) &&
        new Set(layers.map(l=>l.id)).size===layers.length,'请检查图层与独看帧');
      const report=trial ? A.artInputs.inspectCut(id,resolve) :
        row.delivery==='authored' ? A.artInputs.inspectCut(id,ability) : A.artInputs.inspect(id,ability);
      check(report.status==='complete',report.issues.join(' / '));
      inputs=report.rows;
    }
    // Both trial and admission skip plan validation for legacy records.
    // A three-element strike needs an explicit result for the second press.
    if(art?.plan===undefined)check(!('handback' in study) &&
      !(row.delivery==='strike' && inputs?.length===3 && inputs.every(input=>input.kind==='element')),
      '纯元素三键打击与漏按回接须登记招式方案 '+id);
    check(!study.strike || row.delivery==='strike','判定方式与命中动作冲突');
    switch(row.delivery){
      case 'authored':
        check(art,'缺少已入库的独立演出 '+id);
        break;
      case 'trial':
        check(trial && art,'尚未支持该街区判定方式');
        break;
      case 'strike': {
        const outcome=A.outcomeById(study.strike), motion=A.motionById(outcome?.motionId);
        check(outcome?.hit && motion?.active>0 && Number.isInteger(study.fade) &&
          contact<study.fade && study.fade<=end,'缺少可用的命中动作或结束帧');
        break;
      }
      case 'orb':
        check(!art && kind==='single' && row.element==='E-06' && Number.isInteger(study.release) &&
          study.release>0 && study.release<contact,'缺少风球离手时机');
        break;
      case 'bind':
        check(row.element==='E-02' && typeof art?.react==='function' &&
          Number.isInteger(study.unbind) && study.unbind>contact,'缺少缠绕与解缚动作');
        break;
      case 'thunder':
      case 'tide':
        check(row.element===(row.delivery==='thunder'?'E-07':'E-03') && typeof art?.react==='function',
          '缺少相应的雷系或水系动作');
        if(row.delivery==='tide'){
          check(typeof art.frontAt==='function','缺少水系前沿轨迹');
          if(row.acceptedRevision>0 || trial)check(typeof art.waterAt==='function','缺少修订水流轨迹');
        }
        break;
      default: throw Error('尚未支持该街区判定方式');
    }
    return {art,study,inputs};
  }

  // Check the compiled presentation and the actual handler. A partially
  // loaded script may advertise a study before it can receive input.
  const hooks=['has','input','advance','offer','step','revise','reset','fallback','stateFor','releaseFrame'];
  function dependencies({id,delivery,family,ownerId}) {
    const layers=A.direction.layers(id),current=A.arts[id]?.layers;
    check(!current || current.length===layers.length && current.every((layer,i)=>
      layer?.id===layers[i].id && layer.name===layers[i].name && layer.at===layers[i].at),'请重新加载特效图层 '+id);
    const q=A.performance?.frame?.({}, {id,t:A.sequence.studyFor(id).peak})?.q;
    check(typeof A.performance?.draw==='function' && q?.length && q.every(Number.isFinite),'缺少有效的演出动作 '+id);
    if(delivery!=='trial' && delivery!=='authored')return;
    const handler=A.trialDelivery, missing=hooks.find(key=>typeof handler?.[key]!=='function');
    check(!missing,'缺少街区判定处理器 '+id+' · '+missing);
    check(handler.has(id),'缺少街区判定处理器 '+id);
    const release=handler.releaseFrame(id);
    check(Number.isInteger(release) && release>0 && release<=A.sequence.studyFor(id).end,'请核对动作放行帧 '+id);
    const issue=A.artInputs.trialIssue(family || ownerId);
    check(!issue,issue+' '+id);
    return handler.fallback(id);
  }

  // Resolve every definition first. A combo may refer to a single approved
  // later in the same file, or share it with several other combos.
  function single(row,def){
    const {id,name,tier,description,finish,state,airStep=false,acceptedRevision=row.acceptedRevision}=def;
    const ownerId=row.id, studyId=finish?ownerId:id;
    check(!catalog.has(id) && !abilities.has(id) && row.element!=='E-08','单招标识或元素冲突');
    if(finish){
      check(row.delivery==='strike' && row.path.at(-1)===id && !row.linked?.includes(id),
        '单独收尾必须使用连招末位的命中动作');
      const {study}=cut(row,ownerId,'combo',row.title,minimum(row));
      const [,label,at]=study.inputs.at(-1);
      check(label===name && at<=study.join,'收尾名称或时机不符');
    }else{
      const parent=row.kind==='combo'?ownerId:undefined;
      check(!parent || row.linked?.includes(id),'缺少关联单招登记');
      const {study,art,inputs}=cut({...row,acceptedRevision},id,'single',name,tier,parent);
      check(study.inputs.length===1 && study.inputs[0][1]===name && study.inputs[0][2]===0 &&
        (!inputs || inputs[0].abilityId===id),
        '独立单招按键不符');
      checkRoute({id,ownerId,element:row.element,tier,path:[id],delivery:row.delivery},art);
      if(row.delivery==='authored'){
        check(airStep===A.artInputs.airStep(id),'请核对空中衔接登记 '+id);
        if(airStep){
          const second=A.arts[id].second;
          check(second && Number.isInteger(second.end) && Number.isInteger(second.recoverAt) &&
            second.recoverAt>0 && second.recoverAt<=second.end && track(second.z,second.end),
            '缺少有效的二次腾空动作 '+id);
        }
        dependencies({id,ownerId,delivery:row.delivery});
        const rule=A.trialDelivery.stateFor(id);
        if(rule?.field==='emberStock')check(typeof art.reserve==='function' &&
          typeof A.trialDelivery.spendEmber==='function','缺少焰刃储备的演出或消耗处理器 '+id);
        // A setup grants during windup. A damaging opener may bank its
        // declared state after contact, through the release tick itself.
        const release=A.trialDelivery.releaseFrame(id);
        const timing=study.contact===-1 ? rule && rule.at<release :
          !rule || (art.plan?.state?.field===state && rule.at>study.contact && rule.at<=release);
        check(rule?.field===state && timing && (!rule || Number.isInteger(rule.at) && rule.at>=0 &&
          Number.isInteger(rule.ticks) && rule.ticks>0),'请核对起手状态与生效时机 '+id);
        if(rule)check(typeof A.trialDelivery.heldOpener==='function','缺少街区判定处理器 '+id+' · heldOpener');
      }
    }
    abilities.set(id,Object.freeze({id,name,title:name,tier,kind:'element',description,ownerId,studyId,finish,
      element:row.element,storyId:row.element,source:row.source,delivery:row.delivery,
      acceptedRevision,...(state ? {state} : {}),...(airStep ? {airStep} : {})}));
  }

  function combo(row,recipe){
    const {element,source,delivery}=row, ownerId=row.id;
    const {id,title,path,acceptedRevision=row.acceptedRevision}=recipe, tier=minimum(recipe);
    check(!combos.has(id) && !abilities.has(id),'连招标识重复 '+id);
    const {art,study,inputs}=cut({...row,acceptedRevision},id,'combo',title,tier,id===ownerId?undefined:ownerId);
    check(tier>=1 && path.length===study.inputs.length && path.length>=2,'连招阶位或按键数不符');
    checkRoute({id,ownerId,element,tier,path,delivery},art);
    if(delivery!=='authored')for(const key of row.linked || []){
      const linked=A.arts[key];
      check(linked?.parent===id && A.artInputs.inspect(key,ability).status==='complete',
        '缺少有效关联演出 '+key);
    }
    for(const [i,key] of path.entries()){
      if(inputs)check(inputs[i].abilityId===key,'按键来源与连招顺序不符 '+key);
      else {
        // Original cuts predate artInputs. Their labels include the older
        // forward-dive cue at the start of a physical dash.
        const [,label,at]=study.inputs[i];
        check(label===(ability(key) || catalog.get(key)).name || (key==='dash' && label==='前扑' && at===study.dash?.[0]),
          '排练按键与连招顺序不符 '+key);
      }
    }
    const signature=path.join('/');
    check(!paths.has(signature),'与已有连招按键顺序重复');
    let setupId;
    if(delivery==='authored'){
      const fallback=dependencies({id,ownerId,delivery});
      const setup=row.abilities.find(a=>a.state);
      if(setup){
        check(path[0]===setup.id && ability(setup.id)?.state===setup.state,'缺少起手状态 '+setup.id);
        setupId=setup.id;
      }
      if(fallback){
        const shorter=combos.get(fallback);
        check(shorter?.ownerId===ownerId && shorter.tier<=tier && shorter.path.length<path.length &&
          shorter.path.every((key,i)=>key===path[i]),'缺少有效的衔接分支 '+fallback);
      }
    }
    paths.add(signature);
    const description=art?.idea || A.designs?.byId?.(id)?.idea || title;
    combos.set(id,Object.freeze({id,name:title,title,tier,element,storyId:element,kind:'combo',
      path,description,source,studyId:id,ownerId,delivery,acceptedRevision,...(setupId ? {setupId} : {})}));
  }

  function compile(decisions){
    for(const row of decisions)for(const def of row.abilities)resolve(def.id,()=>single(row,def));
    for(const row of decisions)if(row.kind==='combo'){
      const recipes=[row,...(row.combos || [])];
      // A short fallback is a real recipe. Resolve it before any route
      // that needs it, then expose the original family order to the UI.
      for(const recipe of [...recipes].sort((a,b)=>a.path.length-b.path.length))
        resolve(recipe.id,()=>combo(row,recipe));
    }
    const ordered=new Map();
    for(const row of decisions)for(const {id} of [row,...(row.combos || [])])
      if(combos.has(id))ordered.set(id,combos.get(id));
    return project(abilities,ordered,errors);
  }

  // Both permanent and per-game libraries own private indexes. Callers can
  // replace a record in their input map without changing a running game.
  function project(singles,routes,issues) {
    const byKey=new Map(singles), byRoute=new Map(routes);
    const list=Object.freeze([...byRoute.values()]), empty=Object.freeze([]);
    function matches(slots,tier) {
      if(!Array.isArray(slots) || slots.length>3 || !Number.isInteger(tier) || tier<1 || tier>5)return empty;
      const occupied=slots.filter(id=>id!==null), equipped=new Set(occupied);
      if(equipped.size!==occupied.length)return empty;
      return Object.freeze(list.filter(route=>route.tier<=tier && route.path.every(id=>equipped.has(id))));
    }
    return Object.freeze({abilities:Object.freeze([...byKey.values()]),combos:list,
      ability:id=>byKey.get(id),combo:id=>byRoute.get(id),matches,errors:Object.freeze([...issues])});
  }
  // The desktop loads the legacy practice adapter before the shared
  // delivery module. Publish a complete checked snapshot once it exists.
  let deferred=rows.some(row=>row.delivery==='authored') && !A.trialDelivery;
  const initialErrors=errors.length;
  function finalize(){
    if(deferred){
      deferred=false;
      abilities.clear();combos.clear();paths.clear();errors.length=initialErrors;
      A.skillLibrary=compile(rows);
    }
    if(errors.length)A.libraryError ||= errors[0];
  }
  A.skillProjection=Object.freeze({project,cut,dependencies,routeIssue,prefixIssue,finalize});
  A.skillLibrary=compile(deferred ? rows.filter(row=>row.delivery!=='authored') : rows);
  if(!deferred)finalize();
})();
