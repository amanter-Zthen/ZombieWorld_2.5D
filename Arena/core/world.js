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
  const groundHeight = 32;

  // A parabolic flight through the current elevation, an absolute apex and the floor.
  // Redirecting an airborne actor never adds the previous height to a new apex.
  function arc(base, peak, u) {
    if (u <= 0) return base;
    if (u >= 1) return 0;
    const top = Math.max(base, peak), rise = Math.sqrt(top - base);
    return top - (rise - (rise + Math.sqrt(top)) * u) ** 2;
  }

  // Water takes the feet, supports the body, then slides out from under
  // it. Normalize the three overlapping impulses of the approved 引潮 so
  // a shallow wash can use the same rhythm at a fraction of its travel.
  const ramp = (t, a, b) => smooth(unit((t - a) / (b - a)));
  function carry(age, {push,span,lift,hang}, baseZ=0) {
    const t = 58 * age / span, h = hang ? 37 * age / hang : 38;
    const x = push * (17 * ramp(t,0,9) + 46 * ramp(t,3,33) + 19 * ramp(t,22,58)) / 82;
    const rise = ramp(h,2,11), settle = 1 - ramp(h,20,37);
    const z = (baseZ + (Math.max(baseZ,lift) - baseZ) * rise) * settle;
    const roll = -.52 * unit(lift / 6.5) * ramp(h,2,12) * (1 - ramp(h,20,38));
    return {x,z,roll};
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

  function surface(wall, nx, ny) {
    return typeof wall === 'string' ? {kind:'boundary', id:wall, nx, ny} :
      {kind:'prop', id:wall.id, propKind:wall.kind, nx, ny};
  }

  // A descending foot or a ray origin can already be inside a prop.
  // Use the nearest face, with the same stable tie order for both.
  function nearestFace(x, y, box) {
    const left = x - box.x, top = y - box.y;
    const gap = Math.min(left, box.w - left, top, box.h - top);
    if (gap === left) return [-1, 0];
    if (gap === box.w - left) return [1, 0];
    return gap === top ? [0, -1] : [0, 1];
  }

  function clearProp(body, box, report) {
    const x = clamp(body.x, box.x, box.x + box.w);
    const y = clamp(body.y, box.y, box.y + box.h);
    if (x !== body.x || y !== body.y) {
      if (!report) return separate(body, x, y, body.r);
      const dx = body.x - x, dy = body.y - y;
      if (!separate(body, x, y, body.r)) return false;
      const length = Math.hypot(dx, dy);
      report(box, dx / length, dy / length);
      return true;
    }
    const [nx, ny] = nearestFace(x, y, box);
    if (nx < 0) body.x = box.x - body.r;
    else if (nx > 0) body.x = box.x + box.w + body.r;
    else if (ny < 0) body.y = box.y - body.r;
    else body.y = box.y + box.h + body.r;
    report?.(box, nx, ny);
    return true;
  }

  function resolve(state, body, report) {
    const {bounds, props} = state.map;
    const jump = body === state.player;
    for (let pass = 0; pass < 5; pass++) {
      const x = body.x, y = body.y;
      body.x = clamp(body.x, bounds.x + body.r, bounds.x + bounds.w - body.r);
      body.y = clamp(body.y, bounds.y + body.r, bounds.y + bounds.h - body.r);
      if (report) {
        if (body.x > x) report('left', 1, 0);
        else if (body.x < x) report('right', -1, 0);
        if (body.y > y) report('top', 0, 1);
        else if (body.y < y) report('bottom', 0, -1);
      }
      let changed = false;
      for (const box of props) {
        if (jump && body.z >= 19 && box.kind !== 'crate') continue;
        if (clearProp(body, box, report)) changed = true;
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

  function move(state, body, dx, dy, contacts) {
    const x = body.x, y = body.y;
    // Report each terrain surface once per move. Body separation and the
    // speculative search for a free landing never produce wall contacts.
    const seen = contacts && new Set();
    const report = contacts && ((wall, nx, ny) => {
      if (seen.has(wall)) return;
      seen.add(wall);
      contacts.push(surface(wall, nx, ny));
    });
    // Substeps are shorter than the thinnest collider even on the fastest dash.
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3));
    for (let i = 0; i < n; i++) {
      const oldX = body.x, oldY = body.y;
      body.x += dx / n;
      body.y += dy / n;
      if (!resolve(state, body, report)) {
        body.x = oldX;
        body.y = oldY;
        if (body === state.player && !resolve(state, body, report)) {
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
  // Removing a learned action relinquishes its lift. Carry the actual
  // descent and horizontal momentum into the street's landing solver.
  // A discarded attempt or archived input keeps its original reset.
  const jump=motionById('motion.jump'), airSpeed=jump.distance/jump.active;
  function releaseAir(state,cast) {
    const p=state.player;
    if (!p.z) return;
    if (!cast?.learned || state.practiceId || !A.preserveMotion(state)) {
      p.z=p.vz=0;
      move(state,p,0,0);
      return;
    }
    const scale=Math.max(airSpeed,Math.hypot(p.vx,p.vy));
    p.flight={motionId:jump.id,cast_id:cast.castId,startZ:p.z,age:0,
      descent:Math.max(0,-p.vz),airX:p.vx/scale,airY:p.vy/scale};
  }
  // Only the free ground input owns this approach. A scripted pose using
  // the same motion belongs to its route and keeps the authored root.
  function approach(s, a, m) {
    const p = s.player;
    if (!s.guided || s.legacyMelee || p.z || p.flight || s.practiceCast || s.practiceId ||
        a.routeId || m.travel !== 'lunge' || !m.distance) return;
    const policy = A.approachFor(a.abilityId,a.outcomeId);
    if (policy?.mode !== 'pursuit') return;
    const {dx,dy} = a, hit = outcomeById(a.outcomeId).hit;
    if (!hit || (hit.shape !== 'lane' && hit.shape !== 'arc') || dx*s.move.x + dy*s.move.y < 0) return;
    const start = {...hit,x:p.x,y:p.y,dx,dy};
    const end = {...start,x:p.x+dx*m.distance,y:p.y+dy*m.distance};
    if (s.stepInOnly) return stepIn(s,m,start,end);
    const cone = Math.cos((a.directed?policy.halfAngle:policy.neutralHalfAngle)*Math.PI/180);
    const range = A.approachRange(a.abilityId,p.r,A.targetRadius);
    let best;
    for (const t of s.targets) {
      const x=t.x-p.x,y=t.y-p.y,along=x*dx+y*dy;
      if (along<=0 || t.tags['tag:invulnerable'] || Math.abs(t.z-p.z)>groundHeight) continue;
      const distance=Math.hypot(x,y);
      if (distance>range+epsilon || blocked(s,p,t)) continue;
      const r=t.reaction;
      // A second press can arrive while the last kick is still pushing.
      // Forecast just the ordinary recoil remaining until full extension.
      const drift=r && !r.span && !r.authored && !r.bind && !r.trialControl && r.age<recoil ?
        r.push*(brake(unit((r.age+m.wind+m.active-1)/recoil))-brake(r.age/recoil)) : 0;
      const tx=x+drift*(t.dx || 0),ty=y+drift*(t.dy || 0);
      const predicted=Math.hypot(tx,ty);
      const projected={x:p.x+tx,y:p.y+ty,r:t.r};
      if (touches(start,projected) || touches(end,projected)) return;
      if (along+epsilon<distance*cone || tx*dx+ty*dy+epsilon<predicted*cone || predicted>range+epsilon) continue;
      const score=predicted+policy.lateralCost*Math.abs(tx*dy-ty*dx);
      if (best && (score>best.score || score===best.score && t.id>=best.id)) continue;
      const ux=tx/predicted,uy=ty/predicted;
      const spacing=(p.r+t.r)*policy.stopBodies;
      const depth=hit.reach+t.r-p.r*policy.marginRadii;
      const travel=clamp(predicted-spacing,m.distance,range-depth);
      best={id:t.id,score,dx:ux,dy:uy,extra:travel-m.distance};
      // With opponents on both flanks keep the feet in the player's
      // lane when the arm or leg alone can cover the remaining angle.
      // Keep the original key heading for the next independent strike.
      const side=ty*dx-tx*dy;
      if (side && s.targets.some(other=>{
        const ox=other.x-p.x,oy=other.y-p.y;
        return other!==t && !other.tags['tag:invulnerable'] && ox*dx+oy*dy>0 &&
          (oy*dx-ox*dy)*side<0 && ox*ox+oy*oy<=(range+p.r+t.r)**2 && !blocked(s,p,other);
      })) {
        const cap=p.r*policy.crowdLateralRadii;
        const lateral=clamp(side*travel/predicted,-cap,cap);
        const across=side-lateral;
        if (Math.abs(across)>=depth) continue;
        const forward=Math.max(m.distance,tx*dx+ty*dy-Math.sqrt(depth*depth-across*across));
        if (Math.hypot(forward,lateral)>range-depth) continue;
        const stepX=forward*dx-lateral*dy,stepY=forward*dy+lateral*dx;
        const length=Math.hypot(tx-stepX,ty-stepY);
        if (length>epsilon) best={id:t.id,score,dx:(tx-stepX)/length,dy:(ty-stepY)/length,
          shiftX:stepX-dx*m.distance,shiftY:stepY-dy*m.distance};
      }
    }
    return best;
  }

  // Frozen v15–17 take behavior. Earlier input aimed along the unmodified
  // command and applied the entire correction during the active frames.
  function stepIn(s,m,start,end) {
    const {dx,dy}=start,hit=start,p=s.player;
    const policy={forwardRadii:1,lateralRadii:.5,halfAngle:35,marginRadii:.125,lateralCost:.25};
    const lane = hit.shape === 'lane';
    const budget = p.r*policy.forwardRadii, across = p.r*policy.lateralRadii;
    const reach = m.distance + hit.reach + (lane ? hit.width : 0) + budget;
    const slope = Math.tan(policy.halfAngle*Math.PI/180);
    let best;
    for (const t of s.targets) {
      const x = t.x-p.x, y = t.y-p.y;
      if (t.tags['tag:invulnerable'] || Math.abs(t.z-p.z)>groundHeight ||
          x*x+y*y > (reach+t.r+epsilon)**2 || blocked(s,p,t)) continue;
      // An existing hit anywhere on the natural step takes priority.
      if (touches(start,t) || touches(end,t)) return;
      const along = x*dx+y*dy, side = y*dx-x*dy;
      if (along<=0 || Math.abs(side)>slope*along) continue;
      // Measure from the nearest point on the lane or the centre of
      // the sweep at full extension. The 35-degree cone is inside its arc.
      const forward = lane ? Math.max(0,along-m.distance-hit.reach) : along-m.distance;
      const lateral = lane ? side-clamp(side,-hit.width,hit.width) : side;
      const distance = Math.hypot(forward,lateral);
      const gap = distance - t.r - (lane ? 0 : hit.reach);
      // Keep the next move close to its original lane. A whole radius
      // sideways can make a wide follow-up lose a second opponent.
      const limit = lateral ? Math.min(budget, across*distance/Math.abs(lateral)) : budget;
      if (gap<=0 || gap>limit+epsilon) continue;
      const score = gap + policy.lateralCost*Math.abs(side);
      if (best && (score>best.score || score===best.score && t.id>=best.id)) continue;
      const scale = Math.min(limit,gap+p.r*policy.marginRadii)/distance;
      best = {id:t.id,score,x:(dx*forward-dy*lateral)*scale,y:(dy*forward+dx*lateral)*scale};
    }
    return best;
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
        // A committed palm can face the takeoff direction while the native
        // jump keeps its own momentum, even before the pose handoff.
        const facing=state.practiceCast?.takeoffAim ?? v;
        turn(p,facing.x,facing.y,Math.PI/10);
        dx=(landed ? A.catalog.policy.stepSpeed : travel)*v.x;
        dy=(landed ? A.catalog.policy.stepSpeed : travel)*v.y;
      } else {
        if (age === (state.stepInOnly ? motion.wind : 0)) {
          const step = approach(state,action,motion);
          if (step) {
            A.recordApproach(state);
            action.approach = step;
          }
        }
        const stride = motion.role === 'jump' && !action.directed ? 0 : travel;
        let gain=0;
        let step = action.approach;
        if (step && (state.stepInOnly ? stride : age<motion.wind+motion.active)) {
          const target = state.targets.find(t=>t.id===step.id);
          if (!target || target.tags['tag:invulnerable'] || Math.abs(target.z-p.z)>groundHeight ||
              blocked(state,p,target) || !state.stepInOnly && step.dx*state.move.x+step.dy*state.move.y<0) {
            delete action.approach;
            step=null;
          } else if (!state.stepInOnly) {
            const until=motion.wind+motion.active;
            gain=smooth((age+1)/until)-smooth(age/until);
          }
        }
        const facing = step && !state.stepInOnly ? step : action;
        turn(p,facing.dx,facing.dy,Math.PI / Math.max(1,Math.min(7,motion.wind)));
        if (step?.shiftX!==undefined) {
          dx=stride*action.dx+step.shiftX*gain;
          dy=stride*action.dy+step.shiftY*gain;
        } else {
          const distance=stride+(step?.extra || 0)*gain;
          dx=distance*facing.dx;
          dy=distance*facing.dy;
        }
        if (step && state.stepInOnly && stride) {
          dx+=step.x*stride/motion.distance;
          dy+=step.y*stride/motion.distance;
        }
      }
      if (!age && (motion.height || (motion.role === 'ram' && startZ > 0))) {
        p.flight = {motionId:motion.id, startZ, age:0, cast_id:action.castId};
        if (state.guided && action.routeId) p.flight.routeId = action.routeId;
        p.recover = 0;
      }
    } else if (p.flight?.descent!==undefined) {
      const v=jumpVector(state,p.flight);
      turn(p,v.x,v.y,Math.PI/10);
      dx=airSpeed*v.x;dy=airSpeed*v.y;
    } else {
      turn(p, state.move.x, state.move.y, Math.PI / 10);
      dx = A.catalog.policy.stepSpeed * state.move.x;
      dy = A.catalog.policy.stepSpeed * state.move.y;
    }
    // A strike can replace the jump action without replacing its ballistic clock.
    const flight = p.flight;
    if (flight) {
      const launch = motionById(flight.motionId);
      const age=++flight.age;
      // The descending half of the native parabola, starting at live z.
      p.z = flight.descent===undefined ? motionSample(launch,age,flight.startZ).z :
        Math.max(0,flight.startZ-flight.descent*age-4*jump.height*(age/jump.active)**2);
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
    if (reaction.carry) {
      const ride = carry(age,reaction,reaction.base);
      const stride = ride.x - reaction.carry.travel;
      reaction.carry.travel = ride.x;
      dx = t.dx * stride;
      dy = t.dy * stride;
      t.z = ride.z;
      t.roll = t.dx < 0 ? -ride.roll : ride.roll;
      if (age >= Math.max(reaction.span,reaction.hang)) {
        delete t.roll;
        delete reaction.carry;
      }
    } else if (age <= (reaction.span || recoil)) {
      const span = reaction.span ? reaction.push *
        ((1-(age-1)/reaction.span)**3 - (1-age/reaction.span)**3) :
        reaction.push * (brake(age / recoil) - brake((age - 1) / recoil));
      dx = t.dx * span;
      dy = t.dy * span;
    }
    if (!reaction.carry && age <= reaction.hang) t.z = arc(reaction.base, reaction.lift, age / reaction.hang);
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
    const {dx,dy}=action.approach?.dx!==undefined ? action.approach : action;
    return {x:p.x, y:p.y, z:p.z, dx, dy, shape, angle, width, thickness,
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
    if (s.group!==undefined) fields.group=s.group;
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

    if (s.group===undefined || !a.confirmedTargets.includes(t.id)) a.confirmedTargets.push(t.id);
    const x = t.x - s.x, y = t.y - s.y, length = Math.hypot(x, y);
    const radial = length && s.shape !== 'lane' && o.id !== 'uppercut';
    t.dx = radial ? x / length : s.dx;
    t.dy = radial ? y / length : s.dy;
    t.home ??= {x:t.x, y:t.y};
    const hang = h.hang || (t.z ? Math.max(1, t.reaction.hang - t.reaction.age) : 0);
    if (t.reaction?.authored) { delete t.control; delete t.roll; }
    if (t.reaction?.carry) delete t.roll;
    if (t.reaction?.trialControl) {
      delete t.control; delete t.roll; delete t.bury; delete t.pulse;
    }
    t.reaction = {age:0, base:t.z, lift:h.lift, hang, push:h.push};
    if (h.span) t.reaction.span = h.span;
    if (h.carry && h.span) t.reaction.carry = {castId:a.castId,travel:0};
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
    // Native attacks, linked actions and detached casts all resolve here.
    if (state.emberStock) A.trialDelivery.spendEmber(state, a, t);
    return hitId;
  }

  const distance2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
  const nearest = from => (a, b) => distance2(a, from) - distance2(b, from) ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const blocked = (state, origin, target) => state.map.props.some(box => shields(origin, target, box));

  // The interval on origin + t * direction inside a closed ground rectangle.
  // Keep the far face even beyond the segment so a partial hit has real depth.
  function rayBox({x, y}, dx, dy, box, pad = 0) {
    const left = box.x - pad, right = box.x + box.w + pad;
    const top = box.y - pad, bottom = box.y + box.h + pad;
    if ((!dx && (x < left || x > right)) || (!dy && (y < top || y > bottom))) return null;
    const xIn = dx ? ((dx > 0 ? left : right) - x) / dx : -Infinity;
    const yIn = dy ? ((dy > 0 ? top : bottom) - y) / dy : -Infinity;
    const xOut = dx ? ((dx > 0 ? right : left) - x) / dx : Infinity;
    const yOut = dy ? ((dy > 0 ? bottom : top) - y) / dy : Infinity;
    const near = Math.max(xIn, yIn), far = Math.min(xOut, yOut);
    return near <= far && far >= 0 ? {near, far, enterX:xIn >= yIn} : null;
  }

  // A returned contact can start another segment. Roundoff on its normal
  // axis must not put a legal edge point just outside the playable street.
  function facePoint(value, delta, t, outward, start, size) {
    if (!t) return value;
    if (outward < 0) return start;
    if (outward > 0) return start + size;
    return clamp(value + delta * t, start, start + size);
  }

  // World-space point segment. Edge points are legal, props include their
  // faces. Equal times prefer the boundary, then map order, with x before y.
  function trace(state, origin, end, {cover = 'solid'} = {}) {
    const {bounds:b, props} = state.map, {x, y} = origin;
    const right = b.x + b.w, bottom = b.y + b.h;
    const dx = end.x - x, dy = end.y - y, length = Math.hypot(dx, dy);
    let first = null, time = Infinity;
    function hit(wall, t, nx, ny, exit) {
      if (t >= time) return;
      time = Math.max(0, t);
      const distance = length * time;
      const edge = typeof wall === 'string', box = edge ? b : wall;
      first = {...surface(wall, nx, ny),
        x:facePoint(x, dx, time, edge ? -nx : nx, box.x, box.w),
        y:facePoint(y, dy, time, edge ? -ny : ny, box.y, box.h),
        distance, remaining:length - distance};
      // No traversable exit for an edge, or direction for a point query.
      if (exit !== undefined && length) {
        first.exitDistance = Math.max(distance, length * exit);
        first.thickness = first.exitDistance - distance;
      }
    }
    if (x < b.x) hit('left', 0, 1, 0);
    else if (x > right) hit('right', 0, -1, 0);
    else if (y < b.y) hit('top', 0, 0, 1);
    else if (y > bottom) hit('bottom', 0, 0, -1);
    if (first) return first;
    if (end.x < b.x) hit('left', (b.x - x) / dx, 1, 0);
    if (end.x > right) hit('right', (right - x) / dx, -1, 0);
    if (end.y < b.y) hit('top', (b.y - y) / dy, 0, 1);
    if (end.y > bottom) hit('bottom', (bottom - y) / dy, 0, -1);
    if (cover === 'through') return first;
    for (const box of props) {
      if (cover === 'clear-low' && (box.kind === 'post' || box.kind === 'barrier')) continue;
      const span = rayBox(origin, dx, dy, box);
      if (!span || span.near > 1 || span.near >= time) continue;
      if (span.near <= 0) hit(box, 0, ...nearestFace(x, y, box), span.far);
      else if (span.enterX) hit(box, span.near, -Math.sign(dx), 0, span.far);
      else hit(box, span.near, 0, -Math.sign(dy), span.far);
    }
    return first;
  }

  // Preserve both delivery clocks exactly. Skip the provably free prefix,
  // then use the original inclusive SAT and strict bounds at integer samples.
  // The small guard band keeps floating-point grazes on that original test.
  function limit(state, origin, {dx, dy}, reach, roundUp = false) {
    const {bounds:b, props} = state.map;
    const last = roundUp ? Math.ceil(reach) : Math.floor(reach);
    if (last < 1) return reach;
    const inside = rayBox(origin, dx, dy, b);
    // Test the edge sample itself before crossing. Starting on an edge
    // and firing along it still skips the whole unobstructed distance.
    let first = inside && inside.near <= 0 ? Math.floor(inside.far) : 1;
    for (const box of props) {
      const span = rayBox(origin, dx, dy, box, epsilon);
      if (span) first = Math.min(first, span.near);
    }
    for (let d = Math.max(1, Math.ceil(first)); d <= last; d++) {
      const p = {x:origin.x + d * dx, y:origin.y + d * dy};
      if (p.x < b.x || p.x > b.x + b.w || p.y < b.y || p.y > b.y + b.h ||
          blocked(state, origin, p)) return d - 1;
    }
    return reach;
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

  // Callers may order reactions with a permutation of the live targets.
  // Collision queries and all other scene work keep the original roster.
  function stepScene(state, targets = state.targets) {
    let live = 0;
    for (const fx of state.fx) if (++fx.age < fx.duration) state.fx[live++] = fx;
    state.fx.length = live;
    if (state.pursuit && targets === state.targets && A.practice?.pursuitOrder) targets = A.practice.pursuitOrder(state);
    for (const target of targets) targetStep(state, target);
    if (state.vines) A.practice.stepVines(state);
    if (state.tails || state.idleReturn) A.practice.stepTails(state);
    // Equipment, launched attacks and target control can outlive both
    // the cast and its slot. Advance them once per unfrozen world tick.
    A.trialDelivery?.step?.(state);
  }

  function advance(state) {
    stepScene(state);
    const a = state.action, m = a && motionById(a.motionId), o = a && outcomeById(a.outcomeId);
    // An airborne prefix attacks from the real steerable jump. The flight
    // owns the age and momentum, the attack owns its shape and hit ledger.
    if (a?.carry && state.player.flight) {
      const jump=a.carry;
      jump.age=state.player.flight.age;
      playerStep(state,jump,motionById(jump.motionId));
      a.dx=state.player.fx;
      a.dy=state.player.fy;
    } else playerStep(state, a, m);
    const s = state.shape = a ? contactShape(m, o, a.age + 1, state.player, a) : null;
    if (!s) return;
    if (m.role === 'bolt' || m.role === 'storm') {
      state.shape = discharge(state, a, o, s);
      return;
    }
    let vertical = groundHeight;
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
  A.street = Object.freeze({stepScene,move,turn,jumpVector,releaseAir,contact,blocked,trace,limit,touches,nearest,effect,carry});
})();
