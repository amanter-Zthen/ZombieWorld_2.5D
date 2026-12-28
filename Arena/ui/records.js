/* Saving a take is always deliberate. Replays run in another game instance. */
(() => {
  'use strict';
  window.ArenaRecords = ui => {
    const key='zw.arena.takes.v1', schema='arena-takes/2', esc=ui.escape, maxBytes=32*1024*1024;
    let takes=[], current=0, capturing=false, draft=null, original, protectedHistory=false;
    const object=v=>v && typeof v==='object' && !Array.isArray(v);
    const knownMode=mode=>mode==='free' || mode==='growth';

    // Keep the exact rules and the initial switch baseline once per catalog.
    // An older catalog stays exportable even when the live routes have changed.
    function encode() {
      const catalogs=[], ids=new Map();
      const rows=takes.map(({defaults,tape,...take})=>{
        if(!defaults) return {...take,tape};
        if(!ids.has(tape.rules)) {
          ids.set(tape.rules,catalogs.length);
          catalogs.push({rules:tape.rules});
        }
        const id=ids.get(tape.rules);
        catalogs[id][tape.config.mode]=defaults;
        return {...take,tape:{...tape,rules:id}};
      });
      return JSON.stringify({schema,catalogs,takes:rows});
    }
    function standalone({defaults,tape,...take}) {
      if(!defaults) return {...take,tape};
      const config={...tape.config,routes:{...defaults,...tape.config.routes}};
      return {...take,tape:{...tape,config}};
    }
    // Convert complete legacy switches losslessly. Preserve other versions or
    // mismatched catalogs verbatim until their original files are in use.
    function legacy(take,rules) {
      const {tape}=take, config=tape.config;
      if(tape.rules!==rules || !knownMode(config?.mode) || !object(config.routes)) return take;
      const defaults=window.Arena.routeDefaults(config.mode), entries=Object.entries(config.routes);
      if(entries.length!==Object.keys(defaults).length ||
        !entries.every(([id,v])=>Object.hasOwn(defaults,id) && typeof v==='boolean')) return take;
      const routes=Object.fromEntries(entries.filter(([id,v])=>defaults[id]!==v));
      return {...take,defaults,tape:{...tape,rules,config:{...config,routes}}};
    }
    function restore(data) {
      const list=Array.isArray(data) ? data : data?.schema===schema && Array.isArray(data.catalogs) && data.takes;
      if(!Array.isArray(list)) throw Error();
      const currentRules=ui.game.localTake().tape.rules, seen=new Set();
      // A damaged or duplicate dictionary must never become the baseline for a
      // new take. Share the live immutable baseline after comparing every flag.
      for(const catalog of data.catalogs || []) {
        if(typeof catalog?.rules!=='string' || seen.has(catalog.rules)) { protectedHistory=true; continue; }
        seen.add(catalog.rules);
        if(catalog.rules!==currentRules) continue;
        for(const mode of ['free','growth']) {
          if(!Object.hasOwn(catalog,mode)) continue;
          const flags=catalog[mode], expected=window.Arena.routeDefaults(mode);
          if(!object(flags) || Object.keys(flags).length!==Object.keys(expected).length ||
            Object.keys(expected).some(id=>flags[id]!==expected[id])) {
            protectedHistory=true;
            catalog[mode]=null;
          } else catalog[mode]=expected;
        }
      }
      for(const row of list) {
        const tape=row?.tape;
        if(typeof row?.label!=='string' || typeof row.when!=='string' || tape?.schema!=='arena-tape/1' ||
          Object.hasOwn(row,'defaults')) { protectedHistory=true; continue; }
        if(typeof tape.rules==='string') {
          takes.push(legacy(row,currentRules));
          continue;
        }
        const catalog=Number.isSafeInteger(tape.rules) && data.catalogs?.[tape.rules];
        const mode=tape.config?.mode;
        if(typeof catalog?.rules!=='string' || !knownMode(mode) || !object(catalog[mode]) ||
          !object(tape.config.routes)) { protectedHistory=true; continue; }
        takes.push({...row,defaults:catalog[mode],tape:{...tape,rules:catalog.rules}});
      }
    }
    try {
      original=localStorage.getItem(key);
      if(original!==null) restore(JSON.parse(original));
    } catch { protectedHistory=true; }
    let warning=protectedHistory?'部分本机记录无法读取，已保留原存档。本页新增记录请导出。':'';
    const seconds=ticks=>(ticks/120).toFixed(2)+' 秒';
    function save() {
      // A failed read, a newer format or another tab's save must survive a write.
      if(protectedHistory) return false;
      try {
        const next=encode();
        if(localStorage.getItem(key)!==original) {
          warning='其他页面已更新记录。请导出本页更改，再重新打开。';
          return false;
        }
        localStorage.setItem(key,next);
        original=next;
        warning='';
        return true;
      }
      catch {warning='本机存储不可用，请导出本页更改。';return false;}
    }
    function keep() {
      const {tape,defaults}=ui.game.localTake();
      if(!tape.commands.some(c=>c.type==='press' || c.type==='move')) {
        ui.notify('本轮还没有移动或出招');return false;
      }
      const take={
        when:new Date().toLocaleString('zh-CN',{hour12:false}),
        label:'',hits:ui.game.state.hits,tape,defaults
      };
      takes.unshift(take);current=0;draft=null;
      ui.notify(save()?'本轮已保存':'仅本页有效，请导出记录');
      return true;
    }
    function finish() {
      if(ui.trial) {ui.notify('退出试招后可保存记录');return false;}
      capturing=false;
      const ok=keep();ui.refresh();
      return ok;
    }
    function capture() {
      if(ui.watching) return;
      if(ui.trial) {ui.notify('退出试招后可录制');return;}
      if(capturing) {finish();return;}
      ui.reset();
      capturing=true;
      ui.focusStage();ui.refresh();ui.notify(ui.game.state.resetWarning || '开始录制 · F8 结束');
    }
    function mark() {
      if(ui.watching || !finish()) return;
      ui.setTools({paused:true});
      ui.open('records');
      document.getElementById('recordNote')?.focus();
    }
    const incompatible='此记录与当前动作库或版本不兼容', invalidFile='请选择有效的本版回放文件，最大 32 MB';
    function watch(tape,issue=incompatible) {
      try {ui.play(tape);}
      catch {ui.notify(issue);}
    }
    function download(take) {
      const link=document.createElement('a');
      const blob=new Blob([JSON.stringify(standalone(take))],{type:'application/json'});
      if(blob.size>maxBytes) ui.notify('本条超过 32 MB，导出后仅供存档。短录制可再导入。');
      link.href=URL.createObjectURL(blob);
      link.download='arena-'+take.tape.seed+'.json';
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
    }
    function list(host) {
      if(ui.trial) {
        host.innerHTML='<section class="section"><p>待审核试招仅在本轮生效。退出试招后可录制、保存或回放。</p>'+
          '<button type="button" class="minor rec-full" data-end-trial>退出试招</button></section>';
        host.querySelector('[data-end-trial]').onclick=ui.endTrial;
        return;
      }
      const take=takes[current], active=ui.watching;
      const get=id=>host.querySelector('#'+id);
      host.innerHTML='<section class="section">'+
        '<div class="row spread rec-top"><b class="label">'+(active?'回放中':capturing?'正在录制':'本轮')+
        '</b><span id="takeTime" class="hint"></span></div>'+
        (active?'<button id="exitReplay" class="primary rec-full">返回试炼</button>':
          '<div class="rec-actions"><button id="capture" class="primary"><kbd>F8</kbd>'+(capturing?'结束并保存':'从头录制')+
          '</button><button id="mark" class="minor"><kbd>F9</kbd>保存本轮</button></div>'+
          '<button id="watchNow" class="minor rec-full">回放本轮</button>')+'</section>'+
        '<section class="section"><div class="row spread rec-top"><b class="label">本机记录 · '+takes.length+
        '</b><button class="minor" id="readReplay">从文件回放</button></div>'+
        '<input type="file" id="importTape" accept=".json,application/json" hidden>'+
        '<div id="previousReplay" role="status"></div>'+
        (warning?'<p class="hint">'+warning+'</p>':'')+
        (take?'<select id="savedTake" class="rec-full" aria-label="选择记录">'+takes.map((v,i)=>
          '<option value="'+i+'" '+(i===current?'selected':'')+'>'+esc(v.label || v.when)+'</option>').join('')+
          '</select><p class="hint rec-meta">'+esc(take.tape.map?.name)+' · '+seconds(take.tape.duration)+' · 命中 '+esc(take.hits)+'</p>'+
          '<form id="recordForm" class="row"><input id="recordNote" class="rec-note" aria-label="本轮备注" maxlength="56" placeholder="写下这次的手感" value="'+esc(draft ?? take.label)+'">'+
          '<button type="submit" class="minor">存备注</button></form>'+
          '<div class="rec-actions"><button id="watchSaved" class="minor"><span class="icon">'+ui.icon('play')+'</span>回放</button><button id="exportTape" class="minor">导出</button></div>'+
          '<button class="minor rec-danger" id="removeTape">删除这条记录</button>':
          '<p class="hint">按 F9 保留本轮动作，可写备注再回看。</p>')+'</section>'+
        '<section class="section"><details id="events" data-panel-fold="events"><summary>最近动作</summary><ol class="rec-events" id="eventList"></ol></details>'+
        '<details data-panel-fold="keys"><summary>按键说明</summary><p class="hint">W A S D 移动，也可按住街面拖动。数字键 1、2、3 或方向键 ←、↓、→ 出招。空格暂停，R 重试。Q / E 切换面板，Esc 收起或再打开。H 切换沉浸模式，再按一次恢复面板。</p></details></section>';
      // Keep the alternative local to this selection. A later attempt or
      // drawer refresh also retires any file read still in flight.
      const offer=get('previousReplay');
      let attempt=0;
      function clearOffer() {
        offer.innerHTML='';
        return ++attempt;
      }
      const currentAttempt=id=>id===attempt && get('previousReplay')===offer;
      function replay(raw,fromFile=false) {
        const issue=fromFile?invalidFile:incompatible;
        let tape;
        try {tape=window.Arena.validateTape(raw);}
        catch {
          // Several catalogs used v13/v14. Only offer the independently
          // validated reading. The player chooses which catalog was used.
          let previous;
          try {previous=window.Arena.migratePreAdmissionTape?.(raw);}
          catch {return ui.notify(issue);}
          const additions=window.Arena.admissionLabel?.(previous?.admission);
          if(previous?.schema!=='arena-tape/1' || !additions) return ui.notify(issue);
          const id=attempt, source=fromFile?'这份文件':'这条本机记录';
          offer.innerHTML='<p class="hint rec-meta" id="previousHint">若'+source+'录制于'+esc(additions)+'入库前，可用当时的招式回放。</p>'+
            '<button type="button" class="minor rec-full" id="watchPrevious" aria-describedby="previousHint">按上一版回放</button>';
          const button=get('watchPrevious');
          button.onclick=()=>{
            if(!currentAttempt(id)) return;
            if(capturing) return ui.notify('请先结束录制，再按上一版回放');
            clearOffer();
            watch(previous,issue);
          };
          button.focus();
          return;
        }
        watch(tape,issue);
      }
      if(active) get('exitReplay').onclick=ui.leaveReplay;
      else {
        get('capture').onclick=capture;
        get('mark').onclick=mark;
        get('watchNow').onclick=()=>{
          clearOffer();
          const tape=ui.game.tape();
          if(!tape.commands.length) ui.notify('本轮还没有动作');
          else watch(tape);
        };
      }
      get('readReplay').onclick=()=>get('importTape').click();
      get('importTape').onchange=async ({target})=>{
        const file=target.files[0];
        if(!file) return;
        target.value='';
        const id=clearOffer();
        let raw;
        try {
          if(file.size>maxBytes) throw Error();
          raw=JSON.parse(await file.text());
        } catch {
          if(currentAttempt(id)) ui.notify(invalidFile);
          return;
        }
        if(currentAttempt(id)) replay(raw?.tape || raw,true);
      };
      if(take) {
        get('savedTake').onchange=e=>{current=Number(e.target.value);draft=null;ui.refresh();};
        get('recordNote').oninput=e=>{draft=e.target.value;};
        get('recordForm').onsubmit=e=>{
          e.preventDefault();
          take.label=get('recordNote').value.trim().slice(0,56);draft=null;
          ui.notify(save()?'备注已保存':'备注仅本页有效');ui.refresh();ui.focusStage();
        };
        get('watchSaved').onclick=()=>{clearOffer();replay(standalone(take).tape);};
        get('exportTape').onclick=()=>download(take);
        get('removeTape').onclick=()=>ui.tune('删除本机记录',box=>{
          box.innerHTML='<p>'+esc(take.label || take.when)+'</p><div class="rec-actions">'+
            '<button class="minor" id="cancelDelete">取消</button><button class="minor rec-danger" id="confirmDelete">确认删除</button></div>';
          box.querySelector('#cancelDelete').onclick=ui.closeTune;
          box.querySelector('#confirmDelete').onclick=()=>{
            takes=takes.filter(t=>t!==take);current=0;draft=null;
            const saved=save();ui.closeTune();
            ui.notify(saved?'已删除':'仅在本页移除');
          };
        });
      }
      const time=get('takeTime'),events=get('events'),log=get('eventList');
      let recent=null,stamp=0;
      function tick(now) {
        if(stamp && now-stamp<100) return;
        const s=ui.game.state;
        time.textContent=seconds(s.clock)+' · 命中 '+s.hits;
        stamp=now;
        if(events.open && recent!==s.events.at(-1)) {
          recent=s.events.at(-1);
          log.innerHTML=s.events.slice(-16).reverse().map(e=>
            '<li><small>'+seconds(e.clock)+'</small><span>'+esc(e.text)+'</span></li>').join('') ||
            '<li class="hint">本轮还没有动作</li>';
        }
      }
      tick(0);ui.onFrame(tick);
    }
    (window.ArenaPanels ||= {}).records=list;
    return {get capturing(){return capturing;},capture,finish,mark};
  };
})();
