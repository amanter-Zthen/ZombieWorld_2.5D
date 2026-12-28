// Independent 120 Hz studies. Input marks describe intent. The complete path
// and the dummy's response can be sampled without running a combat tick.
(() => {
  'use strict';
  const A = globalThis.Arena;
  // Horizontal keys are [frame, ground x, tangent in px/tick]. A shared
  // tangent carries momentum across a key. Omit it for a planted stance.
  function travel(keys, t) {
    for (let i = 1; i < keys.length; i++) {
      const [end, x1, v1 = 0] = keys[i];
      if (t > end) continue;
      const [start, x0, v0 = 0] = keys[i - 1], span = end - start;
      const u = (t - start) / span, v = 1 - u;
      return x0 + (x1 - x0) * u*u*(3 - 2*u) + span*u*v*(v*v0 - u*v1);
    }
    return keys.at(-1)[1];
  }

  // Two free-flight halves share zero vertical speed at the apex. In B the
  // longer descending half runs uninterrupted through the strike handoff.
  function flight(t, floor, apex, land, height) {
    if (t <= floor || t >= land) return 0;
    const u = (t - apex) / (t < apex ? apex - floor : land - apex);
    return height * (1 - u*u);
  }

  const studies = {
    rising: {
      join:91, contact:100, peak:105, hold:4, end:186,
      focus:[26,43,78,94],
      inputs:[[1,'位移',0],[2,'掌中孕风',36],[3,'跳跃',68]],
      beats:[[0,'蓄势'],[9,'蹬地冲刺'],[36,'抵近'],[37,'掌中孕风'],[68,'拧身蓄力'],
        [91,'起拳'],[100,'命中'],[105,'风拳爆发'],[127,'升至顶点'],[158,'落地缓冲'],[186,'站定']],
      x:[[0,360],[8,357],[16,377,4.4],[26,415,2.6],[36,429],[45,427.5],
        [67,428],[84,425.5],[91,427,.55],[100,441,1.34],[111,449,.29],
        [127,452,.14],[158,456,.11],[164,456.4],[179,455]],
      air:[97,127,158,45], dash:[9,36], dust:[12,18,25,32],
      strike:'uppercut', fade:158, tint:'#e4fff9',
      response:{push:27, span:38, lift:53, hang:54}
    },
    falling: {
      join:66, contact:82, peak:86, hold:5, end:157,
      focus:[29,42,55,68,.92],
      inputs:[[1,'跳跃',0],[2,'前扑',36],[3,'震地',60]],
      beats:[[0,'屈膝蓄势'],[16,'蹬地起跳'],[36,'前扑'],[46,'空中收身'],[47,'俯冲'],
        [60,'举臂'],[66,'挥臂下砸'],[82,'触地'],[86,'震波爆发'],[94,'沉身卸力'],[122,'撑起'],[157,'站定']],
      x:[[0,360],[11,358],[16,361.4,1.24],[46,400,1.32],[82,444,1],
        [89,446.4],[94,446.4],[122,444],[148,443]],
      air:[15,46,82,55], dash:[36,66], dust:[16],
      strike:'slam', fade:132, tint:'#d6c9ae',
      response:{push:42, span:40, lift:16, hang:32}
    },
    drive: {
      join:60, contact:69, peak:71, hold:3, end:118,
      focus:[23,35,48,60,.84],
      inputs:[[1,'位移',0],[2,'风拳',32]],
      beats:[[0,'蓄势'],[9,'蹬地冲刺'],[32,'抵近'],[33,'扎步转肩'],[60,'送肩出拳'],
        [69,'命中'],[71,'风压爆发'],[79,'送拳到底'],[88,'收拳回身'],[118,'站定']],
      x:[[0,360],[8,358],[16,381,4.5],[24,412,2.55],[32,422],
        [41,420],[54,418],[60,419.5,.55],[69,439,1.75],[79,446],[93,441],[110,442]],
      dash:[9,32], dust:[12,17,23,29],
      strike:'punch', fade:99, tint:'#edf9fa',
      response:{push:34, span:28, lift:0, hang:0}
    },
    orb: {
      join:0, release:86, contact:108, peak:112, hold:2, end:154,
      focus:[39,55,73,86,.86],
      inputs:[[2,'掌中孕风',0]],
      beats:[[0,'起掌'],[15,'引风'],[36,'掌中凝聚'],[64,'风核成形'],[69,'引臂蓄力'],
        [80,'踏步挥臂'],[86,'风球离手'],[90,'卸力退步'],[98,'破空飞行'],[108,'命中'],[112,'风压迸散'],[124,'余风剥离'],[140,'回身'],[154,'站定']],
      x:[[0,360],[54,360],[74,353],[80,353.5,.45],[86,358.5,.83],[89,360],
        [94,354,-1.5],[99,351],[111,353],[126,357],[142,360]],
      dust:[], response:{push:22, span:25, lift:8, hang:22}
    }
  };

  // Anchor the throw once, at the actual reach-limited palm. Later samples
  // depend only on that point and the original contact plane of the dummy.
  function orbAt(study, frames, player, sequence, dummy) {
    const {release,contact}=study, {t}=sequence;
    if(t<=release){
      const hand=A.performance.hand(player,sequence);
      return {...hand,release,phase:t===release?'flight':'held',trail:[]};
    }
    const origin=frames[release].sequence.projectile;
    const trail=[];
    if(t-contact<12)for(let i=t-1;i>=Math.max(release,t-12);i--){
      const p=frames[i].sequence.projectile;
      trail.push([p.x,p.y]);
    }
    return projectileAt(study,t,origin,{x:dummy.x-dummy.r,y:dummy.y-21},dummy.r,0,trail);
  }

  // Keep the same acceleration and slight deflection for a free street throw.
  function projectileAt({release,contact},t,origin,end,throughX,throughY,trail) {
    const u=Math.min(1,(t-release)/(contact-release)),age=t-contact;
    const progress=u+.32*u*(1-u)*(1-1.6*u), carry=Math.min(1,Math.max(0,age)/3);
    const x=origin.x+(end.x-origin.x)*progress+throughX*carry;
    const y=origin.y+(end.y-origin.y)*progress-.4*Math.sin(Math.PI*u)+throughY*carry;
    const phase=age<0?'flight':age<42?'impact':'spent';
    return {x,y,release,phase,trail};
  }

  function position(base, previous, x, z) {
    const vx = x - previous.x;
    return {...base, x, z, dx:1, dy:0, vx, vy:0, vz:z - previous.z,
      walk:previous.walk + (z ? 0 : Math.abs(vx) * .15)};
  }

  function reaction(base, previous, age, response) {
    if (!response || age < 0) return {...base};
    const {push, span, lift, hang} = response;
    const x = base.x + push * (1 - (1 - Math.min(1, age / span)) ** 3);
    const z = flight(age, 0, hang / 2, hang, lift);
    const down = age - (hang || 16);
    return {...position(base, previous, x, z), flash:Math.max(0, 23 - age),
      stun:Math.max(0, -down), recover:down < 0 ? 0 : Math.max(0, 14 - down)};
  }

  // Only the drawing clock is retimed. The first active sample is exactly
  // wind + 1 and the last footprint stays fixed in world space as it fades.
  function actionAt(id, study, t, startZ, confirmedTargets) {
    const {dash, join, contact, fade, strike} = study;
    if (dash && t >= dash[0] && t < dash[1]) {
      const m = A.motionById('motion.rush');
      return {castId:1, routeId:null, motionId:m.id, outcomeId:'rush', duration:m.duration,
        dx:1, dy:0, age:t - dash[0] + 1, startZ:startZ(dash[0]), confirmedTargets:[]};
    }
    if (!strike || t < join || t >= fade) return null;
    const m = A.motionById(A.outcomeById(strike).motionId);
    const age = t < contact ? 1 + Math.floor(m.wind * (t - join) / (contact - join))
      : m.wind + 1 + Math.floor((m.duration - m.wind - 1) * (t - contact) / (fade - contact));
    return {castId:2, routeId:id, motionId:m.id, outcomeId:strike, duration:m.duration,
      age, dx:1, dy:0, startZ:startZ(join), confirmedTargets:t < contact ? [] : confirmedTargets};
  }

  // The street samples the authored root deltas and drawing clock directly.
  // Only the rehearsal below constructs a stage, fixed mark and dummy.
  const studyFor = id => Object.hasOwn(A.arts || {},id) ? A.arts[id].study :
    Object.hasOwn(studies,id) ? studies[id] : undefined;
  const rootAt = (study,t) => ({x:travel(study.x,t),
    z:study.z ? Math.max(0,travel(study.z,t)) : study.air ? flight(t,...study.air) : 0});
  // Alternative footwork drives physical motion only. The visual projection
  // continues to use the common track plus the collision-corrected history.
  const strideAt = (study,index,t) => travel(study.strides[index],t);

  // Rehearsal plays the accepted inputs at their authored beats. The order
  // within this cut matters even when a linked two-key branch ends on key 3.
  function lastDecision(study) {
    if (study.inputs.length !== 3) return null;
    const start = study.inputs[1][2], end = study.inputs[2][2];
    if (!(start > study.inputs[0][2] && start < end && end <= study.end)) return null;
    return {start, end};
  }

  // Fit the scenery envelope inside the final decision. Preserve its ramp
  // proportions and depth, and leave an already narrower envelope in place.
  function worldPace(study, config, bounds) {
    const {start, end} = bounds;
    const [a,b,c,d,depth = 1] = study.focus || [start,start+(end-start)/4,end-(end-start)/4,end];
    const from = Math.max(start,a), to = Math.min(end,d);
    if (from >= to) return () => 1;
    // Keep both easing durations when they fit. Otherwise meet at a
    // shared pose so the full authored depth is reached without a jump.
    let slow = from+(b-a), unwind = to-(d-c);
    if (slow > unwind) slow = unwind = from + Math.round((to-from)*(b-a)/(b-a+d-c));
    const contrast = (1 - A.focusRate(config)) * depth;
    function ramp(t, a, b) {
      if (a === b) return t < a ? 0 : 1;
      const u = Math.min(1, Math.max(0, (t - a) / (b - a)));
      return u * u * (3 - 2 * u);
    }
    return t => t < from || t >= to ? 1 : 1 - contrast * (ramp(t,from,slow) - ramp(t,unwind,to));
  }

  // An opt-in decision uses the same rational pace as the live clock. It
  // finishes before contact so the impact hold keeps its own duration.
  function decisionClock(study, config, bounds) {
    const range = study.decisionSpan;
    if (range === undefined) return null;
    if (!Array.isArray(range) || range.length !== 2 ||
        !Number.isInteger(range[0]) || !Number.isInteger(range[1]) ||
        range[0] < 0 || range[0] >= range[1] || range[1] > study.end ||
        (study.contact >= 0 && range[1] > study.contact))
      throw new RangeError('decisionSpan requires [start, endExclusive] within the pre-contact track');
    const start = Math.max(bounds.start,range[0]), end = Math.min(bounds.end,range[1]);
    if (start >= end) return null;
    const span = end - start;
    const total = config.focus ? Math.max(span, config.window) : span;
    return {start, end, span, total, rate:A.focusRate(config, span, total)};
  }

  // Preserve the fraction already played of the current pose, including
  // repeated decision samples and contact holds, when switching clocks.
  function remapCursor(current, next, cursor) {
    const from = current.timeline, to = next.timeline;
    if (from.length === to.length) return cursor;
    if (cursor >= from.length) return to.length;
    const t = from[Math.floor(cursor)], i = from.indexOf(t), j = to.indexOf(t);
    const count = from.lastIndexOf(t) + 1 - i, end = to.lastIndexOf(t) + 1;
    // Rounding a fractional cursor just below the boundary can otherwise
    // land on the following cue when the current run is compressed.
    return Math.min(end * (1 - Number.EPSILON), j + (cursor - i) * (end - j) / count);
  }

  function cut(id, {focus = true, window = A.catalog.policy.window} = {}) {
    const art = A.arts && Object.hasOwn(A.arts, id) ? A.arts[id] : null;
    const study = studyFor(id);
    if (!study) return;
    const {join, contact, peak, air, tint} = study;
    const {state, config} = A.create({mapId:'city-07', seed:7, config:{mode:'free', guided:true, focus, window}});
    const bounds = lastDecision(study);
    const decision = bounds && decisionClock(study, config, bounds);
    const pace = decision ? t => t >= decision.start && t < decision.end ? decision.rate : 1
      : bounds && !study.decisionSpan ? worldPace(study, config, bounds) : () => 1;
    // The first root key is the actual rehearsal mark. A close-range single
    // can start beside the dummy without inheriting a phantom first stride.
    const map = A.validateMap({...state.map, spawn:{x:study.x[0][1], y:232}, targets:[
      {id:'mark', enemyId:'training-dummy', name:'训练人偶', visualId:'city-target', x:458, y:232, r:10}
    ]});
    const {player:base, targets:[dummy]} = A.spawn(map);
    const beats = study.beats.map(([at,label]) => ({at,label}));
    const inputs = study.inputs.map(([key,label,at]) => ({key,label,at}));
    const frames = [], timeline = [];
    let beat = 0;
    for (let t = 0; t <= study.end; t++) {
      const previous = frames[t - 1];
      const worldRate = pace(t);
      // The timeline already stretches both tracks in a decision. Each
      // distinct pose still advances the scenery by one complete tick.
      const worldStep = decision ? 1 : worldRate;
      const worldTick = previous ? previous.sequence.worldTick + worldStep : 0;
      const {x,z} = rootAt(study,t);
      const player = position(base, previous?.player || base, x, z);
      if (air && t >= air[2]) player.recover = Math.max(0, 10 - (t - air[2]));
      const sinceHit = contact < 0 ? -1 : t > contact ? worldTick - frames[contact].sequence.worldTick : t - contact;
      const prior = previous?.targets[0] || dummy;
      const target = reaction(dummy, prior, sinceHit, study.response);
      if (art?.react && contact >= 0 && sinceHit >= 0) {
        // Start each sample from the ordinary response. A released control
        // can omit its fields without carrying any state from the last pose.
        Object.assign(target, art.react(sinceHit, dummy));
        target.z = Math.max(0, target.z);
        target.vx = target.x - prior.x;
        target.vy = target.y - prior.y;
        target.vz = target.z - prior.z;
        target.walk = prior.walk + (target.z ? 0 : Math.hypot(target.vx, target.vy) * .15);
      }
      // Standalone art owns its two draw passes. Only the original pilots
      // borrow street actions, contact footprints and generic cue sprites.
      const action = art ? null : actionAt(id, study, t, start=>frames[start-1].player.z, [target.id]);
      let shape = null;
      if (action && t >= contact) {
        shape = A.contactShape(A.motionById(action.motionId), A.outcomeById(action.outcomeId), action.age, player, action);
        if (shape) shape.tint = tint;
        action.lastShape = shape || previous.action.lastShape;
      }
      const fx = (previous?.fx || []).filter(f => f.age + worldStep < f.duration)
        .map(f => ({...f, age:f.age + worldStep}));
      function cue(type, x, z, duration, strength, color) {
        fx.push({type, routeId:id, x, y:player.y, z, dx:type === 'dust' ? -1 : 1, dy:0,
          age:0, duration, strength, tint:color});
      }
      if (!art) {
        if (study.dust.includes(t)) cue('dust', player.x, 0, 16, .42, '#bacbcc');
        if (air && t === air[2]) cue('land', player.x, 0, 22, .65, '#bcd4d4');
        if (t === contact && id !== 'orb') cue('impact', target.x, id === 'falling' ? 7 : 21, 21, .55, tint);
      }
      if (beats[beat + 1]?.at === t) beat++;
      const sequence = {id, t, phase:beats[beat].label, contact, peak, worldTick, worldRate};
      if (id === 'orb') sequence.projectile = orbAt(study,frames,player,sequence,dummy);
      if (id === 'falling' && t >= contact) sequence.impactX = frames[contact]?.player.x ?? player.x;
      frames.push({map, tick:t, guided:true, player, targets:[target], action, shape, fx, sequence});
      timeline.push(t);
      if (t === contact) for (let i = 0; i < study.hold; i++) timeline.push(t);
    }
    if (decision && decision.total > decision.span) {
      const {start, span, total} = decision;
      const samples = Array.from({length:total}, (_,i) => start + Math.floor(i * span / total));
      timeline.splice(start, span, ...samples);
    }
    return {frames, timeline, join, contact, peak, config, beats, inputs};
  }
  A.sequence = Object.freeze({cut, remapCursor, studyFor, rootAt, strideAt, actionAt, projectileAt});
})();
