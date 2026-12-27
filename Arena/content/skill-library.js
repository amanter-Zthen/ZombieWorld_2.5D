// Resolve approvals after the pose tracks and studies have registered.
// The legacy catalog and the player's configuration keep their identities.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const rows=A.artLibrary || [], errors=A.libraryError ? [A.libraryError] : [];
  const abilities=new Map(), combos=new Map(), paths=new Set();
  const catalog=new Map(A.catalog.abilities.map(item=>[item.id,item]));
  const ability=id=>abilities.get(id);
  const minimum=row=>parseInt(row.tier,10);
  const check=(condition,reason)=>{if(!condition)throw Error(reason);};
  function resolve(id,build) {
    try { build(); }
    catch(error) { errors.push(id+' · '+error.message); }
  }
  function track(keys,end,labels=false){
    return Array.isArray(keys) && keys.length && keys.every((key,i)=>Array.isArray(key) &&
      Number.isInteger(key[0]) && key[0]<=end && (i ? key[0]>keys[i-1][0] : key[0]===0) &&
      (labels ? typeof key[1]==='string' && !!key[1].trim() :
        Number.isFinite(key[1]) && (key.length===2 || key.length===3 && Number.isFinite(key[2]))));
  }

  // Validate one cut at a time. A missing sibling must not hide a working
  // single from a different tier. A rehearsal by itself proves no contact.
  function cut(row,id,kind,name,tier,parent,trial=false) {
    const art=A.arts[id], study=A.sequence.studyFor(id), layers=A.direction.layers(id);
    check(A.tierGuide.disciplines.some(d=>d.storyId===row.element),'元素来源无效');
    check(study && layers?.length && Array.isArray(study.inputs) && study.inputs.length &&
      track(study.x,study.end) && (!art || track(study.z,study.end)) && track(study.beats,study.end,true),
      '缺少动作、按键或特效图层');
    const {join,contact,peak,hold,end,response}=study;
    const setup=trial && row.delivery==='trial' && contact===-1;
    check([join,contact,peak,hold,end].every(Number.isInteger) && (setup ?
      join===0 && hold===0 && response===null && peak>0 && peak<end :
      join>=0 && join<=contact &&
      contact<=peak && peak<end && hold>=0 && response?.span>0 &&
      [response.span,response.push,response.lift,response.hang].every(Number.isFinite)) &&
      (study.recoverAt===undefined || Number.isInteger(study.recoverAt) && study.recoverAt>=Math.max(0,contact) && study.recoverAt<=end),
      '请核对命中、受击与收招时机');
    let inputs;
    if(art){
      check(art.kind===kind && art.title===name && art.tier===tier && art.element===row.element &&
        art.parent===parent,'演出名称、阶位、元素或归属不符');
      check(layers.every(l=>l.id && l.name && Number.isInteger(l.at) && l.at>=0 && l.at<=end) &&
        new Set(layers.map(l=>l.id)).size===layers.length,'请检查图层与独看帧');
      const report=trial ? A.artInputs.inspectCut(id,ability) : A.artInputs.inspect(id,ability);
      check(report.status==='complete',report.issues.join(' / '));
      inputs=report.rows;
    }
    check(!study.strike || row.delivery==='strike','判定方式与命中动作冲突');
    switch(row.delivery){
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
        if(row.delivery==='tide')check(typeof art.frontAt==='function','缺少水系前沿轨迹');
        break;
      default: throw Error('尚未支持该街区判定方式');
    }
    return {art,study,inputs};
  }

  // Resolve every definition first. A combo may refer to a single approved
  // later in the same file, or share it with several other combos.
  for(const row of rows)for(const def of row.abilities)resolve(def.id,()=>{
    const {id,name,tier,description,finish}=def;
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
      const {study}=cut(row,id,'single',name,tier,parent);
      check(study.inputs.length===1 && study.inputs[0][1]===name && study.inputs[0][2]===0,
        '独立单招按键不符');
    }
    abilities.set(id,Object.freeze({id,name,title:name,tier,kind:'element',description,ownerId,studyId,finish,
      element:row.element,storyId:row.element,source:row.source,delivery:row.delivery}));
  });

  for(const row of rows)if(row.kind==='combo')resolve(row.id,()=>{
    const {id,title,element,path,source,delivery}=row, tier=minimum(row);
    const {art,study,inputs}=cut(row,id,'combo',title,tier);
    check(tier>=1 && path.length===study.inputs.length && path.length>=2,'连招阶位或按键数不符');
    for(const key of row.linked || []){
      const linked=A.arts[key];
      check(linked?.parent===id && A.artInputs.inspect(key,ability).status==='complete',
        '缺少有效关联演出 '+key);
    }
    for(const [i,key] of path.entries()){
      const basic=ability(key), base=catalog.get(key);
      check(base?.kind==='body' || basic && basic.tier<=tier && basic.element===element,
        '请核对单招来源和阶位 '+key);
      if(inputs)check(inputs[i].abilityId===key,'按键来源与连招顺序不符 '+key);
      else {
        // Original cuts predate artInputs. Their labels include the older
        // forward-dive cue at the start of a physical dash.
        const [,label,at]=study.inputs[i];
        check(label===(basic || base).name || (key==='dash' && label==='前扑' && at===study.dash?.[0]),
          '排练按键与连招顺序不符 '+key);
      }
    }
    const signature=path.join('/');
    check(!paths.has(signature),'与已有连招按键顺序重复');
    paths.add(signature);
    const description=art?.idea || A.designs?.byId?.(id)?.idea || title;
    combos.set(id,Object.freeze({id,name:title,title,tier,element,storyId:element,kind:'combo',
      path,description,source,studyId:id,delivery}));
  });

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
  A.skillProjection=Object.freeze({project,cut});
  A.skillLibrary=project(abilities,combos,errors);
  if(errors.length)A.libraryError ||= errors[0];
})();
