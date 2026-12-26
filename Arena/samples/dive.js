// Lane B · BODY-001 / M-0012. Every drawing is sampled from the current cast.
(() => {
  'use strict';
  const layers = Object.freeze([
    {id:'dive-shear', name:'俯冲风切'},
    {id:'dive-crown', name:'触地迸光'},
    {id:'dive-cracks', name:'路面崩裂'},
    {id:'dive-rubble', name:'腾空碎石'},
    {id:'dive-dust', name:'贴地尘浪'}
  ].map(Object.freeze));
  const ink = '#191e26';
  const unit = n => Math.min(1, Math.max(0, n));
  const round = Math.round;

  // Each paving stone is two solid prisms with one shared fracture. Local
  // axes are outward, toward the camera and up. Build the meshes once.
  function block(outline, length, width, thickness) {
    const rim = outline.map(([u,v]) => [u*length, v*width, 0]);
    const n = rim.length;
    const vertices = rim.concat(rim.map(([x,y]) => [x,y,-thickness]));
    const top = rim.map((_,i) => i);
    const faces = [top, top.map(i => i+n).reverse()];
    for (let i = 0; i < n; i++) {
      const j = (i+1)%n;
      faces.push([i, i+n, j+n, j]);
    }
    return {vertices, faces};
  }

  // Ground hinge, depth, dimensions, wave arrival, break time, maximum
  // angle, free flight, outward throw, additional lift, landing rotation.
  const slabs = [
    [-15,-23,59,44,15, 0,5,1.1,20,46,39, 1],
    [ 21,-20,54,41,15, 1,6,.94,18,48,30,-1],
    [-59,-12,38,32,11, 4,5,.83,16,30,23,-1],
    [ 65, -4,37,30,11, 6,4,.66,14,27,16, 1],
    [ 34, 11,44,31,13, 3,6,.94,18,44,28, 1],
    [-29, 16,46,35,12, 2,7,.76,17,43,23,-1],
    [ 16, 44,31,26,10, 4,5,.55,14,29,12,-1],
    [-14, 51,33,21,10, 6,6,.44,12,30, 8, 1]
  ].map(([x,y,l,w,h,delay,split,angle,life,travel,lift,spin]) => {
    const joint = .41 + x%5 * .027, a = [joint,-.5], b = [joint+.13,.5];
    const root = block([[0,-.22],[.12,-.5],a,b,[.08,.32]],l,w,h);
    const head = block([a,[.77,-.5],[1,-.23],[.91,.31],[.72,.5],b],l,w,h);
    const depth=unit((y+32)/83), yaw=(y<0?-.58:.31)*(.8+Math.abs(x)%7*.07);
    const reach=l*.72*Math.cos(angle)+h*.5*Math.sin(angle);
    const splitX=Math.abs(x)+reach*Math.cos(yaw), splitY=y+reach*Math.sin(yaw);
    return {x,y,l,w,h,delay,split,angle,life,travel,lift,spin,root,head,depth,yaw,splitX,splitY};
  });

  const tones = ['#202632','#2c3039','#414345','#55534e','#716959','#897f70','#a79882','#bbae94','#dcd0b3'];
  function facet(c, points, color) {
    c.beginPath();
    for (const p of points) c.lineTo(p[0],p[1]);
    c.closePath(); c.fillStyle = color; c.fill();
  }

  function stone(c, mesh, side, origin, tilt, roll, yaw, axis = 0, half = 0) {
    const ct=Math.cos(tilt), st=Math.sin(tilt), cr=Math.cos(roll), sr=Math.sin(roll);
    const cy=Math.cos(yaw), sy=Math.sin(yaw);
    const vertices = mesh.vertices.map(([x,y,z]) => {
      // The detached part tumbles about its centre. No vertex is scaled.
      const u=(x-axis)*ct-(z+half)*st, v=(x-axis)*st+(z+half)*ct;
      const d=y*cr-v*sr;
      return [origin[0]+u*cy-d*sy, origin[1]+u*sy+d*cy, origin[2]+y*sr+v*cr];
    });
    const projected = vertices.map(([x,y,z]) => [x, .49*y-z]);
    for (const [i,face] of mesh.faces.entries()) {
      const [a,b,d] = face.map(j => vertices[j]);
      const u=b[0]-a[0], v=b[1]-a[1], w=b[2]-a[2];
      const dx=d[0]-a[0], dy=d[1]-a[1], dz=d[2]-a[2];
      const nx=v*dz-w*dy, ny=w*dx-u*dz, nz=u*dy-v*dx;
      if (ny+.49*nz <= 0) continue;
      const sun = (-.42*nx*side+.26*ny+.86*nz)/Math.hypot(nx,ny,nz);
      const tint = Math.min(8, Math.max(0,round(3.3+4.4*sun)-(i===1?2:0)));
      const ps=face.map(j=>projected[j]);
      facet(c,ps,tones[tint]);
      // A chipped bevel catches the light. Layering wraps around the sides.
      const [p,q,r] = ps, last = ps.at(-1);
      const mix = (a,b,k) => [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];
      if (i>=2) {
        facet(c,[p,last,mix(last,r,.23),mix(p,q,.14)],tones[Math.min(8,tint+2)]);
        facet(c,[mix(p,q,.72),mix(last,r,.49),mix(q,r,.55)],tones[Math.max(0,tint-2)]);
      } else {
        facet(c,[p,q,r,mix(q,last,.23)],tones[Math.min(8,tint+1)]);
        facet(c,[last,mix(q,last,.38),mix(p,r,.43)],tones[Math.max(0,tint-2)]);
      }
    }
  }

  function heave(c, t, foreground) {
    if (!foreground && t < 40) {
      // Dark recess under the upturned pavement. The inner edge stays down
      // while successive sections of the lip tear away from the impact.
      c.save();
      c.globalAlpha*=unit((40-t)/14);
      for (let i=0;i<17;i++) {
        const radius=44+i*19%24, angle=i*Math.PI*2/17;
        const u=unit((t+1-(i*7%5)*.5)/4);
        if (!u) continue;
        const at=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r*.48];
        const a=at(angle,13), b=at(angle+.37,14);
        const d=at(angle+.35,14+(radius-14)*u), e=at(angle+.09,14+(radius-6)*u);
        facet(c,[a,b,d,e],i%2?'#24292e':'#303133');
        facet(c,[e,d,at(angle+.2,radius*.71*u)],i%2?'#494845':'#656054');
      }
      c.restore();
    }
    for (const s of slabs) {
      const {x,y,l,w,h,delay,split,angle,life,travel,lift,spin} = s;
      const age=t-delay, free=age-split, u=unit(free/life);
      if (age<0 || free>=life+12 || (foreground!=null && foreground!==(y>0))) continue;
      const side=Math.sign(x), r=Math.abs(x), {depth,yaw,splitX,splitY} = s;
      const tilt=angle*(1-(1-unit((age+1)/(split+1)))**2);
      const drop=unit(free/(split+5)), bounce=unit((free-life)/5);
      const cx=l*.72, half=h*.5;
      const end=splitX+travel*u+4*bounce, near=splitY+(depth-.37)*23*u;
      const altitude=(cx*Math.sin(angle)-half*Math.cos(angle))*(1-u)+4*lift*u*(1-u)
        + half*u+14*bounce*(1-bounce);
      c.save(); c.scale(side,1);
      c.globalAlpha*=unit((age+1)/2)*unit((life+12-free)/9);
      facet(c,[[r-5,y*.49],[r+l*.71,y*.49-w*.22],[r+l,y*.49+1],
        [r+l*.36,y*.49+w*.31],[r-2,y*.49+w*.18]],'#141b21a6');
      if (free>0) {
        c.fillStyle='#161c22ac'; c.beginPath();
        c.ellipse(end,near*.49,l*.34,w*.2,0,0,Math.PI*2); c.fill();
      }
      const base=[r,y,0];
      stone(c,s.root,side,base,tilt*(1-drop**2),0,yaw);
      if (free<=0) stone(c,s.head,side,base,tilt,0,yaw);
      else stone(c,s.head,side,[end,near,altitude],angle+(spin*Math.PI-angle)*u+.19*Math.sin(Math.PI*bounce),
        .91*spin*Math.sin(Math.PI*u),yaw+(.64+depth*.61)*spin*u,cx,half);
      c.restore();
    }
  }

  // A double taper on the dominant pixel axis. Merge identical adjacent spans
  // so even a tall, near-vertical cut takes only a handful of rectangles.
  function cut(c, color, x, y, tx, ty, width, peak = .32) {
    const tall = Math.abs(ty - y) > Math.abs(tx - x);
    const start = round(tall ? y : x), end = round(tall ? ty : tx);
    const a = tall ? x : y, b = tall ? tx : ty;
    const n = Math.abs(end - start), step = end < start ? -1 : 1;
    if (!n) return;
    c.fillStyle = color;
    let from = 0, edge = round(a), size = 1;
    for (let i = 1; i <= n + 1; i++) {
      const u = i / n;
      const w = Math.max(1, round(width * Math.min(u / peak, (1 - u) / (1 - peak))));
      const e = round(a + (b - a) * u - (w - 1) * .5);
      if (e === edge && w === size && i <= n) continue;
      const pos = start + step * (step < 0 ? i - 1 : from);
      if (tall) c.fillRect(edge, pos, size, i - from);
      else c.fillRect(pos, edge, i - from, size);
      from = i; edge = e; size = w;
    }
  }

  // Thin air trails follow the still-airborne body and fold at the floor.
  function shear(c, s, t, alpha) {
    const fall = unit(s.age / Math.max(1, s.wind)) ** 2;
    const tail = 1 - unit(t / 3);
    const height = (16 + 40 * fall + s.dy * 6) * tail;
    c.globalAlpha = alpha * unit(s.age / 6) * tail * .87;
    for (let side = -1; side <= 1; side += 2) {
      const lead = side * s.dx;
      const x = side * (18 + 5 * (1 - fall)) + s.dx * 3;
      const y = -s.z - 20 + 18 * fall + lead * 2;
      const dx = (side * (6 + 5 * fall) - s.dx * 23 * fall) * tail;
      cut(c, '#596469a6', x + side, y, x + dx + 3 * side, y - height, 4 + 5 * fall);
      cut(c, '#acb7b8', x, y, x + dx, y - height * .91, 2 + 3 * fall);
      cut(c, '#eef0e6', x, y, x + dx * .69 - side, y - height * .69, 2, .24);
      for (let i = 0; i < 4; i++) {
        const k = ((s.seed % 29 + 11 * i + 2 * s.age + side) % 29) / 29;
        const px = x + side * (6 + (i * 7) % 9) + k * dx;
        const py = y - 3 - k * height;
        cut(c, '#d4dbd6', px, py, px + dx * .14, py - height * .14, 1);
      }
    }
  }

  // A pressure front races over the perspective plane. Its leading edge
  // fractures into independently traveling segments as it leaves the crater.
  function wave(c,p,sequence) {
    const t=sequence.t-sequence.contact;
    if (t<0 || t>=18 || p.z>0) return;
    c.save(); c.translate(sequence.impactX ?? p.x,sequence.impactY ?? p.y);
    const alpha=c.globalAlpha;
    for (let i=0;i<28;i++) {
      const angle=i*Math.PI/14, u=unit((t+1-(i%4)*.6)/(12+i%6));
      if (u<=0 || u>=1) continue;
      const radius=11+(88+i*13%26)*(1-(1-u)**2);
      const edge=a=>[radius*Math.cos(a),radius*Math.sin(a)*.39];
      const a=edge(angle), b=edge(angle+.11), d=edge(angle+.205);
      const inner=1-(.21-.17*u)*(1-u);
      c.globalAlpha=alpha*(1-u*u);
      facet(c,[a,b,d,[d[0]*inner,d[1]*inner],[b[0]*inner,b[1]*inner-1]],
        i%3?'#e2d4b8':'#f7f1dc');
      if (i%3===0) cut(c,'#c7c1b4',b[0],b[1],b[0]*1.13,b[1]*1.12-6*(1-u),2);
    }
    c.restore();
  }

  // Only the front group occludes the performer. Use the original floor
  // coordinate so the rocks stay put when the player pushes back up.
  function foreground(c,p,seq) {
    if (p.z>0 || seq.t<seq.contact) return;
    c.save(); c.translate(seq.impactX ?? p.x,seq.impactY ?? p.y);
    heave(c,seq.t-seq.contact,true);
    c.restore();
  }

  // Broken paving in fractions of the contact radius. The depth
  // axis is compressed once here. Keep the rear spokes clear of the crouch.
  const seams = [
    [-.29,-.16, -.51,-.38, -.57,-.30, -.88,-.44],
    [-.19, .22, -.42, .32, -.56, .27, -.90, .39],
    [-.06, .33, -.27, .57, -.22, .68, -.48, .83],
    [ .10, .34,  .13, .58,  .29, .67,  .23, .95],
    [ .26, .21,  .52, .41,  .58, .34,  .78, .58],
    [ .36,-.06,  .59,-.18,  .68,-.11,  .96,-.19],
    [ .41,-.25,  .51,-.49,  .48,-.56,  .66,-.72]
  ];
  function cracks(c, s, t, alpha) {
    const r = s.reach * 1.79, depth = s.reach * .84;
    for (let i = 0; i < seams.length; i++) {
      const path = seams[i];
      for (let j = 0; j < 6; j += 2) {
        const u = unit((t + 1 - j * 1.1) / 2.5);
        if (!u) break;
        const x = r * path[j], y = depth * path[j + 1];
        const tx = x + (r * path[j + 2] - x) * u;
        const ty = y + (depth * path[j + 3] - y) * u;
        c.globalAlpha = alpha * (1 - j * .08);
        cut(c, '#c7baa1', x, y + 1, tx, ty + 1, 5 - j);
        cut(c, ink, x, y, tx, ty, 5 - j * .85);
        if (j === 2) {
          cut(c, ink, x, y, x * (1 + .35 * u), y * (1 - .45 * u), 2);
          cut(c, '#736c5f', x, y + 1, tx, ty + 1, 1);
        }
      }
    }
  }

  function floor(c,p,s) {
    const seq=s.sequence, t=seq.t-seq.contact;
    if (p.z>0 || t<0 || t>=41 || !s.action) return;
    const {reach}=globalThis.Arena.outcomeById(s.action.outcomeId).hit;
    c.save();c.translate(seq.impactX ?? p.x,seq.impactY ?? p.y);
    cracks(c,{reach},t,c.globalAlpha*unit((41-t)/15));
    c.restore();
  }

  // A short fan of chalk dust at the broken lip. Leave a gap for the hands.
  const fan = [
    [.35, 4, .67, -17, 4], [.48, 5, 1.07, -9, 5], [.55, 4, 1.46, 0, 3],
    [.31, 7, 1.58, 9, 5], [.24, 9, 1.18, 17, 4], [.19, 10, .76, 24, 4]
  ];
  function crown(c, s, t, alpha) {
    const u = t / s.active, r = s.reach;
    c.globalAlpha = alpha * (1 - u * u);
    for (let side = -1; side <= 1; side += 2) {
      for (let i = 0; i < fan.length; i++) {
        const f = fan[i], k = u * .88;
        const end = side * r * f[2] * (.6 + .4 * Math.sqrt(u));
        const top = (f[3] + side * (i % 3 - 1) * 3) * (1 - .24 * u + side * s.dx * .09);
        const x = side * r * f[0] * (1 - k) + end * k;
        const y = f[1] * (1 - k) + top * k;
        const w = f[4] * (1 - u);
        cut(c, '#5b5850', x, y + 1, end, top + 1, w + 2);
        cut(c, '#beb59f', x, y, end, top, w);
        cut(c, '#f3eedc', x, y, x + (end - x) * .68, y + (top - y) * .68, w * .48);
      }
    }
  }

  // Hand-cut pixel clusters stored as horizontal runs. Build them once, never
  // allocate a per-frame particle list or retain anything from a previous cast.
  function tile(rows) {
    const spans = [];
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length;) {
        let end = x + 1;
        while (row[end] === row[x]) end++;
        if (row[x] !== ' ') spans.push([x, end, y, +row[x]]);
        x = end;
      }
    }
    return spans;
  }
  function stamp(c, spans, colors, x, y, sx, sy) {
    for (let i = 0; i < spans.length; i++) {
      const run = spans[i], left = round(x + run[0] * sx), top = round(y + run[2] * sy);
      const w = round(x + run[1] * sx) - left, h = round(y + (run[2] + 1) * sy) - top;
      if (!w || !h) continue;
      c.fillStyle = colors[run[3]];
      c.fillRect(w < 0 ? left + w : left, top, Math.abs(w), h);
    }
  }
  const chips = [
    tile(['  333 ', ' 32221', '122110', ' 0110 ', '  00  ']),
    tile(['  33 ', ' 3221', ' 1210', ' 110 ', ' 010 ', '  0  ']),
    tile([' 333  ', '322221', '011110', '  000 '])
  ];
  const shale = [ink, '#454444', '#807568', '#c4b79f'];
  const grit = [ink, '#394047', '#727574', '#b1b5aa'];
  function rubble(c, s, t, alpha) {
    for (let i = 0; i < 18; i++) {
      const slab = slabs[i % slabs.length], side = Math.sign(slab.x);
      const bits = Math.imul(s.seed + i * 131, 0x9e3779b1) >>> 0;
      const life = 13 + ((bits >>> 20) & 7), age = t - slab.delay - (i >> 3) * 2;
      if (age < 0 || age > life + 10) continue;
      const u = unit(age / life), bounce = unit((age - life) / 6);
      const h = .42 * (life * life * u * (1 - u) + 36 * bounce * (1 - bounce));
      const start = Math.abs(slab.x) + 5 + (bits >>> 24) % 13;
      const x = side * (start + Math.min(114 - start,30 + i * 19 % 42) * u + 5 * bounce);
      const y = slab.y * .49 + ((bits >>> 12) % 19 - 7) * (.6 + .4 * u);
      c.globalAlpha = alpha * unit((life + 10 - age) / 6);
      if (i < 10) {
        const k = (1.6 - .22 * (i % 4)) * (y < 0 ? .73 : 1);
        const frame = (i + Math.floor(Math.min(age, life + 5) / (3 + i % 3))) % chips.length;
        cut(c, '#10171cc0', x - 4 * k, y, x + 4 * k, y, 3);
        stamp(c, chips[frame], i % 3 ? shale : grit, x - 3 * k * side, y - h - 4 * k, k * side, k);
      } else {
        cut(c, ink, x - 1, y - h, x + 2, y - h, 3);
        cut(c, '#baaf99', x - 1, y - h - 1, x + 1, y - h - 1, 2);
      }
    }
  }

  // The first ground roll outruns the plates. The shorter rolls start
  // independently on each slab's landing and fold back on themselves.
  function cloud(c,x,y,side,u,size,alpha) {
    if (u<=0 || u>=1) return;
    const roll = Math.PI*u;
    c.globalAlpha=alpha * unit(u*7) * (1-u*u);
    for (let j=0;j<6;j++) {
      const phase=roll*(1+j*.12)+j*1.1;
      const r=size*(1+j%3*.21)*Math.sin(roll*.85);
      const px=x+side*(j*2.7+5*Math.cos(phase)+5*u);
      const py=y-size*u*(1+j*.21)-r*(.5+.42*Math.sin(phase));
      c.fillStyle=j%2?'#a39c8994':'#807f78ad';
      c.beginPath();c.ellipse(px,py,1.45*r,.79*r,.2*Math.sin(phase),0,Math.PI*2);c.fill();
      cut(c,'#d7cbb397',px-r,py-r*.5,px+r*.47,py-r*.72,2);
    }
    cut(c,'#b9af9e',x-side*size,y,x+side*size*2.5,y-2,2);
  }
  function dust(c, s, t, alpha, end) {
    for (let i=0;i<4;i++) {
      const side=i%2?1:-1, row=i>>1;
      const u=(t-2-row*4)/(27+row*5);
      const x=side*s.reach*(.37+(1.16-.22*row)*u*(2-u));
      cloud(c,x,row*14+side*3,side,u,6+row*2,.86*alpha);
    }
    for (const slab of slabs) {
      const {x,depth,delay,split,life,travel,splitX,splitY} = slab;
      const landing=delay+split+life;
      if (t<=landing) continue;
      const side=Math.sign(x), u=(t-landing)/Math.min(17,end-landing);
      const px=splitX+travel, py=.49*(splitY+(depth-.37)*23);
      cloud(c,side*px,py,px>93?-side:side,u,4+3*depth,alpha*.84);
    }
  }

  function draw(c, s) {
    if (s.age < 1 || s.age >= s.duration) return;
    const guided = s.sequence?.id === 'falling';
    const t = guided ? s.sequence.t - s.sequence.contact : s.age - s.wind - 1;
    const end = guided ? 41 : s.duration - s.wind - 1;
    const alpha = c.globalAlpha * unit((s.duration - s.age) / 5);
    c.save();
    c.translate(round(s.sequence?.impactX ?? s.x), round(s.sequence?.impactY ?? s.y));
    if (t >= 0 && t < end && !s.z) {
      if (!guided && s.enabled('dive-cracks')) cracks(c, s, t, alpha * unit((end - t) / 15));
      if (s.enabled('dive-dust')) dust(c, s, t, alpha, end);
      if (t < s.active && s.enabled('dive-crown')) crown(c, s, t, alpha);
      if (s.enabled('dive-rubble')) rubble(c, s, t, alpha);
    }
    if (t < 3 && s.enabled('dive-shear')) shear(c, s, t, alpha);
    c.restore();
  }

  globalThis.Arena ??= {};
  globalThis.Arena.diveFX = Object.freeze({layers, draw, heave, foreground, wave, floor});
})();
