/* The editable snapshot stores data only. Visual assets and live simulation stay out of saves. */
(() => {
'use strict';
const shapes=Stage.sizes;
const schema='city-lab/1';
const {tune,defaults,blocked}=CitySim;
function original(){
  return {bounds:{...Stage.bounds},spawn:{...Stage.spawn},target:{x:470,y:232,r:10},props:Stage.layout()};
}
function valid(map){
  const {bounds:b,spawn:s,target:t,props:os}=map;
  if(!s||!t||!Array.isArray(os)||os.length>64||!b||t.r!==10)return false;
  const safe=(q,r)=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=b.x+r&&q.y>=b.y+r&&q.x<=b.x+b.w-r&&q.y<=b.y+b.h-r;
  if(!safe(s,8)||!safe(t,10)||Math.hypot(s.x-t.x,s.y-t.y)<20)return false;
  const ids=new Set();
  for(let i=0;i<os.length;i++){
    const p=os[i];
    if(!p||!Object.hasOwn(shapes,p.kind)||typeof p.id!=='string'||p.id.length>48||ids.has(p.id))return false;
    ids.add(p.id);
    if(!safe(p,0)||p.w!==shapes[p.kind][0]||p.h!==shapes[p.kind][1]||p.x+p.w>b.x+b.w||p.y+p.h>b.y+b.h)return false;
    if(blocked(s.x,s.y,p,8)||blocked(t.x,t.y,p,10))return false;
    for(let j=0;j<i;j++){
      const o=os[j];
      if(o.x<p.x+p.w&&p.x<o.x+o.w&&o.y<p.y+p.h&&p.y<o.y+o.h)return false;
    }
  }
  return true;
}
function unpack(raw){
  const v=JSON.parse(raw);
  if(!v||v.schema!==schema||!v.map||!v.settings||!Array.isArray(v.map.props)||v.map.props.length>64)throw Error('不兼容的街区文件');
  const map={bounds:{...Stage.bounds},spawn:{x:v.map.spawn.x,y:v.map.spawn.y},target:{x:v.map.target.x,y:v.map.target.y,r:10},
    props:v.map.props.map(({id,kind,x,y,w,h})=>({id,kind,x,y,w,h}))};
  const settings=defaults();
  for(const key in tune){
    const value=(key in v.settings)?v.settings[key]:settings[key], [,low,high,inc]=tune[key];
    if(!Number.isFinite(value)||value<low||value>high||(value-low)%inc!==0)throw Error('参数范围有误');
    settings[key]=value;
  }
  if('slots' in v.settings && !/^(123|132|213|231|312|321)$/.test(String(v.settings.slots)))throw Error('动作槽重复');
  settings.slots=String(v.settings.slots??'123');
  for(const k of ['slow','cooldown','formation']){
    if(k in v.settings&&typeof v.settings[k]!=='boolean')throw Error('开关参数有误');
    settings[k]=v.settings[k]!==false;
  }
  if(!valid(map))throw Error('场地越界、重叠或物件尺寸有误');
  return {map,settings,demo:v.demo!==false};
}
function pack(map,settings,demo){return JSON.stringify({schema,map,settings,demo});}
globalThis.CityLayout={shapes,original,valid,unpack,pack,schema};
})();
