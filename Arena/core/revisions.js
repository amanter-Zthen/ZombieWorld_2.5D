// A submission is a private version of one registered performance. Its
// review ID never becomes an ability, a route, or a recording identifier.
(() => {
  'use strict';
  const A=globalThis.Arena, approved=A.skillLibrary, freeze=Object.freeze;
  const drafts=new WeakMap(), versions=new WeakMap(), sessions=new WeakMap();
  const valid=(ok,message)=>{if(!ok)throw Error(message);};
  const action=id=>approved.combo(id) || approved.ability(id);
  const reserved=new Set([...A.catalog.abilities,...A.artLibrary].map(row=>row.id));
  const record=value=>Object.prototype.toString.call(value)==='[object Object]';
  const synchronous=value=>Object.prototype.toString.call(value)==='[object Function]';

  // Art contains trusted local functions and plain records. Copy only the
  // data. Never freeze an author's working arrays or the admitted study.
  function copy(value,lock=false){
    if(!value || typeof value!=='object')return value;
    const result=Array.isArray(value) ? value.map(v=>copy(v,lock)) :
      Object.fromEntries(Object.entries(value).map(([k,v])=>[k,copy(v,lock)]));
    return lock ? freeze(result) : result;
  }
  function same(a,b){
    if(a===b)return true;
    if(!a || !b || typeof a!=='object' || typeof b!=='object' || Array.isArray(a)!==Array.isArray(b) ||
      Array.isArray(a) && a.length!==b.length)return false;
    return Object.keys(a).length===Object.keys(b).length &&
      Object.keys(a).every(k=>Object.hasOwn(b,k) && same(a[k],b[k]));
  }
  function fixed(base,next,allowed,error){
    for(const key of new Set([...Object.keys(base),...Object.keys(next)]))
      if(!allowed.includes(key))valid(same(base[key],next[key]),error+' · '+key);
  }

  // Keep the registered layers, inputs, clock, delivery and state topology.
  // A changed draw/poses builder also replaces its live counterpart unless
  // the submission explicitly supplied a separate live implementation.
  function build(entry,source){
    const {id,revises,change,ready}=entry, prior=drafts.get(entry);
    if(prior && prior.id===id && prior.source===source && prior.ready===ready && prior.change===change)return prior;
    valid(synchronous(change),'修订须提供同步 change 函数');
    const base=copy(source), patch=change(base);
    valid(patch===undefined || record(patch),'修订须同步返回演出资料');
    const next={...base,...patch};
    valid(next.id===revises,'修订不得更改原招标识');
    valid(same(source.layers,next.layers),'修订须保留原有图层和独看帧');
    const hooks=['draw','drawLive','poses','trialPoses','drawBreak','react'];
    fixed(source,next,[...hooks,'variantPoses','study','plan'],'修订不得更改归属、按键或其他固定资料');
    valid(record(next.study),'修订缺少动作资料');
    fixed(source.study,next.study,['x','z','response'],'修订不得更改动作按键、时机或判定方式');
    if(source.study.response)valid(record(next.study.response) &&
      same(Object.keys(source.study.response).sort(),Object.keys(next.study.response).sort()),'修订须保留原有受击结构');
    for(const key of hooks)if(next[key]!==source[key]){
      valid(synchronous(next[key]) && (source[key] || key==='trialPoses' || key==='drawLive'),
        '请核对修订函数 '+key);
    }
    if(next.draw!==source.draw && next.drawLive===source.drawLive && source.drawLive)next.drawLive=next.draw;
    if(next.poses!==source.poses && next.trialPoses===source.trialPoses)next.trialPoses=next.poses;
    if(next.variantPoses || source.variantPoses){
      valid(Array.isArray(next.variantPoses) && next.variantPoses.length===source.variantPoses?.length &&
        same(Object.keys(next.variantPoses),Object.keys(source.variantPoses)) &&
        next.variantPoses.every(synchronous),'修订须保留原有动作分支');
    }
    valid(hooks.some(key=>source[key]!==next[key]) || !same(source.variantPoses,next.variantPoses) ||
      !same(source.study,next.study),'修订未提供演出改动');
    const result={id,source,ready,change,art:copy(next,true)};
    drafts.set(entry,result);
    return result;
  }

  // The existing simulation, pose and effect readers look up A.arts by
  // stable ID. A synchronous scope swaps the table reference only, including
  // on nested draws. Neither the original table nor its entries are edited.
  let ordinary;
  function scoped(table,run){
    const previous=A.arts, outer=ordinary;
    ordinary??=previous;
    A.arts=table || ordinary;
    try{return run();}
    finally{A.arts=previous;ordinary=outer;}
  }
  const overlay=art=>freeze({...(ordinary || A.arts),[art.id]:art});
  function check(row){
    const {id,kind,ownerId,title,tier}=row, combo=kind==='combo';
    const {art,study,inputs}=A.skillProjection.cut(row,id,combo?'combo':'single',title,tier,
      ownerId===id?undefined:ownerId,true);
    const path=combo?row.path:[id], route={...row,path};
    const issue=A.skillProjection.routeIssue(route,approved.ability);
    valid(!issue,issue);
    // An imported legacy single can still serve as an approved input.
    // Only a registered art record can be the revision target itself.
    if(!art)return A.skillProjection.dependencies(row);
    valid(inputs?.length===path.length && inputs.every((v,i)=>v.abilityId===path[i]),'原招按键来源不符 '+id);
    if(art.plan!==undefined){
      valid(A.authoring?.checkCut,'缺少招式方案检查模块');
      const error=A.authoring.checkCut(route,art,approved.ability);
      valid(!error,error);
    }
    const fallback=A.skillProjection.dependencies(row);
    const release=row.delivery==='authored'?A.trialDelivery.releaseFrame(id):A.practice.releaseFrame(id,study);
    valid(A.sequence.rootAt(study,release).z===0 && A.sequence.rootAt(study,study.end).z===0,
      '修订必须在原有放行帧落地 '+id);
    for(const variant of [undefined,...Object.keys(art.variantPoses || {}).map(Number)]){
      const frame=A.performance.frame({}, {id,t:study.peak,trial:true,variant});
      valid(frame?.q?.length===21 && frame.q.every(Number.isFinite),'修订动作姿势无效 '+id);
    }
    if(combo){
      for(const key of path){
        const single=approved.ability(key);
        if(single && !single.finish)check(single);
      }
      if(fallback){
        const shorter=approved.combo(fallback);
        valid(shorter && shorter.path.length<path.length,'缺少衔接分支 '+fallback);
        check(shorter);
      }
    }
  }

  // Validate only the requested cut and its actual dependencies. One broken
  // draft cannot mark the approved family or another submission as invalid.
  function submissions(){
    const index=new Map();
    if(Array.isArray(A.revisions))for(const entry of A.revisions){
      const id=entry?.id;
      if(typeof id!=='string' || !id || entry.ready===0)continue;
      if(index.has(id))index.get(id).duplicate=true;
      else index.set(id,{entry});
    }
    return index;
  }
  // The batch picker only needs IDs and dates from other pages. Defer
  // author callbacks and pose sampling until it reads a cut's diagnostics.
  function describe({entry,duplicate}){
    const {id}=entry, targetId=typeof entry.revises==='string'?entry.revises:'';
    const ready=Number.isSafeInteger(entry.ready) && entry.ready>0?entry.ready:0;
    const row=action(targetId);
    let result;
    function inspect(){
      if(result)return result;
      const errors=[];
      let draft;
      try{
        valid(/^[a-z][a-z0-9-]*$/.test(id) && !Object.hasOwn(Object.prototype,id),'修订标识无效');
        valid(!duplicate && !reserved.has(id) && !action(id) && !Object.hasOwn(A.arts,id),'修订标识重复或已被占用 '+id);
        valid(ready,'请核对修订提交时间');
        valid(row && row.studyId===targetId && Object.hasOwn(A.arts,targetId) && A.arts[targetId]?.id===targetId,
          '仅支持已有独立演出登记的入库招式，旧版轨道暂不支持修订');
        draft=build(entry,A.arts[targetId]);
        scoped(overlay(draft.art),()=>check(row));
      }catch(error){
        errors.push(/[\u4e00-\u9fff]/.test(error?.message) ? error.message : '无法读取修订演出 '+id);
      }
      result={draft,errors:freeze(errors)};
      return result;
    }
    const title=row?.title || id, tier=row?.tier ?? 0, element=row?.element || '';
    const path=row?.path || freeze(row?[targetId]:[]);
    const branch=freeze({id,targetId,title,tier,path,get errors(){return inspect().errors;}});
    const group=freeze({id,title,tier,element,ready,revision:true,branches:freeze([branch])});
    return {group,branch,row,inspect};
  }
  function library(draft,row){
    if(!draft.library){
      const replacement=freeze({...row,trial:true,revision:true,family:draft.id});
      const items=list=>new Map(list.map(item=>[item.id,item===row?replacement:item]));
      draft.library=A.skillProjection.project(items(approved.abilities),items(approved.combos),approved.errors);
      versions.set(draft.library,{id:draft.id,art:draft.art});
    }
    return draft.library;
  }
  function prepare(id,branchId=id){
    const submission=submissions().get(id);
    if(!submission)return;
    const {branch,row,inspect}=describe(submission);
    const errors=branchId===id?branch.errors:freeze(['该修订没有此分支']);
    const slots=errors.length?[]:[...branch.path];
    if(row?.airStep && !errors.length)slots.push('jump');
    for(const key of ['attack','dash','jump']){
      if(slots.length===3 || errors.length)break;
      if(slots.includes(key))continue;
      if(branch.path.length===2 && approved.combos.some(r=>r.path.length===3 && r.path[2]===key &&
        branch.path.every((part,i)=>r.path[i]===part)))continue;
      slots.push(key);
    }
    while(slots.length<3)slots.push(null);
    return freeze({...branch,branchId,revision:true,errors,ok:!errors.length,slots:freeze(slots),
      library:errors.length?undefined:library(inspect().draft,row)});
  }
  A.revisionPlans=freeze({prepare,list:()=>freeze(Array.from(submissions().values(),item=>describe(item).group))});

  const createTrial=A.createTrial, draw=A.draw;
  A.createTrial=(live,plan)=>{
    const version=versions.get(plan?.library);
    if(!version){
      valid(!plan?.ok || !plan.targetId,'修订试招缺少独立演出');
      return createTrial(live,plan);
    }
    valid(plan.id===version.id && plan.id===plan.branchId && plan.targetId===version.art.id,'修订与原招标识不符');
    const table=overlay(version.art), {game,dispose}=scoped(table,()=>createTrial(live,plan));
    // The renderer also accepts a plain {state,config} pair. Only the
    // actual session state carries the scope. A copied ID grants nothing.
    sessions.set(game.state,table);
    for(const [name,fn] of Object.entries(game))if(typeof fn==='function')game[name]=(...args)=>{
      const state=game.state, scope=sessions.get(state);
      try{return scoped(scope,()=>fn(...args));}
      finally{
        if(scope && state!==game.state){
          sessions.delete(state);
          sessions.set(game.state,scope);
        }
      }
    };
    return {game,dispose(){
      const state=game.state;
      try{return scoped(sessions.get(state),dispose);}
      finally{sessions.delete(state);}
    }};
  };
  A.draw=(canvas,game,options)=>{
    const table=sessions.get(game.state);
    if(!table && !ordinary)return draw(canvas,game,options);
    return scoped(table,()=>draw(canvas,game,options));
  };
})();
