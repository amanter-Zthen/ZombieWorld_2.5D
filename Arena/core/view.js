/* Canvas presentation. World ticks drive every cue, so hit stop, pause, seeking and
   replay all paint the same instant. The street is cached. Fire buffers are scratch. */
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

  function mannequin(c, p, a, m, tick, join, attachment) {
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
    MannequinPoses.draw(c, body, pose, tick, attachment);
  }

  // M-0025. Pose, weapon, air cuts and guard swords all sample the same take.
  // Only hit cues use the target. A miss still sweeps the complete sword path.
  const smooth = u => unit(u) ** 2 * (3 - 2 * unit(u));
  const lerp = (a, b, u) => a + (b - a) * u;
  const emberNoise = n => {
    const x = Math.sin(n * 182.71 + 59.47) * 3584.41;
    return x - Math.floor(x);
  };
  function spark(c, x, y, size, roll = 0) {
    c.save();
    c.translate(x, y);
    c.rotate(roll);
    blade(c, -size, 0, size, 0, 0, size * .18, '#fff6be');
    blade(c, 0, -size * .53, 0, size * .53, 0, size * .18, '#fffdf1');
    c.restore();
  }

  // In grip space the pommel is at -14 and the full point is at +66.
  // The guard forms first. The molten point travels up the blade while the
  // hilt and completed bevels hold their width, including on a reverse cut.
  const steelLength = 66;
  function bladeFire(c,x,y,dx,dy,time,energy,small) {
    const length=Math.hypot(dx,dy);
    if (length<9 || energy<.06) return;
    const strands=[], nx=-dy/length, ny=dx/length;
    const point=(u,side,r,k,rise=0)=>({
      x:x+dx*u+nx*side,y:y+dy*u+ny*side-rise,
      s:u*length,r,heat:k*energy
    });
    const w=small ? 4.3 : 9.8;
    const base=point(.17,0,w,.82), edge=point(.66,0,w*.82,.93);
    strands.push([base,edge],[edge,point(1,0,w*.4,.93)]);
    for (let i=0;i<(small?2:5);i++) {
      const angle=i*2.9+time*.17;
      const u=small ? .43+i*.39 : .27+i*.165;
      const side=(i%2?1:-1)*w;
      const curl=.94+.3*Math.sin(angle), height=1.2+.6*Math.cos(angle*.7);
      const root=point(u,side*.14,w*.75,.9);
      const crest=point(u+.04,side*.58*curl,w*.49,.76,w*.4);
      const tip=point(u+.12,side*curl,.2,.29,w*height);
      strands.push([root,crest],[crest,tip]);
    }
    fireSurface(c,strands,time);
  }

  function sword(c, x, y, dx, dy, charge, heat, time, small = false, fracture = 0, reducedFx = false) {
    if (charge <= 0) return;
    const len = Math.hypot(dx,dy), size = small ? .4 : 1;
    if (!len) return;
    const end = steelLength * charge;
    const width = size * (.94 + .06 * Math.sin(time * .12)) * (small ? 1.16 : 1);
    const lit = smooth(end/8);
    if (!reducedFx) bladeFire(c,x,y,dx,dy,time,(small ? .76 : 1)*heat*lit,small);
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan2(dy,dx));
    c.scale(len/end,width);
    const facet = (color, ...v) => {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(v[0],v[1]);
      for (let i=2; i<v.length; i+=2) c.lineTo(v[i],v[i+1]);
      c.closePath();
      c.fill();
    };
    const iron = '#321626', gold = '#ffb132', edge = '#fffabe';
    const wave = Math.sin(time*.22);
    c.globalAlpha *= .45+.55*lit;
    glow(c,end*.54,0,12+end*.27,'#ff5411',.14+.16*heat);
    if (end>6) {
      const span=end-6, w=5.1*smooth(span/14), bevel=end-Math.min(15,span*.54);
      const root=6+Math.min(span*.17,6);
      // The upper bevel catches light. The opposite edge keeps a dark rim
      // so a white-hot sweep never erases the weapon in the foreground.
      facet(iron, 3,0,root,-w,bevel,-.64*w,end,0,bevel,.64*w,root,w);
      facet('#ff4c17', 4,0,root,-w*.77,bevel,-w*.45,end-.6,0,bevel,w*.45,root,w*.77);
      facet(gold, 6,0,root,-w*.57,bevel,-w*.36,end-.9,0,bevel,w*.23,root,w*.46);
      facet('#fffde0', 6,0,root,-w*.48,bevel,-w*.3,end-.9,0,bevel,0,root,w*.11);
      facet('#b62618', 6,0,root,-w*.14,bevel,0,root,w*.38);
      facet('#fff2a0',root,w*.51,bevel,w*.3,end-.8,0,bevel,w*.41);
      if (!small) {
        // Three incandescent scales mark the pieces that will lift off.
        for (const [i,pos] of [14,34,54].entries()) {
          const k=smooth((end-pos)/6), flare=4*k*(.87+.13*Math.sin(i*1.4+time*.2));
          if (!k) continue;
          const h=1.36*k;
          facet('#ff8f21',pos-flare,0,pos,-h,pos+flare,0,pos,h);
          facet(edge,pos-flare*.7,0,pos,-h*.76,pos+flare*.7,0,pos,h*.76);
          if (fracture>0) {
            glow(c,pos,0,12,'#ff7916',fracture);
            spark(c,pos,0,6*fracture,.6+i);
          }
        }
        // Longitudinal gleam travels through the hot metal toward the tip.
        const gx=9+(end-10)*(.5+.5*Math.sin(time*.12));
        blade(c,Math.max(6,gx-10),-1.3,Math.min(gx+8,end),-.7,-.5,1.1*lit,'#fffef5');
        if (charge<1) {
          glow(c,end,0,11,'#ff8218',.7);
          for (const side of [-1,1]) {
            blade(c,end+2,0,end-11+3*side*wave,side*(6+wave),side*4,2.1,'#ff8c24');
            blade(c,end,0,end-5,side*4,side*2,1.2,edge);
          }
        }
      }
      if (heat>.5) {
        if (!small) glow(c,end,0,8,'#ff9624',heat*.56);
        spark(c,end-1,0,(small?5:5.7+wave)*heat,.35);
      }
    }
    // Wrapped dark grip, hooked crossguard and a firestone at the socket.
    c.save();
    c.scale(.55+.45*lit,lit);
    facet(iron, -14,0,-10,-3.8,-7,-2.2,5,-2.2,5,2.2,-7,2.2,-10,3.8);
    facet('#9e3519', -10,-1.3,4,-1.3,4,1.3,-10,1.3);
    for (const k of [-8,-5,-2]) facet(gold,k,-1.4,k+1,-1.4,k+2,1.4,k+1,1.4);
    facet(gold,-12.7,0,-10,-2.2,-8,0,-10,2.2);
    for (const s of [-1,1]) {
      facet(iron,0,0,4,6*s,11,10.6*s,10,6.5*s,7,3*s,13,0);
      facet('#de4c16',1,0,5,5.4*s,9.6,8.8*s,8,5.4*s,6,3*s,10,0);
      facet(gold,1,0,5,5.4*s,9.6,8.8*s,5.9,4.3*s,5,1*s);
      facet(edge,4,3.3*s,5.2,5.3*s,9,8.4*s,5.9,4.8*s);
    }
    facet(iron,1,0,5,-3.8,11,0,5,3.8);
    facet(gold,2,0,5,-2.9,9.5,0,5,2.9);
    facet('#e4380c',3.6,0,5.5,-1.8,8.5,0,5.5,1.8);
    facet(edge,4,0,5.4,-.9,7,0,5.4,.9);
    c.restore();
    c.restore();
  }

  // [tick, angle in the cutting plane, pelvis, pitch/roll/yaws, right
  // wrist, off-hand, trailing foot, planted foot]. The hips turn before
  // the shoulders, the edge lags behind the accelerating wrist.
  const blazeKeys = [
    [ 0,165, [0,0,17],   [.03,0,0,0],          [8,3,16],  [-8,3,16],  [5,4,1],  [-5,-4,1]],
    [ 8,156, [0,-1,15],  [.19,.06,.35,.2],     [10,-5,19],[-5,10,21], [6,0,2],  [-5,1,1]],
    [17,148, [1,-2,14],  [.23,.12,.72,.42],    [11,-12,23],[-6,13,24],[7,-7,1], [-6,6,2]],
    [26,161, [1,-3,14],  [.17,.12,.95,.5],     [9,-16,25],[-3,14,24], [7,-9,1], [-6,10,1]],
    [31,170, [1,-4,12],  [.23,.13,1.15,.56],   [7,-18,24],[-2,13,22], [7,-9,1], [-6,10,1]],
    [34,171, [1,-3,12],  [.24,.11,1.14,.28],   [8,-17,24],[-4,14,22], [7,-9,1], [-6,10,1]],
    [37,134, [0,0,13],   [.22,.08,.68,-.02],   [14,-7,25],[-9,11,22], [7,-9,1], [-6,12,2]],
    [39, 80, [0,3,14],   [.18,.03,.12,-.28],   [16,9,25], [-12,5,21], [7,-9,2], [-6,13,1]],
    [42, 29, [0,5,14],   [.26,0,-.41,-.47],    [6,24,22],[-12,-3,22],[7,-9,3], [-6,13,1]],
    [44,  7, [0,6,14],   [.29,-.04,-.62,-.53], [3,27,22], [-11,-6,23],[7,-9,3], [-6,13,1]],
    [46,  1, [0,6,14],   [.31,-.04,-.69,-.55], [1,28,21], [-11,-6,23],[7,-9,3], [-6,13,1]],
    [50,-38, [0,6,13],   [.36,-.09,-1,-.63],   [-6,23,22],[-9,-9,24], [7,-9,3], [-6,13,1]],
    [56,-71, [-1,5,13],  [.36,-.13,-1.23,-.67],[-11,17,22],[-6,-10,24],[7,-9,2],[-6,13,1]],
    [60,-78, [-1,4,13],  [.33,-.14,-1.26,-.65],[-12,15,22],[-6,-10,24],[7,-8,2],[-6,12,1]],
    [64,-74, [-1,4,13],  [.29,-.12,-1.19,-.57],[-11,16,22],[-8,-9,23],[7,-8,2],[-6,12,1]],
    [71,-68, [0,3,14],   [.22,-.06,-.92,-.42], [-6,17,24],[-11,-6,21],[7,-8,1], [-6,11,1]],
    [80,-50, [0,1,16],   [.03,.07,-.24,-.11],  [7,15,30], [-9,0,17],  [6,-5,1], [-6,9,1]],
    [88,-36, [0,0,16],   [.09,.05,.08,.03],    [9,7,19],  [-8,3,17],  [5,2,2],  [-5,1,1]],
    [96,  0, [0,0,17],   [.03,0,0,0],          [8,3,16],  [-8,3,16],  [5,4,1],  [-5,-4,1]]
  ];
  const blazeReturn = [
    [ 0,159, [0,0,17],   [.03,0,0,0],         [8,3,16],   [-8,3,16],  [5,4,1],  [-5,-4,1]],
    [ 7,154, [0,-1,15],  [.26,.06,.39,.24],   [10,-7,21], [-5,11,23], [6,0,2],  [-5,1,1]],
    [15,139, [0,-2,14],  [.12,.09,.82,.5],    [11,-14,29],[-3,14,25], [7,-7,1], [-6,7,2]],
    [22,126, [1,-3,15],  [-.03,.1,1.02,.58],  [9,-15,36], [-3,14,26], [7,-9,1], [-6,11,1]],
    [27,120, [1,-4,16],  [-.14,.14,1.12,.5],  [7,-14,39], [-4,13,27], [7,-9,1], [-6,11,1]],
    [31,117, [1,-3,16],  [-.15,.13,.98,.27],  [7,-11,40], [-6,12,27], [7,-9,1], [-6,11,1]],
    [33, 93, [0,0,17],   [-.05,.06,.46,-.01], [7,1,44],   [-9,10,26], [7,-9,2], [-6,13,2]],
    [35, 61, [0,3,16],   [.09,.02,.05,-.23],  [8,15,39],  [-12,6,23], [7,-9,2], [-6,14,1]],
    [38, 20, [0,6,15],   [.31,-.02,-.4,-.43], [4,26,24],  [-13,-2,21],[7,-9,3], [-6,14,1]],
    [40,  6, [0,7,14],   [.42,-.04,-.62,-.49],[3,28,22],  [-12,-4,21],[7,-9,3], [-6,14,1]],
    [42,  3, [0,7,13],   [.49,-.06,-.77,-.51],[2,29,21],  [-11,-5,22],[7,-9,3], [-6,14,1]],
    [48,-24, [0,7,11],   [.64,-.09,-.96,-.56],[3,27,15],  [-10,-7,25],[7,-9,3], [-6,14,1]],
    [54,-47, [0,7,10],   [.79,-.1,-1.1,-.58], [1,22,11],  [-8,-8,26], [7,-9,3], [-6,14,1]],
    [57,-49, [0,7,9.5],  [.85,-.1,-1.15,-.6], [0,21,10],  [-8,-8,26], [7,-9,3], [-6,14,1]],
    [64,-44, [0,5,12],   [.56,-.1,-.91,-.48], [2,19,13],  [-10,-6,23],[7,-8,2], [-6,12,1]],
    [71,-26, [0,1,15],   [.22,.05,-.31,-.14], [8,11,20],  [-9,0,19],  [6,-4,2], [-6,8,1]],
    [78,  0, [0,0,17],   [.03,0,0,0],         [8,3,16],   [-8,3,16],  [5,4,1],  [-5,-4,1]]
  ];
  // The loaded arm comes out to meet the first spiral. Both hands close
  // beneath it, the legs extend, then both palms accelerate toward the road.
  const wheelKeys = [
    [  0,0,[0,0,17],   [.03,0,0,0],           [8,3,16],   [-8,3,16],  [5,4,1],   [-5,-4,1]],
    [  5,0,[0,0,15],   [.22,.06,-.12,.07],    [11,12,19], [-11,5,16], [6,1,2],   [-5,-1,1]],
    [ 12,0,[0,2,13],   [.34,.07,-.39,-.12],   [11,20,19], [-13,3,17], [7,-6,1],  [-6,7,2]],
    [ 20,0,[0,1,12],   [.37,.09,-.32,-.21],   [9,21,19],  [-9,12,15], [7,-9,1],  [-6,11,1]],
    [ 28,0,[0,0,10],   [.41,.06,-.14,-.17],   [8,19,18],  [-8,16,17], [7,-10,1], [-6,12,1]],
    [ 34,0,[0,0,11],   [.28,.04,-.08,-.07],   [8,19,23],  [-9,17,21], [7,-10,1], [-6,12,1]],
    [ 41,0,[0,-1,13],  [.08,.03,-.04,.05],    [9,15,29],  [-10,14,28],[7,-10,1], [-6,12,1]],
    [ 48,0,[0,-2,15],  [-.11,0,.09,.09],      [10,11,36], [-10,8,35], [7,-10,1], [-6,12,1]],
    [ 55,0,[0,-3,16],  [-.16,0,.09,.07],      [9,7,39],   [-9,4,40],  [7,-10,1], [-6,12,1]],
    [ 62,0,[0,-2,18],  [-.11,0,.08,.12],      [9,6,43],   [-9,1,44],  [7,-9,1],  [-6,11,1]],
    [ 64,0,[0,-2,18],  [-.14,0,.12,.11],      [9,6,44],   [-9,0,44],  [7,-9,1],  [-6,11,1]],
    [ 68,0,[0,0,17],   [-.16,.04,.18,-.12],   [9,9,43],   [-8,4,43],  [7,-9,1],  [-6,13,3]],
    [ 73,0,[0,4,16],   [.14,.04,-.22,-.29],   [7,19,39],  [-8,16,36], [7,-9,3],  [-6,15,1]],
    [ 78,0,[0,7,13],   [.57,.01,-.43,-.36],   [7,29,24],  [-8,24,22], [7,-9,4],  [-6,15,1]],
    [ 82,0,[0,8,10],   [.92,-.04,-.48,-.32],  [7,29,11],  [-9,24,10], [7,-9,4],  [-6,15,1]],
    [ 84,0,[0,8,8],    [1.08,-.06,-.56,-.34], [6,27,5],   [-9,22,5],  [7,-9,4],  [-6,15,1]],
    [ 88,0,[0,8,7],    [1.22,-.09,-.61,-.43], [6,26,3],   [-9,20,3],  [7,-9,3],  [-6,15,1]],
    [ 96,0,[0,7,9],    [.93,-.09,-.62,-.42],  [7,24,5],   [-9,18,6],  [7,-9,3],  [-6,15,1]],
    [111,0,[0,3,13],   [.4,.04,-.31,-.26],    [9,17,15],  [-10,6,15], [6,-6,1],  [-6,11,1]],
    [121,0,[0,1,16],   [.13,.04,-.14,-.02],   [10,9,18],  [-8,4,18],  [6,-2,2],  [-6,7,1]],
    [132,0,[0,0,17],   [.03,0,0,0],           [8,3,16],   [-8,3,16],  [5,4,1],   [-5,-4,1]]
  ];

  // Cubic Hermite interpolation with monotone slopes. Contact can lie between
  // keys without the stop-start pulse of independently eased short intervals.
  function actionFrame(keys,t,airborne) {
    let i=1;
    while (i<keys.length-1 && t>keys[i][0]) i++;
    const a=keys[Math.max(0,i-2)], b=keys[i-1], d=keys[i], e=keys[Math.min(i+1,keys.length-1)];
    const span=d[0]-b[0], u=unit((t-b[0])/span), blend=smooth(u);
    const slope=(x,y)=>x*y>0 ? 2*x*y/(x+y) : 0;
    const mix=(w,x,y,z)=>{
      const v=(y-x)/span;
      const l=slope((x-w)/(b[0]-a[0]||1),v), r=slope(v,(z-y)/(e[0]-d[0]||1));
      return lerp(x,y,blend)+span*u*(1-u)*((1-u)*l-u*r);
    };
    const angle=mix(a[1],b[1],d[1],e[1]);
    const begin=keys.at(-2)[0], end=keys.at(-1)[0];
    const weight=smooth(t/5)*(1-smooth((t-begin)/(end-begin)));
    const pose=q=>{
      for (const [part,k] of [[2,0],[3,3],[4,9],[5,12],[6,15],[7,18]]) {
        if (part>=6 && airborne) continue;
        for (let j=0;j<b[part].length;j++) {
          q[k+j]=lerp(q[k+j],mix(a[part][j],b[part][j],d[part][j],e[part][j]),weight);
        }
      }
    };
    return {angle,pose};
  }

  // Reconstruct heat from the current world tick. Only reusable work buffers
  // persist, so a seek, hit stop or a second render of a tick is deterministic.
  function heatCanvas(c,w,h) {
    const surface = c.canvas?.ownerDocument?.createElement('canvas');
    if (surface) {
      surface.width=w; surface.height=h;
      return surface;
    }
    return globalThis.OffscreenCanvas && new OffscreenCanvas(w,h);
  }

  // Small, periodic value noise and cell ridges. The coarse field bends the
  // gas, the finer ridges cut holes into both sides of each streak.
  let eddies, ridges, heatPixels;
  const lightMasks=new Map();
  function bakeFireNoise() {
    eddies=new Float32Array(128*128);
    ridges=new Float32Array(128*128);
    const value=(x,y,n) => emberNoise((x&15)+16*(y&15)+n*271);
    for (let j=0;j<128;j++) for (let i=0;i<128;i++) {
      const x=i/8, y=j/8, a=x|0, b=y|0, u=smooth(x-a), v=smooth(y-b);
      eddies[j*128+i]=lerp(lerp(value(a,b,0),value(a+1,b,0),u),
        lerp(value(a,b+1,0),value(a+1,b+1,0),u),v)-.5;
      let near=9, next=9;
      for (let l=b-1;l<=b+1;l++) for (let k=a-1;k<=a+1;k++) {
        const d=(x-k-.1-.8*value(k,l,1))**2+(y-l-.1-.8*value(k,l,2))**2;
        if (d<near) { next=near; near=d; }
        else if (d<next) next=d;
      }
      ridges[j*128+i]=1-smooth((Math.sqrt(next)-Math.sqrt(near))*2.8);
    }
  }
  function curlAt(field,x,y) {
    const i=Math.floor(x), j=Math.floor(y), a=i&127, b=(i+1)&127;
    const l=(j&127)*128, r=((j+1)&127)*128;
    return lerp(lerp(field[l+a],field[l+b],x-i),lerp(field[r+a],field[r+b],x-i),y-j);
  }

  // Straight alpha retains the dark, translucent folds. Only hot crests add
  // light outside their silhouette. All dimensions here are street pixels.
  const fireRamp=(()=>{
    const stops=[[0,53,22,29,0],[24,90,26,22,76],[53,184,41,12,177],
      [89,247,67,10,225],[126,255,120,16,247],[164,255,183,37,252],
      [201,255,223,105,255],[226,255,243,179,255],[255,255,254,236,255]];
    const ramp=new Uint8ClampedArray(256*4);
    let j=1;
    for (let i=0;i<256;i++) {
      if (i>stops[j][0]) j++;
      const a=stops[j-1], b=stops[j];
      for (let k=0;k<4;k++) ramp[4*i+k]=lerp(a[k+1],b[k+1],(i-a[0])/(b[0]-a[0]));
    }
    return new Uint32Array(ramp.buffer);
  })();

  // A strand has a screen position, half-width, temperature and distance
  // along the flow at both ends. Rasterize only the live area of each one.
  function fireSurface(c,strands,time,slices) {
    if (!strands.length) return;
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
    for (const [a,b] of strands) for (const p of [a,b]) {
      x0=Math.min(x0,p.x-p.r); x1=Math.max(x1,p.x+p.r);
      y0=Math.min(y0,p.y-p.r); y1=Math.max(y1,p.y+p.r);
    }
    x0=Math.floor(x0-1); y0=Math.floor(y0-1);
    const size=c.canvas?.width>=Stage.width*1.5 ? 2 : 1;
    const w=(Math.ceil(x1+1)-x0)*size,h=(Math.ceil(y1+1)-y0)*size;
    if (!heatPixels || heatPixels.canvas.width<w || heatPixels.canvas.height<h) {
      const canvas=heatCanvas(c,Math.max(w,256*size),Math.max(h,224*size));
      if (!canvas) return;
      const ctx=canvas.getContext('2d'), img=ctx.createImageData(canvas.width,canvas.height);
      const cells=canvas.width*canvas.height;
      heatPixels={canvas,ctx,img,colors:new Uint32Array(img.data.buffer),
        heat:new Uint8Array(cells),sweep:new Uint8Array(cells),layer:new Uint8Array(cells)};
    }
    if (!eddies) bakeFireNoise();
    const {canvas,ctx,img,colors,layer}=heatPixels, stride=canvas.width;
    const heat=slices ? heatPixels.sweep : heatPixels.heat;
    heat.fill(0,0,h*stride);
    for (const [a,b,id] of strands) {
      if (Math.max(a.r,b.r)<.05 || Math.max(a.heat,b.heat)<=0) continue;
      const ax=a.x-x0, ay=a.y-y0, bx=b.x-x0, by=b.y-y0;
      const dx=bx-ax, dy=by-ay, len2=dx*dx+dy*dy;
      if (len2<.001) continue;
      const invLen=1/Math.sqrt(len2);
      const left=Math.floor(size*Math.min(ax-a.r,bx-b.r)), right=Math.ceil(size*Math.max(ax+a.r,bx+b.r));
      const top=Math.floor(size*Math.min(ay-a.r,by-b.r)), bottom=Math.ceil(size*Math.max(ay+a.r,by+b.r));
      // A narrow ribbon can cross several actors. Restrict each later canvas
      // upload to its covered rows and columns, while resolving heat globally.
      if (slices) {
        const bounds=slices[id].bounds ??= {l:w,t:h,r:0,b:0};
        bounds.l=Math.min(bounds.l,left); bounds.r=Math.max(bounds.r,right);
        bounds.t=Math.min(bounds.t,top); bounds.b=Math.max(bounds.b,bottom);
      }
      for (let j=top;j<bottom;j++) {
        const y=(j+.5)/size-ay;
        for (let i=left;i<right;i++) {
          const x=(i+.5)/size-ax, t=(x*dx+y*dy)/len2;
          // Short overlap closes joins around the curved blade. Round caps
          // are only used at turns, and taper along with the strand.
          const over=(t-unit(t))/invLen;
          if (Math.abs(over)>4) continue;
          const k=unit(t), width=lerp(a.r,b.r,k);
          if (width<.05 || (x-k*dx)**2+(y-k*dy)**2>width*width) continue;
          const along=lerp(a.s,b.s,k)+over;
          const side=(y*dx-x*dy)*invLen/width;
          const u=along*.38-time*.51, v=side*9-time*.16;
          const curl=curlAt(eddies,u,v);
          const swirl=curlAt(eddies,u*2.18+time*.17,v*1.72+curl*7);
          const filaments=curlAt(ridges,u*1.36+curl*5,v*2.42+swirl*5);
          const warp=side+.42*curl+.19*swirl+.12;
          const d=Math.sqrt(warp*warp+(over/width)**2);
          const density=1.04-d*1.45+.60*curl+.36*swirl+.28*(filaments-.5);
          const index=j*stride+i;
          const value=254*lerp(a.heat,b.heat,k)*density;
          if (value>heat[index]) {
            heat[index]=Math.min(255,value);
            if (slices) layer[index]=id;
          }
        }
      }
    }
    // Resolve overlaps before splitting the sweep around the scene bodies.
    // A pixel belongs to a single depth layer, avoiding transverse seams.
    function paint(to,id,{l,t,r,b}) {
      const width=r-l,height=b-t;
      if (width<=0 || height<=0) return;
      for (let j=t;j<b;j++) for (let k=j*stride+l;k<j*stride+r;k++)
        colors[k]=!slices || layer[k]===id ? fireRamp[heat[k]] : 0;
      // A smoothed offscreen hand or sword may sample one texel past the
      // source rectangle. Clear that texel so a larger flame from a prior
      // frame cannot leak through after seeking or switching detail.
      const rightPad=to.imageSmoothingEnabled && !slices && r<stride ? 1 : 0;
      const bottomPad=to.imageSmoothingEnabled && !slices && b<canvas.height ? 1 : 0;
      if (rightPad) for (let j=t;j<b;j++) colors[j*stride+r]=0;
      if (bottomPad) colors.fill(0,b*stride+l,b*stride+r+rightPad);
      ctx.putImageData(img,0,0,l,t,width+rightPad,height+bottomPad);
      to.drawImage(canvas,l,t,width,height,x0+l/size,y0+t/size,width/size,height/size);
    }
    if (slices) {
      for (const slice of slices) if (slice.bounds) slice.paint=ctx=>paint(ctx,slice.id,slice.bounds);
    } else paint(c,0,{l:0,t:0,r:w,b:h});
  }

  // Keep the brightest reflection beneath its actual source. Narrow flecks
  // catch the transverse grain of the asphalt as the sweep passes low.
  function fireLight(c,lights,p,energy,radius) {
    if (energy<=.01) return;
    const falloff=energy/(1+p.z*p.z/1800), spread=radius+p.z*.25;
    lights.push({x:p.x,y:p.y-p.z,depth:p.y,r:radius*1.25,energy});
    c.save();
    c.translate(p.x,p.y);
    c.scale(1,.48);
    glow(c,0,0,spread,'#ff5814',.63*falloff);
    glow(c,0,0,radius*.46,'#ffac3b',.48*falloff);
    c.restore();
    if (falloff<.07) return;
    c.save();
    c.globalCompositeOperation='lighter';
    c.fillStyle='#ff9d42';
    for (let i=-6;i<=6;i++) {
      const y=Math.round(p.y)+i;
      const x=Math.round(p.x/8)*8+Math.round(12*emberNoise(y)-6);
      c.globalAlpha=falloff*(.08+.24*emberNoise(y+114))*(1-Math.abs(i)/7);
      c.fillRect(x-4,y,3+Math.floor(9*emberNoise(y+233)),1);
    }
    c.restore();
  }

  // Isolate the sprite before applying local light, so the tint follows the
  // painted silhouette and does not brighten empty space or actors behind it.
  function litActor(c,p,lights,draw) {
    // Approximate the small sprite's incident light by a weighted source.
    // Several adjacent hot knots must not wash its dark contour to orange.
    let energy=0,lx=0,ly=0,radius=0;
    for (const l of lights) {
      const distance=Math.hypot(l.x-p.x,l.depth-p.y,l.y-p.y+p.z+21);
      const k=l.energy*unit(1-distance/(l.r+32));
      energy+=k; lx+=k*l.x; ly+=k*l.y; radius+=k*l.r;
    }
    if (energy<.015) return draw(c);
    const size=c.canvas?.width>=Stage.width*1.5?2:1;
    const dummy=p.visualId==='city-target', w=dummy?76:224,h=dummy?84:224;
    const key=w*size;
    if (!lightMasks.has(key)) lightMasks.set(key,heatCanvas(c,w*size,h*size));
    const litSprite=lightMasks.get(key);
    if (!litSprite) return draw(c);
    const x=Math.floor(p.x)-w/2,y=Math.floor(p.y-p.z)-(dummy?60:139);
    const ctx=litSprite.getContext('2d');
    ctx.save();
    ctx.clearRect(0,0,litSprite.width,litSprite.height);
    ctx.setTransform(size,0,0,size,-x*size,-y*size);
    ctx.lineJoin=ctx.lineCap='round';
    draw(ctx);
    ctx.globalCompositeOperation='source-atop';
    lx/=energy; ly/=energy;
    const g=ctx.createRadialGradient(lx,ly,0,lx,ly,radius/energy);
    g.addColorStop(0,'#ffb75c'); g.addColorStop(.54,'#ff6b2488'); g.addColorStop(1,'#ff581600');
    ctx.globalAlpha=Math.min(.42,.50*energy);
    ctx.fillStyle=g;
    ctx.fillRect(x,y,w,h);
    ctx.restore();
    c.drawImage(litSprite,x,y,w,h);
  }

  // Work in ground coordinates until projection, including parabolic embers
  // and the small bounce at the ground. The darker cinders drift upward.
  function cinder(c,origin,age,seed,energy,smoke=false) {
    const u=age/(smoke?40:34);
    if (u<0 || u>=1) return;
    const z=emberNoise(seed), a=seed*2.4, h=emberNoise(seed+17);
    const speed=(.35+z*1.9)*energy*(smoke?.34:1), dist=speed*age*(1-.48*u);
    const vx=Math.cos(a),vy=Math.sin(a)*.52;
    const lift=smoke ? age*(.38+h*.67) : age*(.18+1.45*h-.059*age);
    let height=origin.z+lift;
    if (height<0) {
      const v=.18+1.45*h, impact=Math.sqrt(v*v+.236*origin.z);
      const bounce=age-(v+impact)/.118;
      height=Math.max(0,bounce*(impact*.27-.059*bounce));
    }
    const x=origin.x+vx*dist, y=origin.y+vy*dist-height;
    const size=(1-u)*(1.4+z*4)*energy;
    if (smoke) {
      const r=size*(.3+u*1.8);
      blade(c,x,y,x+vx*r,y-r*2,vx*r*1.5,r*1.45,'#341a274f');
      blade(c,x,y,x+.8*vx*r,y-r*.9,vx*r*.4,r*.47,'#87342687');
    } else {
      const color=u<.47 ? (z<.5?'#ffe394':'#fff9d2') : u<.76?'#ff9c28':'#ef5019';
      const dy=height===0?.1:vy*speed-.18-1.45*h+.118*age;
      const width=Math.min(1.7,size);
      blade(c,x,y,x-vx*size*1.44,y-dy*size*.82,.23,width,color);
      if (z>.7 && u<.6) glow(c,x,y,3.4,'#ff8116',.57*(1-u));
    }
  }

  // Shorten low, occluded fire along the same ground ray as the combat
  // test. High wisps can rise past the lid as the weapon goes overhead.
  function unblocked(p,q,props) {
    const dx=q.x-p.x,dy=q.y-p.y;
    let limit=1;
    for (const b of props) {
      const left=b.x-p.x,top=b.y-p.y;
      if ((!dx && (left>0||left+b.w<0)) || (!dy && (top>0||top+b.h<0))) continue;
      const x0=dx?left/dx:-Infinity, x1=dx?(left+b.w)/dx:Infinity;
      const y0=dy?top/dy:-Infinity, y1=dy?(top+b.h)/dy:Infinity;
      const near=Math.max(0,Math.min(x0,x1),Math.min(y0,y1));
      if (near<=Math.min(limit,Math.max(x0,x1),Math.max(y0,y1))) {
        const top=b.kind==='crate'?17:b.kind==='post'?16:12;
        limit=Math.min(limit,lerp(near,1,smooth((q.z-top)/18)));
      }
    }
    return {x:p.x+dx*limit,y:p.y+dy*limit,z:q.z};
  }

  function reflectedEdge(c,prop,lights) {
    const top=prop.kind==='crate'?17:prop.kind==='post'?16:12;
    const left=Math.round(prop.x), y=Math.round(prop.y)-top;
    const right=left+prop.w, bottom=y+top+prop.h;
    let power=0,x=0,depth=0;
    for (const l of lights) {
      const u=Math.max(left,Math.min(right,l.x)), v=Math.max(y,Math.min(bottom,l.depth));
      const energy=l.energy*unit(1-Math.hypot(l.x-u,l.depth-v,l.y-v)/l.r);
      if (energy>power) { x=u; depth=v; power=energy; }
    }
    if (power<.06) return;
    c.save();
    c.beginPath();
    c.rect(left,y,prop.w,bottom-y);
    c.clip();
    glow(c,x,depth,23,'#ff741b',.47*power);
    c.fillStyle='#ffb048';
    c.globalAlpha*=.61*power;
    if (x===left || x===right) c.fillRect(x===right ? x-1 : x,depth-6,1,13);
    else c.fillRect(x-7,y,15,1);
    c.restore();
  }

  function flamePoint(p,r,heat,s) {
    return {x:p.x,y:p.y-p.z,r,heat,s};
  }

  // Emit a tapered cubic, carrying heat and flow continuously around a fold.
  function fireCurl(strands,a,b,c,d,id) {
    let last=a;
    for (let i=1;i<=6;i++) {
      const u=i/6,v=1-u,aa=v*v*v,bb=3*u*v*v,cc=3*v*u*u,dd=u*u*u;
      const next={x:a.x*aa+b.x*bb+c.x*cc+d.x*dd,y:a.y*aa+b.y*bb+c.y*cc+d.y*dd,
        r:a.r*aa+b.r*bb+c.r*cc+d.r*dd,heat:a.heat*aa+b.heat*bb+c.heat*cc+d.heat*dd,
        s:lerp(a.s,d.s,u)};
      strands.push([last,next,id]);
      last=next;
    }
  }

  function slashFire(c,rows,lights,s,p,a) {
    const t=a.age, second=a.blazeStage===2, reduced=s.reducedFx;
    const start=second?32:36, end=second?54:58, elapsed=t-start;
    const {hand,tip,charge,rig}=blazeBlade(p,a,t,s.tick,reduced);
    s.grip=rig;
    swordRows(c,rows,s.grip,hand);
    const props=s.map?.props || [];
    const onBlade=(u,left=hand,right=tip)=>({
      x:lerp(left.x,right.x,u),y:lerp(left.y,right.y,u),z:lerp(left.z,right.z,u)
    });
    if (charge>.01) fireLight(c,lights,unblocked(p,onBlade(.48),props),(reduced?.26:.58)*charge,48);
    if (elapsed<0) {
      // Loose pinpoints coalesce into the moving gripping hand.
      const gather=unit(t/(second?22:26));
      if (gather<1) rows.push({depth:hand.y,draw(ctx) {
        for (let i=0;i<(reduced?7:15);i++) {
          const k=(gather*1.8+emberNoise(i+6))%1;
          const r=(1-k)*(19+13*emberNoise(i)), theta=i*2.4+k*.52;
          const x=Math.cos(theta),y=Math.sin(theta);
          const width=6*Math.sin(k*Math.PI)*Math.sin(gather*Math.PI);
          const xx=hand.x+x*r, yy=hand.y-hand.z+y*r;
          blade(ctx,xx+x*width,yy+y*width,xx,yy,width*.13,width*.28,i%3?'#ff9b27':'#fff6b9');
        }
      }});
      return;
    }
    if (t>end+40) return;
    // Each bucket sits between two consecutive stage objects. A single stroke
    // may trail behind the wielder, cross the target and pass in front again.
    const barriers=rows.map(row=>row.depth).sort((l,r)=>l-r);
    const groups=new Map(), strands=[], soot=[], light=[];
    function group(depth) {
      const index=barriers.findIndex(d=>d>=depth);
      if (groups.has(index)) return groups.get(index);
      const sparks=[], row={id:groups.size,sparks};
      groups.set(index,row);
      rows.push({depth:depth-.001,draw(ctx) {
        row.paint?.(ctx);
        for (const args of sparks) cinder(ctx,...args);
      }});
      return row;
    }

    // Trace the solved weapon in world space. Gas leaving the blade coasts
    // outward, rises, and tears away faster at the colder, trailing edge.
    const samples=[];
    let total=0;
    const tail=smooth((t-end)/(reduced?13:21));
    for (let i=0;i<=Math.min(end-start,elapsed);i++) {
      const age=elapsed-i;
      const sample=age ? blazeBlade(p,a,start+i,s.tick-age) : {hand,tip};
      const escape=1-Math.exp(-age*.065);
      const reach=onBlade(.94+.065*escape,sample.hand,sample.tip);
      const lift=(second?.12:.04)*age+(second?.014:.008)*age*age;
      // Resolve a low edge at emission. Buoyancy may lift the plume later
      // but must not carry its root through an intervening crate.
      const pos=unblocked(p,{x:reach.x+(reach.x-p.x)*.075*escape,
        y:reach.y+(reach.y-p.y)*.075*escape,z:Math.max(1,reach.z)},props);
      pos.z+=lift;
      const prev=samples.at(-1)?.pos;
      if (prev) total+=Math.hypot(pos.x-prev.x,pos.y-pos.z-prev.y+prev.z);
      samples.push({pos,age,s:total,source:sample.tip});
    }
    let last=null;
    for (const [i,sample] of samples.entries()) {
      const {pos,age,s,source}=sample;
      const u=s/Math.max(1,total), q=1-smooth((age-4)/24);
      const strength=smooth(i/6)*(1-tail)*(1-smooth((age-18)/14));
      const rise=smooth((age+.2)/4);
      const crest=.18+.65*q+.19*smooth((u-.18)/.60);
      const tear=.56+.44*smooth(.65+Math.sin(s*.16+t*.17)+q);
      const energy=crest*strength*tear*(second?1.06:.98);
      const width=(second?12.8:9.2)*(reduced?.55:1)*(1+.18*Math.sin(s*.072-t*.10)+.43*tail);
      const r=(.32+width*rise)*Math.sqrt(strength);
      const point=flamePoint(pos,r,energy,s);
      const before=samples[Math.max(0,i-1)].pos, after=samples[Math.min(i+1,samples.length-1)].pos;
      const dx=after.x-before.x,dy=after.y-after.z-before.y+before.z;
      const length=Math.hypot(dx,dy)||1, tx=dx/length, ty=dy/length;
      const sign=(pos.y-pos.z-p.y+p.z+19)*tx-(pos.x-p.x)*ty>0?1:-1;
      const nx=-ty*sign,ny=tx*sign;
      const side=r*(.83+.16*Math.sin(.055*s-.12*t));
      const inner={x:point.x-nx*side,y:point.y-ny*side,r:r*.28,
        heat:energy*(.45+.43*Math.sin(.076*s-.13*t)),s:s+71};
      const bucket=group(last ? (pos.y+last.depth)*.5 : pos.y);
      if (last && (r>0 || last.point.r>0)) {
        strands.push([last.point,point,bucket.id],[last.inner,inner,bucket.id]);
        if (!reduced && i%4===2) light.push([pos,energy*.36]);
        if (!reduced && i%6===3) fireLight(c,lights,pos,energy*.60,48);
      }
      last={point,inner,depth:pos.y};

      // Fluid hooks travel against the tangent, clearing a channel between
      // the peeled-off tongue and the inner stream. Vary both scale and age.
      if (!reduced && [4,7,10,12,15,17,19,21].includes(i) && age>=2 && age<34) {
        const k=emberNoise(i+37), turn=i===11 || i===21 ? -.87 : 1;
        const phase=(age-2)/32, size=Math.sin(phase*Math.PI)**.74;
        const drift=(19+18*emberNoise(i+9))*size*(second?1.14:.83);
        const radial=(13+15*k)*size*turn*(second?1:.61), bend=drift*Math.sin(t*.17+i)*.38;
        const force=size*(.66+k*.31)*(1-.64*tail);
        const curl=(back,out,lift,width,heat,distance)=>({
          x:point.x-tx*back+nx*out,y:Math.min(pos.y,point.y-ty*back+ny*out-lift),
          r:width*size,heat:force*heat,s:i*37+distance
        });
        const root=curl(-drift*.12,radial*.04,0,3,.66,0);
        const body=curl(drift*.13,radial*1.31,age*.07,10+10*k,1.08,drift*.5);
        const lip=curl(drift+bend,radial*.17,age*.43,8+3*k,.92,drift);
        const tip=curl(drift*1.11,radial*1.03,age*.56,.12,.05,drift*1.45);
        fireCurl(strands,root,body,lip,tip,bucket.id);
        soot.push([lip.x-tx*6,lip.y-4,10+10*k,size*.96],
          [lip.x-tx*12+nx*6,lip.y-9,7+7*k,size*.80]);
        if (second || k>.45) {
          const fleck=curl(drift+6,radial*1.15,age*.27,3.3,.97,drift);
          const end=curl(drift+11,radial*1.31,age*.53,.6,.08,drift+10);
          strands.push([fleck,end,bucket.id]);
        }
      }
      if (!reduced && age<40 && i>=3) {
        const detach=unblocked(p,source,props);
        const sparks=group(detach.y).sparks;
        sparks.push([detach,age,i+71,1.48]);
        if (i%2===1) sparks.push([detach,age-2,i+35,second?2.1:1.73]);
        if (i%3===1) sparks.push([detach,age-5,i+87,1.7,true]);
      }
    }
    fireSurface(c,strands,t,[...groups.values()]);
    if (light.length || soot.length) rows.push({depth:Math.min(...samples.map(q=>q.pos.y))-.01,draw(ctx) {
      for (const [x,y,r,k] of soot) {
        const haze=ctx.createRadialGradient(x,y+r*.33,0,x,y,r);
        haze.addColorStop(0,'#832c18b5'); haze.addColorStop(.57,'#301828ad');
        haze.addColorStop(1,'#24142100');
        ctx.save();
        ctx.globalAlpha*=k;
        ctx.fillStyle=haze;
        ctx.fillRect(x-r,y-r,2*r,2*r);
        ctx.restore();
      }
      for (const [p,k] of light) glow(ctx,p.x,p.y-p.z,28,'#ff6b19',k);
    }});

  }

  // Fire clings to the barrel and shoulders. Keep the target's central
  // marking readable between the taller back flames and short front licks.
  function burning(c,p,t,front) {
    const stack=p.burn.stacks, columns=[];
    const seed=Number(p.id.split('-').at(-1))||0;
    const n=front?3+stack:4+stack;
    for (let i=0;i<n;i++) {
      const phase=seed*37+i*17+(front?31:0), group=42+Math.floor(21*emberNoise(i+17));
      const u=((t+phase)%group)/group, life=Math.sin(u*Math.PI);
      const wave=emberNoise(i+seed+Math.floor((t+phase)/group));
      const side=i%2?1:-1, offset=side*(front?6+6*wave:4+8*wave);
      const x=p.x+offset+(p.dx||0)*.26*p.flash, y=p.y-p.z-(front?6:14)-3*wave-7*u;
      const size=(front?10:22)*(stack*.26+.54)*(.83+.61*wave)*life;
      const lean=side*size*(.07+.29*Math.sin(t*.098+phase));
      const r=(3.7+stack*.81+2*wave)*life,s=phase*4;
      const base={x,y,r,heat:life*(.80+.15*wave),s};
      const middle={x:x-lean*.48,y:y-size*.48,r:r*1.26,heat:.78*life,s:s+size*.48};
      const tip={x:x+lean,y:y-size,r:.2,heat:.05,s:s+size};
      columns.push([base,middle],[middle,tip]);
      if (front) {
        const rise=((t+phase)%51)/51;
        const px=x+side*rise*7, py=p.y-p.z-15-39*rise;
        blade(c,px,py,px+side,py-4*(1-rise),.42,1.4*(1-rise),'#ffc548');
      } else if (!(i%2)) cinder(c,{x,y:p.y,z:p.z+26},(t+phase)%40,i+22,1,true);
    }
    fireSurface(c,columns,t);
  }

  function fireHit(c,f,reduced) {
    const burst=f.type==='detonateHit', cut=f.type==='blazeHit';
    const power=burst?1.53:cut?.93:.74;
    const n=reduced ? 4 : burst?32:cut?19:11;
    const t=f.age, cool=1-smooth(t/14);
    const x=f.x,y=f.y-f.z;
    if (burst && t<37 && !reduced) {
      const jets=[],u=t/37;
      for (let i=0;i<9;i++) {
        const v=emberNoise(i+211), d=(i%2?1:-1)*(.12+.88*v);
        const grow=ease((t+4)/18), h=(15+29*emberNoise(i+258))*grow;
        const r=(6+7*v)*(1-u), bright=(1-u*u)*(.87+.18*v);
        const root={x:x+d*11,y:y+17-h*u,r,heat:bright,s:i*23};
        const body={x:x+d*30*grow,y:y+13-h*(.43+u),r:r*.85,heat:bright*.74,s:i*23+h*.48};
        const tip={x:x+d*36*grow,y:y-h*(1+u),r:0,heat:0,s:i*23+h};
        jets.push([root,body],[body,tip]);
      }
      fireSurface(c,jets,t);
    }
    if (cool>0 && !burst) {
      glow(c,x,y,23*power,'#ff8216',cool*.42);
      const a=Math.atan2(f.dy*.55+(f.slash===1?.03:.69),f.dx||.1);
      const dx=19*power*cool*Math.cos(a),dy=19*power*cool*Math.sin(a);
      blade(c,x-dx,y-dy,x+dx,y+dy,1,3.7*cool,'#fff3b3');
      glow(c,x,y,9*power,'#ffcb62',cool*.64);
    }
    for (let i=0;i<n;i++) cinder(c,f,t,i+f.slot*19+21,power,i%8===4);
  }

  function polygon(c,vertices,color) {
    if (!vertices.length) return;
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(vertices[0].x,vertices[0].y);
    for (let j=1;j<vertices.length;j++) c.lineTo(vertices[j].x,vertices[j].y);
    c.closePath();
    c.fill();
  }

  // A scorched groove has a chipped dark lip and a much shorter molten core.
  // Lay both down before depth sorting the actors and rising fragments.
  function fissure(c,origin,tip,width,seed,heat) {
    const dx=tip.x-origin.x,dy=tip.y-origin.y,len=Math.hypot(dx,dy);
    if (len<.1) return;
    const nx=-dy/len,ny=dx/len, n=Math.max(3,Math.round(len/5));
    let x=origin.x,y=origin.y;
    for (let i=1;i<=n;i++) {
      const u=i/n, noise=emberNoise(seed+i*17);
      const deviation=(noise-.5)*width*.9*Math.sin(Math.PI*u);
      const px=origin.x+dx*u+nx*deviation,py=origin.y+dy*u+ny*deviation;
      const span=width*(1.07-u*.94)*(.77+.38*noise);
      c.beginPath(); c.moveTo(x,y); c.lineTo(px,py);
      c.lineWidth=span+1.8; c.strokeStyle='#291920d9'; c.stroke();
      c.lineWidth=span; c.strokeStyle=heat>.13?'#812417':'#472926'; c.stroke();
      if (heat>.02) {
        c.lineWidth=.24+span*.53*heat;
        c.strokeStyle=heat*noise>.48?'#fff09a':heat>.44?'#ff9f17':'#d64310'; c.stroke();
      }
      x=px; y=py;
    }
  }

  function cutGround(c,rows,lights,s,f) {
    const p={x:f.x,y:f.y,z:0,fx:f.dx,fy:f.dy,vx:0,vy:0,vz:0,walk:0,recover:0};
    const a={motionId:'motion.blaze',outcomeId:'blaze',blazeStage:2,
      age:outcome('blaze').hit.recast.ground,dx:f.dx,dy:f.dy};
    const {hand,tip}=blazeBlade(p,a);
    const props=s.map?.props || [], ground=q=>unblocked(p,{x:q.x,y:q.y,z:0},props);
    const end=ground(tip), root=ground(hand), heat=1-smooth(f.age/48);
    const dx=end.x-root.x, dy=end.y-root.y;
    const start=ground({x:root.x-dx*.18,y:root.y-dy*.18});
    const seam=ground({x:end.x+dx*.18,y:end.y+dy*.18});
    c.save();
    c.globalAlpha*=1-smooth((f.age-32)/(f.duration-32));
    const length=Math.hypot(dx,dy)||1;
    const score=(u,side)=>ground({x:end.x-dx*u+dy/length*side,y:end.y-dy*u-dx/length*side});
    const lip=[],base=[];
    for (let i=0;i<=19;i++) {
      const u=i/19;
      const w=(.65+emberNoise(i+245))*(1-u)**.74;
      lip.push(score(u,4.7*w)); base.push(score(u,-3.1*w));
    }
    polygon(c,lip.concat(base.reverse()),'#3e2122bd');
    fissure(c,end,score(.76,-.53),4.1,531,heat);
    fissure(c,score(.79,.35),score(.9,.9),1.5,906,heat*.44);
    fissure(c,score(1,.45),start,.6,927,heat*.13);
    fissure(c,end,seam,2.7,561,heat*.72);
    if (!s.reducedFx) for (let i=0;i<25;i++) {
      const u=emberNoise(i+21)**1.6, sign=emberNoise(i+83)<.43?1:-1;
      const knot=score(u,sign*(3+8*emberNoise(i))*(1-u*.64));
      const size=(.4+2.5*emberNoise(i+69))*(1-.6*u);
      c.fillStyle=heat*emberNoise(i+43)>.58?'#ff9b25':i%2?'#281f26ca':'#6a321ede';
      c.fillRect(Math.round(knot.x),Math.round(knot.y),size*1.41,size);
    }
    c.restore();
    fireLight(c,lights,end,.85*heat,36);
    if (f.age>=27) return;
    rows.push({depth:end.y+.4,draw(ctx) {
      const flash=1-smooth(f.age/14);
      if (flash>0) {
        blade(ctx,end.x-16*flash,end.y,end.x+16*flash,end.y,0,3*flash,'#ffdd81');
        spark(ctx,end.x,end.y-1,7*flash,.2);
      }
      if (!s.reducedFx) for (let j=0;j<18;j++) cinder(ctx,end,f.age,j+31,1.26);
    }});
  }

  // Both palms brace the bottom edge of the growing disc. The off hand
  // joins once the stance is wide. Carry the same offset through release
  // and return exactly to the collision center on the last airborne tick.
  function palmFrame(p,a,t,clock) {
    const rig=actionFrame(wheelKeys,t,p.z>0);
    const {hand}=gripSample(p,a,t,clock,rig);
    const q=Array(21).fill(0);
    rig.pose(q);
    const support={x:p.x+p.fx*q[13]-p.fy*q[12],
      y:p.y+.56*p.fy*q[13]+.53*p.fx*q[12],z:p.z+q[14]};
    return {rig,hand,support};
  }

  function raisedWheel(s,p,a,t,palms) {
    const {release}=outcome('wheel').hit;
    const w=A.wheelSample(s,a,t), poseTick=Math.min(t,release);
    const atLift=poseTick===t ? w : A.wheelSample(s,a,release);
    const {hand,support}=poseTick===t ? palms : (s.releasePalms ??= palmFrame(p,a,release,s.tick-(t-release)));
    const load=smooth((poseTick-15)/21), open=1-load;
    const x=lerp(hand.x,support.x,.5*load)+open*6*p.fx;
    const y=lerp(hand.y,support.y,.5*load)+open*3*p.fy;
    const z=lerp(hand.z,support.z,.5*load)+atLift.radius*.90+1.6;
    const carry=1-w.flight;
    w.x+=(x-atLift.x)*carry;
    w.y+=(y-atLift.y)*carry;
    w.z+=(z-atLift.z)*carry;
    return w;
  }

  function drawGather(c,rows,s,p,a,w) {
    const t=a.age, reduced=s.reducedFx, hitAt=motion(a.motionId).wind+1;
    if (t>=hitAt) return;
    // Pale streaks move with each eligible target. These are distinct from
    // the orange filaments spiralling into the actual weapon above the caster.
    for (const id of a.pullTargets || []) {
      const actor=s.targets?.find(q=>q.id===id);
      if (!actor) continue;
      const dx=w.tx-actor.x,dy=w.ty-actor.y,len=Math.hypot(dx,dy);
      if (len<3) continue;
      const ix=dx/len,iy=dy/len;
      for (let i=0;i<(reduced?2:4);i++) {
        const phase=((t+i*8)%29)/29, spread=(i%2?1:-1)*(6+4*emberNoise(i+19));
        const d=-19+phase*(19+Math.min(21,len)), k=Math.sin(phase*Math.PI);
        const x=actor.x+ix*d-iy*spread, y=actor.y+iy*d+ix*spread*.67;
        blade(c,x-ix*13*k,y-iy*13*k,x,y,(i%2?1:-1)*2,k*1.8,'#ffdca296');
      }
    }
    const sides=[[],[]], count=reduced?4:9;
    const pull=(1-smooth((t-59)/19))*smooth(t/9);
    if (pull<=0) return;
    for (let i=0;i<count;i++) {
      const seed=emberNoise(29+i), cycle=23+9*seed;
      const step=(t/cycle+seed*4.87)%1;
      const heat=pull*smooth(step/.15)*(1-smooth((step-.86)/.14));
      const start=i*2.4+Math.floor(t/cycle+seed*4.87)*1.17;
      const radius=48+35*emberNoise(i+64);
      const knot=(u,k)=>{
        const v=u*u*(3-2*u), a=start+2.48*u*u;
        const distance=lerp(radius,w.radius*.58,v);
        const x=lerp(p.x,w.x,v)+Math.cos(a)*distance;
        const y=lerp(p.y,w.y,v)+Math.sin(a)*distance*.5;
        const z=lerp(2+14*seed,w.z,v)+12*Math.sin(u*Math.PI);
        return {x,y:y-z,depth:y,r:.1+(2.4+1.9*seed)*k*heat,heat:(.12+.83*k)*heat,s:i*34+u*radius};
      };
      const head=knot(step,1);
      const list=sides[head.depth>p.y && Math.abs(head.x-p.x)>16 && step<.8?1:0];
      let prior;
      for (let j=0;j<=6;j++) {
        const k=j/6, next=knot(Math.max(0,step-(1-k)*.25),k);
        if (prior) list.push([prior,next]);
        prior=next;
      }
    }
    sides.forEach((jets,i)=>{
      if (jets.length) rows.push({depth:p.y+(i?1:-1),draw:ctx=>fireSurface(ctx,jets,t)});
    });
  }

  // Inverse projection of an inclined disc onto an integer pixel grid.
  // Phase advances continuously, while increasing radius bends each arm
  // back into the eye. A slower travelling knot rides each rotating ridge.
  let vortexTile;
  function paintVortex(c,w,t,reduced) {
    const collapse=smooth((w.impact+1)/9), radius=(w.radius+3.5*(1-w.charge))*(1-.58*collapse);
    if (radius<1 || collapse>=1) return;
    const sign=w.dx<-.001?-1:1;
    const cx=w.x, cy=w.y-w.z;
    const slant=-.34+.12*w.dy+.08*Math.sin(t*.094)-.28*w.flight;
    const flat=.88-.14*w.flight-.18*collapse;
    const co=Math.cos(slant),sn=Math.sin(slant);
    // At 120 Hz the visible vanes advance under 60 degrees per pair of
    // ticks. A single long white crest disambiguates the direction even
    // at lower rates. The much smaller eye retains the full angular speed.
    const turn=w.spin*.70, scale=Math.max(.27,Math.min(1,radius/18));
    const point=(angle,r)=>{
      const u=Math.cos(angle)*r*radius,v=Math.sin(angle)*r*radius*flat;
      return {x:cx+sign*(co*u-sn*v),y:cy+sn*u+co*v};
    };
    c.save();
    c.globalAlpha*=1-collapse;
    if (!reduced) glow(c,cx,cy,radius*1.64,'#fa470d',.38);
    const half=Math.ceil(radius*1.32+1), dim=half*2;
    if (!vortexTile || dim>vortexTile.canvas.width) {
      const width=Math.max(104,dim);
      const canvas=heatCanvas(c,width,width);
      if (canvas) {
        const ctx=canvas.getContext('2d'), image=ctx.createImageData(width,width);
        vortexTile={canvas,ctx,image,pixels:new Uint32Array(image.data.buffer)};
      }
    }
    if (vortexTile) {
      const {canvas,ctx,image,pixels}=vortexTile;
      if (!eddies) bakeFireNoise();
      const stride=canvas.width;
      pixels.fill(0,0,dim*stride);
      // A broad, nearly stationary low frequency flow reads through the
      // faster hot peaks. The smaller gaps preserve the three-arm motion.
      for (let y=0;y<dim;y++) for (let x=0;x<dim;x++) {
        const dx=sign*(x-half+.5)/radius,dy=(y-half+.5)/radius;
        const u=co*dx+sn*dy, v=(co*dy-sn*dx)/flat, rr=u*u+v*v;
        if (rr>1.61) continue;
        const r=Math.sqrt(rr);
        const theta=Math.atan2(v,u)-turn;
        const swirl=curlAt(eddies,u*24+t*.39,v*24-t*.45);
        const curl=curlAt(eddies,u*49+swirl*6+t*.82,v*49-t*.31);
        const phase=theta+4.36*r+.26*Math.sin(7*r-t*.13)+.49*swirl+.31*curl;
        const leader=unit((Math.cos(phase)+.45)*.69)**3;
        const a=Math.abs(Math.sin(1.5*phase));
        const crest=.5+.5*Math.cos(phase+6.8*r+t*.16);
        const bend=.086*Math.cos(phase+3.2*r)+.19*swirl+.1*curl+.062*leader;
        const rim=1.02+bend-r;
        const cutoff=smooth(rim/.17+.1);
        const arm=unit((.82-a)*1.48+swirl*.24);
        const spine=unit((.31-a)*3.9)*(.56+.44*crest);
        const lip=unit(1-Math.abs(rim-.061)*15)*(.4+.54*crest);
        const filament=unit(1-4*Math.abs(Math.sin(1.5*phase+.97+swirl*.7)));
        const heat=(.088+.61*arm+.29*spine+.16*crest*arm+.21*curl+.12*swirl+
          .33*filament*(.28+.72*crest))*cutoff*(.81+.42*leader);
        const hollow=smooth((r-.046)/.17);
        const peak=Math.max(heat,lip)*hollow;
        const eye=theta+turn-w.spin;
        const edge=unit(1-Math.abs(r-.123-.024*Math.sin(eye*2))*19)*(.8+.32*Math.cos(eye));
        const value=unit(Math.max(peak,.85*edge))*(1-.56*collapse);
        // A small fixed ramp retains crisp blocks at the stage's native scale.
        const index=Math.min(255,Math.floor(15.999*value)*17);
        if (index) pixels[y*stride+x]=fireRamp[index];
      }
      ctx.putImageData(image,0,0,0,0,dim,dim);
      c.imageSmoothingEnabled=false;
      c.drawImage(canvas,0,0,dim,dim,Math.round(cx)-half,Math.round(cy)-half,dim,dim);
    }
    // Broken rim and luminous strands are also the no-offscreen fallback.
    for (let i=0;i<3;i++) {
      const a=turn+i*TAU/3;
      const strand=[],other=[],root=i===0 ? .14 : .18;
      const lane=(u,offset)=>{
        const r=root+u*(.88-root);
        const theta=a-4.36*r-.26*Math.sin(7*r-t*.13);
        return point(theta+offset,r);
      };
      for (let k=0;k<=16;k++) {
        const u=k/16, ridge=Math.sin(u*Math.PI)**.67;
        strand.push(lane(u,.035+ridge*.078));
        other.push(lane(u,-ridge*(vortexTile ? .051 : .24)));
      }
      polygon(c,strand.concat(other.reverse()),i===0?'#fffce0':i===1?'#ffd469':'#ffa035');
      const u=(1-(t*.019+i*.37)%1), p=lane(u,0),q=lane(Math.min(1,u+.17),0);
      blade(c,p.x,p.y,q.x,q.y,sign*.46,scale*(1.6+2.1*Math.sin(Math.PI*u)),'#fffde4');
      if (i===0 && radius>5) {
        const lead=turn-3.5+.1*Math.sin(t*.23), path=[],rim=[];
        for (let j=0;j<=16;j++) {
          const v=j/16,angle=lead-.98*v;
          path.push(point(angle,.84+.21*v));
          rim.push(point(angle,.84+.21*v-.19*Math.sin(Math.PI*Math.sqrt(v))));
        }
        polygon(c,path.concat(rim.reverse()),'#fffacd');
        const crest=point(lead-.07,.817);
        glow(c,crest.x,crest.y,9*scale,'#ffd543',.67);
        const fork=point(lead+.11,.85);
        blade(c,crest.x,crest.y,fork.x,fork.y,.6,4.4*scale,'#fffff2');
      }
      if (!reduced && radius>8) {
        const theta=a-3.85, k=.5+.5*Math.sin(t*.17+3*i);
        const shoulder=point(theta,.91),hook=point(theta-.52,1.09+.08*k);
        const end=point(theta-.91,1.04+.2*k);
        const knot=(p,r,heat,s)=>({...p,r:r*scale,heat,s});
        const tuft=[];
        fireCurl(tuft,knot(shoulder,1.7,.82,0),knot(point(theta-.11,1.19),4.7,1,7),
          knot(point(theta-.55,.95),3.1,.77,15),knot(end,.15,.37,29));
        fireSurface(c,tuft,t+i*9);
        blade(c,shoulder.x,shoulder.y,hook.x,hook.y,sign*radius*.075,1.6*scale,'#ffce58');
        const spark=point(theta-.68,1.18+.14*k), tail=point(theta-.83,1.23+.16*k);
        blade(c,spark.x,spark.y,tail.x,tail.y,.28,1.6*scale,'#ffd977');
      }
    }
    const eye=point(w.spin,.04);
    glow(c,eye.x,eye.y,Math.max(2,radius*.14),'#ff9d20',.75);
    c.fillStyle='#fff9c0';
    c.fillRect(Math.round(eye.x)-1,Math.round(eye.y)-1,2,2);
    c.restore();
  }

  function wheelFire(c,rows,lights,s,p,a) {
    const t=a.age, reduced=s.reducedFx;
    const palms=palmFrame(p,a,t,s.tick);
    s.grip=palms.rig;
    if (t>=93) return;
    const w=raisedWheel(s,p,a,t,palms);
    const power=(.28+.72*w.charge)*(1-smooth(w.impact/9));
    drawGather(c,rows,s,p,a,w);
    if (power>0) {
      fireLight(c,lights,w,(reduced ? .58 : 1.34)*power,65);
      if (t<77) fireLight(c,lights,palms.hand,power*.63,33);
    }
    const smoke=[];
    // Lower rim flares rest on the raised hands, then stretch and tear as
    // the wrists whip through. All geometry remains behind the forearms.
    if (t<77) {
      const cling=1-smooth((t-68)/9);
      for (const [index,h] of [palms.hand,palms.support].entries()) {
        const alpha=cling*(index?smooth((t-15)/17):1);
        if (!alpha) continue;
        const side=index?-1:1, x=h.x,y=h.y-h.z;
        const tx=w.x+side*w.radius*.17, ty=w.y-w.z+w.radius*.72;
        const pt=(u,k,r,heat)=>({x:lerp(x,tx,u)+k*side,y:lerp(y,ty,u),r:r*alpha,heat:alpha*heat,s:u*23+index*47});
        fireCurl(smoke,pt(.02,0,1.6,.86),pt(.3,3,4.6,1),pt(.75,-1,4,.85),pt(1,2,1.3,.66));
      }
    }
    if (t>=65 && w.impact<5) {
      const back=1-smooth((w.impact+1)/6);
      for (const side of [-1,1]) {
        let last=null;
        for (let i=0;i<=8;i++) {
          const age=Math.max(64,Math.min(t,84)-8+i);
          const old=raisedWheel(s,p,a,age,s.releasePalms || palms);
          const u=i/8,k=back*smooth((age-64)/8);
          const lane=side*old.radius*(.47+.12*Math.sin(old.spin));
          const next={x:old.x-old.dy*lane+lane*.33,y:old.y-old.z+old.dx*lane*.64,
            r:.1+k*u*(reduced?4:9),s:i*7+13*side,heat:k*(.22+.67*u)};
          if (last) smoke.push([last,next]);
          last=next;
        }
      }
    }
    if (smoke.length) rows.push({depth:p.y-.45,draw:ctx=>fireSurface(ctx,smoke,t)});
    const held=t<69 || (t<79 && Math.abs(w.x-p.x)<28 && w.y-w.z<p.y-p.z-10);
    const depth=held ? Math.min(w.y,p.y-.2) : w.y;
    rows.push({depth,draw:ctx=>paintVortex(ctx,w,t,reduced)});
  }

  // The ground pool is a clocked hazard, independent of the falling disc
  // and the player's next cast. Every tongue and rivulet is painted under
  // the actors, clipped to the same foot-position radius and cover rays.
  function wheelField(c,lights,s,f) {
    const t=s.clock-f.born, left=f.expires-s.clock, r=f.reach;
    if (left<=0 || t<0 || !r) return;
    const reduced=s.reducedFx, props=s.map?.props||[];
    const fade=smooth(left/61), heat=(.73+.27*smooth(left/141))*(.37+.63*fade);
    const rise=smooth(t/32), drift=t*.017;
    const point=(angle,radius)=>({x:f.x+Math.cos(angle)*radius,y:f.y+Math.sin(angle)*radius,z:0});
    const rim=[],active=[],flames=[];
    c.save();
    c.beginPath();
    for (let i=0;i<128;i++) {
      const a=TAU*i/128, edge=unblocked(f,point(a,r),props);
      rim.push(edge);
      if (i) c.lineTo(edge.x,edge.y);
      else c.moveTo(edge.x,edge.y);
    }
    c.closePath();
    c.clip();
    // Keep a continuous scorched contour until expiry, with an uneven
    // copper seam. Exposed street texture shows through the middle.
    c.globalAlpha*=(.35+.65*fade)*(.24+.76*rise);
    polygon(c,rim,'#43181980');
    // Keep the active boundary visible through the last damage period,
    // while individual tongues cool and fall away inside the circle.
    c.save();
    c.globalAlpha=(.57+.43*fade)*(.27+.73*rise);
    c.strokeStyle='#9e3318'; c.lineWidth=3.4; c.stroke();
    c.strokeStyle='#ffa648'; c.lineWidth=1.65; c.stroke();
    c.restore();
    glow(c,f.x,f.y,r,'#e63708',.21*heat);
    for (let i=0;i<12;i++) {
      const a=i*TAU/12;
      const idle=emberNoise(i*23), amp=(.55+.45*Math.sin(drift*2+i*1.78));
      const width=(reduced?4.1:6.4)*(.82+.32*amp);
      let prev=null;
      for (let j=0;j<=7;j++) {
        const u=j/7;
        const angle=a+u*.54+.02*drift;
        const d=r-2.9-1.5*Math.sin(angle*13+drift)-1.3*idle;
        const p=point(angle,d);
        const k=Math.sin(u*Math.PI)**.56;
        const edge={x:p.x,y:p.y,r:.45+width*(.26+.74*k),s:i*31+u*26,
          heat:(.25+.46*k*amp+.27*idle)*heat};
        if (prev) active.push([prev,edge]);
        prev=edge;
      }
    }
    if (left<78) {
      // Only charcoal and scattered embers remain at the very end.
      c.save();
      c.globalAlpha=.95*(1-smooth((left-18)/60));
      for (let i=0;i<31;i++) {
        const theta=i*2.37, phase=emberNoise(i+92);
        const p=point(theta,r*(.81+.16*phase));
        const q=point(theta-.04-.12*phase,r*(.84+.14*phase));
        const hot=.54+.46*Math.cos(t*.14+theta);
        blade(c,p.x,p.y,q.x,q.y,.6,1+1.85*hot,hot>.75?'#ffb13d':'#c24718');
      }
      c.restore();
    }
    if (!reduced) for (let i=0;i<20;i++) {
      const theta=2.4*i, n=emberNoise(479+i), period=55+38*emberNoise(27+i);
      const u=(t/period+n)%1, k=Math.sin(Math.PI*u)*heat;
      const a=theta+u*.29;
      const radius=(.15+.64*emberNoise(i+77))*r;
      const src=point(a,radius),dst=point(a+.3,radius+4);
      blade(c,src.x,src.y,dst.x,dst.y,3.2,3.7*k,'#611617ba');
      blade(c,src.x,src.y,dst.x,dst.y,2.6,1.25*k,'#fa591bca');
    }
    for (let i=0;i<(reduced?13:27);i++) {
      const phase=emberNoise(i+117), sector=i*2.4;
      const age=(t/(41+29*phase)+emberNoise(58+i))%1;
      const u=Math.sin(Math.PI*age), k=u*rise*heat*(.35+.65*fade);
      if (k<.02) continue;
      const distance=(i%3 ? .76+.16*phase : .14+.48*phase)*r;
      const src=point(sector,distance);
      const high=(reduced?7:11)*(1+.54*phase)*k;
      const curl=2.7*Math.sin(sector+age*6.28);
      const root={x:src.x-1,y:src.y,r:2.9*k,heat:.64*k,s:i*64};
      const mid={x:src.x+curl,y:src.y-high*.42,r:5.5*k,heat:1.05*k,s:i*64+high*.42};
      const tip={x:src.x+1.9-curl*.69,y:src.y-high,r:.1,heat:.32*k,s:i*64+high};
      flames.push([root,mid],[mid,tip]);
      if (!reduced && i%3===1) {
        const old={x:src.x-5.2,y:src.y+.45,r:1.2*k,heat:.36*k,s:root.s-7};
        const fold={x:src.x-4.3+curl,y:src.y-high*.6,r:2.6*k,heat:.69*k,s:root.s-3};
        const lip={x:src.x-2.2-curl,y:src.y-high*.73,r:.1,heat:.32*k,s:root.s+1};
        flames.push([old,root],[old,fold],[fold,lip]);
      }
      if (!reduced && i%2) {
        c.fillStyle=age<.56?'#ffdf79':'#f76727';
        c.fillRect(Math.round(src.x+curl*2),Math.round(src.y-high-7*age),1.45,1.1+1.9*k);
      }
    }
    fireSurface(c,active.concat(flames),t);
    c.restore();
    if (rise>.01) fireLight(c,lights,f,(reduced ? .12 : .31)*heat*rise,r);
  }

  // The collision instant starts a compact luminous core. The lower lip
  // then runs out to the exact field edge. Fragments coast past the heat
  // front and lose their light before falling back onto the street.
  function wheelGround(c,rows,lights,s,f) {
    const t=f.age, radius=f.reach, reduced=s.reducedFx;
    const props=s.map?.props||[];
    const at=(angle,r)=>unblocked(f,{x:f.x+r*Math.cos(angle),y:f.y+r*Math.sin(angle),z:0},props);
    const base=Math.atan2(f.dy,f.dx);
    const hot=1-smooth(t/36), flash=1-smooth(t/11), fade=1-smooth((t-24)/(f.duration-24));
    const spread=1-(1-unit(t/20))**1.62, front=radius*(.12+.88*spread);
    c.save();
    c.globalAlpha*=fade;
    const pit=[];
    for (let i=0;i<28;i++) {
      const angle=i*TAU/28, edge=at(angle,radius*(.29+.31*emberNoise(41+i))*(.53+.47*spread));
      pit.push({x:edge.x,y:f.y+(edge.y-f.y)*.64});
    }
    polygon(c,pit,'#351a22ce');
    for (let i=0;i<8;i++) {
      const angle=base+[-.73,.02,.38,1.35,2.59,3.04,3.83,5.11][i];
      const extent=front*(.47+.51*emberNoise(i+67));
      const root=at(angle+.19,extent*.36);
      const bend=at(angle-.17,extent*.68),end=at(angle+.02,extent);
      const width=1+3.8*emberNoise(i+14);
      fissure(c,root,bend,width,401+i,hot);
      fissure(c,bend,end,width*.68,31+i,hot*.64);
    }
    if (t<29) {
      c.save();
      c.translate(f.x,f.y); c.scale(1,.42);
      glow(c,0,0,20+front*.67,'#ff8524',hot);
      glow(c,0,0,29,'#ffdc96',flash);
      c.restore();
      const wave=[], power=1-smooth((t-12)/17);
      for (let i=0;i<8;i++) {
        const arc=TAU/8, dark=[],white=[];
        const width=(reduced?5:9)*power*(.6+.48*emberNoise(i+9));
        let prev=null;
        for (let j=0;j<=8;j++) {
          const u=j/8, theta=base+(i+u)*arc+.19*spread;
          const crest=Math.sin(Math.PI*u)**.59;
          const dist=front*(.97+.028*Math.sin(theta*13+t*.22));
          const p=at(theta,dist);
          const edge={x:p.x,y:p.y-1,r:.35+width*(.44+.56*crest),
            heat:power*(.73+.44*crest),s:i*37+u*front*.81};
          if (prev) wave.push([prev,edge]);
          prev=edge;
          white.push(p);
          dark.push(at(theta,Math.max(0,dist-width*.39*crest)));
        }
        polygon(c,white.concat(dark.reverse()),'#fff4b9');
      }
      fireSurface(c,wave,t);
    }
    c.restore();
    fireLight(c,lights,f,(reduced ? .73 : 1.55)*hot,68);
    if (t>=44) return;
    const jets=[],stones=[[],[]];
    for (let i=0;i<(reduced?5:10);i++) {
      const n=emberNoise(50+i), a=base+2.4*i+.21*Math.sin(i), behind=Math.sin(a)<0;
      const age=Math.max(0,t-2*n), u=unit(age/(24+12*n)), power=1-smooth(u);
      const d=(.19+.81*spread)*radius*(.62+.33*n);
      const h=(behind?18:8)*(1+.71*n)*Math.sin(Math.PI*(.22+.78*u));
      const sample=(distance,angle,z,r,e)=>{
        const p=at(a+angle,d*distance);
        return {x:p.x,y:p.y-z,r:.1+r*power*(reduced ? .52 : 1),heat:e*power,s:i*43+z};
      };
      const root=sample(.57,.07,1,8,1.08);
      const mid=sample(.91,.26,h*.41,13,1.04);
      const lip=sample(1.07,-.18,h*1.06,7,.68);
      const tip=sample(.97,-.38,h*.81,.22,.22);
      fireCurl(jets,root,mid,lip,tip);
    }
    if (!reduced) for (let i=0;i<26;i++) {
      const theta=base+2.4*i,n=emberNoise(i+58);
      const age=Math.max(0,t-i%5), height=age*(2.08+1.52*n-.119*age);
      const p=at(theta,radius*(.45+.67*n)*ease(age/35));
      const k=1-smooth((age-16)/25), size=(.8+n*1.95)*k;
      stones[p.y>f.y?1:0].push({x:p.x,y:p.y-Math.max(0,height),size,spin:theta+age*.13});
      c.fillStyle='#291b214f'; c.fillRect(p.x-size,p.y-size*.38,size*2,size*.79);
    }
    // Draw the main blast low in the scene so all displaced victims
    // retain their readable silhouette and recoil.
    fireSurface(c,jets,t);
    if (flash>0) {
      blade(c,f.x-30*flash,f.y,f.x+33*flash,f.y-1,1,6*flash,'#fff2c1');
      glow(c,f.x,f.y-4,40,'#ffc45f',.47*flash);
    }
    for (const [j,chips] of stones.entries()) if (chips.length) {
      rows.push({depth:f.y+(j?6:-6),draw(ctx) {
        for (const {x,y,size,spin} of chips) {
          ctx.save(); ctx.translate(x,y); ctx.rotate(spin);
          ctx.fillStyle='#36252c'; ctx.fillRect(-size,-size*.74,2*size,size*1.48);
          ctx.fillStyle=hot>.52?'#ff9445':'#784138'; ctx.fillRect(-size,-size*.74,2*size,size*.51);
          ctx.restore();
        }
        if (j) for (let n=0;n<20;n++) cinder(ctx,f,t-n%4,n*7+9,1.47,n%6===2);
      }});
    }
  }

  function fireRows(c,rows,s,player,actors) {
    const lights=[];
    for (const field of s.wheelFields || []) wheelField(c,lights,s,field);
    for (const b of s.flights) {
      rows.push({depth:b.y,draw:ctx=>swordFlight(ctx,b,s.tick,s.reducedFx)});
      if (!s.reducedFx) fireLight(c,lights,b,.31,26);
    }
    if (s.action?.outcomeId==='blaze') slashFire(c,rows,lights,s,player,s.action);
    if (s.action?.outcomeId==='wheel') wheelFire(c,rows,lights,s,player,s.action);
    for (const p of actors) if (p.burn) {
      const flicker=.86+.18*emberNoise(Math.floor(s.tick/6)+11);
      const strength=(.26+.26*p.burn.stacks)*flicker;
      fireLight(c,lights,{x:p.x,y:p.y,z:p.z+12},strength,43);
      rows.push({depth:p.y-.38,draw(ctx) {
        glow(ctx,p.x,p.y-p.z-17,27,'#ff6419',strength*.83);
        burning(ctx,p,s.tick,false);
      }},{depth:p.y+.38,draw:ctx=>burning(ctx,p,s.tick,true)});
    }
    const volleys=new Set();
    for (const f of s.fx) {
      if (f.type==='wheelImpact') wheelGround(c,rows,lights,s,f);
      if (f.type==='blazeScar') cutGround(c,rows,lights,s,f);
      if (f.type==='swordFade') rows.push({depth:f.y,draw:ctx=>swordDissolve(ctx,f)});
      if (!['blazeHit','swordHit','detonateHit'].includes(f.type)) continue;
      if (f.volley && volleys.has(f.targetId)) continue;
      if (f.volley) volleys.add(f.targetId);
      const burst=f.type==='detonateHit', age=f.age;
      const power=(burst?.87:.48)*(1-smooth(age/(burst?38:19)));
      fireLight(c,lights,f,power,burst?64:45);
      if (burst) {
        const u=age/f.duration, scale=ease(u);
        c.save();
        c.translate(f.x,f.y);
        c.globalAlpha*=1-u;
        for (let i=0;i<12;i++) {
          const a=i*TAU/12, r=(21+15*emberNoise(i))*scale;
          ring(c,0,0,r,r*.47,i%3?'#ff7e25':'#ffe786',2.3*(1-u),a,a+.41);
        }
        c.restore();
      }
      if (age<39) rows.push({depth:f.y+(burst?-1:.8),draw:ctx=>fireHit(ctx,f,s.reducedFx)});
    }
    return lights;
  }

  // The opening cut rotates around the upright axis. On the second cast
  // the blade rolls out of a high guard and skims the road at tick 54.
  function blazeRig(p,a,reducedFx=false) {
    const t=a.age, second=a.blazeStage===2;
    const {angle,pose:base}=actionFrame(second ? blazeReturn : blazeKeys,t,p.z>0);
    // Keep the knuckles clear of the torso in the near and rear views.
    const pose=q=>{
      base(q);
      const u=t-(second?38:42), k=smooth((u+6)/6)*(1-smooth((u-2)/7));
      q[9]-=k*Math.max(0,-p.fx)*6;
      q[11]-=k*Math.max(0,p.fy)*5;
    };
    const rad=Math.PI/180, swing=angle*rad;
    const side=a.dx<-.001 ? -1 : 1;
    const roll=lerp(76.82,20+40*Math.abs(a.dy),smooth((angle+19)/53))*rad;
    const forged=second ? smooth((t-3)/19) : smooth((t-5)/21);
    const split=second ? 0 : smooth((t-57)/8);
    const decay=second ? smooth((t-57)/12) : smooth((t-64)/7);
    const charge=forged*(second ? 1-decay : 1-smooth((t-69)/2));
    const heat=smooth(t/(second?12:15))*(.7+.3*Math.sin(Math.PI*forged)+.3*split)*(1-decay);
    const length=steelLength*charge;
    const across=-side*Math.sin(swing)*(second?Math.sin(roll):1)*length;
    const along=Math.cos(swing)*length;
    // Forward travel uses street units. Restore the depth lost to foreshortening
    // at the wrist (about 11 units at extension) before the tip enters contact.
    const dx=p.fx*along-p.fy*across, dy=p.fy*1.16*along+p.fx*.53*across;
    const dz=second ? Math.max(Math.sin(swing)*Math.cos(roll)*length,-11+smooth((t-54)/3)) :
      charge*(1.5+1.4*Math.sin(swing));
    return {
      behindHead:second && t<=38,
      pose,charge,heat,dx,dy,dz,
      grip(ctx,[x,y]) {
        if (!charge || decay>=1) return;
        ctx.save();
        ctx.globalAlpha*=1-decay;
        sword(ctx,x,y,dx,dy-dz,charge,heat,t,false,split,reducedFx);
        ctx.restore();
      }
    };
  }

  function gripSample(p,a,t,tick,rig) {
    const body={...p,walk:Math.min(1,Math.hypot(p.vx,p.vy)/1.4),
      cycle:p.walk,air:p.z>0,vz:p.vz*A.Hz,land:p.recover};
    const m=a.outcomeId==='wheel'?motion(a.motionId):A.blazeMotion(a.blazeStage);
    return MannequinPoses.sampleGrip(body,clip({...a,age:t},m),tick,rig);
  }

  // Absolute street positions, including the reach-limited wrist.
  function blazeBlade(p,a,t=a.age,tick=t,reduced=false) {
    const rig=blazeRig(p,{...a,age:t},reduced);
    const {hand,elbow}=gripSample(p,a,t,tick,rig);
    const tip={x:hand.x+rig.dx,y:hand.y+rig.dy,z:hand.z+rig.dz};
    return {hand,elbow,tip,heat:rig.heat,charge:rig.charge,rig};
  }

  // Paint the sword once. Keep its hilt under the solved hand, then split
  // the blade at crossed actors and props so the waist sweep can pass both
  // behind and in front of its wielder within a single frame.
  let swordLayer;
  function swordRows(c,rows,rig,hand) {
    const dx=rig.dx,dy=rig.dy-rig.dz, length=Math.hypot(dx,dy);
    if (length<12 || Math.abs(rig.dy)<1) return;
    const scale=c.canvas?.width>=Stage.width*1.5 ? 2 : 1, dim=192*scale;
    if (!swordLayer || swordLayer.width!==dim) swordLayer=heatCanvas(c,dim,dim);
    if (!swordLayer) return;
    const tile=swordLayer, ctx=tile.getContext('2d');
    ctx.save();
    ctx.clearRect(0,0,dim,dim);
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.lineJoin=ctx.lineCap='round';
    rig.grip(ctx,[96,96]);
    ctx.restore();
    const angle=Math.atan2(dy,dx), root=Math.min(8,length*.44);
    function paint(to,x,y,l,r) {
      to.save();
      to.translate(x,y);
      to.rotate(angle);
      to.beginPath();
      to.rect(l,-32,r-l,64);
      to.clip();
      to.rotate(-angle);
      to.drawImage(tile,-96,-96,192,192);
      to.restore();
    }
    rig.grip=(to,[x,y])=>paint(to,x,y,-23,root+.34);
    const cuts=rows.filter(r=>!r.draw).map(r=>(r.depth-hand.y)*length/rig.dy)
      .filter(d=>d>root+.4 && d<length-.4).sort((a,b)=>a-b);
    let last=root;
    for (const stop of [...new Set(cuts),length]) {
      const lo=last, hi=stop===length ? length+22 : stop+.3;
      const depth=hand.y+rig.dy*(lo+stop)*.5/length;
      rows.push({depth,draw:to=>paint(to,hand.x,hand.y-hand.z,lo,hi)});
      last=stop;
    }
  }

  // Small blades are centred 26 grip units up the same 80-unit silhouette.
  // A launched blade advances tip-first and ends with its point at impact.
  function flyingSword(c,b,heat,tick,lead=0,reduced=false) {
    const x=b.x-(10.4+lead)*b.dx, y=b.y-b.z-(10.4+lead)*b.dy;
    sword(c,x,y,26.4*b.dx,26.4*b.dy,1,heat,tick,true,0,reduced);
  }

  // Each shard starts at its own incandescent scale, arcs over the shoulder
  // and rotates onto the exact formation socket used by the flight simulation.
  function splitPose(p,slot,origin,blade,dock,u) {
    const part=(14+origin*20)/steelLength;
    const {hand,tip}=blade, dx=tip.x-hand.x, dy=tip.y-hand.y, dz=tip.z-hand.z;
    const k=smooth(u), arch=4*k*(1-k), flare=arch*(1-k);
    const lift=44+(slot===1 ? 10 : 0)+3*p.fy;
    const x=lerp(hand.x+dx*part,dock.x,k)+flare*p.fx*20+arch*(slot-1)*10;
    const y=lerp(hand.y+dy*part,dock.y,k)+flare*p.fy*20;
    const z=lerp(hand.z+dz*part,dock.z,k)+arch*lift;
    const start=Math.atan2(dy-dz,dx), end=Math.atan2(dock.dy,dock.dx);
    const turn=Math.atan2(Math.sin(end-start),Math.cos(end-start));
    const angle=start+turn*smooth(u*2.5)-p.fx*.63*Math.sin(Math.PI*smooth((u-.28)/.72));
    return {x,y,z,dx:Math.cos(angle),dy:Math.sin(angle)};
  }

  function guards(c,p,a,s,side=0) {
    const split=a?.outcomeId==='blaze' && a.blazeStage!==2 && !a.skipGuard && a.age>=64 && a.age<88;
    const slots=split ? [0,1,2] : s.swords?.slots;
    if (!slots?.length) return;
    const source=split ? (s.splitOrigin ??= blazeBlade(p,a,64)) : null;
    const charging=a?.outcomeId==='blaze' && a.blazeStage===2 ? smooth(a.age/32) : 0;
    for (const slot of slots) {
      const dock=A.swordPose(s,slot);
      // Match left-to-right order before staggering the release from hilt
      // to point. The fan never has to squeeze into a single crossing.
      const origin=split && source.tip.x<source.hand.x ? 2-slot : slot;
      const phase=split ? unit((a.age-64-origin*2)/(24-origin*2)) : 1;
      const guard=split ? splitPose(p,slot,origin,source,dock,phase) : dock;
      const x=guard.x, y=guard.y-guard.z, t=s.tick+slot*31;
      const overShoulder=split && Math.abs(x-p.x)<18 && y<p.y-p.z-13;
      if (side && (guard.y<=p.y || overShoulder ? -1 : 1)!==side) continue;
      const pulse=.5+.5*Math.sin(t*.064);
      c.save();
      if (split) {
        const arc=Math.sin(Math.PI*phase);
        const points=[];
        for (let j=0;j<=5;j++) {
          const u=j/5;
          const tail=splitPose(p,slot,origin,source,dock,Math.max(0,phase-.24*(1-u)));
          points.push({x:tail.x,y:tail.y-tail.z,r:1+arc*(2+6*u),heat:arc*(.26+.79*u),s:j*6});
        }
        if (!s.reducedFx) fireSurface(c,points.slice(1).map((v,j)=>[points[j],v]),t);
        const tail=points[2];
        blade(c,tail.x,tail.y,x,y,-2*arc,1.4*arc,'#ffdc6e');
        spark(c,x,y,6*(1-smooth(phase/.38)),t*.08);
        c.globalAlpha*=smooth(phase/.2);
      }
      const flare=split ? Math.sin(Math.PI*phase) : 0;
      if (!s.reducedFx) glow(c,x,y,17,'#ff681c',.22+.11*pulse+.18*flare+charging*.22);
      for (let i=0;i<(s.reducedFx?0:3);i++) {
        const u=(t+13*i)%41/41;
        const f=(i-1)*6+1.5*Math.sin(t*.09+i);
        const ex=x+f-guard.dx*(7+9*u), ey=y-guard.dy*(7+9*u)+7*u;
        blade(c,ex,ey,ex+guard.dx*3,ey-3,.7,1.5*(1-u),'#ffb335');
      }
      flyingSword(c,guard,.54+.23*pulse+.28*charging+.32*flare,t,0,s.reducedFx);
      c.restore();
    }
  }

  function swordFlight(c,b,tick,reduced=false) {
    const path=b.path, bright=b.volley;
    const lead=16*smooth((b.age-7)/Math.max(1,b.duration-9));
    const power=smooth(b.age/9), strands=[];
    // Reconstruct a short jet behind the pommel from the *travelled* curve.
    // Limit it in street units so that three accelerating jets stay distinct.
    const reach=reduced ? 24 : bright ? 50 : 37, radius=reduced ? 3.8 : bright ? 7.8 : 6.4;
    let along=0, last=null;
    for (let i=path.length-1;i>0 && along<reach;i--) {
      const from=path[i-1], to=path[i], ux=to.x-from.x, uy=to.y-from.y;
      const distance=Math.hypot(ux,uy);
      if (distance<.05) continue;
      const u=1-along/reach, dx=ux/distance, dy=uy/distance;
      const age=b.age-path.length+i+1;
      const lag=11+16*smooth((age-7)/Math.max(1,b.duration-9));
      const pt={x:to.x-dx*lag,y:to.y-dy*lag,s:-along,
        r:.2+radius*Math.sqrt(u),heat:power*(.25+.85*u)};
      if (last) {
        strands.push([pt,last]);
        if (!reduced && i%3===0) {
          const side=((i+tick+b.slot)%2 ? -1 : 1)*radius;
          const curl=.7+.48*Math.sin(age*.61+tick*.08);
          const flick={x:pt.x-dx*8-dy*side*curl,y:pt.y-dy*8+dx*side*curl-4,
            s:pt.s-12,r:.2,heat:.22*power};
          strands.push([pt,flick]);
          blade(c,flick.x,flick.y,flick.x+dx*4,flick.y+dy*4,.15,1.7*u,'#ffb73b');
        }
      }
      last=pt;
      along+=distance;
    }
    if (last && power>0) {
      const start=strands[0]?.[1] || last;
      const stub={x:b.x-(lead+4)*b.dx,y:b.y-b.z-(lead+4)*b.dy,r:4.7,heat:.8*power,s:7};
      strands.push([start,stub]);
      fireSurface(c,strands,tick+b.slot*23);
    }
    flyingSword(c,b,1,tick,lead,reduced);
  }

  function swordDissolve(c,f) {
    const u=unit(f.age/f.duration);
    c.save();
    c.globalAlpha*=1-smooth(u);
    if (u<.6) {
      c.save();
      c.globalAlpha*=1-smooth(u/.6);
      flyingSword(c,f,.65,f.age);
      c.restore();
    }
    for (let i=0;i<12;i++) {
      const dist=2.5*(i-5), scatter=(emberNoise(i+17)-.5)*26*ease(u);
      const x=f.x+f.dx*dist-f.dy*scatter;
      const y=f.y-f.z+f.dy*dist+f.dx*scatter-u*(5+i);
      blade(c,x,y,x+f.dx*4,y+f.dy*4-3,.35,2.8*(1-u),i%3?'#ff8b27':'#fff9a1');
    }
    c.restore();
  }

  function labelSite(labels,x,y,w,h) {
    x=Math.round(Math.max(w,Math.min(Stage.width-w,x)));
    y=Math.round(Math.max(h,Math.min(Stage.height-h,y)));
    const top=Math.floor((y-h)/(h*2+1));
    for (let i=0;i<=labels.length*2+1;i++) {
      const row=y+(h*2+1)*(i<=top?-i:i-top);
      if (row>Stage.height-h || labels.some(p=>Math.abs(p.x-x)<p.w+w && Math.abs(p.y-row)<p.h+h)) continue;
      y=row;
      break;
    }
    labels.push({x,y,w,h});
    return {x,y};
  }

  function burnLabel(c,p,clock,labels) {
    const time=Math.max(0,p.burn.expires-clock)/A.Hz;
    const {x,y}=labelSite(labels,p.x,p.y-p.z-54,28,8);
    c.save();
    c.translate(x,y);
    c.fillStyle='#231723e8';
    c.fillRect(-24,-7,48,14);
    c.fillStyle='#fe8227';
    c.fillRect(-24,6,48*unit(time*A.Hz/outcome('blaze').hit.burn.life),1);
    c.beginPath();
    c.moveTo(-19,3); c.quadraticCurveTo(-23,0,-20,-3);
    c.lineTo(-19,-1); c.lineTo(-17,-6);
    c.quadraticCurveTo(-11,0,-16,3); c.fill();
    c.fillStyle='#ffe571';
    c.fillRect(-19,0,3,3);
    c.font='bold 10px Arial, sans-serif';
    c.textBaseline='middle';
    c.fillStyle=p.burn.stacks===2?'#ffd55f':'#ffa343';
    c.fillText('×'+p.burn.stacks,-14,0);
    c.fillStyle='#fff1d9';
    c.fillText((Math.ceil(time*10)/10).toFixed(1)+'s',2,0);
    c.restore();
  }

  function damageNumber(c,f,labels) {
    const u=unit(f.age/f.duration), field=f.type==='wheelFieldHit';
    const burn=f.type==='burnHit' || field, burst=f.type==='detonateHit';
    const caption=burst ? (f.multiplier>1?'引燃 ×'+f.multiplier+' ':'引燃 ') : f.volley?'齐发 ':'';
    const label=caption+'−'+Number(f.damage.toFixed(2));
    const side=f.dx<0?-1:1;
    const shift=(burst?47:field?11:burn?64:f.slash===2?21:8)*side;
    const w=(caption?14+Math.max(0,caption.length-3)*4:0)+(label.length-caption.length)*4+4;
    const {x,y}=labelSite(labels,f.x+shift,f.y-f.z-(field?32:burn?23:burst?69:52)-9*ease(u),w,8);
    c.save();
    c.translate(x,y);
    c.globalAlpha*=1-smooth((u-.63)/.37);
    const pop=1+(burn?.08:.21)*(1-smooth(u/.22));
    c.scale(pop,pop);
    c.textAlign='center';
    c.textBaseline='middle';
    c.font='900 '+(burn?10:burst?13:12)+'px Arial, "Microsoft YaHei", sans-serif';
    c.lineWidth=3;
    c.strokeStyle='#421522';
    c.fillStyle=burst?'#fff8ad':burn?'#ffa054':f.type==='swordHit'?'#ffebb5':'#ffc060';
    c.strokeText(label,0,0); c.fillText(label,0,0);
    c.restore();
  }

  function fireLabels(c,s,actors) {
    const labels=[],numbers=[];
    for (const p of actors) if (p.burn) burnLabel(c,p,s.clock,labels);
    for (const f of s.fx) {
      if (!['blazeHit','swordHit','burnHit','detonateHit','wheelHit','wheelFieldHit'].includes(f.type)) continue;
      const group=f.volley && numbers.find(other=>other.volley && other.targetId===f.targetId);
      if (group) group.damage+=f.damage;
      else numbers.push({...f});
    }
    for (const f of numbers) {
      if (f.age>f.duration*.70 && numbers.some(n=>n.volley && n.age<f.age && n.targetId===f.targetId)) continue;
      damageNumber(c,f,labels);
    }
  }

  function dummy(c, p, tick) {
    const dx = p.dx || 0, dy = p.dy || 0;
    const air = Math.sqrt(unit(p.z / 32));
    const recoil = unit(p.flash / 23), land = unit(p.recover / 14);
    const give = Math.sin((1 - land) * 1.4 * Math.PI + .4) * land;
    const pivot = 18 * air;
    c.save();
    if (p.bury > 0) {
      // Clip at the original street plane before lowering the body. Its
      // ground marker and the foreground lip remain at their original depth.
      c.beginPath(); c.rect(0, 0, Stage.width, p.y); c.clip();
      c.translate(0, p.bury);
    }
    c.translate(p.x+(p.reaction?.bind?.shiver || 0), p.y - p.z - pivot);
    // Idle spring pivots around the fixed base. No world displacement or
    // change to projectile aim. The impact pose takes full control on hit.
    const sway = p.control ? 0 : .052 * Math.sin(tick * .066 + p.x * .025) * (1 - unit(air + recoil + land));
    c.rotate(sway + dx * (.55 * air + .21 * recoil - .23 * give));
    c.scale(1 + .13 * give, 1 - .24 * give - dy * .08 * recoil);
    if (p.z > 0 && p.roll) {
      // The figure's center sits 18 px above its base. Keep the ordinary
      // recoil pivot intact so starting or ending a spin cannot shift it.
      c.translate(0, pivot - 18);
      c.rotate(p.roll);
      c.translate(0, 18 - pivot);
    }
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
          else jet(c, a, shape);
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

  function actor(c, p, a, tick, hit, guided = false, reviewId, sequence, state) {
    if (p.visualId === 'city-target') return dummy(c, p, tick);
    const m = a && A.actionMotion(a), o = a && outcome(a.outcomeId);
    if (state) guards(c,p,a,state,-1);
    if (o?.id === 'blaze' || o?.id === 'wheel') {
      mannequin(c,p,a,m,tick,null,state?.grip);
      if (state) guards(c,p,a,state,1);
      return;
    }
    const join = guided && a && (reviewId ? A.joins.read(reviewId,sequence?.live) : study(a)), dash = m && (m.role === 'rush' || m.role === 'slide');
    const showTrail = !join || join.effects.includes('trail');
    const old = guided && a?.transition;
    // A committed strike retains its own switch after a follow-up. A dash
    // without a route belongs to the opening of the incoming study.
    const carry = old?.shape && (old.routeId ? A.joins.read(old.routeId)?.effects.includes('strike')
      : showTrail && (old.outcomeId === 'rush' || old.outcomeId === 'slide'));
    function layer(behind) {
      if (carry) release(c, old, old.shape, tick - old.tick, behind);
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
    if (sequence?.bridge || sequence?.settle) {
      const mix=sequence.settle ?? sequence.bridge.weight;
      c.save(); c.globalAlpha*=1-mix;
      A.performance.draw(c,p,sequence); c.restore();
      c.save(); c.globalAlpha*=mix;
      if (sequence.bridge) A.performance.draw(c,p,sequence.bridge);
      else mannequin(c,p,null,null,tick);
      c.restore();
    } else if (sequence) A.performance.draw(c, p, sequence);
    else mannequin(c, p, a, m, tick, join);
    if (a) layer(false);
    if (state) guards(c,p,a,state,1);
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

  // Lab/core.js and Lab/lab.js: ten input ticks of smooth pull-in, then a
  // damped release. Only a displayed street offer can leave a short tail.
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
    } else if (!lens || offer || s.clock < lens.at) {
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

  A.draw = (canvas, game, {debug = false, reducedFx = false} = {}) => {
    const c = canvas.getContext('2d'), s = {...game.state, flights:game.state.flights || [], reducedFx};
    const hit = liveShape(s);
    const reviewId = s.sequence?.id ?? game.reviewId;
    const art = s.sequence && A.arts?.[reviewId];
    const worldTick = s.sequence?.worldTick ?? s.tick;
    const guided = !!((game.config?.guided ?? s.guided) && A.joins);
    const visible = f => !guided || s.practiceId || f.type==='immune' ||
      A.joins.read(f.routeId || reviewId)?.effects.includes(f.type==='dust'?'trail':f.type) !== false;
    const player = projected(s.player), actors = [...s.targets.map(projected), player];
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
    function plants(front) {
      if (art) A.direction.studyPass(c,player,s,front);
      for (const sequence of s.vines || []) {
        if (sequence.vine === s.sequence?.vine) continue;
        A.direction.studyPass(c,player,{targets:s.targets,sequence},front);
      }
    }
    plants(false);
    const rows = s.map.props.map(prop => ({prop, depth:prop.y + prop.h}));
    for (const body of actors) rows.push({body, depth:body.y});
    const lights=fireRows(c,rows,s,player,actors);
    rows.sort((l, r) => l.depth - r.depth);
    for (const {prop, body, draw} of rows) {
      if (draw) draw(c);
      else if (body) {
        const sequence = body === player ? s.sequence : undefined;
        if (sequence && !art) A.wind?.behind(c,player,s);
        const active=body===player?s.action:null;
        const paint=ctx=>actor(ctx,body,active,sequence?s.tick:worldTick,hit,guided,reviewId,sequence,body===player?s:null);
        if (active && active.outcomeId!=='blaze' && active.outcomeId!=='wheel') paint(c);
        else litActor(c,body,lights,paint);
      } else {
        const hidden = actors.some(p => p.x > prop.x - 10 && p.x < prop.x + prop.w + 10
          && p.y < prop.y + prop.h && p.y - p.z > prop.y - 20);
        c.save();
        if (hidden) c.globalAlpha = .51;
        Stage.drawProp(c, prop);
        if (s.map.id === 'city-07' && prop.kind === 'barrier') looseTape(c,prop,worldTick);
        if (lights.length) reflectedEdge(c,prop,lights);
        c.restore();
      }
    }
    for (const f of s.fx) if ((f.type === 'impact' || f.type === 'immune') && visible(f)) cue(c, f);
    if (s.sequence?.id === 'falling' && A.direction?.has('falling','mass',s.sequence))
      A.diveFX.foreground(c,player,s.sequence);
    if (guided) A.direction?.draw(c,player,s,projected);
    plants(true);
    if (!art && s.sequence) A.wind?.front(c,player,s);
    if (amount) vignette(c,canvas,x/Stage.width,y/Stage.height,amount);
    if (!reviewId || s.practiceId || s.sequence?.live) {
      c.save();
      const overHead=s.flights?.some(b=>Math.abs(b.x-player.x)<20 && Math.abs((b.y-b.z)-(player.y-player.z-53))<14);
      if (overHead || ['blaze','wheel'].includes(s.action?.outcomeId)) c.globalAlpha *= .1;
      marker(c,player,s.tick);
      c.restore();
    }
    fireLabels(c,s,actors);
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
  A.preview = (canvas, motionId, phase, blazeStage=1, {reducedFx=false,fieldAge}={}) => {
    const m = motionId==='motion.blaze' ? A.blazeMotion(blazeStage) : motion(motionId);
    if (!m) throw new RangeError('未知动作 ' + motionId);
    const c = canvas.getContext('2d'), {width, height} = canvas;
    const study=m.role==='wheel' && Number.isFinite(fieldAge);
    const u=unit(phase), t=study ? m.wind+1+Math.max(0,Math.round(fieldAge)) : Math.round(u*m.duration);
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
      if (m.role==='blaze') action.blazeStage=blazeStage;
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
    const left = m.role==='wheel' ? (study ? 44 : 98) : radial ? reach + 9 : m.role === 'blaze' ? 101 : 37;
    const right = m.role==='wheel' ? o.hit.range+reach+15 : distance+Math.max(37,reach+(m.role==='blaze'?19:12));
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
    if (m.role === 'blaze') { top = blazeStage===2?133:107; depth = 49; }
    if (m.role === 'wheel') { top = study ? 90 : 140; depth = 65; }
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
    // Nearest sampling also prevents the preview from filtering a texel
    // outside the active rectangle of the reused heat atlas.
    if (m.role==='blaze' || m.role==='wheel') c.imageSmoothingEnabled=false;
    previewFloor(c, width, height, baseline, scroll);
    c.translate(center, baseline); c.scale(scale, scale);
    anchor(c, p);
    if (mark) {
      ring(c, mark, -20, 6, 6, '#86eac7a0', 1);
      ring(c, mark, -20, 2, 2, mint, 1.5);
    }
    if (m.role === 'blaze' || m.role === 'wheel') {
      // Translate the study into street coordinates so the top-edge guard
      // clamp is identical to the normal camera, not pinned to preview y=0.
      const player={...p,y:200};
      c.translate(0,-200);
      const state={player,tick:t,clock:t,flights:[],fx:[],action,reducedFx,
        swords:m.role==='blaze' && blazeStage===1 && t>=m.cancel?{born:m.cancel,slots:[0,1,2]}:null};
      if (m.role==='wheel' && t>m.wind) {
        const {tx:x,ty:y}=A.wheelSample(state,action);
        const origin={x,y,z:0,dx:1,dy:0,reach:o.hit.reach};
        const born=m.wind+1, age=t-born;
        if (age<66) state.fx.push({...origin,type:'wheelImpact',age,duration:66});
        if (age<o.hit.field.life) state.wheelFields=[{...origin,born,expires:born+o.hit.field.life}];
        if (t>=m.duration) state.action=action=null;
      } else if (m.role==='blaze' && blazeStage===2 && t>=o.hit.recast.ground) {
        state.fx.push({type:'blazeScar',x:player.x,y:player.y,z:0,dx:1,dy:0,age:t-o.hit.recast.ground,duration:96});
      }
      const rows=[{depth:player.y}];
      const lights=fireRows(c,rows,state,player,[player]);
      for (const row of rows.sort((a,b)=>a.depth-b.depth)) {
        if (row.draw) row.draw(c);
        // A solo cut has no guided route or review sequence. Pass the
        // sampled wrist and sword formation in the street-state slot.
        else litActor(c,player,lights,ctx=>actor(ctx,player,action,t,hit,false,undefined,undefined,state));
      }
    } else actor(c, p, action, t, hit);
    c.restore();
  };
})();
