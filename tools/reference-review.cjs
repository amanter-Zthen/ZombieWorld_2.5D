// Record a reusable finding at the point of use. No approval queue or game writes.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const root=path.resolve(__dirname,'..'),folder='Coordination/References';
const flow=require('../Coordination/References/workflow.json'),tasks=require('../workspaces.json').tasks;
const sha=value=>createHash('sha256').update(value).digest('hex').slice(0,16);
const version=sha(JSON.stringify(flow));
const stamp=parts=>sha(JSON.stringify(parts));
function directions(role,area,kind,tier){
  return flow.directions.filter(r=>r.role===role&&(!r.area||r.area===area)&&
    (!kind||!r.kind||kind===r.kind)&&(!tier||!r.tier||tier===r.tier));
}
function scopeVersion(area){
  const directions=[area,...(flow.routes[area]||[]),'production'];
  if(['water','fire','earth','metal','wood','thunder','wind'].includes(area))directions.push('effects');
  if(area==='melee')directions.push('motion');
  return stamp([flow.steps,...directions.map(name=>[name,flow.guidance[name]])]);
}
const read=file=>JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''));
const scopeNames=new Set([...Object.keys(flow.routes),...Object.values(flow.routes).flat(),...Object.keys(flow.guidance)]);
const labels={tested:'实测可用',retained:'成品沿用',creator:'主创点名',issue:'发现问题',retired:'已停用'};
// Derive the distribution from current work, without a list of canonical
// traits or a vote per citation. A distinct owner contributes once to a set.
function features(items){
  const seen=new Set();
  assert(Array.isArray(items)&&items.length,'Give the observed choices for the work');
  return items.map(item=>{
    const [title,change,why]=typeof item==='string'?[item,'keep','']:item;
    assert(text(title)&&!seen.has(title)&&['keep','add','reduce','omit'].includes(change)&&
      (typeof item==='string'||text(why)),'Check observation '+title);
    seen.add(title);
    return {title,change,why};
  });
}
function distribution(area,works){
  const universe=new Set(),groups=new Map();
  for(const work of works){
    if(work.area!==area||!work.features?.length)continue;
    universe.add(work.family);
    for(const f of features(work.features)){
      if(!groups.has(f.title))groups.set(f.title,[]);
      groups.get(f.title).push({id:work.id,family:work.family,title:work.title,revision:work.revision,kind:work.kind,tier:work.tier,
        change:f.change,why:f.why||work.note});
    }
  }
  const total=universe.size,result=[];
  for(const [title,examples] of groups){
    const voters=change=>new Set(examples.filter(e=>change.includes(e.change)).map(e=>e.family));
    const plus=voters(['keep','add']),minus=voters(['reduce','omit']);
    const support=plus.size,exceptions=minus.size,unreported=total-new Set([...plus,...minus]).size;
    const kind=total===1?'单一来源':exceptions?'按情境取舍':support===total?'共同起点':support===1?'个别做法':'可选扩展';
    result.push({area,title,total,support,exceptions,unreported,kind,
      share:support/total,examples});
  }
  return result.sort((a,b)=>b.share-a.share||a.exceptions-b.exceptions);
}
// Keep linked findings searchable while taking them out of current guidance.
function active(A,index){
  const current=[],watch=[...index.watch];
  const holds=A?null:require('./reference-rework.cjs').read();
  const held=id=>A?A.references.held(id):holds[id]?.reason;
  for(const r of index.current){
    const blocked=[r.area+'.'+r.key,...r.ids].filter(held);
    if(blocked.length)watch.push({...r,changed:[...r.changed,...blocked.map(id=>'暂停引用 · '+id)]});
    else current.push(r);
  }
  return {...index,current,watch};
}
function workset(area,A,index,source=[]){
  const works=[];
  for(const r of index?.current||[])if(r.area===area&&r.basis!=='tested'&&r.steps&&r.features){
    if(A&&[r.area+'.'+r.key,...r.ids].some(id=>A.references.held(id)))continue;
    // Skill observations are owned by the exact branch card. A finding
    // about that work may explain it, but cannot add another family vote.
    if(A?.tierGuide.disciplines.some(d=>A.references.discipline(d.id)===area))continue;
    works.push({...r,family:r.work||r.key,title:r.topic});
  }
  for(const c of source){
    if(c.section!==area||!c.recipe?.features)continue;
    const {id,revision,steps,features:choices}=c.recipe;
    const row=A.skillLibrary.ability(id)||A.skillLibrary.combo(id);
    const family=A.artLibrary.find(m=>m.id===(row?.ownerId||id));
    if(row&&family?.approved&&row.acceptedRevision===revision&&!A.references.held(id,revision)&&A.references.discipline(family.element)===area)
      works.push({id,family:family.id,title:row.title||row.name,revision,area,features:choices,note:steps.join(' → '),
        tier:row.tier,kind:row.kind==='combo'?'combo':'single',target:row.source,steps,sources:c.sources,
        intent:c.recipe.focus||A.references.picks(area).find(p=>p.id===id)?.focus||c.topic,fit:c.recipe.fit,lesson:c.note,check:c.recipe.check});
  }
  return works;
}
function patterns(area,A,index,source=[]){
  return distribution(area,workset(area,A,index,source));
}
function cohort(A,area,kind,tier,index=store()){
  area=A.references.discipline(area.replace(/系$/,''));
  assert(area==='all'||scopeNames.has(area),'Unknown area '+area);
  const subjects=area==='all'?A.tierGuide.disciplines.map(d=>A.references.discipline(d.id)):[area];
  const paused=subjects.filter(k=>A.references.direction(k)?.paused);
  const works=subjects.filter(k=>area!=='all'||!paused.includes(k))
    .flatMap(k=>workset(k,A,index,sectionCards(k)).map(w=>({...w,area,origin:k})));
  const report=require('./reference-cohorts.cjs').compare(works,{area,kind,tier},distribution);
  const role=area==='all'||A.tierGuide.disciplines.some(d=>A.references.discipline(d.id)===area)?'skill':area;
  return {...report,paused,directions:directions(role,area,kind,tier)};
}
// Read only the relevant section for a plan, from current working files.
function sectionCards(area){
  const dir=path.join(root,'Arena/content/references');
  if(!/^[a-z]+$/.test(area)||area==='redraw'||!fs.existsSync(path.join(dir,area+'.json')))return [];
  return read(path.join(dir,area+'.json')).map(c=>({...c,section:area}));
}
function coverage(A,area,works){
  const owners=A.artLibrary.filter(m=>m.approved&&A.references.discipline(m.element)===area);
  const families=new Set(owners.map(m=>m.id));
  const branches=[...A.skillLibrary.abilities,...A.skillLibrary.combos].filter(b=>families.has(b.ownerId||b.id));
  const linked=new Map(works.map(w=>[w.id,w.family]));
  const withdrawn=branches.filter(b=>A.references.held(b.id)).map(b=>b.id);
  const eligible=branches.filter(b=>!withdrawn.includes(b.id));
  const missingBranches=eligible.filter(b=>linked.get(b.id)!==(b.ownerId||b.id)).map(b=>b.id);
  const missing=owners.filter(o=>eligible.some(b=>b.ownerId===o.id)&&!eligible.some(b=>b.ownerId===o.id&&linked.get(b.id)===o.id)).map(o=>o.id);
  return {families:owners.length,branches:branches.length,activeFamilies:new Set(linked.values()).size,withdrawn,missing,missingBranches};
}
function overview(A,areas,index=store()){
  const names=[...new Set(areas.map(k=>A.references.discipline(k)))];
  return names.map(area=>{
    const cards=sectionCards(area),works=workset(area,A,index,cards),findings=distribution(area,works);
    const counts=coverage(A,area,works);
    const picks=A.references.picks(area),paused=!!A.references.direction(area)?.paused;
    return {area,paused,findings,...counts,picks,stamp:stamp([scopeVersion(area),flow.rework,directions('skill',area),A.references.direction(area),counts,findings,
      cards.filter(c=>c.recipe).map(c=>[c.recipe,c.note,c.sources])])};
  });
}
const slug=/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
function scope(area,key){
  assert(scopeNames.has(area)&&typeof key==='string'&&slug.test(key),'Unknown area or invalid topic key');
  return area+'.'+key;
}
function nameOf(r){return scope(r.area,r.key)+'.r'+r.revision}
function text(s){return typeof s==='string'&&s.trim()===s&&!!s&&!/WorkspaceData[\\/]|[A-Za-z]:[\\/]|[\x00-\x1f]|<\/script/i.test(s)}
function validate(r){
  const id=nameOf(r);
  if(r.steps)assert(Array.isArray(r.steps)&&r.steps.length>1&&r.steps.every(text),id+' needs usable steps');
  if(r.features){assert(r.steps,id+' needs the process that produced the result');features(r.features)}
  if(r.work)assert(slug.test(r.work),id+' invalid work key');
  if(r.tier!==undefined)assert(Number.isSafeInteger(r.tier)&&r.tier>=1&&r.tier<=5,id+' invalid tier');
  if(r.kind!==undefined)assert(slug.test(r.kind),id+' invalid kind');
  assert.deepEqual(Object.keys(r).filter(k=>!['steps','features','work','kind','tier'].includes(k)).sort(),
    'area key revision workflow basis ids topic target at note result limits sources files'.split(' ').sort(),id+' · check fields');
  assert(Number.isSafeInteger(r.revision)&&r.revision>0&&/^[0-9a-f]{16}$/.test(r.workflow),id+' invalid revision');
  assert(Object.hasOwn(labels,r.basis),id+' invalid basis');
  for(const k of ['topic','target','at','note','result','limits'])assert(text(r[k]),id+' needs '+k);
  assert(Array.isArray(r.ids)&&r.ids.every(text)&&new Set(r.ids).size===r.ids.length,id+' invalid subjects');
  assert(Array.isArray(r.sources)&&r.sources.length,id+' needs evidence');
  for(const s of r.sources){
    assert.deepEqual(Object.keys(s).sort(),['at','evidence','title','type','url'],id+' source fields');
    assert([s.title,s.url,s.at].every(text),id+' needs source and locator');
  }
  assert.deepEqual(Object.keys(r.files).sort(),paths(r),id+' needs the source and destination fingerprints');
  assert(Object.values(r.files).every(hash=>/^[0-9a-f]{16}$/.test(hash)),id+' invalid fingerprint');
  return id;
}
function paths(r){
  return [...new Set([r.target,...r.sources.filter(s=>s.type==='local').map(s=>s.url)])].sort();
}
function fingerprint(file){
  if(!require('./references.cjs').publicFile(file))return null;
  const raw=fs.readFileSync(path.join(root,file));
  return sha(raw.includes(0)?raw:raw.toString('utf8').replaceAll('\r\n','\n'));
}
// Preserve previous revisions for diagnosis. The latest revision of a topic
// always owns its status, including investigations and retirement.
function assemble(records,hash=fingerprint){
  const latest=new Map(),history=[],current=[],watch=[],retired=[];
  const cache=new Map();
  for(const [name,r] of Object.entries(records).sort((a,b)=>a[1].revision-b[1].revision)){
    assert.equal(name,validate(r),'Record filename must match its identity');
    const key=scope(r.area,r.key),previous=latest.get(key);
    assert.equal(r.revision,(previous?.revision||0)+1,'Revision gap '+key);
    const entry={id:name,...r,previous:previous?.id||null};
    latest.set(key,entry);
    history.push(entry);
  }
  for(const r of latest.values()){
    if(r.basis==='retired'){retired.push(r);continue}
    r.changed=paths(r).filter(file=>{
      if(!cache.has(file))cache.set(file,hash(file));
      return cache.get(file)!==r.files[file];
    });
    r.earlierWorkflow=r.workflow!==scopeVersion(r.area);
    const check=r.basis==='issue'||r.changed.length||r.earlierWorkflow;
    (check?watch:current).push(r);
  }
  return {version,current,watch,history,retired};
}
function store(base=root){
  const dir=path.join(base,folder,'records'),records={};
  if(fs.existsSync(dir))for(const e of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:1)){
    assert(e.isFile()&&e.name.endsWith('.json'),'Unexpected record path '+e.name);
    records[e.name.slice(0,-5)]=read(path.join(dir,e.name));
  }
  return {dir,records,...assemble(records)};
}
function verify(index,valid,sections){
  assert.deepEqual(Object.keys(flow.routes).sort(),Object.keys(tasks).sort(),'Route every contributor role');
  const refs=require('./references.cjs');
  for(const r of [...index.current,...index.watch]){
    const allow=Object.hasOwn(sections,r.area)?valid:new Set(r.ids);
    // A missing destination remains traceable. Report changed inputs separately.
    const sources=r.sources.filter(s=>s.type!=='local'||!r.changed.includes(s.url));
    if(sources.length)refs.verifyCard({...r,sources},allow,r.id);
  }
}
function brief(area,index=active(null,store())){
  const areas=new Set(['production',area,...(flow.routes[area]||[])]);
  const relevant=m=>areas.has(m.area);
  const current=index.current.filter(relevant).sort((a,b)=>Number(b.basis==='creator')-Number(a.basis==='creator'));
  const candidates=current.filter(m=>m.steps).map(m=>({id:m.id,focus:m.topic,target:m.target,at:m.at,
    sources:m.sources,steps:m.steps,check:m.result,lesson:m.note,limits:m.limits}));
  const findings=[...areas].flatMap(k=>patterns(k,null,index)).filter(r=>r.examples.length);
  return {version,directions:directions(area,area),stamp:stamp([scopeVersion(area),flow.rework,directions(area,area),current,findings,index.watch.filter(relevant)]),entry:folder+'/README.md',steps:[flow.rework,...flow.steps],candidates,findings,
    guidance:Object.keys(flow.guidance).filter(k=>areas.has(k)).map(k=>flow.guidance[k]),
    current,watch:index.watch.filter(relevant)};
}
function template(area,key,index=store()){
  const name=scope(area,key),last=index.history.findLast(r=>scope(r.area,r.key)===name);
  return {area,key,revision:(last?.revision||0)+1,workflow:scopeVersion(area),basis:'tested',ids:last?.ids||[],
    topic:last?.topic||'',target:last?.target||'',at:last?.at||'',note:last?.note||'',result:'',limits:last?.limits||'',
    ...(last?.steps?{steps:last.steps}:{}),...(last?.features?{features:last.features}:{}),
    ...Object.fromEntries(['work','tier','kind'].filter(k=>last?.[k]!==undefined).map(k=>[k,last[k]])),
    sources:last?.sources||[{title:'',url:'',at:'',type:'local',evidence:'inspected'}]};
}
function record(input,base=root){
  const now=store(base),id=nameOf(input);
  assert.equal(input.workflow,scopeVersion(input.area),'Read the current workflow and refresh this entry');
  assert(!Object.hasOwn(now.records,id),'Revision already recorded. Open the latest entry.');
  const files=Object.fromEntries(paths(input).map(file=>{
    const hash=fingerprint(file);
    assert(hash,'Missing or private source or destination '+file);
    return [file,hash];
  }));
  const row={...input,files};
  const previous=now.records[input.area+'.'+input.key+'.r'+(input.revision-1)];
  if(previous&&require('node:util').isDeepStrictEqual({...previous,revision:row.revision},row))
    return {id:nameOf(previous),version,unchanged:true};
  const next=assemble({...now.records,[id]:row});
  const refs=require('./references.cjs');
  refs.verifyCard(row,new Set(row.ids),id);
  const {missing}=refs.dataset(require('./guide.cjs').loadArena(),next);
  fs.mkdirSync(now.dir,{recursive:true});
  fs.writeFileSync(path.join(now.dir,id+'.json'),JSON.stringify(row,null,2)+'\n',{flag:'wx'});
  return {id,version,current:next.current.length,watch:next.watch.length,missing};
}
function trace(term,index,A,data){
  assert(text(term),'Give a source URL, file, move, slot, title or topic');
  const q=term.toLowerCase(),book=A.references.book(data);
  const match=(...terms)=>terms.some(s=>s?.toLowerCase().includes(q));
  const ids=new Set([...data.moves.filter(m=>match(m.title)||m.id===q).map(m=>m.id),
    ...Object.keys(data.names).filter(k=>k.toLowerCase()===q||match(data.names[k]))]);
  const exact=ids.has(term)||ids.has(q)||data.moves.some(m=>m.title===term);
  const related=r=>r.ids.some(id=>ids.has(id))||(!exact&&match(r.id,r.topic,r.target,r.at,r.note,...r.ids,...r.sources.flatMap(s=>[s.title,s.url,s.at])));
  const topics=new Set(index.history.filter(related).map(r=>scope(r.area,r.key)));
  const use=r=>topics.has(scope(r.area,r.key));
  const history=index.history.filter(use).reverse();
  const cards=data.cards.filter(related);
  for(const row of [...history,...cards])for(const id of row.ids)ids.add(id);
  const affected=new Set(),comparisons=new Set(),destinations=[];
  for(const id of ids){
    const row=book.lookup(id);
    if(row)destinations.push(row.brief?{id,source:'Arena/content/references/redraw.json',clips:row.brief.clips}:
      {id,source:row.source,poseSource:row.poseSource,upstream:row.upstream});
    for(const user of row?.directUsers||[]) {
      affected.add(user);
      for(const other of book.lookup(user).downstream)affected.add(other);
    }
    for(const user of row?.downstream||[])affected.add(user);
    for(const user of row?.comparisons||[])comparisons.add(user);
  }
  const findings=[...scopeNames].flatMap(k=>patterns(k,A,index,data.cards)).filter(t=>match(t.title)||
    t.examples.some(e=>ids.has(e.id)||history.some(h=>h.id===e.id)));
  return {version,current:index.current.filter(use),watch:index.watch.filter(use),retired:index.retired.filter(use),findings,
    destinations,affected:[...affected],comparisons:[...comparisons],history,cards};
}
function main(args){
  const [cmd,a,b]=args;
  let out;
  switch(cmd){
    case 'template':out=template(a,b);break;
    case 'record':out=record(read(a==='-'?0:a));break;
    case 'history':case 'watch':case 'current':{
      const index=store();
      out={version,rows:(cmd==='history'?index:active(require('./guide.cjs').loadArena(),index))[cmd].filter(m=>(!a||m.area===a)&&(!b||m.key===b))};break;
    }
    case 'start':{
      assert(scopeNames.has(a),'Choose a project role or research area');
      const A=require('./guide.cjs').loadArena({partial:true});
      out=brief(a,active(A,store()));
      const subjects=[a,...(flow.routes[a]||[])].filter(k=>sectionCards(k).length);
      if(subjects.length)out.sections=overview(A,subjects);
      break;
    }
    case 'trace':{
      const index=store(),A=require('./guide.cjs').loadArena();
      out=trace(args.slice(1).join(' '),active(A,index),A,require('./references.cjs').dataset(A,index).data);
      break;
    }
    default:throw Error('Use start <area>, template <area> <key>, record <file|->, watch, history, current or trace <term>');
  }
  console.log(JSON.stringify(out,null,2));
}
module.exports={flow,version,labels,brief,store,verify,assemble,template,record,trace,stamp,scopeVersion,patterns,features,distribution,sectionCards,overview,workset,cohort,directions,coverage,active};
if(require.main===module)try{main(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=1}
