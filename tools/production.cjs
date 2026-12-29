// Headless checks for the contributor guide. A decision owns all its runs.
'use strict';

function options(terms){
  const ids=[];
  let page,approved=false,check=false;
  for(let i=0;i<terms.length;i++){
    const term=terms[i];
    if(term==='--check')check=true;
    else if(term==='--approved')approved=true;
    else if(term==='--page'){
      const value=terms[++i];
      if(page!==undefined||!/^\d+$/.test(value)||!Number.isSafeInteger(Number(value)))
        throw Error('请指定一个从 0 开始的页码');
      page=Number(value);
    }else if(term.startsWith('-'))throw Error('无法识别的批次选项 · '+term);
    else ids.push(...term.split(','));
  }
  if(ids.includes(''))throw Error('请输入有效的招式标识');
  return {approved,check,page,order:ids.length?[...new Set(ids)]:undefined};
}

function ordinary({skillLibrary:library,artLibrary},order,page){
  // A broken declaration can be absent from the playable projection.
  // Keep its place in a full regression so it gets its own diagnostic.
  const ids=order??[...new Set([
    ...artLibrary.flatMap(r=>r.abilities.map(def=>def.id)),
    ...artLibrary.flatMap(r=>r.kind==='combo'?[r.id,...(r.combos||[]).map(def=>def.id)]:[])
  ])];
  const items=ids.slice(page*10,page*10+10).map(branchId=>{
    const row=library.ability(branchId)??library.combo(branchId);
    const errors=row?[]:library.errors.filter(e=>e.startsWith(branchId+' · '));
    if(!row&&!errors.length)errors.push('找不到已入库招式 · '+branchId);
    return {branchId,familyId:row?.ownerId,title:row?.title,tier:row?.tier,element:row?.element,
      revision:false,path:row?.path??(row?[row.id]:[]),errors};
  });
  return {items,total:ids.length,pages:Math.ceil(ids.length/10)};
}

function expect(ok,message){if(!ok)throw Error(message);}

// Use only public controls. Each attempt starts neutral on the same street.
// Test every unfinished prefix on a fresh street, including the opener of a
// triple. A shorter cast may keep its own movement, state or active effect.
function play(A,host,item,plan,remap,pressCount,probe){
  const {path,tier}=item,target=plan?.targetId??item.targetId??item.branchId;
  const drop=pressCount<path.length;
  const combo=path.length>1,gateId=combo?'skill.'+target:target;
  const initial=plan?.slots??[...path,null,null].slice(0,3);
  const session=plan&&A.createTrial(host,plan);
  try{
    const game=session?.game??A.create({config:{mode:'free',guided:true,tier,slots:initial}});
    const slots=remap?[initial[2],initial[0],initial[1]]:[...initial];
    if(remap)game.configure({slots});
    if(probe){
      game.reset({mapId:'open-lane'});
      const family=A.catalog.abilities.find(a=>a.id===path[0]);
      game.configure({weights:Object.fromEntries(family.outcomes.map(k=>[k,k===probe?100:0]))});
      for(const t of game.state.targets.slice())game.remove(t.id);
      const p=game.state.player;
      const edge=A.approachRange(path[0],p.r,A.targetRadius);
      expect(game.place(p.x+edge,p.y),'追击测试未能放置人偶');
    }
    const s=game.state,library=game.library;
    expect(game!==host&&library===(plan?.library??A.skillLibrary)&&!s.practiceId&&
      (plan?library!==A.skillLibrary&&s.trialId===plan.id:!s.trialId),'试招与正式配招未隔离');
    expect(game.config.tier===tier&&slots.every((id,i)=>game.config.slots[i]===id),'阶位或按键装配失败');
    const row=combo?library.combo(target):library.ability(target);
    const gate=game.gate(gateId);
    expect(row&&gate.ok,gateId+' · '+(gate.reasons.join(' / ')||'未装配'));
    expect(plan?row.trial&&row.family===plan.id:!row.trial,'招式来源与所选批次不符 · '+target);
    const keys=[],cues=[];
    const handback=drop && pressCount===2 && A.sequence.studyFor(row.studyId)?.handback;
    const fallback=handback && library.ability(path[1]);
    let played=false,ticks=0,resumed=false,resolved=false;
    function step(){
      expect(++ticks<=30*A.Hz,'等待提示或恢复控制超过 30 秒');
      game.step();
      if(keys.length<2)expect(!(game.offer()?.rate<1),'第一键后提前减速');
      const q=s.sequence;
      if(q?.live&&q.id===row.studyId)played=true;
      if(fallback && q?.live && q.committed && q.id===fallback.studyId){
        if(q.t===handback.at)resumed=true;
        if(resumed && q.t===q.contact)resolved=true;
      }
    }
    for(const [i,id] of path.entries()){
      const key=slots.indexOf(id);
      expect(key>=0,'缺少按键 · '+id);
      if(i===1 && probe){
        // Actually press during impact freeze, when the cue is hidden.
        while(!s.stop && (s.queue.length || s.action))step();
        expect(s.stop && s.action?.approach && s.action.confirmedTargets.length===1,'补步没有接到边缘目标');
        cues.push({key:key+1,at:s.clock,stop:s.stop});
      }else if(i){
        while(!game.offer()?.keys.includes(key)){
          expect(s.practiceCast||s.action||s.queue.length||s.player.flight,'缺少衔接提示 · '+id);
          step();
        }
        const {rate,left}=game.offer();
        const focus=i===2&&keys.length===2&&path.length===3&&game.config.focus;
        expect(focus?rate>0&&rate<1:rate===1,'衔接减速时机错误 · '+id);
        cues.push({key:key+1,at:s.clock,left,rate});
        if(i===pressCount)break;
      }
      if(!game.press(key))throw Error('按键 '+(key+1)+' 未接受 · '+(s.events.at(-1)?.text||id));
      keys.push(key+1);
    }
    do{step();}while(s.practiceCast||s.action||s.queue.length||s.player.flight||s.stop);
    const routes=s.events.filter(e=>e.type==='route').map(e=>e.routeId);
    expect(s.inputSeq===pressCount,'接纳输入数与实按次数不同');
    if(drop)expect(!routes.includes(gateId)&&!Object.hasOwn(s.cooldowns,gateId),'中止输入仍触发了完整连招');
    else expect(played&&(!combo||routes.length===1&&routes[0]===gateId),'未触发指定招式 · '+target);
    if(handback)expect(played&&resolved,'漏按末键时未按约定回接第二招并完成判定 · '+path[1]);
    const release=s.clock,y=s.player.y;
    game.move(0,1);
    step();
    expect(s.player.y>y,'收招后未恢复移动');
    return {slots,keys,cues,release,movedAt:s.clock,routes};
  }finally{session?.dispose();}
}

function checkItem(A,host,item,approved){
  const plan=approved?null:A.trials.prepare(item.familyId,item.branchId);
  if(plan){
    expect(plan.ok,plan.errors.join(' / '));
    if(plan.targetId)item.targetId=plan.targetId;
    expect(plan.tier===item.tier&&plan.path.join('/')===item.path.join('/'),'试招按键或阶位与清单不符');
  }
  const checks=item.checks={};
  const n=item.path.length;
  const attempts=[['standard','原按键',n],['remap','换键',n]];
  if(n>1)attempts.push(['drop','漏按末键',n-1]);
  if(n===3)attempts.push(['opener','只按第一键',1]);
  for(const [mode,label,count] of attempts){
    try{checks[mode]=play(A,host,item,plan,mode==='remap',count);}
    catch(error){throw Error(label+' · '+error.message);}
  }
  if(n>1 && A.approachFor(item.path[0])){
    checks.approach={};
    for(const branch of A.catalog.abilities.find(a=>a.id===item.path[0]).outcomes){
      try{checks.approach[branch]=play(A,host,item,plan,false,n,branch);}
      catch(error){throw Error(branch+' 补步衔接 · '+error.message);}
    }
  }
  const {standard,remap}=checks;
  expect(standard.release===remap.release&&standard.cues.every(({at,left,rate},i)=>{
    const other=remap.cues[i];
    return at===other.at&&left===other.left&&rate===other.rate;
  }),'换键后衔接或放行时机发生变化');
}

function batch(A,terms=[],host){
  const {approved,check,order,page}=options(terms);
  if(check)host??=A.create({mapId:'city-07',config:{mode:'free',guided:true}});
  const {arts,skillLibrary}=A;
  const snapshot=()=>JSON.stringify([host.state,host.config,host.tape(),A.artLibrary,
    A.skillLibrary.abilities,A.skillLibrary.combos]);
  const before=check&&snapshot();
  const get=n=>approved?ordinary(A,order,n):A.trials.batch({order,page:n});
  const first=get(page??0),{total,pages}=first;
  if(page>0&&page>=pages)throw Error('页码超出范围 · '+page);
  const all=check&&page===undefined&&pages>1;
  const selected=[...first.items];
  if(all)for(let n=1;n<pages;n++)selected.push(...get(n).items);
  const items=selected.map(row=>{
    const item={...row,errors:[...row.errors]};
    if(check&&!item.errors.length){
      try{checkItem(A,host,item,approved);}
      catch(error){item.errors.push(error.message);}
    }
    return item;
  });
  if(check)expect(A.arts===arts&&A.skillLibrary===skillLibrary&&snapshot()===before,'检查改变了原有配招、录制或入库清单');
  const sections=require('./reference-review.cjs').overview(A,items.map(r=>r.element).filter(Boolean));
  return {ok:items.every(row=>!row.errors.length),approved,check,total,pages,page:all?null:page??0,sections,items};
}

function format({items,total,page,approved,check,sections=[]}){
  const title=[approved?'已入库回归':'待审核','共 '+total+' 招',page===null?'全部页':'第 '+page+' 页'].join(' · ');
  return [require('./guide.cjs').summaryText(sections),title,...items.map(({branchId,targetId,title,tier,element,path,errors,checks},i)=>{
    const outcome=errors.length?'待处理 · '+errors.join(' / '):check?
      ['通过','按键 '+checks.standard.keys.join(' → '),'换键 '+checks.remap.keys.join(' → '),
        '第 '+checks.standard.movedAt+' 帧可移动',checks.opener&&'只按第一键后第 '+checks.opener.movedAt+' 帧可移动',
        checks.drop&&'漏按末键后第 '+checks.drop.movedAt+' 帧可移动',
        checks.approach&&'已测补步命中时接招'].filter(Boolean).join(' · '):'';
    return [(page??0)*10+i+1,branchId,targetId&&targetId!==branchId&&'→ '+targetId,title,element,
      tier&&'K'+tier,path?.join(' → '),outcome].filter(Boolean).join('  ');
  })].join('\n');
}

module.exports={batch,format};
