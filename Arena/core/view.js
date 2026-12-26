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

  function clip(a, m) {
    const keys = m.offset ? A.catalog.accents[m.visualId] : undefined;
    // The state records completed ticks. Sampling the midpoint of the just
    // completed tick keeps the rig's hot joints on the same frames as contact.
    const elapsed = a.age === m.duration ? a.age : Math.max(0, a.age - .5);
    const result = {id:m.poseId, wind:m.wind, active:m.active, duration:m.duration,
      age:poseAge(m, elapsed), animation:{pose:m.poseId, keys, airKeys:keys}};
    if (a.transition && a.age < a.transition.blend) {
      const old = a.transition;
      result.transition = {...clip(old, motion(old.motionId)), blend:old.blend};
    }
    return result;
  }

  function mannequin(c, p, a, m, tick) {
    const body = {...p, walk:Math.min(1, Math.hypot(p.vx, p.vy) / 1.4),
      cycle:p.walk, air:p.z > 0, vz:p.vz * A.Hz, land:p.recover};
    // The world turns the facing vector over time. The action's locked trajectory
    // is deliberately omitted from the pose, so it cannot snap the torso around.
    MannequinPoses.draw(c, body, a ? clip(a, m) : null, tick);
  }

  function dummy(c, p) {
    const dx = p.dx || 0, dy = p.dy || 0;
    const air = Math.sqrt(unit(p.z / 32));
    const recoil = unit(p.flash / 23), land = unit(p.recover / 14);
    const give = Math.sin((1 - land) * 1.4 * Math.PI + .4) * land;
    const pivot = 18 * air;
    c.save();
    c.translate(p.x, p.y - p.z - pivot);
    c.rotate(dx * (.55 * air + .21 * recoil - .23 * give));
    c.scale(1 + .13 * give, 1 - .24 * give - dy * .08 * recoil);
    Figure.target(c, {x:0, y:pivot, flash:p.flash, dx, dy});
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

  function marker(c, p, tick) {
    c.save();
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

  // The short jet keeps a hot core between the palm and the lane's actual end.
  function jet(c, a, s) {
    const {reach:r, width:w, dx, dy} = s;
    const hand = Math.min(18, r * .68);
    const length = r - hand;
    c.translate(0, -20); c.rotate(Math.atan2(dy, dx));
    const bend = Math.sin(a.age * .39) * w * .45;
    for (const [scale, color] of [[1.45,'#ff4c1839'],[1,'#fe5316'],[.71,'#ffa52d'],[.33,'#fff4ae']]) {
      blade(c, hand - 3, 0, r, 0, bend, w * 1.75 * scale, color);
    }
    for (let i = 0; i < 9; i++) {
      const t = (i * .618 + a.age * .048) % 1;
      const x = hand + length * t, y = Math.sin(i * 2.3 + a.age * .31) * w * .48;
      const end = Math.min(r, x + 6 + 12 * t);
      blade(c, x, y, end, y * 1.85, y * .48, 2.8, i % 3 ? '#ff7615' : '#ffe678');
    }
    glow(c, hand + length * .5, 0, Math.min(22, r), '#ff5a10', .38);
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
    const hand = Math.min(20, s.reach * .62);
    const x = hand * s.dx, y = hand * s.dy * .56 - 21;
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
          else jet(c, a, shape);
        }
      } else if (o.fire) {
        if (m.role === 'wall' || behind === (a.dy < -.35)) fire(c, a, m, shape, u, behind);
      } else if (behind === (m.poseId === 'slide' || m.poseId === 'rush' ||
          m.poseId === 'punch' || o.hit.shape === 'disc')) {
        strike(c, a, m, shape, u);
      }
    }
    c.restore();
  }

  function trail(c, p, a, m, tick) {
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
      mannequin(c, past, {...a, age:a.age - lag}, m, tick - lag);
      c.restore();
    }
  }

  function actor(c, p, a, tick, hit) {
    if (p.visualId === 'city-target') return dummy(c, p);
    const m = a && motion(a.motionId), o = a && outcome(a.outcomeId);
    if (a) {
      trail(c, p, a, m, tick);
      actionCue(c, p, a, m, o, hit, true);
    }
    mannequin(c, p, a, m, tick);
    if (a) actionCue(c, p, a, m, o, hit, false);
  }

  function guides(c, s, hit) {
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
    if (hit) {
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

  function liveShape(s) {
    const hit = s.shape;
    if (!hit?.targetId) return s.action?.outcomeId === 'storm' ? null : hit;
    // The scene panel can remove or retag a target during hit stop, before
    // another world tick refreshes the shape. Retire a stale focus immediately.
    const target = s.targets.find(t => t.id === hit.targetId);
    if (!target || (s.action?.outcomeId === 'storm' && target.tags['tag:invulnerable'])) return null;
    return hit;
  }

  A.draw = (canvas, game, {debug = false} = {}) => {
    const c = canvas.getContext('2d'), s = game.state;
    const hit = liveShape(s);
    const player = projected(s.player), actors = [...s.targets.map(projected), player];
    c.save();
    c.setTransform(canvas.width / Stage.width, 0, 0, canvas.height / Stage.height, 0, 0);
    c.imageSmoothingEnabled = false;
    c.lineJoin = c.lineCap = 'round';
    backdrop(c, canvas);
    for (const p of s.map.props) Stage.shadow(c, p);
    for (const p of actors) anchor(c, p);
    for (const f of s.fx) if (f.type === 'land' || f.type === 'dust') cue(c, f);

    const rows = s.map.props.map(prop => ({prop, depth:prop.y + prop.h}));
    for (const body of actors) rows.push({body, depth:body.y});
    rows.sort((l, r) => l.depth - r.depth);
    for (const {prop, body} of rows) {
      if (body) {
        actor(c, body, body === player ? s.action : null, s.tick, hit);
      } else {
        const hidden = actors.some(p => p.x > prop.x - 10 && p.x < prop.x + prop.w + 10
          && p.y < prop.y + prop.h && p.y - p.z > prop.y - 20);
        c.save();
        if (hidden) c.globalAlpha = .51;
        Stage.drawProp(c, prop);
        c.restore();
      }
    }
    for (const f of s.fx) if (f.type === 'impact' || f.type === 'immune') cue(c, f);
    marker(c, player, s.tick);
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

  // Scrubbing samples one isolated move. Directed travel is shown in profile.
  // Target reactions exercise the same projection and renderer as live targets.
  A.preview = (canvas, motionId, phase) => {
    const m = motion(motionId);
    if (!m) throw new RangeError('未知动作 ' + motionId);
    const c = canvas.getContext('2d'), {width, height} = canvas;
    const u = unit(phase), t = Math.round(u * m.duration);
    const o = previews.get(motionId);
    const target = m.visualId === 'city-target';
    // Only the isolated storm study has a reference mark for the earlier gust.
    const mark = m.role === 'storm' ? Math.min(68, o.hit.reach * .8) : 0;
    const p = A.entity('preview', 0, 0, 10, target ? 'target' : 'player');
    let action = null, hit = null, distance = m.distance, lift = m.height;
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
      if (m.role === 'recoil') p.flash = 23 - t;
      if (m.role === 'fall') {
        lift = 37;
        p.z = lift * (1 - u * u);
      }
      if (m.role === 'recover') p.recover = 14 - t;
    } else if (m.role === 'walk') {
      p.vx = A.catalog.policy.stepSpeed; p.walk = t * p.vx * .15;
      distance = m.duration * p.vx; p.x = distance * u;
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
    previewFloor(c, width, height, baseline, scroll);
    c.translate(center, baseline); c.scale(scale, scale);
    anchor(c, p);
    if (mark) {
      ring(c, mark, -20, 6, 6, '#86eac7a0', 1);
      ring(c, mark, -20, 2, 2, mint, 1.5);
    }
    actor(c, p, action, t, hit);
    c.restore();
  };
})();
