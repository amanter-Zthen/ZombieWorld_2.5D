// A street trial gets its own library. The approved catalog stays untouched.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const approved=A.skillLibrary, decisions=A.artLibrary;
  const reserved=new Set(decisions.flatMap(row=>[row.id,...row.abilities.map(a=>a.id),...row.linked || []]));
  const body=new Set(A.catalog.abilities.filter(a=>a.kind==='body').map(a=>a.id));
  // These are experiments on existing deliveries. Their names, ranks,
  // membership and keys still come from the single approval file.
  const revisions=new Set(['rising','briar','thunder','tide']);
  const cache=new Map();
  const art=id=>Object.hasOwn(A.arts,id) ? A.arts[id] : undefined;
  const valid=(value,reason)=>{if(!value)throw Error(reason);};
  const freeze=Object.freeze;
  const hooks=['has','input','advance','offer','step','revise','reset','fallback'];

  function families() {
    const pending=Object.entries(A.arts).filter(([key,a])=>Number.isSafeInteger(a?.ready) &&
      a.ready>0 && !a.parent && !reserved.has(key))
      .sort(([,a],[,b])=>a.ready-b.ready);
    const result=new Map();
    for(const [id,a] of pending){
      const siblings=Object.keys(A.arts).filter(key=>art(key)?.parent===id);
      result.set(id,{id,title:a.title,tier:a.tier,element:a.element,revision:false,
        keys:[...new Set([id,...A.artInputs.children(id),...siblings])]});
    }
    for(const row of decisions)if(revisions.has(row.id)){
      result.set(row.id,{id:row.id,title:row.title,tier:parseInt(row.tier,10),element:row.element,revision:true,
        keys:[row.id,...row.path.filter(key=>!body.has(key))]});
    }
    return result;
  }

  // Recheck the actual study, even when a new submission imports an
  // approved single. A cached ability can outlive a removed source.
  function checkApproved(row) {
    const {id,title,tier,ownerId}=row, combo=row.kind==='combo';
    A.skillProjection.cut(row,id,combo?'combo':'single',title,tier,
      !combo && ownerId!==id ? ownerId : undefined,true);
  }
  function revisionCut(family,id) {
    const row=id===family ? approved.combo(id) : approved.ability(id);
    valid(row,'缺少有效的已入库招式 '+id);
    checkApproved(row);
    return freeze({...row,trial:true,family,revision:true});
  }

  function pendingCut(family,id) {
    const a=art(id);
    valid(a,'缺少关联招式 '+id);
    valid(!reserved.has(id) && !A.catalog.abilities.some(item=>item.id===id),'与正式技能标识冲突 '+id);
    valid(a.id===id && a.parent===(id===family?undefined:family),'招式标识或主招归属不符 '+id);
    valid(Number.isInteger(a.tier) && a.tier>=1 && a.tier<=5,'请核对试招阶位 '+id);
    const {element,tier,kind,title}=a;
    const delivery=a.study?.strike ? 'strike' : 'trial';
    const {inputs}=A.skillProjection.cut({element,delivery},id,kind,title,tier,a.parent,true);
    valid(inputs,'缺少按键来源 '+id);
    const source=art(family).source || 'Arena/samples/'+family+'.js',description=a.idea || title;
    valid(typeof source==='string' && typeof description==='string','请核对招式说明与来源 '+id);
    const row={id,studyId:id,name:title,title,element,storyId:element,tier,delivery,trial:true,
      family,revision:false,description,source};
    if(kind==='single')
      return freeze({...row,kind:'element',ownerId:family,finish:false});
    const path=inputs.map(input=>input.abilityId);
    valid(path.length>=2 && new Set(path).size===path.length,'请核对连招按键顺序 '+id);
    return freeze({...row,kind:'combo',path:freeze(path)});
  }

  function dependencies(row) {
    const {id,delivery}=row;
    // A source may have been edited after the pose and layer registries
    // were built. Check the actual compiled tracks used on the street.
    const layers=A.direction.layers(id), current=art(id)?.layers;
    valid(!current || current.length===layers.length && current.every((layer,i)=>
      layer?.id===layers[i].id && layer.name===layers[i].name && layer.at===layers[i].at),'请重新加载特效图层 '+id);
    const q=A.performance?.frame?.({}, {id,t:A.sequence.studyFor(id).peak})?.q;
    valid(typeof A.performance?.draw==='function' && q?.length && q.every(Number.isFinite),'缺少有效的演出动作 '+id);
    if(delivery!=='trial')return;
    const handler=A.trialDelivery;
    const missing=hooks.find(key=>typeof handler?.[key]!=='function');
    valid(!missing,'缺少街区判定处理器 '+id+' · '+missing);
    valid(handler.has(id),'缺少街区判定处理器 '+id);
    const issue=A.artInputs.trialIssue(row.family);
    valid(!issue,issue+' '+id);
    return handler.fallback(id);
  }

  // Inspect each cut separately, then resolve paths only against working
  // singles. One unavailable sibling never hides another from the drawer.
  function inspect({keys,...parent}) {
    const singles=new Map(approved.abilities.map(row=>[row.id,row]));
    const combos=new Map(approved.combos.map(row=>[row.id,row]));
    const branches=keys.map(id=>{
      const a=art(id), errors=[];
      let row,fallback;
      try {
        row=parent.revision ? revisionCut(parent.id,id) : pendingCut(parent.id,id);
        fallback=dependencies(row);
        if(row.kind==='element')singles.set(id,row);
      } catch(error){errors.push(/[\u4e00-\u9fff]/.test(error?.message) ? error.message : '无法读取招式资料 '+id);}
      const title=row?.title || a?.title || (id===parent.id?parent.title:id);
      const tier=row?.tier ?? a?.tier ?? parent.tier;
      return {id,title,tier,path:row?.path || freeze(row?[id]:[]),errors,row,fallback};
    });
    // A shorter fallback can be required while a longer route waits for
    // its final input. Validate it first, preserving authored menu order.
    const paths=new Map(approved.combos.map(row=>[row.path.join('/'),row.id]));
    for(const branch of [...branches].sort((a,b)=>a.path.length-b.path.length)){
      const {row,errors}=branch;
      if(row?.kind!=='combo' || errors.length)continue;
      for(const key of row.path){
        if(body.has(key))continue;
        const single=singles.get(key), local=branches.find(b=>b.id===key);
        if(local?.errors.length)errors.push(key+' · '+local.errors.join(' / '));
        else if(!single || single.element!==row.element || single.tier>row.tier)
          errors.push('缺少同系且阶位相符的单招 '+key);
        else if(!local){
          const source=single.finish ? approved.combo(single.ownerId) : single;
          try { checkApproved(source);dependencies(source); }
          catch { errors.push('缺少有效的已入库单招演出 '+key); }
        }
      }
      const key=branch.fallback;
      if(key){
        const fallback=branches.find(b=>b.id===key);
        if(!fallback || fallback.errors.length || fallback.path.length>=row.path.length ||
          !fallback.path.every((part,i)=>part===row.path[i]))errors.push('缺少有效的衔接分支 '+key);
      }
      const signature=row.path.join('/'), conflict=paths.get(signature);
      if(conflict && conflict!==row.id)errors.push('与已有按键顺序重复 '+conflict);
      if(!errors.length)paths.set(signature,row.id);
    }
    for(const {row,errors} of branches)if(row?.kind==='combo' && !errors.length)combos.set(row.id,row);
    const info=freeze({...parent,branches:freeze(branches.map(({id,title,tier,path,errors})=>
      freeze({id,title,tier,path,errors:freeze(errors)})))});
    return {info,singles,combos};
  }

  function project({info,singles,combos}) {
    const {id,branches}=info;
    const issues=branches.flatMap(b=>b.errors.map(error=>b.id+' · '+error));
    const stamp=JSON.stringify([issues,...[...singles.values(),...combos.values()].filter(row=>row.trial)]);
    if(cache.get(id)?.stamp!==stamp){
      const library=A.skillProjection.project(singles,combos,[...approved.errors,...issues]);
      cache.set(id,{stamp,library});
    }
    return cache.get(id).library;
  }

  function library(id) {
    const family=families().get(id);
    if(family)return project(inspect(family));
  }
  function prepare(id,branchId=id) {
    const family=families().get(id), result=family && inspect(family);
    const branch=result?.info.branches.find(b=>b.id===branchId);
    const errors=branch?.errors || freeze([family?'该主招没有此分支':'找不到待审核的招式']);
    const path=branch?.path || freeze([]), slots=[];
    if(!errors.length){
      slots.push(...path);
      // Leave a two-key fallback playable without equipping its third edge.
      for(const key of ['attack','dash','jump']){
        if(slots.length===3)break;
        if(slots.includes(key) || !body.has(key))continue;
        if(path.length===2 && result.info.branches.some(b=>b.path.length===3 && b.path[2]===key &&
          path.every((part,i)=>part===b.path[i])))continue;
        slots.push(key);
      }
    }
    while(slots.length<3)slots.push(null);
    return freeze({ok:!errors.length,errors,id,revision:family?.revision ?? false,title:branch?.title || '',
      branchId,path,slots:freeze(slots),tier:branch?.tier ?? 0,library:errors.length?undefined:project(result)});
  }
  A.trials=freeze({list:()=>freeze(Array.from(families().values(),f=>inspect(f).info)),prepare,library});
})();
