// Read-only contributor navigation. The moves and bases commands load project scripts.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.dirname(__dirname);
const {tasks,profiles}=require('../workspaces.json');

function role(id){
  if(!Object.hasOwn(tasks,id))throw Error('Unknown role. Run node tools/guide.cjs to list task IDs.');
  const task=tasks[id], profile=profiles[task.profile];
  const missing=[task.entry,...task.requires].filter(file=>!fs.existsSync(path.join(root,file)));
  return {id,...task,missing,checks:profile.checks};
}

function loadArena(){
  const read=file=>fs.readFileSync(path.join(root,'Arena',file),'utf8');
  const ctx=vm.createContext({structuredClone});
  ctx.window=ctx;
  for(const [,file] of read('index.html').matchAll(/<script src="([^"]+)"/g)){
    if(file.startsWith('ui/'))break;
    vm.runInContext(read(file),ctx,{filename:file,timeout:3000});
  }
  if(!ctx.Arena?.trials||ctx.Arena.libraryError)throw Error(ctx.Arena?.libraryError||'Check Arena/index.html and the studio checkout.');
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
    const item=plan.library?.ability(branch.id)??plan.library?.combo(branch.id);
    add(group.revision?'revision':'candidate',{...branch,element:group.element,source:item?.source},
      {group:group.id,path:branch.path,delivery:item?.delivery,errors:plan.errors});
  }
  for(const item of A.shelf.list('proposal')){
    const discipline=A.tierGuide.disciplines.find(d=>d.id===item.disciplineId);
    if(discipline)add('proposal',{...item,id:item.key,element:discipline.storyId,source:item.owner});
  }
  const names=new Map(A.catalog.abilities.map(a=>[a.id,a.name]));
  for(const row of rows)if(row.path?.length===1)names.set(row.id,row.title);
  for(const row of rows)if(row.path){
    row.inputs=row.path.map(id=>names.get(id)||id);
    if(A.arts[row.id])row.bindings=A.artInputs.inspectCut(row.id).rows.map(r=>r.source);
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
  return rows.map(r=>({...r,usedBy:combos.filter(c=>c.path.includes(r.id))
    .map(({id,title,tier})=>({id,title,tier}))}));
}

function baseLine(row){
  const refs=row.usedBy.map(c=>'K'+c.tier+' '+c.title+' ('+c.id+')');
  const options=row.branches?.map(b=>b.id+' '+b.name+' '+b.motion).join(' / ');
  return [row.element,row.pillar||'K'+row.tier,row.name,row.id,options||row.description,row.source,
    refs.length&&'已有连招 '+refs.join('、')].filter(Boolean).join('  ');
}

function line(row){
  const labels={approved:'已入库',revision:'待审核·改版',candidate:'待审核·新招',proposal:'提案'};
  return [labels[row.status],row.element,row.label,'K'+row.tier,row.id,row.title,
    row.group&&'group='+row.group,row.path?.join(' → '),row.path?.length>1&&row.inputs.join(' → '),row.source,
    row.errors?.length&&'blocked: '+row.errors.join(', ')].filter(Boolean).join('  ');
}

function main(args){
  const json=args.includes('--json');
  const [id,...terms]=args.filter(s=>s!=='--json');
  const show=(value,format)=>console.log(json?JSON.stringify(value,null,2):format(value));
  if(!id||id==='--help'){
    const entries=Object.keys(tasks).map(id=>({id,name:tasks[id].name,profile:tasks[id].profile,entry:tasks[id].entry}));
    return show(entries,list=>['node tools/guide.cjs <role> [--json]',
      'node tools/guide.cjs bases [element] [maximum tier] [--json]',
      'node tools/guide.cjs moves [search terms] [--json]',
      ...list.map(t=>[t.id.padEnd(10),t.profile.padEnd(7),t.name,t.entry].join('  '))].join('\n'));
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
  show(role(id),t=>[
    t.name+' ['+t.profile+']',t.handoff,'Start: '+t.entry,'Edit area: '+t.edit,
    ...(t.missing.length?['Missing locally. See CONTRIBUTING.md#workspaces',...t.missing]:[]),
    'Read as needed:',...t.requires,'Profile checks:',...t.checks].join('\n'));
}

if(require.main===module){
  try{main(process.argv.slice(2));}
  catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={role,moves,bases};
