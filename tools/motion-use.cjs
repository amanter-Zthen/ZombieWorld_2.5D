// Read-only audit of the built-in skill studies in a trusted studio checkout.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.dirname(__dirname), performance='Arena/samples/performance.js';
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const unique=list=>[...new Set(list)];
function check(ok,message){if(!ok)throw Error(message);}

// Empty indices are meaningful. For example, the saber dismissal uses [3].
function variants(art){
  const list=art.variantPoses??[];
  check(Array.isArray(list),art.id+' invalid variantPoses');
  const indices=Object.keys(list).map(Number);
  check(indices.every(i=>Number.isInteger(i)&&typeof list[i]==='function'),art.id+' missing variant builder');
  return indices;
}

// Observe the page's own compiler on a separate VM. Instrumenting the supplied
// Arena would change its function identities and could invalidate cached cuts.
function traceBuilders(){
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  const owners=new Map(),scripts=new Set(),curves=new Map();
  let active,file;
  function sample(m,hook,pose){
    if(active){
      check(m?.code,active.id+' unresolved '+hook);
      active.calls.push({code:m.code,hook});
      if(pose)active.native.add(pose.q);
    }
    return pose;
  }
  function watch(A){
    const native=A.nativePose,rig=ctx.MannequinPoses,body=rig.sampleBody;
    A.nativePose=(p,a,...rest)=>sample(A.motionById(a?.motionId),'nativePose',native(p,a,...rest));
    rig.sampleBody=(p,clip,...rest)=>{
      // Several motions share a poseId. Require the full clock to disambiguate.
      const matches=A.catalog.motions.filter(m=>m.poseId===clip.id&&
        m.wind===clip.wind&&m.active===clip.active&&m.duration===clip.duration);
      return sample(matches.length===1&&matches[0],'sampleBody',body(p,clip,...rest));
    };
    for(const [id,info] of owners){
      const art=A.arts[id];
      function wrap(object,key,label){
        const build=object[key];
        check(typeof build==='function',id+' missing '+label+' builder');
        info.builders.set(label,build);
        object[key]=function(...args){
          if(active){
            if(active.id!==id)active.imports.add(id);
            return build.apply(this,args);
          }
          active={id,calls:[],imports:new Set(),native:new WeakSet()};
          try{
            const keys=build.apply(this,args);
            check(keys.length>1&&keys.every(k=>k.q?.length===21&&k.q.every(Number.isFinite)),
              id+' invalid BODY-001 keys in '+label);
            info.tracks.push({label,keys:keys.length,imports:[...active.imports],
              nativeOnly:keys.every(k=>active.native.has(k.q)),calls:active.calls});
            return keys;
          }finally{active=null;}
        };
      }
      wrap(art,'poses','base');
      if(art.trialPoses)wrap(art,'trialPoses','trial');
      for(const i of variants(art))wrap(art.variantPoses,i,'variant '+i);
    }
  }
  for(const [,src] of read('Arena/index.html').matchAll(/<script src="([^"]+)"/g)){
    if(src.startsWith('ui/'))break;
    file=path.posix.join('Arena',src);
    check(!scripts.has(file),'Duplicate script '+file);
    scripts.add(file);
    if(file===performance)watch(ctx.Arena);
    vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
    if(file==='Arena/core/direction.js')break;
    if(file==='Arena/core/view.js'){
      const A=ctx.Arena,curve=A.motionSample;
      A.motionSample=(motion,...args)=>{
        if(active)sample(motion,'motionSample');
        else{
          if(!curves.has(file))curves.set(file,new Set());
          curves.get(file).add(motion.code);
        }
        return curve(motion,...args);
      };
    }
    for(const [id,art] of Object.entries(ctx.Arena?.arts||{})){
      const prior=owners.get(id);
      if(prior)check(prior.art===art,'Replaced study '+id+' in '+file);
      else owners.set(id,{art,source:file,tracks:[],builders:new Map()});
    }
  }
  const A=ctx.Arena;
  check(A?.performance?.frame,'Missing '+performance);
  for(const [id,info] of owners){
    const pose={id,t:0,trial:true};
    if(info.art.trialPoses)A.performance.frame(null,pose);
    for(const variant of variants(info.art))A.performance.frame(null,{...pose,variant});
    check(info.tracks.length===info.builders.size,id+' incomplete pose compilation');
  }
  return {owners,scripts,curves,frame:A.performance.frame};
}

function branches(A){
  const {skillLibrary:lib}=A;
  check(!A.libraryError&&!lib.errors.length,A.libraryError||lib.errors.join(' / '));
  const rows=[],seen=new Set();
  function add(id,parent,status,library){
    const row=library.ability(id)??library.combo(id);
    check(row?.id===id&&row.ownerId===parent,'Missing or misowned '+status+' branch '+id+' in '+parent);
    check(!seen.has(id),'Duplicate branch '+id);
    seen.add(id);
    rows.push({row,parent,status,library});
  }
  for(const family of A.artLibrary){
    const ids=unique([family.id,...family.abilities.map(a=>a.id),...(family.linked||[]),
      ...(family.combos||[]).map(c=>c.id)]);
    for(const id of ids)add(id,family.id,'approved',lib);
  }
  const approved=[...lib.abilities,...lib.combos];
  for(const row of approved)check(seen.has(row.id),'Unowned approved branch '+row.id);
  check(new Set(approved.map(r=>r.id)).size===seen.size&&approved.length===seen.size,
    'Missing or duplicate branch in the approved projection');
  for(const group of A.trials.list()){
    // A revision can target an approved ID. Keep its existing owner until the
    // creator admits it. This audit covers ordinary and new pending studies.
    if(group.revision)continue;
    check(group.branches.some(b=>b.id===group.id),'Missing pending family '+group.id);
    for(const branch of group.branches){
      const plan=A.trials.prepare(group.id,branch.id);
      check(plan.ok,'Invalid trial '+branch.id+' '+plan.errors.join(' / '));
      add(branch.id,group.id,'pending',plan.library);
    }
  }
  return rows;
}

function inventory(A){
  const entries=branches(A),trace=traceBuilders();
  const byCode=new Map(A.catalog.motions.map(m=>[m.code,m]));
  check(byCode.size===A.catalog.motions.length,'Duplicate motion code');
  const studies=new Set(entries.map(({row})=>row.studyId));
  for(const [id,owner] of trace.owners){
    check(A.arts[id]?.id===id,'Missing registered study '+id);
    if(owner.art.ready)check(studies.has(id),'Missing playable branch '+id);
  }
  return entries.map(({row,parent,status,library})=>{
    const {id,title,tier,element,studyId,source,delivery}=row;
    const study=A.sequence.studyFor(studyId),art=A.arts[studyId],owner=trace.owners.get(studyId);
    check(study&&trace.scripts.has(source),id+' missing study or registered source '+source);
    const uses=[],use=(code,reason,scope)=>{
      const m=byCode.get(code);
      check(m&&/^M-\d{4}$/.test(code)&&A.motionById(m.id)===m,id+' unknown slot '+code);
      const direct=reason==='nativePose'||reason==='sampleBody';
      const prior=uses.find(u=>u.code===code&&u.reason===reason&&u.scope===scope);
      if(prior)prior.count++;
      else uses.push({code,role:m.role,kind:direct?'direct':'comparison',reason,scope,count:1});
    };
    const variantIndices=art?variants(art):[];
    if(owner){
      check(art===A.arts[id]&&source===owner.source&&(!art.source||art.source===source),
        id+' source mismatch '+source+' / '+owner.source);
      const hooks=[art.poses,...(art.trialPoses?[art.trialPoses]:[]),...variantIndices.map(i=>art.variantPoses[i])];
      check(hooks.length===owner.builders.size&&[...owner.builders.values()].every((f,i)=>
        typeof hooks[i]==='function'&&String(f)===String(hooks[i]))&&
        String(variantIndices)===String(variants(owner.art)),id+' pose builders differ from '+source);
      const inputs=A.artInputs.inspectCut(id,key=>library.ability(key));
      check(inputs.status==='complete',id+' invalid bindings '+inputs.issues.join(' / '));
      for(const input of inputs.rows){
        const code=input.source.match(/\bM-\d{4}\b/)?.[0];
        if(code)use(code,'input',input.abilityId);
      }
      for(const track of owner.tracks)for(const {code,hook} of track.calls)use(code,hook,track.label);
    }else{
      check(!art&&trace.frame(null,{id:studyId,t:0}).q.length===21,id+' missing legacy track');
      if(!row.finish)for(const code of A.joins.byId(studyId)?.body||[])use(code,'join',studyId);
    }
    if(study.strike)use(A.motionById(A.outcomeById(study.strike)?.motionId)?.code,'strike',study.strike);
    const contact=art?.plan?.contact,zones=contact?.zones??[];
    const groups=new Map();
    for(const z of zones){
      if(!groups.has(z.group))groups.set(z.group,{group:z.group,at:z.at,until:z.until,count:0});
      const g=groups.get(z.group);
      g.at=Math.min(g.at,z.at);g.until=Math.max(g.until,z.until);g.count++;
    }
    // Preserve explicit unmapped blows. A clock named punch cannot identify a
    // hook, kick or uppercut and a seven-group cast has eight actual windows.
    if(id==='vault'){
      const blows=A.vaultMotion?.inspect();
      check(blows?.length===groups.size,'Missing vault contact records');
      for(const blow of blows){
        const g=groups.get(blow.group);
        check(g&&g.at===blow.at&&g.until===blow.until&&!g.variants&&
          String(blow.variants.map(v=>v.index))===String(variantIndices),'vault contact mismatch');
        g.variants=structuredClone(blow.variants);
        for(const {kind,slot} of g.variants)if(slot)use(slot,'blow',kind);
      }
    }
    const slots=unique(uses.map(u=>u.code)).sort();
    const directSlots=slots.filter(code=>uses.some(u=>u.code===code&&u.kind==='direct'));
    const comparisonSlots=slots.filter(code=>!directSlots.includes(code));
    const imports=unique(owner?.tracks.flatMap(t=>t.imports)??[]);
    const mode=variantIndices.length?'variant':owner?.tracks.every(t=>t.nativeOnly)?'native':
      directSlots.length||imports.length?'mixed':'authored';
    return {id,parent,status,mode,slots,source,title,tier,element,path:[...(row.path??[id])],
      delivery,studyId,poseSource:owner?.source??performance,
      roles:slots.map(code=>byCode.get(code).role),directSlots,comparisonSlots,slotUses:uses,
      scriptCurves:[...(trace.curves.get(source)??[])].sort(),imports,
      variants:variantIndices.length,variantIndices,trialPose:!!art?.trialPoses,
      poseKeys:owner?Object.fromEntries(owner.tracks.map(t=>[t.label,t.keys])):null,
      strideCount:study.strides?.length??0,zoneVariants:contact?.zoneVariants?.length??0,
      zoneCount:zones.length,hitGroups:[...groups.values()],
      start:row.finish?study.inputs.at(-1)[2]:0,join:study.join,contact:study.contact,
      release:A.trialDelivery.releaseFrame(studyId)??A.practice.releaseFrame(studyId,study),end:study.end,
      state:A.trialDelivery.stateFor(studyId)?.field??null,
      layers:Array.from(A.direction.layers(studyId),layer=>layer.id)};
  });
}

function format(rows){
  const families=rows.filter(r=>r.id===r.parent).length;
  return [rows.length+(rows.length===1?' playable entry, ':' playable entries, ')+
    families+(families===1?' family row':' family rows'),
    'Direct = sampled pose. Compare = binding, join, curve, blow or strike only.',
    ...rows.map(r=>[r.status,r.parent===r.id?r.id:r.parent+'/'+r.id,r.title,r.mode,
      r.variants&&'variants=['+r.variantIndices+']',r.trialPose&&'trialPose',
      'direct='+(r.directSlots.join(',')||'-'),'compare='+(r.comparisonSlots.join(',')||'-'),
      r.imports.length&&'imports='+r.imports.join(','),r.hitGroups.length&&'groups='+r.hitGroups.length,
      r.source,r.poseSource!==r.source&&'poses='+r.poseSource].filter(Boolean).join('  '))].join('\n');
}
if(require.main===module){
  try{
    const args=process.argv.slice(2);
    const terms=args.filter(t=>t!=='--json').map(t=>t.toLowerCase());
    check(!terms.some(t=>t.startsWith('-')),'Usage: node tools/motion-use.cjs [terms] [--json]');
    const rows=inventory(require('./guide.cjs').loadArena()).filter(row=>{
      const text=[row.id,row.parent,row.title,row.status,row.mode,row.source,row.element,
        ...row.slots,...row.roles].join(' ').toLowerCase();
      return terms.every(t=>text.includes(t));
    });
    console.log(args.includes('--json')?JSON.stringify(rows,null,2):format(rows));
  }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={inventory,format};
