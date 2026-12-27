// Input chooses a whole move. The authored timeline owns its first step,
// contact hold and final recovery, independently of the live street clock.
(() => {
  'use strict';
  const A=globalThis.Arena,D=A.direction;
  const groups=[
    {id:'rising',key:'A',title:'上勾气冲',path:[0,2,1],role:'主创调校 · 暂名',offset:3},
    {id:'falling',key:'B',title:'坠地震击',path:[2,0,1],role:'代理试作',offset:2},
    {id:'drive',key:'C',title:'位移接直拳',path:[0,1],role:'代理试作',offset:0}
  ];
  const orb={id:'orb',title:'掌中孕风'};
  const key='zw.arena.review.v1', notes=new Map();
  const art=id=>A.arts && Object.hasOwn(A.arts,id)?A.arts[id]:undefined;
  const get=id=>art(id) || (id==='orb'?orb:groups.find(g=>g.id===id));
  const patchFor=id=>({slots:['dash','attack','jump'],weights:{rush:100,slide:0,punch:100,kick:0,sweep:0,jump:100},routes:{[id]:true}});
  function stored() {
    try {
      const value=JSON.parse(localStorage.getItem(key));
      if(value && typeof value==='object' && !Array.isArray(value))return value;
    } catch {}
    return {};
  }
  const saved=stored();
  for(const {id} of [...groups,orb,...Object.values(A.arts || {})]){
    const item=saved[id];
    if(Array.isArray(item?.effects) && D.layers(id)){
      // A v1 draft only expressed choices for layers available when saved.
      // Keep those choices, including explicit masks on newer wind studies.
      const wind=(A.wind?.layers?.(id)||[]).map(layer=>layer.id);
      const known=Array.isArray(item.layers)?item.layers:wind.some(k=>item.effects.includes(k))?wind:[];
      const added=(art(id)?D.layers(id).map(l=>l.id):wind).filter(k=>!known.includes(k));
      D.apply(id,{blend:item.blend,effects:[...item.effects,...added]});
    }
    notes.set(id,typeof item?.note==='string'?item.note.slice(0,300):'');
  }
  function rehearsal(id,options) {
    const group=get(id);
    if(!group)return;
    if(A.sequence?.cut)return A.sequence.cut(id,options);
    if(!group.path)return;
    // Older offline bundles can still sample their isolated physical trial.
    const game=A.create({mapId:'city-07',seed:7,config:{...patchFor(id),mode:'free',tier:1,
      focus:group.path.length===3 && options?.focus!==false,guided:true}});
    const s=game.state,frames=[],timeline=[],last=group.path.at(-1);
    for(const t of [...s.targets])game.remove(t.id);
    game.place(s.player.x+98,s.player.y);
    for(const slot of group.path.slice(0,-1))game.press(slot);
    let pressed=false,join=-1,contact=-1,end=Infinity;
    for(let i=0;i<360 && s.tick<end;i++){
      const w=game.offer();
      if(!pressed && w?.keys.includes(last) && w.left<=Math.max(1,w.total-10)){game.press(last);pressed=true;}
      game.step();
      if(s.tick!==frames.at(-1)?.tick){
        const {map,player,targets,tick,fx,shape,action}=s;
        if(action?.routeId===id){
          if(join<0){join=frames.length;end=tick+action.duration+8;}
          if(contact<0 && action.confirmedTargets.length)contact=frames.length;
        }
        frames.push({...structuredClone({player,targets,tick,fx,shape,action}),map});
      }
      timeline.push(frames.length-1);
    }
    if(join<0)return;
    return {frames,timeline,join,contact,config:game.config};
  }
  A.rehearsal=rehearsal;

  // An authored beat describes motion. Only the binding inspector can
  // name its source. Keep timings and the public cut intact for replay.
  const html=value=>String(value??'').replace(/[&<>"']/g,ch=>
    ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  function inputGuide(g,inputs) {
    if(!art(g.id))return {rows:inputs};
    const report=A.artInputs?.inspect?.(g.id);
    const rows=inputs.map((input,i)=>{
      const row=report?.rows?.[i];
      if(!row || row.key!==input.key || !row.label)return {
        ...input,label:'基础待定',status:'invalid',source:'',
        detail:report?'按键与来源未能对应。':'此版本缺少按键来源资料。'
      };
      return {...input,label:row.label,source:row.source,detail:row.detail,status:row.status,kind:row.kind,element:g.element};
    });
    return {rows,status:report?.status??'invalid',issues:report?.issues??[],counts:report?.counts};
  }
  function marker(row) {
    const note=row.status==='pending'?'待补单招':row.status==='invalid'?'基础待定':'';
    return note && note!==row.label?`<small class="rv-input-note">${note}</small>`:'';
  }
  function slotTag(row) {
    if(row.status!=='complete')return marker(row);
    if(row.kind==='body')return '<small class="rv-family">体术</small>';
    if(row.kind==='element')return `<small class="rv-family rv-element">元素 · ${html(A.designs.label(row.element))}</small>`;
    return '';
  }
  function studyType(g) {
    if(g.kind==='single')return g.study.contact<0?'准备单招':'单招';
    return g.parent && g.study.z.every(([,z])=>!z)?'地面连招':'连招';
  }
  function sources(guide) {
    const {rows,status,issues,counts}=guide;
    const note=status==='pending' && !issues.length?'标为「待补单招」的基础技仍是提案，仅供连招排练。':
      status==='invalid'?'按键来源尚未核实，仅供动作排练。':'';
    return `<section class="rv-sources" data-input-status="${status}" aria-label="按键来源">
      <h3>按键来源${counts && status==='complete'?`<small>体术 ${counts.body} · 元素 ${counts.element}</small>`:''}</h3>
      <ol>${rows.map(row=>`<li data-source-key="${row.key}" data-status="${row.status}">
        <kbd>${row.key}</kbd><div><strong>${html(row.label)}</strong>${marker(row)}
          <span class="rv-detail">${html(row.detail)}</span>
          ${row.source?`<code>${row.source.split(' · ').map(part=>`<span>${html(part)}</span>`).join(' · ')}</code>`:''}
        </div></li>`).join('')}</ol>
      ${note?`<p>${note}</p>`:''}
      ${issues.filter(issue=>!rows.some(r=>r.detail===issue)).map(issue=>`<p>${html(issue)}</p>`).join('')}
    </section>`;
  }

  function design(g,guide) {
    if(art(g.id))return `
      <div class="rv-kind"><b>${g.element} ${A.designs.label(g.element)} · K${g.tier}</b> · ${g.title} · ${studyType(g)}</div>
      ${sources(guide)}
      <dl>
        <dt>招式构思</dt><dd>${g.idea}</dd>
        <dt>阶位依据</dt><dd>${g.scale}</dd>
        <dt>动作与姿势</dt><dd>${g.poseNote}</dd>
      </dl>
      <small>这里排练按键提案，街区配装保持不变。草稿只保存在本机。</small>`;
    if(g===orb)return `
      <div class="rv-kind"><b>E-06 风</b> · K3–K4 基础招提案</div>
      <dl>
        <dt>单练掌中孕风</dt><dd>按 2，先在掌心聚风，向前掷出风球。看它离手飞向人偶，撞开后散去。</dd>
        <dt>接入上勾气冲</dt><dd>A 组把这股风留在掌中，拧腰带起旋流，随起跳的一记上勾拳向上释放。</dd>
      </dl>
      <p class="rv-question">风球离手后，能看清它飞过的距离和撞上人偶的一刻吗？</p>`;
    const meta=A.designs.describe(A.routeById(g.id)),b=meta.brief;
    return `
      <div class="rv-kind"><b>${meta.axis.join('＋')} ${meta.names.join('＋')}</b> · ${b.family} · ${g.role}</div>
      <div class="rv-class">配装提案　${meta.proposal.join(' → ')}</div>
      <dl>
        <dt>想解决什么</dt><dd>${b.situation}</dd>
        <dt>构思 · ${b.shape}</dt><dd>${b.idea}</dd>
        <dt>为什么单独做</dt><dd>${b.distinction}</dd>
        <dt>结构 K${b.structureTier} · 全开观感约 K${b.visualTier}</dt><dd>${b.scale}</dd>
        <dt>配色与粒子</dt><dd>${b.misread}</dd>
      </dl>
      <p class="rv-question">${b.question}</p>
      <small>排练使用独立人偶，不改变街区配装和解锁条件。</small>`;
  }

  // Physical keys and their gates belong only to the optional street trial.
  function streetTrial(ui,g,button,reason,outcomeId){
    const patch=patchFor(g.id),gate=A.gate(ui.previewKit(patch),g.id);
    const blocked=ui.watching?'回放中':ui.game.config.tier<1?'需 K1 以上':
      g.id!=='drive' && ui.game.config.mode!=='free'?'需创造模式':!gate.ok?gate.reasons[0]:'';
    button.disabled=!!blocked;
    reason.textContent=blocked;
    button.onclick=()=>{
      if(!blocked)ui.tryKit(patch,g.title,{routeId:g.id,path:g.path.map(k=>patch.slots[k]),outcomeId});
    };
  }

  function soloBeats(id,cut,peak) {
    if(art(id))return Object.fromEntries(D.layers(id).map(layer=>[layer.id,layer.at]));
    const {frames,contact,join}=cut;
    // Let the dust spread clear of the feet. A and C overlap several
    // puffs, while B has a single launch puff. Legacy cuts keep cue onset.
    const cue=(type,age)=>frames.findIndex(f=>f.fx.some(x=>x.type===type && (!f.sequence || x.age>=age)));
    const dust=cue('dust',id==='falling'?10:13);
    return {
      trail:dust<0?frames.findIndex(f=>f.action?.outcomeId==='rush' && f.action.age===12):dust,
      land:cue('land',12),impact:contact,camera:contact,echo:contact>=0?contact-2:join+4,
      ...(id==='drive'?{sparks:contact+7,light:contact+4}:{}),
      'punch-wake':contact+2,'punch-pressure':contact-3,'punch-cone':contact+3,
      'punch-impact':contact+5,'punch-settle':peak+6,'dive-shear':contact-6,'dive-crown':contact+1,
      'dive-dust':peak+7,'dive-rubble':peak+5,...A.wind?.beats?.(id)
    };
  }

  // The cue buttons form an untimed input buffer. When it fills we always
  // start at timeline[0]. The input beats only highlight the matching keys.
  function transport(root,cut,initial,draw,inputs,move,follow) {
    const $=selector=>root.querySelector(selector);
    const {beats=[],join,contact}=cut;
    const slider=$('.rv-time'),phase=$('.rv-phase'),counter=$('.rv-frame'),jump=$('[data-jump]');
    const play=$('[data-play]'),rate=$('[data-speed]'),prev=$('[data-prev]'),next=$('[data-next]');
    const keys=[...root.querySelectorAll('[data-input]')],hint=$('.rv-hint'),reset=$('[data-reset]');
    const world=$('.rv-world'), speeds=[1,.5,.25],last=cut.frames.length-1;
    let frame=initial,cursor=0,stamp=null,raf=0,paused=false,comparing=false,step=0,speed=0;
    let highlighted=-1, continuation;
    const locked=()=>!!raf || paused;
    function highlight(){
      const active=locked()?inputs.findLastIndex(i=>i.at<=frame):-1;
      if(active>=0 && highlighted===active)return;
      highlighted=active;
      keys.forEach((el,i)=>{
        el.setAttribute('aria-pressed',i<step);
        el.dataset.state=locked()?(i===active?'current':''):(i===step?'next':'');
      });
    }
    function instructions(message){
      if(!keys.length)return;
      reset.hidden=!step;
      for(const el of keys)el.disabled=locked();
      hint.textContent=message || (paused?'已暂停，点「继续」接着看':raf?move+'播放中，收招后可再练':
        step?`下一步按 ${inputs[step].key} ${inputs[step].label}，不用抢拍`:
        keys.length===1?`按 ${inputs[0].key} 或点下方按钮排练`:
        `依次按 ${inputs.map(i=>i.key).join(' → ')}，也可点下方按钮`);
      highlight();
    }
    function paint(){
      let state=cut.frames[frame];
      if(continuation){
        const q=state.sequence;
        state={...state,sequence:{...q,worldTick:q.worldTick+continuation.world,
          lightTick:q.t+continuation.held}};
      }
      draw(state,comparing,cut.config);
      const rate=state.sequence?.worldRate ?? 1;
      world.hidden=rate>=.995;
      if(!world.hidden)world.textContent='周围速度 '+Math.round(rate*100)+'%';
      slider.value=frame;
      phase.textContent=state.sequence?.phase ?? (frame===initial?'爆发':frame===contact?'命中':
        frame===join?'衔接':frame<join?'起势':frame<initial?'蓄势':'收势');
      counter.textContent='F '+String(frame).padStart(3,'0')+' / '+last;
      prev.disabled=!frame;
      next.disabled=frame===last;
      if(jump){
        const beat=beats.findLastIndex(b=>b.at<=frame);
        if(jump.selectedIndex!==beat)jump.selectedIndex=beat;
      }
      if(locked())highlight();
    }
    function stop(){
      cancelAnimationFrame(raf);
      raf=0;stamp=null;
    }
    function idle(message){
      stop();paused=false;step=0;
      play.textContent=frame===last?'再播一次':'播放'+move;
      instructions(message);
    }
    function seek(n){
      continuation=null;
      frame=Math.max(0,Math.min(n,last));
      idle();paint();
    }
    function animate(now){
      if(!root.isConnected || !slider.isConnected){stop();return;}
      if(stamp!==null && !comparing)cursor+=Math.min(80,now-stamp)*A.Hz*speeds[speed]/1000;
      stamp=now;
      if(cursor>=cut.timeline.length){
        frame=last;
        idle(follow?(follow.hint??`持刀待发，按 ${follow.key} 接斩击`):keys.length?`已收招，按 ${inputs[0].key} 再练`:'');
        paint();return;
      }
      const sample=cut.timeline[Math.floor(cursor)];
      if(frame!==sample){frame=sample;paint();}
      raf=requestAnimationFrame(animate);
    }
    function start(from=0,pace=speed,prior){
      if(!paused){
        cursor=Math.max(0,cut.timeline.indexOf(from));frame=cut.timeline[cursor];
        continuation=prior && {world:prior.worldTick-cut.frames[frame].sequence.worldTick,held:prior.t-frame};
        speed=pace;rate.textContent=speeds[speed]+'×';
      }
      paused=false;step=0;stamp=null;
      raf=requestAnimationFrame(animate);
      play.textContent='暂停';
      instructions();paint();
      // A linked cut or keyboard replay can be started below the stage.
      $('.rv-stage')?.scrollIntoView?.({block:'nearest'});
    }
    function input(key){
      // An armed single can spend the held weapon without replaying its
      // formation. During the common opener continue at the current tick.
      if(follow && key===follow.key){follow.play(Math.min(frame,follow.at),speed,cut.frames[frame].sequence);return;}
      if(locked() || !keys.length)return;
      const expected=inputs[step];
      if(+expected.key!==key){
        instructions(`请${step?'接着':'先'}按 ${expected.key} ${expected.label}`);
        return;
      }
      if(++step===keys.length){start();return;}
      if(step===1){frame=0;paint();}
      instructions();
    }
    function keydown(e){
      if(!root.isConnected || e.defaultPrevented || e.isComposing || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)return;
      if(e.target.matches?.('textarea,[contenteditable=true],input:not([type=range])'))return;
      const arrow={ArrowLeft:1,ArrowDown:2,ArrowRight:3}[e.code];
      if(arrow && e.target.matches?.('input,select'))return;
      const n=arrow || Number(/^(?:Digit|Numpad)([123])$/.exec(e.code)?.[1] ?? e.key);
      if(![1,2,3].includes(n))return;
      e.preventDefault();
      if(!e.repeat)input(n);
    }
    if(keys.length){
      window.addEventListener('keydown',keydown);
      if(follow)$('[data-follow]').onclick=()=>input(follow.key);
      keys.forEach(el=>el.onclick=()=>input(+el.dataset.input));
      reset.onclick=()=>seek(0);
    }
    play.onclick=()=>{
      if(!raf){start();return;}
      stop();paused=true;play.textContent='继续';instructions();
    };
    rate.onclick=()=>{
      speed=(speed+1)%speeds.length;
      rate.textContent=speeds[speed]+'×';
      stamp=null;
    };
    slider.oninput=()=>seek(+slider.value);
    prev.onclick=()=>seek(frame-1);
    next.onclick=()=>seek(frame+1);
    $('[data-peak]').onclick=()=>seek(initial);
    if(jump)jump.onchange=()=>seek(+jump.value);
    if($('[data-join]'))$('[data-join]').onclick=()=>seek(join);
    if($('[data-hit]'))$('[data-hit]').onclick=()=>seek(contact);
    const compare=$('[data-compare]');
    function contrast(on){
      if(comparing===on)return;
      comparing=on;compare.setAttribute('aria-pressed',on);stamp=null;paint();
    }
    compare.onpointerdown=e=>{compare.setPointerCapture(e.pointerId);contrast(true);};
    compare.onlostpointercapture=compare.onblur=()=>contrast(false);
    compare.onkeydown=e=>{if(e.key===' ' || e.key==='Enter'){e.preventDefault();contrast(true);}};
    compare.onkeyup=e=>{if(e.key===' ' || e.key==='Enter')contrast(false);};
    instructions();
    // A decision can change playback length while the current pose stays
    // fixed. A scrubbed or idle review already addresses the pose directly.
    function resample(next){
      if(locked() && cut.timeline.length!==next.timeline.length)
        cursor=A.sequence.remapCursor(cut,next,cursor);
      cut=next;stamp=null;paint();
    }
    return {start,seek,paint,resample,get frame(){return frame;},destroy(){
      stop();window.removeEventListener('keydown',keydown);
    }};
  }


  // Only the library registry confers visual approval. Load order can differ
  // from readiness order. Linked singles and combos stay with their parent.
  const selectionKey='zw.arena.review.active';
  function choices(){
    const library=(A.artLibrary || [...groups,orb]).filter(g=>get(g.id) && D.layers(g.id)?.length);
    const approved=new Set(library.map(g=>g.id));
    const studies=Object.values(A.arts || {}).filter(g=>g.ready>0 && !approved.has(g.id));
    const queue=studies.filter(g=>!g.parent).sort((a,b)=>a.ready-b.ready);
    const bases=studies.filter(g=>g.parent && (approved.has(g.parent) || queue.some(p=>p.id===g.parent)));
    return {queue,library,bases};
  }

  function picker(root,select){
    const $=s=>root.querySelector(s);
    const {queue,library,bases}=choices();
    const active=new Set([...queue,...library,...bases].map(g=>g.id));
    const pending=id=>queue.some(g=>g.id===(get(id)?.parent || id));
    function initial(id){
      if(active.has(id))return id;
      try{
        const remembered=sessionStorage.getItem(selectionKey);
        if(active.has(remembered) && pending(remembered))return remembered;
      }catch{}
      return queue[0]?.id || library[0]?.id;
    }
    const links=library.map(entry=>{
      const g=get(entry.id);
      return `<button ${g===orb?'data-orb':`data-cut="${g.id}"`} data-library="${g.id}">${g.key?`<b>${g.key}</b>`:''}${entry.title}</button>`;
    }).join('');
    root.innerHTML=`
      <nav class="rv-picker" aria-label="选择排练动作">
        ${queue.length?`<div class="rv-pending">
          <strong>待监制 <small data-position></small></strong>
          <button data-study-prev aria-label="上一招">‹</button>
          <div class="rv-tabs">${queue.map((g,i)=>`
            <button data-cut="${g.id}" data-study="${g.id}"><b>${i+1}</b>${g.title}<small>${A.designs.label(g.element)} K${g.tier}</small></button>`).join('')}</div>
          <button data-study-next aria-label="下一招">›</button>
        </div>`:''}
        <div class="rv-library"><strong>已入库</strong><div>${links}</div></div>
      </nav>
      <div class="rv-content"></div>`;
    const prev=$('[data-study-prev]'),next=$('[data-study-next]');
    for(const el of root.querySelectorAll('[data-cut],[data-orb]')){
      el.onclick=()=>select(el.dataset.cut || 'orb',el.hasAttribute('data-orb'));
    }
    function mark(id){
      const parent=get(id).parent || id;
      const index=queue.findIndex(g=>g.id===parent);
      const badge=root.closest('dialog')?.querySelector('#tuneSample');
      if(badge)badge.textContent=index>=0?'待监制':id===parent?'已入库':
        get(id).kind==='single'?'关联单招':'关联连招';
      for(const el of root.querySelectorAll('[data-cut],[data-orb]')){
        const chosen=(el.dataset.cut || 'orb')===parent;
        el.setAttribute('aria-pressed',chosen);
        if(chosen){
          const row=el.parentElement;
          // Also works before showModal, once the dialog has a layout box.
          queueMicrotask(()=>{
            if(!el.isConnected)return;
            const tab=el.getBoundingClientRect(),box=row.getBoundingClientRect();
            if(tab.left<box.left || tab.right>box.right)row.scrollLeft+=(tab.left+tab.right-box.left-box.right)/2;
          });
        }
      }
      if(!queue.length)return;
      if(index>=0)try{sessionStorage.setItem(selectionKey,id);}catch{}
      $('[data-position]').textContent=index<0?`${queue.length} 招`:`${index+1} / ${queue.length}`;
      prev.disabled=index<=0;
      next.disabled=index===queue.length-1;
      prev.onclick=()=>select(queue[index-1].id);
      next.onclick=()=>select(queue[index+1].id);
    }
    function linked(g){
      const parent=g.parent || g.id;
      const rows=bases.filter(b=>b.parent===parent);
      if(!rows.length)return '';
      return `<div class="rv-bases" role="group" aria-label="整招和基础招">
        <button data-parent="${parent}" aria-pressed="${g.id===parent}">整招</button>
        ${rows.map(b=>`<button data-base="${b.id}" aria-pressed="${g.id===b.id}"
          aria-label="${b.title} · ${studyType(b)} · ${b.study.inputs.map(([k])=>k).join(' → ')}">
          <span class="rv-chord">${b.study.inputs.map(([k])=>`<kbd>${k}</kbd>`).join('→')}</span>${b.title}
        </button>`).join('')}
      </div>`;
    }
    return {initial,mark,linked};
  }

  window.ArenaReview=(ui,initial,view='layers')=>{
    let id=initial,showDesign=view==='design';
    ui.tune('招式监制',host=>{
      const root=document.createElement('div');
      root.className='review';
      host.append(root);
      const full=document.createElement('canvas');
      full.width=800;full.height=450;
      const $=selector=>root.querySelector(selector);
      const menu=picker(root,open);
      let clock,restore;
      function leave(){
        clock?.destroy();clock=null;
        if(restore)D.apply(id,restore);
        restore=null;
      }
      function open(next,autoplay=false,from=0,pace=0,prior){
        leave();
        id=next;
        const sample=()=>{
          const {focus,window}=ui.game.config;
          return rehearsal(id,{focus,window});
        };
        const g=get(id),layers=D.layers(id),cut=sample();
        menu.mark(id);
        const content=$('.rv-content');
        if(!cut || !layers?.length){content.textContent='当前动作库无法排出这组样板，请检查路线和动作依赖。';return;}
        const {frames,join,contact,beats=[]}=cut;
        const guide=inputGuide(g,cut.inputs||[]),inputs=guide.rows;
        const follow=g.followUp && A.artInputs.inspect(g.followUp.id).status==='complete'
          ? {...g.followUp,play:(t,speed,seq)=>open(g.followUp.id,true,t,speed,seq)} : null;
        const move=g.parent?(g.kind==='combo'?'连招':'单招'):'整招';
        const strike=frames[join].action,m=strike && A.motionById(strike.motionId);
        const peak=cut.peak ?? (contact<0?join+(m?.wind??0):contact+(g.offset??0));
        const main=art(id)?layers[0]:layers.find(l=>l.id===(g===orb?'wind-orb':id==='rising'?'wind-fist':'mass')) ||
          layers.find(l=>l.id==='mass') || layers[0];
        const all=layers.map(l=>l.id);
        const joins=g.path && A.joins.byId(id);
        const crop=inputs.length?D.reviewFrame(id):{
          x:frames[join].player.x-120,y:frames[join].player.y-(id==='falling'?99:id==='drive'?101:115),
          width:260,height:154
        };
        content.innerHTML=`
          <section class="rv-left">
            <div class="rv-stage${art(id)?' rv-study':''}">
              <canvas width="${crop.width}" height="${crop.height}" aria-label="${g.title} · 独立排练"></canvas>
              <span class="rv-phase"></span><span class="rv-frame"></span><span class="rv-world" hidden></span>
            </div>
            <div class="rv-scrub">
              <button data-prev aria-label="上一帧">‹</button>
              <input type="range" class="rv-time" min="0" max="${frames.length-1}" aria-label="逐帧查看">
              <button data-next aria-label="下一帧">›</button>
              ${inputs.length===3?`<button data-focus-toggle class="tool-switch" role="switch" aria-checked="${!!ui.game.config.focus}"
                title="与街区共用。仅在三键连招的第二步之后、等待最后一键时放慢。">子弹时间<span aria-hidden="true"></span></button>`:''}
            </div>
            <div class="rv-controls">
              <button data-play>播放${move}</button>
              <button data-speed title="回放速度，独立于子弹时间" aria-label="切换回放速度">1×</button>
              ${beats.length?`<select data-jump aria-label="跳到动作阶段">${beats.map(b=>`<option data-beat="${b.at}" value="${b.at}">${b.label}</option>`).join('')}</select>`:''}
              ${join>0?`<button data-join>${art(id)?'发力':id==='falling'?'下砸':'出拳'}</button>`:''}
              ${contact>=0?'<button data-hit>命中</button>':''}
              <button data-peak>${g.study?.contact<0?'看成形':g===orb?'风球迸散':'看爆发'}</button>
              <button data-compare aria-pressed="false">按住对比</button>
            </div>
            ${inputs.length?`<div class="rv-queue">
              <div class="rv-instruction"><strong>${g.parent?studyType(g):inputs.length===1?'单招排练':'按键排练'}</strong>
                <span class="rv-hint" aria-live="polite"></span><button data-reset hidden>重输</button>
                ${art(id)?'<button data-show-sources>按键来源</button>':''}</div>
              <div class="rv-inputs" role="group" aria-label="按键顺序">${inputs.map(i=>`<button data-input="${i.key}"${i.status?` data-status="${i.status}"`:''}>
                <kbd>${i.key}</kbd><span>${html(i.label)}${slotTag(i)}</span></button>`).join('<i aria-hidden="true">→</i>')}
                ${follow?`<button data-follow="${follow.id}"><kbd>${follow.key}</kbd><span>接${html(get(follow.id).title)}</span></button>`:''}</div>
            </div>`:''}
          </section>
          <section class="rv-right">
            ${menu.linked(g)}
            <div class="rv-heading" role="group" aria-label="监制视图">
              <button data-view="layers">特效分层</button><button data-view="design">设计档案</button><span class="rv-total"></span>
            </div>
            <div data-sheet="design" class="rv-design" hidden>${design(g,guide)}</div>
            <div data-sheet="layers">
              <div class="rv-masks"><button data-all>全开</button><button data-main>只留主效</button><button data-bare>只看素体</button><button data-back hidden>撤回独看</button></div>
              <div class="rv-layers">${layers.map(l=>`<div><button data-layer="${l.id}">${l.name}</button><button data-solo="${l.id}" aria-label="独看${l.name}">独看</button></div>`).join('')}</div>
              ${art(id)?`<div class="rv-intent"><strong>${g.title} · ${A.designs.label(g.element)} K${g.tier}</strong><p>${g.idea}</p></div>`:''}
            </div>
          </section>
          <div class="rv-foot">
            <details><summary>写反馈${!joins?'':' · 旧版体术设置'}</summary>
              <textarea placeholder="记下想保留的部分，或具体哪一帧不顺…" maxlength="300" aria-label="本组监制意见"></textarea>
              ${!joins?'':`<p>街区旧版　${joins.from} → ${joins.to} · ${m.code}</p>
                <label class="rv-blend">体术衔接 <input type="range" min="3" max="${Math.min(14,m.wind)}" aria-label="旧版体术衔接长度"><output></output></label>
                <p>在街区临时装配位移、攻击、跳跃，按 ${g.path.map(k=>k+1).join(' → ')} 试招。可撤回配装。这里的衔接长度只影响旧版体术。</p>`}
            </details>
            <div class="rv-actions">
              ${!joins?'':'<span class="rv-reason"></span><button data-equip>街区试旧版体术</button>'}
              <span role="status">仅存本机</span><button data-save>记住本组</button>
            </div>
          </div>`;
        function selectSheet(design){
          showDesign=design;
          $('[data-sheet="design"]').hidden=!design;
          $('[data-sheet="layers"]').hidden=design;
          $('[data-view="design"]').setAttribute('aria-pressed',design);
          $('[data-view="layers"]').setAttribute('aria-pressed',!design);
          $('.rv-total').hidden=design;
        }
        $('[data-view="design"]').onclick=()=>selectSheet(true);
        $('[data-view="layers"]').onclick=()=>selectSheet(false);
        selectSheet(showDesign);
        const showSources=$('[data-show-sources]');
        if(showSources)showSources.onclick=()=>{
          selectSheet(true);
          $('[data-view="design"]').focus({preventScroll:true});
          $('.rv-sources').scrollIntoView({block:'nearest'});
        };
        for(const el of root.querySelectorAll('[data-base],[data-parent]')){
          el.onclick=()=>open(el.dataset.base || el.dataset.parent,true);
        }
        if(joins)streetTrial(ui,g,$('[data-equip]'),$('.rv-reason'),strike.outcomeId);
        const canvas=$('canvas'),c=canvas.getContext('2d'),blend=$('.rv-blend input');
        const status=$('[role=status]'),say=text=>{status.textContent=text;};
        c.imageSmoothingEnabled=false;
        clock=transport(root,cut,peak,(state,comparing,config)=>{
          const comparison=comparing?D.read(id):null;
          if(comparison)D.apply(id,{effects:comparison.effects.length?[]:all});
          try{A.draw(full,{state,config,reviewId:id});}
          finally{if(comparison)D.apply(id,comparison);}
          c.drawImage(full,crop.x,crop.y,crop.width,crop.height,0,0,crop.width,crop.height);
        },inputs,move,follow);
        let solo=soloBeats(id,cut,peak);
        const focus=$('[data-focus-toggle]');
        if(focus){
          focus.disabled=ui.watching;
          if(ui.watching)focus.title='街区回放期间沿用录像设置';
          focus.onclick=()=>{
            ui.toggleFocus();
            focus.setAttribute('aria-checked',String(!!ui.game.config.focus));
            const next=sample();
            solo=soloBeats(id,next,peak);
            clock.resample(next);
          };
        }
        function sync(){
          const {effects,blend:n}=D.read(id);
          for(const el of root.querySelectorAll('[data-layer]'))el.setAttribute('aria-pressed',effects.includes(el.dataset.layer));
          for(const el of root.querySelectorAll('[data-solo]'))el.setAttribute('aria-pressed',!!restore && effects[0]===el.dataset.solo);
          $('[data-back]').hidden=!restore;
          $('[data-main]').hidden=!!restore;
          $('[data-main]').setAttribute('aria-pressed',effects.length===1 && effects[0]===main.id);
          $('[data-all]').setAttribute('aria-pressed',effects.length===layers.length);
          $('[data-bare]').setAttribute('aria-pressed',!effects.length);
          $('.rv-total').textContent=effects.length+' / '+layers.length+' 层';
          if(blend){blend.value=Math.min(n,+blend.max);$('.rv-blend output').textContent=blend.value+' 帧';}
        }
        function update(effects,at){
          D.apply(id,{effects});sync();
          if(at==null)clock.paint();else clock.seek(at);
          say(restore?'独看中 · 可撤回':'临时改动');
        }
        $('[data-all]').onclick=()=>{restore=null;update(all);};
        $('[data-main]').onclick=()=>{restore=null;update([main.id]);};
        $('[data-bare]').onclick=()=>{restore=null;update([]);};
        let beforeSolo;
        function back(){const old=restore;restore=null;if(old)update(old.effects,beforeSolo);}
        $('[data-back]').onclick=back;
        for(const el of root.querySelectorAll('[data-layer]'))el.onclick=()=>{
          const selected=new Set((restore||D.read(id)).effects), k=el.dataset.layer;
          restore=null;
          if(selected.has(k))selected.delete(k);else selected.add(k);
          update([...selected]);
        };
        for(const el of root.querySelectorAll('[data-solo]'))el.onclick=()=>{
          if(el.getAttribute('aria-pressed')==='true'){back();return;}
          if(!restore)beforeSolo=clock.frame;
          restore=restore||D.read(id);
          const k=el.dataset.solo,n=solo[k]??peak;
          update([k],n<0?peak:n);
          if(n<0)say('本次未触发该层');
        };
        if(blend)blend.oninput=()=>{
          D.apply(id,{blend:+blend.value});if(restore)restore.blend=+blend.value;
          sync();clock.paint();say('临时改动');
        };
        $('textarea').value=notes.get(id);
        $('textarea').oninput=e=>{notes.set(id,e.target.value);say('反馈待保存');};
        $('[data-save]').onclick=()=>{
          try{
            localStorage.setItem(key,JSON.stringify({...stored(),[id]:{...D.read(id),layers:all,note:notes.get(id)}}));
            restore=null;sync();say('本机已记住');
          }catch{say('未能写入本机');}
        };
        sync();
        if(autoplay)clock.start(from,pace,prior);else clock.paint();
      }
      // Returning to a parent sheet can replace this root without closing
      // its dialog. Dispose keyboard handlers, animation and any solo mask.
      const modal=host.closest('dialog');
      const watcher=new MutationObserver(()=>{if(!root.isConnected)dispose();});
      function dispose(){
        watcher.disconnect();modal.removeEventListener('close',dispose);leave();
        const badge=modal.querySelector('#tuneSample');
        if(badge && !host.querySelector('.review'))badge.textContent='样板';
      }
      watcher.observe(host,{childList:true});
      modal.addEventListener('close',dispose);
      open(menu.initial(id));
    });
  };
})();
