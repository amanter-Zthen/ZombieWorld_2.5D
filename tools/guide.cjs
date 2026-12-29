// Read-only contributor navigation. Arena commands load trusted project scripts.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.dirname(__dirname);
const {tasks,profiles}=require('../workspaces.json');

function role(id){
  if(!Object.hasOwn(tasks,id))throw Error('Unknown role. Run node tools/guide.cjs to list task IDs.');
  const task=tasks[id], profile=profiles[task.profile];
  const missing=[task.entry,...task.requires].filter(file=>!fs.existsSync(path.join(root,file)));
  return {id,...task,workflow:require('./reference-review.cjs').brief(id),missing,checks:profile.checks};
}

function loadArena({partial=false,read=file=>fs.readFileSync(path.join(root,'Arena',file),'utf8')}={}){
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
    if(file.startsWith('ui/'))break;
    vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
  }
  if(!ctx.Arena?.trials||(!partial&&ctx.Arena.libraryError))throw Error(ctx.Arena?.libraryError||'Check Arena/index.html and the studio checkout.');
  if(ctx.Arena.references)require('./reference-rework.cjs').attach(ctx.Arena);
  return ctx.Arena;
}

function moves(A){
  const rows=[];
  const disciplines=new Map(A.tierGuide.disciplines.map(d=>[d.storyId,d]));
  const add=(status,item,extra={})=>{
    const d=disciplines.get(item.element);
    rows.push({status,id:item.id,title:item.title||item.name,element:item.element,
      discipline:d?.id,label:d?.name,tier:item.tier,source:item.source,...extra});
  };
  const lib=A.skillLibrary;
  for(const item of [...lib.abilities,...lib.combos])
    add('approved',item,{path:item.path||[item.id],delivery:item.delivery});
  for(const group of A.trials.list())for(const branch of group.branches){
    const plan=A.trials.prepare(group.id,branch.id);
    const targetId=plan.targetId??branch.targetId??branch.id;
    const item=plan.library?.ability(targetId)??plan.library?.combo(targetId);
    add(group.revision?'revision':'candidate',{...branch,element:group.element,source:item?.source},
      {group:group.id,path:branch.path,delivery:item?.delivery,errors:plan.errors,
        ...(targetId!==branch.id?{targetId}:{})});
  }
  for(const item of A.shelf.list('proposal')){
    const discipline=A.tierGuide.disciplines.find(d=>d.id===item.disciplineId);
    if(discipline)add('proposal',{...item,id:item.key,element:discipline.storyId,source:item.owner});
  }
  const names=new Map(A.catalog.abilities.map(a=>[a.id,a.name]));
  for(const row of rows)if(row.path?.length===1)names.set(row.id,row.title);
  for(const row of rows)if(row.path){
    row.inputs=row.path.map(id=>names.get(id)||id);
    const target=row.targetId||row.id;
    if(A.arts[target]&&!row.errors?.length)row.bindings=A.artInputs.inspectCut(target).rows.map(r=>r.source);
  }
  return rows;
}

// Ordinary combo inputs. A lower-tier single can supply a new move while its
// original combo keeps its own tier and independent admission.
function bases(A,terms=[]){
  const filters=terms.map(s=>s.toLowerCase());
  const tiers=filters.filter(s=>/^k\d+$/.test(s));
  const ceiling=tiers.length?Number(tiers[0].slice(1)):5;
  if(tiers.length>1||ceiling>5)throw Error('Use a single tier ceiling from K0 through K5.');
  const allowed=filters.filter(s=>!tiers.includes(s)).map(s=>{
    const track=A.tierGuide.disciplines.find(d=>[d.id,d.name,d.storyId.toLowerCase()].includes(s));
    if(!track)throw Error('Unknown discipline '+s+'. Try E-06, wind or 风.');
    return track.storyId;
  });
  const {abilities,combos}=A.skillLibrary;
  const rows=A.catalog.abilities.filter(a=>a.kind==='body').map(a=>({
    id:a.id,name:a.name,element:'E-08',pillar:a.storyId,source:'Arena/samples/catalog.js',
    branches:a.outcomes.map(id=>{
      const outcome=A.catalog.outcomes.find(o=>o.id===id);
      const motion=A.catalog.motions.find(m=>m.id===outcome.motionId);
      return {id,name:outcome.name,motion:motion.code};
    })
  }));
  for(const {id,name,tier,element,source,ownerId,description} of abilities)
    if(tier<=ceiling&&(!allowed.length||allowed.includes(element)))
      rows.push({id,name,tier,element,source,ownerId,description});
  return rows.map(r=>({...r,held:A.references.held(r.id),referenceFocus:A.references.picks(r.element).find(p=>p.id===r.id)?.focus,
    usedBy:combos.filter(c=>c.path.includes(r.id))
    .map(({id,title,tier})=>({id,title,tier}))}));
}

function baseLine(row){
  const refs=row.usedBy.map(c=>'K'+c.tier+' '+c.title+' ('+c.id+')');
  const options=row.branches?.map(b=>b.id+' '+b.name+' '+b.motion).join(' / ');
  return [row.element,row.pillar||'K'+row.tier,row.name,row.id,options||row.description,row.source,
    row.held&&'暂停引用 · '+row.held,row.referenceFocus&&'参考要点 '+row.referenceFocus,
    refs.length&&'已有连招 '+refs.join('、')].filter(Boolean).join('  ');
}

function line(row){
  const labels={approved:'已入库',revision:'待审核·改版',candidate:'待审核·新招',proposal:'提案'};
  return [labels[row.status],row.element,row.label,'K'+row.tier,row.id,row.title,
    row.group&&'group='+row.group,row.targetId&&'target='+row.targetId,row.path?.join(' → '),row.path?.length>1&&row.inputs.join(' → '),row.source,
    row.errors?.length&&'blocked: '+row.errors.join(', ')].filter(Boolean).join('  ');
}

// A ready trial can supply a reference plan without entering the loadout
// catalog. Keep the normal template API approval-only. Inspection uses the
// same temporary dependency projection as clicking this submission.
function example(A,id){
  const approved=A.authoring.template(id);
  if(approved)return approved;
  const art=A.arts[id];
  if(!art?.plan || art.parent || !Number.isSafeInteger(art.ready) || art.ready<=0)return null;
  const trial=A.trials.prepare(id);
  if(!trial.ok)throw Error(trial.errors.join(' / '));
  return {...structuredClone(art.plan),mode:'inspect'};
}

function checkPlan(A,p,plans=[]){
  const options={plans};
  let origin,study;
  if(p.mode==='inspect' && typeof p.id==='string'){
    let row=A.skillLibrary.ability(p.id)||A.skillLibrary.combo(p.id);
    if(!row && A.arts[p.id]?.plan && !A.arts[p.id].parent){
      const trial=A.trials.prepare(p.id);
      if(trial.ok && !trial.revision){
        const library=trial.library;
        row=library.ability(p.id)||library.combo(p.id);
        Object.assign(options,{library,row,art:A.arts[p.id],resolve:key=>library.ability(key)});
      }
    }
    if(row){
      origin=options.library?'candidate':'approved';
      study=A.sequence.studyFor(row.studyId);
    }
  }
  const result=A.authoring.inspect(p,options);
  if(study){
    const features=A.authoring.studyFeatures.filter(key=>study[key]!=null);
    result.reference={origin,features,aimLock:study.hover?.aimLock,detached:A.arts[p.id]?.plan?.contact?.detached===true};
  }else if(result.ok && p.mode!=='inspect' && p.path.length>1){
    const same=Object.values(A.arts).find(a=>a?.ready>0 && Array.isArray(a.plan?.path) && a.plan.path.join('/')===p.path.join('/') &&
      !A.skillLibrary.combo(a.id));
    if(same)result.warnings.push('待审核已有同序招式 '+same.id+'，请先比较用途和并行制作分工');
  }
  if(result.ok){
    result.referencePicks=A.references.picks(p.element);
    const area=A.references.discipline(p.element);
    const review=require('./reference-review.cjs'),index=review.active(A,review.store()),use=review.brief('skill',index);
    const cards=review.sectionCards(area);
    result.findings=review.patterns(area,A,index,cards);
    result.directions=review.directions('skill',area,p.path.length>1?'combo':'single',p.tier);
    const targets=new Set([p.id,...(p.path||[]),...result.referencePicks.map(r=>r.id)]);
    const relevant=m=>m.area===area||m.ids.some(id=>targets.has(id))||
      (!m.ids.length&&['production','skill','engine','effects','motion'].includes(m.area));
    result.methods=use.current.filter(relevant);
    result.watch=use.watch.filter(relevant);
    const examples=cards.filter(c=>c.recipe).map(({recipe:{id}})=>{
      const m=A.skillLibrary.ability(id)||A.skillLibrary.combo(id);
      return m?{...m,status:'approved'}:{id,title:A.arts[id]?.title,source:A.arts[id]?.source};
    });
    const currentCards=cards.filter(c=>{
      if(!c.recipe)return true;
      const row=examples.find(m=>m.id===c.recipe.id);
      return row.status!=='approved'||row.acceptedRevision===c.recipe.revision;
    });
    result.candidates=A.references.candidates(area,currentCards,examples,result.methods,null,p.path);
    for(const key of new Set([p.id,...p.path]))if(A.references.held(key))
      result.warnings.push(key+' 暂停引用 · '+A.references.held(key));
  }
  return result;
}

function plan(A,terms){
  if(!A.authoring)throw Error('请检查 Arena/index.html 中的 core/authoring.js 登记');
  if(terms[0]==='--example'&&terms.length<=2){
    const draft=example(A,terms[1]??{id:'current-jab',element:'E-01',tier:3,
      path:['dash','lance'],delivery:'strike',stops:[['dash']],aim:'forward',
      contact:{strike:'punch',at:32},release:44});
    if(!draft)throw Error('找不到可用的招式模板 · '+terms[1]);
    return console.log(JSON.stringify(draft,null,2));
  }
  if(terms.length!==1||terms[0].startsWith('--'))throw Error('用法：node tools/guide.cjs plan <file|-> [--json]');
  const text=fs.readFileSync(terms[0]==='-'?0:terms[0],'utf8').replace(/^\uFEFF/,'');
  let value;
  try{value=JSON.parse(text);}
  catch(error){throw Error('方案 JSON 格式错误 · '+error.message);}
  const isPlan=p=>p && typeof p==='object' && !Array.isArray(p);
  if(Array.isArray(value)){
    if(!value.length || !value.every(isPlan))throw Error('请在清单里为每一招提供一份方案');
    // Check all proposed paths before authors reserve their files. Both
    // sides of a conflict see it, regardless of submission order.
    const items=value.map((p,i)=>checkPlan(A,p,value.filter((_,j)=>j!==i)));
    return {ok:items.every(r=>r.ok),needsEngine:items.some(r=>r.needsEngine),total:items.length,items};
  }
  if(!isPlan(value))throw Error('请提供一份招式方案对象');
  return checkPlan(A,value);
}

function planText(result){
  if(result.items)return result.items.map((r,i)=>(i+1)+' · '+planText(r)).join('\n');
  const ref=result.reference;
  return [result.ok?'方案预检通过':'方案预检未通过',result.plan?.id,
    ...(result.directions||[]).map(r=>'主创方向 · '+r.note),
    ...(result.watch||[]).map(m=>'需复核 '+m.id+' · '+m.target+' · '+m.result),
    ...(result.findings||[]).map(patternText),...(result.candidates||[]).slice(0,3).map(candidateText),
    ref&&[ref.origin==='approved'?'已入库':'待审核 · 仅供试招',...ref.features,
      ref.aimLock&&'aimLock='+ref.aimLock,ref.detached&&'contact.detached'].filter(Boolean).join(' · '),
    result.ok&&('实际按键 '+result.presses+' 次'+(result.focusAfter?' · 第 '+result.focusAfter+' 次输入后可减速':'')),
    result.heldPresses!=null&&'已有状态时按键 '+result.heldPresses+' 次',
    ...result.errors,...result.warnings.map(text=>'提示 · '+text)].filter(Boolean).join('\n');
}

// Wishes are discoverable by direction, never offered as usable inputs.
function intent(A,terms=[]){
  return A.intent.filter(row=>{
    const d=A.tierGuide.disciplines.find(item=>item.id===row.id);
    const search=[row.id,d?.storyId,d?.name,row.title,row.lead,row.quote,...row.feel,row.compare,
      row.paused?'暂停':'',...(row.wishes||[]).map(w=>[w.id,w.title,w.text,w.owner].join(' '))]
      .join(' ').toLowerCase();
    return terms.every(t=>search.includes(t.toLowerCase()));
  }).map(row=>{
    if(!row.picks)return row;
    const picks=A.references.picks(row.id);
    return picks.length===row.picks.length?row:{...row,picks};
  });
}
function intentText(rows){
  return rows.map(r=>[
    [r.title,r.paused?'【暂停制作】':'',r.lead].filter(Boolean).join(' · '),
    r.quote&&'「'+r.quote+'」',...r.feel,r.compare,
    ...(r.paused?[]:r.picks||[]).map(p=>'优先看 '+p.id+' · '+p.focus),
    ...(r.wishes||[]).map(w=>'['+(r.paused?'暂停':w.state==='reserved'?'主创预留':w.owner?'已认领 · '+w.owner:'待认领')+'] '+w.title+' ('+w.id+') '+w.text)
  ].filter(Boolean).join('\n')).join('\n\n')||'暂无对应印象。可查看 common 或省略关键词。';
}

function patternText(t){
  const contrast=t.examples.filter(e=>e.change!=='keep').map(e=>e.title+' · '+e.why);
  return [t.kind+' '+t.support+'/'+t.total+' · '+t.title,...(t.exceptions?contrast.slice(0,3):[])].join('\n  ');
}
function summaryText(sections){
  return sections.map(s=>[s.area+' · '+s.stamp+(s.paused?' · 暂停制作，仅回看':''),
    s.branches&&'技能组 '+s.activeFamilies+'/'+s.families+' · 招式 '+(s.branches-s.missingBranches.length-s.withdrawn.length)+'/'+s.branches,
    ...s.findings.slice(0,3).map(patternText),!s.findings.length&&'暂缺可比较的采用记录',
    s.missingBranches.length&&'尚未逐招拆解 · '+s.missingBranches.join(' '),
    s.withdrawn.length&&'已撤出参考 · '+s.withdrawn.join(' '),
    '完整做法 · node tools/guide.cjs refs '+s.area].filter(Boolean).join('\n')).join('\n\n');
}
function candidateText(c){
  const source=c.sources.find(s=>s.evidence==='frames')||c.sources.find(s=>s.evidence==='inspected')||c.sources[0];
  return [(c.archived?'存档':'候选')+' · '+(c.title||c.id)+' · '+c.focus+' · '+c.target,c.fit,
    c.steps.join(' → '),source.title+' · '+source.url+' · '+(source.at||''),'验证 · '+c.check].filter(Boolean).join('\n');
}
function main(args){
  const json=args.includes('--json');
  const [id,...terms]=args.filter(s=>s!=='--json');
  const show=(value,format)=>console.log(json?JSON.stringify(value,null,2):format(value));
  if(!id||id==='--help'){
    const entries=Object.keys(tasks).map(id=>({id,name:tasks[id].name,profile:tasks[id].profile,entry:tasks[id].entry}));
    return show(entries,list=>['node tools/guide.cjs <role> [--json]',
      'node tools/guide.cjs intent [common | element | search terms] [--json]',
      'node tools/guide.cjs refs [element | skill ID | M-0006 | search terms] [--since stamp] [--all | --json]',
      'node tools/guide.cjs architect [area [single|combo|all] [tier]] [--json]',
      'node tools/guide.cjs bases [element] [maximum tier] [--json]',
      'node tools/guide.cjs moves [search terms] [--json]',
      'node tools/guide.cjs plan <file|-> [--json]  (- reads UTF-8 JSON from stdin)',
      '  开工前可提交单份方案或一组方案，检查同批重复的标识和按键顺序。',
      'node tools/guide.cjs plan --example [approved ID or ready trial ID] [--json]',
      'node tools/guide.cjs batch [--approved] [ordered IDs] [--page 0] [--check] [--json]',
      '  在可信工作区检查待审核招式。--approved 单独回归已入库招式。每页 10 招，从第 0 页开始，--check 默认检查全部页。',
      ...list.map(t=>[t.id.padEnd(10),t.profile.padEnd(7),t.name,t.entry].join('  '))].join('\n'));
  }
  if(id==='intent')return show(intent(loadArena({partial:true}),terms),intentText);
  if(id==='refs')return require('./references.cjs').main(args.slice(1));
  if(id==='architect'&&terms.length){
    const [area,kind,tier]=terms;
    if(terms.length>3)throw Error('Expected area, optional kind and optional tier');
    const report=require('./reference-review.cjs').cohort(loadArena(),area,kind==='all'?undefined:kind,tier?Number(tier.replace(/^k/i,'')):undefined);
    return show(report,require('./reference-cohorts.cjs').format);
  }
  if(id==='plan'||id==='batch'){
    const A=loadArena({partial:true}),production=require('./production.cjs');
    const result=id==='plan'?plan(A,terms):production.batch(A,terms);
    if(!result)return;
    if(!result.ok)process.exitCode=1;
    return show(result,id==='plan'?planText:production.format);
  }
  if(id==='bases')return show(bases(loadArena(),terms),items=>[
    '可复用体术与已入库单招 · 已有连招供查依赖，包含更高阶招式',
    ...items.map(baseLine)].join('\n'));
  if(id==='moves'){
    const results=moves(loadArena()).filter(row=>{
      const search=[line(row),row.status,row.discipline,row.delivery,...(row.bindings||[])].join(' ').toLowerCase();
      return terms.every(term=>search.includes(term.toLowerCase()));
    });
    return show(results,items=>items.map(line).join('\n')||'No matching built-in move or proposal.');
  }
  if(terms.length&&['skill','action','effect','samples'].includes(id))
    return require('./references.cjs').main(args.slice(1));
  const task=role(id);
  if(['skill','action','effect','samples','architect'].includes(id)){
    const A=loadArena({partial:true});
    const review=require('./reference-review.cjs');
    task.workflow=review.brief(id,review.active(A,review.store()));
    task.sections=require('./reference-review.cjs').overview(A,id==='action'?['motion','melee']:A.tierGuide.disciplines.map(d=>d.id));
  }
  show(task,t=>[
    t.name+' ['+t.profile+']','现行流程 '+t.workflow.version+' · '+t.workflow.entry,
    ...(t.sections?[summaryText(t.sections)]:[]),
    ...t.workflow.directions.map(r=>['主创方向',r.tier&&'K'+r.tier,r.kind,r.note].filter(Boolean).join(' · ')),
    ...t.workflow.findings.map(patternText),...t.workflow.candidates.slice(0,3).map(candidateText),
    ...t.workflow.steps,...t.workflow.guidance,...t.workflow.watch.slice(0,3).map(m=>'需复核 · '+m.id+' · '+m.target),
    ...t.workflow.current.filter(m=>!m.steps).slice(0,3).map(m=>m.id+' · '+m.target+' · '+m.at+' · '+m.note+' · '+m.limits),
    t.handoff,'Start: '+t.entry,'Edit area: '+t.edit,
    ...(t.missing.length?['Missing locally. See CONTRIBUTING.md#workspaces',...t.missing]:[]),
    'Read as needed:',...t.requires,'Profile checks:',...t.checks].join('\n'));
}

module.exports={role,moves,bases,intent,loadArena,example,checkPlan,candidateText,patternText,summaryText};
if(require.main===module){
  try{main(process.argv.slice(2));}
  catch(e){
    if(['plan','batch'].includes(process.argv[2])&&process.argv.includes('--json'))
      console.log(JSON.stringify({ok:false,errors:[e.message]}));
    else console.error(e.message);
    process.exitCode=1;
  }
}
