// Read-only research drawer. One view model per open dialog survives refresh
// and the parent tune stack. No player, trial, or loadout state is written.
(() => {
  'use strict';
  const A=window.Arena, data=A.referenceData;
  if(!data || !A.references)return;
  const {sections,names,types,evidence,moves,cards}=data;
  const book=A.references.book(data);
  const label=id=>names[id]||moves.find(m=>m.id===id)?.title||id;
  const kind={authored:'独立编排',mixed:'混合编排',variant:'独立变体',native:'基础动作',unknown:'待确认'};
  const blow={'left-body':'左拳击身','right-uppercut':'右上挑','right-low-kick':'右低踢',
    'left-air-kick':'左腾踢','left-overhand':'左砸拳','right-straight':'右直拳','right-step-kick':'右进步踢',
    'left-snap-kick':'左弹踢','left-hook':'左摆拳','left-cross':'左重拳','left-thrust-kick':'左正蹬'};
  function open(ui,key){
    const esc=ui.escape;
    const sectionFor=id=>names[id]?'motion':moves.find(m=>m.id===id)?.section;
    const section=sectionFor(key)||A.references.discipline(key);
    const state={section:Object.hasOwn(sections,section)?section:'',id:sectionFor(key)?key:'',query:'',filter:'',variant:0};
    const chip=(id,text)=>`<button type="button" data-ref="${esc(id)}">${esc(text||label(id))}</button>`;
    const links=(caption,ids)=>ids?.length?`<div class="rf-related"><small>${caption}</small>${ids.map(id=>chip(id)).join('')}</div>`:'';
    function source(s) {
      const url=esc(s.url);
      const tag=s.type==='local'?`<code>${url}</code>`:
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>`;
      return `<li>${tag} <small>${esc(types[s.type])} · ${esc(evidence[s.evidence])}</small>${s.at?`<div>${esc(s.at)}</div>`:''}</li>`;
    }
    function records(list,includeIds=false){
      return list.map(c=>`<details class="rf-card"><summary>${esc(c.topic)} <small>· ${c.sources.length} 项</small></summary>
        ${includeIds?links('关联',c.ids):''}<p lang="en">${esc(c.note)}</p>
        <ul>${c.sources.map(source).join('')}</ul></details>`).join('');
    }
    function methods(section,id='',match=()=>true){
      const {steps,guidance,version}=data.workflow;
      const guide=section==='motion'||section==='melee'?guidance.motion:section==='engine'?guidance.engine:section?guidance.effects:'';
      const workflow='<details class="rf-card"><summary>现行制作流程 <small>· '+esc(version)+'</small></summary>'+
        (guide?'<p>'+esc(guide)+'</p>':'')+'<ol>'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></details>';
      const relevant=m=>(id?m.ids.includes(id)||!m.ids.length&&m.area===section:!section||m.area===section)&&
        (id||!state.filter||m.sources.some(s=>s.evidence===state.filter))&&
        match(m.id,m.topic,m.target,m.at,m.note,m.result,m.limits,...m.ids,...m.ids.map(label),...m.sources.map(s=>s.url+' '+s.at+' '+s.title));
      const group=(caption,items)=>{
        const rows=items.filter(relevant);
        return rows.length?'<h4>'+caption+' · '+rows.length+'</h4>'+rows.map(m=>
          '<details class="rf-card"><summary>'+esc(m.topic)+' <small>'+esc(m.id)+
          ' · '+esc(data.workflow.labels[m.basis])+(m.earlierWorkflow?' · 流程已更新':'')+'</small></summary>'+
          (m.changed.length?'<p>有变动或缺失 · '+esc(m.changed.join('、'))+'</p>':'')+
          links('关联',m.ids.filter(k=>k!==id))+
          [['用在这里',m.target+' · '+m.at],['依据与取舍',m.note],['怎样验证',m.result],['适用边界',m.limits]]
            .map(([title,text])=>'<b>'+title+'</b><p>'+esc(text)+'</p>').join('')+
          '<ul>'+m.sources.map(source).join('')+'</ul></details>').join(''):'';
      };
      const slot=data.redraw[id]&&{id,name:names[id],brief:data.redraw[id]};
      const list=section?A.references.candidates(section,cards,moves,data.methods.filter(relevant),slot)
        .filter(c=>(!id||c.id===id||c.basis)&&(!state.filter||c.sources.some(s=>s.evidence===state.filter))&&
          match(c.title||'',c.focus,c.target,...c.steps,c.check,...c.sources.map(s=>s.url))):[];
      const own=id&&book.lookup(id)?.own;
      if(own?.archived)list.unshift(own);
      const options=list.length?'<div class="rf-note"><b>'+(own?.archived?'历史拆解 · 暂停制作':'优先参考 · 可选做法')+'</b>'+list.map(c=>
        '<details class="rf-card"'+(id===c.id?' open':'')+'><summary>'+esc((c.title?c.title+' · ':'')+c.focus)+'</summary>'+
        (c.fit?'<p>'+esc(c.fit)+'</p>':'')+
        (c.title&&id!==c.id?chip(c.id,'查看成品与依赖'):'')+'<code>'+esc(c.target)+'</code>'+
        '<ol>'+c.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol><p>'+esc(c.check)+'</p>'+
        (c.limits?'<p>'+esc(c.limits)+'</p>':'')+links('关联',data.methods.find(m=>m.id===c.id)?.ids.filter(k=>k!==id))+
        '<ul>'+c.sources.map(source).join('')+'</ul></details>').join('')+'</div>':'';
      const current=group('当前用法',data.methods.filter(m=>!list.some(c=>c.id===m.id))),watch=group('需复核',data.watch);
      const changes={keep:'保留',add:'增加',reduce:'减弱',omit:'舍去'};
      const traits=data.findings.filter(t=>t.area===section&&(!id||t.examples.some(e=>e.id===id))&&
        !state.filter&&match(t.title,...t.examples.map(e=>e.why+' '+e.title)));
      const summary=traits.length?'<h4>已采用方案的交集与取舍</h4><small>同源只计一组。未记录不代表舍去，频次不等于要求。</small>'+
        traits.map(t=>'<details class="rf-card"><summary><meter min="0" max="'+t.total+'" value="'+t.support+'"></meter> '+
        t.support+'/'+t.total+' · '+esc(t.kind)+' · '+esc(t.title)+'</summary>'+
        t.examples.map(e=>'<div class="rf-related"><small>'+esc((e.tier?'K'+e.tier+' · ':'')+changes[e.change])+'</small>'+
          (book.lookup(e.id)?chip(e.id):esc(e.title))+'<span>'+esc(e.why)+'</span></div>').join('')+'</details>').join(''):'';
      return {html:(id?options+summary:summary+options)+workflow+watch+current,found:!!(options||current||watch||summary)};
    }
    function sequence(rows){
      const i=state.variant;
      return `<div class="rf-sequence"><b>七击拆解</b><div class="rf-related">${rows[0].variants.map(v=>`<button type="button" data-variation="${v.index}" aria-pressed="${v.index===i}">变体 ${v.index+1}</button>`).join('')}</div>
        <p>横冲、直拳、起跳后进入独立编排。首击先用前臂截住，再送拳，合计只命中一次。下列动作供重绘时对照。</p>
        <table><thead><tr><th>击次</th><th>生效步</th><th>发力动作</th><th>原理对照</th></tr></thead><tbody>
        ${rows.map(r=>{const b=r.variants[i];return `<tr><td>${r.group}</td><td>${r.at}–${r.until}</td><td>${esc(blow[b.kind]||b.kind)}</td><td>${b.slot?chip(b.slot):'独立 · 待补'}</td></tr>`}).join('')}</tbody></table></div>`;
    }
    function position(item){
      const {id,tier,path,bindings}=item;
      const link=k=>{
        const slot=bindings.find(b=>b.input===k)?.slot;
        const title={attack:'攻击',dash:'冲刺',jump:'跳跃'}[k];
        return slot?chip(slot,title||names[slot]):k===id?esc(item.title):title||chip(k);
      };
      const head='<div class="rf-related"><b>K'+tier+' · '+(item.kind==='combo'?'连招':'单招')+'</b> '+path.map(link).join(' → ')+'</div>';
      if(item.held)return head+'<p class="rf-note">暂停引用 · '+esc(item.held)+'。旧资料可追溯，重新分析后再参与对照。</p>';
      const cmp=book.comparison(id);
      if(!cmp)return head;
      const line=(key,caption)=>{
        const m=book.lookup(key);
        return '<div class="rf-related"><small>'+caption+' · K'+m.tier+'</small>'+chip(key)+'</div><p>'+esc(m.own.fit)+'</p>';
      };
      const trial=item.status==='pending';
      return head+(trial?'<div class="rf-note"><b>待审核 · 设计意图</b><p>'+esc(cmp.intent||A.arts?.[id]?.idea||'待补')+'</p>'+
        (cmp.inputs.length?'把组成招式和这招各放一次。多解决了什么？最有力的一下能压过单招吗？':'对照同系招式，看它在什么情况下更值得用。')+'</div>':'')+
        cmp.inputs.map(k=>line(k,'入库组成招式')).join('')+
        (cmp.peer?line(cmp.peer,cmp.shared.length?'同源对照':'同系对照 · 非组成'):'');
    }
    function detail(id){
      const item=book.lookup(id);
      if(!item)return '';
      const b=item.brief, art=A.arts?.[id];
      const head=`<div class="rf-head"><button type="button" data-return>‹ 返回</button><strong>${esc(label(id))}</strong><code>${esc(id)}</code></div>`;
      const body=b?`<div class="rf-note">${item.held?'<p>暂停引用 · '+esc(item.held)+'。以下仅供追溯。</p>':''}<b>身体怎么发力</b><p>${esc(b.principle)}</p>
        <b>游戏改了什么</b><p>${esc(b.adaptation)}</p><b>重绘时检查</b><p>${esc(b.check)}</p>
        <small>原片片段 · 从第 0 帧开始</small>${b.clips.map(([take,a,z])=>`<code>${esc(take)}　${a}–${z}</code>`).join('')}</div>
        ${links('直接取用姿势',item.directUsers)}${links('对照或使用时序',item.comparisons)}`:
        `<p class="rf-meta">${item.status==='approved'?'已入库':'待审核'} · ${esc(kind[item.mode])} · ${esc(item.poseSource)}</p>
        ${art?.poseNote?`<p>${esc(art.poseNote)}</p>`:''}
        ${links('直接取用姿势',item.direct)}${links('对照或使用时序',item.compare)}
        ${links('使用的招式',item.upstream)}${links('受影响的招式',item.downstream)}
        ${links('同组其他招式',item.siblings)}
        ${item.blows?sequence(item.blows):''}`;
      return head+(b?'':position(item))+methods(b?'motion':item.section,id).html+body+'<h4>研究记录与原始出处</h4>'+records(item.cards)+
        (item.familyCards?.length?'<h4>同组参考</h4>'+records(item.familyCards):'');
    }
    function list(){
      const {query,section,filter}=state;
      const words=query.trim().toLowerCase().split(/\s+/);
      const match=(...parts)=>words.every(w=>parts.join(' ').toLowerCase().includes(w));
      const dir=A.references.direction(section);
      const pool=cards.filter(c=>(!section||c.section===section)&&(!filter||c.sources.some(s=>s.evidence===filter)));
      const relevant=pool.filter(c=>match(c.topic,c.note,c.section,sections[c.section],...c.ids.flatMap(id=>[id,label(id)]),
        ...c.sources.map(s=>[s.title,s.at,s.url].join(' '))));
      const found=new Set(relevant.flatMap(c=>c.ids));
      const show=(id,parent)=>found.has(id)||found.has(parent)||(!filter&&match(id,label(id)));
      const options=section==='motion'?Object.keys(names).filter(k=>show(k)).map(k=>chip(k,k+' · '+names[k])):
        book.ranked(section).filter(m=>show(m.id,m.parent)).map(m=>chip(m.id,m.title));
      const research=section==='engine'||filter||query.trim()?relevant:relevant.filter(c=>!c.ids.length);
      const start=section&&!filter&&!query.trim();
      const process=methods(section,'',match);
      return (start&&dir?`<p class="rf-meta">${dir.paused?'暂停制作 · ':''}${esc(dir.lead)}</p>`:'')+
        process.html+
        (options.length?`<div class="rf-related">${options.join('')}</div>`:'')+
        (research.length?`<h4>${start?'分区研究':'出处与摘记'} · ${research.length}</h4>${records(research,true)}`:'')+
        (!process.found&&!research.length&&!options.length?'<p>没有匹配的资料，请换个关键词或分区。</p>':'');
    }
    const stack=[];
    ui.tune('制作资料',(host)=>{
      const paint=()=>{
        const bar=Object.entries(sections).map(([k,v])=>`<button type="button" data-section="${k}" aria-pressed="${k===state.section}">${v}</button>`).join('');
        host.innerHTML=`<section class="rf-panel">
        ${state.id?detail(state.id):`<div class="rf-nav"><button type="button" data-section="" aria-pressed="${!state.section}">全部</button>${bar}</div>
        <div class="rf-search"><input type="search" aria-label="搜索资料" placeholder="招名、动作编号、作品或网址" value="${esc(state.query)}">
        <select aria-label="证据类型"><option value="">全部记录</option>${Object.entries(evidence).map(([k,v])=>`<option value="${k}" ${state.filter===k?'selected':''}>${v}</option>`).join('')}</select></div>
        <div class="rf-results">${list()}</div>`}</section>`;
        const el=host.querySelector('.rf-panel');
        const update=()=>{el.querySelector('.rf-results').innerHTML=list()};
        el.oninput=e=>{if(e.target.type==='search'&&!e.isComposing){state.query=e.target.value;update()}};
        el.onchange=e=>{if(e.target.tagName==='SELECT'){state.filter=e.target.value;update()}};
        el.onclick=e=>{
          const btn=e.target.closest('button');
          if(!btn)return;
          const d=btn.dataset;
          let y=0;
          if('section' in d){state.section=d.section;state.query='';state.filter=''}
          else if('ref' in d){stack.push({...state,y:host.scrollTop});state.id=d.ref;state.variant=0}
          else if('return' in d){
            const last=stack.pop();
            if(last){Object.assign(state,last);y=last.y}
            else state.id='';
          }else if('variation' in d){state.variant=Number(d.variation);y=host.scrollTop}
          else return;
          paint();host.scrollTop=y;
        };
      };
      paint();
    });
  }
  window.ArenaReferences={open};
})();
