/* The picker follows the latest scan. A loaded run keeps its own initial
   scene and prototype list until the user explicitly loads a map again. */
(() => {
'use strict';
const $=id=>document.getElementById(id);
const set=(node,text)=>{if(node.textContent!==text)node.textContent=text};
function mapLabel(map){
  if(map.group==='experiment')return map.name.includes('实验')?map.name:'实验布局 · '+map.name;
  const name=map.name.includes(map.number)?map.name:map.number+' · '+map.name;
  return map.id==='city-07'?name+'（测试基准）':name;
}
function source(node,...paths){
  const files=paths.filter(Boolean);
  node.title=files.join(' · ');
  set(node,files.map(path=>path.split('/').at(-1)).join(' + '));
}
// Include the visible head, torso and base of a launched target. IDs in the
// initial scene remain stable even when a hit has moved the actor elsewhere.
function targetAt(targets,x,y){
  let id,best=Infinity;
  for(const t of targets){
    const dx=x-t.x,dy=y-t.y+(t.z||0);
    if(!t.entityId||Math.abs(dx)>17||dy>8||dy< -46)continue;
    const d=Math.hypot(dx,dy);
    if(d<best){id=t.entityId;best=d}
  }
  if(!id)throw Error('未点中人偶，请点人偶身体或底座');
  return id;
}
function attach({state,apply,ground,refresh,importFolder}){
  const board=$('board'),panel=$('fieldPanel'),maps=$('fieldMap'),enemies=$('fieldEnemy');
  const local=!!document.querySelector('meta[name="skill-local"]')?.content;
  let available=null,loaded=null,initial=null,tool='',scanFailed=false;
  let message=local?'正在读取地图与人偶…':'选择项目下的 Field 文件夹',warning=false;
  const map=()=>available?.maps.find(row=>row.id===maps.value);
  const enemy=()=>(loaded||available)?.enemies.find(row=>row.id===enemies.value);
  function choices(){
    const selected=maps.value,prototype=enemies.value;
    maps.replaceChildren();
    for(const [group,label] of [['numbered','编号地图'],['experiment','实验布局']]){
      const set=document.createElement('optgroup');set.label=label;
      for(const row of available.maps)if(row.group===group)set.append(new Option(mapLabel(row),row.id));
      if(set.childElementCount)maps.append(set);
    }
    if(available.maps.some(row=>row.id===selected))maps.value=selected;
    const rows=(loaded||available).enemies;
    enemies.replaceChildren(...rows.map(row=>new Option(row.name,row.id)));
    if(rows.some(row=>row.id===prototype))enemies.value=prototype;
    if(!rows.length)enemies.append(new Option('暂无人偶原型',''));
  }
  function update(){
    const {scene,locked}=state(),count=scene?.entities.length||0;
    const candidate=map(),prototype=enemy(),stale=loaded&&available!==loaded;
    const canEdit=scene&&!locked;
    if(!canEdit||tool==='remove'&&!count)tool='';
    const stats=$('fieldStats');
    const active=scene?'当前 · '+mapLabel(scene.map)+' · 人偶 '+count:'常规街区';
    set(stats,active+(scanFailed?' · 目录异常':stale?' · 目录有更新':
      !scene&&available?' · 可选地图 '+available.maps.length:''));
    stats.classList.toggle('active',!!scene);
    stats.classList.toggle('changed',!!(scanFailed||stale));
    source($('fieldMapSource'),candidate?.source,candidate?.encounterSource);
    source($('fieldEnemySource'),prototype?.source);
    maps.title=candidate?mapLabel(candidate):'';
    enemies.title=prototype?.name||'';
    maps.disabled=!candidate;
    enemies.disabled=!prototype;
    set($('fieldLoad'),!scene?'载入地图':scene.map.id===candidate?.id?'重新载入':'替换地图');
    $('fieldLoad').disabled=locked||!candidate||scanFailed;
    $('fieldReturn').disabled=!canEdit;
    $('fieldPlace').disabled=$('fieldAddAt').disabled=!canEdit||!prototype;
    $('fieldRemove').disabled=$('fieldRemoveAt').disabled=$('fieldClear').disabled=!canEdit||!count;
    $('fieldRestore').disabled=!canEdit||!initial;
    $('fieldPlace').setAttribute('aria-pressed',String(tool==='place'));
    $('fieldRemove').setAttribute('aria-pressed',String(tool==='remove'));
    board.dataset.fieldTool=tool;
    const hint=tool==='place'?'点空地放置 · Esc 结束':tool==='remove'?'点人偶移除 · Esc 结束':'';
    const status=$('fieldStatus');
    const lockHint='暂停、回放、记录或编辑街区时无法改动，请先回到试跑。';
    const notice=locked?[warning&&message,lockHint]:[message,hint];
    set(status,notice.filter(Boolean).join(' · ')||'选择「放置」或「移除」，再点击街区');
    status.classList.toggle('warn',locked||warning);
  }
  function say(text,warn=false){message=text;warning=warn;update()}
  function cancel(){
    if(!tool)return false;
    tool='';say('已结束布置，可继续试跑');return true;
  }
  function selectTool(next){
    if(state().locked||!state().scene)return;
    if(tool===next){cancel();return}
    tool=next;say('');
  }
  function edit(build,text,replace=false){
    const {scene,locked,targets}=state();
    if(locked||!replace&&!scene)return;
    let next;
    try{next=build(scene,targets);apply(next)}
    catch(e){say('未改动 · '+e.message,true);return}
    if(replace){
      initial=next;loaded=next?available:null;
      choices();
    }
    if(replace||!next.entities.length)tool='';
    say(text);
  }
  function at(action,x,y){
    if(!Number.isInteger(x)||!Number.isInteger(y)){say('请输入整数坐标 X 和 Y',true);return}
    const point='（'+x+'，'+y+'）';
    if(action==='place')edit(scene=>CityField.place(scene,enemy(),x,y),'已放置'+point);
    else edit((scene,targets)=>CityField.remove(scene,targetAt(targets,x,y)),'已移除'+point);
  }
  board.addEventListener('pointerdown',event=>{
    if(!tool||event.button!==0||event.isPrimary===false||state().locked)return;
    const {x,y}=ground(event);
    $('fieldX').value=x;$('fieldY').value=y;
    at(tool,x,y);
  });
  function fold(button,area){
    area.hidden=!area.hidden;
    button.setAttribute('aria-expanded',String(!area.hidden));
  }
  $('fieldBtn').onclick=()=>{
    fold($('fieldBtn'),panel);
    if(panel.hidden)cancel();
  };
  $('fieldCoords').onclick=()=>fold($('fieldCoords'),$('fieldXY'));
  $('fieldAddAt').onclick=()=>at('place',$('fieldX').valueAsNumber,$('fieldY').valueAsNumber);
  $('fieldRemoveAt').onclick=()=>at('remove',$('fieldX').valueAsNumber,$('fieldY').valueAsNumber);
  maps.onchange=()=>{tool='';say('已选「'+mapLabel(map())+'」 · 载入前保留当前试跑')};
  enemies.onchange=()=>say(state().scene?'已选择「'+enemy().name+'」':'请先载入地图');
  $('fieldLoad').onclick=()=>edit(()=>CityField.resolve(available,maps.value),
    '已载入 · 如需编辑街区障碍，请先返回常规街区',true);
  $('fieldReturn').onclick=()=>edit(()=>null,'已返回常规街区 · 可使用「编辑街区」',true);
  $('fieldPlace').onclick=()=>selectTool('place');
  $('fieldRemove').onclick=()=>selectTool('remove');
  $('fieldClear').onclick=()=>edit(CityField.clear,'已清空人偶');
  $('fieldRestore').onclick=()=>{tool='';edit(()=>initial,'已恢复载入时的人偶和位置')};
  $('fieldRefresh').hidden=!local;
  $('fieldChoose').hidden=local;
  $('fieldRefresh').onclick=()=>{say('正在刷新目录…');refresh()};
  $('fieldChoose').onclick=()=>$('fieldFolder').click();
  $('fieldFolder').onchange=e=>{
    const files=Array.from(e.target.files);e.target.value='';
    if(files.length){say('正在读取文件夹…');importFolder(files)}
  };
  function catalog(data,origin){
    available=loaded&&JSON.stringify(loaded)===JSON.stringify(data)?loaded:data;
    scanFailed=false;$('fieldOrigin').textContent=origin;
    choices();
    if(loaded&&available!==loaded)say('目录已更新 · 本轮保留原地图和人偶原型，载入地图后更新',true);
    else say('已读取 '+data.maps.length+' 张地图、'+data.enemies.length+' 种人偶 · '+(loaded?'当前试跑已保留':'请选择地图并载入'));
  }
  function error(text){scanFailed=true;say('读取失败 · '+text+' · 当前试跑已保留',true)}
  update();
  return {update,catalog,error,cancel};
}
globalThis.FieldPanel=Object.freeze({attach});
})();
