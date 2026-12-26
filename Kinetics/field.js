/* Source references end at compile time. A scene contains its own complete
   geometry and prototypes for the simulator and replay. */
(() => {
'use strict';
const schema='street-scene/1',street=CityLayout.original().bounds;
const folders={'street-map/1':'Maps','street-enemy/1':'Enemies','street-encounter/1':'Encounters'};
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
function fields(obj,keys){
  check(obj&&typeof obj==='object'&&!Array.isArray(obj),'需要数据对象');
  const required=keys.split(' ');
  for(const key of Object.keys(obj))check(required.includes(key),'未知字段 '+key.slice(0,64));
  for(const key of required)check(Object.hasOwn(obj,key),'缺少字段 '+key);
}
function list(rows,label){
  check(Array.isArray(rows)&&rows.length<=64,label+'须为列表，最多 64 项');
}
function key(id){
  check(typeof id==='string'&&/^[a-z][a-z0-9_-]{0,47}$/.test(id),'标识须以小写字母开头，限 48 位小写字母、数字、横线和下划线');
}
function unique(set,id){
  key(id);
  check(!set.has(id),'重复标识 '+id);
  set.add(id);
}
function named(row){
  key(row.id);
  check(typeof row.name==='string'&&row.name.trim()&&row.name.length<=64&&!/[\u0000-\u001f]/.test(row.name),'名称须为 1 至 64 个可见字符');
}
function mapInfo(map){
  fields(map,map?.group==='numbered'?'id name group number':'id name group');
  named(map);
  check(map.group==='experiment'||map.group==='numbered'&&typeof map.number==='string'&&/^\d{2}$/.test(map.number),'请使用实验场分组或两位数字编号');
}
function enemyInfo(enemy){
  fields(enemy,'id name visualId radius');
  named(enemy);
  check(enemy.visualId==='city-target'&&enemy.radius===10,'训练人偶须使用 city-target 外观及半径 10');
}
function freeze(obj){
  if(obj&&typeof obj==='object'&&!Object.isFrozen(obj)){
    for(const value of Object.values(obj))freeze(value);
    Object.freeze(obj);
  }
  return obj;
}
function validate(scene){
  fields(scene,'schema map geometry entities');
  check(scene.schema===schema,'场景版本不匹配');
  mapInfo(scene.map);
  fields(scene.geometry,'bounds spawn props');
  const {bounds:b,spawn,props}=scene.geometry;
  fields(b,'x y w h');
  check(Object.keys(street).every(k=>b[k]===street[k]),'场地边界须符合街区尺寸');
  fields(spawn,'x y');
  list(props,'障碍物');
  list(scene.entities,'人偶');
  const ids=new Set(),types=new Map();
  const inside=(p,w,h)=>Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=b.x&&p.y>=b.y&&
    p.x+w<=b.x+b.w&&p.y+h<=b.y+b.h;
  function free(p,r){
    check(inside(p,r,r)&&p.x>=b.x+r&&p.y>=b.y+r,(p.id||'出生点')+' 越界');
    check(!props.some(o=>CitySim.blocked(p.x,p.y,o,r)),(p.id||'出生点')+' 与障碍物重叠');
  }
  for(const [i,p] of props.entries()){
    fields(p,'id kind x y w h');
    unique(ids,p.id);
    check(typeof p.kind==='string'&&Object.hasOwn(CityLayout.shapes,p.kind),'未知障碍物 '+p.id);
    const [w,h]=CityLayout.shapes[p.kind];
    check(p.w===w&&p.h===h&&inside(p,w,h),'障碍物越界或尺寸有误 '+p.id);
    for(let j=0;j<i;j++){
      const q=props[j];
      check(q.x>=p.x+w||p.x>=q.x+q.w||q.y>=p.y+h||p.y>=q.y+q.h,'障碍物重叠 '+p.id+' / '+q.id);
    }
  }
  free(spawn,8);
  const occupied=[spawn];
  for(const p of scene.entities){
    fields(p,'id x y enemy');
    unique(ids,p.id);
    enemyInfo(p.enemy);
    const {id,name}=p.enemy;
    check(!types.has(id)||types.get(id)===name,'同一人偶标识对应多个原型 '+id);
    types.set(id,name);
    free(p,p.enemy.radius);
    check(!occupied.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<20),'人偶与出生点或其他人偶重叠 '+p.id);
    occupied.push(p);
  }
  return freeze(structuredClone(scene));
}
function compile(files){
  check(Array.isArray(files)&&files.length<=256,'场地文件最多 256 份');
  const paths=new Set(),ids=new Set(),numbers=new Set(),maps=[],enemies=[];
  const encounters=new Map(),scenes=Object.create(null),encoder=new TextEncoder();
  let bytes=0;
  for(const file of files){
    fields(file,'path text');
    const {path,text}=file;
    const match=typeof path==='string'&&path.match(/^(?:Field\/(Maps|Enemies|Encounters)\/)?([^\\/:*?"<>|\u0000-\u001f]{1,180})\.json$/iu);
    check(match&&match[2].trim()&&!/^\.+$/.test(match[2]),'请选择场地目录中的 JSON 文件或单个 JSON 文件名');
    try{
      check(!paths.has(path.toLowerCase()),'文件名重复');
      paths.add(path.toLowerCase());
      check(typeof text==='string'&&text.length<=131072,'需要不超过 128 KiB 的 JSON 文本');
      const size=encoder.encode(text).length;
      check(size<=131072,'单文件超过 128 KiB');
      bytes+=size;
      check(bytes<=8388608,'场地文件合计超过 8 MiB');
      let raw;
      try{raw=JSON.parse(text.replace(/^\uFEFF/,''))}catch{throw Error('JSON 格式错误')}
      check(typeof raw?.schema==='string'&&Object.hasOwn(folders,raw.schema),'未知场地文件版本');
      const {schema:kind,...data}=raw;
      check(!match[1]||folders[kind]===match[1],'应放入 Field/'+folders[kind]);
      unique(ids,data.id);
      if(kind==='street-map/1'){
        const {geometry,...map}=data;
        mapInfo(map);
        if(map.group==='numbered'){
          check(!numbers.has(map.number),'地图编号重复 '+map.number);
          numbers.add(map.number);
        }
        maps.push({...map,source:path,geometry});
      }else if(kind==='street-enemy/1'){
        enemyInfo(data);
        enemies.push({...data,source:path});
      }else{
        fields(data,'id mapId entities');
        key(data.mapId);
        list(data.entities,'人偶');
        check(!encounters.has(data.mapId),'地图有多份初始布置 '+data.mapId);
        encounters.set(data.mapId,{...data,source:path});
      }
    }catch(e){throw Error(path+' · '+e.message)}
  }
  check(maps.length,'缺少地图文件');
  for(const row of maps){
    const {source,geometry:raw,...map}=row,encounter=encounters.get(map.id);
    check(encounter,source+' · 缺少初始布置 '+map.id);
    encounters.delete(map.id);
    try{
      let geometry=raw;
      if(raw==='city-original'){
        const {bounds,spawn,props}=CityLayout.original();
        geometry={bounds,spawn,props};
      }
      const entities=encounter.entities.map(p=>{
        fields(p,'id enemyId x y');
        key(p.enemyId);
        const enemy=enemies.find(e=>e.id===p.enemyId);
        check(enemy,'找不到人偶原型 '+p.enemyId);
        const {id,name,visualId,radius}=enemy;
        return {id:p.id,x:p.x,y:p.y,enemy:{id,name,visualId,radius}};
      });
      scenes[map.id]=validate({schema,map,geometry,entities});
      row.encounterSource=encounter.source;
    }catch(e){throw Error(source+' / '+encounter.source+' · '+e.message)}
  }
  for(const orphan of encounters.values())throw Error(orphan.source+' · 找不到地图 '+orphan.mapId);
  return freeze({maps,enemies,scenes});
}
function resolve(catalog,mapId){
  key(mapId);
  check(Object.hasOwn(catalog.scenes,mapId),'找不到地图 '+mapId);
  return catalog.scenes[mapId];
}
function place(scene,enemyRow,x,y){
  const {source,...enemy}=enemyRow;
  enemyInfo(enemy);
  const ids=new Set([...scene.geometry.props,...scene.entities].map(p=>p.id));
  let n=1;
  while(ids.has('temp-'+n))n++;
  return validate({...scene,entities:[...scene.entities,{id:'temp-'+n,x,y,enemy}]});
}
function remove(scene,entityId){
  key(entityId);
  const entities=scene.entities.filter(p=>p.id!==entityId);
  check(entities.length!==scene.entities.length,'找不到人偶 '+entityId);
  return validate({...scene,entities});
}
function clear(scene){return validate({...scene,entities:[]})}
globalThis.CityField=Object.freeze({compile,resolve,validate,place,remove,clear});
})();
