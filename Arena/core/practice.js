// Learned slots and v5/v8 presets share authored motion and contact on the
// live street. Only the preset adapter uses the old fixed key order.
(() => {
  'use strict';
  const A = globalThis.Arena, W = A.street;
  const {studyFor,rootAt,actionAt,projectileAt} = A.sequence;
  // A slot can start the main track, a normal physical skill, an independent
  // single or only the elemental finish of an approved combination.
  const icons = {rush:'dash',jump:'jump',orb:'wind',windpunch:'wind',quake:'earth',briarbind:'wood'};
  const labels = {rush:'位移',jump:'跳跃',orb:'掌中孕风',windpunch:'风拳',quake:'震地',briarbind:'缠藤'};
  const families = {'E-06':'风','E-05':'土','E-02':'木','E-07':'雷','E-03':'水'};
  function issue(row,study) {
    if (!row.approved || row.scope !== 'visual' || row.status !== 'approved')
      return '请核对监制状态';
    if (!study?.inputs?.length || !A.direction.layers(row.id)?.length)
      return '请补齐动作与特效';
    const keys = row.street;
    if (!Array.isArray(keys) || keys.length !== 3 || !keys.every(k=>k==='start' || Object.hasOwn(icons,k) || A.skillLibrary?.ability(k)))
      return '请在入库清单中补齐三键绑定';
    for (const [slot,label,at] of study.inputs) {
      const key = keys[slot-1];
      if (key==='start' ? at!==0 || !['位移','跳跃'].includes(label) :
          (labels[key] || A.skillLibrary?.ability(key)?.name) !== label && !(key==='rush' && label==='前扑')) return '请核对演出与街区按键顺序';
    }
    if (keys.includes('briarbind') && (!row.linked?.includes('briarbind') ||
        A.artInputs.inspect('briarbind').status !== 'complete')) return '请补齐关联单招缠藤';
    if (keys.includes('orb') && !A.artLibrary.some(r=>r.id==='orb')) return '缺少已入库单招掌中孕风';
    if (!(study.strike && A.outcomeById(study.strike) || row.id==='orb' || A.skillLibrary?.combo(row.id) ||
        row.id==='briar' && keys.includes('briarbind'))) return '请在 Arena/core/practice.js 补齐街区判定';
    return '';
  }
  const list = Object.freeze(A.artLibrary.map(row => {
    const study = studyFor(row.id), error = issue(row,study);
    if (error) return Object.freeze({...row,error:row.title+' · '+error,keys:Object.freeze([])});
    const slots = row.street.map(k=>labels[k]);
    for (const [key,label] of study.inputs) slots[key-1] = label;
    const glyphs = row.street.map((k,i)=>icons[k] || (A.skillLibrary?.ability(k) ? k : slots[i]==='跳跃' ? 'jump' : 'dash'));
    return Object.freeze({...row,minimum:parseInt(row.tier,10),family:families[row.element],
      keys:Object.freeze(study.inputs.map(([key]) => key-1)),slots:Object.freeze(slots),icons:Object.freeze(glyphs)});
  }));
  const find = id => list.find(item => item.id === id);
  const canEquip = (config,id) => config.guided && config.mode === 'free' && config.tier >= find(id)?.minimum;
  const title = id => find(id)?.title ?? A.arts[id]?.title;
  const meta = c => ({...(c.learned ? {skillId:c.id} : {practiceId:c.id}),cast_id:c.castId,
    routeId:c.routeId,outcomeId:c.outcomeId});
  const entry = id => 'practice.'+id;

  // A compact compatibility check for this kit only. Include its dependent
  // solos and authored movement/timing. Menu order and unrelated approvals
  // have no bearing on a recorded cast. Bump the first field for rule changes.
  function signature({id,street,tier,element}) {
    const tracks = [...new Set([id,...street.filter(k=>k==='orb' || k==='briarbind')])].map(key=>{
      const m = studyFor(key);
      return [key,m.inputs,m.x,m.z,m.air,m.dash,m.join,m.release,m.contact,m.hold,m.peak,
        m.end,m.recoverAt,m.unbind,m.beats.map(([t])=>t),m.strike,m.fade,m.response];
    });
    return checksum([1,id,street,tier,element,tracks]);
  }
  function checksum(values) {
    const data = JSON.stringify(values);
    let hash = 2166136261;
    for (let i=0;i<data.length;i++) hash = Math.imul(hash ^ data.charCodeAt(i),16777619);
    return data.length+'-'+(hash>>>0).toString(16);
  }

  // Last committed player frame, in the source study's coordinates. A
  // finisher equipped alone still enters its own study at the original cue.
  const controlAt=Object.freeze({rising:164,falling:96,drive:80,orb:95,briar:74,briarbind:55,
    thunderseed:70,thunderfall:47,thunder:505,tidecall:72,tide:166});
  const releaseFrame=(id,m)=>Math.min(controlAt[id] ?? m.end,m.recoverAt ?? m.end);
  // The v6/v9 signatures retain their original exact bytes. v12 omits scenic
  // beats. Include deterministic delivery samples and its authored response.
  function skillSignature(key,legacy=false) {
    const row=key.startsWith('skill.') ? A.skillLibrary.combo(key.slice(6)) : A.skillLibrary.ability(key);
    if (!row) return;
    const m=studyFor(row.studyId);
    if (!m) return;
    if (!legacy) {
      const art=A.arts[row.studyId], samples=[];
      if (art?.frontAt || art?.react) {
        const base={x:0,y:0};
        for (let t=0;t<=Math.max(m.end,m.response.span,m.response.hang);t++) {
          const r=art.react?.(t,base);
          samples.push([art.frontAt?.(t),r?.x,r?.z,r?.stun,r?.control]);
        }
      }
      return checksum([2,key,row.studyId,row.tier,row.element,row.delivery,row.path,row.finish,
        m.inputs.map(([slot,,at])=>[slot,at]),m.x,m.z,m.air,m.dash,m.join,m.release,m.contact,m.hold,
        m.end,releaseFrame(row.studyId,m),m.unbind,m.decisionSpan,m.strike,m.fade,m.response,samples]);
    }
    return checksum([1,key,row.studyId,row.tier,row.element,row.delivery,row.path,row.finish,
      m.inputs,m.x,m.z,m.air,m.dash,m.join,m.release,m.contact,m.hold,m.peak,m.end,m.recoverAt,
      m.unbind,m.decisionSpan,m.beats.map(([t])=>t),m.strike,m.fade,m.response]);
  }

  // Native body skills start normally. An eligible second edge transfers
  // their real root at the matching height or travel phase. A queued opener
  // can still commit the entire authored track before its first simulation tick.
  function nativeOpener(s,config,abilityId) {
    if (s.queue.length>1 || (s.action && s.queue.length)) return;
    const a=s.action || s.queue[0];
    const buffer=!s.legacyMotion && a?.abilityId==='dash';
    if (s.stop && !buffer) return;
    if (!a?.learnedPaths?.length || a.routeId || s.history.at(-1)?.inputId!==a.inputId) return;
    const route=A.learnedCombos(config).find(row=>a.learnedPaths.includes(row.id) &&
      row.path[1]===abilityId && s.clock>=(s.cooldowns['skill.'+row.id] || 0));
    if (!route) return;
    const m=A.motionById(a.motionId), age=a.age || 0, join=A.handoff(m);
    if (age>=join+Math.min(12,config.window,m.duration-join)) return;
    const study=studyFor(route.studyId), cue=study.inputs[1][2];
    if (buffer) return {route,initial:cue,opener:a,transfer:true};
    let initial=Math.min(cue,Math.round(cue*age/join));
    if (a.abilityId==='jump' && age>m.wind) {
      initial=0;
      for (let t=1;t<=cue;t++) {
        const height=rootAt(study,t).z;
        if (Math.abs(height-s.player.z)<=Math.abs(rootAt(study,initial).z-s.player.z)) initial=t;
      }
    }
    if (!s.action) s.queue.shift();
    else A.emit(s,'finish',A.outcomeById(a.outcomeId).name+' · 衔接',{cast_id:a.castId,outcomeId:a.outcomeId,routeId:null});
    s.action=s.shape=s.jumpId=s.player.flight=null;
    return {route,initial,opener:a};
  }

  // Accept edges on their real input tick. Continue the chosen collision-
  // checked dash through contact, including hit stop, before taking its root.
  function transfer(s) {
    const c=s.practiceCast, a=s.action;
    if (!a || a.age<A.handoff(A.motionById(a.motionId))) return;
    const m=studyFor(c.id), d=rootAt(m,c.initial).x-m.x[0][1], p=s.player;
    c.originX=p.x-d*c.dx; c.originY=p.y-d*c.dy;
    c.bridge={action:{...a,transition:null},player:{...p},tick:s.tick-1};
    delete c.transfer;
    A.emit(s,'finish',A.outcomeById(a.outcomeId).name+' · 衔接',{cast_id:a.castId,outcomeId:a.outcomeId,routeId:null});
    s.action=s.shape=s.jumpId=p.flight=null;
  }

  function setupTrack(s,item,initial,heading,previous) {
    const id=item.studyId, study=studyFor(id), p=s.player, first=rootAt(study,initial);
    const {dx,dy}=heading, skipped=first.x-study.x[0][1];
    const c=s.practiceCast={
      id,learned:true,delivery:item.delivery,castId:previous?.castId ?? 'cast-'+(++s.castSeq),routeId:null,
      name:item.name,abilityId:item.id,outcomeId:item.id,masteryOpen:false,hitIds:{},confirmedTargets:[],
      dx,dy,originX:previous?.originX ?? p.x-skipped*dx,originY:previous?.originY ?? p.y-skipped*dy,
      corrections:previous?.corrections || [],strikes:[],
      t:initial-1,initial,next:study.inputs.length,phase:0,basic:!!item.finish,
      zOffset:item.finish ? 0 : p.z-first.z,used:previous?.used || [],choices:[]
    };
    s.lastGust=null;
    p.recover=0;
    return c;
  }

  function follow(c,row,config,s) {
    const next=studyFor(row.studyId).inputs[c.used.length];
    if (!next || c.closed || s.clock<(s.cooldowns['skill.'+row.id] || 0)) return;
    // A single that opens a longer branch must remain free to release on
    // its own. Nothing hands off after that solo's point of commitment.
    const due=c.used.length===1 ? Math.min(next[2],studyFor(c.id).join || next[2]) : next[2];
    if (c.t>=due) return;
    return {row,due,slot:config.slots.indexOf(row.path[c.used.length])};
  }
  function branches(s,c,config) {
    if (!c.choices.length) return [];
    return A.learnedCombos(config).filter(row=>c.choices.includes(row.id))
      .map(row=>follow(c,row,config,s)).filter(Boolean);
  }
  function recordInput(s,c,slot,abilityId) {
    c.inputId=++s.inputSeq;
    const edge={...meta(c),inputId:c.inputId,clock:s.clock,slot,abilityId,
      dx:c.dx,dy:c.dy,name:c.name,practiceName:c.name};
    s.history.push(edge);
    if (s.history.length>A.catalog.policy.historyLimit) s.history.shift();
    A.emit(s,c.routeId?'route':'input',(c.routeId?'连招 · ':'输入 · ')+c.name,edge);
    return true;
  }
  function input(s,config,slot) {
    const library=A.libraryFor(config), id=config.slots[slot], single=library.ability(id);
    let c=s.practiceCast;
    function reject(text) {
      if (c) c.closed=true;
      else s.history.length=0;
      A.emit(s,'rejected',text,{slot,abilityId:id});
      return false;
    }
    if (single) {
      const gate=A.gate(config,id);
      if (!gate.ok) return reject(gate.reasons.join('，'));
    }
    let row,choices;
    if (c) {
      const next=branches(s,c,config).filter(option=>option.slot===slot);
      if (!next.length) return reject(c.choices.length ? '顺序中断 · 请重新起手' : '收招后可再出招');
      row=next[0].row;
      choices=next.map(o=>o.row);
      if (row.studyId!==c.id) {
        const old=c;
        c=setupTrack(s,row,Math.max(0,old.t+1),old,old);
        if (old.t>=0) c.bridge={id:old.id,t:old.t,dx:old.dx,dy:old.dy};
      }
    } else {
      const opener=nativeOpener(s,config,id);
      if (opener) {
        row=opener.route;
        c=setupTrack(s,row,opener.initial,opener.opener);
        if (opener.transfer) c.transfer=true;
        c.used.push({id:row.path[0],slot:opener.opener.slot});
        choices=A.learnedCombos(config).filter(r=>opener.opener.learnedPaths.includes(r.id) && r.path[1]===id);
      } else {
        if (!single) return; // Preserve the complete physical input path.
        if (s.action || s.queue.length || s.player.flight || s.stop) return reject('收招后可再出招');
        const p=s.player, directed=s.move.x || s.move.y;
        c=setupTrack(s,single,single.finish ? studyFor(single.studyId).inputs.at(-1)[2] : 0,
          {dx:directed?s.move.x:p.fx,dy:directed?s.move.y:p.fy});
        choices=A.learnedCombos(config).filter(r=>r.path[0]===id);
      }
    }
    c.used.push({id,slot});
    c.phase=0;
    c.choices=choices.map(r=>r.id);
    if (row) {
      c.combo=row.id;
      c.next=c.used.length;
      c.name=studyFor(row.studyId).inputs[c.next-1][1];
      c.abilityId=single?.id || c.used.find(part=>library.ability(part.id))?.id || id;
      if (c.next===row.path.length) {
        c.name=row.name;
        c.routeId='skill.'+row.id;
        c.outcomeId=row.id;
        c.choices=[];
        s.cooldowns[c.routeId]=s.clock+config.cooldown;
      }
    }
    if (s.trialId) c.trial=(row || single)?.family===s.trialId;
    if (c.used.length===1 || c.used.length===2 && !library.ability(c.used[0].id))
      A.emit(s,'attack_start',c.name,meta(c));
    return recordInput(s,c,slot,id);
  }

  function revise(s,config) {
    const c=s.practiceCast;
    const superseded=source=>source.used.some(k=>config.slots[k.slot]!==k.id ||
      A.libraryFor(config).ability(k.id) && !A.gate(config,k.id).ok) ||
      source.combo && !A.gate(config,'skill.'+source.combo).ok;
    if (s.vines) {
      s.vines=s.vines.filter(q=>{
        if (!q.source || !superseded(q.source)) return true;
        const t=s.targets.find(t=>t.reaction?.bind?.castId===q.vine.castId);
        if (t) release(t);
        return false;
      });
      if (!s.vines.length) delete s.vines;
    }
    if (!c?.learned || c.delivery==='trial') return;
    if (superseded(c)) {
      if (c.transfer) { delete s.practiceCast; return; }
      // Editing the kit can interrupt a wind-up. Already launched objects
      // retain their original point of release, target policy and hit IDs.
      const study=studyFor(c.id);
      const movingWave=c.delivery==='tide' && !c.settle && c.next===study.inputs.length &&
        c.t>=(c.id==='tide' ? study.contact : study.join);
      if (!s.legacyMotion && s.sequence && (c.aim && c.t<study.contact || c.bolt || movingWave)) {
        detach(s,c,study,true);
        return;
      }
      endCast(s,true);
      s.stop=0;
    } else c.choices=c.choices.filter(id=>A.gate(config,'skill.'+id).ok);
  }

  function dropControl(t) {
    delete t.control; delete t.roll;
    t.stun=0;
    t.reaction={base:t.z,age:0,push:0,lift:t.z,hang:t.z ? 14 : 0};
  }

  function endCast(s,interrupted=false) {
    const c = s.practiceCast;
    if (!c) return;
    if (interrupted) for (const target of s.targets)
      if (target.reaction?.authored?.castId===c.castId) dropControl(target);
    const p = s.player;
    if (p.z) {
      p.z = p.vz = 0;
      W.move(s,p,0,0); // A cancelled leap still needs a legal landing.
    }
    if (!interrupted && !c.detached && !c.landing && c.next===studyFor(c.id).inputs.length && !c.confirmedTargets.length)
      A.emit(s,'miss',c.name+' · 未命中',meta(c));
    A.emit(s,'finish',c.name+(interrupted ? ' · 中止' : ' · 收招'),meta(c));
    s.action = s.shape = null;
    delete s.practiceCast;
    delete s.sequence;
  }

  function equip(s,config,id) {
    if (id !== null && !canEquip(config,id)) return false;
    if (s.practiceCast) {
      endCast(s,true);
      s.stop = 0;
    }
    if (s.vines) {
      for (const t of s.targets) if (t.control === 'bound') release(t);
      delete s.vines;
    }
    s.history.length = 0;
    if (id === null) delete s.practiceId;
    else s.practiceId = id;
    A.emit(s,'practice',id ? '大招试练 · '+title(id) : '已返回原配招',{practiceId:id});
    return true;
  }

  // Buffered inputs remain available throughout the lead-in. A prompt uses
  // the active branch's path and accepted edges, independent of key layout.
  function offer(s,config) {
    const c = s.practiceCast;
    if (!c || c.closed || c.transfer || s.stop) return null;
    if (c.learned && s.practiceId)
      config=A.settings(config,{slots:find(s.practiceId).street.map(id=>id==='rush'?'dash':id)});
    const study=studyFor(c.id), next=study.inputs[c.next];
    const choices=c.learned ? branches(s,c,config) : [];
    if (c.learned ? !choices.length : !next) return null;
    const due=c.learned ? Math.min(...choices.map(o=>o.due)) : next[2];
    const span=Math.min(config.window,study.decisionSpan?.[1]===due ? due-study.decisionSpan[0] : 12);
    const remaining = due-c.t;
    if (remaining <= 0 || remaining > span) return null;
    const keys=c.learned ? [...new Set(choices.map(o=>o.slot))] : [next[0]-1];
    const length=c.learned ? Math.max(...choices.map(o=>o.row.path.length)) : study.inputs.length;
    const accepted=c.learned ? c.used.length : c.next;
    return {keys,...A.offerTiming(s,config,length,accepted,span,span-remaining)};
  }

  function press(s,config,slot) {
    const preset = find(s.practiceId), key = preset.street[slot];
    // New approvals are regular skills. The hidden test adapter translates
    // their historical row into a normal loadout instead of adding a picker.
    if (preset.delivery==='thunder' || preset.delivery==='tide') {
      const slots=preset.street.map(id=>id==='rush'?'dash':id);
      return input(s,A.settings(config,{slots}),slot) ?? A.input(s,A.settings(config,{slots}),slot);
    }
    function reject(text) {
      A.emit(s,'rejected',text,{slot,practiceId:preset.id});
      return false;
    }
    let c = s.practiceCast;
    if (c) {
      const next = studyFor(c.id).inputs[c.next];
      if (c.closed || !next) return reject('收招后可再出招');
      if (slot !== next[0]-1) {
        c.closed = true;
        return reject('顺序中断 · 请重新起手');
      }
      c.next++;
      c.phase = 0;
      c.name = next[1];
      if (c.next === preset.keys.length) {
        c.routeId = entry(c.id);
        c.name = preset.title;
        c.outcomeId = c.id;
        s.cooldowns[c.routeId] = s.clock+config.cooldown;
      }
    } else {
      if (s.action || s.queue.length || s.player.flight || s.stop) return reject('收招后可再出招');
      if (key === 'rush' || key === 'jump') {
        // Use the real physical handler with a fixed branch and no routes.
        const slots = [null,null,null];
        slots[slot] = key === 'rush' ? 'dash' : key;
        return A.input(s,A.settings(null,{guided:true,slots,weights:{slide:0}}),slot);
      }
      const start = key === 'start', basic = key === 'windpunch' || key === 'quake';
      const id = start || basic ? preset.id : key, study = studyFor(id);
      const initial = basic ? study.inputs.at(-1)[2] : 0;
      const directed = s.move.x || s.move.y;
      c = s.practiceCast = {
        id,castId:'cast-'+(++s.castSeq),routeId:null,outcomeId:start ? preset.icons[slot] : key,
        name:preset.slots[slot],abilityId:preset.element,masteryOpen:false,hitIds:{},confirmedTargets:[],
        dx:directed ? s.move.x : s.player.fx,dy:directed ? s.move.y : s.player.fy,
        t:initial-1,initial,next:start ? 1 : study.inputs.length,phase:0,
        closed:start && s.clock < (s.cooldowns[entry(id)] || 0),basic
      };
      s.lastGust = null;
      s.player.recover = 0;
      A.emit(s,'attack_start',c.name,meta(c));
    }
    return recordInput(s,c,slot,preset.icons[slot]);
  }

  // A missed jump branch lands without a shockwave. A gathered palm that
  // receives no jump hands the shared pose back to the independent throw.
  function missedCue(s,c) {
    c.closed = true;
    if (c.id === 'falling') {
      c.landing = true;
      c.landingAt=c.t+1;
      c.next = studyFor(c.id).inputs.length;
    } else if (c.id === 'rising' && c.next === 2) {
      if (c.learned) {
        c.bridge={id:c.id,t:c.t,dx:c.dx,dy:c.dy};
        c.initial=64;
        c.delivery='orb';
        c.combo=null;
        c.choices=[];
        c.abilityId='orb';
      }
      c.id = c.outcomeId = 'orb';
      c.t = 63;
      c.next = 1;
    } else if (c.learned) {
      // A missed launch leaves the slide or the dash to decelerate and the
      // feet to settle. The unclaimed strike never enters its active frames.
      c.settle={age:0,z:s.player.z,vx:s.player.vx,vy:s.player.vy};
      c.choices=[];
    } else endCast(s);
  }

  function hit(s,c,study,shape,target,bind=false) {
    const hit = {...study.response,stop:study.hold,...(bind ? {bind:c.id} : {})};
    if (bind && c.vine.timeScale) hit.bindScale=c.vine.timeScale;
    if (c.trial && c.id==='rising') hit.push=12;
    if (c.delivery==='thunder' || c.delivery==='tide') {
      hit.authored=c.id;
      hit.offset=c.id==='thunder' ? Math.max(0,c.t-study.contact) : 0;
      if (c.id==='tidecall') Object.assign(hit,{push:82,lift:6.5,hang:37});
    }
    W.contact(s,c,{id:c.outcomeId,name:c.name,tint:shape.tint,hit},shape,target);
    if (c.confirmedTargets.includes(target.id)) {
      c.impact ??= {impactX:target.x,impactY:target.y,impactAt:c.t};
      if (c.delivery==='thunder') c.strikes.push({at:c.t,x:target.x,y:target.y,targetId:target.id});
    }
  }

  // Use the artist's response as a local displacement curve. The street
  // solver clips every step, including the long suspension and final drop.
  function react(s,t,reaction) {
    const track=reaction.authored, age=reaction.age+track.offset;
    if (t.tags['tag:invulnerable']) { dropControl(t); return true; }
    const art=A.arts[track.id], base={x:0,y:0};
    const pose=art.react(age,base);
    const oldZ=t.z, offset=art.react(track.offset,base).x;
    const travel=pose.x-offset;
    const u=Math.min(1,reaction.age/6);
    t.z=Math.max(0,pose.z*(track.offset ? u : 1)+reaction.base*(1-u));
    t.vz=t.z-oldZ;
    t.roll=(pose.roll || 0)*(t.dx<0 ? -1 : 1);
    t.control=pose.control ?? null;
    t.flash=pose.flash || 0;
    t.recover=pose.recover || 0;
    t.stun=pose.stun || 0;
    const stride=travel-track.travel;
    track.travel=travel;
    if (stride) W.move(s,t,t.dx*stride,t.dy*stride);
    else t.vx=t.vy=0;
    if (oldZ>0 && !t.z) W.effect(s,'land',t,t.dx,t.dy,'#d8ba91',.52,16);
    if (age>=Math.max(art.study.response.hang,art.study.response.span,60) && !t.control && !t.z) {
      delete t.control; delete t.roll; delete reaction.authored;
      reaction.push=0; reaction.hang=0;
    }
    return true;
  }

  function traverse(s,c,study,origin,from,to,width,height,tint) {
    const {dx,dy}=c;
    const shape=s.shape={x:origin.x+dx*from,y:origin.y+dy*from,z:0,shape:'lane',
      dx,dy,reach:Math.max(0,to-from),width,tint};
    for (const target of s.targets) {
      if (Object.hasOwn(c.hitIds,target.id) || target.z>height || !W.touches(shape,target) ||
          W.blocked(s,origin,target)) continue;
      hit(s,c,study,shape,target);
    }
  }
  function tide(s,c,study,q) {
    const combo=!!c.combo, front=A.arts[c.id].frontAt(q.t);
    if (!front || combo && q.t<study.contact || !combo && q.t<study.join) return;
    const correction=c.corrections.at(-1);
    const origin={x:c.originX+(correction?.x || 0),y:c.originY+(correction?.y || 0)};
    const rear=combo ? front-61 : front-20;
    traverse(s,c,study,origin,Math.max(0,rear),front,combo?19:12,combo?36:12,'#82e7ff');
  }

  // Mirror the K4 ground march and the K5 accents in thunder.js. One
  // resolved contact per target. The subsequent pulses only anchor light.
  const march=[[18,-54],[21,-24],[25,14],[28,44],[31,70],[34,106],[37,140],[40,172],[44,210],[47,246],[51,288]];
  const volley=new Set([146,186,222,256,288,318,344,368,390,440,453]);
  function thunder(s,c,study,q) {
    const {t}=q;
    if (c.id==='thunderseed') {
      if (t===56) {
        const origin={x:s.player.x,y:s.player.y};
        const reach=clearReach(s,origin,c,Math.max(0,272-(rootAt(study,t).x-study.x[0][1])));
        c.bolt={origin,reach};
      }
      if (!c.bolt) return;
      const {origin,reach}=c.bolt;
      q.endX=origin.x+reach*c.dx; q.endY=origin.y+reach*c.dy;
      if (t===study.contact) traverse(s,c,study,origin,0,reach,9,32,'#c6acff');
    } else if (c.id==='thunderfall') {
      if (t===11) {
        const correction=c.corrections.at(-1);
        c.bolt={x:c.originX+(correction?.x || 0),y:c.originY+(correction?.y || 0)};
      }
      const i=march.findIndex(([at])=>at===t);
      if (i>=0) traverse(s,c,study,c.bolt,march[i][1]-16,march[i][1]+16,19,56,'#caafff');
    } else if (t>=study.contact && t<=453) {
      if (t<=440) traverse(s,c,study,s.player,-28,88,35,62,'#c59bff');
      if (volley.has(t)) for (const target of s.targets) {
        if (target.reaction?.authored?.castId===c.castId && !target.tags['tag:invulnerable'] &&
            !c.strikes.some(mark=>mark.at===t && mark.targetId===target.id))
          c.strikes.push({at:t,x:target.x,y:target.y,targetId:target.id});
      }
    }
  }

  function clearReach(s,origin,{dx,dy},reach) {
    const b=s.map.bounds;
    for (let d=1;d<=reach;d++) {
      const p={x:origin.x+d*dx,y:origin.y+d*dy};
      if (p.x<b.x || p.x>b.x+b.w || p.y<b.y || p.y>b.y+b.h || W.blocked(s,origin,p)) return d-1;
    }
    return reach;
  }

  // The throw and the runners commit once, at release. Misses terminate at
  // the first street obstacle or the edge of the active lane.
  function aim(s,c,reach,width,vertical,tint) {
    const {x,y} = s.player, {dx,dy} = c;
    const shape = {x,y,z:0,dx,dy,shape:'lane',reach,width,tint};
    const target = s.targets.slice().sort(W.nearest(shape)).find(t =>
      t.z <= vertical && W.touches(shape,t) && !W.blocked(s,shape,t));
    const end = {x:x+reach*dx,y:y+reach*dy};
    if (target) {
      end.x = target.x-target.r*dx;
      end.y = target.y-target.r*dy;
    } else {
      const d=clearReach(s,shape,c,reach);
      end.x=x+d*dx; end.y=y+d*dy;
    }
    return {shape,end,vertical,targetId:target?.id,r:target?.r || 0};
  }

  function landShot(s,c,study,bind) {
    const {targetId,shape,end,vertical} = c.aim;
    const target = s.targets.find(t=>t.id===targetId);
    s.shape = shape;
    if (target && target.z<=vertical && W.touches(shape,target) && !W.blocked(s,shape,target) &&
        Math.hypot(target.x-end.x,target.y-end.y) <= target.r+shape.width)
      hit(s,c,study,shape,target,bind);
  }

  function throwOrb(s,c,study,q) {
    const {t} = q, {release,contact} = study;
    if (t <= release) {
      const hand = A.performance.hand(s.player,q);
      q.projectile = {...hand,release,phase:t===release ? 'flight' : 'held',trail:[]};
      if (t === release) {
        c.origin = hand;
        c.aim = aim(s,c,c.trial ? 212 : 126,8,32,'#71f6d1');
        if (c.trial) {
          q.projectile.miss=!c.aim.targetId;
          q.projectile.arrival=q.projectile.miss ? 132 : contact;
        }
      }
      return;
    }
    const {end,r} = c.aim, last = c.projectile;
    if (t===contact && (!c.trial || c.aim.targetId)) {
      landShot(s,c,study,false);
      if (c.trial && !c.confirmedTargets.length) {
        // Losing a previously selected target cannot transfer its hit to a
        // bystander. Carry the visual only, from that precise contact point.
        const {shape}=c.aim;
        const spent=(end.x-shape.x)*c.dx+(end.y-shape.y)*c.dy;
        const d=clearReach(s,end,c,Math.max(0,shape.reach-spent));
        c.runout={from:{x:end.x,y:end.y-21},to:{x:end.x+d*c.dx,y:end.y-21+d*c.dy}};
      }
    }
    const miss=c.trial && (!c.aim.targetId || !!c.runout);
    const arrival=miss ? 132 : contact;
    const trail = t-arrival<12 ? [[last.x,last.y],...last.trail.slice(0,11)] : [];
    q.projectile = c.runout ?
      projectileAt({release:contact,contact:arrival},t,c.runout.from,c.runout.to,0,0,trail) :
      projectileAt(miss ? {release,contact:arrival} : study,t,c.origin,
        {x:end.x,y:end.y-21},r*c.dx,r*c.dy,trail);
    if (c.trial) Object.assign(q.projectile,{miss,arrival,release});
    if (t >= arrival && !c.confirmedTargets.length) q.projectile.phase = 'spent';
  }

  // The caster and the plant have distinct recovery clocks. Control, wilt and
  // pulses persist on the contacted entity even after the player walks away.
  function release(t) {
    delete t.control;
    delete t.pulse;
    if (t.reaction) delete t.reaction.bind;
    t.stun = 0;
  }
  function bindStep(t,reaction,age) {
    const bind = reaction.bind, scale=bind.timeScale || 1;
    const pose = A.arts[bind.id].react(age*scale,bind);
    if (!pose.control) { release(t); return; }
    Object.assign(t,{control:pose.control,pulse:pose.pulse,flash:pose.flash,
      recover:pose.recover,stun:Math.ceil(pose.stun/scale)});
    bind.shiver = pose.x-bind.x;
  }
  function stepVines(s) {
    s.vines = s.vines.filter(q => {
      const t = s.targets.find(target=>target.id===q.vine.targetId);
      if (!t || t.reaction?.bind && t.reaction.bind.castId !== q.vine.castId) return false;
      if (t.tags['tag:invulnerable']) { if (t.control) release(t); return false; }
      const study=studyFor(q.id);
      q.t++; q.worldTick=s.tick;
      const age=(q.t-study.contact)*(q.vine.timeScale || 1);
      if (!s.legacyMotion && !t.reaction?.bind && age<study.unbind-study.contact) return false;
      return age<=study.end-study.contact;
    });
    if (!s.vines.length) delete s.vines;
  }
  function plant(s,c,study,q) {
    if (q.t === study.join) {
      const hand = A.performance.hand(s.player,q);
      const combo=study.inputs.length>1;
      c.aim = aim(s,c,c.trial ? (combo ? 148 : 96) : combo ? 78 : 34,
        c.trial ? (combo ? 11 : 9) : 6,8,'#c6d578');
      c.vine = {from:hand,to:c.aim.end,castId:c.castId};
      if (c.trial) c.vine.timeScale=2/3;
    }
    if (!c.aim) return;
    // The runner can follow the recoil of its own dash target. Its identity
    // is still fixed at planting and the lane/cover checks still apply.
    if (c.learned && q.t<=study.contact) {
      const target=s.targets.find(t=>t.id===c.aim.targetId);
      if (target && W.touches(c.aim.shape,target) && !W.blocked(s,c.aim.shape,target)) {
        c.aim.end.x=target.x-target.r*c.dx;
        c.aim.end.y=target.y-target.r*c.dy;
      }
      // The projected palm can overshoot a nearby barrier. Keep the ground
      // runner on the reachable side, while retaining the actual hand socket.
      if (!s.legacyMotion) {
        const {shape,end}=c.aim, {from}=c.vine;
        const distance=(end.x-from.x)*c.dx+(end.y-from.y)*c.dy;
        if (distance<1 || W.blocked(s,shape,from)) {
          const front=(end.x-shape.x)*c.dx+(end.y-shape.y)*c.dy;
          const d=Math.max(0,Math.min(10,front-3));
          c.vine.hand ??= from;
          c.vine.from={x:shape.x+c.dx*d,y:shape.y+c.dy*d};
        }
      }
    }
    q.vine = c.vine;
    if (q.t !== study.contact) return;
    landShot(s,c,study,true);
    if (c.confirmedTargets.length) {
      c.vine.targetId = c.confirmedTargets[0];
      const source=c.learned ? {used:c.used,combo:c.combo} : null;
      (s.vines ??= []).push({...q,source});
    }
  }

  function strike(s,c,study,q) {
    const action = actionAt(c.id,study,q.t,at => c.basic ? 0 : rootAt(study,at-1).z,c.confirmedTargets);
    if (action) s.action = {...action,dx:c.dx,dy:c.dy,inputId:c.inputId,castId:c.castId};
    if (q.t < study.contact || !action) return;
    const motion = A.motionById(action.motionId), o = A.outcomeById(action.outcomeId);
    const shape = A.contactShape(motion,o,action.age,s.player,c);
    if (shape) {
      if (c.trial && c.id==='rising') Object.assign(shape,{reach:65,angle:82});
      shape.tint = study.tint;
      c.lastShape = s.shape = shape;
      for (const t of s.targets) {
        if (Object.hasOwn(c.hitIds,t.id) || !W.touches(shape,t) ||
            Math.abs(t.z-shape.z) > (c.id==='falling' ? 16 : 32) || W.blocked(s,shape,t)) continue;
        hit(s,c,study,shape,t);
      }
    }
    s.action.lastShape = c.lastShape;
    if (c.id === 'falling') {
      c.ground ??= {impactX:s.player.x,impactY:s.player.y};
      Object.assign(q,c.ground);
    }
  }

  // Candidate wind gathers visible, unbound actors toward the advancing
  // pocket. This is world movement only. The uppercut still tests its arc.
  function gather(s,c,q) {
    if (!q.committed || q.t<42 || q.t>98) return;
    const p=s.player,x=p.x+34*c.dx,y=p.y+34*c.dy,radius=104;
    q.pull={x,y,radius,targets:[]};
    for (const target of s.targets) {
      if (target.z>32 || target.control || target.tags['tag:invulnerable'] ||
          W.blocked(s,p,target) || W.blocked(s,{x,y},target)) continue;
      const u=x-target.x,v=y-target.y,d=Math.hypot(u,v);
      if (d>=radius || d<.001) continue;
      const strength=(1-d/radius)**2, step=Math.min(d,1.1*strength);
      target.home ??= {x:target.x,y:target.y};
      target.reaction ??= {age:0,base:target.z,push:0,lift:0,hang:0};
      target.dx ??= 0; target.dy ??= 0;
      W.move(s,target,u*step/d,v*step/d);
      q.pull.targets.push({targetId:target.id,x:target.x,y:target.y,strength});
    }
  }

  // A release owns a world-space player snapshot, cast evidence and its own
  // effect clock. The active actor and a later hit test never share a shape.
  function tickTail(s,tail) {
    const {cast:c,sequence:q}=tail, study=studyFor(c.id);
    q.t=++c.t;
    q.worldTick=s.tick;
    if (study.strike) {
      const a=actionAt(c.id,study,c.t,t=>c.basic ? 0 : rootAt(study,t-1).z,c.confirmedTargets);
      tail.action=a && {...a,dx:c.dx,dy:c.dy,inputId:c.inputId,castId:c.castId};
    } else {
      const activeShape=s.shape;
      if (c.delivery==='orb') {
        throwOrb(s,c,study,q);
        c.projectile=q.projectile;
      } else if (c.delivery==='thunder' && (c.id==='thunderfall' || c.bolt)) thunder(s,c,study,q);
      else if (c.delivery==='tide') tide(s,c,study,q);
      else if (c.delivery==='bind') plant(s,c,study,q);
      s.shape=activeShape;
    }
    q.targetId=c.confirmedTargets[0] ?? null;
    if (!c.ground) Object.assign(q,c.impact);
    if ((c.delivery==='bind' ? c.t===study.contact : c.t===study.end) && !c.confirmedTargets.length)
      A.emit(s,'miss',c.name+' · 未命中',meta(c));
  }
  function stepTails(s) {
    if (s.tails) {
      s.tails=s.tails.filter(tail=>{
        if (tail.trialDelivery) return true;
        if (tail.sequence.t>=studyFor(tail.sequence.id).end) return false;
        tickTail(s,tail);
        return tail.cast.delivery!=='bind' || tail.sequence.t<tail.sequence.contact;
      });
      if (!s.tails.length) delete s.tails;
    }
    const q=s.idleReturn;
    if (q) {
      if (s.move.x || s.move.y || s.action || s.practiceCast || ++q.t>=q.until) delete s.idleReturn;
      else q.settle=(q.t-q.start)/(q.until-q.start);
    }
  }
  function detach(s,c,study,editing=false) {
    const q=s.sequence;
    if (!editing && !s.move.x && !s.move.y && !s.queue.length)
      s.idleReturn={id:c.id,dx:c.dx,dy:c.dy,t:c.t+1,start:c.t,until:Math.min(study.end,c.t+20),
        settle:0,trial:!!c.trial,idle:true,live:true};
    // Bound plants already have a target-owned lifetime in stepVines.
    if (c.vine) {
      const plant=s.vines?.find(row=>row.vine.castId===c.castId);
      if (plant) plant.detached=true;
    }
    if ((c.delivery!=='bind' || c.t<study.contact) && c.t<study.end) {
      c.detached=true;
      const tail={cast:c,player:{...s.player},sequence:{...q,detached:true,worldRate:1}};
      (s.tails ??= []).push(tail);
      if (!editing) tickTail(s,tail);
    }
    endCast(s);
  }

  function advance(s,config) {
    W.stepScene(s);
    const c = s.practiceCast, p = s.player;
    const next = studyFor(c.id).inputs[c.next];
    if (!c.settle && next && c.t+1 >= next[2]) missedCue(s,c);
    if (!s.practiceCast) return;
    if (c.settle) {
      const v=c.settle, u=++v.age/12, oldZ=p.z;
      p.z=v.z*(1-u*u); p.vz=p.z-oldZ;
      W.move(s,p,v.vx*(1-u),v.vy*(1-u));
      if (s.sequence) {
        s.sequence.settle=u;
        if (!s.legacyMotion) Object.assign(s.sequence,{worldRate:1,worldTick:s.tick});
      }
      if (u===1) endCast(s);
      return;
    }
    const study = studyFor(c.id);
    if (c.learned && !s.legacyMotion && !c.landing && c.t>=releaseFrame(c.id,study)
        && c.t<study.end && s.sequence) { detach(s,c,study); return; }
    const t = ++c.t;
    if (t > (study.recoverAt ?? study.end) || (c.landing && !p.z)) { endCast(s); return; }
    const root = rootAt(study,t), previous = t===c.initial ? root : rootAt(study,t-1);
    let step = root.x-previous.x;
    const oldZ = p.z;
    if (c.trial && c.id==='rising' && c.routeId && t>68 && t<=106) step+=30/38;
    const z = c.basic ? 0 : Math.max(0,root.z+(c.zOffset || 0)*Math.max(0,1-(t-c.initial)/8));
    Object.assign(p,{fx:c.dx,fy:c.dy,turn:0,z,vz:z-oldZ});
    W.move(s,p,c.dx*step,c.dy*step);
    if (!z) p.walk += Math.hypot(p.vx,p.vy)*.15;
    if (study.dust?.includes(t)) W.effect(s,'dust',p,-c.dx,-c.dy,'#bacbcc',.42,16,0,c.id);
    if (oldZ && !z) {
      W.effect(s,'land',p,c.dx,c.dy,'#bcd4d4',.65,22,0,c.id);
      A.emit(s,'land','落地',meta(c));
    }
    s.action = s.shape = null;
    if (c.landing) {
      if (c.learned && t-c.landingAt<8 && s.sequence) s.sequence.settle=(t-c.landingAt+1)/8;
      else delete s.sequence;
      return;
    }
    const q = s.sequence = {id:c.id,t,dx:c.dx,dy:c.dy,contact:study.contact,peak:study.peak,
      worldTick:s.tick,worldRate:offer(s,config)?.rate ?? 1,live:true,committed:c.next===study.inputs.length};
    if (c.learned) {
      if (!s.legacyMotion) Object.assign(q,{trial:!!c.trial,castId:c.castId,detached:false});
      const d=root.x-study.x[0][1], prior=c.corrections.at(-1);
      const x=p.x-c.originX-c.dx*d, y=p.y-c.originY-c.dy*d;
      if (Math.hypot(x-(prior?.x || 0),y-(prior?.y || 0))>1e-6) c.corrections.push({at:t,x,y});
      Object.assign(q,{originX:c.originX,originY:c.originY,corrections:c.corrections,
        strikes:c.strikes,confirmedTargets:c.confirmedTargets});
      if (c.bridge && t-c.initial<8) q.bridge={...c.bridge,weight:(8-t+c.initial)/9};
    }
    if (c.trial && c.id==='rising') gather(s,c,q);
    if (study.strike) strike(s,c,study,q);
    else if (c.delivery==='orb' || c.id === 'orb') {
      throwOrb(s,c,study,q);
      c.projectile = q.projectile;
    } else if (c.delivery==='thunder') thunder(s,c,study,q);
    else if (c.delivery==='tide') tide(s,c,study,q);
    else if (c.delivery==='bind' || c.id==='briarbind' || c.routeId) plant(s,c,study,q);
    if (c.learned) {
      q.targetId=c.confirmedTargets[0] ?? null;
      if (!c.ground) Object.assign(q,c.impact);
    }
  }

  A.practice = Object.freeze({list,find,canEquip,signature,skillSignature,equip,press,input,revise,offer,advance,
    transfer,stepTails,bindStep,stepVines,release,react});
})();
