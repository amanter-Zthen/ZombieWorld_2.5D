/* One source path per node. Scanning is read-only. A running catalog changes
   only after the entire proposed graph has passed the compiler and probes. */
(() => {
'use strict';
const A=BodyAssembly,T=BodyTape,group=/^(?:Packs|Local)\/(?:[\p{L}0-9_-]{1,38}\/){0,6}([a-z][a-z0-9_-]{0,39})\.json$/u;
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const canonical=A.canonical;
function contribution(p,m){
  const {damage,...template}=BodyKit.moves[m.from];
  const {name,weight,...move}=m;
  return canonical({engine:A.api,base:BodyKit.revision,renderer:'mannequin/1',template,move,
    action:p.actions.find(a=>a.id===m.action),effects:m.fx.map(id=>p.effects.find(e=>e.id===id)),
    routes:p.routes.filter(r=>r.move===m.id)});
}
function difference(p,m,shared){
  const base=shared?.moves.find(b=>b.id===m.id);
  if(!base)return '新增招式';
  return contribution(shared,base)===contribution(p,m)?'沿用招式':'招式改动';
}
function parse(files,preview=false){
  check(Array.isArray(files)&&files.length<=256,'一次最多查看 256 个文件');
  const rows=files.map(({path,text,error})=>{
    const row={path,draft:path.startsWith('Local/')};
    try{
      if(error)throw Error(error);
      const match=path.match(group);
      check(match,'请按 分支/英文标识.json 命名，目录至多六层');
      check(typeof text==='string'&&new TextEncoder().encode(text).length<=131072,'单文件超过 128 KiB');
      const p=JSON.parse(text.replace(/^\uFEFF/,''));
      check(match[1]===p?.id,'文件名须与技能 id 一致');
      row.raw=p;row.data=p;row.key=canonical(p);
      if(p.schema!=='skill-pack/2')row.asset=A.asset(p);
    }catch(e){row.error=e.message}
    return row;
  });
  const seen=new Map();
  for(const r of rows.filter(r=>r.data)){
    const key=r.draft+':'+(r.asset||'skill')+':'+r.data.id;
    if(seen.has(key))r.error=seen.get(key).error='重复标识 '+r.data.id+' · '+seen.get(key).path+' / '+r.path;
    seen.set(key,r);
  }
  for(const r of rows){
    if(r.asset||r.error)continue;
    try{
      const p=structuredClone(r.raw);r.links=[];
      for(const type of ['actions','effects']){
        check(Array.isArray(p[type]),'缺少槽位 '+type);
        p[type]=p[type].map(slot=>{
          if(!slot||!Object.hasOwn(slot,'ref'))return slot;
          check(typeof slot.ref==='string'&&Object.keys(slot).every(k=>k==='id'||k==='ref'),'引用只需要 id 和 ref');
          const key=':'+type+':'+slot.ref;
          const source=((preview||r.draft)&&seen.get('true'+key))||seen.get('false'+key);
          check(source&&!source.error,'缺少或无法读取 '+(type==='actions'?'动作 ':'特效 ')+slot.ref);
          r.links.push({type,id:slot.id,source});
          return {id:slot.id,...source.data.value};
        });
      }
      A.inspect(p);r.data=p;
      r.key=r.links.length?canonical([p,r.links.map(l=>[l.source.path,l.source.key])]):canonical(p);
    }catch(e){r.error=e.message}
  }
  return rows.sort((a,b)=>a.path.localeCompare(b.path,'en'));
}
function status(row,live){
  const candidates=row.asset?live.flatMap(r=>(r.links||[]).map(l=>l.source)):live;
  const old=candidates.find(r=>row.data&&r.asset===row.asset&&r.data.id===row.data.id);
  if(row.error)return '错误';
  if(old?.key===row.key&&old.path===row.path)return '已载入';
  if(old?.path===row.path)return '待更新';
  return old?'可替换':'待载入';
}
function graph(live,rows,pick,remove=false){
  check(pick?.data&&!pick.error,pick?.error||'请先选择文件');
  const selected=new Map(live.map(r=>[r.data.id,r])),id=pick.data.id;
  if(remove){
    const ref=live.find(r=>r.data.requires?.includes(id));
    check(!ref,'请先卸下依赖它的 '+ref?.data.name);
    selected.delete(id);
  }else{
    function include(r){
      selected.set(r.data.id,r);
      for(const key of r.data.requires||[]){
        if(selected.has(key))continue;
        const options=rows.filter(x=>!x.asset&&!x.error&&x.data.id===key);
        check(options.length===1,options.length?'请先选择并载入 '+key+' 的具体版本':'缺少依赖 '+key);
        include(options[0]);
      }
    }
    include(pick);
  }
  return [...selected.values()];
}
function prepare(rows){
  const refs=new Map();
  for(const r of rows){
    check(!r.error,r.path+' · '+r.error);
    for(const {source} of r.links||[]){
      const id=source.asset+':'+source.data.id,prior=refs.get(id);
      check(!prior||prior.key===source.key&&prior.path===source.path,'同一素材包含多个版本 '+id+'，请统一来源再整体更新');
      refs.set(id,source);
    }
  }
  const deck=A.setOf(rows.map(r=>r.data));
  check(new TextEncoder().encode(JSON.stringify(deck)).length<=1048576,'当前装配超过 1 MiB，请卸下闲置技能');
  let catalog,results;
  try{
    catalog=A.compile(deck);
    results=deck.packs.length?T.probe(deck):[];
  }catch(e){
    const files=rows.filter(r=>[...r.data.routes,...r.data.moves].some(a=>e.message.includes(a.id))).map(r=>r.path);
    throw Error(e.message+(files.length?' · '+files.join(' / '):''));
  }
  return {rows,deck:deck.packs.length?deck:null,catalog,results};
}
function source(a){
  if(a.pixels)return '作者像素帧';
  const changed=keys=>keys?.some(k=>Object.entries(k).some(([prop,v])=>prop!=='at'&&[v].flat().some(x=>x!==0)));
  const ground=changed(a.keys),air=changed(a.airKeys);
  return ground&&air?'地空新姿势':ground?'地面新姿势':air?'空中新姿势':'复用素体';
}
function active(cat,kit,combos=true){
  const moves=new Set();
  for(const k of kit.slots)if(k!==null)for(const [id,w] of Object.entries(kit.groups[k].weights))if(w>0)moves.add(id);
  if(combos)for(const k of cat.available(kit))moves.add(cat.routes[k].move);
  return moves;
}
async function digest(text){
  check(globalThis.crypto?.subtle,'请在本机独立窗口中寄存装配');
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
}
// Existing skill-build/1 manifests identify the exact four retired shared
// sources by their canonical SHA-256 values. Leave renamed local copies,
// changed files, mixed builds and all saved blobs available to their owner.
const retiredSources=new Set([
  '9c0232893895b8e0a289bb90cbb70c6b04f8918b49b7ca961455604de6512bbb',
  '440fc2a4d3f87dd2197dd2d3e39a6e39e3184b1720f4478e57c2a118811b22f8',
  '8518b4a8522002f354ef91c21917f7ebdfa6810b7e5821f57d2c8c1bf8533178',
  '9f100064dbebf9088a3f9e76d53116e217c434186aad532550aaa06b38af4361'
]);
function archivedTrial(entry){
  const files=entry.body.files;
  return files.length>0&&files.every(f=>f.path.startsWith('Packs/')&&retiredSources.has(f.sha256));
}
// There is one immutable JSON object per distinct saved content, regardless
// of the number of named loadouts referencing it. Scans never write versions.
async function pin(store,rows,kit,label,practice=null,layout=null){
  const blobs={...store.blobs},files=[];
  const material=new Map();
  for(const row of rows){
    material.set(row.path,row);
    for(const link of row.links||[])material.set(link.source.path,link.source);
  }
  for(const row of [...material.values()].sort((a,b)=>a.path.localeCompare(b.path,'en'))){
    const data=row.raw||row.data,sha256=await digest(canonical(data));
    blobs[sha256]=data;
    files.push({path:row.path,id:row.data.id,version:row.data.version,sha256});
  }
  const body={schema:'skill-build/1',engine:A.api,base:BodyKit.revision,renderer:'mannequin/1',files,kit,practice,layout};
  const key=await digest(canonical(body));
  const entry={key,body,label:label.trim().slice(0,48)||new Date().toLocaleString('zh-CN',{hour12:false})};
  return {entries:[entry,...store.entries.filter(r=>r.key!==key)],blobs};
}
function forget(store,key){
  const entries=store.entries.filter(e=>e.key!==key),blobs={};
  for(const e of entries)for(const f of e.body.files)blobs[f.sha256]=store.blobs[f.sha256];
  return {entries,blobs};
}
async function restore(entry,blobs,available=[]){
  const {body,key}=entry;
  check(body?.schema==='skill-build/1'&&body.engine===A.api&&body.base===BodyKit.revision&&body.renderer==='mannequin/1'&&
    Array.isArray(body.files)&&body.files.length<=256,'需要与当前引擎匹配的装配清单');
  check(await digest(canonical(body))===key,'清单内容已改变');
  const raw=[];
  for(const file of body.files){
    const options=[blobs[file.sha256],...available.filter(r=>!r.error&&r.data.id===file.id).map(r=>r.raw||r.data)].filter(Boolean);
    let found=null;
    for(const p of options)if(await digest(canonical(p))===file.sha256){found=p;break}
    check(found,'缺少匹配内容 '+file.path+' @ '+file.version+'，请取回对应提交');
    check(found.id===file.id&&found.version===file.version,'文件清单不一致 '+file.path);
    raw.push({path:file.path,text:JSON.stringify(found)});
  }
  const rows=parse(raw,true);
  for(const row of rows)check(!row.error,row.path+' · '+row.error);
  const ready=prepare(rows.filter(r=>!r.asset));
  return {...ready,kit:ready.catalog.normalize(body.kit),practice:body.practice,layout:body.layout};
}
globalThis.SkillLibrary=Object.freeze({parse,status,graph,prepare,active,source,contribution,difference,canonical,digest,pin,restore,forget,archivedTrial});
})();
