// Read the live move owners and author-maintained evidence. No network during build.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const review=require('./reference-review.cjs');
const rework=require('./reference-rework.cjs');
const folder='Arena/content/references',output='Arena/ui/reference-data.js';
const sections={motion:'动作',melee:'体术',metal:'金',wood:'木',water:'水',fire:'火',
  earth:'土石',wind:'风',thunder:'雷',engine:'引擎与通用'};
const types={footage:'实机与录像',art:'美术',guide:'技法',code:'实现',paper:'论文',data:'数据',local:'项目内'};
const evidence={frames:'有采帧记录',inspected:'查阅过原文或实现',description:'文字记录',lead:'待核对'};
const keys=Object.keys(sections);
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/^\uFEFF/,'');
function publicFile(p) {
  if(!/^(?:(?:Arena|Kinetics|Lab|Coordination|Field|Workbench|Skills|TestRecords|tools|Tech|Story|Sources|Play)\/|[^/]+\.md$)/.test(p) ||
    /^Skills\/Local\/|(?:^|\/)(?:node_modules|WorkspaceData|Local)\//i.test(p) ||
    /[\\#?\x00-\x1f:]/.test(p))return false;
  let dir=root;
  for(const part of p.split('/')){
    if(!part || part.startsWith('.') || !fs.statSync(dir).isDirectory() || !fs.readdirSync(dir).includes(part))return false;
    dir=path.join(dir,part);
    if(fs.lstatSync(dir).isSymbolicLink())return false;
  }
  return fs.statSync(dir).isFile();
}
function web(url){
  if(!/^https?:\/\/[^\s\\<>"\x00-\x1f]+$/.test(url))return false;
  try{
    const link=new URL(url);
    return !link.username && !link.password && !link.port && link.hostname.includes('.') &&
      !/^(?:localhost\.|127\.|0\.|10\.|169\.254\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)|(?:^|\.)(?:local|localhost)$/i.test(link.hostname) &&
      !/[?&](?:access_token|auth|api_key|signature|x-amz-signature)=/i.test(url);
  }catch{return false}
}
function verifyCard(card,validIds,where){
  const text=s=>typeof s==='string' && s.trim()===s && s.length &&
    !/WorkspaceData[\\/]|[A-Za-z]:\\|[\x00-\x1f]|<\/script/i.test(s);
  assert(text(card.topic)&&text(card.note),where+' requires a topic and transfer note');
  assert(Array.isArray(card.ids)&&new Set(card.ids).size===card.ids.length,where+' needs distinct ids');
  for(const id of card.ids)assert(validIds.has(id),where+' unknown move or slot '+id);
  assert(Array.isArray(card.sources)&&card.sources.length,where+' needs attributable sources');
  const entries=new Set();
  for(const item of card.sources){
    const {url,title,type,evidence:level,at}=item;
    assert(text(title)&&text(url)&&(at===undefined||text(at)),where+' needs a title, source or locator: '+url);
    assert(Object.hasOwn(types,type)&&Object.hasOwn(evidence,level),where+' unknown source type or evidence for '+url);
    assert(type==='local'?publicFile(url):web(url),where+' invalid, private or stale path '+url);
    const key=url+'\n'+(at||'');
    assert(!entries.has(key),where+' repeated source '+url);
    entries.add(key);
  }
}
function scanSamples() {
  const hits=[];
  for(const f of fs.readdirSync(path.join(root,'Arena/samples')).sort()){
    if(!f.endsWith('.js'))continue;
    const file='Arena/samples/'+f;
    read(file).split(/\r?\n/).forEach((line,i)=>{
      for(const m of line.matchAll(/https?:\/\/[^\s<>"\x60，。；、【】]+/g)){
        let url=m[0].replace(/[.,;:'\]]+$/,'');
        if(url.endsWith(')')&&!url.includes('('))url=url.slice(0,-1);
        hits.push({file,line:i+1,url});
      }
    });
  }
  return hits;
}
function dataset(A,queue=review.store()){
  if(!A.referenceReview)rework.attach(A);
  queue=review.active(A,queue);
  const rows=require('./motion-use.cjs').inventory(A);
  const names=Object.fromEntries(A.catalog.motions.map(m=>[m.code,m.name]));
  const valid=new Set([...Object.keys(names),...rows.map(r=>r.id)]);
  review.verify(queue,valid,sections);
  const disciplines=Object.fromEntries(A.tierGuide.disciplines.map(d=>[d.storyId,d.id==='body'?'melee':d.id]));
  const moves=rows.map(r=>{
    const section=disciplines[r.element];
    assert(section&&Object.hasOwn(sections,section),'Missing reference section '+r.id);
    assert(publicFile(r.source)&&publicFile(r.poseSource),'Missing motion owner '+r.id);
    const origin=r.status==='approved'&&(A.skillLibrary.ability(r.id)||A.skillLibrary.combo(r.id));
    const kind=origin?(origin.kind==='combo'?'combo':'single'):(r.path.length>1?'combo':'single');
    const bindings=r.slotUses.filter(u=>u.reason==='input').map(u=>({input:u.scope,slot:u.code}));
    return {id:r.id,parent:r.parent,title:r.title,section,status:r.status,mode:r.mode,tier:r.tier,kind,bindings,
      path:r.path,imports:r.imports,source:r.source,poseSource:r.poseSource,direct:r.directSlots,compare:r.comparisonSlots,variants:r.variants};
  });
  const files=fs.readdirSync(path.join(root,folder)).filter(f=>f.endsWith('.json'));
  assert.deepEqual(files.sort(),[...keys,'redraw'].map(s=>s+'.json').sort(),'Check section filenames in '+folder);
  const cards=[],covered=new Set(),urls=new Set(),missing=[];
  for(const section of keys){
    const file=folder+'/'+section+'.json',list=JSON.parse(read(file));
    assert(Array.isArray(list)&&list.length,file+' needs cards');
    for(const [i,card] of list.entries()){
      verifyCard(card,valid,file+' #'+(i+1));
      const {ids,topic,note,sources,recipe}=card;
      if(recipe){
        review.features(recipe.features);
        assert(Number.isSafeInteger(recipe.revision)&&recipe.revision>=0,'Missing outcome revision '+recipe.id);
        const current=A.skillLibrary.ability(recipe.id)||A.skillLibrary.combo(recipe.id);
        if(current&&current.acceptedRevision!==recipe.revision){
          recipe.stale=true;
        }
        assert(ids.includes(recipe.id)&&moves.some(m=>m.section===section&&m.id===recipe.id)&&
          !cards.some(c=>c.recipe?.id===recipe.id)&&Array.isArray(recipe.steps)&&recipe.steps.length>1&&
          [...recipe.steps,recipe.check,recipe.fit].every(s=>typeof s==='string'&&s.trim())&&
          sources.some(s=>s.at&&['inspected','frames'].includes(s.evidence)),file+' · check process and locator for '+recipe.id);
      }
      for(const id of ids)covered.add(section+'/'+id);
      for(const source of sources)urls.add(source.url);
      cards.push({section,ids,topic,note,recipe,sources:sources.map(({url,title,type,evidence,at})=>({url,title,type,evidence,at}))});
    }
  }
  // Keep the use of a source separate from the research index. Changed
  // inputs remain discoverable without silently restoring an older method.
  const project=r=>Object.hasOwn(sections,r.area);
  const projectRow=({id,area,ids,basis,topic,target,at,sources,note,result,limits,steps,earlierWorkflow,changed})=>
    ({id,area,ids,basis,topic,target,at,sources,note,result,limits,steps,earlierWorkflow,changed});
  const methods=queue.current.filter(project).map(projectRow);
  const watch=queue.watch.filter(project).map(projectRow);
  for(const m of [...methods,...watch]){
    for(const id of m.ids)covered.add(m.area+'/'+id);
    for(const s of m.sources)urls.add(s.url);
  }
  const workflow={version:review.version,steps:[review.flow.rework,...review.flow.steps],guidance:review.flow.guidance,labels:review.labels};
  for(const board of A.intent){
    const seen=new Set();
    for(const {id,focus} of board.picks||[]){
      const row=moves.find(m=>m.id===id);
      assert(row&&row.section===A.references.discipline(board.id)&&!seen.has(id)&&focus?.trim(),
        'Stale, duplicate or misplaced preferred reference '+board.id+'/'+id);
      if(!cards.some(c=>c.recipe?.id===id))missing.push(board.id+'/'+id+' · attach a process and check to the source card');
      seen.add(id);
    }
  }
  for(const m of moves)if(!covered.has(m.section+'/'+m.id))
    missing.push(m.section+' needs '+m.id+' ('+m.title+')');
  // Shared citations can cover multiple IDs. Each admitted branch still needs
  // its own position and procedure, including held-state and paused branches.
  for(const m of moves)if(m.status==='approved'&&!cards.some(c=>c.recipe?.id===m.id))
    missing.push(m.section+'/'+m.id+' · missing branch recipe for '+m.title);
  for(const code of Object.keys(names))if(!covered.has('motion/'+code))missing.push('motion needs '+code);
  for(const h of scanSamples())if(!urls.has(h.url))missing.push(h.file+':'+h.line+' unfiled '+h.url);
  const redraw=JSON.parse(read(folder+'/redraw.json'));
  assert.deepEqual(Object.keys(redraw).sort(),Object.keys(names).sort(),'Each motion needs a redraw brief');
  for(const [code,b] of Object.entries(redraw)){
    assert([b.principle,b.adaptation,b.check].every(s=>typeof s==='string' && s.trim()),code+' lacks transfer, adaptation or check');
    assert(Array.isArray(b.clips)&&b.clips.length&&b.clips.every(([id,a,z])=>
      /^[\w-]+$/.test(id)&&Number.isInteger(a)&&Number.isInteger(z)&&a>=0&&z>a),code+' invalid take range');
    const slot=[...cards.filter(c=>c.section==='motion'),...[...methods,...watch]
      .filter(c=>c.area==='motion')].filter(c=>c.ids.includes(code));
    if(!slot.some(c=>c.sources.some(s=>s.evidence==='frames'&&s.at)))missing.push(code+' needs original frame evidence');
  }
  const findings=keys.flatMap(k=>review.patterns(k,A,queue,cards));
  const holds=rework.update(A,cards);
  return {data:{sections,types,evidence,names,redraw,moves,cards,methods,watch,workflow,findings,holds},missing};
}
function fingerprints(data){
  const paths=new Set(['Arena/content/intent.js','Arena/content/library/approved.js','Kinetics/poses.js',
    'Arena/core/body-motion.js','Arena/core/stride.js','Arena/core/vault-motion.js',
    ...data.moves.flatMap(m=>[m.source,m.poseSource]),
    ...[...keys,'redraw'].map(k=>folder+'/'+k+'.json')]);
  const hash=p=>require('node:crypto').createHash('sha256').update(read(p).replaceAll('\r\n','\n')).digest('hex').slice(0,16);
  return Object.fromEntries([...paths].sort().map(p=>[p,hash(p)]));
}
function changes(A,data,old,now){
  const book=A.references.book(data);
  return [...new Set([...Object.keys(now),...Object.keys(old)])].filter(file=>old[file]!==now[file]).map(file=>{
    // A section or a shared rig can have consumers beyond the owner file.
    const section=keys.find(k=>file===folder+'/'+k+'.json');
    const rig=['Kinetics/poses.js','Arena/core/body-motion.js','Arena/core/stride.js',
      folder+'/redraw.json',folder+'/motion.json'].includes(file);
    const owned=data.moves.filter(m=>[m.source,m.poseSource].includes(file)||
      (rig && m.direct.length)||section===m.section||(m.id==='vault'&&file==='Arena/core/vault-motion.js')).map(m=>m.id);
    const affected=new Set(owned.flatMap(id=>[id,...book.lookup(id).downstream]));
    const comparisons=rig?data.moves.filter(m=>m.compare.length&&!affected.has(m.id)).map(m=>m.id):[];
    return {file,affected:[...affected],comparisons};
  });
}
function compile(data,hashes=fingerprints(data)) {
  // Array order and line endings are stable across contributors and checkouts.
  const {cards,...meta}=data;
  const encode=value=>JSON.stringify(value).replaceAll('<','\\u003c');
  return '// Generated by node tools/references.cjs --write from Arena/content/references/.\n'+
    '// Sources '+JSON.stringify(hashes)+'\n'+
    'globalThis.Arena.referenceData={...'+encode(meta)+',cards:[\n'+cards.map(encode).join(',\n')+'\n]};\n';
}
function search(A,data,terms){
  const words=terms.map(t=>t.toLowerCase());
  const {names,moves,cards}=data;
  const match=(...strings)=>words.every(w=>strings.join(' ').toLowerCase().includes(w));
  const tag=words.length===1?words[0]:'';
  const code=Object.keys(names).find(id=>id.toLowerCase()===tag);
  const id=moves.find(m=>m.id===tag||m.title===tag)?.id;
  const group=keys.find(k=>k===A.references.discipline(tag)||sections[k]===tag||sections[k]+'系'===tag);
  const book=A.references.book(data);
  const selected=book.ranked(group).filter(m=>code?m.direct.includes(code)||m.compare.includes(code):
    id?m.id===id||m.parent===id:group?group===m.section:match(m.id,m.title,m.section,sections[m.section],m.source,m.poseSource,...m.direct,...m.compare));
  const targets=new Set(selected.flatMap(m=>[m.id,m.parent]));
  const entries=cards.filter(c=>code?c.ids.includes(code):group?c.section===group:
    c.ids.some(key=>targets.has(key))||!id&&match(c.topic,c.note,c.section,sections[c.section],
      ...c.ids.map(key=>key+' '+(names[key]||'')),...c.sources.map(s=>[s.url,s.title,s.at].join(' '))));
  const blows=selected.some(m=>m.id==='vault')?A.vaultMotion.inspect():undefined;
  const relevant=new Set([...entries.flatMap(e=>e.ids),...selected.flatMap(m=>[...m.direct,...m.compare])]);
  const redraw=Object.fromEntries(Object.entries(data.redraw).filter(([k])=>code?k===code:relevant.has(k)));
  const details=code||id?book.lookup(code||id):null;
  const section=group||details?.section;
  const use=m=>code||id?(m.ids.includes(code||id)||!m.ids.length&&m.area===(code?'motion':section)):
    group?m.area===group:match(m.area,m.topic,m.target,m.at,m.note,m.result,m.limits,...m.ids,...m.sources.map(s=>s.url));
  const methods=data.methods.filter(use),watch=data.watch.filter(use);
  const comparison=id?book.comparison(id):null;
  const priority=id?[id,...(comparison?.inputs||[])]:[];
  const candidates=A.references.candidates(section,cards.filter(c=>!c.recipe?.stale),moves,methods,code&&{id:code,name:names[code],brief:redraw[code]},priority);
  const findings=data.findings.filter(t=>t.area===(code?'motion':section)&&t.examples.length);
  const withdrawn=selected.filter(m=>A.references.held(m.id)).map(m=>({id:m.id,reason:A.references.held(m.id)}));
  if(code&&details.held)withdrawn.unshift({id:code,reason:details.held});
  const stamp=review.stamp([review.scopeVersion(code?'motion':section),review.flow.rework,review.directions('skill',section),A.references.direction('common'),A.references.direction(section),
    candidates,methods,watch,findings,withdrawn,comparison,code&&redraw[code]]);
  return {stamp,candidates,findings,withdrawn,own:details?.own,comparison,workflow:data.workflow,guidance:data.workflow.guidance[code||section==='motion'||section==='melee'?'motion':section==='engine'?'engine':'effects'],
    methods,watch,
    moves:selected,cards:entries,blows,redraw,picks:A.references.picks(section),
    paused:A.references.direction(section)?.paused||false,
    upstream:details?.upstream,downstream:details?.downstream};
}
function format({workflow,guidance,methods,watch,moves,cards,blows,redraw,picks,paused,upstream,downstream}){
  return [
    '现行流程 '+workflow.version+' · Coordination/References/README.md\n'+workflow.steps.join('\n'),
    guidance,
    ...watch.map(m=>'需复核 · '+m.id+' · '+m.topic+' · '+[m.target,...m.changed].join(' ')),
    ...methods.map(m=>workflow.labels[m.basis]+' · '+m.id+' · '+m.topic+'\n'+[m.target+' · '+m.at,m.note,m.result,m.limits,...m.sources.map(s=>s.url+' '+s.at)].join('\n')),
    paused?'暂停制作 · 仅供研究':null,
    ...picks.map(p=>'优先看 · '+p.id+' · '+p.focus),
    upstream?.length?'使用的招式 · '+upstream.join(' '):null,
    downstream?.length?'依赖此招 · '+downstream.join(' '):null,
    ...moves.map(m=>m.id+' · '+m.title+' ['+m.mode+'] '+m.poseSource+'\n  直接取姿势 '+(m.direct.join(' ')||'—')+' · 仅供对照 '+(m.compare.join(' ')||'—')),
    ...(blows||[]).map(b=>'第 '+b.group+' 击 ['+b.at+'–'+b.until+'] '+b.variants.map(v=>v.kind+' '+(v.slot||'独立编排')).join(' / ')),
    ...Object.entries(redraw).map(([id,b])=>[id+' · '+b.clips.map(p=>p.join(' ')).join(' / '),b.principle,b.adaptation,b.check].join('\n')),
    ...cards.map(c=>'[研究记录 · '+sections[c.section]+' · '+c.ids.join(', ')+'] '+c.topic+'\n'+c.note+'\n'+
      c.sources.map(s=>'  '+evidence[s.evidence]+' · '+s.title+(s.at?' · '+s.at:'')+'  '+s.url).join('\n'))
  ].filter(Boolean).join('\n\n')||'没有匹配的资料。';
}
function compact(r){
  const entries=(r.own?.archived?[r.own]:r.candidates.slice(0,3)).map(require('./guide.cjs').candidateText);
  const row=r.moves.find(m=>m.id===r.own?.id),cmp=r.comparison;
  return [r.changed?'开工后参考有更新，请重新比较候选做法。':null,r.paused?'暂停制作 · 仅供研究':null,
    ...r.withdrawn.map(m=>'暂停引用 · '+m.id+' · '+m.reason),
    row&&[row.title,'K'+row.tier,row.kind==='combo'?'连招':'单招',row.path.join(' → ')].join(' · '),
    !row&&cmp?.intent,cmp?.inputs.length&&'组成招式 · '+cmp.inputs.join(' / '),cmp?.peer&&'同系对照 · '+cmp.peer,
    ...entries,...r.findings.map(require('./guide.cjs').patternText),...r.watch.slice(0,3).map(m=>'需复核 · '+m.id+' · '+m.target),
    ...r.methods.filter(m=>!m.steps).slice(0,3).map(m=>m.topic+' · '+m.note+'\n  '+m.target+' · '+m.at+' · '+m.result),
    !entries.length&&r.guidance,
    ...(!entries.length&&!r.withdrawn.length&&Object.keys(r.redraw).length===1?Object.values(r.redraw).map(b=>
      [b.principle,b.adaptation,b.check,...b.clips.map(t=>t.join(' '))].join('\n')):[]),
    !entries.length&&r.cards.slice(0,2).map(c=>c.topic+' · '+c.note+'\n  '+c.sources[0].url).join('\n'),
    '本次参考 '+r.stamp+' · '+r.cards.length+' 条研究记录 · --all 展开出处与相关招式'].filter(Boolean).join('\n');
}
function main(args){
  const query=args.filter(a=>a!=='--json'&&a!=='--all');
  const i=query.indexOf('--since'),since=i===-1?null:query.splice(i,2)[1];
  if(i!==-1)assert(/^[a-f0-9]{16}$/.test(since),'Expected --since and the previous reference stamp');
  const [op,...terms]=query;
  const A=require('./guide.cjs').loadArena();
  const {data,missing}=dataset(A);
  const external=new Set(data.cards.flatMap(c=>c.sources.filter(s=>s.type!=='local').map(s=>s.url)));
  const info={cards:data.cards.length,moves:data.moves.length,slots:Object.keys(data.names).length,urls:external.size};
  const print=(value,plain)=>console.log(args.includes('--json')?JSON.stringify(value,null,2):plain);
  if(op==='--review'){
    const old=fs.existsSync(path.join(root,output))?read(output):'';
    const manifest=old.match(/^\/\/ Sources (.*)$/m);
    const changed=changes(A,data,manifest?JSON.parse(manifest[1]):{},fingerprints(data));
    const leads=data.cards.flatMap(c=>c.sources.filter(s=>s.evidence==='lead'||s.evidence==='description')
      .map(s=>({section:c.section,ids:c.ids,...s})));
    const independent=data.moves.filter(m=>!m.direct.length&&!m.compare.length).map(m=>m.id);
    const {watch}=review.active(A,review.store());
    const coverage=review.overview(A,keys).map(({area,paused,branches,families,withdrawn,missing,missingBranches})=>
      ({area,paused,branches,families,withdrawn,missing,missingBranches}));
    const book=A.references.book(data);
    const reanalysis=Object.entries(data.holds).map(([id,h])=>{
      const item=book.lookup(id);
      return {id,...h,affected:item?.directUsers||item?.downstream||watch.find(r=>r.area+'.'+r.key===id)?.ids||[],
        comparisons:item?.comparisons||[]};
    });
    const detached=coverage.flatMap(s=>s.missing.map(id=>s.area+' · '+id));
    return print({watch,coverage,reanalysis,detached,missing,changed,leads,independent},[
      ...reanalysis.map(r=>'Withdrawn · '+r.id+' · '+r.reason+' · check consumers '+r.affected.join(' ')),
      ...detached.map(d=>'Accepted work outside the current evidence set · '+d),
      ...watch.map(m=>'Revisit · '+m.id+' · '+m.topic+' · '+[m.basis,...m.changed,m.earlierWorkflow?'workflow changed':''].join(' ')),
      ...missing,...changed.map(s=>'Changed '+s.file+' '+s.affected.join(' ')+
      (s.comparisons.length?' · compare separately '+s.comparisons.join(' '):'')),
      ...independent.map(id=>'Independent motion · review the original before redrawing '+id),
      ...leads.map(s=>[s.section,...s.ids,s.evidence,s.url].join(' '))].join('\n')||'No open items');
  }
  if(op==='--check'||op==='--write'){
    if(op==='--write')rework.save(A.referenceReview.holds,data.holds);
    else assert.deepEqual(data.holds,A.referenceReview.holds,'Capture open revisions with node tools/references.cjs --write');
    if(missing.length)throw Error(missing.join('\n'));
    const src=compile(data);
    const current=fs.existsSync(path.join(root,output))?read(output).replaceAll('\r\n','\n'):'';
    if(current!==src){
      if(op==='--check')throw Error('Stale '+output+' · run node tools/references.cjs --write');
      fs.writeFileSync(path.join(root,output),src);
    }
    return print(info,'Reference archive '+JSON.stringify(info));
  }
  if(op?.startsWith('--'))throw Error('Expected --check, --review, --write, or search terms');
  const result=search(A,data,op?[op,...terms]:[]);
  if(since)result.changed=since!==result.stamp;
  print(result,compact(result)+(args.includes('--all')?'\n\n'+format(result):''));
}
module.exports={main,dataset,compile,search,scanSamples,web,publicFile,verifyCard,changes,fingerprints};
if(require.main===module)try{main(process.argv.slice(2))}catch(e){console.error(e.message);process.exitCode=1}
