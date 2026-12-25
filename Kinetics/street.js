/* Reuse City 07's map format, collision checks and drag rules. A draft lives
   outside the simulation so that editing a spawn never changes an active tape. */
(() => {
'use strict';
function attach(board,tell,commit){
  const $=id=>document.getElementById(id),c=board.getContext('2d'),layout=CityLayout;
  const {clamp}=CitySim,editorTools=document.querySelectorAll('[data-tool]');
  let editing=false,tool,drag=null,selected=null,serial=0,map,settings,demo,history=[];
  const bg=document.createElement('canvas');bg.width=Stage.width;bg.height=Stage.height;
  Stage.paint(bg.getContext('2d'));
  const focus=()=>board.focus({preventScroll:true});
  function assign(next){({map,settings,demo}=next)}
  const snapshot=()=>layout.pack(map,settings,demo);
  function remember(prev){
    if(snapshot()===prev)return;
    history.push(prev);if(history.length>30)history.shift();
    $('undo').disabled=false;
  }
  function respawn(){if(editing)draw()}
  function draw(){
    c.save();c.drawImage(bg,0,0);
    const {spawn,target,props,bounds}=map,p={...spawn,fx:1,fy:0,walk:0,cycle:0,z:0,air:false};
    for(const o of props)Stage.shadow(c,o);
    for(const o of [...props].sort((a,b)=>(a.y+a.h)-(b.y+b.h)))Stage.drawProp(c,o);
    Figure.base(c,p,0);MannequinPoses.draw(c,p,null,0);
    Figure.target(c,{...target,flash:0,dx:0,dy:0});
    c.lineWidth=1.5;c.strokeStyle='#81f4cf';c.setLineDash([5,4]);c.strokeRect(bounds.x,bounds.y,bounds.w,bounds.h);c.setLineDash([]);
    for(const o of [...props,spawn,target]){
      c.strokeStyle=drag?.obj===o&&!drag.ok?'#ff6a5e':selected===o?'#ffffff':o===spawn?'#71ffdc':'#ffb269';
      if(o.w)c.strokeRect(o.x,o.y,o.w,o.h);
      else{c.beginPath();c.arc(o.x,o.y,o===spawn?8:10,0,2*Math.PI);c.stroke()}
    }
    c.restore();
  }
function choose(name){
  tool=name;selected=null;$('remove').disabled=true;
  for(const e of editorTools)e.classList.toggle('on',e.dataset.tool===name);
  $('stageinfo').textContent=name==='move'?'拖动物件、橙色靶或素体。选中障碍按 Delete 删除。':'点击地面放置，切回「拖动」可继续调整。';
}
for(const el of editorTools)el.onclick=()=>choose(el.dataset.tool);
const pointer=e=>{
  const rect=board.getBoundingClientRect();
  return {x:Math.round((e.clientX-rect.left)*Stage.width/rect.width),y:Math.round((e.clientY-rect.top)*Stage.height/rect.height)};
};
function reposition(obj,x,y){
  const b=map.bounds,r=obj===map.target?10:obj===map.spawn?8:0;
  obj.x=clamp(Math.round(x),b.x+r,b.x+b.w-(obj.w||r));
  obj.y=clamp(Math.round(y),b.y+r,b.y+b.h-(obj.h||r));
}
function mouseMove(e){
  if(!drag||e.pointerId!==drag.pointer)return;
  const m=pointer(e);
  reposition(drag.obj,m.x-drag.ox,m.y-drag.oy);
  drag.ok=layout.valid(map);draw();
  $('stageinfo').textContent=drag.ok?'位置  '+drag.obj.x+' / '+drag.obj.y+'　松开确认，Esc 取消':'此位置重叠，松开将撤回。';
}
function finishDrag(cancel){
  if(!drag)return;
  const d=drag;drag=null;
  if(cancel||!d.ok){
    assign(layout.unpack(d.before));selected=null;
    if(!cancel)tell('无法放置。请避开其他物件、出生点和靶位。');
  }else remember(d.before);
  $('remove').disabled=!selected;respawn();
  $('stageinfo').textContent='街区内有 '+map.props.length+' 个障碍。物件位置已与碰撞区域同步。';
}
board.addEventListener('pointerdown',e=>{
  focus();if(!editing||e.button!==0||drag)return;
  const m=pointer(e),before=snapshot();
  let obj;
  if(tool==='move'){
    if(Math.hypot(m.x-map.spawn.x,(m.y-map.spawn.y+19)*.65)<17)obj=map.spawn;
    else if(Math.hypot(m.x-map.target.x,(m.y-map.target.y+19)*.65)<17)obj=map.target;
    else obj=map.props.slice().sort((a,b)=>b.y+b.h-a.y-a.h).find(o=>m.x>=o.x&&m.x<=o.x+o.w&&m.y>=o.y-16&&m.y<=o.y+o.h);
  }else if(tool==='target'||tool==='spawn'){
    obj=map[tool];reposition(obj,m.x,m.y);
  }else{
    if(map.props.length>=64){tell('最多放置 64 个障碍。');return;}
    const [width,height]=layout.shapes[tool];let id;
    do{id='e'+(++serial)}while(map.props.some(p=>p.id===id));
    obj={id,kind:tool,w:width,h:height};reposition(obj,m.x-width/2,m.y-height/2);map.props.push(obj);
  }
  selected=obj?.kind?obj:null;$('remove').disabled=!selected;
  if(!obj){draw();return}
  if(board.hasPointerCapture(e.pointerId)||e.isTrusted)board.setPointerCapture(e.pointerId);
  drag={before,obj,pointer:e.pointerId,ox:m.x-obj.x,oy:m.y-obj.y};mouseMove(e);
});
board.onpointermove=mouseMove;
board.onpointerup=e=>{if(e.pointerId===drag?.pointer){mouseMove(e);finishDrag(false);}};
board.onpointercancel=board.onlostpointercapture=e=>{if(e.pointerId===drag?.pointer)finishDrag(true)};
function change(fn){finishDrag(true);const old=snapshot();fn();remember(old);choose('move');respawn()}
function remove(){if(selected)change(()=>map.props=map.props.filter(o=>o!==selected));}
$('remove').onclick=remove;$('empty').onclick=()=>change(()=>map.props=[]);
$('factory').onclick=()=>change(()=>map=layout.original());
$('undo').disabled=true;
$('undo').onclick=()=>{if(!history.length)return;assign(layout.unpack(history.pop()));$('undo').disabled=!history.length;choose('move');respawn()};
$('save').onclick=()=>{
  const el=document.createElement('a'),url=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));
  el.href=url;el.download='city-lab.json';document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
};
$('load').onclick=()=>$('mapFile').click();
$('mapFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    if(f.size>64000)throw Error('size');
    const next=layout.unpack(await f.text());
    change(()=>assign(next));tell('已导入街区与手感参数。');
  }catch{tell('文件无效或存在位置冲突，当前配置已保留。');}
  e.target.value='';
};
  function open(raw){
    const state=raw?layout.unpack(raw):{map:layout.original(),settings:CitySim.defaults(),demo:true};
    assign(state);history=[];$('undo').disabled=true;editing=true;choose('move');draw();
  }
  function close(){
    if(!editing)return;
    finishDrag(true);editing=false;commit(snapshot());
  }
  return {open,close,draw,remove,cancel(){finishDrag(true)},get dragging(){return !!drag}};
}
globalThis.CityStreet=Object.freeze({attach});
})();
