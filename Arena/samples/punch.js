// Guided ground dash into M-0006. All offsets are logical pixels, all ages
// are completed world ticks. No retained particles or simulation state.
(() => {
  'use strict';
  const layers = Object.freeze([
    {id:'punch-wake', name:'蹬地回风'},
    {id:'punch-pressure', name:'绕腕风压'},
    {id:'punch-cone', name:'拳锋气浪'},
    {id:'punch-impact', name:'命中破风'},
    {id:'punch-settle', name:'收势落尘'}
  ].map(Object.freeze));
  // The physical trial keeps its original footprints and a neutral palette.
  const ink = '#31383b', grey = '#acb5b5', silver = '#e5e9e8', ice = '#ffffff';
  const unit = x => Math.min(1, Math.max(0, x));

  // Chisel from a broad heel to a single pixel. Rasterize after projection
  // so even diagonal punches keep hard, screen-aligned steps.
  function brush(c, x, y, dx, dy, covered) {
    return (u, v, end, side, width, color) => {
      const x0 = Math.round(x + dx * u - dy * v), y0 = Math.round(y + dy * u + dx * v);
      const ax = Math.round(x + dx * end - dy * side) - x0;
      const ay = Math.round(y + dy * end + dx * side) - y0;
      const across = Math.abs(ax) >= Math.abs(ay), n = Math.max(Math.abs(ax), Math.abs(ay));
      c.fillStyle = color;
      for (let i = 0; i <= n; i++) {
        const t = n ? i / n : 0;
        const w = Math.round(width + (1 - width) * t), offset = w >> 1;
        const px = x0 + Math.round(ax * t), py = y0 + Math.round(ay * t);
        if (covered && covered(px, py)) continue;
        if (across) c.fillRect(px, py - offset, 1, w);
        else c.fillRect(px - offset, py, w, 1);
      }
    };
  }

  // Interrupted slipstreams keep the dash's momentum behind the shoulders.
  // The longer flank slides forward first, then breaks into detached flecks.
  function wake(cut, load, t, seed, dy) {
    for (let i = 0; i < 5; i++) {
      const sign = i % 2 ? 1 : -1;
      const head = -16 - (i * 7 % 11) + load * 13 - t * 1.6;
      const clearance = Math.max(0, -dy) * (9 - 1.5 * i);
      const edge = sign * (4 + i * 3 + (seed >> i & 1) + t * .5 + 5 * (1 - load) + clearance);
      const tail = head - (i === 1 ? 32 : 23 - i * 2) * (1 - t / 9);
      const drift = edge + sign * (2 + i % 3);
      if (i < 2) cut(head - 1, edge, tail - 1, drift, 6, '#697174');
      cut(head, edge, tail, drift, i < 2 ? 4 : 3, grey);
      cut(head, edge, tail + 3, drift, i < 2 ? 2 : 1, i === 1 ? ice : silver);
      cut(head, edge, head + 4, edge - sign * 2, 2, silver);
      if (i % 2) cut(head - 7, edge + sign * 3, tail - 5, drift + sign * 2, 1, silver);
      cut(tail - 3, drift, tail - 5 - (seed >> (i + 2) & 3), drift, 1, silver);
    }
  }

  // Two open folds tighten onto the wrist just behind the projected fist.
  function pressure(cut, load, t, along, side) {
    const wrist = .8 * along * load, bias = .85 * side * load;
    for (let sign = -1; sign <= 1; sign += 2) {
      const u = wrist - t - (sign > 0 ? 2 : 0);
      const v = bias + sign * (20 - 14 * load * load + t);
      cut(u, v, u - 5, v + sign * 5, 4, ink);
      cut(u, v, u - 5, v + sign * 5, 3, silver);
      cut(u - 4, v + sign * 4, u - 10, v + sign * 6, 2, grey);
      cut(u, v, u - 3, v + sign * 3, 1, ice);
      cut(u - 6, v + sign * 7, u - 10, v + sign * 8, 1, silver);
    }
  }

  // The two bevels frame the existing strike and leave the knuckles clear.
  // Their tips stop inside the lane, then shear back over four ticks.
  function cone(cut, reach, dy, t) {
    // North-facing punches must clear the top of the head.
    const front = Math.min(29 - 7 * Math.max(0, dy) ** 2, reach - 1) - t * .65;
    for (let sign = -1; sign <= 1; sign += 2) {
      const rim = sign * 6.6, root = front * .42 + 2 * t;
      cut(front - 4, rim, root, sign * 3, 3, grey);
      cut(front - 4, rim, root, sign * 4, 2, silver);
      cut(front - 4, rim, front, sign * (3 + t), 3, ice);
      cut(front - 6, rim - sign * 2, root + 2, sign * 3, 1, ice);
    }
  }

  // Leave the bullseye open for the shared impact. Only confirmed
  // targets get the broken, forward-biased edge around that cue.
  function impact(cut, t, seed) {
    for (let sign = -1; sign <= 1; sign += 2) {
      const long = sign === (seed & 1 ? 1 : -1);
      const u = (long ? 6 : 3) + 11 * t, v = sign * (5 + 9 * t);
      const end = u + (long ? 13 : 8) * (1 - t);
      const side = v + sign * (long ? 8 : 12) * (1 - t);
      cut(u, v, end, side, 6, ink);
      cut(u, v, end, side, 4, '#d9dede');
      cut(u, v - sign, end - 2, side - sign, 2, '#ffffff');
      cut(u - 5, v + sign * 5, u - 8, side + sign * 3, 3, silver);
      cut(end + 2, side + sign, end + 4, side + sign * 2, 2, ice);
      if (long) cut(u + 4, v - sign * 3, end + 2, v - sign, 3, silver);
      else cut(u + 6, v, end + 3, side - sign * 4, 1, ice);
    }
  }

  function settle(c, ctx, t) {
    const {x,y,dx,dy,seed} = ctx;
    const drag = t * (2 - t);
    if (t < .45) {
      const skid = brush(c, x - dx * 8 - dy * 5, y - dy * 4.5 + dx * 2.6 - 1, dx, dy);
      const heel = -15 * t;
      skid(heel, 0, heel - 15 + 28 * t, 1, 3, grey);
      skid(heel, 0, heel - 9 + 17 * t, 0, 1, ice);
    }
    for (let i = 0; i < 8; i++) {
      const bits = Math.imul(seed + i + 1, 0x9e3779b1) >>> 16;
      const along = -8 - (bits & 3) - drag * (9 + (bits & 15));
      const side = 5 + (i % 2 ? 1 : -1) * (1 + (bits >> 2 & 3) + drag * (bits >> 4 & 7));
      const px = Math.round(x + dx * along - dy * side);
      const py = Math.round(y + .56 * dy * along + .53 * dx * side);
      const phase = unit(t * (1 + (bits >> 7 & 7) * .09));
      const h = Math.round(4 * phase * (1 - phase) * (3 + (bits >> 10 & 7)));
      c.fillStyle = ink;
      c.fillRect(px - 1, py, 3, 1);
      c.fillStyle = i % 3 ? '#bebbb4' : silver;
      c.fillRect(px, py - h - 1, i % 3 ? 2 : 1, h > 3 && i % 2 ? 2 : 1);
    }
  }

  // C's wind moves along independently timed paths in the frame of the
  // striking shoulder. Each knot is [tick from contact, x, y, half-width].
  // Air in the upper stream overtakes the hand first. The second stream
  // catches the ground, rolls up past the target and tears free much later.
  const crest = [
    [-18,-96,12,1],[-13,-79,-11,2],[-9,-54,-24,4],[-5,-29,-16,3],
    [-2,-12,-5,4],[0,0,-7,6],[2,20,-19,8],[5,46,-28,6],
    [8,65,-25,5],[11,70,-13,4],[14,61,-8,3],[17,56,-16,2],
    [20,68,-21,1.7],[25,89,-18,.5]
  ];
  const skim = [
    [-15,-85,3,1],[-9,-55,16,3],[-5,-28,11,2],[-1,-4,4,4],
    [1,8,8,6],[4,28,17,7],[7,47,22,5],[11,69,16,4],
    [15,83,4,3],[18,79,-4,2.5],[21,73,0,1.8],[26,93,8,.5]
  ];
  const slip = [
    [-10,-59,-1,1],[-6,-35,-14,2],[-3,-20,-6,3],[0,-3,-3,3],
    [3,12,-18,5],[6,32,-25,4],[9,54,-17,3],[13,68,-3,2],
    [19,86,-7,1],[24,94,-16,.4]
  ];
  const ground = [
    [-9,-107,-6,.3],[-6,-94,10,2],[-2,-70,18,4],[1,-45,15,4.5],
    [4,-26,8,3],[7,-5,14,4],[9,16,24,3.3],[13,51,25,2.3],
    [17,70,19,1.7],[22,76,13,.5]
  ];

  function along(path, t) {
    let i = 1;
    while (i < path.length-1 && t > path[i][0]) i++;
    const a = path[i-1], b = path[i], before = path[i-2] || a, after = path[i+1] || b;
    const span = b[0]-a[0], u = unit((t-a[0])/span), v = 1-u;
    function axis(k) {
      const left = (b[k]-before[k])/(b[0]-before[0]), right = (after[k]-a[k])/(after[0]-a[0]);
      return a[k]+(b[k]-a[k])*u*u*(3-2*u)+span*u*v*(left*v-right*u);
    }
    return [axis(1),axis(2),a[3]*v+b[3]*u];
  }

  // Trace only the moving packet, then turn its local normals into the two
  // unequal edges. A curl can overturn without stretching the rest of the wake.
  function sweep(c, path, tail, tip, width, color, offset = 0) {
    const from = Math.max(tail,path[0][0]), to = Math.min(tip,path.at(-1)[0]);
    if (from >= to) return;
    const count = Math.ceil((to-from)*3)+4, inner = [];
    let point = along(path,from), prev = point;
    c.beginPath();
    for (let i = 0; i <= count; i++) {
      const u = i/count, next = along(path,from+(to-from)*Math.min(1,(i+1)/count));
      const dx = next[0]-prev[0], dy = next[1]-prev[1];
      const length = Math.hypot(dx,dy) || 1;
      const nx = -dy/length, ny = dx/length;
      const w = width * point[2] * Math.sin(Math.PI*u) * (.4+u);
      const x = point[0]+offset*nx, y = point[1]+offset*ny;
      c.lineTo(x+w*nx,y+w*ny);
      inner.push(x-w*nx,y-w*ny);
      prev = point;
      point = next;
    }
    for(let i=inner.length-2;i>=0;i-=2)c.lineTo(inner[i],inner[i+1]);
    c.fillStyle=color;c.fill();
  }

  const air = '#edfff6', foam = '#8cf8d2', green = '#3cbaa4';
  function packet(c,path,tail,tip,weight,side) {
    sweep(c,path,tail,tip,weight*1.12,'#155d5bc9');
    sweep(c,path,tail+.8,tip,weight,'#3cc0abdd');
    sweep(c,path,tail+1.7,tip-.12,weight*.58,foam,side*1.3);
    sweep(c,path,tail+3,tip-.4,weight*.24,air,side*2.1);
  }

  // The compressed leading edge separates at the centre as it runs out
  // of air. Its upper lip overturns first, the lower lip catches the road.
  function front(c, t) {
    const x = 14+82*(1-(1-t/16)**2.6), gap = 16*unit((t-2)/9);
    const top = [
      [-3,x-38,-21-t,.5],[-1,x-19,-23-t,4.5],
      [1,x-4,-15-.5*t,6],[3,x,-gap,3],[5,x-3,6,1]
    ];
    const base = [
      [-2,x-4,-3,1],[0,x-1,gap*.83,4],[2,x-5,12+.35*t,5.5],
      [4,x-18,20+t*.3,3.4],[6,x-35+t*.4,19,.5]
    ];
    const peel=unit((t-3)/10);
    packet(c,top,-3+2*peel,3-1.8*peel,1,-1);
    packet(c,base,-.8+2.5*peel,5.6,.9,-1);
    sweep(c,top,-1,3-2*peel,.19,air,-6);
  }

  function behind(c,p,sequence,on) {
    const t = sequence.t-sequence.contact;
    if (t < -9 || t >= 28) return;
    // Evaluate the release pose even during recoil. The departing pressure
    // must continue past the target instead of being reeled back to the glove.
    const anchor = globalThis.Arena.performance.hand(p,{...sequence,t:sequence.contact});
    c.save();c.translate(anchor.x,anchor.y);
    if (sequence.live) c.rotate(Math.atan2(sequence.dy,sequence.dx));
    const alpha = c.globalAlpha;
    if (on('mass')) {
      const load = unit((t+10)/9), release = unit((t+1)/3);
      // The last parcel sweeps forward from the trailing heel after the
      // shoulder has turned. It only leaves the pavement beyond the dummy.
      c.globalAlpha=alpha*unit((t+6)/7)*unit((23-t)/15);
      packet(c,ground,t-9,t+1,.83,1);
      sweep(c,ground,t-7,t+2.5,.19,foam,6);
      c.globalAlpha = alpha*load*unit((23-t)/17);
      packet(c,crest,t-9,t+2.2*release,1.04,-1);
      sweep(c,crest,t-8,t+3.5*release,.17,air,-6+4*unit(t/10));
      c.globalAlpha = alpha*load*unit((28-t)/19);
      packet(c,skim,t-8,t+1.9*release,.89,1);
      sweep(c,skim,t-5,t+2.8*release,.19,foam,6);
      // A delayed third thread crosses the gap left by the first crest.
      c.globalAlpha=alpha*unit((t+4)/6)*unit((21-t)/15);
      sweep(c,slip,t-8,t+release,.53,foam);
      sweep(c,slip,t-5,t+2*release,.21,air,-1.5);
      if(t>=0 && t<14){
        c.globalAlpha=alpha*unit((14-t)/11);
        front(c,t);
      }
    }
    if (on('sparks')) {
      for(let i=0;i<18;i++){
        const delay=(i*7%13)*.6, age=t+1-delay;
        if(age<0 || age>18)continue;
        const u=age/18, s=i%3===0?1:-1, path=s>0?skim:crest;
        const flight=age*(.75+i%4*.14);
        c.globalAlpha=alpha*unit(age/2)*unit((18-age)/8);
        sweep(c,path,flight-.8-(i%5)*.33,flight+.75,.13+.06*(i%3),
          i%4?foam:air,s*(4+(i*11%19)*Math.sin(Math.PI*u*.88)));
      }
    }
    c.restore();
  }

  // The backwash breaks off at the planted rear foot, well before the
  // detached upper and lower pressure fronts have completed their travel.
  const wash = [
    [-10,-6,-8,1],[-6,-13,2,2],[-3,-32,11,3],[0,-51,14,3.8],
    [4,-66,7,3],[7,-62,-2,2],[10,-50,1,1.5],[15,-43,7,.5]
  ];
  const bow = [
    [-4,-17,-6,1],[-2,-8,-7,2],[0,0,-6,2.5],[2,8,-2,3.5],
    [4,11,7,2.8],[6,7,12,2],[9,-2,13,.8],[12,-9,9,.2]
  ];
  const cuff = [
    [-11,-22,2,.3],[-8,-16,7,1.3],[-6,-9,3,2],[-4,-7,-5,2],
    [-2,-12,-7,1.2],[0,-12,-2,1.3],[2,-7,5,2.3],[4,0,6,1.4],
    [7,4,1,1],[10,8,-4,.2]
  ];

  function windPunch(c, ctx) {
    const {sequence, enabled, targets} = ctx;
    const t = sequence.t - sequence.contact;
    if (t < -9 || t >= 29) return;
    const hand = globalThis.Arena.performance.hand(ctx, sequence);
    function turn(){ if (sequence.live) c.rotate(Math.atan2(sequence.dy,sequence.dx)); }
    const alpha = c.globalAlpha;
    c.save();
    try {
      if (enabled('punch-wake') && t >= -7 && t < 16) {
        c.save();c.translate(ctx.x,ctx.y-ctx.z-15);
        turn();
        c.globalAlpha=alpha*unit((t+8)/6)*unit((16-t)/12);
        packet(c,wash,t-7,t+1,.68,1);
        sweep(c,wash,t-6,t+3,.22,air,-4);
        c.restore();
      }
      if (enabled('punch-pressure') && t < 8) {
        // A corkscrew runs down the wrist and slides off over the knuckles.
        c.save();c.translate(hand.x,hand.y);
        turn();
        c.globalAlpha=alpha*unit((t+10)/5)*unit((8-t)/7);
        sweep(c,cuff,t-5,t+5,1.15,green,-.5);
        sweep(c,cuff,t-4,t+4,.62,air);
        c.restore();
      }
      if (enabled('punch-cone') && t >= 0 && t < 12) {
        c.save();c.translate(hand.x,hand.y);
        turn();
        c.globalAlpha=alpha*unit((12-t)/10);
        sweep(c,bow,t-5,t+4,.75,green);
        sweep(c,bow,t-4,t+3.5,.42,air,-.9);
        c.restore();
      }
      if (enabled('punch-impact') && t >= 0 && t < 18 && ctx.hit) {
        for (const target of targets) {
          // The dummy slides into the wake. Its recoil must not carry the
          // trailing fragments at the same speed as the leading edge.
          const slipback=1.35*Math.max(0,t-3);
          c.save();
          if (sequence.live) {
            c.translate(target.x,target.y-target.z-21);
            turn(); c.translate(9-slipback,0);
          } else c.translate(target.x+9-slipback,target.y-target.z-21);
          c.globalAlpha=alpha*unit((18-t)/14);
          sweep(c,crest,t-1,t+2.3,.31,foam,3);
          sweep(c,crest,t-.3,t+2.4,.14,air,4);
          if(t>1)sweep(c,skim,t-3,t+.7,.28,air,-2);
          c.restore();
        }
      }
      if (enabled('punch-settle') && t >= 0) {
        c.globalAlpha = alpha * .86 * unit((29 - t) / 16);
        settle(c, ctx, t / 29);
      }
    } finally {
      c.restore();
    }
  }

  function draw(c, ctx) {
    const {age,wind,active,duration,reach,dx,dy,seed} = ctx;
    if (age < 1 || age >= duration) return;
    if (ctx.sequence?.id === 'drive') return windPunch(c, ctx);
    const beat = age - wind - 1, t = Math.max(0, beat);
    const stream = beat < 8 && ctx.enabled('punch-wake');
    const fold = beat < 5 && ctx.enabled('punch-pressure');
    const edge = beat >= 0 && beat < Math.min(active, 4) && ctx.enabled('punch-cone');
    const hit = beat >= 0 && beat < active + 3 && ctx.hit && ctx.targets.length && ctx.enabled('punch-impact');
    const dust = beat >= 0 && ctx.enabled('punch-settle');
    if (!(stream || fold || edge || hit || dust)) return;

    const load = unit(age / (wind + 1)), alpha = c.globalAlpha;
    const x = ctx.x, y = ctx.y - ctx.z - 25;
    // The scene has already been painted. Reserve the marker, head and
    // right glove using M-0006's extension, north-facing hand opening and
    // .56 forward / .53 sideways projection from Kinetics/poses.js.
    const lead = 9 * load * load, hand = 3 + Math.abs(dy) * (dy < 0 ? 5 : 2);
    const hx = x + dx * lead + dy * .7, hy = y - 8 + dy * lead * .56;
    const kx = x + dx * 27 - dy * hand, ky = y - 1 + dy * 27 * .56 + dx * hand * .53;
    const covered = (px, py) => (px - hx) ** 2 + (py - hy) ** 2 < 85 ||
      (px - x) ** 2 + (py - y + 28) ** 2 < 36 ||
      (beat >= 0 && (px - kx) ** 2 + (py - ky) ** 2 < 20);
    const cut = brush(c, x, y, dx, dy, covered);
    c.save();
    try {
      if (stream) {
        c.globalAlpha = alpha * (.35 + .5 * load) * (1 - t / 8);
        wake(cut, load, t, seed, dy);
      }
      if (fold) {
        c.globalAlpha = alpha * load * (1 - t / 5);
        pressure(cut, load, t, (kx - x) * dx + (ky - y) * dy, (ky - y) * dx - (kx - x) * dy);
      }
      if (edge) {
        c.globalAlpha = alpha * (1 - t / 4);
        cone(cut, reach, dy, t);
      }
      if (hit) {
        const progress = t / (active + 3);
        c.globalAlpha = alpha * (1 - progress);
        for (const target of ctx.targets)
          impact(brush(c, target.x, target.y - target.z - 20, dx, dy, covered), progress, seed);
      }
      if (dust) {
        const progress = t / (duration - wind - 1);
        c.globalAlpha = alpha * .8 * (1 - progress * progress);
        settle(c, ctx, progress);
      }
    } finally {
      c.restore();
    }
  }

  globalThis.Arena.punchFX = Object.freeze({layers, draw, behind});
})();
