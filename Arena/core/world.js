// One unfrozen world tick. Coordinates are ground pixels, velocity is pixels per tick.
(() => {
  'use strict';
  const A = globalThis.Arena;
  const {motionById, outcomeById} = A;
  const blaze = outcomeById('blaze');
  const {swords:guard, burn:fire} = blaze.hit;
  const pursuitMoves = new Set(['punch','kick','sweep']);
  const wheel = outcomeById('wheel'), wheelMotion = motionById(wheel.motionId);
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

  function playerStep(state, action, motion) {
    const p = state.player, oldZ = p.z;
    if (p.recover) p.recover--;
    let dx, dy;
    if (action) {
      const {age, startZ} = action;
      turn(p, action.dx, action.dy, Math.PI / Math.max(1, Math.min(7, motion.wind)));
      const travel = motionSample(motion, age + 1, startZ).distance - motionSample(motion, age, startZ).distance;
      const stride = motion.role === 'jump' && !action.directed ? 0 : travel;
      dx = stride * action.dx;
      dy = stride * action.dy;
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
    if (age > A.catalog.policy.returnDelay) {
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
    if (o.id === 'blaze') m = A.blazeMotion(action.blazeStage);
    if (!hit || age < m.wind || age >= m.wind + m.active) return null;
    const {shape, width, angle, thickness = 0} = hit;
    if (o.id === 'wheel') {
      const {tx:x,ty:y}=wheelSample(p,action,elapsed);
      return {x,y,z:0,dx:action.dx,dy:action.dy,shape,angle,width,reach:hit.reach,tint:o.tint};
    }
    if (o.id === 'blaze') {
      const slash = action.blazeStage || 1;
      const u = (elapsed - m.wind) / m.active;
      return {x:p.x,y:p.y,z:p.z,dx:action.dx,dy:action.dy,shape,angle,width,thickness,
        reach:hit.reach * brake(unit(u * 1.65)),tint:o.tint,slash};
    }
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
    if (s.slash) fields.blazeStage = fields.slash = s.slash;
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
    t.reaction = {age:0, base:t.z, lift:h.lift, hang, push:h.push};
    if (h.span) t.reaction.span = h.span;
    if (t.control === 'bound') A.practice.release(t);
    t.flash = 23;
    t.stun = Math.max(recoil, hang);
    t.recover = 0;
    if (h.bind) {
      t.reaction.bind = {id:h.bind,castId:a.castId,x:t.x,y:t.y};
      A.practice.bindStep(t,t.reaction,0);
    }
    if (h.authored) {
      t.reaction.authored={id:h.authored,castId:a.castId,offset:h.offset,travel:0};
      A.practice.react(state,t,t.reaction);
    }
    state.hits++;
    state.stop = Math.max(state.stop, h.stop);
    if (!s.slash && o!==wheel) effect(state, 'impact', t, t.dx, t.dy, o.tint, unit(h.stop / 8), 24, t.z + 20, a.routeId);
    const result = {push:h.push, lift:h.lift, hang};
    if (s.slash) Object.assign(result,swordHit(state,t,'slash',h.cuts[s.slash-1].damage,s.slash-1,s.slash));
    if (o===wheel) Object.assign(result,swordHit(state,t,'wheel',h.damage));
    emit('resolved_damage_or_control', o.name + ' · 命中' + name, result);
    emit('status_applied', name + (h.bind ? ' · 缠缚' : t.control ? ' · '+t.control : h.lift ? ' · 浮空' : ' · 后仰'),
      {status:t.control || (h.lift ? 'airborne' : 'recoil'), duration:t.stun});
    if (fields.masteryEligible) emit('mastery_contribution', o.name + ' · 熟练度资格试算通过', {branchId:o.branchId});
    if (s.slash === 2) {
      // Only blades that actually depart count for the recipient's burst.
      // Existing pursuits already have their own slot and target.
      if (state.swords?.reserved) {
        while (state.swords.slots.length) {
          if (launchSword(state,a,t,hitId,true)) a.volleyCount++;
        }
        state.swords=null;
        if (a.volleyCount) {
          a.volleyTargetId=t.id;
          detonate(state,t,a,hitId);
        }
      }
    } else if (state.swords?.slots.length && !state.swords.reserved && !a.swordFired &&
        a.abilityId==='attack' && !a.routeId && pursuitMoves.has(o.id)) {
      launchSword(state,a,t,hitId);
    }
  }

  const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const nearest = from => (a, b) => distance2(a, from) - distance2(b, from) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const blocked = (state, origin, target) => state.map.props.some(box => shields(origin, target, box));

  // Lock the ground point once at cast start. Intersect the forward ray
  // with the street and stop on the caster's side of the nearest obstacle.
  function wheelTarget(s,a) {
    const p=s.player, b=s.map.bounds;
    const limit=(x,dx,min,max)=>dx>0 ? (max-x)/dx : dx<0 ? (min-x)/dx : Infinity;
    const at=d=>({x:p.x+d*a.dx,y:p.y+d*a.dy,z:0});
    let end=Math.min(wheel.hit.range,limit(p.x,a.dx,b.x,b.x+b.w),limit(p.y,a.dy,b.y,b.y+b.h));
    if (blocked(s,p,at(end))) {
      let lo=0;
      for (let i=0;i<20;i++) {
        const mid=(lo+end)/2;
        if (blocked(s,p,at(mid))) end=mid;
        else lo=mid;
      }
      end=Math.max(0,lo-1);
    }
    return at(end);
  }

  // Shared by gameplay, the renderer and the isolated motion study. The
  // disc accelerates towards a fixed point, independent of moving targets.
  function wheelSample(s,a,age=a.age) {
    const p=s.player || s, {dx,dy}=a, {range,release,radius}=wheel.hit;
    const tx=a.wheelTarget?.x ?? p.x+dx*range, ty=a.wheelTarget?.y ?? p.y+dy*range;
    const charge=.08+.92*smooth(unit(age/release)), hitAt=wheelMotion.wind+1;
    const flight=unit((age-release)/(hitAt-release)), travel=flight*(.55+.45*flight);
    const x=p.x+4*dx, y=p.y+4*dy;
    const rising=smooth(unit(age/release)), high=(a.startZ ?? p.z)+34+56*rising;
    const spin=.38*age+.0015*age*age;
    return {x:x+(tx-x)*travel,y:y+(ty-y)*travel,z:high+(24-high)*flight**1.65,
      dx,dy,tx,ty,tz:0,charge,spin,radius:radius*charge,flight,impact:age-hitAt};
  }

  function pullWheelTargets(s,a) {
    const {pull,maxHeight}=wheel.hit, center=a.wheelTarget;
    const speed=pull.speed*(.65+.5*smooth(unit((a.age+1)/wheel.hit.release)));
    a.pullTargets.length=0;
    if (a.skipField || a.age>=wheelMotion.wind) return;
    for (const t of s.targets) {
      if (t.tags['tag:invulnerable'] || t.z>maxHeight || distance2(center,t)>pull.reach**2 ||
          blocked(s,center,t) || blocked(s,s.player,t)) continue;
      a.pullTargets.push(t.id);
      const dx=center.x-t.x, dy=center.y-t.y, distance=Math.hypot(dx,dy);
      if (distance<=pull.rest+epsilon) continue;
      // Keep the placement used by retry and let an interrupted pull return
      // home through the usual collision solver after the quiet interval.
      t.home ??= {x:t.x,y:t.y};
      if (!t.reaction || t.reaction.age>=A.catalog.policy.returnDelay)
        t.reaction={age:recoil,base:0,lift:0,hang:0,push:0};
      const fraction=Math.min(speed,(distance-pull.rest)*.2)/distance;
      move(s,t,dx*fraction,dy*fraction);
    }
  }

  // Training damage belongs to actual contacts. Keep it out of the field
  // templates, campaign HP and mastery. The view reads the exact same totals.
  // Subticks retain fractional seconds and partial final pulses after halving.
  // Keep all hit points on the same fixed grid, including cumulative totals.
  const substeps = 1024, scale = fire.period * substeps;
  const amount = n => Math.round(n*scale)/scale;
  const hitFx = {slash:'blazeHit',sword:'swordHit',volley:'swordHit',burn:'burnHit',
    detonate:'detonateHit',wheel:'wheelHit',wheelField:'wheelFieldHit'};
  function swordHit(s,t,damageKind,damage,slot=0,slash=0,extra) {
    s.swordDamage = amount(s.swordDamage+damage);
    t.swordDamage = amount(t.swordDamage+damage);
    // Once depleted, refill on the next sword hit, without resetting this
    // mannequin's placement, reactions, other skills or the cumulative tally.
    const before = t.swordHp || guard.trainingHp;
    t.swordHp = Math.max(0,amount(before-damage));
    s.fx.push({type:hitFx[damageKind],targetId:t.id,volley:damageKind==='volley',
      x:t.x,y:t.y,z:t.z+20,dx:t.dx ?? 1,dy:t.dy ?? 0,
      tint:damageKind==='wheel' || damageKind==='wheelField' ? wheel.tint : blaze.tint,age:0,duration:48,
      damage,slot,slash,swordHp:t.swordHp,...extra});
    return {damageKind,damage,swordDamage:t.swordDamage,swordHp:t.swordHp,swordHpBefore:before};
  }

  function clearBurn(s,t,reason) {
    if (!t.burn) return;
    A.emit(s,'burn_expired','灼烧结束 · '+reason,{targetId:t.id,reason,
      cast_id:t.burn.castId,stacks:t.burn.stacks,expires:t.burn.expires,isSecondary:true});
    t.burn=null;
  }
  function ignite(s,t,f) {
    const b=t.burn ??= {stacks:0,last:s.clock,next:s.clock+fire.period,pending:0};
    // Bank the elapsed portion at the old rate. A new stack never increases
    // damage retroactively, nor does a refresh postpone the next pulse.
    b.pending+=(s.clock-b.last)*b.stacks;
    b.last=s.clock;
    b.stacks=Math.min(fire.limit,b.stacks+1);
    b.expires=s.clock+fire.life;
    b.castId=f.castId;
    A.emit(s,'burn_applied','灼烧 · '+b.stacks+' 层',{targetId:t.id,stacks:b.stacks,expires:b.expires,
      cast_id:b.castId,linked_cast_id:f.linkedCastId,isSecondary:true,volley:f.volley});
  }
  function burnDamage(s,t,kind,castId,stackTicks,details={}) {
    const {stacks,expires}=t.burn;
    const damage=amount(stackTicks*fire.damage/fire.period*(details.multiplier ?? 1));
    const fields={cast_id:castId,hit_id:'hit-'+(++s.hitSeq),sourceId:s.player.id,targetId:t.id,
      abilityId:'fire',outcomeId:'blaze',routeId:null,masteryEligible:false,isSecondary:true,
      stacks,expires,...details,...swordHit(s,t,kind,damage,0,0,details)};
    const special=kind==='detonate', label=special ? '灼烧结算' : '灼烧';
    const text=label+' · '+Number(damage.toFixed(2));
    A.emit(s,'resolved_damage_or_control',text,fields);
    A.emit(s,special ? 'burn_detonated' : 'burn_tick',text,fields);
  }
  function tickBurns(s) {
    // Status time is in input ticks, including hit stop. A pulse due on the
    // same tick as a swing runs first and is never part of the remainder.
    for (const t of s.targets) {
      const b=t.burn;
      if (!b || s.clock < Math.min(b.next,b.expires)) continue;
      const end=Math.min(b.next,b.expires);
      burnDamage(s,t,'burn',b.castId,b.pending+(end-b.last)*b.stacks);
      b.pending=0;
      b.last=end;
      b.next+=fire.period;
      if (s.clock>=b.expires) clearBurn(s,t,'时限已到');
    }
  }
  function detonate(s,t,a,hitId) {
    const b=t.burn;
    if (!b || !a.volleyCount || a.volleyTargetId!==t.id) return;
    const remaining=b.expires-s.clock;
    b.expires=s.clock+Math.round(remaining*substeps/2)/substeps;
    burnDamage(s,t,'detonate',a.castId,remaining*b.stacks,
      {remaining,linked_cast_id:b.castId,trigger_hit_id:hitId,volleyCount:a.volleyCount,
        multiplier:blaze.hit.recast.multipliers[a.volleyCount]});
  }

  // Each landing owns its own expiry. A target has one exposure clock even
  // in the overlap of several fields. Leaving settles only time spent inside.
  function settleField(s,t,exposure) {
    const {damage,period}=wheel.hit.field;
    const ticks=exposure.ticks;
    if (!ticks) return;
    const points=amount(ticks*damage/period);
    const fields={cast_id:exposure.castId,hit_id:'hit-'+(++s.hitSeq),sourceId:s.player.id,targetId:t.id,
      abilityId:'fire',outcomeId:'wheel',routeId:null,isSecondary:true,masteryEligible:false,
      ticks,...swordHit(s,t,'wheelField',points)};
    const text='火场 · '+Number(points.toFixed(2));
    A.emit(s,'resolved_damage_or_control',text,fields);
    A.emit(s,'wheel_field_tick',text,fields);
    exposure.ticks=0;
    exposure.next+=period;
  }
  function tickWheelFields(s) {
    const fields=s.wheelFields, {period}=wheel.hit.field;
    for (const t of s.targets) {
      let area=null, continuing=false;
      if (!t.tags['tag:invulnerable'] && t.z<=wheel.hit.maxHeight) {
        for (const f of fields) {
          // Test the feet against the painted circle. A target outside the
          // rim cannot keep burning just because its collision disc grazes it.
          if (distance2(t,f)>f.reach*f.reach+epsilon || blocked(s,f,t)) continue;
          if (s.clock>f.born && !area) area=f;
          if (s.clock<f.expires) continuing=true;
          if (area && continuing) break;
        }
      }
      let exposure=t.wheelExposure;
      if (area) {
        if (!exposure) {
          const next=area.born+Math.ceil((s.clock-area.born)/period)*period;
          exposure=t.wheelExposure={castId:area.castId,ticks:0,next};
        }
        exposure.castId=area.castId;
        exposure.ticks++;
      }
      if (!exposure) continue;
      if (s.clock>=exposure.next || !continuing) settleField(s,t,exposure);
      if (!continuing) t.wheelExposure=null;
    }
    while (fields.length && fields[0].expires<=s.clock) {
      const f=fields.shift();
      A.emit(s,'wheel_field_expired','赤焰坠轮 · 火场消退',{cast_id:f.castId,expires:f.expires});
    }
  }
  function clearWheelFields(s,reason) {
    if (!s.wheelFields.length) return;
    for (const f of s.wheelFields)
      A.emit(s,'wheel_field_expired','火场消退 · '+reason,{cast_id:f.castId,reason,expires:f.expires});
    s.wheelFields.length=0;
    for (const t of s.targets) t.wheelExposure=null;
  }

  // Ground position + elevation, with a projected unit vector for the blade.
  // The same sample is used by the live view, preview and launch simulation.
  function swordPose(s,slot) {
    const p=s.player, side=slot-1, phase=s.tick*.047+slot*1.9;
    const charge=s.action?.blazeStage===2 ? smooth(unit(s.action.age/32)) : 0;
    // The arc's center follows the back in ground space. A constant minimum
    // spread in projection keeps three distinct blades while turning end-on.
    const x=p.x-p.fx*(46+6*charge)+side*(23+9*charge)+Math.sin(phase*.7);
    const y=p.y-p.fy*19+p.fx*side*4;
    const height=40+(slot===1 ? 11 : 0)+32*Math.abs(p.fy)-4*side*p.fx;
    const z=Math.min(y-18,p.z+y-p.y+height+2.3*Math.sin(phase)+charge*(13+4*side));
    const angle=(-16*p.fx+side*29+3*Math.sin(phase*.8)+charge*(65*p.fx-side*10))*Math.PI/180;
    return {x,y,z,dx:Math.sin(angle),dy:-Math.cos(angle)};
  }
  function fadeSword(s,p) {
    effect(s,'swordFade',p,p.dx,p.dy,blaze.tint,1,16);
  }
  function missSword(s,f,reason) {
    // Flight reserves a slot. A blocked or lost pursuit can return to its
    // own open formation only. Never transfer a sword across casts or modes.
    const returned=!!(s.swords?.castId===f.castId && !s.swords.reserved && s.clock<s.swords.expires);
    if (returned) {
      s.swords.slots.push(f.slot);
      s.swords.slots.sort((a,b)=>a-b);
    }
    fadeSword(s,f);
    A.emit(s,'sword_missed',(returned ? '护剑归阵 · ' : '护剑消散 · ')+reason,{cast_id:f.castId,
      linked_cast_id:f.linkedCastId,targetId:f.targetId,slot:f.slot,reason,isSecondary:true,
      returned,volley:f.volley});
  }
  function dropFlights(s,id,reason) {
    if (!s.flights.length) return;
    s.flights = s.flights.filter(f => {
      if (id && f.targetId !== id) return true;
      missSword(s,f,reason);
      return false;
    });
  }
  function clearSwords(s,reason,keepFlying=false) {
    if (s.swords) {
      for (const slot of s.swords.slots) fadeSword(s,swordPose(s,slot));
      A.emit(s,'swords_expired','护剑消散 · '+reason,
        {cast_id:s.swords.castId,remaining:s.swords.slots.length,reason});
      s.swords = null;
    }
    // A sword already committed before expiry finishes its flight.
    if (!keepFlying) dropFlights(s,null,reason);
  }
  function formSwords(s,a) {
    const {life,count}=guard;
    s.swords={castId:a.castId,born:s.clock,expires:s.clock+life,slots:Array.from({length:count},(_,i)=>i),
      reserved:s.queue.some(edge=>edge.blazeStage===2 && !edge.skipGuard)};
    A.emit(s,'swords_ready','灼炎斩 · 三剑护身',{cast_id:a.castId,remaining:count,expires:s.swords.expires});
  }
  function launchSword(s,a,t,hitId,volley=false) {
    const {castId,slots}=s.swords, slot=slots.shift();
    a.swordFired=true;
    const origin=swordPose(s,slot);
    const f={...origin,origin,slot,castId,linkedCastId:a.castId,triggerHitId:hitId,volley,
      targetId:t.id,tx:t.x,ty:t.y,tz:t.z+20,age:0,duration:guard.flight};
    // A blade trapped at its launch point never contributes to the burst.
    // Once launched, later obstruction or target loss only cancels its hit.
    if (volley && blocked(s,origin,swordPoint(f,1))) {
      missSword(s,f,'起剑受阻');
      return false;
    }
    f.path=[{x:f.x,y:f.y-f.z}];
    s.flights.push(f);
    A.emit(s,'sword_launch',volley ? '余剑齐攻' : '护剑追击',{cast_id:castId,
      linked_cast_id:a.castId,trigger_hit_id:hitId,targetId:t.id,slot,remaining:slots.length,
      isSecondary:true,volley});
    return true;
  }
  function swordPoint(f,age) {
    const p=f.origin, u=age/f.duration, dive=u*u, arch=4*u*(1-u), side=f.slot-1;
    return {
      x:p.x+(f.tx-p.x)*dive+arch*(p.dx*19+side*12),
      y:p.y+(f.ty-p.y)*dive+arch*side*6,
      z:p.z+(f.tz-p.z)*dive+arch*(20-p.dy*15+side*11)
    };
  }
  function flySword(s,f) {
    const t=s.targets.find(t => t.id===f.targetId);
    if (!t || t.tags['tag:invulnerable']) {
      missSword(s,f,t ? '目标免疫' : '目标移除');
      return false;
    }
    f.tx=t.x; f.ty=t.y; f.tz=t.z+20;
    // Lift off along the blade, fan out in three arcs, then accelerate
    // through the dive. Use the moving endpoint and test each ground segment.
    const p=f.origin, {x,y,z}=swordPoint(f,f.age+1);
    if (blocked(s,f,{x,y})) {
      missSword(s,f,'路径受阻');
      return false;
    }
    const dx=x-f.x, dy=(y-z)-(f.y-f.z);
    if (dx || dy) {
      const turn=Math.atan2(p.dx*dy-p.dy*dx,p.dx*dx+p.dy*dy);
      const angle=Math.atan2(p.dy,p.dx)+turn*smooth(unit((f.age+1)/6));
      f.dx=Math.cos(angle);
      f.dy=Math.sin(angle);
    }
    f.x=x; f.y=y; f.z=z;
    f.path.push({x:f.x,y:f.y-f.z});
    if (f.path.length>16) f.path.shift();
    if (++f.age < f.duration) return true;

    // A linked strike shares its source cast. It adds no stun, proficiency
    // or further triggers, and does not replace the original action's recoil.
    const fields={cast_id:f.castId,hit_id:'hit-'+(++s.hitSeq),linked_cast_id:f.linkedCastId,
      trigger_hit_id:f.triggerHitId,sourceId:s.player.id,targetId:t.id,slot:f.slot,
      abilityId:'fire',outcomeId:'blaze',routeId:null,isSecondary:true,masteryEligible:false,volley:f.volley};
    A.emit(s,'potential_contact','护剑接触',fields);
    A.emit(s,'evasion_or_spatial_immune','护剑判定通过',{...fields,immune:false,evaded:false,reason:null});
    Object.assign(fields,swordHit(s,t,f.volley?'volley':'sword',guard.damage,f.slot));
    s.hits++;
    t.flash=Math.max(12,t.flash);
    A.emit(s,'resolved_damage_or_control','护剑命中 · '+fields.damage,fields);
    // The source is captured at launch. An ordinary pursuit can arrive
    // during a finisher. A volley can land after its action has ended.
    if (!f.volley) ignite(s,t,f);
    return false;
  }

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
    if (state.flights.length) state.flights = state.flights.filter(f => flySword(state,f));
  }

  function advance(state) {
    stepScene(state);
    const a = state.action, m = a && A.actionMotion(a), o = a && outcomeById(a.outcomeId);
    playerStep(state, a, m);
    if (o===wheel) pullWheelTargets(state,a);
    if (a?.blazeStage===1 && a.age+1===m.cancel && !a.skipGuard) formSwords(state,a);
    if (a?.blazeStage===2 && a.age===m.wind+m.active && state.swords?.reserved)
      clearSwords(state,'二段挥空',true);
    if (a?.blazeStage===2 && a.age+1===blaze.hit.recast.ground)
      effect(state,'blazeScar',state.player,a.dx,a.dy,blaze.tint,1,96,0);
    const s = state.shape = a ? contactShape(m, o, a.age + 1, state.player, a) : null;
    if (!s) return;
    if (o===wheel) {
      const impact={x:s.x,y:s.y,z:0,dx:s.dx,dy:s.dy,reach:s.reach};
      state.fx.push({...impact,type:'wheelImpact',age:0,duration:66,tint:o.tint,strength:1});
      A.emit(state,'wheel_impact','赤焰坠轮 · 落地',{...impact,cast_id:a.castId,outcomeId:o.id});
      if (!a.skipField) {
        const field={...impact,castId:a.castId,born:state.clock,expires:state.clock+wheel.hit.field.life};
        state.wheelFields.push(field);
        A.emit(state,'wheel_field_started','赤焰坠轮 · 火场展开',{...field,cast_id:a.castId});
      }
    }
    if (m.role === 'bolt' || m.role === 'storm') {
      state.shape = discharge(state, a, o, s);
      return;
    }
    let vertical = 32;
    if (m.travel === 'dive' || m.travel === 'vault') vertical = 16;
    if (m.travel === 'rise') vertical = m.height;
    if (m.role === 'ram') vertical = 42;
    if (o===wheel) vertical = wheel.hit.maxHeight;
    // A single volley goes to the nearest confirmed target, independent of
    // placement order. The sweep can still strike other targets individually.
    const targets = s.slash===2 ? state.targets.slice().sort(nearest(s)) : state.targets;
    for (const t of targets) {
      if (Object.hasOwn(a.hitIds,t.id) || !touches(s, t)) continue;
      if (Math.abs(t.z - s.z) > vertical || blocked(state, s, t)) continue;
      contact(state, a, o, s, t);
    }
  }

  Object.assign(A, {advance, motionSample, contactShape, wheelSample, wheelTarget,
    swordPose, clearSwords, dropFlights, tickBurns, clearBurn, tickWheelFields, clearWheelFields});
  A.street = Object.freeze({stepScene,move,contact,blocked,touches,nearest,effect});
})();
