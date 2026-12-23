/* Compact test records. The recorder never stores video, screen pixels or OS keystrokes. */
(() => {
'use strict';
const format='city-run/1', storeKey='zw.city-lab.block-07.history.1';
const limit=512*1024, count=24, reserve=32*1024, hz=CitySim.Hz;
const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
const summary=w=>({x:+w.p.x.toFixed(4),y:+w.p.y.toFixed(4),hits:w.hits,tick:w.tick,
  cooldown:{...w.cooldown},action:w.current?.name||'',queue:w.queue.length,...w.legacy?{}:{
    targets:w.targets.map(t=>[+t.x.toFixed(3),+t.y.toFixed(3),t.fire,t.spin]),embers:w.flames.length,slow:w.slow,cast:w.cast,clock:w.clock,phase:w.phase,chain:w.chain,
    motion:w.targets.map(t=>[+t.vx.toFixed(3),+t.vy.toFixed(3),t.wait]),...w.classic?{}:{
      wingHits:w.targets.map(t=>t.wing||0),waves:w.wings.map(v=>[v.cast,v.age,v.hit.size]),camera:+w.camera.toFixed(5)}}});
function packet(id,config,build){
  return {schema:format,combat:'fire-3',id,scene:'city-07',createdUtc:new Date().toISOString(),build,
    hz,controls:'WASD / ← ↓ → / 1 2 3',config:JSON.parse(config),steps:0,changes:[],presses:[0,0,0],retention:'review',note:'',source:'manual'};
}
function sample(r,input){
  const last=r.changes[r.changes.length-1], edges=input.actions||[];
  if(!last||last[1]!==input.x||last[2]!==input.y||edges.length){
    const item=[r.steps,input.x,input.y];
    for(const a of edges){item.push(a.id,a.x,a.y);r.presses[a.id-1]++;}
    r.changes.push(item);
  }
  r.steps++;
}
function replay(r){
  const base=CityLayout.unpack(JSON.stringify(r.config));
  const w=CitySim.create(base.map,base.settings,!r.combat,r.combat);w.demo=base.demo;
  if((r.combat!==undefined&&!['fire-1','fire-2','fire-3'].includes(r.combat))||r.schema!==format||r.hz!==hz||!Number.isInteger(r.steps)||r.steps<0||r.steps>hz*600||!Array.isArray(r.changes))throw Error('Invalid record');
  let earlier=-1;
  for(const c of r.changes){
    if(!Array.isArray(c)||c.length<3||c.length>27||c.length%3!==0||!Number.isInteger(c[0])||c[0]<=earlier||c[0]>=r.steps||
      c.some((q,n)=>n&&(!Number.isInteger(q)||(n%3?Math.abs(q)>1:q<1||q>3))))throw Error('Invalid input change');
    earlier=c[0];
  }
  let x=0,y=0,j=0;
  for(let i=0;i<r.steps;i++){
    const ev=r.changes[j],actions=[];
    if(ev&&ev[0]===i){
      x=ev[1];y=ev[2];j++;
      for(let z=3;z<ev.length;z+=3)actions.push({id:ev[z],x:ev[z+1],y:ev[z+2]});
    }
    CitySim.step(w,{x,y,actions});
  }
  return JSON.stringify(summary(w))===JSON.stringify(r.end);
}
function connect(api){
  const $=id=>document.getElementById(id);
  const build=document.documentElement.dataset.build||'workspace-source';
  let local=true,readable=true,items=[],pending=null,active=null,i=0,del=false,seen=null;
  try{
    const saved=localStorage.getItem(storeKey);
    seen=saved;
    if(saved!==null){
      const s=JSON.parse(saved);
      if(!Array.isArray(s)||s.length>count||s.some(r=>r.schema!==format||!r.end||!r.presses||!r.id))throw Error('format');
      items=s;
    }
  }catch{local=false;readable=false;}
  const chosen=()=>items[i];
  function info(){
    const size=(bytes(items)/1024).toFixed(1);
    $('quota').textContent=items.length+' / '+count+' 条 · '+size+' / 512 KiB · '+(local?'浏览器本地':'仅当前页面，请导出');
  }
  function select(){
    $('result').textContent='';del=false;$('deleteRecord').textContent='删除此条';
    const r=chosen();
    $('entries').hidden=!r||!!active;
    if(!r)return;
    $('chooser').selectedIndex=i;
    const kept=r.retention==='keep';
    $('label').value=r.note;
    $('pin').textContent=kept?'取消保留':'标记保留';$('pin').classList.toggle('on',kept);
    $('deleteRecord').disabled=kept;
    $('meta').textContent=r.id+' · '+bytes(r)+' B · '+(r.steps/hz).toFixed(2)+' 秒 · '+r.end.hits+' 次命中 · 按键 '+r.presses.join('/')+' · '+r.changes.length+' 次输入变化 · '+r.reason+' · 构建 '+r.build.slice(0,12);
  }
  function draw(){
    $('chooser').replaceChildren(...items.map(r=>{
      const option=document.createElement('option');
      option.textContent=(r.retention==='keep'?'★ 保留　':'待审　')+new Date(r.createdUtc).toLocaleString('zh-CN',{hour12:false})+(r.note?'　'+r.note:'');return option;
    }));
    $('capture').textContent=active?'结束记录 · F8':'开始记录 · F8';
    $('logBtn').classList.toggle('recording',!!active);
    $('logBtn').textContent=active?'● 记录中':'测试记录';
    info();select();
  }
  function persist(){
    if(readable)try{
      if(localStorage.getItem(storeKey)!==seen){readable=false;throw Error('Other tab changed test history');}
      if(bytes(items)>limit)throw Error('quota');
      const data=JSON.stringify(items);localStorage.setItem(storeKey,data);seen=data;local=true;
    }catch{local=false;}
    if(!local)api.tell('本页无法持久保存，请在关闭前导出记录。');
    draw();
  }
  function stop(reason){
    if(!active)return;
    const r=active;active=null;
    if(!r.steps){draw();return;}
    r.end=summary(api.world());r.endedUtc=new Date().toISOString();r.reason=reason;
    r.durationSeconds=+(r.steps/hz).toFixed(3);
    items.unshift(r);i=0;persist();
    if(local)api.tell('已记录 '+r.durationSeconds+' 秒 · '+bytes(r)+' B · '+reason);
  }
  function toggle(){
    if(active){stop('手动结束');return}
    if(items.length>=count||bytes(items)>limit-reserve){
      api.open();api.tell('记录空间已满。请先导出并选择需要清理的记录。');return;
    }
    api.open();api.restart();
    const tag='C07-'+new Date().toISOString().replace(/\D/g,'')+'-'+Math.random().toString(36).slice(2,6);
    active=packet(tag,api.snapshot(),build);pending=0;draw();api.focus();
  }
  $('capture').onclick=toggle;
  $('reuseRun').onclick=()=>{
    try{api.reuse(CityLayout.unpack(JSON.stringify(chosen().config)));}
    catch{api.tell('当前版本无法载入此场地，原文件已保留。');}
  };
  $('readRun').onclick=()=>$('runFile').click();
  $('runFile').onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{
      if(f.size>65536)throw Error('oversize');
      const r=JSON.parse(await f.text());
      if(r.schema!==format)throw Error('invalid');
      if(r.build!==build)api.tell('文件属于另一构建，请用对应版本复核。');
      else api.tell(replay(r)?'文件复算一致。未写入本机记录。':'文件复算有差异，建议保留。');
    }catch{api.tell('测试记录格式或输入无效，现有记录未变更。');}
    e.target.value='';
  };
  $('chooser').onchange=()=>{i=$('chooser').selectedIndex;select()};
  $('annotate').onclick=()=>{chosen().note=$('label').value.trim().slice(0,56);persist();$('result').textContent=local?'备注已保存':'备注仅在当前页'};
  $('pin').onclick=()=>{
    const r=chosen();r.retention=r.retention==='keep'?'review':'keep';r.note=$('label').value.trim().slice(0,56);persist();
  };
  $('saveRecord').onclick=()=>{
    const r=chosen(),url=URL.createObjectURL(new Blob([JSON.stringify(r)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=r.id+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  $('deleteRecord').onclick=()=>{
    if(!chosen()||chosen().retention==='keep')return;
    if(!del){del=true;$('deleteRecord').textContent='确认删除 '+bytes(chosen())+' B';return}
    items.splice(i,1);i=0;persist();
  };
  $('verify').onclick=()=>{
    const r=chosen();
    if(r.build!==build){$('result').textContent='构建已变更，请用原版复核';return;}
    try{$('result').textContent=replay(r)?'复算一致':'结果有差异，建议保留';}catch{$('result').textContent='无法复算，原记录已保留';}
  };
  draw();
  return {stop,toggle,recording:()=>!!active,feed(input){
    if(!active)return;
    const before=active.changes.length;sample(active,input);
    if(before!==active.changes.length)pending+=bytes(active.changes[before])+1;
    if(active.steps%hz===0)$('logBtn').textContent='● '+Math.floor(active.steps/hz)+' 秒';
    if(active.steps>=hz*600||pending>=20*1024)stop('达到单条上限');
  }};
}
globalThis.CityRecords={connect,packet,sample,summary,replay};
})();
