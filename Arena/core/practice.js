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
  // These are the fixed-key kits encoded by practice tapes v5/v8/v11.
  // Later admissions use the ordinary learned-slot path, including strikes
  // that borrow a physical opener or a single from another family.
  const archivedKits=new Set(['rising','falling','drive','orb','briar','thunder','tide']);
  const list = Object.freeze(A.artLibrary.filter(row=>archivedKits.has(row.id) && row.delivery!=='authored').map(row => {
    const study = studyFor(row.id), error = issue(row,study);
    if (error) return Object.freeze({...row,error:row.title+' · '+error,keys:Object.freeze([])});
    const slots = row.street.map(k=>labels[k]);
    for (const [key,label] of study.inputs) slots[key-1] = label;
    const glyphs = row.street.map((k,i)=>icons[k] || (A.skillLibrary?.ability(k) ? k : slots[i]==='跳跃' ? 'jump' : 'dash'));
    return Object.freeze({...row,minimum:parseInt(row.tier,10),family:families[row.element],
      keys:Object.freeze(study.inputs.map(([key]) => key-1)),slots:Object.freeze(slots),icons:Object.freeze(glyphs)});
  }));
  const find = id => list.find(item => item.id === id);
  function canEquip(config,id) {
    const preset=find(id);
    if (!(config.guided && config.mode==='free' && config.tier>=preset?.minimum)) return false;
    // The final projection replaces the provisional one after this adapter
    // loads. Only pre-library players rely entirely on the old descriptor.
    const library=A.skillLibrary;
    return !library || !!(preset.kind==='combo' ? library.combo(id) : library.ability(id));
  }
  const title = id => find(id)?.title ?? A.arts[id]?.title;
  const meta = c => ({...(c.learned ? {skillId:c.burstId && !c.routeId ? c.burstId : c.id} : {practiceId:c.id}),cast_id:c.castId,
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
  function skillSignature(key,legacy=false,previous=false) {
    const row=key.startsWith('skill.') ? A.skillLibrary.combo(key.slice(6)) : A.skillLibrary.ability(key);
    if (!row) return;
    const m=studyFor(row.studyId);
    if (!m) return;
    if (!legacy) {
      const art=A.arts[row.studyId], samples=[], authored=row.delivery==='authored';
      if (art?.frontAt || art?.react) {
        const base={x:0,y:0};
        for (let t=0;t<=Math.max(m.end,m.response?.span ?? 0,m.response?.hang ?? 0);t++) {
          const r=art.react?.(t,base);
          const sample=[art.frontAt?.(t),r?.x,r?.z,r?.stun,r?.control];
          if (!previous && row.acceptedRevision>0 && art.waterAt) sample.push(art.waterAt(t));
          if (authored) sample.push(r?.dx,r?.roll,r?.bury);
          samples.push(sample);
        }
      }
      // Keep v12's exact signature for old takes and unchanged actions.
      // Bind current revisions, active control time and equipment lifetime
      // independently of menu labels, decorative poses and effect layers.
      const release=authored ? A.trialDelivery?.releaseFrame?.(row.studyId) : releaseFrame(row.studyId,m);
      const parts=[authored && !previous ? 3 : 2,key,row.studyId,row.tier,row.element,row.delivery,row.path,row.finish,
        m.inputs.map(([slot,,at])=>[slot,at]),m.x,m.z,m.air,m.dash,m.join,m.release,m.contact,m.hold,
        m.end,release,m.unbind,m.decisionSpan,m.strike,m.fade,m.response,samples];
      if (!previous && row.acceptedRevision>0) parts.push(row.acceptedRevision);
      if (art?.plan?.contact?.zones) parts.push(art.plan.contact.zones);
      if (art?.plan?.contact?.cover!==undefined) parts.push(['cover-v1',art.plan.contact.cover]);
      if (art?.plan?.contact?.detached===true) parts.push('detached-zones-v1');
      if (art?.plan?.contact?.zoneVariants) parts.push(['zoneVariants',art.plan.contact.zoneVariants]);
      if (m.gather) parts.push(['gather',m.gather]);
      if (m.carry) parts.push(['carry',m.carry]);
      if (m.strides) parts.push(['strides-v1',m.strides]);
      if (m.pursuit) parts.push(['pursuit-v1',m.pursuit]);
      if (m.hover) parts.push(['hover',m.hover,m.airFallback]);
      if (m.handback) parts.push(['handback',m.handback]);
      if (m.intercept) parts.push(['intercept-v1',m.intercept]);
      if (m.surge) parts.push(m.surge);
      if (authored) {
        if (row.airStep) parts.push('airStep');
        const state=A.trialDelivery?.stateFor?.(row.studyId);
        if (state) parts.push([state.at,state.ticks,state.spend]);
        if (state?.field==='emberStock')
          parts.push(['ember-reserve-v1',art.plan.contact,A.trialDelivery.emberFlight]);
        const second=art?.second;
        if (second) parts.push([second.inputs.map(([slot,,at])=>[slot,at]),second.join,second.contact,
          second.z,second.recoverAt,second.end]);
        if (art?.flightAt) {
          parts.push([art.flightEnd,art.lastHit]);
          for (let t=0;t<=art.flightEnd;t++) {
            const {distance,z}=art.flightAt(t);
            parts.push([distance,z]);
          }
        }
      }
      return checksum(parts);
    }
    return checksum([1,key,row.studyId,row.tier,row.element,row.delivery,row.path,row.finish,
      m.inputs,m.x,m.z,m.air,m.dash,m.join,m.release,m.contact,m.hold,m.peak,m.end,m.recoverAt,
      m.unbind,m.decisionSpan,m.beats.map(([t])=>t),m.strike,m.fade,m.response]);
  }

  // A three-press strike can borrow a complete native second action. Resolve
  // its branch by the study's key, independent of slot order and weights.
  function physicalPrefix(row,study) {
    const art=A.arts?.[row.studyId], [first,second]=row.path;
    if (row.delivery!=='strike' || row.path.length!==3 || art?.plan?.delivery!=='strike' ||
        !(first==='dash' && second==='jump' || (first==='dash' || first==='jump') && second==='attack')) return;
    const key=study.inputs[1][0], branch=art.inputSources?.find(part=>part.key===key)?.branch;
    if (A.catalog.abilities.find(a=>a.id===second)?.outcomes.includes(branch)) return A.outcomeById(branch);
  }

  // Match the native takeoff gate in both the prompt and buffered key path.
  // An aerial dash cannot restart a jump on the second key or reserve
  // another takeoff through a buffered dash → attack → jump prefix.
  function canOpen(s,row) {
    return s.legacyMotion || !row.path.includes('jump',1) || (s.jumpId===null && !s.player.z) ||
      !physicalPrefix(row,studyFor(row.studyId));
  }

  // Native body skills start normally. An eligible second edge transfers
  // their real root at the matching height or travel phase. A queued opener
  // can still commit the entire authored track before its first simulation tick.
  function nativeOpener(s,config,abilityId) {
    if (s.queue.length>1 || (s.action && s.queue.length)) return;
    const a=s.action || s.queue[0];
    // Buffer a real melee contact the same way across the natural and
    // extended reaches. Only the opener's own confirmed hit qualifies.
    const meleeStop=s.stop>0 && !s.legacyMelee && a?.confirmedTargets?.length>0 &&
      A.approachFor(a.abilityId,a.outcomeId);
    const buffer=!s.legacyMotion && (a?.abilityId==='dash' || meleeStop);
    if (s.stop && !buffer) return;
    if (!a?.learnedPaths?.length || a.routeId || s.history.at(-1)?.inputId!==a.inputId) return;
    const route=A.learnedCombos(config).find(row=>a.learnedPaths.includes(row.id) &&
      row.path[1]===abilityId && s.clock>=(s.cooldowns['skill.'+row.id] || 0));
    if (!route || !canOpen(s,route)) return;
    const m=A.motionById(a.motionId), age=a.age || 0, join=A.handoff(m);
    if (age>=join+Math.min(12,config.window,m.duration-join)) return;
    if (meleeStop) A.recordApproach(s);
    const study=studyFor(route.studyId), cue=study.inputs[1][2];
    // The fire cue can be buffered before takeoff or pressed at the very
    // end of the native offer. Never rewind or skip a real jump sample.
    if (study.hover) return {route,initial:Math.max(cue,age+1),opener:a,transfer:true};
    const prefix=!s.legacyMotion && physicalPrefix(route,study);
    const pair=!s.legacyMotion && route.element==='E-08' && route.delivery==='strike' && route.path.length===2;
    if (prefix || pair) {
      // Resolve an offered native triple before a two-key body suffix.
      // Read the actual slot again after a mid-jump rebind.
      const slot=config.slots.indexOf(abilityId);
      if (A.guidedWindow(s,config)?.routes?.[slot]?.path.length===3) return;
      if (prefix) return {route,initial:cue,opener:a,transfer:true,prefix};
    }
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
    if (pair && a.abilityId==='jump' && abilityId==='attack') {
      // The second press commits the steered jump's live heading. Keep
      // the native history edge intact and rebase the new root on that axis.
      const {x,y}=s.move,directed=!!(x || y);
      return {route,initial,opener:{...a,directed,dx:directed?x:s.player.fx,dy:directed?y:s.player.fy}};
    }
    return {route,initial,opener:a};
  }

  // Accept edges on their real input tick. Continue the chosen collision-
  // checked dash through contact, including hit stop, before taking its root.
  function transfer(s,cast) {
    const c=s.practiceCast, a=s.action;
    if (!a || a.age<A.handoff(A.motionById(a.motionId))) return;
    const carry=c.prefix && a.abilityId==='jump' && s.player.flight;
    if (carry && a.age<c.initial) return;
    const m=studyFor(c.id),p=s.player;
    if (m.hover && a.age<c.initial-1) return;
    const d=rootAt(m,m.hover ? a.age : c.initial).x-m.x[0][1];
    c.originX=p.x-d*c.dx; c.originY=p.y-d*c.dy;
    c.bridge={action:{...a,transition:null},player:{...p},tick:s.tick-1};
    delete c.transfer;
    if (m.hover) return; // The original jump still drives the body.
    if (!carry) A.emit(s,'finish',A.outcomeById(a.outcomeId).name+' · 衔接',
      {cast_id:a.castId,outcomeId:a.outcomeId,routeId:null});
    if (c.prefix) {
      cast(s,{...c.prefix,slot:c.used[1].slot});
      if (carry) s.action.carry=a;
    } else s.action=s.shape=s.jumpId=p.flight=null;
  }

  // Mix the full cast number once. Replaying the same inputs selects the
  // same footprint without advancing the random stream for body actions.
  function zoneChoice(castId,count) {
    const n=Number(castId.slice(5));
    let x=Math.imul(n^(n>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return Math.floor(((x^(x>>>16))>>>0)/4294967296*count);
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
    // The jump input already captured the stick or the neutral facing.
    // A buffered palm can claim that axis before its first authored pose.
    if (item.delivery==='strike' && study.hover?.aimLock==='takeoff') c.takeoffAim={x:dx,y:dy};
    // Sample once per cast. Physical alternatives use a replay-bound table.
    // An art callback can select a cosmetic pose only.
    const art=A.arts?.[id];
    const alternatives=art?.plan?.contact?.zoneVariants;
    if (item.delivery==='strike' && alternatives?.length)
      c.zoneIndex=zoneChoice(c.castId,alternatives.length+1);
    if (item.delivery==='strike' && study.strides)
      c.variant=zoneChoice(c.castId,study.strides.length);
    else if (item.delivery==='strike' && typeof art?.variantFor==='function' && Array.isArray(art.variantPoses)) {
      const variant=art.variantFor(c.castId);
      if (Number.isInteger(variant) && variant>=0 && variant<art.variantPoses.length &&
          typeof art.variantPoses[variant]==='function') c.variant=variant;
    }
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
    const physical=c.prefix && c.next===2;
    const edge={...(physical ? {} : meta(c)),inputId:c.inputId,clock:s.clock,slot,abilityId};
    if (physical) {
      const {id:outcomeId,motionId,name}=c.prefix, directed=!!(s.move.x || s.move.y);
      Object.assign(edge,{outcomeId,motionId,name,routeId:null,masteryOpen:false,directed,
        dx:directed?s.move.x:c.dx,dy:directed?s.move.y:c.dy});
      c.prefix=edge;
    } else Object.assign(edge,{dx:c.dx,dy:c.dy,name:c.name,practiceName:c.name});
    s.history.push(edge);
    if (s.history.length>A.catalog.policy.historyLimit) s.history.shift();
    A.emit(s,c.routeId?'route':'input',(c.routeId?'连招 · ':'输入 · ')+edge.name,edge);
    return true;
  }
  // An imported single can have a different revision or trial owner from
  // its parent combination. Use the same visual selection on a handback.
  function selectTrack(s,c,item) {
    if (!s.practiceId && !s.legacySkills && item.acceptedRevision>0) c.trial=true;
    else if (s.trialId) c.trial=item.trial===true || item.family===s.trialId;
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
        if (old.t>=0) c.bridge={id:old.id,t:old.t,dx:old.dx,dy:old.dy,
          ...(old.variant!==undefined && {variant:old.variant})};
      }
    } else {
      const opener=nativeOpener(s,config,id);
      if (opener) {
        row=opener.route;
        c=setupTrack(s,row,opener.initial,opener.opener);
        if (opener.transfer) c.transfer=true;
        if (opener.prefix) c.prefix=opener.prefix;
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
      const study=studyFor(row.studyId);
      c.combo=row.id;
      c.next=c.used.length;
      c.name=study.inputs[c.next-1][1];
      c.abilityId=single?.id || c.used.find(part=>library.ability(part.id))?.id || id;
      if (c.next===2 && (study.hover || study.handback)) c.outcomeId=c.burstId=id;
      if (c.next===2 && row.delivery==='strike' && row.path.length===3 && id==='dash' && study.surge) {
        c.surge={aim:s.move,targets:[]};
        c.outcomeId='rush';
        c.abilityId=id;
      }
      if (c.next===row.path.length) {
        c.name=row.name;
        c.routeId='skill.'+row.id;
        c.outcomeId=row.id;
        c.choices=[];
        s.cooldowns[c.routeId]=s.clock+config.cooldown;
      }
    }
    selectTrack(s,c,row || single);
    if (c.prefix ? c.routeId : c.used.length===1 || c.used.length===2 && !library.ability(c.used[0].id))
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
      if (studyFor(c.id).hover && s.action?.outcomeId==='jump' && s.player.flight) {
        releasePrefix(s,c);
        s.shape=null;
        delete s.shapes;
        return;
      }
      if (c.prefix) { releasePrefix(s,c); return; }
      if (c.trial && c.id==='tide' && c.tideSlide && c.t>=studyFor('tidecall').join) {
        if (!c.routeId) { releaseTide(s,c); return; }
        // A slot edit can follow the accepted jump before its first step.
        // Keep the committed wave, never a solo tail with a combo route.
        const study=studyFor(c.id);
        delete c.tideSlide;
        delete c.impact;
        s.sequence={id:c.id,t:c.t,trial:true,live:true,committed:true,dx:c.dx,dy:c.dy,
          castId:c.castId,originX:c.originX,originY:c.originY,corrections:c.corrections,
          worldTick:s.tick,contact:study.contact,peak:study.peak,confirmedTargets:c.confirmedTargets};
      }
      // Editing the kit can interrupt a wind-up. Already launched objects
      // retain their original point of release, target policy and hit IDs.
      const study=studyFor(c.id);
      const movingWave=c.delivery==='tide' && !c.settle && c.next===study.inputs.length &&
        c.t>=(c.id==='tide' ? (c.trial ? studyFor('tidecall').join : study.contact) : study.join);
      const planted=c.delivery==='strike' && c.t>=study.recoverAt && A.arts[c.id]?.plan?.contact?.detached===true;
      if (!s.legacyMotion && s.sequence && (c.aim && c.t<study.contact || c.bolt || movingWave || planted)) {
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

  function endCast(s,interrupted=false,editing=interrupted) {
    const c = s.practiceCast;
    if (!c) return;
    if (interrupted) for (const target of s.targets)
      if (target.reaction?.authored?.castId===c.castId) dropControl(target);
    W.releaseAir(s,editing?c:null);
    if (!interrupted && !c.detached && !c.landing && c.next===studyFor(c.id).inputs.length && !c.confirmedTargets.length)
      A.emit(s,'miss',c.name+' · 未命中',meta(c));
    A.emit(s,'finish',c.name+(interrupted ? ' · 中止' : ' · 收招'),meta(c));
    s.action = s.shape = null;
    if (s.shapes) delete s.shapes;
    delete s.practiceCast;
    delete s.sequence;
  }

  function equip(s,config,id) {
    if (id !== null && !canEquip(config,id)) return false;
    A.trialDelivery?.reset?.(s,true);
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

  // The cast origin belongs to the first press. Keep it for ground marks
  // even when a collision has clipped the shared movement. Start a fresh
  // correction history so frame() records the current body on the new clock.
  function handback(s,config,old,at) {
    const item=A.libraryFor(config).ability(old.used[1].id);
    const pose=A.performance.frame(s.player,s.sequence);
    const {castId,used,originX,originY}=old;
    const c=setupTrack(s,item,at,old,{castId,used,originX,originY});
    c.inputId=old.inputId;
    c.closed=true;
    c.bridge={id:old.id,t:old.t,dx:old.dx,dy:old.dy,pose};
    selectTrack(s,c,item);
    return c;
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
  // Until jump is accepted the physical slide and the outgoing current
  // share a clock, but the slide cannot drag the released water with it.
  // The same cast keeps its hit evidence if the player catches the wave.
  function tideSlide(s,c,config) {
    const p=s.player, slide=A.motionById('motion.slide'), t=++c.t;
    const age=t-studyFor('tide').inputs[1][2], study=studyFor('tidecall');
    const distance=i=>A.motionSample(slide,Math.max(0,i)).distance;
    const stride=distance(age)-distance(age-1);
    Object.assign(p,{fx:c.dx,fy:c.dy,turn:0,z:0,vz:0});
    W.move(s,p,c.dx*stride,c.dy*stride);
    p.walk+=Math.hypot(p.vx,p.vy)*.15;
    s.action=s.shape=null;
    const action={motionId:slide.id,age,duration:slide.duration,dx:c.dx,dy:c.dy};
    const bridge={action,player:{...p},tick:s.tick,weight:1};
    c.tideSlide=bridge;
    const q=s.sequence={id:'tidecall',t,trial:true,live:true,tideSlide:true,bridge,
      dx:c.dx,dy:c.dy,originX:c.originX,originY:c.originY,corrections:c.corrections,
      castId:c.castId,contact:study.contact,peak:study.peak,confirmedTargets:c.confirmedTargets,
      worldTick:s.tick,worldRate:offer(s,config)?.rate ?? 1};
    const wave={...c,id:'tidecall',outcomeId:'tidecall',name:study.inputs[0][1],combo:null};
    waterContacts(s,wave,study,q);
    c.water=wave.water;
    c.impact=wave.impact;
    q.targetId=c.confirmedTargets[0] ?? null;
    Object.assign(q,c.impact);
    if (age>=slide.duration) releaseTide(s,c);
  }

  function releaseTide(s,c) {
    const study=studyFor('tidecall');
    Object.assign(c,{id:'tidecall',outcomeId:'tidecall',name:study.inputs[0][1],combo:null,
      next:1,choices:[],closed:true});
    delete c.tideSlide;
    delete s.sequence.bridge;
    delete s.sequence.tideSlide;
    // Already sampled this tick. The next tail tick advances the original
    // wave once, including contacts that land during another player action.
    detach(s,c,study,true);
  }

  // Sweep the moving body against each section in its own ground plane.
  // Substep relative motion at half a dummy radius or less, including a
  // fast edge, a crossing target, and the handoff from current to ride.
  function sweptWater({dx,dy},target,before,{part,prior,base,oldBase}) {
    const x=target.x-base.x,y=target.y-base.y;
    const vx=x-(before.x-oldBase.x),vy=y-(before.y-oldBase.y);
    const fan=part.stamp!=null;
    const edge=fan ? Math.max(part.ahead-prior.ahead,part.back-prior.back) :
      Math.max(Math.abs(part.to-prior.to),Math.abs(part.from-prior.from));
    const steps=Math.max(1,Math.ceil((Math.hypot(vx,vy)+edge)/(target.r/2)));
    const sample=(key,u)=>part[key]+(prior[key]-part[key])*u;
    for (let n=0;n<=steps;n++) {
      const u=n/steps;
      if (target.z+(before.z-target.z)*u>sample('height',u)) continue;
      const a=x-vx*u,b=y-vy*u,width=sample('width',u);
      if (fan) {
        const along=a*dx+b*dy,side=a*dy-b*dx;
        const reach=sample(along<0?'back':'ahead',u);
        if (Math.hypot(along/(reach+target.r),side/(width+target.r))<=1) return true;
      } else {
        const from=sample('from',u);
        const shape={shape:'lane',dx,dy,x:dx*from,y:dy*from,reach:sample('to',u)-from,width};
        if (W.touches(shape,{x:a,y:b,r:target.r})) return true;
      }
    }
    return false;
  }

  function waterContacts(s,c,study,q) {
    const parts=A.arts[c.id].waterAt(q.t);
    if (!parts.length) return;
    const {dx,dy}=c, shift=c.corrections.at(-1);
    const origin={x:c.originX+(shift?.x||0),y:c.originY+(shift?.y||0)};
    const previous=c.water, positions={};
    c.water={origin,parts,positions};
    const main=parts[0];
    if (main.stamp==null) s.shape={shape:'lane',dx,dy,x:origin.x+dx*main.from,
      y:origin.y+dy*main.from,z:0,reach:main.to-main.from,width:main.width,tint:'#82e7ff'};
    const castOrigin={x:c.originX,y:c.originY};
    const sections=[];
    for (const part of parts) {
      const prior=previous?.parts.find(v=>v.part===part.part);
      let base=origin,oldBase=prior ? previous.origin : origin;
      if (part.stamp!=null) {
        c.stamp ??= {x:origin.x+dx*part.stamp,y:origin.y+dy*part.stamp};
        if (W.blocked(s,castOrigin,c.stamp)) continue;
        base=oldBase=c.stamp;
      }
      sections.push({part,prior:prior || part,base,oldBase});
    }
    for (const target of s.targets) {
      if (Object.hasOwn(c.hitIds,target.id)) continue;
      const now=positions[target.id]={x:target.x,y:target.y,z:target.z};
      const before=previous?.positions[target.id] || now;
      if (W.blocked(s,castOrigin,target)) continue;
      for (const section of sections) {
        if (!sweptWater(c,target,before,section) || W.blocked(s,section.base,target)) continue;
        hit(s,c,study,{...section.base,shape:'lane',dx,dy,z:0,tint:'#82e7ff'},target);
        break;
      }
    }
    // The landing sheet follows the stomp, even when an earlier section
    // already pushed a body. Early hits must never trigger a premature kick.
    if (c.id==='tide' && c.confirmedTargets.length) {
      if (!c.stamp || W.blocked(s,castOrigin,c.stamp)) delete c.impact;
      else c.impact={impactX:c.stamp.x,impactY:c.stamp.y,impactAt:study.contact};
    }
  }

  function tide(s,c,study,q) {
    if (c.trial) return waterContacts(s,c,study,q);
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
        const reach=W.limit(s,origin,c,Math.max(0,272-(rootAt(study,t).x-study.x[0][1])));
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
      const d=W.limit(s,shape,c,reach);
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
        const d=W.limit(s,end,c,Math.max(0,shape.reach-spent));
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

  // Existing zones can overlap the edge from a center outside the map.
  // A declared cover policy checks the anchor and each recipient against
  // both terrain classes. A cleared prop never grants movement through it.
  function obstructed(s,from,to,contact) {
    return contact.cover===undefined ? W.blocked(s,from,to) : !!W.trace(s,from,to,contact);
  }

  // The gathering field shares the anchored disc's exact origin and cover.
  // Move only through the street solver. Leave a small radial offset for
  // the subsequent strike and let the normal return-to-home rule resume.
  function gatherDisc(s,q,root,area,{radius,speed},contact) {
    const {x,y}=area,targets=[];
    q.gather={x,y,radius,targets};
    if (obstructed(s,root,area,contact)) return;
    for (const t of s.targets) {
      const u=x-t.x,v=y-t.y,d=Math.hypot(u,v);
      if (d>=radius || t.z>32 || t.control || t.tags['tag:invulnerable'] || obstructed(s,area,t,contact)) continue;
      const strength=1-(d/radius)**2;
      const gap=Math.min(t.r*.25,area.reach*.5,radius*.25);
      const step=Math.min(d-gap,speed*strength);
      if (step>0) {
        t.home ??= {x:t.x,y:t.y};
        t.reaction ??= {age:0,base:t.z,push:0,lift:0,hang:0};
        t.dx ??= 0; t.dy ??= 0;
        W.move(s,t,u*step/d,v*step/d);
      }
      targets.push({targetId:t.id,x:t.x,y:t.y,strength});
    }
  }

  // Several footprints can belong to one blow. Sample this cast's stride
  // from the actual contact tick to the earliest distinct follow-up.
  function pursuitStride(study,q,zones,group) {
    let next=Infinity;
    for (const z of zones)
      if (z.group!==group && z.at>q.t && z.at<next) next=z.at;
    if (next!==Infinity)
      return A.sequence.strideAt(study,q.variant,next)-A.sequence.strideAt(study,q.variant,q.t);
  }

  // Fit at most two ranks inside this lane. Only simultaneous recipients
  // compete for room. A glancing pair needs less depth than two aligned
  // bodies. An earlier hit in the same group keeps its own committed push.
  function pursuitGaps(player,area,targets,gap) {
    const gaps=new Map(), {dx,dy}=area;
    for (const near of targets) {
      if (near.tags['tag:invulnerable']) continue;
      const inner=Math.min(gap,player.r+near.r);
      for (const far of targets) {
        if (near===far || far.tags['tag:invulnerable']) continue;
        const x=far.x-near.x,y=far.y-near.y,along=x*dx+y*dy;
        const overlap=(near.r+far.r)**2-(y*dx-x*dy)**2;
        if (along<=0 || overlap<=0) continue;
        const outer=inner+Math.min(along,Math.sqrt(overlap));
        if (outer<=gap) continue;
        const delta=outer-((far.x-player.x)*dx+(far.y-player.y)*dy);
        if (!W.touches(area,{x:far.x+delta*dx,y:far.y+delta*dy,r:far.r})) continue;
        if (!gaps.has(near)) gaps.set(near,inner);
        gaps.set(far,Math.max(gaps.get(far) ?? 0,outer));
      }
    }
    return gaps;
  }

  // Different footprints can start their pushes on different ticks. A lone
  // reaction has no ordering state. Remember its owner weakly in case the
  // same cast hits a second body before the first impulse finishes.
  const pushOwners=new WeakMap();
  function rememberPushes(s,c,pushed) {
    for (const t of pushed) pushOwners.set(t.reaction,c.castId);
    let batch=s.pursuit?.find(b=>b.castId===c.castId);
    if (!batch) {
      if (pushed.length===1) {
        const other=s.targets.find(t=>t!==pushed[0] && pushOwners.get(t.reaction)===c.castId &&
          t.reaction.age<t.reaction.span);
        if (!other) return;
        pushed.push(other);
      }
      batch={castId:c.castId,dx:c.dx,dy:c.dy,members:{}};
      (s.pursuit ??= []).push(batch);
    }
    for (const t of pushed) batch.members[t.id]=t.reaction;
  }

  function pursuitOrder(s) {
    if (!s.pursuit) return s.targets;
    const order=s.targets.slice();
    s.pursuit=s.pursuit.filter(batch=>{
      const {dx,dy,members}=batch, slots=[],moving=[];
      batch.members={};
      for (const [i,t] of s.targets.entries()) {
        const r=t.reaction;
        if (!r || members[t.id]!==r || r.age>=r.span) continue;
        slots.push(i);
        moving.push(t);
        if (r.age+1<r.span) batch.members[t.id]=r;
      }
      // Step the far body first. Leave unrelated actors in their exact
      // scene slots, including when another action starts during recovery.
      moving.sort((a,b)=>(b.x-a.x)*dx+(b.y-a.y)*dy || (a.y-b.y)*dx-(a.x-b.x)*dy ||
        (a.id<b.id ? -1 : a.id>b.id ? 1 : 0));
      for (const [i,index] of slots.entries()) order[index]=moving[i];
      return Object.keys(batch.members).length>1;
    });
    if (!s.pursuit.length) delete s.pursuit;
    return order;
  }

  // Compare successive center positions with the advancing front. The body
  // radius widens the lane, never its clock. Order simultaneous crossings by
  // their fraction of this world step, then plant at the live foot position.
  function interceptFront(s,c,q,root,contact,{from,width,group},vent) {
    const {dx,dy}=c, speed=vent.along/(vent.at-from), front=(q.t-from)*speed;
    const previous=c.approach, now={}, waiting=new Set();
    let first, arrival=Infinity;
    for (const t of s.targets) {
      const x=t.x-root.x,y=t.y-root.y,along=x*dx+y*dy,side=y*dx-x*dy;
      const here=now[t.id]={along,side,z:t.z}, radius=width+t.r+1e-7;
      if (along<=1e-7 || along>vent.along+1e-7 || Math.abs(side)>radius ||
          t.z>32 || t.tags['tag:invulnerable']) continue;
      // The side shock must not knock a candidate off this same crack.
      // Rebuild this set each tick so leaving the lane immediately frees it.
      if (along>front+1e-7) { waiting.add(t.id); continue; }
      const before=previous?.[t.id] ?? here, ahead=before.along-(front-speed);
      if (ahead<=1e-7) continue; // The crack already passed this center.
      const u=ahead/(ahead+Math.max(0,front-along));
      if (Math.abs(before.side+(side-before.side)*u)>radius || before.z+(t.z-before.z)*u>32 ||
          u>arrival || u===arrival && t.id>=first.targetId) continue;
      const axis={x:root.x+dx*along,y:root.y+dy*along};
      if (obstructed(s,root,axis,contact) || obstructed(s,root,t,contact) ||
          obstructed(s,axis,t,contact)) continue;
      arrival=u;
      first={group,at:q.t,x:t.x,y:t.y,along,side,targetId:t.id};
    }
    if (first) c.intercept=Object.freeze(first);
    if (first || q.t===vent.at) delete c.approach;
    else c.approach=now;
    return waiting;
  }

  // The footprint and the guide use the same ground shapes. Check both legs
  // of an offset attack so a center beyond a wall cannot bypass cover.
  // A released throw owns its pose and shapes. Contacts still use the live
  // street, so entering a planted disc late counts on the correct cast.
  function zoneStrike(s,c,study,q,contact,owner=s) {
    let zones=c.zoneIndex ? contact.zoneVariants[c.zoneIndex-1] : contact.zones;
    q.hits=c.strikes;
    if (owner.shapes) delete owner.shapes;
    if (q.airFallback ? q.t>study.airFallback.until : !q.committed) return;
    const gathering=study.gather && q.t>=study.gather.from && q.t<study.contact;
    const rule=study.intercept;
    if (q.t<study.contact && !gathering && !(rule && q.t>=rule.from)) return;
    const space=A.direction.space(owner.player,q);
    const groups=gathering ? null : (c.zoneGroups ??= {});
    let waiting;
    if (rule && q.t>=rule.from) {
      const vent=zones.find(z=>z.group===rule.group);
      if (!c.intercept && q.t<=vent.at)
        waiting=interceptFront(s,c,q,space.root(rule.from),contact,rule,vent);
      if (c.intercept) {
        const lock=q.intercept=c.intercept, at=vent.at+q.t-lock.at;
        // Only the pillar borrows time. Resolve it first so a simultaneous
        // or later near-side ripple can never replace its launch reaction.
        const pillar=zones.find(z=>z.group===lock.group && at>=z.at && at<=z.until);
        zones=zones.filter(z=>z.group!==lock.group && z.along<=lock.along+1e-7);
        if (pillar) zones.unshift(pillar);
        if (owner.action && q.t<study.contact) owner.action.confirmedTargets=c.confirmedTargets;
      }
    }
    // A validated hover has exactly one footprint at each burning tick.
    const first=study.hover ? q.t-study.hover.from : 0;
    const end=study.hover ? Math.min(zones.length,first+1) : zones.length;
    for (let index=first;index<end;index++) {
      const zone=zones[index];
      const lock=zone.group===q.intercept?.group ? q.intercept : null;
      if (!gathering && !lock && (q.t<zone.at || q.t>zone.until)) continue;
      const {anchor,along,side,reach,group,shape,width,angle}=zone, {dx,dy}=c;
      const root=space.root(anchor);
      const area={x:lock?.x ?? root.x+along*dx-side*dy,y:lock?.y ?? root.y+along*dy+side*dx,z:0,
        dx,dy,shape,reach,width,angle,group,tint:study.tint};
      if (gathering) return gatherDisc(s,q,root,area,study.gather,contact);
      if (obstructed(s,root,area,contact)) continue;
      if (study.hover && along>0) {
        // Steering rebases the body history. A resolved jet mark is absolute.
        const mark=q.corrections.at(-1);
        if (mark.at===q.t) { mark.strikeX=area.x; mark.strikeY=area.y; }
      }
      (owner.shapes ??= []).push(area);
      const used=groups[group] ??= {};
      // A late entrant can touch consecutive groups a tick apart. Keep the
      // next group available until a whole interval has elapsed for this body.
      const period=!q.airFallback && study.hover?.pulseEvery;
      const eligible=t=>!Object.hasOwn(used,t.id) && (!period || q.t>=(c.nextPulse?.[t.id] ?? 0)) &&
        t.z<=32 && W.touches(area,t) && !obstructed(s,area,t,contact);
      const pursuit=study.pursuit;
      const signed=t=>(t.x-owner.player.x)*dx+(t.y-owner.player.y)*dy;
      const targets=pursuit ? s.targets.filter(t=>signed(t)>=-1e-7 && eligible(t)) : s.targets;
      const stride=pursuit && pursuitStride(study,q,zones,group);
      const gaps=stride!==undefined && shape==='lane' && targets.length>1 ?
        pursuitGaps(owner.player,area,targets,pursuit.gap) : null;
      const pushed=pursuit && [];
      for (const target of targets) {
        const {id:targetId,x,y,z}=target;
        if (rule && group!==rule.group && (waiting?.has(targetId) || groups[rule.group]?.[targetId])) continue;
        if (!pursuit && !eligible(target)) continue;
        const hit={...(zone.response ?? study.response),stop:study.hold};
        if (stride!==undefined) {
          const gap=gaps?.get(target) ?? pursuit.gap;
          hit.push=Math.max(0,stride+Math.max(-pursuit.cap,Math.min(pursuit.cap,gap-signed(target))));
        }
        if (study.carry) {
          hit.carry=true;
          if (along<0) {
            hit.push*=study.carry.rearScale;
            hit.lift*=study.carry.rearScale;
          }
        }
        const hitId=W.contact(s,c,{id:c.outcomeId,name:c.name,tint:study.tint,hit},area,target);
        // An immune contact consumes this blow but supplies no hit evidence,
        // even if the same actor had a valid contact in an earlier group.
        used[targetId]=c.hitIds[targetId];
        if (!hitId) continue;
        if (period) (c.nextPulse ??= {})[targetId]=q.t+period;
        if (pushed && hit.push>0) pushed.push(target);
        c.impact ??= {impactX:x,impactY:y,impactAt:q.t};
        q.hits.push({at:q.t,group,targetId,x,y,z,hitId});
      }
      if (pushed?.length) rememberPushes(s,c,pushed);
    }
    if (owner.shapes) c.lastShape=owner.shape=owner.shapes[0];
    if (owner.action && !q.airFallback) owner.action.lastShape=c.lastShape;
  }

  function strike(s,c,study,q) {
    const action = actionAt(c.id,study,q.t,at => c.basic ? 0 : rootAt(study,at-1).z,c.confirmedTargets);
    if (action) s.action = {...action,dx:c.dx,dy:c.dy,inputId:c.inputId,castId:c.castId};
    const contact=c.learned && c.delivery==='strike' && A.arts[c.id]?.plan?.contact;
    if (contact?.zones?.length) return zoneStrike(s,c,study,q,contact);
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

  // Sweep a lane into a moving pocket before advancing the player, so a
  // captured body can travel with the rush instead of stopping it in place.
  // Moving an actor grants no contact, stun or immunity bypass.
  function surgeStep(s,c,study,step,first) {
    const p=s.player, rush=c.surge, {along,width}=study.surge;
    const aim=s.move.x || s.move.y ? s.move : first && rush.aim;
    if (aim && (aim.x || aim.y)) {
      W.turn(p,aim.x,aim.y,first ? Math.PI : Math.PI/16);
      redirect(c,study,p.fx,p.fy);
    }
    const {dx,dy}=c, travel=Math.max(0,step), length=along+travel;
    const x=p.x+dx*length,y=p.y+dy*length, targets=[];
    const pocket={x,y,radius:width,targets}, line=[];
    for (const t of s.targets) {
      if (t.z>32 || t.control || t.tags['tag:invulnerable'] || W.blocked(s,p,t) || W.blocked(s,pocket,t)) continue;
      const u=t.x-p.x,v=t.y-p.y, forward=u*dx+v*dy, lateral=v*dx-u*dy;
      if (forward<0 || Math.abs(lateral)>width+t.r) continue;
      line.push({t,forward,lateral});
    }
    line.sort((a,b)=>a.forward-b.forward);
    let through=length;
    const carried=[];
    // Give the front a second rank when the first is full. Extend capture
    // only through a continuous line of bodies directly ahead of the rush.
    for (const {t,forward,lateral} of line) {
      if (forward>through+t.r) break;
      const gap=2*t.r+1;
      let rank=rush.targets.findIndex(o=>o.id===t.id);
      if (rank<0) {
        rank=rush.targets.length;
        const spacing=Math.min(width,gap);
        const taken=rush.targets.slice(rank-rank%3);
        const free=[0,-1,1].filter(x=>!taken.some(o=>o.column===x));
        const column=free.reduce((best,x)=>Math.abs(x*spacing-lateral)<Math.abs(best*spacing-lateral)?x:best);
        rush.targets.push({id:t.id,column});
      }
      const side=rush.targets[rank].column*Math.min(width,gap);
      const row=Math.floor(rank/3),depth=row*gap;
      through=Math.max(through, Math.min(length+(row+1)*gap,forward+travel+t.r));
      carried.push({t,side,depth});
    }
    // Clear the far side first so the nearest actor is never squeezed
    // backwards by its own row. All motion still goes through the street.
    for (const {t,side,depth} of carried.reverse()) {
      const vx=x+dx*depth-dy*side-t.x,vy=y+dy*depth+dx*side-t.y,d=Math.hypot(vx,vy);
      if (d>1e-6) {
        const scale=Math.min(1,(travel+3)/d);
        t.home ??= {x:t.x,y:t.y};
        t.reaction ??= {age:0,base:t.z,push:0,lift:0,hang:0};
        t.dx ??= 0; t.dy ??= 0;
        W.move(s,t,vx*scale,vy*scale);
      }
      targets.push({targetId:t.id,x:t.x,y:t.y});
    }
    return pocket;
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
      const a=c.airFallback ? null : actionAt(c.id,study,c.t,t=>c.basic ? 0 : rootAt(study,t-1).z,c.confirmedTargets);
      tail.action=a && {...a,dx:c.dx,dy:c.dy,inputId:c.inputId,castId:c.castId};
      const contact=c.delivery==='strike' && A.arts[c.id]?.plan?.contact;
      // Visit the fade tick once to clear the last active footprint.
      if (contact?.detached===true && q.t>=study.contact && q.t<=study.fade) {
        tail.shape=null;
        zoneStrike(s,c,study,q,contact,tail);
      }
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
        settle:0,trial:!!c.trial,idle:true,live:true,...(c.variant!==undefined && {variant:c.variant}),
        ...(c.airFallback && {airFallback:true}),
        ...(c.zoneIndex!==undefined && {zoneIndex:c.zoneIndex})};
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
    endCast(s,false,editing);
  }

  // Dropping the last edge only relinquishes the authored pose. Travel,
  // remaining active frames, hit IDs and landing all stay on the same action.
  function releasePrefix(s,c) {
    if (s.action && s.sequence) s.action.returnFrom={id:c.id,t:c.t,dx:c.dx,dy:c.dy,
      trial:!!c.trial,tick:s.sequence.worldTick,...(c.variant!==undefined && {variant:c.variant}),
      ...(c.airFallback && {airFallback:true})};
    delete s.sequence;
    delete s.practiceCast;
  }

  // Keep earlier ground marks fixed when live steering changes the heading.
  function redirect(c,study,dx,dy) {
    if (c.dx===dx && c.dy===dy) return;
    for (const shift of c.corrections) {
      const d=rootAt(study,shift.at).x-study.x[0][1];
      shift.x+=(c.dx-dx)*d;
      shift.y+=(c.dy-dy)*d;
    }
    c.dx=dx; c.dy=dy;
  }

  function prefixStep(s,c,config,advanceBody) {
    const study=studyFor(c.id), due=study.inputs[2][2], p=s.player;
    if (c.t+1<due) {
      advanceBody(s,config);
      redirect(c,study,p.fx,p.fy);
      ++c.t;
      frame(s,c,config,study,rootAt(study,c.t));
      return true;
    }
    if (!c.routeId) {
      releasePrefix(s,c);
      advanceBody(s,config);
      return true;
    }
    // Join from the last live, collision-resolved frame even for a buffered
    // third press. Only the remaining root deltas belong to the finisher.
    if (s.action) A.emit(s,'finish',A.outcomeById(s.action.outcomeId).name+' · 衔接',
      {cast_id:s.action.castId,outcomeId:s.action.outcomeId,routeId:null});
    c.zOffset=p.z-rootAt(study,c.t).z;
    c.initial=c.t;
    delete c.bridge;
    delete c.prefix;
    s.action=s.shape=s.jumpId=p.flight=null;
    return false;
  }

  // Only an accepted movement key takes ownership of lift. Without it,
  // the same native jump carries the short second-key burst through landing.
  function jumpBurst(s,c,study,config,advanceBody) {
    const t=c.t+1,p=s.player;
    if (t===study.hover.from) {
      if (c.routeId) {
        A.emit(s,'finish',A.outcomeById('jump').name+' · 衔接',
          {cast_id:s.action.castId,outcomeId:'jump',routeId:null});
        s.action=s.shape=s.jumpId=p.flight=null;
        c.zOffset=0;
        return false;
      }
      c.closed=c.airFallback=true;
      c.choices=[];
      c.variant=0;
    }
    if (t>study.hover.from && !c.airFallback) return false;
    if (c.airFallback && t>study.airFallback.release) {
      W.stepScene(s);
      A.emit(s,'finish',A.outcomeById('jump').name+' · 收招',
        {cast_id:s.action.castId,outcomeId:'jump',routeId:null});
      detach(s,c,study);
      return true;
    }
    advanceBody(s,config);
    if (!c.takeoffAim) redirect(c,study,p.fx,p.fy);
    c.t=t;
    const q=frame(s,c,config,study,rootAt(study,t));
    zoneStrike(s,c,study,q,A.arts[c.id].plan.contact);
    q.targetId=c.confirmedTargets[0] ?? null;
    Object.assign(q,c.impact);
    return true;
  }

  // The authored x curve belongs to rehearsal. In play, steer in street
  // coordinates while the facing and the jet remain fixed to the body.
  function fly(s,p,study,t) {
    if (t<=study.hover.until) {
      W.move(s,p,s.move.x*study.hover.speed,s.move.y*study.hover.speed);
      return;
    }
    // Probe the grounded footprint during descent. Ease out of a low prop
    // or overlapping actor while there is still room to land beside it.
    const jump=A.motionById('motion.jump');
    const speed=p.z ? jump.distance/jump.active : A.catalog.policy.stepSpeed;
    const ground={...p,z:0};
    W.move({...s,player:ground},ground,s.move.x*speed,s.move.y*speed);
    const distance=Math.hypot(ground.vx,ground.vy);
    let stride=speed;
    if (distance>speed+1e-6 && p.z>=30) {
      // Finish clearing crowded ground before body collisions resume at 30.
      let next=t+1;
      while (next<(study.recoverAt ?? study.end) && rootAt(study,next).z>=30) next++;
      stride=Math.max(speed,distance/Math.max(1,next-t-1));
    }
    const scale=stride/Math.max(stride,distance);
    W.move(s,p,ground.vx*scale,ground.vy*scale);
  }

  function advance(s,config,advanceBody) {
    const p=s.player;
    let c=s.practiceCast,study=studyFor(c.id);
    if (study.hover && jumpBurst(s,c,study,config,advanceBody)) return;
    if (c.prefix && prefixStep(s,c,config,advanceBody)) return;
    W.stepScene(s);
    const next = study.inputs[c.next];
    if (c.trial && c.id==='tide' && c.next===2 && c.t+1>=studyFor(c.id).inputs[1][2]) {
      if (c.t+1>=next[2]) c.closed=true;
      tideSlide(s,c,config);
      return;
    }
    if (!c.settle && !c.surge && next && c.t+1 >= next[2]) {
      if (study.handback && c.learned && c.next===2) {
        c=handback(s,config,c,study.handback.at);
        study=studyFor(c.id);
      } else missedCue(s,c);
    }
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
    if (c.learned && !s.legacyMotion && !c.landing && c.t>=releaseFrame(c.id,study)
        && c.t<study.end && s.sequence) { detach(s,c,study); return; }
    const t = ++c.t;
    if (t > (study.recoverAt ?? study.end) || (c.landing && !p.z)) { endCast(s); return; }
    const root = rootAt(study,t), previous = t===c.initial ? root : rootAt(study,t-1);
    let step = root.x-previous.x;
    if (study.strides && c.routeId && t>study.join && t>c.initial)
      step = A.sequence.strideAt(study,c.variant,t)-A.sequence.strideAt(study,c.variant,t-1);
    const oldZ = p.z;
    if (c.trial && c.id==='tide' && c.tideSlide) {
      // Transfer from the grounded slide, including the last valid jump
      // edge. Blend back to the rider's root without undoing wall clipping.
      const slide=c.tideSlide.action, start=study.inputs[1][2];
      const delta=rootAt(study,start).x+A.motionSample(A.motionById(slide.motionId),slide.age).distance-previous.x;
      c.tideJoin={at:t,delta};
      c.bridge=c.tideSlide;
      c.initial=t;
      delete c.tideSlide;
      delete c.impact;
    }
    if (c.tideJoin && t-c.tideJoin.at<6) {
      step-=c.tideJoin.delta/6;
      root.z*=(t-c.tideJoin.at+1)/6;
    }
    if (c.trial && c.id==='rising' && c.routeId && t>68 && t<=106) step+=30/38;
    const pull=c.surge && t>=study.inputs[1][2] && t<=study.inputs[2][2] &&
      surgeStep(s,c,study,step,t===study.inputs[1][2]);
    const z = c.basic ? 0 : Math.max(0,root.z+(c.zOffset || 0)*Math.max(0,1-(t-c.initial)/8));
    Object.assign(p,{fx:c.dx,fy:c.dy,turn:0,z,vz:z-oldZ});
    if (study.hover) fly(s,p,study,t);
    else W.move(s,p,c.dx*step,c.dy*step);
    if (!z) p.walk += Math.hypot(p.vx,p.vy)*.15;
    if (pull) {
      pull.x=p.x+study.surge.along*c.dx;
      pull.y=p.y+study.surge.along*c.dy;
      // Finish the rush's last step even on omission. No extra settle,
      // unearned ball strike or detached explosion owns the next tick.
      if (t===study.inputs[2][2] && !c.routeId) { endCast(s); return; }
    }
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
    const q=frame(s,c,config,study,root);
    if (pull) q.pull=pull;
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

  function frame(s,c,config,study,root) {
    const t=c.t,p=s.player;
    const q = s.sequence = {id:c.id,t,dx:c.dx,dy:c.dy,contact:study.contact,peak:study.peak,
      worldTick:s.tick,worldRate:offer(s,config)?.rate ?? 1,live:true,committed:c.next===study.inputs.length};
    if (c.learned) {
      if (!s.legacyMotion) Object.assign(q,{trial:!!c.trial,castId:c.castId,detached:false});
      if (c.variant!==undefined) q.variant=c.variant;
      if (c.zoneIndex!==undefined) q.zoneIndex=c.zoneIndex;
      if (c.airFallback) q.airFallback=true;
      const d=root.x-study.x[0][1], prior=c.corrections.at(-1);
      const x=p.x-c.originX-c.dx*d, y=p.y-c.originY-c.dy*d;
      if (study.hover || c.prefix || c.surge || Math.hypot(x-(prior?.x || 0),y-(prior?.y || 0))>1e-6)
        c.corrections.push({at:t,x,y});
      Object.assign(q,{originX:c.originX,originY:c.originY,corrections:c.corrections,
        strikes:c.strikes,confirmedTargets:c.confirmedTargets});
      if (c.bridge && t-c.initial<8) q.bridge={...c.bridge,weight:(8-t+c.initial)/9};
    }
    return q;
  }

  A.practice = Object.freeze({list,find,canEquip,signature,skillSignature,releaseFrame,equip,press,input,revise,offer,advance,
    canOpen,transfer,stepTails,bindStep,stepVines,release,react,pursuitOrder});
})();
