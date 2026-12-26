(() => {
'use strict';
let K=BodyKit;
const S=BodySim,T=BodyTape,$=id=>document.getElementById(id);
const view=BodyView($('board')),storageKey='zw.skills.body-kit.1';
const set=(node,text)=>{if(node.textContent!==String(text))node.textContent=String(text)};
const make=(type,txt,cls)=>{const node=document.createElement(type);if(cls)node.className=cls;if(txt!=null)set(node,txt);return node};
const pressed=(node,on)=>node.setAttribute('aria-pressed',String(on));
const buttons=[...document.querySelectorAll('.playbar [data-key]')];
const keys=new Map(),edges=[],routes=new Map();
const randomSeed=()=>1+Math.floor(Math.random()*4294967295);
const aliases={ArrowLeft:'Digit1',ArrowDown:'Digit2',ArrowRight:'Digit3',Numpad1:'Digit1',Numpad2:'Digit2',Numpad3:'Digit3'};
let kit=K.normalize(K.defaults()),saved=true;
try{const raw=localStorage.getItem(storageKey);if(raw)kit=K.normalize(JSON.parse(raw))}catch{saved=false}
let studio=null,fieldPanel=null,live,playback=null,holding=false,backToPause=false;

const nearZoom=1.37;
let pack=null,layout=null,zoom=1,panelKit=null,paused=false,dirty=true,stamp=0,acc=0,toast='',until=0,lastTrail='';
const scene=()=>playback?playback.game:live.game;
const speed=()=>Number($('playRate').value);
function pushNote(txt,frames=95){toast=txt;until=scene().clock+frames;dirty=true}
function resetKeys(){
  keys.clear();edges.length=0;buttons.forEach(b=>b.classList.remove('held'));
  stamp=0;acc=0;dirty=true;
}
function updateKit(next,rebuild=true){
  if(playback)return;
  const rebind=next.slots.some((k,i)=>k!==kit.slots[i])||(next.disabledRoutes||[]).join()!==(kit.disabledRoutes||[]).join();
  // An edge may arrive in the same browser frame as an edit.
  // Keep its original weight distribution unless the loadout itself changed.
  if(rebind)resetKeys();else if(edges.length)tick();
  kit=next;
  if(!pack){try{localStorage.setItem(storageKey,JSON.stringify(kit));saved=true}catch{saved=false}}
  if(rebind){toast='';until=0;resetReport()}
  if(rebuild)panel();else{panelKit=kit;studio?.weights()}
  set($('saved'),pack?'本轮生效 · 可寄存这套配置':saved?'已保存在本机 · 下次按键生效':'仅本轮生效');
  dirty=true;
}
const practiceKey='zw.city-07.body-practice.1',recordKey='zw.city-07.body-records.1';
const board=$('board'),focus=()=>board.focus({preventScroll:true});
const defaults=()=>({focus:false,focusPercent:15,combos:true,cooldown:true,physicalWindow:72});
let practice=defaults(),editing=false,openPane='',capturing=false,clips=[],spaceJump=false,tipTimer;
const street=CityStreet.attach(board,tell,raw=>{layout=raw;saveSetup();reset()});
function tell(text){
  set($('msg'),text);$('msg').hidden=false;clearTimeout(tipTimer);
  tipTimer=setTimeout(()=>$('msg').hidden=true,4600);
}
function saveSetup(){
  try{localStorage.setItem(practiceKey,JSON.stringify({layout,practice,spaceJump}))}catch{tell('当前修改仅本页有效')}
}
function loadSetup(){
  try{
    const p=JSON.parse(localStorage.getItem(practiceKey)||'null');
    if(p){
      if(p.layout)CityLayout.unpack(p.layout);
      S.create({layout:p.layout,practice:p.practice});
      layout=p.layout;practice={...defaults(),...p.practice};spaceJump=!!p.spaceJump;
    }
  }catch{tell('参数不兼容，使用默认街区')}
  live=T.session(kit,randomSeed(),layout,pack,practice);kit=live.game.kit;
}
function setPane(name){
  if(openPane===name)name='';
  if(name==='area'&&live.game.scene){tell('先在「地图与敌人」返回常规街区，再编辑原版场地。');return}
  if(name==='area'&&playback)leaveReplay();
  if(editing&&name!=='area'){editing=false;street.close()}
  openPane=name;
  for(const [button,id] of [['tuneBtn','feel'],['editBtn','area'],['logBtn','records']]){
    $(id).hidden=id!==name;
    $(button).classList.toggle('on',id===name);
    $(button).setAttribute('aria-expanded',String(id===name));
  }
  if(name==='area'){
    stopCapture();resetKeys();editing=true;paused=false;
    street.open(layout);
  }
  if(name==='records')listRecords();
  document.body.classList.toggle('expanded',!!name);
  if(name==='feel')sliders();
  panel();dirty=true;focus();
}
$('tuneBtn').onclick=()=>setPane('feel');
$('editBtn').onclick=()=>setPane('area');
$('logBtn').onclick=()=>setPane('records');
$('run').onclick=()=>setPane('');
function tune(key,value){
  if(playback||editing)return;
  if(key in practice)practice={...practice,[key]:value};
  else{
    const base=layout?CityLayout.unpack(layout):{map:CityLayout.original(),settings:CitySim.defaults(),demo:true};
    base.settings[key]=value;layout=CityLayout.pack(base.map,base.settings,base.demo);
  }
  saveSetup();reset();focus();
}
function sliders(){
  const v=playback?playback.game.w.settings:layout?CityLayout.unpack(layout).settings:CitySim.defaults();
  const active=playback?.game.practice||practice;
  const box=$('sliders');box.replaceChildren();
  const controls={physicalWindow:['体术收尾',24,120,3,72,'s'],focusPercent:['凝时速度',10,50,5,15,'%']};
  for(const key of ['stride','speed','accel','brake','turn','force','spin','linger','delay'])controls[key]=CitySim.tune[key];
  for(const [k,[label,min,max,step,,unit]] of Object.entries(controls)){
    const row=make('div'),l=make('label',label),b=make('b'),el=make('input');
    el.type='range';el.id='t-'+k;l.htmlFor=el.id;
    el.min=min;el.max=max;el.step=step;el.value=active[k]??v[k];el.disabled=!!playback;
    const show=()=>set(b,k==='physicalWindow'?(el.value/120).toFixed(3).replace(/0$/,'')+' 秒':el.value+unit);
    show();el.oninput=show;el.onchange=()=>tune(k,Number(el.value));
    l.append(b);row.append(l,el);box.append(row);
  }
  $('formation').checked=v.formation;
  $('slow').checked=active.focus;$('cooldown').checked=active.cooldown;
  $('demo').checked=active.combos;$('spaceJump').checked=spaceJump;
  set($('shortcut'),spaceJump?'P 暂停 · R 复位':'空格 暂停 · R 复位');
}
for(const [id,key] of [['slow','focus'],['cooldown','cooldown'],['demo','combos'],['formation','formation']])
  $(id).onchange=()=>tune(key,$(id).checked);
$('spaceJump').onchange=()=>{spaceJump=$('spaceJump').checked;saveSetup();sliders();panel();focus()};
$('resetTune').onclick=()=>{
  const map=layout?CityLayout.unpack(layout).map:CityLayout.original();
  layout=CityLayout.pack(map,CitySim.defaults(),true);practice=defaults();spaceJump=false;
  saveSetup();reset();focus();
};
$('tracks').onchange=()=>{view.clear();dirty=true};
function panel(){
  const disabled=!!playback;
  panelKit=disabled?scene().kit:kit;
  const cat=disabled?scene().catalog:K;
  for(const [i,k] of panelKit.slots.entries()){
    const family=cat.families[k],control=buttons.find(el=>el.dataset.key==='Digit'+(i+1));
    set(control.querySelector('span'),family?.name||'空');
    control.classList.toggle('fire',family?.kind==='element');
    control.disabled=!family;
  }
  for(const id of ['original','formation','editBtn']){
    const el=$(id);
    el.disabled=(disabled&&id!=='editBtn')||!!live.game.scene;
    el.title=live.game.scene?'先在「地图与敌人」返回常规街区':'';
  }
  for(const id of ['resetTune','demo'])$(id).disabled=disabled;
  for(const id of ['slow','cooldown','pause','capture'])$(id).disabled=disabled&&id!=='pause'||editing;
  $('restart').disabled=editing;
  if(openPane==='feel')sliders();
  const tuning=playback?.game.practice||practice;
  $('slow').checked=tuning.focus;$('cooldown').checked=tuning.cooldown;

  $('unload').disabled=disabled||pack?.schema!=='skill-pack/1';
  $('applyPack').disabled=disabled||pack?.schema==='skill-set/1';
  buildRoutes(cat,panelKit);
  studio?.refresh();
  fieldPanel?.update();
  set($('saved'),disabled?'回放配置 · 只读':pack?'本轮生效 · 可寄存这套配置':saved?'调整后立即生效 · 已保存在本机':'仅本轮生效');
}
$('zoom').onclick=()=>{zoom=zoom===1?nearZoom:1;pressed($('zoom'),zoom>1);dirty=true};
let savedReport=null;
function clearView(){
  resetKeys();resetReport();view.clear();toast='';until=0;lastTrail='';$('trail').replaceChildren();panel();
}
function reset(){
  stopCapture();
  playback=null;savedReport=null;holding=false;paused=false;
  live=T.session(kit,randomSeed(),layout,pack,practice,live.game.scene);kit=live.game.kit;clearView();
}
function pause(){
  if(holding){leaveReplay();return}
  paused=!paused;resetKeys();fieldPanel?.update();
}
function leaveReplay(){
  playback=null;holding=false;paused=backToPause;clearView();
  if(savedReport){
    ({verdict,attempt,expired,release,recentInput,marksUntil,toast,until}=savedReport);
    savedReport=null;
  }
}
function play(record,name){
  const player=T.open(record);
  stopCapture();
  if(!playback){
    backToPause=paused;
    savedReport={verdict,attempt,expired,release,recentInput,marksUntil,toast,until};
  }
  playback={...player,name};paused=false;holding=false;clearView();
}
function demo(path,name){
  if(playback)leaveReplay();
  const run=T.session(kit,765,layout,pack,practice,live.game.scene);
  const key=K.available(kit).find(k=>K.routes[k].path.join()===path.join());
  const recipe=K.routes[key];
  const gap=recipe?Math.min(28,recipe.open,recipe.air?practice.physicalWindow:recipe.window):28;
  for(let t=0;t<path.length*28+202;t++){
    const k=t%gap===0?path[t/gap]:null;
    T.tick(run,{edges:k?[{slot:kit.slots.indexOf(k)+1}]:[]});
  }
  play(T.finish(run),name);playback.demo=true;panel();
}
$('restart').onclick=reset;$('pause').onclick=$('resume').onclick=pause;
$('tape').onclick=()=>{if(playback)leaveReplay();else if(live.armed)play(T.finish(live),'本轮回放')};
$('boxes').onchange=()=>{dirty=true};
$('download').onclick=()=>{
  try{
    const data=new Blob([JSON.stringify(T.finish(live))],{type:'application/json'});
    const link=make('a');link.download='mannequin-'+live.game.seed+'.json';link.href=URL.createObjectURL(data);
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  }catch(e){set($('note'),e.message)}
};
$('import').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>4*1024*1024)throw Error('记录超过 4 MB');
    const record=JSON.parse(await file.text());
    if(['city-lab/1','city-run/1'].includes(record.schema)){
      if(live.game.scene){set($('note'),'先在「地图与敌人」返回常规街区，再导入原版场地。');return}
      const data=record.schema==='city-lab/1'?record:record.config;
      const decoded=CityLayout.unpack(JSON.stringify(data));
      layout=CityLayout.pack(decoded.map,decoded.settings,true);saveSetup();reset();$('original').hidden=false;
      set($('note'),'已载入旧场地和移动参数，保留本页技能装备。');return;
    }
    play(record,'文件回放');
    const note=typeof record.feedback?.note==='string'?record.feedback.note.slice(0,56):'';
    set($('note'),(note?'备注「'+note+'」 · ':'')+'已载入，播放结束时将核对终态。');
  }catch{set($('note'),'该文件不是有效的当前版体术回放，练习进度已保留。')}
};
$('original').onclick=()=>{layout=null;saveSetup();reset();$('original').hidden=true;set($('note'),'已恢复默认街区。')};
function experiment(next){
  if(next)T.probe(next);
  const catalog=next?BodyRegistry.extend(BodyKit,next):BodyKit;
  const groups=catalog.defaults().groups;
  for(const key of BodyKit.ids)groups[key]=kit.groups[key];
  const slots=next?.routes.length?[...new Set([...next.routes[0].path,'dash','attack','jump'])].slice(0,3):
    ['dash','attack',next?next.id:'jump'];
  const cfg=catalog.normalize({schema:catalog.schema,slots,groups});
  const fresh=T.session(cfg,randomSeed(),layout,next,practice,live.game.scene);
  stopCapture();
  K=catalog;kit=fresh.game.kit;pack=next;live=fresh;paused=false;clearView();
  studio?.clear();
  set($('result'),next?'已装入槽 '+(slots.indexOf(next.id)+1)+' · '+next.name:'已移除试验技能');
}
function parsePack(){
  if($('pack').value.length>32768)throw Error('配置最长 32768 字符');
  const data=JSON.parse($('pack').value);
  BodyRegistry.extend(BodyKit,data);return data;
}
$('probe').onclick=()=>{
  try{
    const results=T.probe(parsePack());
    set($('result'),'回放通过 '+results.length+' 项　'+results.map(t=>t.id+' ['+t.slots+'] 命中 '+t.hits).join(' · '));
  }catch(e){set($('result'),'自测失败 · '+e.message)}
};
$('loadPack').onclick=()=>$('packFile').click();
$('packFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>98304)throw Error('配置文件过大');
    const data=JSON.parse(await file.text());BodyRegistry.extend(BodyKit,data);
    $('pack').value=JSON.stringify(data,null,2);set($('result'),'已载入编辑器，点击独立自测或应用并试跑。');
  }catch(err){set($('result'),'导入失败 · '+err.message)}
};
$('applyPack').onclick=()=>{try{experiment(parsePack())}catch(e){set($('result'),'未替换 · '+e.message)}};
$('unload').onclick=()=>experiment(null);
$('savePack').onclick=()=>{
  try{
    const data=parsePack();
    const link=make('a');link.download=data.id+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  }catch(e){set($('result'),'未导出 · '+e.message)}
};

// F8 takes and F9 snapshots share a local history separate from CityRecords.
try{
  const data=JSON.parse(localStorage.getItem(recordKey)||'[]');
  if(Array.isArray(data))clips=data.filter(e=>typeof e?.label==='string'&&e?.record?.schema===T.schema&&e.record.end?.stats).slice(0,8);
}catch{}
function writeRecords(){
  try{localStorage.setItem(recordKey,JSON.stringify(clips));return true}
  catch{return false}
}
function currentClip(){return clips[Number($('chooser').value)||0]}
function listRecords(selectedIndex=0){
  $('entries').hidden=!clips.length;
  $('chooser').replaceChildren(...clips.map((entry,i)=>new Option(entry.label||entry.date,i)));
  $('chooser').value=String(selectedIndex);
  set($('quota'),capturing?'记录中 · '+(live.game.clock/120).toFixed(1)+' 秒':'本机 '+clips.length+' / 8');
  const entry=currentClip();
  if(entry){
    const s=entry.record.end.stats;
    $('label').value=entry.label;
    const detail=entry.record.feedback?.summary;
    set($('meta'),entry.date+' · '+(entry.record.steps/120).toFixed(2)+' 秒 · 命中 '+s.hits+' · 连招 '+s.finishers+' · 掀飞 '+s.launches+(detail?' ｜ '+detail:''));
  }
}
function captureStyle(){
  studio?.refresh();
  fieldPanel?.update();
  $('logBtn').classList.toggle('recording',capturing);$('capture').classList.toggle('recording',capturing);
  buildRoutes(scene().catalog,scene().kit);
  set($('logBtn'),capturing?'记录中 · F8':'测试记录');set($('capture'),capturing?'结束记录 · F8':'开始记录 · F8');
  if(window.parent!==window&&location.protocol==='http:'&&location.hostname==='127.0.0.1')
    parent.postMessage({kind:'recording',text:capturing},location.origin);
}
function keepRun(){
  if(!live.armed||!live.record.commands.length){tell('本轮没有可保存的按键记录');listRecords();return false}
  const record=T.finish(live),g=live.game;
  const last=g.trail.slice(-3).map(e=>e.slot+' '+e.name).join(' → ');
  const outcome=verdict?.text||'';
  record.feedback={note:'',at:g.clock,summary:[last,outcome].filter(Boolean).join(' ｜ ')};
  clips.unshift({date:new Date().toLocaleString('zh-CN',{hour12:false}),label:'',record});
  if(clips.length>8)clips.pop();
  const saved=writeRecords();listRecords();tell(saved?'本轮已保存到测试记录':'仅保留在本页，请导出记录');
  return true;
}
function stopCapture(){
  if(!capturing)return;
  capturing=false;captureStyle();keepRun();
}
function mark(){
  if(editing||playback)return;
  if((edges.length||live.game.kit!==kit)&&!paused){
    const recording=capturing;
    tick();
    if(recording&&!capturing)return;
  }
  if(!keepRun())return;
  if(capturing){capturing=false;captureStyle()}
  paused=true;resetKeys();fieldPanel?.update();
  if(openPane!=='records')setPane('records');
  $('label').focus();$('label').select();
  set($('note'),'已截取到当前时刻。写下感受后按回车保存，可随记录一起导出。');
}
$('mark').onclick=mark;
$('label').onkeydown=e=>{
  if(e.isComposing)return;
  if(e.key==='Enter'){e.preventDefault();$('annotate').click();focus()}
  else if(e.key==='Escape')focus();
};
function capture(){
  if(playback||editing)return;
  if(capturing){stopCapture();return}
  reset();capturing=true;captureStyle();listRecords();focus();tell('开始记录 · F8 结束');
}
$('capture').onclick=capture;
$('chooser').onchange=e=>listRecords(Number(e.target.value));
$('watch').onclick=()=>{
  const e=currentClip();if(!e)return;
  try{play(e.record,e.label||'记录回放');setPane('')}catch{tell('记录无法载入，请核对版本')}
};
$('verify').onclick=()=>{
  const e=currentClip();if(!e)return;
  try{set($('note'),T.verify(e.record)?'复算一致，动作、目标和终态匹配。':'复算有差异，已保留原记录。')}
  catch{set($('note'),'无法复算该记录，请核对版本。')}
};
$('annotate').onclick=()=>{
  const e=currentClip();if(!e)return;
  e.label=$('label').value.trim().slice(0,56);
  e.record.feedback={...e.record.feedback,note:e.label};
  const stored=writeRecords();listRecords(clips.indexOf(e));tell(stored?'已保存备注':'备注仅在本页有效');
};
$('saveRecord').onclick=()=>{
  const e=currentClip();if(!e)return;
  const link=make('a');link.download='city-07-'+e.record.seed+'.json';
  link.href=URL.createObjectURL(new Blob([JSON.stringify(e.record)],{type:'application/json'}));
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
};
$('deleteRecord').onclick=()=>{
  const item=currentClip();if(!item)return;
  if(!confirm('删除这条本机记录？已导出的文件不会改变。'))return;
  clips.splice(clips.indexOf(item),1);const saved=writeRecords();listRecords();if(!saved)tell('无法修改本机存档');
};

function held(k){for(const key of keys.values())if(key===k)return true;return false}
function axes(){return {x:+held('KeyD')-held('KeyA'),y:+held('KeyS')-held('KeyW')}}
function light(){for(const b of buttons)b.classList.toggle('held',held(b.dataset.key))}
function down(id,key){
  if(playback||paused||editing||keys.has(id))return;
  if(stamp)advance(performance.now());
  if(key==='Space'){
    const j=kit.slots.indexOf('jump');
    if(j<0){pushNote('未装备跳跃');return}
    key='Digit'+(j+1);
  }
  if(key.startsWith('Digit')&&kit.slots[Number(key.at(-1))-1]===null){
    pushNote(key.at(-1)+' 号键为空');return;
  }
  keys.set(id,key);light();
  if(key.startsWith('Digit')&&edges.length<8)edges.push({slot:Number(key.at(-1)),...axes()});
}
function up(id){
  if(!keys.has(id))return;
  if(stamp)advance(performance.now());
  keys.delete(id);light();
}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='Escape'&&fieldPanel?.cancel()){e.preventDefault();focus();return}
  if(e.target?.matches?.('#studioPanel input, #studioPanel select, #fieldPanel input, #fieldPanel select, textarea, #label'))return;
  if(['ArrowLeft','ArrowDown','ArrowRight','Space'].includes(e.code)&&
    e.target?.matches?.('#rack select, #rack input, #rack button:focus-visible, #tuneKeys button:focus-visible, #fieldPanel button:focus-visible, #fieldBtn:focus-visible, #fieldPanel summary:focus-visible'))return;
  const k=aliases[e.code]||e.code;
  if(k==='Escape'&&street.dragging){street.cancel();return}
  if(k==='Escape'&&openPane){setPane('');return}
  if(editing){
    if(['Delete','Backspace'].includes(k)){e.preventDefault();street.remove()}
    return;
  }
  if(k==='F8'){e.preventDefault();if(!e.repeat)capture();return}
  if(k==='F9'){e.preventDefault();if(!e.repeat)mark();return}
  if(e.target instanceof HTMLSelectElement&&k.startsWith('Arrow'))return;
  if(e.target instanceof HTMLInputElement&&k.startsWith('Arrow'))return;
  if(!['Space','KeyP','KeyR','Escape'].includes(k)&&!buttons.some(b=>b.dataset.key===k))return;
  e.preventDefault();if(e.repeat)return;
  if(k==='KeyP'||k==='Space'&&!spaceJump)pause();
  else if(k==='KeyR')reset();
  else if(k==='Escape'){if(playback)leaveReplay();else pause()}
  else down(e.code,k);
});
window.addEventListener('keyup',e=>up(e.code));
for(const b of buttons){
  b.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    e.preventDefault();$('board').focus({preventScroll:true});b.setPointerCapture(e.pointerId);down(e.pointerId,b.dataset.key);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,e=>up(e.pointerId));
  b.onclick=e=>{if(!e.detail){down('assist',b.dataset.key);up('assist')}};
  b.oncontextmenu=e=>e.preventDefault();
}
function blur(){
  street.cancel();
  if(!editing&&!holding&&scene().clock>0)paused=true;
  resetKeys();fieldPanel?.update();
}
window.addEventListener('blur',blur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blur()});

// Use the same accepted edges and hit events as the controller. A cast,
 // its opening contact and the actual finisher are different observations.
let verdict=null,attempt=null,expired=null,release=null,recentInput='',marksUntil=0;
function resetReport(){verdict=attempt=expired=release=null;recentInput='';marksUntil=0}
function say(g,text,miss=false,time=158){
  verdict={text,miss,until:g.clock+time};
}
function report(g,edges){
  const named=k=>g.catalog.moves[g.catalog.routes[k].move].name;
  const committed=g.events.find(e=>e.type==='commit');
  const waiting=S.offers(g);
  const previous=attempt;
  if(g.events.some(e=>e.type==='rebind'))resetReport();
  if(committed){
    expired=null;attempt=null;
    const pace=previous?.key===committed.route&&previous.from!=null?(g.clock-previous.from)/S.Hz:0;
    release={key:committed.route,delay:pace,hits:new Set(),lifts:new Set(),started:0,serial:0};
    say(g,named(committed.route)+' · 已接招');
  }else if(previous&&!waiting.length&&!g.events.some(e=>e.type==='rebind')){
    const landed=g.events.some(e=>e.type==='land');
    const wrong=edges.length>0&&previous.until>=g.clock&&!landed;
    if(!wrong){
      expired={...previous,at:g.clock,landed};
      const next=g.kit.slots.indexOf(previous.next)+1;
      say(g,(landed?'已落地':'未接 '+next+' · 窗口结束')+(previous.key==='rising'?' · 普通冲跳':''),true,102);
    }else say(g,'衔接中断 · 需要按 '+(g.kit.slots.indexOf(previous.next)+1),true,80);
    attempt=null;
  }
  if(waiting.length){
    const p=waiting[0];
    attempt={key:p.key,next:p.next,from:g.chain.at(-1)?.at??g.clock,until:g.clock+p.left};
  }
  if(expired&&g.clock-expired.at>80)expired=null;
  if(expired&&edges.some(e=>g.kit.slots[e.slot-1]===expired.next)){
    const late=Math.max(1,g.clock-expired.until)/S.Hz;
    say(g,expired.landed?'落地后输入 · 普通出招':'慢了 '+late.toFixed(2)+' 秒 · 普通出招',true);expired=null;
  }
  for(const e of g.events){
    if(e.type==='reject')say(g,e.reason==='queue'?'输入已满 · 等待前一招':'腾空中 · 不能重复起跳',true,83);
    if(e.type==='start'&&e.route){
      if(!release||release.key!==e.route)release={key:e.route,delay:0,hits:new Set(),lifts:new Set()};
      release.started=g.clock;release.serial=e.serial;
      say(g,e.name+' · '+(release.delay?release.delay.toFixed(2)+' 秒接招':'已接招'));
    }
    if(e.type==='start'){
      recentInput=e.name;marksUntil=g.clock+100;
    }
    if(release&&release.started&&e.type==='launch'&&e.route===release.key)release.lifts.add(e.target);
    if(release&&release.started&&e.type==='hit'){
      const isMatch=e.serial===release.serial||
        (e.family==='fire'&&e.id===g.catalog.routes[release.key].move&&g.clock-release.started<235);
      if(isMatch){
        release.hits.add(e.target);
        const timing=release.delay?' · '+release.delay.toFixed(2)+' 秒接招':'';
        say(g,named(release.key)+timing+' · 命中 '+release.hits.size+(release.lifts.size?' · 掀飞 '+release.lifts.size:''));
      }
    }
  }
  if(release?.started&&g.clock-release.started>=(g.catalog.routes[release.key].element?218:74)){
    if(!release.hits.size)say(g,named(release.key)+' · 已施放，未命中',true,91);
    release=null;
  }
}
function buildRoutes(cat,cfg){
  routes.clear();$('lock').replaceChildren();
  const demos=$('demos');demos.replaceChildren(make('span','对比'));
  const addDemo=(path,name)=>{
    const btn=make('button',name);btn.onclick=()=>demo(path,name);
    btn.disabled=!!playback&&!playback.demo||editing||capturing||!practice.combos&&path.length>2;
    if(playback?.demo&&playback.name===name)btn.classList.add('on');
    demos.append(btn);
  };
  if(['dash','jump'].every(k=>cfg.slots.includes(k)))addDemo(['dash','jump'],'普通冲跳');
  for(const key of ((playback?.game.practice||practice).combos?cat.available(cfg):[])){
    const recipe=cat.routes[key],label=cat.moves[recipe.move].name;
    const row=make('span'),digits=make('b',cat.buttons(cfg,key)),state=make('em');
    row.append(digits,make('strong',label),state);$('lock').append(row);
    routes.set(key,{row,state});addDemo(recipe.path,label);
  }
  demos.hidden=demos.childElementCount===1;
  set($('kind'),!(playback?.game.practice||practice).combos?'独立出招':cfg.slots.some(k=>cat.families[k]?.kind==='element')?'元素连招':'体术连招');
}
const pauseIcon=$('pause').innerHTML;
let frameStamp=0,frames=0;
function info(g){
  const cfg=playback?g.kit:kit,cat=playback?g.catalog:K,run=g.practice||practice;
  const named=code=>cat.moves[cat.routes[code].move].name;
  const options=S.offers(g).filter(p=>routes.has(p.key)),first=options[0],stats=g.stats;
  let prefix=null;
  for(const [key,row] of routes){
    const cd=S.remaining(g,key),p=S.progress(g,key);
    row.row.className=cd?'cooling':p?.ready?'armed':'';
    set(row.state,cd?(Math.ceil(cd/12)/10).toFixed(1)+'s':p?.ready?'接'+(cfg.slots.indexOf(p.next)+1):'');
    if(p&&(!prefix||p.count>prefix.count))prefix=p;
  }
  for(const b of buttons)b.classList.toggle('open',options.some(p=>b.dataset.key==='Digit'+(cfg.slots.indexOf(p.next)+1)));
  $('lock').hidden=editing||!run.combos;
  const a=g.action;
  let tip='',label='',progress=1,phase='ready';
  if(first){
    phase='primed';label=cat.buttons(cfg,first.key);progress=first.left/first.span;
    tip='接 '+(cfg.slots.indexOf(first.next)+1)+' '+cat.families[first.next].name+' · '+(first.left/S.Hz).toFixed(2)+' 秒';
  }else if(a?.boost){
    label=cat.buttons(cfg,a.route);tip=a.spec.name;phase='fire';progress=1-a.age/a.duration;
  }else if(prefix){
    const next=Array.from(new Set(Array.from(routes.keys()).map(key=>S.progress(g,key)).filter(Boolean).map(p=>cfg.slots.indexOf(p.next)+1)));
    tip='下一招 '+next.join(' / ');progress=prefix.left/prefix.span;
  }else if(!run.combos||!routes.size){tip='自由单招'}
  else{tip='连招就绪';label=cat.buttons(cfg,routes.keys().next().value)}
  if(!first&&g.clock<until){tip=toast;label=''}
  set($('route'),label);set($('state'),tip);
  set($('pending'),g.queue.length?'待出 '+g.queue.map(e=>e.slot).join(''):'');
  $('combo').dataset.state=phase;$('meter').style.transform='scaleX('+Math.max(0,Math.min(progress,1))+')';
  const show=verdict&&g.clock<verdict.until&&!editing&&!first&&!paused&&!holding;
  $('verdict').hidden=!show;
  if(show){set($('verdict'),verdict.text);$('verdict').className=verdict.miss?'miss':''}
  set($('readout'),editing?'编辑中':playback?playback.name+(g.scene?' · '+g.scene.map.name:''):g.clock<marksUntil?recentInput:g.w.p.air?'腾空中':g.w.p.speed>10?'移动中':'准备就绪');
  set($('coords'),Math.round(g.w.p.x)+', '+Math.round(g.w.p.y));
  set($('speed'),Math.round(g.w.p.speed)+' px/s');
  set($('hits'),'命中 '+stats.hits+' · 掀飞 '+stats.launches);
  set($('clock'),((g.rate??1)*speed()).toFixed(2)+'× · '+(g.clock/S.Hz).toFixed(1)+' s');
  set($('live'),editing?'编辑中':paused?'已暂停':playback?'回放中':capturing?'记录中':'运行中');
  $('lab').classList.toggle('frozen',editing||paused||holding);
  $('field').classList.toggle('edit',editing);
  set($('mode'),editing?'编辑街区 · 拖放物件':'');
  $('mode').hidden=!editing;
  $('pause').disabled=editing||holding;$('restart').disabled=editing;
  $('pause').title=paused?'继续试跑':'暂停试跑';
  if($('pause').dataset.paused!==String(paused)){
    $('pause').dataset.paused=String(paused);
    $('pause').innerHTML=paused?'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4v16l12-8z"/></svg>':pauseIcon;
  }
  const serial=String(g.serial);
  if(lastTrail!==serial){
    lastTrail=serial;$('trail').replaceChildren();
    for(const e of g.trail.slice(-4))$('trail').append(make('span',e.slot+' '+e.name));
  }
  set($('tape'),playback?'返回试跑':'回放本轮');
  $('tape').disabled=editing||capturing||!playback&&(!live.armed||!live.record.commands.length);
  $('mark').disabled=editing||!!playback||!live.armed||!live.record.commands.length;
  $('download').disabled=!!playback||!live.armed;
  $('curtain').hidden=editing||!paused&&!holding;
  if(holding){
    set($('message'),playback.matches()?playback.name+' · 复现一致':'回放结果有差异');set($('resume'),'返回试跑');
  }else{set($('message'),'已暂停');set($('resume'),'继续')}
  if(capturing)set($('quota'),'记录中 · '+(g.clock/120).toFixed(1)+' 秒');
}

let lastInput=0;
function tick(){
  let incoming=[];
  if(playback){
    if(!playback.advance()){holding=true;return}
    incoming=playback.edges()||[];
    if(panelKit!==playback.game.kit)panel();
  }else{
    const input={...axes(),edges:edges.splice(0)};
    incoming=input.edges;
    if(!live.game.clock)lastInput=0;
    if(input.x||input.y||input.edges.length||live.game.kit!==kit)lastInput=live.game.clock+1;
    // A freshly opened page and an idle player do not fill a replay with silence.
    if(!lastInput||live.game.clock-lastInput>=600)return false;
    if(live.game.kit!==kit){
      input.kit=kit;T.tick(live,input);kit=live.game.kit;
    }else T.tick(live,input);
    if(!live.armed)set($('note'),'本轮记录已满。可以继续练习，复位会重新记录。');
  }
  const g=scene();report(g,incoming);
  if(capturing&&T.full(live.record))stopCapture();
  for(const e of g.events){
    if(e.type==='start')pushNote(e.route?e.name+' · 连招':e.name,e.route?84:42);
    if(e.type==='commit')pushNote('已接招 · '+g.catalog.moves[g.catalog.routes[e.route].move].name,30);
    if(e.type==='reject'&&e.reason==='queue')pushNote('出招队列已满',38);
  }
  if(!playback)studio?.signal(g);
  view.feed(g);
}
function advance(now){
  if(!paused&&!holding&&!editing){
    const elapsed=stamp?Math.min(.25,Math.max(0,(now-stamp)/1000)):0;
    acc+=elapsed*S.Hz*speed();
    while(acc>=1&&!holding){if(tick()!==false)dirty=true;acc--}
  }
  stamp=now;
}
function frame(now){
  advance(now);
  frames++;
  if(now-frameStamp>=750){set($('fps'),Math.round(frames*1000/(now-frameStamp))+' FPS');frameStamp=now;frames=0}
  if(dirty){
    if(editing)street.draw();else view.paint(scene(),$('boxes').checked,zoom,$('tracks').checked);
    info(scene());dirty=false;
  }
  requestAnimationFrame(frame);
}
loadSetup();sliders();listRecords();panel();
studio=SkillStudio.attach({
  state:()=>({catalog:K,kit,layout,practice,clock:live.game.clock,locked:!!playback||editing||capturing,
    scratch:pack?.schema==='skill-pack/1',tuning:openPane==='feel',reading:!!playback||editing,preview:playback?.game}),
  equip(slots,route){
    let next=K.normalize({...kit,slots});
    if(route)next=K.setRoute(next,route,true);
    updateKit(next);focus();
  },
  change(next,dragging=false){
    if(playback||editing)return;
    updateKit(next,!dragging);
    if(!dragging)focus();
  },
  openTune(){setPane(openPane==='feel'?'':'feel')},
  install(ready,next){
    const map=Object.hasOwn(ready,'layout')?ready.layout:layout;
    const settings=ready.practice??practice;
    const fresh=T.session(next,randomSeed(),map,ready.deck,settings,live.game.scene);
    // Finish validating before releasing any of the input state.
    K=fresh.game.catalog;kit=fresh.game.kit;pack=ready.deck;
    practice={...fresh.game.practice};layout=map;
    live=fresh;paused=false;holding=false;lastInput=0;
    clearView();sliders();focus();
  }
});
// The classic layout remains available for tuning and for returning to play.
// Only a successful explicit apply can replace the current test.
const fieldLocked=()=>!!playback||editing||capturing||paused;
fieldPanel=FieldPanel.attach({
  state:()=>({scene:live.game.scene,targets:live.game.w.targets,locked:fieldLocked()}),
  apply(next){
    if(fieldLocked())throw Error('请先结束回放、记录或编辑，再继续试跑');
    const fresh=T.session(kit,randomSeed(),layout,pack,practice,next);
    live=fresh;kit=fresh.game.kit;lastInput=0;
    clearView();focus();
  },
  ground:event=>view.ground(event),
  refresh:()=>fieldSync.refresh(),
  importFolder:files=>fieldSync.importFolder(files)
});
const fieldSync=FieldSync.attach(fieldPanel);
frame(0);
})();
