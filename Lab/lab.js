(() => {
'use strict';
const $=id=>document.getElementById(id),board=$('board'),ctx=board.getContext('2d',{alpha:false});
const sim=CitySim, layout=CityLayout, {clamp}=sim;
const keys=['ArrowLeft','ArrowDown','ArrowRight'],glyphs=['←','↓','→'];
const alias=k=>/^(Digit|Numpad)[123]$/.test(k)?keys[Number(k.slice(-1))-1]:k;
const hotkeys=new Map(Array.from(document.querySelectorAll('[data-key]'),el=>[el.dataset.key,el]));
const stateKey='zw.city-lab.block-07';
const ground=document.createElement('canvas');
ground.width=Stage.width;ground.height=Stage.height;
Stage.paint(ground.getContext('2d'));
ctx.imageSmoothingEnabled=false;
if(window.self===window.top)document.body.classList.add('standalone');
let settings=sim.defaults(),map=layout.original(),w,paused=false,editing=false,tool='move',drag=null,selected=null,records;
let stamp=0,acc=0,frameCount=0,statTime=0,led='',timer,events=[],marks=[],sparks=[],ghosts=[],history=[],audio=null,serial=0;
const beats=[5,25]; // 42 and 208 ms after arming, in unscaled input time
const pulses=new Set();
const keyboard=new Set(),fingers=new Map(),tags=new Map();
const pressed=k=>Array.from(keyboard).some(code=>alias(code)===k)||Array.from(fingers.values()).includes(k);
const axes=()=>({x:Number(pressed('KeyD'))-Number(pressed('KeyA')),y:Number(pressed('KeyS'))-Number(pressed('KeyW'))});
const snapshot=()=>layout.pack(map,settings,$('demo').checked);
function tell(s){$('msg').textContent=s;$('msg').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('msg').hidden=true,3500);}
function store(){
  try{localStorage.setItem(stateKey,snapshot());$('rec').textContent='本机已保存';$('rec').className='';}
  catch{$('rec').textContent='当前会话';$('rec').className='warn';}
}
function assign(state){map=state.map;settings=state.settings;$('demo').checked=state.demo;}
try{const data=localStorage.getItem(stateKey);if(data)assign(layout.unpack(data));$('rec').textContent='本机保存';}
catch{tell('使用默认街区。可在编辑页导出配置。');$('rec').textContent='当前会话';}
function remember(raw){
  if(raw===snapshot())return;
  history.push(raw);if(history.length>30)history.shift();
  $('undo').disabled=false;store();
}
function clearInput(){
  stopPulse();
  keyboard.clear();fingers.clear();events.length=0;tags.clear();
  for(const btn of hotkeys.values())btn.classList.remove('held','pressed');
  if(w)sim.resetInputs(w);acc=0;stamp=0;
}
function respawn(){
  clearInput();w=sim.create(map,settings);w.demo=$('demo').checked;
  ghosts=[];marks=[];sparks=[];led='';$('trail').replaceChildren();
  syncControls();
}
function focus(){board.focus({preventScroll:true});}
function refreshMode(){
  $('lab').classList.toggle('frozen',editing||paused);
  $('field').classList.toggle('edit',editing);
  $('live').textContent=editing?'编辑中':paused?'已暂停':'运行中';
  $('mode').textContent=editing?'编辑街区  ·  拖放物件':paused?'暂停  ·  空格继续':'';
  $('pause').disabled=editing;
  $('pause').innerHTML=paused?'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M7 4v16l13-8z"/></svg>':'<svg viewBox="0 0 24 24"><path stroke-width="4" d="M8 5v14M16 5v14"/></svg>';
  $('pause').setAttribute('aria-pressed',String(paused));
  document.body.classList.toggle('expanded',editing||!$('feel').hidden||!$('records').hidden);
}
function pause(){
  if(editing)return;
  records?.stop('暂停');
  clearInput();paused=!paused;refreshMode();focus();
}
function press(k){
  if(paused||editing)return;
  const el=hotkeys.get(k);el.classList.add('held','pressed');tags.set(k,performance.now()+105);
  const id=Number(settings.slots[keys.indexOf(k)]);
  if(id&&events.length<8)events.push({id,...axes()});
}
function lift(k){if(!pressed(k))hotkeys.get(k)?.classList.remove('held');}
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.code==='F8'){e.preventDefault();if(!e.repeat)records?.toggle();return;}
  if(e.target?.id==='label'||e.target?.id==='chooser'){
    if(e.code==='Escape')focus();
    return;
  }
  if(e.code==='Escape'){
    if(drag){finishDrag(true);return;}
    if(editing||!$('feel').hidden||!$('records').hidden)panel('none');
    else if(paused)pause();
    return;
  }
  if(editing){
    if(e.code==='Delete'||e.code==='Backspace'){e.preventDefault();remove();}
    return;
  }
  if(e.code==='Space'||e.code==='KeyR'){
    e.preventDefault();if(e.repeat)return;
    if(e.code==='Space')pause();else restart();
    return;
  }
  const key=alias(e.code);if(!hotkeys.has(key))return;
  e.preventDefault();
  if(e.repeat||keyboard.has(e.code)||paused)return;
  advance(performance.now());keyboard.add(e.code);press(key);
});
window.addEventListener('keyup',e=>{
  if(keyboard.has(e.code))advance(performance.now());
  keyboard.delete(e.code);lift(alias(e.code));
  if(hotkeys.has(alias(e.code))&&!editing)e.preventDefault();
});
for(const [key,el] of hotkeys){
  el.addEventListener('pointerdown',e=>{
    if(editing||paused||e.button!==0)return;
    e.preventDefault();focus();advance(performance.now());el.setPointerCapture(e.pointerId);fingers.set(e.pointerId,key);press(key);
  });
  const up=e=>{advance(performance.now());fingers.delete(e.pointerId);lift(key)};
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=up;
  el.onclick=e=>{if(e.detail===0){press(key);lift(key);}};
}
function leave(){
  records?.stop('窗口失焦');clearInput();finishDrag(true);
}
window.addEventListener('blur',leave);
window.addEventListener('pagehide',leave);
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
function restart(){records?.stop('复位');finishDrag(true);respawn();paused=false;refreshMode();focus();}
$('pause').onclick=pause;$('restart').onclick=restart;
$('audio').onclick=()=>{
  try{
    audio=audio||new AudioContext();audio.resume();
    const b=$('audio');b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
    if(b.getAttribute('aria-pressed')==='false')stopPulse();
    else sound(370,.06,.05);
  }catch{tell('当前环境未开放音频');}
  focus();
};
function sound(freq,duration,volume){
  if(!audio||$('audio').getAttribute('aria-pressed')!=='true')return;
  const o=audio.createOscillator(),amp=audio.createGain(),t=audio.currentTime;
  o.type='triangle';o.frequency.setValueAtTime(freq,t);
  o.frequency.exponentialRampToValueAtTime(freq*.18,t+duration);
  amp.gain.setValueAtTime(volume,t);amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(amp).connect(audio.destination);o.start(t);o.stop(t+duration+.01);
}
function stopPulse(){
  if(!audio||!pulses.size)return;
  for(const amp of pulses){
    amp.gain.cancelScheduledValues(audio.currentTime);
    amp.gain.setTargetAtTime(0,audio.currentTime,.006);
  }
  pulses.clear();
}
function heartbeat(){
  if(!sim.focusing(w)){
    stopPulse();return;
  }
  const beat=beats.indexOf(w.clock-w.last);
  if(beat<0||!audio||$('audio').getAttribute('aria-pressed')!=='true')return;
  const t=audio.currentTime;
  // A low fundamental with an audible upper partial on small speakers.
  for(const [frequency,volume] of [[122,.36],[244,.105]]){
    const osc=audio.createOscillator(),amp=audio.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(frequency*(beat ? .91 : 1),t);
    osc.frequency.exponentialRampToValueAtTime(frequency*.47,t+.108);
    amp.gain.setValueAtTime(.0001,t);
    amp.gain.exponentialRampToValueAtTime(volume*(beat ? .72 : 1),t+.009);
    amp.gain.exponentialRampToValueAtTime(.0001,t+.16);
    osc.connect(amp).connect(audio.destination);
    pulses.add(amp);osc.onended=()=>pulses.delete(amp);
    osc.start(t);osc.stop(t+.17);
  }
}
function sliders(){
  const box=$('sliders');box.replaceChildren();
  for(const [key,[name,min,max,step,,unit]] of Object.entries(sim.tune)){
    const row=document.createElement('div'),label=document.createElement('label'),v=document.createElement('b'),s=document.createElement('input');
    const format=value=>key==='focus'?(value/100).toFixed(2)+'×':value+unit;
    label.textContent=name;v.textContent=format(settings[key]);label.append(v);label.htmlFor='t-'+key;
    Object.assign(s,{type:'range',id:label.htmlFor,min,max,step,value:settings[key]});
    s.oninput=()=>{settings[key]=Number(s.value);v.textContent=format(s.value)};
    s.onchange=()=>{store();focus()};row.append(label,s);box.append(row);
  }
}
function panel(name){
  if(name==='area'||name==='feel')records?.stop('切换设置');
  finishDrag(true);
  const was=editing;editing=name==='area';
  $('feel').hidden=name!=='feel';$('area').hidden=!editing;$('records').hidden=name!=='records';
  for(const [k,v] of [['tuneBtn','feel'],['editBtn','area'],['logBtn','records']]){
    $(k).classList.toggle('on',name===v);$(k).setAttribute('aria-expanded',String(name===v));
  }
  if(editing||was){paused=false;respawn();choose('move');}
  refreshMode();focus();
}
$('logBtn').onclick=()=>panel($('records').hidden?'records':'none');
$('tuneBtn').onclick=()=>panel($('feel').hidden?'feel':'none');
$('editBtn').onclick=()=>panel(editing?'none':'area');
$('run').onclick=()=>panel('none');
$('resetTune').onclick=()=>{Object.assign(settings,sim.defaults());sliders();store();restart()};
function syncControls(){
  for(const k of ['slow','cooldown','formation'])$(k).checked=settings[k];
  keys.forEach((key,i)=>{
    const id=settings.slots[i];
    $('slot'+(i+1)).value=id;
    hotkeys.get(key).querySelector('span').textContent=sim.actions[id-1].name;
  });
}
for(const k of ['slow','cooldown','formation','demo'])$(k).onchange=()=>{
  records?.stop('切换试验设置');
  if(k==='demo'){w.demo=$(k).checked;sim.resetInputs(w);}
  else settings[k]=$(k).checked;
  if(k==='cooldown'&&!settings.cooldown)for(const route of sim.routes)delete w.cooldown[route];
  if(k==='formation')respawn();
  store();focus();
};
keys.forEach((key,i)=>{
  const el=$('slot'+(i+1));
  sim.actions.forEach((a,j)=>el.add(new Option(a.name,j+1)));
  el.onchange=()=>{
    const slots=Array.from(settings.slots),j=slots.indexOf(el.value);
    [slots[i],slots[j]]=[slots[j],slots[i]];
    settings.slots=slots.join('');store();restart();
  };
});
$('tracks').onchange=()=>marks=[];
const editorTools=Array.from(document.querySelectorAll('[data-tool]'));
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
  drag.ok=layout.valid(map);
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
  if(!obj)return;
  board.setPointerCapture(e.pointerId);
  drag={before,obj,pointer:e.pointerId,ox:m.x-obj.x,oy:m.y-obj.y};mouseMove(e);
});
board.onpointermove=mouseMove;
board.onpointerup=e=>{if(e.pointerId===drag?.pointer){mouseMove(e);finishDrag(false);}};
board.onpointercancel=board.onlostpointercapture=e=>{if(e.pointerId===drag?.pointer)finishDrag(true)};
function change(fn){finishDrag(true);const old=snapshot();fn();remember(old);choose('move');respawn();}
function remove(){if(selected)change(()=>map.props=map.props.filter(o=>o!==selected));}
$('remove').onclick=remove;$('empty').onclick=()=>change(()=>map.props=[]);
$('factory').onclick=()=>change(()=>map=layout.original());
$('undo').disabled=true;
$('undo').onclick=()=>{if(!history.length)return;assign(layout.unpack(history.pop()));$('undo').disabled=!history.length;choose('move');sliders();respawn();store()};
$('save').onclick=()=>{
  const el=document.createElement('a'),url=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));
  el.href=url;el.download='city-lab.json';document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
};
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  try{
    if(f.size>64000)throw Error('size');
    const next=layout.unpack(await f.text());
    change(()=>assign(next));sliders();tell('已导入街区与手感参数。');
  }catch{tell('文件无效或存在位置冲突，当前配置已保留。');}
  e.target.value='';
};
function tick(){
  const t=w.tick;
  const input={...axes(),actions:events};
  sim.step(w,input);records.feed(input);events.length=0;
  heartbeat();
  if(t===w.tick)return;
  const p=w.p;
  for(const e of w.events){
    if(e.type==='start'){
      if(e.boost)sound(w.current.kind==='wing'?385:295,.24,.15);
      else sound([0,165,125,200][e.id],.075,.036);
      continue;
    }
    if(e.type==='whirl'){sound(285,.36,.10);continue}
    sound(e.boost?190:130,.17,.21);
    for(let i=0;i<12*e.power;i++){
      const angle=Math.atan2(e.dy,e.dx)+Math.sin(i*97)*1.95;
      const r=.7+((i*47)%23)/12;
      sparks.push({x:e.x-e.dx*7,y:e.y-18-e.dy*7,vx:Math.cos(angle)*r,vy:Math.sin(angle)*r-.78,life:10+i%12});
    }
  }
  for(const s of sparks){s.life--;s.x+=s.vx;s.y+=s.vy;s.vy+=.062;}
  if(sparks.length)sparks=sparks.filter(s=>s.life>0);
  if($('tracks').checked&&w.tick%3===0&&p.speed>0){
    marks.push({x:p.x,y:p.y});if(marks.length>190)marks.shift();
  }
  if((w.current?.kind==='dash'||w.current?.kind==='wing')&&w.current.age<w.current.active&&w.current.age%3===0)ghosts.push({...p,tick:w.tick});
  while(ghosts.length&&ghosts[0].tick<w.tick-15)ghosts.shift();
}
function paint(){
  const c=ctx,p=editing?{...w.p,...map.spawn}:w.p,targets=editing?[{...map.target,flash:0,dx:0,dy:0}]:w.targets;
  const amount=paused||editing?0:w.camera;
  const beat=sim.focusing(w)?beats.reduce((v,n,i)=>{
    const d=w.clock-w.last-n;
    return v+(d<0?0:Math.exp(-d/6)*(i ? .7 : 1));
  },0):0;
  const zoom=1+amount*.04;
  // A point inside the board always stays fixed while all four edges move outward.
  c.save();
  c.setTransform(zoom,0,0,zoom,(1-zoom)*p.x,(1-zoom)*(p.y-17));
  c.drawImage(ground,0,0);
  if(marks.length){
    c.fillStyle='#91f4d4b0';for(const m of marks)c.fillRect(m.x-1,m.y-1,2,2);
  }
  for(const o of map.props)Stage.shadow(c,o);
  Figure.flames(c,w);
  Figure.base(c,p,w.tick);
  for(const g of ghosts){c.globalAlpha=(1-(w.tick-g.tick)/16)*.28;Figure.draw(c,g,null,w.tick,true);}
  c.globalAlpha=1;
  const order=map.props.map(o=>({o,y:o.y+o.h}));
  order.push({o:p,y:p.y},...targets.map(o=>({o,y:o.y})));
  order.sort((a,b)=>a.y-b.y);
  for(const {o} of order){
    if(o===p)Figure.draw(c,p,w.current,w.tick);
    else if(targets.includes(o))Figure.target(c,o);
    else{
      c.globalAlpha=(p.y<o.y+o.h&&p.y>o.y-27&&p.x>o.x-9&&p.x<o.x+o.w+9) ? .58 : 1;
      Stage.drawProp(c,o);c.globalAlpha=1;
    }
  }
  Figure.strike(c,p,w.current);
  for(const s of sparks){
    c.globalAlpha=Math.min(1,s.life*.14);c.strokeStyle=s.life%3?'#ffd785':'#fcfff1';c.lineWidth=1.5;
    c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-2.4*s.vx,s.y-2.4*s.vy);c.stroke();
  }
  c.globalAlpha=1;
  if(editing||$('boxes').checked){
    const b=map.bounds;c.strokeStyle='#75efd6b8';c.lineWidth=1;c.setLineDash([5,4]);c.strokeRect(b.x,b.y,b.w,b.h);
    c.setLineDash([]);
    for(const o of map.props){
      c.fillStyle='#ffac4d2a';c.fillRect(o.x,o.y,o.w,o.h);
      c.strokeStyle=drag?.obj===o&&!drag.ok?'#ff5533':selected===o?'white':'#ffb269';
      c.lineWidth=selected===o?2:1;c.strokeRect(o.x+.5,o.y+.5,o.w-1,o.h-1);
    }
    for(const o of [p,...targets]){
      c.strokeStyle=drag&&!drag.ok?'#ff6350':'#71ffdc';c.beginPath();c.arc(o.x,o.y,o.r,0,Math.PI*2);c.stroke();
    }
    for(const f of w.flames){
      if(f.age>f.life*.84||f.front<=f.tail)continue;
      c.lineWidth=1;c.strokeStyle='#ffbe6c88';c.beginPath();
      for(const side of [1,-1])for(const u of side===1?[f.tail,f.front]:[f.front,f.tail]){
        const v=side*(f.width+u*.07);c.lineTo(f.x+f.fx*u-f.fy*v,f.y+f.fy*u+f.fx*v);
      }
      c.closePath();c.stroke();
    }
    for(const v of w.wings)if(v.age<=v.duration){
      c.lineWidth=1;c.strokeStyle='#b1fff2';c.beginPath();
      let prev=false;
      for(const p of v.nodes){
        if(p)prev?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);
        prev=!!p;
      }
      c.stroke();
    }
    if(!editing&&w.current&&w.current.kind!=='fire'&&w.current.kind!=='wing'){
      const a=w.current,j=Math.atan2(a.fy,a.fx),d=Math.acos(a.dot);
      c.fillStyle=a.age>=a.wind&&a.age<a.wind+a.active?'#ffb35f61':'#79e8ef32';c.beginPath();
      c.moveTo(p.x,p.y);c.arc(p.x,p.y,a.reach,j-d,j+d);c.closePath();c.fill();
    }
  }
  c.restore();
  if(amount){
    c.save();
    c.scale(Stage.width,Stage.height);
    const shadow=c.createRadialGradient(.5,.5,.14,.5,.5,.68);
    shadow.addColorStop(0,'#06152600');shadow.addColorStop(.54,'#08193061');
    shadow.addColorStop(1,'#020714ed');
    c.globalAlpha=amount;c.fillStyle=shadow;c.fillRect(0,0,1,1);
    c.restore();
    if(beat>.005){
      c.save();c.globalAlpha=amount*beat*.56;c.strokeStyle='#aeffff';c.lineWidth=1+beat;
      c.beginPath();c.ellipse(p.x,p.y-1,48-beat*23,25-beat*12,0,0,Math.PI*2);c.stroke();
      c.globalAlpha=amount*beat*.085;c.fillStyle='#9eeeff';c.fillRect(0,0,Stage.width,Stage.height);
      c.restore();
    }
  }
}
function display(id,str){const e=$(id);if(str!==e.textContent)e.textContent=str}
function telemetry(now){
  for(const [k,until] of tags){
    if(now>until){hotkeys.get(k).classList.remove('pressed');tags.delete(k);}
  }
  const p=w.p;
  const slot=id=>settings.slots.indexOf(String(id))+1;
  const list=w.log.filter(e=>w.clock-e.clock<sim.Hz*2.5).map(e=>glyphs[slot(e.id)-1]).join('');
  if(list!==led){
    led=list;$('trail').replaceChildren(...Array.from(led,s=>{const e=document.createElement('span');e.textContent=s;return e}));
  }
  display('speed',Math.round(p.speed)+' px/s');display('hits','命中 '+w.hits);
  display('coords','X '+Math.round(p.x)+'  Y '+Math.round(p.y));
  display('readout',editing?'场地编辑':paused?'已暂停':w.tick-w.infoTick<125&&w.info!=='准备就绪'?w.info:p.speed>2?'移动中':'准备就绪');
  const secs=n=>(Math.ceil(n*10/sim.Hz)/10).toFixed(1)+' 秒';
  const windowTicks=sim.windowTicks(w),left=Math.max(0,windowTicks-(w.clock-w.last));
  const digits=route=>[...route].map(slot).join('');
  const available=sim.routes.filter(k=>!sim.remaining(w,k));
  const route=w.chain?sim.routeOf(w.chain):available[0];
  $('lock').hidden=!w.demo;
  for(const k of sim.routes){
    const cd=sim.remaining(w,k),armed=w.chain===k.slice(0,2);
    $('route'+k).className=cd?'cooling':armed?'armed':'';
    display('route'+k,digits(k)+' '+sim.examples[k].name+' · '+(cd?secs(cd):armed?'已蓄势':'可用'));
  }
  $('clock').dataset.cooling=available.length?'no':'yes';
  let state='ready',message='连招可用',ratio=1,label=route?digits(route):'';
  if(!w.demo){state='wait';message='独立施放 · 连招关闭';label='';}
  else if(w.current?.boost&&w.current.age<w.current.active){
    const wing=w.current.kind==='wing';
    state='fire';label=digits(wing?'213':'123');
    message=wing?'已衔接 · 燕翼冲焰':w.current.age<w.current.delay?'已衔接 · 直喷':'已衔接 · 旋焰横扫';
    ratio=1-w.current.age/w.current.active;
  }else if(w.chain){
    state='primed';
    const id=Number(route[w.chain.length]),next=slot(id);
    const key=glyphs[next-1]+' / '+next;
    message=w.queue[0]?.latched?'已接招 · '+sim.examples[route].name:w.queue.length?'衔接中':
      (w.chain.length===2?'已蓄势 · ':'')+'按 '+key+' '+sim.actions[id-1].name+' · '+(left/sim.Hz).toFixed(2)+' 秒';
    ratio=left/windowTicks;
  }else if(!available.length){
    state='wait';message='两式冷却 · 仅单招';ratio=1-Math.min(...sim.routes.map(k=>sim.remaining(w,k)))/(3*sim.Hz);
  }else if(w.until>w.clock&&w.result&&!w.result.startsWith('已衔接')){
    message=w.result;state=w.result==='独立施放'?'ready':'miss';label='';
  }else if(available.length===2){label='';message='冲刺或横扫起手';}
  display('route',label);display('state',message);
  display('pending',w.queue.length&&!w.queue[0].latched?'待出 '+w.queue.map(q=>slot(q.id)).join(' '):'');
  display('clock',w.scale.toFixed(2)+'× · '+(!w.demo?'单招模式':w.chain.length===2?'已蓄势':settings.cooldown?'可用 '+available.length+' / 2':'无冷却'));
  $('combo').dataset.state=state;$('meter').style.transform='scaleX('+ratio+')';
}
function advance(now){
  if(now<=stamp)return;
  const elapsed=stamp?Math.min(1,(now-stamp)/1000):0;stamp=now;
  if(!paused&&!editing&&!document.hidden){
    acc+=elapsed;
    while(acc>=sim.dt){acc-=sim.dt;tick();}
  }
}
function frame(now){
  advance(now);
  paint();telemetry(now);frameCount++;
  if(now-statTime>600){
    if(statTime)display('fps',Math.round(frameCount*1000/(now-statTime))+' FPS');
    statTime=now;frameCount=0;
  }
  requestAnimationFrame(frame);
}
sliders();respawn();choose('move');refreshMode();paint();telemetry(0);
records=CityRecords.connect({world:()=>w,snapshot,tell,focus,restart,open:()=>panel('records'),
  reuse(data){panel('area');change(()=>assign(data));sliders();tell('已套用配置，可撤销或开始试跑。');}
});
requestAnimationFrame(frame);
})();
