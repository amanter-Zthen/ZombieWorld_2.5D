// One unfrozen world tick. Coordinates are ground pixels, velocity is pixels per tick.
(() => {
  'use strict';
  const A = globalThis.Arena;
  const {motionById, outcomeById} = A;
  const recoil = motionById('motion.recoil').duration;
  const recovery = motionById('motion.recover').duration;
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const unit = x => clamp(x, 0, 1);
  const brake = u => u * (2 - u);
  const smooth = u => u * u * (3 - 2 * u);
  const epsilon = 1e-7;

  // A parabolic flight through the current elevation, an absolute apex and the floor.
  // Redirecting an airborne actor never adds the previous height to a new apex.
  function arc(base, peak, u) {
    if (u <= 0) return base;
    if (u >= 1) return 0;
    const top = Math.max(base, peak), rise = Math.sqrt(top - base);
    return top - (rise - (rise + Math.sqrt(top)) * u) ** 2;
  }

  // Elapsed ticks are measured at the end of a step. Travel is the difference of
  // two samples, so changing pose keys and clipping against walls cannot add speed.
  function motionSample(m, elapsed, startZ = 0) {
    const wind = unit(elapsed / Math.max(1, m.wind));
    const active = unit((elapsed - m.wind) / Math.max(1, m.active));
    let travel = active, z = 0;
    switch (m.travel) {
      case 'rush':
        travel = brake(active);
        if (m.role === 'ram') z = startZ * (1 - active * active);
        break;
      case 'slide': travel = 1 - (1 - active) ** 1.8; break;
      case 'lunge': travel = smooth(active); break;
      case 'vault':
      case 'dive':
        travel = m.travel === 'vault' ? smooth(wind) : wind * wind;
        z = m.travel === 'dive' && startZ > 0 ? startZ * (1 - wind * wind) : arc(startZ, m.height, wind);
        break;
      case 'rise': {
        const air = unit((elapsed - m.wind) / Math.max(1, m.duration - m.wind - 8));
        travel = brake(active);
        z = arc(startZ * (1 - .5 * wind), m.height, air);
        break;
      }
      default:
        if (m.height) z = arc(startZ, m.height, active);
    }
    return {distance: m.distance * travel, z};
  }

  function turn(body, x, y, rate) {
    if (!x && !y) { body.turn = 0; return; }
    const angle = Math.atan2(body.fx * y - body.fy * x, body.fx * x + body.fy * y);
    const step = clamp(angle, -rate, rate);
    const heading = Math.atan2(body.fy, body.fx) + step;
    body.fx = Math.cos(heading);
    body.fy = Math.sin(heading);
    body.turn = angle - step;
  }

  function separate(body, x, y, radius) {
    const dx = body.x - x, dy = body.y - y;
    if (dx * dx + dy * dy >= (radius - epsilon) ** 2) return false;
    const length = Math.hypot(dx, dy);
    body.x = x + radius * (length ? dx / length : body.fx);
    body.y = y + radius * (length ? dy / length : body.fy);
    return true;
  }

  function clearProp(body, box) {
    const x = clamp(body.x, box.x, box.x + box.w);
    const y = clamp(body.y, box.y, box.y + box.h);
    if (x !== body.x || y !== body.y) return separate(body, x, y, body.r);
    // A descending foot can already be inside a low obstacle. Exit by its nearest face.
    const left = x - box.x, top = y - box.y;
    const gap = Math.min(left, box.w - left, top, box.h - top);
    if (gap === left) body.x = box.x - body.r;
    else if (gap === box.w - left) body.x = box.x + box.w + body.r;
    else if (gap === top) body.y = box.y - body.r;
    else body.y = box.y + box.h + body.r;
    return true;
  }

  function resolve(state, body) {
    const {bounds, props} = state.map;
    const jump = body === state.player;
    for (let pass = 0; pass < 5; pass++) {
      body.x = clamp(body.x, bounds.x + body.r, bounds.x + bounds.w - body.r);
      body.y = clamp(body.y, bounds.y + body.r, bounds.y + bounds.h - body.r);
      let changed = false;
      for (const box of props) {
        if (jump && body.z >= 19 && box.kind !== 'crate') continue;
        if (clearProp(body, box)) changed = true;
      }
      if (!jump && state.player.z - body.z < 30 &&
          separate(body, state.player.x, state.player.y, body.r + state.player.r)) changed = true;
      for (const other of state.targets) {
        if (body === other || (jump && body.z - other.z >= 30)) continue;
        if (separate(body, other.x, other.y, body.r + other.r)) changed = true;
      }
      if (!changed) return true;
    }
    return false;
  }

  // Several overlapping exclusion circles can trap the projection solver when
  // the player drops into a group. Search outwards from the landing, never spawn.
  function landing(state, p, x, y) {
    const {w, h} = state.map.bounds;
    let closest = Infinity, bestX = x, bestY = y;
    for (let span = 4; span < Math.hypot(w, h) && span < closest; span += 4) {
      for (let i = 0; i < 16; i++) {
        p.x = x + span * Math.cos(i * Math.PI / 8);
        p.y = y + span * Math.sin(i * Math.PI / 8);
        if (!resolve(state, p)) continue;
        const distance = Math.hypot(p.x - x, p.y - y);
        if (distance < closest) {
          closest = distance;
          bestX = p.x;
          bestY = p.y;
        }
      }
    }
    p.x = bestX;
    p.y = bestY;
  }

  function move(state, body, dx, dy) {
    const x = body.x, y = body.y;
    // Substeps are shorter than the thinnest collider even on the fastest dash.
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3));
    for (let i = 0; i < n; i++) {
      const oldX = body.x, oldY = body.y;
      body.x += dx / n;
      body.y += dy / n;
      if (!resolve(state, body)) {
        body.x = oldX;
        body.y = oldY;
        if (body === state.player && !resolve(state, body)) {
          landing(state, body, oldX, oldY);
        }
        break;
      }
    }
    body.vx = body.x - x;
    body.vy = body.y - y;
  }

  function effect(state, type, body, dx, dy, tint, strength, duration, z = body.z, routeId) {
    const fx = {type, x:body.x, y:body.y, z, dx, dy, age:0, duration, tint, strength};
    // A cue may outlive its cast. Keep the originating review binding even
    // after another move takes over. Preview switches never enter the world.
    if (state.guided && routeId) fx.routeId = routeId;
    state.fx.push(fx);
  }

  // Steering changes horizontal momentum, never the ballistic clock or the
  // command's original aim. Releasing the stick keeps accumulated momentum.
  function jumpVector(s,edge) {
    let x=edge.airX ?? (edge.directed ? edge.dx : 0);
    let y=edge.airY ?? (edge.directed ? edge.dy : 0);
    if (s.move.x || s.move.y) {
      const dx=s.move.x-x,dy=s.move.y-y,d=Math.hypot(dx,dy);
      const k=d ? Math.min(1,.16/d) : 0;
      x+=dx*k; y+=dy*k;
    }
    edge.airX=x; edge.airY=y;
    return {x,y};
  }
  function playerStep(state, action, motion) {
    const p = state.player, oldZ = p.z;
    if (p.recover) p.recover--;
    let dx, dy;
    if (action) {
      const {age, startZ} = action;
      const travel = motionSample(motion, age + 1, startZ).distance - motionSample(motion, age, startZ).distance;
      if (state.guided && !state.legacyMotion && motion.role==='jump') {
        const landed=age>=motion.wind+motion.active;
        const v=landed ? state.move : jumpVector(state,action);
        turn(p,v.x,v.y,Math.PI/10);
        dx=(landed ? A.catalog.policy.stepSpeed : travel)*v.x;
        dy=(landed ? A.catalog.policy.stepSpeed : travel)*v.y;
      } else {
        turn(p, action.dx, action.dy, Math.PI / Math.max(1, Math.min(7, motion.wind)));
        const stride = motion.role === 'jump' && !action.directed ? 0 : travel;
        dx = stride * action.dx;
        dy = stride * action.dy;
      }
      if (!age && (motion.height || (motion.role === 'ram' && startZ > 0))) {
        p.flight = {motionId:motion.id, startZ, age:0, cast_id:action.castId};
        if (state.guided && action.routeId) p.flight.routeId = action.routeId;
        p.recover = 0;
      }
    } else {
      turn(p, state.move.x, state.move.y, Math.PI / 10);
      dx = A.catalog.policy.stepSpeed * state.move.x;
      dy = A.catalog.policy.stepSpeed * state.move.y;
    }
    // A strike can replace the jump action without replacing its ballistic clock.
    const flight = p.flight;
    if (flight) {
      const launch = motionById(flight.motionId);
      p.z = motionSample(launch, ++flight.age, flight.startZ).z;
      // Keep a committed late dive airborne through the already queued dash cue.
      // The reservation expires at that cue's first legal cancel even on a stale queue.
      if (!p.z && oldZ && motion && launch.role === 'jump' && state.queue[0]?.outcomeId === 'slam' &&
          flight.age < launch.wind + launch.active + motion.cancel) {
        p.z = oldZ * .9;
      }
    }
    p.vz = p.z - oldZ;
    move(state, p, dx, dy);
    const speed = Math.hypot(p.vx, p.vy);
    if (!p.z) p.walk += speed * .15;
    if (oldZ > 0 && !p.z) {
      p.recover = 10;
      p.flight = null;
      effect(state, 'land', p, p.fx, p.fy, '#bcd4d4', unit(-p.vz / 6), 22, p.z, flight.routeId);
      A.emit(state, 'land', '落地', {cast_id:flight.cast_id, motionId:flight.motionId});
    } else if (!p.z && speed > 2.5 && action && action.age % 3 === 0) {
      effect(state, 'dust', p, -p.fx, -p.fy, '#bacbcc', unit(speed / 10), 16);
    }
  }

  function targetStep(state, t) {
    if (t.flash) t.flash--;
    if (t.recover) t.recover--;
    const reaction = t.reaction;
    if (!reaction) return;
    const age = ++reaction.age, oldZ = t.z;
    if (reaction.authored && A.practice.react(state,t,reaction)) return;
    let dx = 0, dy = 0;
    if (age <= (reaction.span || recoil)) {
      const span = reaction.span ? reaction.push *
        ((1-(age-1)/reaction.span)**3 - (1-age/reaction.span)**3) :
        reaction.push * (brake(age / recoil) - brake((age - 1) / recoil));
      dx = t.dx * span;
      dy = t.dy * span;
    }
    if (age <= reaction.hang) t.z = arc(reaction.base, reaction.lift, age / reaction.hang);
    t.vz = t.z - oldZ;
    if (t.stun && --t.stun === 0) t.recover = recovery;
    if (reaction.bind) A.practice.bindStep(t,reaction,age);
    // Re-form the practice line after a quiet interval. Return motion uses the
    // same colliders as recoil, including the player and other mannequins.
    if (age > A.catalog.policy.returnDelay && !reaction.bind) {
      const x = t.home.x - t.x, y = t.home.y - t.y, gap = Math.hypot(x, y);
      const ratio = gap ? Math.min(1, .75 / gap) : 0;
      dx = x * ratio;
      dy = y * ratio;
      if (gap < epsilon) t.reaction = null;
    }
    if (dx || dy) move(state, t, dx, dy);
    else t.vx = t.vy = 0;
    if (oldZ > 0 && !t.z) effect(state, 'land', t, t.dx, t.dy, '#d8ba91', .52, 16);
  }

  function contactShape(m, o, elapsed, p, action) {
    const hit = o.hit, age = elapsed - 1;
    if (!hit || age < m.wind || age >= m.wind + m.active) return null;
    const {shape, width, angle, thickness = 0} = hit;
    // The gust front reaches its tip by the earliest handoff to the second cue.
    // Spray extends quickly, then keeps its narrow footprint through the hold.
    let spread = 1;
    if (m.role === 'gust') spread = unit((elapsed - m.wind) / Math.min(6, m.active));
    else if (m.role === 'spray') spread = unit((elapsed - m.wind) / Math.min(5, m.active));
    else if (o.fire && m.travel === 'even') spread = unit(1.5 * (elapsed - m.wind) / m.active);
    return {x:p.x, y:p.y, z:p.z, dx:action.dx, dy:action.dy, shape, angle, width, thickness,
      reach:hit.reach * spread, tint:o.tint};
  }

  // Test the entire target circle against the same footprint used by the overlay.
  function touches(s, t) {
    const x = t.x - s.x, y = t.y - s.y;
    const along = x * s.dx + y * s.dy, side = Math.abs(x * s.dy - y * s.dx);
    if (s.shape === 'lane') {
      return Math.hypot(along - clamp(along, 0, s.reach), Math.max(0, side - s.width)) <= t.r + epsilon;
    }
    const length = Math.hypot(x, y);
    if (length > s.reach + t.r + epsilon) return false;
    if (s.shape === 'disc') return true;
    const inner = s.thickness ? Math.max(0, s.reach - s.thickness) : 0;
    if (length + t.r < inner - epsilon) return false;
    const angle = s.angle * Math.PI / 180, cos = Math.cos(angle), sin = Math.sin(angle);
    if (along >= cos * length) return true;
    const nearest = clamp(along * cos + side * sin, inner, s.reach);
    return Math.hypot(along - cos * nearest, side - sin * nearest) <= t.r + epsilon;
  }

  // Separating axes for a segment and a rectangle: both street axes and the
  // normal of the segment. A prop can shield one target in a multi-target cast.
  function shields(s, t, box) {
    const x = t.x - s.x, y = t.y - s.y;
    const u = s.x + t.x - 2 * box.x - box.w, v = s.y + t.y - 2 * box.y - box.h;
    return Math.abs(u) <= box.w + Math.abs(x) && Math.abs(v) <= box.h + Math.abs(y) &&
      Math.abs(x * v - y * u) <= Math.abs(x) * box.h + Math.abs(y) * box.w;
  }

  function contact(state, a, o, s, t) {
    const h = o.hit, immune = !!t.tags['tag:invulnerable'], training = !!t.tags['tag:training'];
    const hitId = 'hit-' + (++state.hitSeq);
    a.hitIds[t.id] = hitId;
    const fields = {cast_id:a.castId, hit_id:hitId, targetId:t.id, abilityId:a.abilityId,
      outcomeId:o.id, routeId:a.routeId, masteryEligible:!!a.masteryOpen && !immune && !training, sourceId:state.player.id};
    if (a.link) fields.linked_cast_id = a.link.castId;
    const name = '人偶 ' + t.id.replace(/^target-/, '');
    const emit = (type, text, more) => A.emit(state, type, text, {...fields, ...more});
    emit('potential_contact', o.name + ' · 接触' + name);
    emit('evasion_or_spatial_immune', name + (immune ? ' · 无敌免疫' : ' · 判定通过'),
      {immune, evaded:false, reason:immune ? 'tag:invulnerable' : null});
    if (immune) {
      effect(state, 'immune', t, s.dx, s.dy, '#9dcfff', .5, 20, t.z + 20);
      return;
    }

    a.confirmedTargets.push(t.id);
    const x = t.x - s.x, y = t.y - s.y, length = Math.hypot(x, y);
    const radial = length && s.shape !== 'lane' && o.id !== 'uppercut';
    t.dx = radial ? x / length : s.dx;
    t.dy = radial ? y / length : s.dy;
    t.home ??= {x:t.x, y:t.y};
    const hang = h.hang || (t.z ? Math.max(1, t.reaction.hang - t.reaction.age) : 0);
    if (t.reaction?.authored) { delete t.control; delete t.roll; }
    if (t.reaction?.trialControl) {
      delete t.control; delete t.roll; delete t.bury; delete t.pulse;
    }
    t.reaction = {age:0, base:t.z, lift:h.lift, hang, push:h.push};
    if (h.span) t.reaction.span = h.span;
    if (t.control === 'bound') {
      A.practice.release(t);
      if (!state.legacyMotion && state.vines) {
        state.vines=state.vines.filter(q=>q.vine.targetId!==t.id);
        if (!state.vines.length) delete state.vines;
      }
    }
    t.flash = 23;
    t.stun = Math.max(recoil, hang);
    t.recover = 0;
    if (h.bind) {
      t.reaction.bind = {id:h.bind,castId:a.castId,x:t.x,y:t.y};
      if (h.bindScale) t.reaction.bind.timeScale=h.bindScale;
      A.practice.bindStep(t,t.reaction,0);
    }
    if (h.authored) {
      t.reaction.authored={id:h.authored,castId:a.castId,offset:h.offset,travel:0};
      A.practice.react(state,t,t.reaction);
    }
    state.hits++;
    state.stop = Math.max(state.stop, h.stop);
    effect(state, 'impact', t, t.dx, t.dy, o.tint, unit(h.stop / 8), 24, t.z + 20, a.routeId);
    emit('resolved_damage_or_control', o.name + ' · 命中' + name, {push:h.push, lift:h.lift, hang});
    emit('status_applied', name + (h.bind ? ' · 缠缚' : t.control ? ' · '+t.control : h.lift ? ' · 浮空' : ' · 后仰'),
      {status:t.control || (h.lift ? 'airborne' : 'recoil'), duration:t.stun});
    if (fields.masteryEligible) emit('mastery_contribution', o.name + ' · 熟练度资格试算通过', {branchId:o.branchId});
  }

  const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const nearest = from => (a, b) => distance2(a, from) - distance2(b, from) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const blocked = (state, origin, target) => state.map.props.some(box => shields(origin, target, box));

  // A point discharge makes one decision at release. A miss, removal or tag
  // change cannot transfer a committed shot to another actor later in the cast.
  function discharge(state, a, o, s) {
    const linked = o.id === 'storm';
    if (linked) {
      const angle = outcomeById('gust').hit.angle * Math.PI / 180;
      if (!a.link || a.link.dx * s.dx + a.link.dy * s.dy < Math.cos(angle) - epsilon) return null;
    }
    const lookup = id => state.targets.find(t => t.id === id);
    const eligible = t => t && (!linked || !t.tags['tag:invulnerable']) &&
      Math.abs(s.z - t.z) <= 32 && touches(s, t) && !blocked(state, s, t);
    if (!Object.hasOwn(a, 'focusId')) {
      // Follow gust resolution order. A basic bolt stops at the closest body.
      const candidates = linked ? a.link.targets.map(lookup) : state.targets.slice().sort(nearest(s));
      const target = candidates.find(eligible);
      a.focusId = target?.id ?? null;
      if (target) contact(state, a, o, s, target);
    }
    const t = lookup(a.focusId);
    if (!eligible(t) || t.tags['tag:invulnerable'] || !a.confirmedTargets.includes(t.id)) return null;
    const x = t.x - s.x, y = t.y - s.y, reach = Math.hypot(x, y);
    return {...s, targetId:t.id, tx:t.x, ty:t.y, tz:t.z + 20, reach,
      dx:reach ? x / reach : s.dx, dy:reach ? y / reach : s.dy};
  }

  function stepScene(state) {
    let live = 0;
    for (const fx of state.fx) if (++fx.age < fx.duration) state.fx[live++] = fx;
    state.fx.length = live;
    for (const target of state.targets) targetStep(state, target);
    if (state.vines) A.practice.stepVines(state);
    if (state.tails || state.idleReturn) A.practice.stepTails(state);
    if (state.trialId) A.trialDelivery?.step?.(state);
  }

  function advance(state) {
    stepScene(state);
    const a = state.action, m = a && motionById(a.motionId), o = a && outcomeById(a.outcomeId);
    playerStep(state, a, m);
    const s = state.shape = a ? contactShape(m, o, a.age + 1, state.player, a) : null;
    if (!s) return;
    if (m.role === 'bolt' || m.role === 'storm') {
      state.shape = discharge(state, a, o, s);
      return;
    }
    let vertical = 32;
    if (m.travel === 'dive' || m.travel === 'vault') vertical = 16;
    if (m.travel === 'rise') vertical = m.height;
    if (m.role === 'ram') vertical = 42;
    for (const t of state.targets) {
      if (Object.hasOwn(a.hitIds, t.id) || !touches(s, t)) continue;
      if (Math.abs(t.z - s.z) > vertical || blocked(state, s, t)) continue;
      contact(state, a, o, s, t);
    }
  }

  Object.assign(A, {advance, motionSample, contactShape});
  A.street = Object.freeze({stepScene,move,jumpVector,contact,blocked,touches,nearest,effect});
})();
