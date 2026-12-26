/* Daily loadout and independent tuning cards. All interactions use the same
   catalog and file resolver as the project tree. No separate simulation state. */
(() => {
'use strict';
const $=id=>document.getElementById(id),A=BodyAssembly;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(text,fn,cls,title)=>{
  const b=el('button',text,cls);b.type='button';b.onclick=fn;
  if(title){b.title=title;b.setAttribute('aria-label',title)}
  return b;
};
const name=(cat,k)=>cat.families[k]?.name||'空';
const keys=['←','↓','→'];
const amount=n=>n>0&&n<.01?'＜1%':(Math.round(n*1000)/10)+'%';
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
function optionGroup(select,text,options){
  if(!options.length)return;
  const group=el('optgroup');group.label=text;
  for(const [id,label,disabled] of options){
    const opt=new Option(label,id);opt.disabled=!!disabled;group.append(opt);
  }
  select.append(group);
}
function applyGroup(cat,kit,slots){
  const groups={...kit.groups},base=cat.defaults();
  for(const k of slots)if(k)groups[k]=base.groups[k];
  const active=cat.compatible({slots});
  return cat.normalize({...kit,slots,groups,disabledRoutes:(kit.disabledRoutes||[]).filter(id=>!active.includes(id))});
}
function attach({state,files,mounted,entries,bind,change,openTune,restore,remove,save}){
  let picks=[],lastTune=false,scrollNext=false,noteTimer;
  const editors=new Map(),activeKeys=new Map(),activeRoutes=new Map();
  const context=()=>{
    const s=state(),g=s.preview;
    return g?{...s,catalog:g.catalog,kit:g.kit,practice:g.practice}:s;
  };
  function note(message,error=false){
    const node=$('rackNote');node.textContent=message;node.hidden=false;
    node.classList.toggle('warning',error);clearTimeout(noteTimer);
    noteTimer=setTimeout(()=>node.hidden=true,5500);
  }
  const respond=fn=>async e=>{
    try{await fn(e)}catch(err){render();note(err.message,true)}
  };
  function choiceList(cat,rows,locked){
    const choices=[];
    for(const id of cat.ids){
      const f=cat.families[id];
      choices.push([id,f.name+(f.kind==='element'?' · 元素':''),false]);
    }
    const incoming=rows.map((r,i)=>['file:'+i,r.data.name+(r.draft?' · 试做':'')+
      (cat.ids.includes(r.data.id)?' · 替换版本':' · 载入'),locked]);
    return {choices,incoming};
  }
  function presets(s,rows){
    const {catalog:cat,kit}=s,select=$('presetKit');
    const list=[{title:'基础体术',slots:['dash','attack','jump']},{title:'火系双连（测试）',slots:['dash','attack','fire']}];
    function append(data,file){
      const seen=new Set();
      const routes=data.routes.length?data.routes:[{path:[data.id]}];
      for(const r of routes){
        const slots=A.bindings(r),signature=slots.slice().sort().join('/');
        if(seen.has(signature))continue;
        seen.add(signature);
        const title=r.move?data.name+' · '+data.moves.find(m=>m.id===r.move).name:data.name;
        list.push({title:title+(file?.draft?' · 试做':''),slots,file});
      }
    }
    if(!s.preview)for(const row of mounted())append(row.data,null);
    const local=list.length;
    if(!s.preview)for(const row of rows)append(row.data,row);
    const base=cat.defaults(),unchanged=kit.slots.every(k=>!k||A.canonical(kit.groups[k])===A.canonical(base.groups[k]));
    const current=list.findIndex(g=>!g.file&&same(g.slots,kit.slots)&&unchanged&&
      cat.compatible(kit).every(k=>!kit.disabledRoutes?.includes(k)));
    const origin=list.find(g=>!g.file&&same(g.slots,kit.slots));
    const custom=kit.slots.every(k=>!k)?'三个按键均为空':origin?origin.title+' · 已调整':'自定义配招';
    select.replaceChildren();
    if(current===-1){
      const label=new Option(s.preview?'回放中的装配':custom,'');
      label.disabled=true;select.append(label);
    }
    const options=list.map((g,i)=>[String(i),g.title,!!g.file&&(s.locked||s.scratch)]);
    optionGroup(select,'内置技能组',options.slice(0,2));
    optionGroup(select,'已载入技能组',options.slice(2,local));
    optionGroup(select,'从工程载入并装配',options.slice(local));
    const pins=entries();
    optionGroup(select,'我的寄存',pins.map((p,i)=>['saved:'+i,p.label,s.locked||s.scratch]));
    optionGroup(select,'清空',[['empty','全部留空']]);
    select.value=current===-1?'':String(current);
    select.disabled=s.reading;
    select.onchange=respond(async()=>{
      const key=select.value;
      if(key.startsWith('saved:')){
        const item=pins[Number(key.slice(6))];await restore(item);note('已取回 '+item.label);return;
      }
      if(key==='empty'){change(cat.normalize({...kit,slots:[null,null,null]}));return}
      const item=list[Number(key)];
      bind(item.file,(c,k)=>applyGroup(c,k,item.slots));
      note(item.title+' · '+item.slots.map(k=>name(context().catalog,k)).join(' / '));
    });
  }
  function editOne(k){
    picks=[k];scrollNext=false;openTune();
  }
  function slots(s,rows){
    const {catalog:cat,kit}=s,box=$('bindings');
    const {choices,incoming}=choiceList(cat,rows,s.locked||s.scratch);
    activeKeys.clear();box.replaceChildren();
    kit.slots.forEach((k,i)=>{
      const n=i+1,card=el('div',null,'binding'+(k?'':' vacant')),top=el('div',null,'bindingTop');
      const key=el('span',n,'bindKey');key.append(el('small',keys[i]));
      const select=el('select');select.id='slot'+n;select.disabled=s.reading;
      select.setAttribute('aria-label','第 '+n+' 键 · 更换技能');
      select.append(new Option('空 · 不出招',''));
      optionGroup(select,'已载入',choices.map(([id,title])=>[id,title+(id!==k&&kit.slots.includes(id)?' · 与 '+(kit.slots.indexOf(id)+1)+' 换位':'')]));
      optionGroup(select,'从工程直接载入',incoming);
      select.value=k||'';
      select.onchange=respond(()=>{
        const val=select.value,file=val.startsWith('file:')?rows[Number(val.slice(5))]:null;
        const target=file?file.data.id:val||null;
        bind(file,(c,cfg)=>c.equip(cfg,n,target));
        if(file)note('已载入 '+file.data.name+' · 第 '+n+' 键');
      });
      const empty=button('×',()=>change(cat.equip(kit,n,null)),'clearSlot','清空第 '+n+' 键');
      empty.disabled=!k||s.reading;
      top.append(key,select,empty);card.append(top);
      const pool=el('div',null,'poolChips');
      if(!k)pool.append(el('span','无动作','nothing'));
      else{
        const f=cat.families[k],g=kit.groups[k],odds=cat.chances(kit,k);
        f.moves.forEach(([id],j)=>{
          if(!g.weights[id])return;
          const chip=button(cat.moves[id].name,()=>editOne(k),'actionChip','调试 '+f.name+' · '+cat.moves[id].name);
          chip.disabled=s.reading;
          chip.append(el('span',g.mode==='cycle'?'轮流':amount(odds[j])));pool.append(chip);
        });
      }
      card.append(pool);box.append(card);activeKeys.set(n,card);
    });
  }
  function switchFor(parent,s,id){
    const {catalog:cat,kit,practice}=s,r=cat.routes[id],title=cat.moves[r.move].name;
    const enabled=practice.combos&&!kit.disabledRoutes?.includes(id);
    const b=button(null,()=>change(cat.setRoute(context().kit,id,!enabled)),'comboSwitch',title);
    b.setAttribute('role','switch');b.setAttribute('aria-checked',String(enabled));
    b.disabled=s.reading||!practice.combos;
    b.dataset.route=id;
    b.append(el('b',cat.buttons(kit,id)),el('span',title),el('i',null,'switchTrack'));
    parent.append(b);activeRoutes.set(id,b);
  }
  function routes(s){
    const {catalog:cat,kit,practice}=s,box=$('comboOptions');
    const matching=cat.compatible(kit),count=practice.combos?cat.available(kit).length:0;
    box.replaceChildren();
    $('routeCount').textContent=count+' / '+matching.length+' 开启';
    if(!matching.length)box.append(el('span','当前配招没有连招','nothing'));
    if(matching.length&&!practice.combos){
      const b=button('连招总开关已关 · 点击开启',()=>$('demo').click(),'enableAll');
      b.disabled=s.locked;box.append(b);
    }
    for(const id of matching)switchFor(box,s,id);
  }
  function installed(s){
    const box=$('installed');box.replaceChildren();
    const ids=s.catalog.ids.filter(k=>!BodyKit.ids.includes(k));
    $('installedCount').textContent=ids.length+' 项';
    if(!ids.length)box.append(el('span',files().some(r=>!r.asset&&!r.error)?'暂无 · 可从预设或按键直接载入':'暂无扩展 · 可在技能工程中导入','nothing'));
    for(const id of ids){
      const pos=s.kit.slots.indexOf(id),r=mounted().find(r=>r.data.id===id);
      const b=button(name(s.catalog,id)+' · '+(pos<0?'备用':'键 '+(pos+1)),respond(()=>{
        remove(r);note('已卸下 '+name(s.catalog,id)+'，文件保留');
      }),'installedSkill','卸下 '+name(s.catalog,id));
      if(!r||s.locked||s.scratch)b.disabled=true;else b.append(el('span',' ×'));
      box.append(b);
    }
  }
  function refreshValues(){
    const {catalog:cat,kit}=context();
    for(const b of $('tuneKeys').querySelectorAll('button[data-family]')){
      const k=b.dataset.family;
      b.querySelector('small').textContent=cat.families[k].moves.filter(([id])=>kit.groups[k].weights[id]>0)
        .map(([id])=>cat.moves[id].name).join(' / ');
    }
    for(const [k,controls] of editors){
      const g=kit.groups[k],odds=cat.chances(kit,k);
      controls.forEach(({range,output,solo,id,line},i)=>{
        const on=g.weights[id]>0,cycle=g.mode==='cycle',only=odds[i]===1;
        range.value=Math.round(odds[i]*100);
        output.textContent=cycle?(on?'轮流':'停用'):amount(odds[i]);
        range.setAttribute('aria-valuetext',output.textContent);
        line.classList.toggle('inactive',!on);solo.textContent=only?'已固定':'独用';
        solo.disabled=context().reading||only;
      });
    }
  }
  function cardFor(key,s){
    const {catalog:cat,kit}=s,g=kit.groups[key],family=cat.families[key],pos=kit.slots.indexOf(key);
    const card=el('section',null,'tuneCard'),head=el('div',null,'rackHeading');
    head.append(el('span',pos<0?'备':pos+1,'bindKey'),el('strong',family.name),el('div',null,'push'),
      button('×',()=>toggle(key),'clearSlot','收起'+family.name+'调试'));
    card.append(head);card.dataset.family=key;
    if(family.moves.length===1){
      card.append(el('p',cat.moves[family.moves[0][0]].name+' · 单招固定 100%','fixedMove'));
    }else{
      const modes=el('div',null,'modeButtons'),controls=[];
      editors.set(key,controls);
      function command(label,fn,on=false){
        const b=button(label,fn,on?'on':'');b.disabled=s.reading;modes.append(b);
      }
      const patch=fields=>change(cat.change(context().kit,key,fields));
      command('按概率',()=>patch({mode:'weighted'}),g.mode==='weighted');
      command('轮流',()=>patch({mode:'cycle'}),g.mode==='cycle');
      command('均分',()=>patch({mode:'weighted',weights:Object.fromEntries(family.moves.map(([id])=>[id,1]))}));
      command('恢复',()=>patch(cat.defaults().groups[key]));
      card.append(modes);
      for(const [id] of family.moves){
        const line=el('div',null,'chanceLine'),label=el('label',cat.moves[id].name),range=el('input'),output=el('output');
        range.type='range';range.min=0;range.max=100;range.step=1;range.id='weight-'+id;label.htmlFor=range.id;
        range.disabled=s.reading||g.mode==='cycle';
        let anchor=null;
        range.onpointerdown=()=>{anchor=context().kit.groups[key].weights};
        range.oninput=()=>{
          const current=context().kit;
          anchor??=current.groups[key].weights;
          change(cat.percent(current,key,id,Number(range.value),anchor),true);
        };
        range.onchange=range.onpointercancel=range.onblur=()=>{anchor=null};
        range.onpointerup=()=>{anchor=null;$('board').focus({preventScroll:true})};
        const solo=button('独用',()=>change(cat.percent(context().kit,key,id,100)),'solo','只使用'+label.textContent);
        line.append(label,range,output,solo);card.append(line);
        controls.push({id,line,range,output,solo});
      }
    }
    const combos=cat.compatible(kit).filter(id=>cat.routes[id].path.at(-1)===key);
    if(combos.length){
      const group=el('div',null,'finishList');group.append(el('small','由这个按键收尾'));
      for(const id of combos)switchFor(group,s,id);
      card.append(group);
    }
    return card;
  }
  function toggle(key){
    const i=picks.indexOf(key);
    if(i<0){picks.push(key);scrollNext=true}else picks.splice(i,1);
    render();
  }
  function tuning(s){
    const {catalog:cat,kit}=s,box=$('tuneKeys'),cards=$('tuneCards');
    const reserve=cat.ids.filter(id=>!BodyKit.ids.includes(id)&&!kit.slots.includes(id));
    const candidates=[...kit.slots,...reserve];
    picks=picks.filter(k=>candidates.includes(k));
    if(!lastTune&&!picks.length){
      const first=candidates.find(k=>k&&cat.families[k].moves.length>1)||candidates.find(Boolean);
      if(first)picks=[first];
    }
    box.replaceChildren();cards.replaceChildren();
    candidates.forEach((k,i)=>{
      const b=button('',()=>toggle(k),'pickTune');
      b.disabled=!k;
      b.append(el('b',i<3?i+1:'备'),el('strong',name(cat,k)));
      if(k){
        const ids=cat.families[k].moves.filter(([id])=>kit.groups[k].weights[id]);
        b.append(el('small',ids.map(([id])=>cat.moves[id].name).join(' / ')));
        b.setAttribute('aria-pressed',String(picks.includes(k)));b.dataset.family=k;
      }else b.append(el('small','无动作'));
      box.append(b);
    });
    if(!picks.length)cards.append(el('p',candidates.some(Boolean)?'点亮场地下方的按键，在这里同时调试。':'当前没有动作，请回到技能装配选择技能。','nothing'));
    for(const key of picks)cards.append(cardFor(key,s));
    refreshValues();
    if(scrollNext){
      scrollNext=false;
      const rail=$('tuner'),last=cards.lastElementChild;
      if(last&&rail.scrollHeight>rail.clientHeight){
        const extra=last.getBoundingClientRect().bottom-rail.getBoundingClientRect().bottom;
        if(extra>0)rail.scrollTop+=extra+3;
      }
    }
  }
  function render(){
    const s=context();
    editors.clear();activeKeys.clear();activeRoutes.clear();
    $('loadout').hidden=s.tuning;$('tuner').hidden=!s.tuning;
    $('rackTitle').textContent=s.tuning?'调手感':'技能装配';
    $('toggleTune').textContent=s.tuning?'返回装配':'调整动作概率';
    $('toggleTune').disabled=s.reading;
    $('saveKit').disabled=s.locked||s.scratch;
    $('occupied').textContent=s.preview?'回放 · 只读':s.kit.slots.filter(Boolean).length+' / 3 已装备';
    if(s.tuning)tuning(s);
    else{
      const rows=files().filter(r=>!r.error&&!r.asset&&
        !mounted().some(old=>old.path===r.path&&old.key===r.key));
      presets(s,rows);slots(s,rows);routes(s);installed(s);
    }
    if(lastTune!==s.tuning)$(s.tuning?'tuner':'loadout').scrollTop=0;
    lastTune=s.tuning;
  }
  function signal(g){
    for(const e of g.events)if(e.type==='start'){
      const item=e.route?activeRoutes.get(e.route):activeKeys.get(e.slot);
      item?.animate?.([{backgroundColor:'#2f6157'},{}],{duration:400});
    }
  }
  $('toggleTune').onclick=openTune;
  $('saveKit').onclick=respond(async()=>{
    const s=state(),label=s.kit.slots.map(k=>name(s.catalog,k)).join(' / ')+' · '+new Date().toLocaleTimeString('zh-CN',{hour12:false});
    await save(label);note('已寄存这套手感，可从整套预设取回');
  });
  return {render,refreshValues,signal};
}
globalThis.SkillRack=Object.freeze({attach});
})();
