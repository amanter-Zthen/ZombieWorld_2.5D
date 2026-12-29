/* Canvas presentation. World ticks drive every cue, so hit stop, pause, seeking and
   replay all paint the same instant. The only retained surface is the empty street. */
(() => {
  'use strict';
  const A = globalThis.Arena;
  const {Stage, Figure, MannequinPoses} = globalThis;
  const TAU = Math.PI * 2, mint = '#71f6d1', white = '#fffce6';
  const unit = x => Math.max(0, Math.min(1, x));
  const ease = x => 1 - (1 - unit(x)) ** 3;
  const {motionById:motion, outcomeById:outcome} = A;
  const previews = new Map();
  for (const row of A.catalog.outcomes)
    if (!previews.has(row.motionId)) previews.set(row.motionId,row);
  let street;

  function backdrop(c, canvas) {
    if (!street) {
      street = canvas.ownerDocument?.createElement('canvas');
      if (!street && globalThis.OffscreenCanvas) street = new OffscreenCanvas(Stage.width, Stage.height);
      if (!street) return Stage.paint(c);
      street.width = Stage.width;
      street.height = Stage.height;
      Stage.paint(street.getContext('2d'));
    }
    c.drawImage(street, 0, 0);
  }

  // Street litter crosses both edges of the rehearsal crop. A folding paper
  // shows rotation and height against its ground shadow even at low speed.
  // Draw after the cached pavement, before any move or actor layers.
  const drifts = [
    [142, 1.03, 79, 12], [183, 1.28, 238, 19],
    [264, 1.66, 14, 13], [320, 1.54, 135, 24], [409, 1.72, 62, 17]
  ];
  function streetWind(c, tick) {
    for (const [lane, speed, offset, height] of drifts) {
      for (let i = 0; i < 3; i++) {
        const phase = offset + i * 2.7 + tick * speed * .045;
        const x = (offset + i * 280 + tick * speed + 5 * Math.sin(phase)) % 840 - 20;
        const y = lane + 7 * Math.sin(phase * .6);
        const lift = height * (.5 + .5 * Math.cos(phase)) ** 2;
        const fold = Math.sin(phase * 2.1);
        c.save();
        c.translate(x,y);
        c.fillStyle = '#14252c87';
        c.fillRect(-4,0,8,1.5);
        c.translate(0,-lift-2);
        c.rotate(.7 * Math.cos(phase * 1.6) + .18);
        const size = speed > 1.35 ? 1 : .8;
        c.scale(size,size);
        c.fillStyle = fold > 0 ? '#d8c9a6d6' : '#9cadb3cb';
        c.fillRect(-4,-1,7,1 + Math.abs(fold) * 3);
        c.fillStyle = '#67757a';
        c.fillRect(-2,0,4,1);
        c.fillStyle = '#efdfbbcd';
        c.fillRect(3,-2 * fold,2,2);
        c.restore();
      }
    }
  }

  // A loose length of hazard tape gives the world clock a fixed reference.
  // The free end trails the knot by about half a flutter cycle.
  function looseTape(c, prop, tick) {
    let x=prop.x+prop.w-5, y=prop.y-6;
    const phase=tick*.117+prop.y*.1;
    for (let i=0;i<10;i++) {
      const wave=phase-i*.52, tilt=.36*Math.sin(wave)+.4*Math.cos(phase*.63-i*.26);
      const tx=x+3.6*Math.cos(tilt), ty=y+3.6*Math.sin(tilt);
      const w=2.8+.85*Math.sin(wave+.8);
      c.fillStyle=i%3===1?'#26363d':Math.cos(wave)<0?'#bc914f':'#e1bd7c';
      c.beginPath();c.moveTo(x,y-1);c.lineTo(tx+.4,ty-1);
      c.lineTo(tx+.4,ty+w);c.lineTo(x,y+w);c.closePath();c.fill();
      x=tx;y=ty;
    }
  }

  function ring(c, x, y, rx, ry, color, width, start = 0, end = TAU) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, start, end);
    c.lineWidth = width;
    c.strokeStyle = color;
    c.stroke();
  }

  function glow(c, x, y, r, color, alpha) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, color + '00');
    c.save();
    c.globalAlpha *= alpha;
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = light;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  }

  // A narrow ribbon tapered at both ends. Curvature is independent of stroke width.
  function blade(c, x, y, tx, ty, bend, width, color) {
    const dx = tx - x, dy = ty - y, d = Math.hypot(dx, dy) || 1;
    const midX = x + dx * .6, midY = y + dy * .6;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(midX - dy / d * (bend + width), midY + dx / d * (bend + width), tx, ty);
    c.quadraticCurveTo(midX - dy / d * (bend - width), midY + dx / d * (bend - width), x, y);
    c.fill();
  }

  // Piecewise [world fraction, drawing fraction] keys retime only the drawing.
  // A.motionSample, collision, cancel windows and all world effects keep their own clock.
  function poseAge(m, age) {
    const keys = m.poseKeys, u = unit(age / m.duration);
    if (!keys?.length) return age;
    for (let i = 1; i < keys.length; i++) {
      const [x, y] = keys[i], [x0, y0] = keys[i - 1];
      if (u <= x) return m.duration * (y0 + (y - y0) * (u - x0) / (x - x0));
    }
    return m.duration;
  }

  function clip(a, m, legacy = true) {
    const keys = m.offset ? A.catalog.accents[m.visualId] : undefined;
    // The state records completed ticks. Sampling the midpoint of the just
    // completed tick keeps the rig's hot joints on the same frames as contact.
    const elapsed = a.age === m.duration ? a.age : Math.max(0, a.age - .5);
    const result = {id:m.poseId, wind:m.wind, active:m.active, duration:m.duration,
      age:poseAge(m, elapsed), animation:{pose:m.poseId, keys, airKeys:keys}};
    if (legacy && a.transition && a.age < a.transition.blend) {
      const old = a.transition;
      result.transition = {...clip(old, motion(old.motionId)), blend:old.blend};
    }
    return result;
  }

  function rigBody(p) {
    return {...p, walk:Math.min(1, Math.hypot(p.vx, p.vy) / 1.4),
      cycle:p.walk, air:p.z > 0, vz:p.vz * A.Hz, land:p.recover};
  }

  // A pair of opening moves already identifies the airborne study. A single
  // dash stays neutral until the next press actually commits to a route.
  function study(a) {
    if (!a) return;
    if (a.routeId) return A.joins.read(a.routeId);
    const old = a.transition?.outcomeId;
    if (a.outcomeId === 'jump' && (old === 'rush' || old === 'slide')) return A.joins.read('rising');
    if (old === 'jump' && (a.outcomeId === 'rush' || a.outcomeId === 'slide')) return A.joins.read('falling');
  }

  function rigFrame(p, a, m, tick, join) {
    const body = rigBody(p), old = a?.transition;
    const joining = join && old?.player && A.joins.keyframes(m.id);
    const pose = a ? clip(a, m, !joining) : null;
    if (joining) {
      // Jump has no authored ground attack. Carry the previous support through
      // takeoff. All striking limbs must reach their unblended first contact.
      const span = joining.takeoff ? Math.min(m.cancel - 1, m.wind + join.blend - 1)
        : Math.min(join.blend, joining.first - 1);
      const u = unit((a.age - 1) / span);
      if (u < 1) {
        // The rig blends by smooth((age + 1)/(blend + 1)). Enter at zero
        // contribution on the first displayed tick and keep the authored pose
        // sampling clock unchanged. This draw-only value never enters a tape.
        pose.transition = {...clip(old, motion(old.motionId)), blend:u ? (pose.age + 1) / u - 1 : Infinity};
        const prior = rigBody(projected(old.player)), t = u * u * (3 - 2 * u);
        const mix = (x,y) => x + (y - x) * t;
        // Preserve the outgoing rig's gait, flight and breathing sample. World
        // translation and turning still come from this tick, including landing.
        if (p.z || !prior.z) {
          for (const key of ['walk','cycle','vz','land','z']) body[key] = mix(prior[key],body[key]);
          body.air = body.z > 0;
          body.y += body.z - p.z;
          tick = mix(old.tick,tick);
        }
      }
    }
    // The world turns the facing vector over time. The action's locked trajectory
    // is deliberately omitted from the pose, so it cannot snap the torso around.
    return {body,pose,tick};
  }

  function mannequin(c, p, a, m, tick, join, visible) {
    const frame = rigFrame(p,a,m,tick,join);
    MannequinPoses.draw(c, frame.body, frame.pose, frame.tick, visible);
  }

  // Attachments on the physical rig use the same gait, age and transition
  // as the visible actor, including the camera-facing hand opening.
  A.nativePose = (p,action,tick,join) => {
    const m = action && motion(action.motionId);
    const frame = rigFrame(p,action,m,tick,join);
    const n = Math.hypot(p.fx,p.fy), dx = n ? p.fx/n : 1, dy = n ? p.fy/n : 0;
    const q=MannequinPoses.visiblePose(frame.body,frame.pose,frame.tick,dy);
    return {q,dx,dy,native:1};
  };

  function dummy(c, p, tick, charge) {
    // The trapped shoulder keeps its authored lean after the hit flash.
    // Keep the real knockback direction and timer intact for physics.
    const track = p.reaction?.trialControl;
    if (track?.id === 'stratalift' && Number.isFinite(track.lean) && Number.isFinite(track.flash))
      p = {...p, dx:track.lean, dy:0, flash:track.flash};
    const dx = p.dx || 0, dy = p.dy || 0;
    const air = Math.sqrt(unit(p.z / 32));
    const recoil = unit(p.flash / 23), land = unit(p.recover / 14);
    const pivot = 18 * air;
    // Only the upper body vibrates. Keep the base at its collision point,
    // and the phase on the simulation clock so paused redraws agree.
    const tension = charge?.get(p.id) ?? 0;
    const shiver = tension && !p.tags?.['tag:invulnerable'] && !p.control ?
      tension * (.043 * Math.sin(tick * .86 + p.y * .17) + .022 * Math.sin(tick * 1.43 + p.x * .11)) : 0;
    c.save();
    if (p.bury > 0) {
      // Clip at the original street plane before lowering the body. Its
      // ground marker and the foreground lip remain at their original depth.
      c.beginPath(); c.rect(0, 0, Stage.width, p.y); c.clip();
      c.translate(0, p.bury);
    }
    c.translate(p.x+(p.reaction?.bind?.shiver || 0), p.y - p.z - pivot);
    const sway = p.control ? 0 : .052 * Math.sin(tick * .066 + p.x * .025) * (1 - unit(air + recoil + land));
    // A pin, vine or suspension owns the whole silhouette, including the
    // authored flash-to-lean ratio while the rocks cover the pedestal.
    const held = p.control || p.bury > 0 || track?.id === 'stratalift';
    // Unstruck rows use one Lab pass. A shallow shear keeps the bottom
    // horizontal as the post sways, with no moving-part clip per target.
    if (!held && !p.z && !p.flash && !p.recover && !shiver) {
      c.transform(1, 0, -sway, 1, 0, 0);
      Figure.target(c, {x:0, y:0, flash:0, dx, dy});
      c.restore();
      return;
    }
    const ramp = x => { const u = unit(x); return u * u * (3 - 2 * u); };
    const clearance = ramp(p.z / 18);
    const pitch = clearance * (.36 + .32 * air - .26 * ramp(p.vz / 3) - .48 * ramp(-p.vz / 2));
    if (held) {
      const give = Math.sin((1 - land) * 1.4 * Math.PI + .4) * land;
      c.rotate(sway + shiver + dx * (.55 * air + .21 * recoil - .23 * give));
      c.scale(1 + .13 * give, 1 - .24 * give - dy * .08 * recoil);
    } else {
      // The base trails the chest on launch, swings through at the apex
      // and comes level before contact. The arc itself belongs to the street.
      c.rotate(dx * pitch);
    }
    if (p.z > 0 && p.roll) {
      // The figure's center sits 18 px above its base. Keep the ordinary
      // recoil pivot intact so starting or ending a spin cannot shift it.
      c.translate(0, pivot - 18);
      c.rotate(p.roll);
      c.translate(0, 18 - pivot);
    }
    if (held) {
      Figure.target(c, {x:0, y:pivot, flash:p.flash, dx, dy});
      c.restore();
      return;
    }
    c.translate(0, pivot);
    // Contact drives the plate first. Its upper edge follows a few ticks
    // later, then unwinds while the street is still spending the push.
    const age = 23 - p.flash, down = 14 - p.recover;
    const hit = .5 * recoil + .55 * ramp(age / 3) * ramp((17 - age) / 13);
    const lag = .12 * recoil + .88 * ramp((age - 1) / 5) * ramp((18 - age) / 12);
    // The foot reaches down, the post compresses, then the head catches up.
    // A grounded stop needs less compression than a landing.
    const weight = p.reaction?.hang === 0 ? .48 : 1;
    const brace = p.z ? ramp(-p.vz / .9) * (1 - clearance) : weight * ramp((4 - down) / 4);
    const load = weight * ramp(down / 3) * ramp((9 - down) / 6);
    const fold = weight * ramp(down / 5) * ramp((12 - down) / 7);
    const rebound = weight * ramp((down - 5) / 4) * ramp((14 - down) / 5);
    const lean = (p.z ? 0 : sway) + shiver, flex = hit * (1 - .55 * air);
    // In a depth lane the same pitch shortens or extends the visible post.
    const depth = dy * (flex + pitch - .3 * brace - .2 * fold);
    const x = 19 * lean + dx * (10 * flex - 1.6 * brace - 3 * load + 1.2 * rebound);
    const y = -19 + 2.7 * dx * dx * flex * flex + 5.2 * depth + 6.5 * load - 1.4 * rebound;
    const angle = lean + dx * (.46 * lag * (1 - .6 * air) - .17 * brace - .31 * fold + .07 * rebound);

    // Keep the Lab pedestal level on its ground mark. Once aloft the
    // separate street shadow already marks the real landing point.
    const ink = '#0d1b26';
    function foot(x,y,w,h,color) {
      c.fillStyle = color;
      c.beginPath(); c.ellipse(x,y,w,h,0,0,TAU); c.fill();
    }
    if (!p.z) foot(2,1,17,6,'#07121a99');
    foot(0,0,12,4,ink); foot(0,-2,12,4,'#596473'); foot(0,-4,12,4,'#293943');
    c.beginPath(); c.moveTo(0,-4); c.quadraticCurveTo(.28*x,(y-4)*.5,x,y);
    c.strokeStyle = ink; c.lineWidth = 6; c.stroke();
    c.strokeStyle = '#94a6a8'; c.lineWidth = 2; c.stroke();
    // Reuse the original crossbar, rings, face and flash as a single rigid
    // assembly. The plate centre sits 19 px above the Lab target's origin.
    c.translate(x,y); c.rotate(angle);
    c.scale(1 + .045 * load + .05 * depth, 1 - .09 * load - .09 * depth);
    c.beginPath(); c.rect(-15,-24,30,34); c.clip();
    Figure.target(c, {x:0, y:19, flash:p.flash, dx:0, dy:0});
    c.restore();
  }

  function anchor(c, p) {
    if (p.visualId === 'mannequin') {
      Figure.base(c, p);
    } else {
      if (p.z > 0) {
        c.fillStyle = '#03111a70';
        c.beginPath();
        c.ellipse(p.x, p.y, 15 - 5 * unit(p.z / 48), 4, 0, 0, TAU);
        c.fill();
      }
      const shield = p.tags?.['tag:invulnerable'];
      const color = shield ? '#9addff' : '#ffac758c';
      for (let side = 0; side < 2; side++) {
        const angle = Math.PI * side;
        ring(c, p.x, p.y, 16, 7, color, shield ? 1.75 : 1, angle - .75, angle + .75);
      }
    }
  }

  function marker(c, p, tick, q) {
    // All four metal branches share the overhead draw. Clear the raised
    // hand and the descending light, then restore the marker at ready.
    const raising = q?.live && !q.dismiss && q.t<60 &&
      (q.id==='metal' || A.arts?.[q.id]?.parent==='metal');
    const alpha = raising ? unit(Math.max(22-q.t,q.t-54)/6) : 1;
    if (!alpha) return;
    c.save();
    if (alpha<1) c.globalAlpha*=alpha;
    c.translate(p.x, Math.max(5, p.y - p.z - 53 + 1.2 * Math.sin(tick * .043)));
    c.beginPath();
    c.moveTo(-5, -2); c.lineTo(0, 3); c.lineTo(5, -2); c.closePath();
    c.strokeStyle = '#0a242f'; c.lineWidth = 3; c.stroke();
    c.fillStyle = mint; c.fill();
    c.restore();
  }

  function cue(c, f) {
    const u = unit(f.age / f.duration), fade = 1 - u;
    const power = .55 + .75 * f.strength;
    c.save();
    c.translate(f.x, f.y - f.z);
    c.globalAlpha *= fade;
    if (f.type === 'impact') {
      const radius = power * (8 + 31 * ease(u));
      glow(c, 0, 0, radius + 16, f.tint, .54 * fade);
      c.rotate(Math.atan2(f.dy, f.dx));
      if (u < .38) {
        c.save();
        c.globalAlpha *= 1 - u / .38;
        ring(c, 0, 0, radius * .65, radius * .92, white, 1.6);
        for (let j = 0; j < 4; j++) {
          c.rotate(Math.PI / 4);
          const length = power * (j % 2 ? 11 : 20);
          blade(c, -length, 0, length, 0, 0, 6, white);
        }
        c.restore();
      }
      for (let i = 0; i < 12; i++) {
        const theta = i * 2.4 + Math.sin(f.x + i) * .25;
        const r = radius * (.86 + .38 * Math.sin(i * 9 + f.y));
        const x = Math.cos(theta) * r + radius * .48, y = Math.sin(theta) * r;
        const tail = .36 + .47 * u;
        blade(c, x * tail, y * tail, x, y + 8 * u * u, 0, 1.4 + i % 3, i % 3 ? f.tint : white);
      }
    } else if (f.type === 'immune') {
      const radius = 9 + 12 * ease(u);
      glow(c, 0, 0, radius * 1.55, '#89cdff', .47);
      ring(c, 0, 0, radius, radius, '#bdefff', 2.2);
      for (let i = 0; i < 6; i++) {
        c.rotate(Math.PI / 3);
        blade(c, radius + 1, 0, radius + 8, 0, 0, 2, white);
      }
    } else {
      const land = f.type === 'land';
      const radius = power * (4 + (land ? 32 : 19) * ease(u));
      if (land) ring(c, 0, 0, radius, radius * .38, '#def7edcc', 1.5 * fade + .3);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.4 + f.x;
        const x = (Math.cos(a) + (land ? 0 : f.dx)) * radius;
        const y = (Math.sin(a) * .53 + (land ? 0 : f.dy)) * radius - Math.sin(u * Math.PI) * (4 + i);
        blade(c, x * .5, y * .5, x, y, 2, 2 + i % 3, i % 2 ? '#ead9b999' : '#c4e7e781');
      }
    }
    c.restore();
  }

  // Use the same reach-limited hand as the actor, including the camera-facing
  // opening. Isolated scrubs have no live track and sample the active pose.
  function castPalm(p, a) {
    const pose = p.bodyFrame?.pose ?? A.nativePose(p, a, a.age);
    if (A.performance?.hand) {
      const palm = A.performance.hand(p, {guardPose:pose});
      return {x:palm.x - p.x, y:palm.y - p.y + p.z};
    }
    // The core-only viewer loads the native rig without scripted performances.
    const [side, along, up] = MannequinPoses.solveBody(pose.q).rh.end;
    return {x:pose.dx * along - pose.dy * side, y:.53 * pose.dx * side + .56 * pose.dy * along - up};
  }

  // The short jet keeps a hot core between the palm and the lane's actual end.
  function jet(c, p, a, s) {
    const {reach:r, width:w, dx, dy} = s;
    const palm = castPalm(p, a);
    const vx = r * dx - palm.x, vy = r * dy - 20 - palm.y;
    const length = Math.hypot(vx, vy);
    c.translate(palm.x, palm.y); c.rotate(Math.atan2(vy, vx));
    const bend = Math.sin(a.age * .39) * w * .45;
    for (const [scale, color] of [[1.45,'#ff4c1839'],[1,'#fe5316'],[.71,'#ffa52d'],[.33,'#fff4ae']]) {
      blade(c, 0, 0, length, 0, bend, w * 1.75 * scale, color);
    }
    for (let i = 0; i < 9; i++) {
      const t = (i * .618 + a.age * .048) % 1;
      const x = length * t, y = Math.sin(i * 2.3 + a.age * .31) * w * .48;
      const end = Math.min(length, x + 6 + 12 * t);
      blade(c, x, y, end, y * 1.85, y * .48, 2.8, i % 3 ? '#ff7615' : '#ffe678');
    }
    glow(c, length * .5, 0, Math.min(22, r), '#ff5a10', .38);
  }

  // Flame spines follow the contact front in ground space. Only the curls and
  // falling sparks leave that spine. Split the ring at the actor's ground depth.
  function fire(c, a, m, shape, u, behind) {
    const {reach:r, width:w, dx, dy} = shape;
    const wall = m.role === 'wall', wing = m.role === 'wing';
    const count = wall ? 28 : wing ? 26 : 18;
    const age = a.age;
    const nodes = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count, side = t * 2 - 1, k = Math.abs(side);
      const phase = i * 2.4 + age * .38;
      let along, across, height, bend;
      if (wall) {
        const azimuth = (t + (behind ? 1 : 0)) * Math.PI;
        along = r * Math.cos(azimuth);
        across = r * Math.sin(azimuth);
        height = 16 + 25 * Math.sin(azimuth * 3 + age * .21) ** 4;
        bend = -across * .2 + Math.sin(phase) * 4;
      } else if (wing) {
        along = r * (1 - .4 * Math.sin(k * 2.05) ** .85 + .16 * k ** 5);
        across = side * w;
        height = 14 + 32 * k ** 4 + 16 * (1 - k) ** 6;
        bend = -dy * side * 16 - dx * 12;
      } else {
        const span = shape.angle * Math.PI / 180;
        const theta = span * (2 * unit(u * 1.32 - .38 * (1 - t)) - 1);
        along = r * (.58 + t * .42) * Math.cos(theta);
        across = r * (.58 + t * .42) * Math.sin(theta);
        height = 10 + t * 15;
        bend = -dy * along * .28 - dx * across * .28;
      }
      const x = wall ? along : dx * along - dy * across;
      const y = wall ? across : dy * along + dx * across;
      const lift = wall ? 3 : wing ? 6 : 15;
      const base = y - lift;
      const h = height * (1 + .35 * Math.sin(phase));
      const curl = bend + 6 * Math.sin(phase * .7);
      const radius = wall ? 9 : 5 + 3 * Math.cos(phase);
      if (i % 4 === 0) glow(c, x, base - 4, 34, '#ff4c0d', .42);
      nodes.push({x, base, h, curl, radius});
    }
    function spine(width, color) {
      c.beginPath();
      for (const {x, base} of nodes) c.lineTo(x, base);
      c.strokeStyle = color; c.lineWidth = width; c.stroke();
    }
    spine(26, '#ff3d1224');
    spine(13, '#ef390c');
    for (const [i, {x, base, h, curl, radius}] of nodes.entries()) {
      for (const [size, color] of [[1,'#f43f0b'],[.76,'#ff921b'],[.5,'#ffdb45'],[.25,'#fffee3']]) {
        const tipX = x + size * curl, tipY = base - size * h;
        const edge = radius * size;
        c.fillStyle = color;
        c.beginPath();
        c.moveTo(x - edge, base + 1);
        c.bezierCurveTo(x - edge * 1.4, base - h * size * .62, tipX + edge * .4, tipY + edge, tipX, tipY);
        c.bezierCurveTo(tipX + edge, tipY + 4, x + edge * 1.45, base - 5, x + edge, base);
        c.quadraticCurveTo(x, base + edge, x - edge, base + 1);
        c.fill();
      }
      if (i % 2 === 0) {
        const rise = (age * 1.5 + i * 7) % 23;
        blade(c, x + curl, base - h - rise, x + curl + 3, base - h - rise - 5, 0, 1.6, '#ffe16b');
      }
    }
    spine(7, '#ff8b18');
    spine(4, '#ffd34b');
    spine(1.65, '#fff8cd');
    if (wing) {
      for (const sign of [-1, 1]) {
        const tip = nodes[sign === -1 ? 0 : count];
        blade(c, tip.x - dx * r * .44, tip.base - dy * r * .44, tip.x, tip.base,
          sign * 13, 5, '#ff621b9e');
        blade(c, dx * r * .35, dy * r * .35 - 15, dx * r, dy * r - 8,
          sign * 8, 2.4, '#ffbe55ae');
      }
    }
  }

  // A single ribbon between palm and contact. Only interior points flicker.
  function discharge(c, p, a, m, s) {
    const follow = m.role === 'storm';
    if (follow && (!s.targetId || !a.link?.targets?.includes(s.targetId))) return;
    const {x, y} = castPalm(p, a);
    const tx = s.targetId ? s.tx - p.x : s.dx * s.reach;
    const ty = s.targetId ? s.ty - s.tz - p.y + p.z : s.dy * s.reach - 20;
    const dx = tx - x, dy = ty - y, length = Math.hypot(dx, dy);
    const count = Math.max(3, Math.ceil(length / 9));
    const seed = Math.floor(a.age / 3) * 1.7 + length;
    c.translate(x, y);
    c.rotate(Math.atan2(dy, dx));
    glow(c, 0, 0, 10, s.tint, .45);
    c.beginPath(); c.moveTo(0, 0);
    for (let i = 1; i < count; i++) {
      const t = i / count;
      const offset = Math.cos(seed + 3.7 * i) * Math.min(s.width * .77, length * .11);
      c.lineTo((i + .45 * Math.sin(i * 3.3 + seed)) / count * length, offset * Math.sin(Math.PI * t));
    }
    c.lineTo(length, 0);
    for (const [width, color] of [[6,follow ? '#4adaca53' : '#8463ff68'],[2.6,s.tint],[1,'#fcffff']]) {
      c.lineWidth = width; c.strokeStyle = color; c.stroke();
    }
    if (follow) {
      glow(c, length, 0, 13, s.tint, .66);
      ring(c, length, 0, 7, 7, '#aaffed', 1.3, a.age * .4, a.age * .4 + 4.1);
    }
  }

  function gust(c, s, u) {
    const {reach:r, angle, thickness, tint} = s;
    const span = angle * Math.PI / 180;
    const depth = Math.min(r, thickness) * (.7 - .36 * u);
    c.translate(0, -18); c.rotate(Math.atan2(s.dy, s.dx));
    c.beginPath();
    c.arc(0, 0, r, -span, span);
    for (let j = 1; j <= 18; j++) {
      const t = j / 18, theta = span * (1 - 2 * t);
      const d = r - depth * Math.sin(t * Math.PI);
      c.lineTo(Math.cos(theta) * d, Math.sin(theta) * d);
    }
    c.fillStyle = tint + '9c'; c.fill();
    ring(c, 0, 0, r, r, '#ecfffa', 1.6, -span, span);
    for (const side of [-1,1]) {
      const d = r - depth * .8;
      const x = d * Math.cos(span), y = side * d * Math.sin(span);
      blade(c, x - depth * .8, y * .68, x, y, side * 3, 2, tint);
    }
  }

  function strike(c, a, m, shape, u) {
    const {dx, dy, reach:r, tint} = shape;
    const aim = Math.atan2(dy, dx);
    if (shape.shape === 'disc') {
      const radius = r * (.15 + .85 * ease(u + .08));
      // Contact starts over the entire footprint. The inner burst expands
      // inside this fixed rim, even on the first held impact frame.
      ring(c, 0, 0, r, r, tint + '86', 1.3);
      glow(c, 0, -3, radius, tint, .24);
      ring(c, 0, 0, radius, radius * .78, tint, 2 * (1 - u) + 1);
      for (let i = 0; i < 16; i++) {
        const theta = i * TAU / 16 + a.age * .013;
        const x = Math.cos(theta) * radius, y = Math.sin(theta) * radius * .78;
        const h = (11 + 8 * Math.sin(i * 7)) * Math.sin(Math.PI * (.19 + u * .81));
        blade(c, x * .82, y * .82, x * 1.11, y * 1.11 - h, -3, 3, i % 3 ? tint : white);
      }
      return;
    }
    if (m.role === 'sweep') {
      c.translate(0, -21); c.rotate(aim);
      const tip = -1.4 + 3.4 * ease(u * .72);
      for (let i = 0; i < 9; i++) {
        const t = tip - i * .22;
        ring(c, 0, 0, r - 3, r - 6, i < 2 ? white : tint, 6 - i * .63, t - .23, t);
      }
      ring(c, 0, 0, r + 2, r - 1, tint, 1.5, tip - 1.7, tip - .2);
      return;
    }
    if (m.role === 'uppercut' || m.role === 'kick') {
      const up = m.role === 'uppercut';
      const top = (up ? 48 : 28) * (.36 + .64 * ease(2.5 * u));
      const side = dx < 0 ? -1 : 1;
      const tx = dx * r * (up ? .36 : 1) - dy * 5, ty = dy * r * .54 - top;
      const bend = side * (up ? 33 : 14);
      blade(c, 0, -3, tx, ty, bend, 8, tint);
      blade(c, 0, -3, tx, ty, bend + side * 4, 3, white);
      if (up) blade(c, -dx * 9, 9, tx + 4 * side, ty - 5, bend + 12 * side, 2, tint);
    } else {
      c.translate(0, m.role === 'slide' ? -4 : m.role === 'punch' ? -25 : -18);
      c.rotate(aim);
      const start = m.role === 'punch' ? 9 : -31 - 18 * Math.sin(u * Math.PI);
      for (let i = -1; i <= 1; i++) {
        blade(c, start + 6 * i, 12 * i, r - Math.abs(i) * 4, i * 4, -i * 4, i ? 2.4 : 3.2, i ? tint : white);
      }
      if (m.role === 'drive' || m.role === 'ram') ring(c, r - 5, 0, 5, 13, tint, 1.6, -1.3, 1.3);
    }
  }

  function strikeBehind(m, shape) {
    return m.poseId === 'slide' || m.poseId === 'rush' || m.poseId === 'punch' || shape.shape === 'disc';
  }

  function actionCue(c, p, a, m, o, hit, behind) {
    if (!m.fx || !o.hit) return;
    const u = unit((a.age - m.wind) / m.active);
    const end = m.wind + m.active;
    const fade = unit(1 - (a.age - end) / (o.fire ? 9 : 5));
    if (!fade) return;
    c.save();
    c.translate(p.x, p.y - p.z);
    const electric = m.role === 'bolt' || m.role === 'storm';
    const focused = electric || m.role === 'gust' || m.role === 'spray';
    if (o.fire && a.age < m.wind && !behind) {
      glow(c, p.fx * 12, p.fy * 9 - 19, focused ? 12 : 21, '#ff5b11', .67 * a.age / m.wind);
    }
    // A focused release only exists while its live contact shape is present.
    const shape = hit || (!focused && a.age >= end && A.contactShape(m, o, end, p, a));
    if (shape) {
      c.globalAlpha *= fade;
      if (focused) {
        if (behind === (shape.dy < -.35)) {
          if (electric) discharge(c, p, a, m, shape);
          else if (m.role === 'gust') gust(c, shape, u);
          else jet(c, p, a, shape);
        }
      } else if (o.fire) {
        if (m.role === 'wall' || behind === (a.dy < -.35)) fire(c, a, m, shape, u, behind);
      } else if (behind === strikeBehind(m, o.hit)) {
        strike(c, a, m, shape, u);
      }
    }
    c.restore();
  }

  // Freeze the last real footprint in world space. A late press uses the
  // remaining fade, never a second burst. All supported fades end before
  // the earliest following handoff, so one outgoing sample is sufficient.
  function release(c, source, shape, elapsed, behind) {
    const last = A.joins.keyframes(source.motionId)?.last;
    if (!shape || !last || source.age < last) return;
    const age = source.age - last + elapsed, m = motion(source.motionId);
    if (age <= 0 || age >= A.joins.fade || behind !== strikeBehind(m, shape)) return;
    const p = projected(shape);
    c.save();
    c.translate(p.x, p.y - p.z);
    c.globalAlpha *= 1 - age / A.joins.fade;
    strike(c, {age:last}, m, shape, 1);
    c.restore();
  }

  function trail(c, p, a, m, tick, join) {
    if (!a || m.distance < 50 || a.age < 3) return;
    const speed = Math.hypot(p.vx, p.vy);
    if (speed < 2 || speed > 16) return;
    // Velocity is post-collision. Cap the trail at the actual start of travel
    // so the first sprint frames never project a phantom behind the launch.
    const travel = A.motionSample(m, a.age, a.startZ).distance;
    for (const lag of [7, 3]) {
      if (a.age < lag) continue;
      const delay = Math.min(lag, travel / speed);
      const past = {...p, x:p.x - delay * p.vx, y:p.y - delay * p.vy, z:Math.max(0, p.z - delay * p.vz)};
      c.save();
      c.globalAlpha = (lag === 7 ? .1 : .2) * unit(speed / 4);
      mannequin(c, past, {...a, age:a.age - lag}, m, tick - lag, join);
      c.restore();
    }
  }

  function actor(c, p, a, tick, hit, guided = false, reviewId, sequence, charge) {
    if (p.visualId === 'city-target') return dummy(c, p, tick, charge);
    const m = a && motion(a.motionId), o = a && outcome(a.outcomeId);
    const join = guided && a && (reviewId ? A.joins.read(reviewId,sequence?.live) : study(a)), dash = m && (m.role === 'rush' || m.role === 'slide');
    const showTrail = !join || join.effects.includes('trail');
    const old = guided && a?.transition;
    // A committed strike retains its own switch after a follow-up. A dash
    // without a route belongs to the opening of the incoming study.
    const carry = old?.shape && (old.routeId ? A.joins.read(old.routeId)?.effects.includes('strike')
      : showTrail && (old.outcomeId === 'rush' || old.outcomeId === 'slide'));
    function layer(behind) {
      if (carry) release(c, old, old.shape, tick - old.tick, behind);
      // The study borrows the active frames and footprint of a catalog
      // attack. Its own material passes already draw the visible strike.
      if (sequence?.live && a.routeId===sequence.id &&
          A.arts?.[sequence.id]?.study?.strike===a.outcomeId) return;
      if (dash ? !showTrail : join && !join.effects.includes('strike')) return;
      if (sequence?.id === 'falling' && !dash) {
        if (behind) A.diveFX.wave(c,p,sequence);
        return;
      }
      if (guided && (dash || join) && !hit) release(c, a, a.lastShape, 0, behind);
      else actionCue(c, p, a, m, o, hit, behind);
    }
    if (guided && a) A.direction?.echo(c,p,a,tick,mannequin,join,sequence);
    // Rehearsed dashes keep their switchable dust and wake. Velocity ghosts
    // would introduce a second, unrelated locomotion pose at the handoff.
    if (!sequence && a && showTrail) trail(c, p, a, m, tick, join);
    if (a) layer(true);
    if (sequence) A.performance.draw(c, p, sequence);
    else mannequin(c, p, a, m, tick, join, p.bodyFrame?.pose);
    if (a) layer(false);
  }

  function guides(c, s, current) {
    const {bounds:b, props} = s.map;
    c.save();
    c.strokeStyle = '#ffe08b'; c.lineWidth = 1;
    c.setLineDash([4, 3]);
    c.strokeRect(b.x, b.y, b.w, b.h);
    for (const p of props) c.strokeRect(p.x, p.y, p.w, p.h);
    for (const p of [s.player, ...s.targets]) {
      ring(c, p.x, p.y, p.r, p.r, '#ffe08b', 1.1);
      if (p.z) {
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y - p.z); c.stroke();
      }
    }
    const shapes = !current ? [] : s.shapes?.length && s.shapes[0] === current ? s.shapes : [current];
    for (const hit of shapes) {
      c.save();
      c.translate(hit.x, hit.y); c.rotate(Math.atan2(hit.dy, hit.dx));
      c.beginPath();
      if (hit.shape === 'lane') c.rect(0, -hit.width, hit.reach, hit.width * 2);
      else if (hit.shape === 'arc') {
        const span = hit.angle * Math.PI / 180;
        c.arc(0, 0, hit.reach, -span, span);
        if (hit.thickness) c.arc(0, 0, Math.max(0, hit.reach - hit.thickness), span, -span, true);
        else c.lineTo(0, 0);
        c.closePath();
      } else c.arc(0, 0, hit.reach, 0, TAU);
      c.fillStyle = hit.tint + '30'; c.fill();
      c.strokeStyle = hit.tint; c.setLineDash([]); c.lineWidth = 1.4; c.stroke();
      c.restore();
    }
    c.restore();
  }

  // Retain exact ground coordinates for pointer picking. At the north curb only,
  // soften the last part of a jump's projection before the head would leave frame.
  function projected(p) {
    const room = Math.max(1, p.y - 47), threshold = room * .68;
    if (p.z <= threshold) return p;
    const span = room - threshold;
    return {...p, z:threshold + span * (1 - Math.exp((threshold - p.z) / span))};
  }
  A.projected = projected;

  // A loose effect gets its own cast snapshot and launch pose. Never borrow
  // the next action, its contacts, the steering vector or its camera.
  function tailPass(c,s,tail,front,actors) {
    const {sequence:q,action}=tail;
    if(!q?.detached || !tail.player || q===s.sequence)return;
    const p=projected(tail.player);
    const local={sequence:q,player:p,action:action??null,targets:s.targets,map:s.map,tick:q.worldTick};
    if(A.arts?.[q.id])return A.direction.studyPass(c,p,local,front,actors);
    if(q.id==='orb' && q.projectile?.phase==='impact' && !q.confirmedTargets?.length)return;
    if(front){
      if(q.id==='falling' && A.direction.has('falling','mass',q))A.diveFX.foreground(c,p,q);
      if(action)A.direction.draw(c,p,local,projected);
      A.wind?.front(c,p,local);
    }else{
      if(q.id==='falling'){
        if(A.direction.has('falling','dive-cracks',q))A.diveFX.floor(c,p,local);
        if(A.direction.has('falling','strike',q))A.diveFX.wave(c,p,q);
      }
      if(action)A.direction.accents(c,p,action,q);
      A.wind?.behind(c,p,local);
    }
  }

  // If the last key was dropped, keep the last visible pose at the join
  // and blend to the native action as it moves. Both the body and the
  // carried blade use this one sample and the same world-clock fraction.
  function returnPose(s,p,guided) {
    if (s.sequence) return null;
    const from=s.action?.returnFrom ?? s.action?.transition?.returnFrom;
    if (from) {
      const settle=(s.tick-from.tick)/8;
      if (settle>=0 && settle<1) {
        const pose=A.nativePose(p,s.action,s.tick,guided && study(s.action));
        const guardPose=A.performance.frame(p,{...from,bridge:{pose,weight:settle}});
        return {...from,worldTick:s.tick,settle,guardPose};
      }
    }
    return s.idleReturn && !s.action && !s.queue?.length && !s.move?.x && !s.move?.y
      ? {...s.idleReturn,worldTick:s.tick} : null;
  }

  // Headless fixtures may load only the simulation. Keep render history
  // separate from the snapshots and bridges used for combat and tapes.
  if (A.makeBodyMotion) A.bodyMotion=A.makeBodyMotion(s=>{
    const p=projected(s.player), sequence=s.sequence || returnPose(s,p,s.guided);
    if (sequence) return A.performance.frame(p,sequence);
    if (!s.action && !p.z && !s.move.x && !s.move.y && (p.vx || p.vy))
      return A.nativePose({...p,vx:0,vy:0},null,s.tick);
    return A.nativePose(p,s.action,s.tick,s.guided && study(s.action));
  });

  // Persistent equipment follows the genuine walking or attacking body.
  // This sample belongs only to the two visual passes of this draw call.
  function equipment(s,p,id,item,from,guided) {
    const cut=A.sequence.studyFor(id);
    if(!cut)return;
    const t=60+(s.tick-item.since)%60, d=A.sequence.rootAt(cut,t).x-cut.x[0][1];
    const pose=s.sequence || from;
    const guardPose=p.bodyFrame?.pose ?? (pose ? A.performance.frame(p,pose) :
      A.nativePose(p,s.action,s.tick,guided && study(s.action)));
    const {dx,dy}=guardPose;
    const sequence={id,t,dx,dy,guard:true,guardPose,trial:true,live:true,castId:item.castId,
      originX:p.x-d*dx,originY:p.y-d*dy,corrections:[],confirmedTargets:[],
      contact:cut.contact,peak:cut.peak,worldTick:s.tick,worldRate:1,
      variant:item.variant??0,from,saber:s.saber,coat:s.coat};
    if(id==='metalform')sequence.metalTier=item.tier??3;
    return {sequence,player:p,targets:[],map:s.map,tick:s.tick};
  }

  function liveShape(s) {
    const hit = s.shape;
    if (!hit?.targetId) return s.action?.outcomeId === 'storm' ? null : hit;
    // The scene panel can remove or retag a target during hit stop, before
    // another world tick refreshes the shape. Retire a stale focus immediately.
    const target = s.targets.find(t => t.id === hit.targetId);
    if (!target || (s.action?.outcomeId === 'storm' && target.tags['tag:invulnerable'])) return null;
    return hit;
  }

  // Lab/core.js and Lab/lab.js: ten input ticks of smooth pull-in, then a
  // damped release. Only a slowed third-input offer can leave a short tail.
  // The renderer owns it per attempt. Reset and replay create fresh states.
  const lenses = new WeakMap();
  const reducedMotion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function streetFocus(game,inspect) {
    const s = game.state;
    if (game.reviewId || (s.sequence && !s.sequence.live) || !game.offer) return 0;
    if (inspect || s.paused || !game.config?.focus || !game.config.guided) {
      lenses.delete(s);
      return 0;
    }
    const offer = game.offer();
    let lens = lenses.get(s);
    if (offer?.keys.length && offer.rate < 1) {
      const until = s.clock + offer.left;
      lens = {at:s.clock, until, start:until-offer.total, input:s.inputSeq,
        depth:unit((1-offer.rate)*1.2)};
      lenses.set(s,lens);
    } else if (!lens || offer || s.clock < lens.at ||
        (s.inputSeq > lens.input && !s.history.at(-1)?.routeId)) {
      // A normal-speed cue or a fresh opener ends even a fading previous pull-in.
      lenses.delete(s);
      return 0;
    } else if (lens.end === undefined) {
      // Key edges and deadlines can fall between two paints. Use their input
      // clock, so a dropped render neither extends the hold nor restarts it.
      const edge = s.events.find(e => e.clock >= lens.at && (e.inputId > lens.input || e.type === 'rejected'));
      lens.end = Math.min(lens.until,edge?.clock ?? (s.clock >= lens.until ? lens.until : lens.at));
    }
    const end = lens.end ?? s.clock, u = unit((end-lens.start+1)/10), t = unit((s.clock-end)/24);
    if (t === 1) lenses.delete(s);
    return lens.depth * u*u*(3-2*u) * (1+8*t)*Math.exp(-8*t)*(1-t*t);
  }

  function vignette(c,canvas,x,y,amount) {
    c.save();
    c.setTransform(canvas.width,0,0,canvas.height,0,0);
    const shade = c.createRadialGradient(x,y,.14,x,y,.68);
    shade.addColorStop(0,'#06152600');
    shade.addColorStop(.54,'#08193061');
    shade.addColorStop(1,'#020714ed');
    c.globalAlpha = .84 * amount;
    c.fillStyle = shade;
    c.fillRect(0,0,1,1);
    c.restore();
  }

  A.draw = (canvas, game, {debug = false} = {}) => {
    const c = canvas.getContext('2d'), s = game.state;
    const hit = liveShape(s);
    const reviewId = s.sequence?.id ?? game.reviewId;
    const art = s.sequence && A.arts?.[reviewId];
    const worldTick = s.sequence?.worldTick ?? s.tick;
    const guided = !!((game.config?.guided ?? s.guided) && A.joins);
    // Dust, impacts and landing rings belong to the live cast too. A
    // detached landing can outlast the sequence that owns the body.
    const visible = f => !guided || s.practiceId || s.sequence?.live || f.type==='immune' ||
      s.tails?.some(t=>t.sequence.live && t.sequence.id===f.routeId) ||
      A.joins.read(f.routeId || reviewId)?.effects.includes(f.type==='dust'?'trail':f.type) !== false;
    const shown=A.bodyMotion?.read(s);
    const player = shown ? {...projected(s.player)} : projected(s.player);
    if (shown) Object.defineProperty(player,'bodyFrame',{value:shown});
    const actors = [...s.targets.map(projected), player];
    const caught = art?.element==='E-07' && s.sequence.gather?.targets;
    const charge = caught?.length && !reducedMotion?.matches ?
      new Map(caught.map(t=>[t.targetId,unit(t.strength)])) : null;
    // Scene picking and its DOM target marker use untransformed ground coordinates.
    const inspect = debug || (globalThis.ArenaUI?.game === game && globalThis.ArenaUI.panel === 'scene');
    const amount = streetFocus(game,inspect);
    const zoom = 1 + (reducedMotion?.matches ? 0 : .04 * amount);
    const x = player.x, y = player.y - player.z - 17;
    const sx = canvas.width / Stage.width, sy = canvas.height / Stage.height;
    c.save();
    c.setTransform(sx*zoom, 0, 0, sy*zoom, sx*(1-zoom)*x, sy*(1-zoom)*y);
    c.imageSmoothingEnabled = false;
    c.lineJoin = c.lineCap = 'round';
    if (guided && !inspect) A.direction?.camera(c,player,s.action,s.sequence);
    backdrop(c, canvas);
    if (s.map.id === 'city-07') streetWind(c,worldTick);
    for (const p of s.map.props) Stage.shadow(c, p);
    if (s.sequence?.id === 'falling' && A.direction?.has('falling','dive-cracks',s.sequence))
      A.diveFX.floor(c,player,s);
    if (guided) A.direction?.accents(c,player,s.action,s.sequence);
    for (const p of actors) anchor(c, p);
    for (const f of s.fx) if ((f.type === 'land' || f.type === 'dust') && visible(f)) cue(c, f);

    // A branch or current may curl around the target as well as the player.
    // Put the back pass under both bodies, leaving legacy wind at player depth.
    const from=returnPose(s,player,guided);
    if (from && shown) from.guardPose=shown.pose;
    // Each family paints its own equipment during a cast. Other active
    // equipment still follows the visible pose, including across families.
    const family=art?.parent || s.sequence?.id;
    const saber=family!=='metal' && s.saber && (s.saber.until==null || s.tick<s.saber.until) &&
      equipment(s,player,'metalform',s.saber,from,guided);
    const coat=family!=='cinder' && s.coat && s.tick<s.coat.until && equipment(s,player,'cindercoat',s.coat,from,guided);
    const rack=(s.emberStock || s.emberSpends?.length) && A.arts?.emberstock;
    function effects(front) {
      if(s.tails)for(const tail of s.tails)tailPass(c,s,tail,front,actors);
      if(coat)A.direction.studyPass(c,player,coat,front);
      if(typeof rack?.reserve==='function'){
        c.save();
        try { rack.reserve({c,p:player,s,front},s.emberStock??null); }
        finally { c.restore(); }
      }
      if (art) A.direction.studyPass(c,player,s,front,actors);
      for (const sequence of s.vines || []) {
        if (sequence.vine === s.sequence?.vine) continue;
        A.direction.studyPass(c,player,{targets:s.targets,sequence},front);
      }
    }
    effects(false);
    const rows = s.map.props.map(prop => ({prop, depth:prop.y + prop.h}));
    // The fragments keep their original depth when the player leaves.
    // At equal depth the stable sort puts the body between the two passes.
    const event=s.saberBreak, age=event && s.tick-event.at;
    const shards=event && age>=0 && age<38 && A.arts?.metalform?.drawBreak && projected(event);
    if(shards)rows.push({depth:shards.y,breakFront:false});
    for (const body of actors) rows.push({body, depth:body.y});
    if(shards)rows.push({depth:shards.y,breakFront:true});
    rows.sort((l, r) => l.depth - r.depth);
    for (const {prop, body, breakFront} of rows) {
      if (breakFront!==undefined) {
        c.save();
        try { A.arts.metalform.drawBreak(c,shards,event,age,breakFront); }
        finally { c.restore(); }
      } else if (body) {
        const sequence = body === player ? s.sequence : undefined;
        if (sequence && !art) A.wind?.behind(c,player,s);
        if (body===player && saber) A.direction.studyPass(c,player,saber,false);
        actor(c, body, body === player ? s.action : null, sequence ? s.tick : worldTick, hit, guided, reviewId,
          sequence || (body===player && from), charge);
        if (body===player && saber) A.direction.studyPass(c,player,saber,true);
      } else {
        const hidden = actors.some(p => p.x > prop.x - 10 && p.x < prop.x + prop.w + 10
          && p.y < prop.y + prop.h && p.y - p.z > prop.y - 20);
        c.save();
        if (hidden) c.globalAlpha = .51;
        Stage.drawProp(c, prop);
        if (s.map.id === 'city-07' && prop.kind === 'barrier') looseTape(c,prop,worldTick);
        c.restore();
      }
    }
    for (const f of s.fx) if ((f.type === 'impact' || f.type === 'immune') && visible(f)) cue(c, f);
    if (s.sequence?.id === 'falling' && A.direction?.has('falling','mass',s.sequence))
      A.diveFX.foreground(c,player,s.sequence);
    if (guided) A.direction?.draw(c,player,s,projected);
    effects(true);
    if (!art && s.sequence) A.wind?.front(c,player,s);
    if (amount) vignette(c,canvas,x/Stage.width,y/Stage.height,amount);
    if (!reviewId || s.practiceId || s.sequence?.live) marker(c, player, s.tick, s.sequence);
    if (debug) guides(c, s, hit);
    c.restore();
  };

  function previewFloor(c, width, height, baseline, scroll) {
    c.fillStyle = '#102430'; c.fillRect(0, 0, width, height);
    glow(c, width / 2, baseline, height, '#285465', .42);
    c.fillStyle = '#07172363'; c.fillRect(0, baseline, width, height - baseline);
    c.fillStyle = '#7495994d'; c.fillRect(0, baseline, width, 1);
    for (let i = -Math.ceil(width / 32); i <= width / 32 + 4; i++) {
      const x = width / 2 + 16 * i - scroll % 64;
      c.fillRect(x, baseline + 3, 1, i % 4 ? 2 : 5);
    }
  }

  // Rehearse real inputs in a disposable street. Route clips use their
  // original catalog path, independent of the current character's unlocks.
  const familyOf=m=>A.catalog.abilities.find(row=>row.outcomes.includes(m.role));
  const routeOf=m=>A.catalog.routes.find(row=>row.outcome===m.role);
  A.hasHandoffPreview=m=>!!familyOf(m) || !!routeOf(m) ||
    m.visualId==='city-target' || ['idle','walk','turn'].includes(m.role);
  A.previewHandoff = motionId => {
    const m=motion(motionId);
    if (!m || !A.hasHandoffPreview(m)) return null;
    const reaction=m.visualId==='city-target', route=routeOf(m);
    const aimed=m.role==='bolt' || m.role==='storm';
    const demo=reaction ? motion(m.role==='recoil'?'motion.punch':'motion.kick') : m;
    const family=familyOf(demo), keys=route?.path ?? (family?[family.id]:[]);
    const weights=Object.fromEntries((family?.outcomes||[]).map(id=>[id,Number(id===demo.role)]));
    const slots=[...new Set([...A.catalog.policy.slots,...keys])];
    const guided=!route && family?.kind!=='element';
    const game=A.create({mapId:'open-lane',config:{mode:'free',guided,focus:false,
      slots:guided ? slots : [...new Set([...keys,...slots])].slice(0,3),weights,
      ...(route?{routes:{[route.id]:true}}:{})}});
    const inputs=keys.map(k=>game.config.slots.indexOf(k));
    const entry=reaction ? 12 : 54;
    let release=entry+(keys.length?demo.duration:0);
    function reset(){
      game.reset();
      for(const target of [...game.state.targets])game.remove(target.id);
      if(reaction)game.place(game.state.player.x+31,game.state.player.y);
    }
    reset();
    // Learn the entry beat from the actual opener cancels once. Rewinding
    // and changing preview speed must not insert a second action.
    if(route){
      for(const i of inputs)game.press(i);
      const limit=keys.length*A.catalog.policy.window;
      while(game.state.clock<limit && game.state.action?.motionId!==m.id)game.step();
      if(game.state.action?.motionId!==m.id)return null;
      release+=game.state.clock-1;
      reset();
    }
    const duration=release+46;
    function seek(tick) {
      const end=Math.max(0,Math.min(duration,Math.round(tick)));
      if(!Number.isFinite(end)) throw new RangeError('无效的动作预览时间');
      if(game.state.clock>end)reset();
      while(game.state.clock<end){
        const t=game.state.clock;
        if(!reaction){
          if(t===0)game.move(1,0);
          if(t===24)game.move(0,-1);
          if(t===42)game.move(1,0);
          if(t===release)game.move(-1,0);
          if(t===release+27)game.move(0,0);
        }
        if(t===entry){
          if(aimed)game.place(game.state.player.x+49,game.state.player.y);
          for(const i of inputs)game.press(i);
        }
        game.step();
      }
      return game.state;
    }
    function draw(canvas,tick,bare=false) {
      const s=seek(tick),p={...projected(s.player),bodyFrame:A.bodyMotion?.read(s)};
      const c=canvas.getContext('2d'),{width:w,height:h}=canvas;
      const scale=Math.min(w/(reaction||aimed?146:113),h/(92+Math.max(m.height||0,route?.path.includes('jump')?51:0)));
      const x=w/2-(reaction||aimed?26*scale:0),y=h-20*scale;
      c.save();c.setTransform(1,0,0,1,0,0);c.lineCap='round';c.lineJoin='round';
      previewFloor(c,w,h,y,p.x*scale);
      c.translate(x-p.x*scale,y-p.y*scale);c.scale(scale,scale);
      c.fillStyle='#96c1ca52';
      for(let row=Math.floor(p.y/10)-4;row<=p.y/10+2;row++)
        for(let i=Math.floor(p.x/10)-7;i<=p.x/10+11;i++) c.fillRect(i*10,row*10,1,.7);
      anchor(c,p);
      if(s.targets.length)dummy(c,s.targets[0],s.tick);
      if(bare)mannequin(c,p,s.action,s.action && motion(s.action.motionId),s.tick,
        guided && study(s.action),p.bodyFrame?.pose);
      else actor(c,p,s.action,s.tick,s.shape,guided);
      c.restore();
    }
    return {duration,seek,draw};
  };

  // Sample established support and an actual reversal from the street.
  // Cached loops belong to the viewer and do not touch the player's tape.
  const gaitLoops=new Map();
  A.previewTicks=m=>A.stride?.cycle && ['walk','turn'].includes(m.role)
    ? A.stride.cycle*(m.role==='turn'?2:1) : m.duration;
  function groundLoop(m,t) {
    if (!gaitLoops.has(m.id)) {
      const g=A.create({mapId:'open-lane',config:{mode:'free',focus:false,guided:true}});
      for(const target of [...g.state.targets])g.remove(target.id);
      const frames=[],cycle=A.stride.cycle, turn=m.role==='turn';
      g.move(1,0);g.step(cycle*2);
      const x=g.state.player.x;
      for(let i=0;i<A.previewTicks(m);i++) {
        const s=g.state, p=s.player;
        frames.push({x:p.x-x,fx:p.fx,fy:p.fy,pose:A.bodyMotion.read(s).pose});
        if(turn && i%cycle===0)g.move(i===0?-1:1,0);
        g.step();
      }
      gaitLoops.set(m.id,frames);
    }
    const frames=gaitLoops.get(m.id);
    return frames[t%frames.length];
  }

  // Scrubbing samples one isolated move. Directed travel is shown in profile.
  // Target reactions exercise the same projection and renderer as live targets.
  A.preview = (canvas, motionId, phase, bare=false) => {
    const m = motion(motionId);
    if (!m) throw new RangeError('未知动作 ' + motionId);
    const c = canvas.getContext('2d'), {width, height} = canvas;
    const u = unit(phase), t = Math.round(u * A.previewTicks(m));
    const o = previews.get(motionId);
    const target = m.visualId === 'city-target';
    // Only the isolated storm study has a reference mark for the earlier gust.
    const mark = m.role === 'storm' ? Math.min(68, o.hit.reach * .8) : 0;
    const p = A.entity('preview', 0, 0, 10, target ? 'target' : 'player');
    let action = null, hit = null, distance = m.distance, lift = m.height, floorTravel=0;
    if (o) {
      const inherited = m.role === 'ram' ? motion('motion.jump') : null;
      const startZ = inherited ? A.motionSample(inherited, inherited.cancel).z : m.role === 'slam' ? m.height : 0;
      const sample = A.motionSample(m, t, startZ), last = A.motionSample(m, Math.max(0, t - 1), startZ);
      p.x = sample.distance; p.z = sample.z;
      p.vx = p.x - last.distance; p.vz = p.z - last.z;
      lift = Math.max(lift, startZ);
      const land = m.travel === 'dive' || m.travel === 'vault' ? m.wind :
        m.travel === 'rise' ? m.duration - 8 : m.wind + m.active;
      if (lift && !p.z && t >= land) p.recover = Math.max(0, 10 - (t - land));
      action = {motionId, outcomeId:o.id, dx:1, dy:0, startZ, age:t, duration:m.duration};
      hit = A.contactShape(m, o, t, p, action);
      if (mark && hit) {
        action.link = {targets:['preview-mark']};
        hit = {...hit, targetId:'preview-mark', tx:mark, ty:0, tz:20, reach:mark};
      }
    } else if (target) {
      p.dx = 1; p.dy = 0;
      if (m.role === 'recoil') {
        p.flash = 23 - t;
        p.reaction = {hang:0};
        if (t === m.duration) p.recover = motion('motion.recover').duration;
      }
      if (m.role === 'fall') {
        lift = 37;
        p.z = lift * (1 - u * u);
        p.vz = p.z - lift * (1 - Math.max(0, u - 1 / m.duration) ** 2);
        if (!p.z) p.recover = motion('motion.recover').duration;
      }
      if (m.role === 'recover') p.recover = m.duration - t;
    } else if (A.bodyMotion && A.stride?.cycle && (m.role==='walk' || m.role==='turn')) {
      const frame=groundLoop(m,t);
      p.fx=frame.fx; p.fy=frame.fy;
      p.bodyFrame={pose:frame.pose};
      floorTravel=frame.x;
    } else if (m.role === 'walk') {
      p.vx = A.catalog.policy.stepSpeed; p.walk = t * p.vx * .15;
      distance = m.duration * p.vx; p.x = t * p.vx;
    } else if (m.role === 'turn') {
      p.fx = Math.cos(u * Math.PI); p.fy = Math.sin(u * Math.PI);
    }

    const radial = o?.hit?.shape === 'disc';
    const reach = mark || o?.hit?.reach || 0;
    const left = radial ? reach + 9 : 37, right = distance + Math.max(37, reach + 12);
    // Keep the entire moving front visible when scrubbing wide and radial moves.
    let top = lift + 54, depth = 16;
    if (radial) depth = reach + 6;
    if (m.role === 'wall') top = reach + 66;
    if (m.role === 'wing') { top = o.hit.width + 65; depth = o.hit.width + 9; }
    if (m.role === 'ember') { top = reach + 58; depth = reach; }
    if (m.role === 'gust') {
      const span = reach * Math.sin(o.hit.angle * Math.PI / 180);
      top = span + 27; depth = span - 9;
    }
    if (m.role === 'sweep') top = 66;
    // Track most of a long advance with the ruler. Both the lead foot and the
    // trailing pose stay in view, including after the host mirrors the canvas.
    const follow = !radial && distance >= 50;
    const scale = Math.min(width / (follow ? 137 : left + right), height / (top + depth + 6));
    const travel = Math.min(distance, width * .21 / scale);
    const scroll = follow ? (p.x - p.x * travel / distance) * scale : 0;
    const center = follow ? width / 2 - travel * scale / 2 - scroll : (width - (right - left) * scale) / 2;
    const baseline = Math.round((height + (top - depth) * scale) / 2);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.lineJoin = c.lineCap = 'round';
    previewFloor(c, width, height, baseline, scroll + floorTravel*scale);
    c.translate(center, baseline); c.scale(scale, scale);
    anchor(c, p);
    if (mark && !bare) {
      ring(c, mark, -20, 6, 6, '#86eac7a0', 1);
      ring(c, mark, -20, 2, 2, mint, 1.5);
    }
    if (bare && !target)mannequin(c,p,action,m,t,null,p.bodyFrame?.pose);
    else actor(c, p, action, t, hit);
    c.restore();
  };
})();
