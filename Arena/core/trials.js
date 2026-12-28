// A street trial gets its own library. The approved catalog stays untouched.
(() => {
  'use strict';
  const A=globalThis.Arena;
  A.skillProjection.finalize();
  const approved=A.skillLibrary, decisions=A.artLibrary;
  const parents=new Map(decisions.map(row=>[row.id,row]));
  const owners=new Map(decisions.flatMap(row=>[row.id,...row.abilities.map(a=>a.id),...(row.linked || [])]
    .map(id=>[id,row.id])));
  const paths=new Map(approved.combos.map(row=>[row.path.join('/'),row.id]));
  const catalog=new Set(A.catalog.abilities.map(a=>a.id));
  const body=new Set(A.catalog.abilities.filter(a=>a.kind==='body').map(a=>a.id));
  const cache=new Map(),singleRows=new WeakMap();
  const art=id=>Object.hasOwn(A.arts,id) ? A.arts[id] : undefined;
  const valid=(value,reason)=>{if(!value)throw Error(reason);};
  const reason=(error,id)=>/[\u4e00-\u9fff]/.test(error?.message)?error.message:'无法读取招式资料 '+id;
  const freeze=Object.freeze;
  const {dependencies}=A.skillProjection;
  const byId=(a,b)=>a<b?-1:a>b?1:0;
  const unlinked=id=>'主招 '+id+' 已入库，请将新分支登记为独立草稿或明确指定修订目标';

  function families() {
    // Index children once. A damaged sibling still belongs to its family
    // even when its own readiness field is missing.
    const pending=[],children=new Map();
    for(const [id,a] of Object.entries(A.arts)){
      if(a?.parent){
        if(!children.has(a.parent))children.set(a.parent,[]);
        children.get(a.parent).push(id);
      }else if(Number.isSafeInteger(a?.ready) && a.ready>0 && !owners.has(id))pending.push([id,a]);
    }
    pending.sort(([i,a],[j,b])=>a.ready-b.ready || byId(i,j));
    const result=new Map();
    for(const [id,a] of pending){
      result.set(id,{id,title:a.title,tier:a.tier,element:a.element,revision:false,
        keys:[...new Set([id,...A.artInputs.children(id),...(children.get(id) || [])])]});
    }
    for(const row of decisions)if(row.pendingRevision){
      result.set(row.id,{id:row.id,title:row.title,tier:parseInt(row.tier,10),element:row.element,revision:true,
        keys:[...new Set([row.id,...(row.linked || []),...row.path.filter(key=>!body.has(key) &&
          !approved.ability(key)?.finish)])]});
    }
    // A child cannot extend a shipped family just by naming its parent.
    // Keep the attempted submission visible, with a repair at the source.
    for(const [id,keys] of children){
      const row=parents.get(id);
      if(!row)continue;
      for(const key of keys){
        const a=art(key);
        if(owners.has(key) || !Number.isSafeInteger(a.ready) || a.ready<=0)continue;
        if(!result.has(id))result.set(id,{id,title:row.title,tier:parseInt(row.tier,10),
          element:row.element,revision:false,keys:[]});
        result.get(id).keys.push(key);
      }
    }
    return result;
  }

  // Recheck the actual study, even when a new submission imports an
  // approved single. A cached ability can outlive a removed source.
  function checkApproved(row) {
    const {id,title,tier,ownerId}=row, combo=row.kind==='combo';
    const {inputs}=A.skillProjection.cut(row,id,combo?'combo':'single',title,tier,
      ownerId!==id ? ownerId : undefined,true);
    const path=combo?row.path:[id];
    if(inputs)valid(inputs.length===path.length && inputs.every((input,i)=>input.abilityId===path[i]),
      '原招按键来源不符 '+id);
  }
  function revisionCut(family,id) {
    const row=approved.combo(id) || approved.ability(id);
    valid(row,'缺少有效的已入库招式 '+id);
    checkApproved(row);
    return freeze({...row,trial:true,family,revision:true});
  }

  function pendingCut(family,id,resolve) {
    const a=art(id);
    valid(a,'缺少关联招式 '+id);
    valid(!owners.has(id) && !catalog.has(id),'与正式技能标识冲突 '+id);
    valid(a.id===id && a.parent===(id===family?undefined:family),'招式标识或主招归属不符 '+id);
    valid(Number.isInteger(a.tier) && a.tier>=1 && a.tier<=5,'请核对试招阶位 '+id);
    const {element,tier,kind,title}=a;
    const delivery=a.study?.strike ? 'strike' : 'trial';
    const {inputs}=A.skillProjection.cut({element,delivery},id,kind,title,tier,a.parent,true,resolve);
    valid(inputs,'缺少按键来源 '+id);
    const source=art(family).source || 'Arena/samples/'+family+'.js',description=a.idea || title;
    valid(typeof source==='string' && typeof description==='string','请核对招式说明与来源 '+id);
    const row={id,ownerId:family,studyId:id,name:title,title,element,storyId:element,tier,delivery,trial:true,
      family,revision:false,description,source};
    if(kind==='single'){
      valid(inputs.length===1 && inputs[0].abilityId===id,'单招必须绑定自身标识 '+id);
      const single={...row,kind:'element',finish:false,...(A.artInputs.airStep(id) ? {airStep:true} : {})};
      // Share the immutable row, never a cached validation result.
      const previous=singleRows.get(a);
      if(previous && previous.airStep===single.airStep && Object.keys(single).every(k=>single[k]===previous[k]))
        return previous;
      singleRows.set(a,freeze(single));
      return single;
    }
    const path=inputs.map(input=>input.abilityId);
    valid(path.length>=2 && new Set(path).size===path.length,'请核对连招按键顺序 '+id);
    return freeze({...row,kind:'combo',path:freeze(path)});
  }

  function checkRoute(row,resolve){
    const entry=row.path?row:{...row,path:[row.id]},a=art(row.id);
    const issue=A.skillProjection.routeIssue(entry,resolve);
    valid(!issue,issue);
    if(a?.plan!==undefined){
      valid(typeof A.authoring?.checkCut==='function','缺少招式方案检查模块');
      const error=A.authoring.checkCut(entry,a,resolve);
      valid(!error,error);
    }
  }

  // Only an independent, ready single can cross submission boundaries.
  // Never open a second game, install a family or follow a chain of drafts.
  function base(id){
    const existing=approved.ability(id);
    if(existing){
      const source=existing.finish ? approved.combo(existing.ownerId) : existing;
      try { checkApproved(source);dependencies(source);checkRoute(source,approved.ability); }
      catch(error){throw Error('缺少有效的已入库单招演出 '+id+' · '+reason(error,id));}
      return existing;
    }
    const a=art(id);
    valid(a?.kind==='single' && a.parent===undefined && Number.isSafeInteger(a.ready) && a.ready>0,
      '缺少已完成的独立试招单招 '+id);
    valid(a.plan?.trialBases===undefined,'试招单招不能再借用其他待审核招式 '+id);
    valid(!Array.isArray(A.revisions) || !A.revisions.some(r=>r?.id===id && r.ready!==0),'试招单招与修订标识重复 '+id);
    try {
      const row=pendingCut(id,id);
      dependencies(row);
      checkRoute(row,key=>key===id?row:approved.ability(key));
      return row;
    } catch(error){throw Error('试招单招 '+id+' · '+reason(error,id));}
  }

  // Reuse an import within one pass over a review page. A later press or
  // reload starts a fresh pass so removing a base takes effect immediately.
  function baseLookup(){
    const checked=new Map();
    return id=>{
      if(!checked.has(id))checked.set(id,base(id));
      return checked.get(id);
    };
  }

  // Inspect each cut separately, then resolve paths only against working
  // singles. One unavailable sibling never hides another from the drawer.
  function inspect({keys,...parent},lookup=baseLookup()) {
    // Only build the local differences here. Copy the full catalog once,
    // when somebody actually opens a playable trial.
    const singles=new Map(),combos=new Map(),used=new Map();
    const resolve=id=>singles.get(id) || approved.ability(id);
    const branches=keys.map(id=>{
      const a=art(id), errors=[];
      let row,fallback,bases;
      try {
        if(parents.has(parent.id) && !owners.has(id))throw Error(unlinked(parent.id));
        if(!parent.revision && parent.id===id && a?.kind==='single'){
          row=lookup(id);
          singles.set(id,row);
        }else{
          if(!parent.revision && a?.plan?.trialBases!==undefined)bases=A.authoring.trialBases(a.plan,lookup);
          row=parent.revision ? revisionCut(parent.id,id) :
            pendingCut(parent.id,id,key=>approved.ability(key) ?? bases?.get(key));
          fallback=dependencies(row);
          if(row.kind==='element'){
            checkRoute(row,key=>key===id?row:resolve(key));
            singles.set(id,row);
          }
        }
      } catch(error){errors.push(reason(error,id));}
      // A damaged revision can still show the approved title, tier and
      // exact input path. Only the checked row may enter the trial.
      const meta=row || (parent.revision && (approved.combo(id) || approved.ability(id)));
      const title=meta?.title || a?.title || (id===parent.id?parent.title:id);
      const tier=meta?.tier ?? a?.tier ?? parent.tier;
      return {id,title,tier,path:meta?.path || freeze(meta?[id]:[]),errors,row,fallback,bases};
    });
    // A shorter fallback can be required while a longer route waits for
    // its final input. Validate it first, preserving authored menu order.
    const localById=new Map(branches.map(b=>[b.id,b]));
    for(const branch of [...branches].sort((a,b)=>a.path.length-b.path.length)){
      const {row,errors,bases}=branch;
      if(row?.kind!=='combo' || errors.length)continue;
      const input=key=>resolve(key) ?? bases?.get(key);
      for(const key of row.path){
        if(body.has(key))continue;
        const single=input(key), local=localById.get(key);
        if(local?.errors.length)errors.push(key+' · '+local.errors.join(' / '));
        else if(!single || single.element!==row.element || single.tier>row.tier)
          errors.push('缺少同系且阶位相符的单招 '+key);
        else if(!local && !bases?.has(key)){
          try { lookup(key); }
          catch(error){errors.push(reason(error,key));}
        }
      }
      const key=branch.fallback;
      if(key){
        const fallback=localById.get(key);
        if(!fallback || fallback.errors.length || fallback.path.length>=row.path.length ||
          !fallback.path.every((part,i)=>part===row.path[i]))errors.push('缺少有效的衔接分支 '+key);
      }
      if(!errors.length){
        try { checkRoute(row,input); }
        catch(error){errors.push(reason(error,row.id));}
      }
      const signature=row.path.join('/'), conflict=used.get(signature) || paths.get(signature);
      if(conflict && conflict!==row.id)errors.push('与已有按键顺序重复 '+conflict);
      if(!errors.length)used.set(signature,row.id);
    }
    for(const {row,errors,bases} of branches)if(row?.kind==='combo' && !errors.length){
      combos.set(row.id,row);
      if(bases)for(const [key,base] of bases)if(base.trial)singles.set(key,base);
    }
    const info=freeze({...parent,branches:freeze(branches.map(({id,title,tier,path,errors})=>
      freeze({id,title,tier,path,errors:freeze(errors)})))});
    return {info,singles,combos};
  }

  function project({info,singles,combos}) {
    const {id,branches}=info;
    const issues=branches.flatMap(b=>b.errors.map(error=>b.id+' · '+error));
    const stamp=JSON.stringify([issues,...singles.values(),...combos.values()]);
    if(cache.get(id)?.stamp!==stamp){
      const merge=(rows,local)=>new Map([...rows.map(row=>[row.id,row]),...local]);
      const library=A.skillProjection.project(merge(approved.abilities,singles),merge(approved.combos,combos),
        [...approved.errors,...issues]);
      cache.set(id,{stamp,library});
    }
    return cache.get(id).library;
  }

  function library(id) {
    const draft=A.revisionPlans?.prepare(id,id);
    if(draft!==undefined)return draft.library;
    const family=families().get(id);
    if(family){
      const result=inspect(family);
      if(result.singles.size || result.combos.size)return project(result);
    }
  }
  function prepare(id,branchId=id) {
    const draft=A.revisionPlans?.prepare(id,branchId);
    if(draft!==undefined)return draft;
    const family=families().get(id), result=family && inspect(family);
    const branch=result?.info.branches.find(b=>b.id===branchId);
    const errors=branch?.errors || freeze([family?'该主招没有此分支':'找不到待审核的招式']);
    const path=branch?.path || freeze([]), slots=[], library=errors.length?undefined:project(result);
    if(!errors.length){
      slots.push(...path);
      // Leave a two-key fallback playable without equipping its third edge.
      for(const key of ['attack','dash','jump']){
        if(slots.length===3)break;
        if(slots.includes(key) || !body.has(key))continue;
        if(path.length===2){
          const longer=b=>b.path.length===3 && b.path[2]===key && path.every((part,i)=>part===b.path[i]);
          if(library.matches([...path,key],branch.tier).some(longer) ||
              A.catalog.routes.some(r=>longer(r) && A.guidedRoute(r,{guided:true,mode:'free',tier:branch.tier})))continue;
        }
        slots.push(key);
      }
    }
    while(slots.length<3)slots.push(null);
    return freeze({ok:!errors.length,errors,id,revision:family?.revision ?? false,title:branch?.title || '',
      branchId,path,slots:freeze(slots),tier:branch?.tier ?? 0,library});
  }
  function list(){
    const lookup=baseLookup();
    const groups=Array.from(families().values(),f=>inspect(f,lookup).info);
    return freeze(groups.concat(A.revisionPlans?.list() ?? []));
  }

  // A family exposes its related cuts for navigation. Only the owning
  // submission contributes a decision, even if other paths import it.
  function batch({order=A.reviewOrder,page=0}={}){
    const index=new Map();
    for(const family of families().values())for(const id of family.keys){
      const owner=owners.get(id);
      if(owner && owner!==family.id)continue;
      const cut=art(id),ready=cut?.ready ?? art(family.id)?.ready;
      // An invalid source may claim another submission as its own child.
      if(!index.has(id) || family.id===id || family.id===cut?.parent)
        index.set(id,{family,ready:Number.isSafeInteger(ready)?ready:0});
    }
    // A claimed revision takes precedence just as in prepare(), including
    // the diagnostic when its submission ID collides with another cut.
    for(const family of A.revisionPlans?.list() ?? [])for(const branch of family.branches){
      const ready=branch.ready ?? family.ready;
      index.set(branch.id,{family,branch,ready:Number.isSafeInteger(ready)?ready:0});
    }
    const ids=Array.isArray(order)?[...new Set(order)]:[...index.keys()].sort((a,b)=>
      index.get(a).ready-index.get(b).ready || byId(a,b));
    const total=ids.length,pages=Math.ceil(total/10);
    page=Number.isSafeInteger(page)?Math.max(0,Math.min(page,pages-1)):0;
    // Inspect a visible family once, including the dependencies of its
    // visible cuts. This skips pose sampling for other pending families.
    const visible=new Map(),lookup=baseLookup();
    const items=ids.slice(page*10,page*10+10).map(branchId=>{
      const entry=index.get(branchId);
      if(!entry)return freeze({familyId:branchId,branchId,title:branchId,tier:0,element:'',path:freeze([]),
        revision:false,errors:freeze(['找不到待审核的招式，请核对标识和脚本加载顺序'])});
      const {family}=entry;
      if(!entry.branch && !visible.has(family))visible.set(family,inspect(family,lookup).info.branches);
      const branch=entry.branch || visible.get(family).find(b=>b.id===branchId);
      return freeze({familyId:family.id,branchId,title:branch.title,tier:branch.tier,element:family.element,
        path:branch.path,revision:family.revision,errors:branch.errors,
        ...(branch.targetId?{targetId:branch.targetId}:{})});
    });
    return freeze({items:freeze(items),total,page,pages});
  }
  A.trials=freeze({list,batch,prepare,library,base});
})();
