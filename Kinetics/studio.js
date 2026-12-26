/* File management and presentation. The runtime is changed exclusively through install(). */
(() => {
'use strict';
const $=id=>document.getElementById(id),A=BodyAssembly,L=SkillLibrary;
const create=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
function btn(text,fn,cls){const b=create('button',text,cls);b.type='button';b.onclick=fn;return b}
function details(text,opened=false){
  const d=create('details');d.open=opened;d.append(create('summary',text));return d;
}
const folderName={Actions:'独立动作',Effects:'独立特效',Packs:'共享库',Local:'本机试做',Body:'体术',Impact:'冲击',Elements:'元素',Wind:'风',Incoming:'文件预览'};
const labels={start:'起手',active:'出招',hit:'命中',arc:'弧光',ring:'冲击环',burst:'迸射',rays:'流线'};
const label=k=>Object.hasOwn(folderName,k)?folderName[k]:k;
const openKey='zw.skillstudio.builds.1';
const token=document.querySelector('meta[name="skill-local"]')?.content;
const desktop=!!document.querySelector('meta[name="skill-desktop"]');
let etag='';
async function api(passive){
  const headers={'X-City':token};
  if(passive&&etag)headers['If-None-Match']=etag;
  const r=await fetch('/api/skill-files',{headers,cache:'no-store'});
  if(r.status===304)return null;
  const value=await r.json();
  if(!r.ok)throw Error(value.error||'请重新打开独立窗口');
  etag=r.headers.get('ETag')||'';return value;
}
async function readFiles(files){
  if(files.length>256||files.reduce((n,x)=>n+x.file.size,0)>8388608)throw Error('文件数量或大小超出范围');
  return Promise.all(files.map(async({path,file})=>file.size>131072?{path,error:'单文件超过 128 KiB'}:{path,text:await file.text()}));
}
async function fromDirectory(dir){
  const list=[];
  let recognized=false;
  async function read(folder,root,depth){
    for await(const [key,h] of folder.entries()){
      if(!root&&!['Packs','Local'].includes(key)||key.startsWith('.'))continue;
      const path=root?root+'/'+key:key;
      if(h.kind==='directory'){
        if(!root)recognized=true;
        if(depth>6)throw Error('分支层级太深');
        await read(h,path,depth+1);
      }else if(root&&/\.json$/i.test(key)){
        if(list.length>=256)throw Error('技能文件数量过多');
        list.push({path,file:await h.getFile()});
      }
    }
  }
  await read(dir,'',0);
  if(!recognized)throw Error('请选择包含 Packs 的 Skills 文件夹');
  return readFiles(list);
}
function download(name,obj){
  const a=create('a');a.download=name;a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1200);
}
function attach({state,install,equip,change,openTune}){
  let files=[],sourceFiles=[],loose=[],previewAssets=false,live=[],choice='base',directory=null,serial=0,loading=false;
  const reviewKey='zw.skillstudio.reviews.1';
  let reviews={};
  try{reviews=JSON.parse(localStorage.getItem(reviewKey)||'{}')||{}}catch{}
  let saved={entries:[],blobs:{}},unreadable=false;
  const closed=new Set(),opened=new Set(),flashes=new Map();

  const seed=$('skillSeed');
  let folderSelected=false;
  const source=()=>directory||folderSelected?'本机目录':token?'项目目录':seed?'内置样例':'离线';
  try{
    const raw=localStorage.getItem(openKey);
    if(raw){
      const next=JSON.parse(raw);
      if(!Array.isArray(next?.entries)||!next.blobs||!next.entries.every(e=>typeof e.key==='string'&&e.body?.files?.every(f=>typeof f.path==='string')))throw Error();
      saved=next;
    }
  }catch{unreadable=true}
  const note=(message,error=false)=>{$('fileMsg').textContent=message;$('fileMsg').classList.toggle('error',error)};
  function wrap(fn){
    return async(...args)=>{
      try{await fn(...args)}catch(e){if(e.name!=='AbortError')note(e.message,true)}
    };
  }
  function writable(){
    const s=state();
    if(s.locked)throw Error('请先结束录像、回放或街区编辑，再切换装配');
    if(s.scratch)throw Error('请先在调手感中移除单包试验');
    return s;
  }
  function all(){return files}
  function stateOf(row){return L.status(row,live)}
  function activate(ready,slots){
    const s=writable();
    const next=ready.kit||A.migrate(ready.catalog,s.kit,slots||s.kit.slots);
    const prior=live;
    live=ready.rows;
    try{install(ready,next)}catch(e){live=prior;throw e}
    serial=0;render();
    const names=next.slots.map(k=>ready.catalog.families[k]?.name||'空');
    note('装配完成 · '+names.join(' / ')+'。已回到出生点，'+ready.results.length+' 项试招通过。');
  }
  function mount(row,route,remove=false){
    writable();
    const next=L.graph(live,all(),row,remove);
    const slots=route?A.bindings(route):null;
    const ready=L.prepare(next);
    if(route)ready.kit=ready.catalog.setRoute(A.migrate(ready.catalog,state().kit,slots),route.id,true);
    activate(ready,slots);
    if(remove)choice='mounted';
    render();
  }
  function node(text,key,tag,kind,desc){
    const b=btn('',()=>{choice=key;render() },'node'+(choice===key?' current':''));
    b.append(create('span',text,'file'));
    if(desc)b.append(create('small',desc));
    b.append(create('span',tag,'tag '+kind));b.title=key;
    b.setAttribute('aria-pressed',String(choice===key));return b;
  }
  function outline(){
    const tree=$('nodes'),rows=all(),filter=$('fileFilter').value,q=$('findFile').value.trim().toLowerCase();
    const flags=rows.filter(r=>!r.asset).map(stateOf);
    const assets=rows.filter(r=>r.asset),modified=assets.filter(r=>stateOf(r)==='待更新');
    $('assetMode').hidden=!assets.some(r=>r.draft);
    $('assetMode').textContent=previewAssets?'切回共享素材':'预览试做素材';
    $('projectStats').textContent='扩展已载入 '+live.length+'  ·  待载入 '+flags.filter(k=>['待载入','可替换'].includes(k)).length+
      (flags.includes('待更新')?'  ·  待更新 '+flags.filter(k=>k==='待更新').length:'')+
      (assets.length?'  ·  素材 '+assets.length:'')+
      (modified.length?'  ·  素材更新 '+modified.length:'')+
      (rows.some(r=>r.error)?'  ·  错误 '+rows.filter(r=>r.error).length:'');
    if(refreshed)$('projectStats').textContent=refreshed+' · 已载入 '+live.length;
    $('origin').textContent=source();
    tree.replaceChildren();
    if(!q&&!filter)tree.append(node('基础动作与火系','base','常驻','mounted','4'));
    const dirs=new Map();
    for(const r of rows){
      const status=stateOf(r);
      if(filter&&status!==filter||q&&!(r.path+' '+(r.key||'')).toLowerCase().includes(q))continue;
      const parts=r.path.split('/'),file=parts.pop();
      let parent=tree,prefix='';
      for(let i=0;i<parts.length;i++){
        const key=parts[i];prefix+=key+'/';
        if(!dirs.has(prefix)){
          const d=details(label(key),!!q||!closed.has(prefix));
          const path=prefix;d.ontoggle=()=>{if(d.isConnected&&!q)d.open?closed.delete(path):closed.add(path)};
          dirs.set(prefix,d);parent.append(d);
        }
        parent=dirs.get(prefix);
      }
      const item=node(r.data?.name||file,r.path,status,r.error?'error':status==='已载入'?'mounted':'',r.data?.version);
      item.title='Skills/'+r.path;parent.append(item);
    }
    if(!rows.length)tree.append(create('p','当前目录暂无扩展。可直接使用基础体术，或导入技能文件。'));
    else if(!tree.childElementCount)tree.append(create('p','当前筛选没有匹配项。'));
    $('loadedList').textContent='当前载入 · '+live.length;
    $('refreshMounted').disabled=!live.length||state().locked;
  }
  function line(where,text,detail,ok=false){
    const div=create('div',null,'line');
    div.append(create('strong',text),create('span',detail,ok?'tag mounted':'tag'));
    where.append(div);return div;
  }
  function infoBox(text,initial=false){
    const d=details(text,opened.has(text)||initial&&!closed.has(text));
    d.ontoggle=()=>{if(d.isConnected){if(d.open){opened.add(text);closed.delete(text)}else{opened.delete(text);closed.add(text)}}};
    return d;
  }
  function displayRoute(root,route,pick,cat,available){
    const off=state().kit.disabledRoutes?.includes(route.id);
    const enabled=available.includes(route.id),names=route.path.map(k=>cat.families[k]?.name||all().find(r=>!r.asset&&r.data?.id===k)?.data.name||k);
    const card=create('div',null,'route'+(enabled?' ready':''));
    const skill=pick?.data.moves.find(m=>m.id===route.move)||cat.moves[route.move];
    const digits=enabled?cat.buttons(state().kit,route.id):'';
    line(card,skill?.name||route.move,enabled?digits+' · 已激活':off?'已关闭':'待配招',enabled);
    card.append(create('p',names.join(' → ')));
    if(!enabled){
      const b=btn(pick&&stateOf(pick)!=='已载入'?'载入并配好这三槽':'按此顺序配招',wrap(()=>{
        writable();
        if(pick&&stateOf(pick)!=='已载入')mount(pick,route);
        else{equip(A.bindings(route),route.id);note('已配好 · '+names.join(' → ')+'。可按下方对比键试跑。')}
      }));
      b.disabled=state().locked;card.append(b);
    }
    root.append(card);
  }
  function inspect(){
    const box=$('nodeInfo'),s=state(),cat=s.catalog,cfg=s.kit;
    const available=s.practice.combos?cat.available(cfg):[],active=L.active(cat,cfg,s.practice.combos);
    box.replaceChildren();flashes.clear();
    if(choice==='base'){
      box.append(create('h2','基础动作与火系'),create('p','三槽共享 · 选一条连招即可配好按键。'));
      const pool=infoBox('基础动作 · 4 类');
      for(const [k,f] of Object.entries(BodyKit.families)){
        const i=cfg.slots.indexOf(k);
        line(pool,f.name,i>=0?'槽 '+(i+1):'待装配',i>=0);
        pool.append(create('p',f.moves.map(([id])=>BodyKit.moves[id].name).join(' / ')));
      }
      box.append(pool);
      const routes=infoBox('内置连招 · 5 条',true);
      for(const [id,r] of Object.entries(BodyKit.routes))displayRoute(routes,{...r,id},null,cat,available);
      box.append(routes);
      const src=infoBox('查看引擎分工');
      src.append(create('p','Kinetics/catalog.js · 动作与连招\nKinetics/engine.js · 输入与移动\nKinetics/poses.js · 素体姿势\nKinetics/view.js · 特效\nKinetics/assembly.js · 技能接口'));box.append(src);return;
    }
    if(choice==='mounted'){
      box.append(create('h2','当前载入'),create('p','卸下只影响运行中的装配，对应按键留空，磁盘文件保留。'));
      for(const r of live){
        const same=all().find(x=>x.path===r.path);
        const div=line(box,r.data.name,!same?'来源未找到':same.key!==r.key?'文件已变化':'已载入',same?.key===r.key);
        div.append(btn('详情',()=>{choice='live:'+r.data.id;render()}),btn('卸下',wrap(()=>mount(r,null,true))));
        box.append(create('small',r.path+' · '+r.data.version,'path'));
      }
      if(!live.length)box.append(create('p','现在仅有引擎的常驻技能。'));
      return;
    }
    const r=choice.startsWith('live:')?live.find(row=>row.data.id===choice.slice(5)):all().find(r=>r.path===choice);
    if(!r){box.append(create('p','文件已不在目录里。点「当前载入」可查看仍在试跑的内容。'));return}
    const p=r.data,status=stateOf(r),on=status==='已载入';
    box.append(create('h2',p?.name||'文件检查'),create('small','Skills/'+r.path,'path'));
    if(r.error){box.append(create('p',r.error,'error'));return}
    if(r.asset){
      line(box,(r.asset==='actions'?'独立动作':'独立特效')+' · '+p.version,status,on);
      if(r.asset==='actions')box.append(create('p',L.source(p.value)+' · '+BodyKit.moves[p.value.pose]?.name+' · '+(p.value.pixels?.artist||p.author||'未署名')));
      else box.append(create('p',labels[p.value.on]+'触发 · '+labels[p.value.type]+' · '+p.value.life+' 步'));
      const users=all().filter(other=>!other.error&&!other.asset&&other.raw[r.asset].some(slot=>slot.ref===p.id));
      if(r.draft&&!previewAssets)box.append(create('p','点击「预览试做素材」查看替换影响，当前试跑会保留。'));
      box.append(create('p',users.length?'引用此标识的技能 · '+users.length:'未接入技能，可供后续引用。'));
      for(const row of users){
        const ids=row.raw[r.asset].filter(v=>v.ref===p.id).map(v=>v.id);
        const moves=row.data.moves.filter(m=>r.asset==='actions'?ids.includes(m.action):m.fx.some(key=>ids.includes(key)));
        const card=line(box,row.data.name,row.links.some(l=>l.source.path===r.path)?'当前候选':'另一版本');
        card.append(btn('看技能',()=>{choice=row.path;render()}));
        box.append(create('p',moves.map(m=>m.name).join(' / ')));
      }
      const src=infoBox('查看素材文件');src.append(create('pre',JSON.stringify(p,null,2)));box.append(src);return;
    }
    line(box,(p.kind==='body'?'体术':'元素')+' · '+p.version,status,on);
    box.append(create('p',(p.author?p.author+' · ':'')+p.summary));
    const bar=create('div',null,'infoActions');
    if(on){
      bar.append(btn('卸下',wrap(()=>mount(r,null,true))));
      const b=btn('放到第 3 槽',wrap(()=>{const v=writable();equip(v.catalog.equip(v.kit,3,p.id).slots);note('已装备到第 3 槽，按 3 试招。')}));
      bar.append(b);
    }else{
      bar.append(btn(status==='待载入'?'载入技能':status==='待更新'?'更新技能':'替换同名技能',wrap(()=>mount(r)),'on'));
    }
    for(const b of bar.children)b.disabled=s.locked;
    bar.append(btn('导出',()=>download(p.id+'.json',p)));box.append(bar);
    if(!s.practice.combos)box.append(create('p','连招已关闭。可在「调手感」中勾选试验连招。'));
    if(p.requires?.length){
      const deps=infoBox('依赖文件 · '+p.requires.length,true);
      for(const id of p.requires){
        const d=live.find(x=>x.data.id===id),opts=all().filter(x=>!x.asset&&x.data?.id===id&&!x.error);
        const div=line(deps,d?.data.name||id,d?'已载入':opts.length===1?'将一并载入':opts.length?'请先选版本':'缺失',!!d);
        for(const o of opts)div.append(btn(o.draft?'试做':'共享',()=>{choice=o.path;render()}));
      }
      box.append(deps);
    }
    if(r.links?.length){
      const refs=infoBox('关联文件 · '+r.links.length,true);
      for(const {type,source:asset,id} of r.links){
        const detail=line(refs,asset.data.name,asset.draft?'试做':'共享',on);
        const go=btn(type==='actions'?'动作':'特效',()=>{choice=asset.path;render()});
        go.title=asset.path;detail.append(go);
        refs.append(create('small',id+' ← '+asset.path,'path'));
      }
      box.append(refs);
    }
    for(const route of p.routes)displayRoute(box,route,r,cat,on?available:[]);
    const shared=files.find(file=>!file.asset&&!file.draft&&!file.error&&file.data?.id===p.id)?.data;
    const moves=infoBox('动作槽 · '+p.moves.length,true);
    const baseline=r.draft?shared:p;
    moves.append(create('p',r.draft?'试做内容 · '+(shared?'对照共享版本 '+shared.version:'尚未进入共享库'):'共享文件 · 本机确认与合并 PR 分开记录。'));
    for(const m of p.moves){
      const a=p.actions.find(k=>k.id===m.action),base=BodyKit.moves[m.from];
      const enabled=on&&active.has(m.id);
      const div=line(moves,m.name,enabled?'已激活':on?'未配入':'待载入',enabled);
      if(on)flashes.set('m:'+m.id,div);
      const usage=' · '+(m.weight!=null?'基础招':'收尾')+' · '+base.name;
      const diff=r.draft?L.difference(p,m,baseline)+' · ':'';
      moves.append(create('p',diff+L.source(a)+(a.pixels?' · '+a.pixels.artist+' 署名':'')+usage));
      const owner=p.id+'/'+m.id,stamp=btn('待确认',null,'stamp');
      stamp.disabled=true;
      if(globalThis.crypto?.subtle)L.digest(L.contribution(p,m)).then(hash=>{
        if(!stamp.isConnected)return;
        const ok=reviews[owner]===hash;
        stamp.textContent=ok?'本机已确认':on?'确认此招':'待确认';
        stamp.title='仅针对当前动作、特效与衔接作本机标记。点击可撤销，不会自动合入。';
        stamp.disabled=!on||s.locked;stamp.classList.toggle('on',ok);
        stamp.onclick=wrap(()=>{
          writable();
          const next={...reviews};
          if(ok)delete next[owner];else next[owner]=hash;
          localStorage.setItem(reviewKey,JSON.stringify(next));reviews=next;inspect();
          note(ok?'已撤销本机确认。':'已确认 '+m.name+'，今后改动这招会重新待确认。');
        });
      }).catch(()=>{stamp.textContent='仅供预览'});
      div.insertBefore(stamp,div.lastChild);
      const contact=(m.contactStart??base.contactStart??m.wind??base.wind)+'–'+(m.contactEnd??base.contactEnd??((m.wind??base.wind)+(m.active??base.active)-1));
      moves.append(create('small',a.id+' → '+(m.fx.join(' + ')||'无附加特效')+' · 接触 '+contact+' 步','path'));
    }
    if(r.draft&&shared)for(const prev of shared.moves)if(!p.moves.some(m=>m.id===prev.id))line(moves,prev.name,'本次移除');
    box.append(moves);
    const effects=infoBox('特效槽 · '+p.effects.length);
    for(const e of p.effects){
      const bound=p.moves.filter(m=>m.fx.includes(e.id)),enabled=on&&bound.some(m=>active.has(m.id));
      const v=line(effects,labels[e.type]+' · '+e.id,enabled?'已激活':!bound.length?'未绑定':on?'未配入':'待载入',enabled);
      if(on)flashes.set('f:'+p.id+':'+e.id,v);
      effects.append(create('p',labels[e.on]+'触发 · '+e.life+' 步 · '+bound.map(m=>m.name).join(' / ')));
    }
    box.append(effects);
    const src=infoBox('源文件 · '+p.id+'.json');
    src.append(create('pre',JSON.stringify(r.raw,null,2)));box.append(src);
  }
  function render(){outline();inspect();rack.render()}
  function show(show){
    $('studioPanel').hidden=!show;
    if(show&&refreshed){refreshed='';$('studioBar').classList.remove('changed');outline()}
    $('workarea').classList.toggle('folded',!show);
    $('projectBtn').setAttribute('aria-expanded',String(show));
  }
  let refreshed='';
  function synced(next,passive=false){
    const old=files;sourceFiles=next;
    files=L.parse([...next,...loose],previewAssets);
    if(!files.length&&!live.length)choice='base';
    if(!old.length&&choice==='base'&&files.length)choice=files.find(r=>!r.error&&!r.asset)?.path||files[0].path;
    const changes=files.filter(r=>!old.some(o=>o.path===r.path&&o.key===r.key&&o.error===r.error)).length;
    const removed=old.filter(o=>!files.some(r=>r.path===o.path)).length;
    const errors=files.filter(r=>r.error).length;
    if(passive&&!changes&&!removed)return;
    if(passive){
      refreshed='目录更新 · '+changes+' 份新增或改动'+(removed?' · 移出 '+removed:'');
      $('studioBar').classList.add('changed');
    }
    render();
    note(!files.length&&!removed?'已同步 · 暂无扩展文件。':
      '读到 '+files.length+' 份 · 新增或变化 '+changes+' · 移出 '+removed+(errors?' · 异常 '+errors:'')+'。当前试跑保留。',!!errors);
  }
  async function scan(choose=false,passive=false){
    if(loading)return;
    if(choose||!token&&!directory&&!seed){
      if(!('showDirectoryPicker' in window)){$('localFolder').click();return}
      const picked=await window.showDirectoryPicker({mode:'read',id:'city-skills'});
      const first=await fromDirectory(picked);directory=picked;synced(first);return;
    }
    loading=true;if(!passive)$('sync').disabled=true;
    try{
      const next=directory?await fromDirectory(directory):token?await api(passive):JSON.parse(seed.textContent);
      if(next)synced(next,passive);
    }finally{loading=false;$('sync').disabled=false}
  }
  $('projectBtn').onclick=()=>show($('studioPanel').hidden);
  $('sync').onclick=wrap(async()=>{show(true);await scan()});
  $('chooseFolder').onclick=wrap(()=>scan(true));
  $('localFolder').onchange=wrap(async e=>{
    const list=[...e.target.files].map(file=>({file,path:file.webkitRelativePath.split('/').slice(1).join('/')}))
      .filter(f=>/^(Packs|Local)\//.test(f.path));
    e.target.value='';if(!list.length)throw Error('请选择项目下的 Skills 目录');
    const next=await readFiles(list.filter(f=>/\.json$/i.test(f.path)));
    folderSelected=true;synced(next);
  });
  $('intake').onclick=()=>{$('looseFiles').click();show(true)};
  $('looseFiles').onchange=wrap(async e=>{
    const list=[...e.target.files].map(file=>({file,path:'Local/Incoming/'+file.name}));
    e.target.value='';if(!list.length)return;
    loose=await readFiles(list);choice=loose[0].path;synced(sourceFiles);
    note('预览 '+loose.length+' 份文件。仅本窗口可见，未写入目录。');
  });
  $('assetMode').onclick=()=>{
    previewAssets=!previewAssets;synced(sourceFiles);
    note((previewAssets?'候选使用试做素材':'候选使用共享素材')+'。点「更新已载入」后才会影响试跑。');
  };
  $('findFile').oninput=outline;$('fileFilter').onchange=outline;
  $('loadedList').onclick=()=>{choice='mounted';render()};
  $('refreshMounted').onclick=wrap(()=>{
    writable();
    const rows=live.map(r=>{
      const next=all().find(x=>x.path===r.path);
      if(!next||next.error)throw Error('保留原装配 · '+r.path+' · '+(next?.error||'源文件已移走'));
      return next;
    });
    if(rows.every((r,i)=>r.key===live[i].key)){note('已载入的文件没有变化。');return}
    activate(L.prepare(rows));
  });
  function persist(next){
    if(unreadable)throw Error('本机寄存不可读，保留已有内容。请在独立窗口操作。');
    if(!Object.hasOwn(next,'start')&&saved.start&&next.entries.some(e=>e.key===saved.start))next.start=saved.start;
    localStorage.setItem(openKey,JSON.stringify(next));saved=next;showPins();rack.render();
  }
  function showPins(){
    $('pinCount').textContent='· '+saved.entries.length;
    const list=$('pins');list.replaceChildren();
    for(const e of saved.entries){
      const div=create('div'),body=e.body;
      div.append(create('strong',e.label),create('p',body.kit.slots.map(id=>id?state().catalog.families[id]?.name||id:'空').join(' → ')+' · '+body.files.length+' 份文件'));
      const info=details('版本与来源');
      info.append(create('small',body.engine+' · '+body.base+' · '+e.key.slice(0,10)));
      for(const f of body.files)info.append(create('p',f.path+' @ '+f.version+' · '+f.sha256.slice(0,12)));
      div.append(info);
      div.append(btn('取回',wrap(()=>restore(e))),btn('导出清单',()=>download('loadout-'+e.key.slice(0,10)+'.json',e)),
        btn('移除',wrap(()=>{if(confirm('移除这份本机寄存和仅由它引用的内容？'))persist(L.forget(saved,e.key))})));
      if(L.archivedTrial(e))div.append(create('small','旧试验 · 仅手动取回'));
      else div.append(btn(saved.start===e.key?'取消启动装配':'下次打开用这套',wrap(()=>{
        persist({...saved,start:saved.start===e.key?'':e.key});
        note(saved.start?'下次打开临江时恢复这套寄存。':'下次按默认配招启动。');
      })));
      list.append(div);
    }
  }
  async function restore(entry,initial=false){
    writable();
    const ready=await L.restore(entry,saved.blobs,all());
    if(initial&&(state().clock||state().locked||live.length||state().scratch))return;
    choice='mounted';activate(ready);
    note('已取回「'+entry.label+'」· 当前文件不会被覆盖。');
  }
  async function saveBuild(label){
    const s=writable();
    const next=await L.pin(saved,live,s.kit,label,s.practice,s.layout);
    persist(next);
  }
  $('pin').onclick=wrap(async()=>{
    $('pin').disabled=true;
    try{
      await saveBuild($('buildName').value);$('buildName').value='';
      note('本机寄存 '+saved.entries.length+' 套，复用后占 '+Object.keys(saved.blobs).length+' 份技能内容。');
    }finally{$('pin').disabled=false}
  });
  $('takeBuild').onclick=()=>$('buildFile').click();
  $('buildFile').onchange=wrap(async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    if(f.size>131072)throw Error('清单过大');await restore(JSON.parse(await f.text()));
  });
  function flash(id){
    const el=flashes.get(id);if(!el)return;
    el.getAnimations?.().forEach(a=>a.cancel());
    el.animate?.([{backgroundColor:'#337360',color:'#efffff'},{backgroundColor:'transparent'}],{duration:690});
  }
  function signal(g){
    rack.signal(g);
    if($('studioPanel').hidden||!flashes.size)return;
    const a=g.action;
    if(a?.age===a?.wind&&a?.spec.cues&&serial!==a.serial){
      serial=a.serial;
      for(const f of a.spec.cues)if(f.on==='active')flash('f:'+a.spec.owner+':'+f.id);
    }
    for(const e of g.events){
      if(!['start','hit'].includes(e.type))continue;
      const spec=g.catalog.moves[e.id];
      if(e.type==='start')flash('m:'+e.id);
      for(const f of spec?.cues||[])if(f.on===e.type)flash('f:'+spec.owner+':'+f.id);
    }
  }
  const rack=SkillRack.attach({
    state,files:all,mounted:()=>live,entries:()=>saved.entries.filter(e=>!L.archivedTrial(e)),openTune,change,restore,save:saveBuild,
    remove:row=>mount(row,null,true),
    bind(file,transform){
      const s=state();
      if(!file){change(transform(s.catalog,s.kit));return}
      writable();
      const ready=L.prepare(L.graph(live,all(),file));
      ready.kit=transform(ready.catalog,A.migrate(ready.catalog,s.kit));
      activate(ready);
    }
  });
  showPins();show(false);render();
  const opening=saved.entries.find(e=>e.key===saved.start&&!L.archivedTrial(e));
  if(opening)wrap(()=>restore(opening,true))();
  if(token||seed)wrap(()=>scan())();
  else note('点「同步」定位 Skills，或导入下载的 JSON 技能文件。');
  if(token){
    $('chooseFolder').hidden=true;
    let connected=true;
    const timer=setInterval(async()=>{
      try{
        await scan(false,true);
        if(!connected){connected=true;refreshed='';outline()}
      }catch{
        connected=false;$('projectStats').textContent='目录暂不可读 · 已保留试跑';
      }
    },3000);
    window.addEventListener('pagehide',()=>{
      clearInterval(timer);
      if(desktop)fetch('/api/detach',{headers:{'X-City':token},keepalive:true}).catch(()=>{});
    },{once:true});
  }
  return {refresh:render,signal,weights(){rack.refreshValues();if(!$('studioPanel').hidden)inspect()},clear(){live=[];render()},sync:scan};
}
globalThis.SkillStudio=Object.freeze({attach});
})();
