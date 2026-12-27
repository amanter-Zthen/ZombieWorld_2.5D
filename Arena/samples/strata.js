// E-05 · Floating stone, ground heave and their aerial fusion.
// The same chipped polyhedra keep their identity from lift to impact.
// Screen depth is projected onto the street at .48 pixels per world unit.
(() => {
  'use strict';
  const A = globalThis.Arena;
  const arts = A.arts ??= {};
  const {PI,sin,cos,abs,min,max,round} = Math;
  const unit = u => min(1,max(0,u));
  const mix = (a,b,u) => a+(b-a)*u;
  const ramp = (t,a,b) => unit((t-a)/(b-a));
  function ease(t,a,b) {
    const u=ramp(t,a,b);
    return u*u*(3-2*u);
  }

  const readyAt=1798312987322;
  // The two grounded singles keep both ankles on the initial marks.
  // The hands lift once and settle while the heavier stones catch up.
  const opening=[[0,354],[64,354]];
  function liftKeys({key,ready}) {
    return [
      ready(0),
      key(13,[0,-1,13],[.31,.03,.08,.12,-1],[10,13,13],[-10,16,17]),
      key(23,[0,-1,14],[.19,.02,-.07,.1,0],[10,19,24],[-10,18,28]),
      key(33,[0,-1,15],[.07,.01,-.16,.1,1],[9,18,32],[-9,15,34]),
      key(56,[0,-1,14.5],[.1,.01,-.16,.1,1],[9,16,31],[-9,13,33]),
      key(64,[0,-1,14.5],[.1,.01,-.16,.1,1],[9,16,31],[-9,13,33])
    ];
  }

  // A single load and release. Transfer the weight through the hips
  // while the palms stay at the impact point through compression.
  function press(key,t) {
    return key(t,[0,2,7],[1.14,.09,-.31,.06,-3],[9,19,3],[-8,18,3]);
  }
  // Wrist clearance leads the elbow fold. The shoulders and hips
  // finish rising after the hands have returned to their guard marks.
  // The heavier landing takes a little longer to unload at each joint.
  function rebound(key,ready,down,clear,fold,guard,settle) {
    return [
      key(down,[0,2,6],[1.24,.1,-.3,.06,-3],[9,19,3],[-8,18,3]),
      key(clear,[0,2,7],[1.06,.08,-.23,.06,-2],[9,17,8],[-8,17,9]),
      key(fold,[0,1,11],[.62,.06,-.07,.09,-1],[9,9,16],[-7,13,19]),
      key(guard,[0,0,15],[.22,.03,.16,.15,0],[8,4,20],[-6,10,24]),
      ready(settle)
    ];
  }
  function poly(c, color, points) {
    c.fillStyle=color;
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.closePath(); c.fill();
  }
  function oval(c,color,x,y,w,h) {
    c.fillStyle=color; c.beginPath();
    c.ellipse(x,y,w,h,0,0,2*PI); c.fill();
  }
  const mid=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];

  function line(c,a,b,width,color) {
    c.strokeStyle=color; c.lineWidth=width;
    c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke();
  }

  function puff(c,x,y,u,side,r) {
    if (u<=0 || u>=1) return;
    c.save();
    c.globalAlpha*=unit(u*8)*(1-u*u);
    for (let j=0;j<4;j++) {
      const theta=j*2.1+u*4;
      const h=r*(.34+j*.18)*sin(PI*u*.88);
      const px=x+side*((j+1)*u*5+cos(theta)*h), py=y-r*u+sin(theta)*h*.53;
      oval(c,j%2?'#c7b28c91':'#8f816c9c',px,py-h*.43,h*1.4,h*.79);
      poly(c,'#f4dfb889',[[px-h,py-.7*h],[px,py-1.4*h],[px+h,py-.8*h],[px,py-h]]);
    }
    c.restore();
  }



  // Corners, taper and fracture angles vary even inside a single cluster.
  function mesh(i,w,h,d,fault=false) {
    const profiles=[
      [[-1,.5],[-.39,.74],[.08,1.21],[.67,.84],[.8,.15],[.96,-.57],[-.36,-1],[-.87,-.62]],
      [[-.86,.28],[-.72,1.01],[.33,.95],[.91,.45],[.71,-.13],[.33,-.89],[-.21,-1],[-.99,-.52]],
      [[-.91,.73],[-.52,1.12],[.51,.74],[.79,.21],[.97,-.34],[.58,-.83],[-.49,-1],[-.75,-.62]],
      [[-.86,.42],[-.64,.93],[.68,1.01],[.98,.66],[.7,-.46],[.36,-1],[-.51,-.8],[-1,-.52]]
    ];
    const rim=profiles[i%4].map(([x,y])=>[w*x,h*y]);
    const verts=[];
    for(const [size,depth] of [[.94,-d],[1,d*.6],[.84,d]])
      for(const [x,r] of rim) verts.push([size*x,size*r,depth]);
    const faces=[[7,6,5,4,3,2,1,0]];
    for(let k=0;k<16;k++){
      const n=k%8===7?k-7:k+1;
      faces.push([k,n,n+8,k+8]);
    }
    faces.push([16,17,18,19,20,21,22,23]);
    return {i,verts,faces,fault,w,h,d};
  }

  function orient(piece,x,y,z,angle,tilt,yaw) {
    const ct=cos(angle), st=sin(angle), cp=cos(tilt), sp=sin(tilt);
    const cy=cos(yaw), sy=sin(yaw);
    const vertices=piece.verts.map(([u,v,w])=>{
      const a=ct*v-st*u, b=st*v+ct*u, d=sp*b+cp*w;
      return [x+cy*a-sy*d,y+sy*a+cy*d,z+sp*w-cp*b];
    });
    return {piece,vertices,x,y,z,depth:y+.48*z};
  }

  function aboveGround(face) {
    const cut=[];
    let last=face.at(-1);
    for (const p of face) {
      if ((last[2]<0)!==(p[2]<0)) {
        const u=last[2]/(last[2]-p[2]);
        cut.push([mix(last[0],p[0],u),mix(last[1],p[1],u),0]);
      }
      if (p[2]>=0) cut.push(p);
      last=p;
    }
    return cut;
  }

  const stone=['#1e2427','#303437','#454548','#56524c','#6d6254','#827562',
    '#887761','#a08b6f','#b9a485','#d6c6a6','#f0e8d3'];
  function block(c,{vertices,piece}) {
    const {i,faces}=piece;
    for (const face of faces) {
      const vs=face.map(j=>vertices[j]);
      const [a,b,k]=vs;
      const u=b[0]-a[0], v=b[1]-a[1], w=b[2]-a[2];
      const ex=k[0]-a[0], ey=k[1]-a[1], ez=k[2]-a[2];
      const nx=v*ez-w*ey, ny=w*ex-u*ez, nz=u*ey-v*ex;
      if (ny+.48*nz<=0) continue;
      const clipped=aboveGround(vs);
      if (clipped.length<3) continue;
      const ps=clipped.map(([x,y,z])=>[x,.48*y-z]);
      const sun=(-.52*nx+.34*ny+.8*nz)/Math.hypot(nx,ny,nz);
      const color=round((piece.fault?2.85:3.5)+5.1*sun+(i%4===1?-1.8:i===4?1.2:0));
      const tone=n=>stone[min(10,max(0,color+n))];
      poly(c,tone(0),ps);
      if(piece.w<4)continue;
      if(vs.some(p=>p[2]<0)){
        // The newly exposed inner face has a broken horizontal bedding
        // line. Anchor it to the cut polygon so it stays inside the rock.
        if(face.length===8 && ps.length>=4){
          const foot=ps.filter((_,j)=>clipped[j][2]===0);
          if(foot.length===2){
            const summit=ps.reduce((a,b)=>a[1]<b[1]?a:b);
            const [l,r]=foot, m=mid(l,r,.62), k=.27+(i%4)*.08;
            poly(c,tone(2),[mid(l,summit,k),mid(m,summit,k+.09),mid(r,summit,k-.04),
              mid(r,summit,k+.07),mid(m,summit,k+.16),mid(l,summit,k+.05)]);
            poly(c,tone(-2),[l,mid(l,summit,.16),mid(m,summit,.1),r]);
          }
        }
        continue;
      }
      if (face.length===8) {
        // A vein, a dark chip and an interrupted edge. The pale vein
        // is a trackable marker even with the particle layers switched off.
        const [a,b,d,e,f,g,h,j]=ps;
        const seam=.33+i%4*.09;
        poly(c,tone(-1),[j,mid(a,j,.61),mid(e,f,.43),f,g,h]);
        poly(c,tone(i%5===0?4:2),[mid(a,j,seam),mid(b,h,seam+.18),
          mid(d,g,seam),mid(e,f,seam-.11),mid(e,f,seam+.03),mid(d,g,seam+.17),
          mid(b,h,seam+.26),mid(a,j,seam+.13)]);
        poly(c,tone(-3),[b,mid(b,g,.46),mid(a,f,.48),mid(b,g,.31)]);
        poly(c,tone(3),[a,b,d,mid(b,j,.17)]);
        if (i%3!==1) poly(c,tone(-3),[f,mid(f,a,.4),mid(f,g,.59)]);
      } else if (face[0]<8) {
        const [a,b,d,e]=ps;
        poly(c,tone(-2),[mid(a,e,.24),mid(b,d,.07),mid(b,d,.29),mid(a,e,.39)]);
        poly(c,tone(1),[mid(a,e,.7),mid(b,d,.6),d,e]);
      }
    }
  }


  function paint(c,bodies){
    bodies.sort((a,b)=>a.depth-b.depth);
    for(const b of bodies)block(c,b);
  }
  // Thin irregular shoulders frame the sunken part of a hole.
  function scar(c,x,y,r,k){
    const v=y*.48;
    poly(c,'#151d23',[[x-r,v],[x-r*.4,v-r*.48],[x+r*.35,v-r*.33],
      [x+r,v],[x+r*.5,v+r*.32],[x-r*.53,v+r*.27]]);
    poly(c,'#5d5750',[[x-r,v],[x-r*.4,v-r*.48],[x+r*.35,v-r*.33],
      [x-r*.28,v-r*.13],[x-r*.52,v+r*.18]]);
    line(c,[x-r,v],[x-r*.4,v-r*.48],1,'#d2bfa2');
    if(k%2)line(c,[x+r*.48,v+r*.27],[x+r,v],1.3,'#b9a586');
  }

  // Small fragments get one ballistic bounce. Their faces tumble
  // independently of the dust drift.
  const grit=Array.from({length:36},(_,i)=>mesh(i,1.8+i%4*.78,1.8+(i*7)%5*.77,2+i%3));
  function debris(c,id,age,x,y,z,dx,dy,height,duration) {
    if(age<0 || age>=duration)return;
    const u=age/duration, a=min(1,u/.72), b=unit((u-.72)/.28);
    const rise=(1-a)*z+height*(4*a*(1-a)+.6*b*(1-b));
    const px=x+dx*(.83*a+.17*b), py=y+dy*u;
    if(u>.8){c.save();c.globalAlpha*=1-ramp(u,.8,1);}
    block(c,orient(grit[id%grit.length],px,py,rise,age*.17+id,age*.11,id*.61));
    if(u>.8)c.restore();
  }
  function shock(c,x,y,age,r) {
    if(age<0 || age>=7)return;
    const u=age/7;
    c.save();c.globalAlpha*=1-u;
    for(let j=0;j<9;j++){
      const a=j*2.41, dx=cos(a),dy=sin(a), d=r*(.45+.17*(j%4))*(1+u*.7);
      poly(c,j%3?'#fff2d3':'#bfa98b',[[x+dx*4,y+dy*4],
        [x+dx*d,y+dy*d],[x-dy*3+dx*7,y+dx*3+dy*7]]);
    }
    c.restore();
  }
  // The shared lift ends in a loose reserve in front of the hands.
  const stock=[
    // size, lift, dig site, held xyz
    [ 7, 6, 5, 14, 426, 26, 409, 18,35],
    [12,10, 9, 23, 315,-17, 368,-24,53],
    [ 5, 7, 5, 18, 387,-68, 422,-31,42],
    [10, 7, 7, 27, 327, 61, 379, 48,27],
    [ 6, 5, 4, 20, 309, 16, 384, 24,42],
    [14,13,10, 16, 421,-31, 401, -4,56],
    [ 8, 7, 6, 32, 374, 62, 405, 47,20],
    [ 9,11, 7, 24, 354,-71, 388,-38,66],
    [ 4, 5, 4, 30, 325,-39, 368,-33,30]
  ].map(([w,h,d,rise,sx,sy,x,y,z],i)=>({...mesh(i,w,h,d),rise,sx,sy,x,y,z}));

  // Light fragments peel out first. Heavier stones lean past their seats
  // and settle after the hands reach their working height at frame 33.
  // Each lane controls pickup, horizontal drift, depth and the passing arc.
  const scoops=[
    [39,53,-27, 13, 7],[49,65, -6,-19,27],[44,56,-16, -9,16],
    [52,65,  7, 14,12],[44,58, -5, 28, 7],[47,61,-16,  6,18],
    [51,61, -8, -7, 8],[51,67,-12, 13,21],[54,64, 11, -9,19]
  ];
  function reserve(q,t) {
    const {i,rise,w,h}=q, [caught,arrive,dx,dy,dz]=scoops[i];
    const lift=ease(t,rise,rise+9+h*.46);
    const pull=ease(t,rise+5,caught), sweep=ease(t,caught-4,arrive);
    const bow=sin(PI*pull), recoil=sin(PI*ease(t,arrive-5,arrive+11));
    const a=(t-caught)*(.146-w*.005)+i*2.39;
    const x=mix(q.sx,q.x,pull)+dx*(pull-sweep)+pull*2.4*cos(a)+recoil*4;
    const y=mix(q.sy,q.y,pull)+dy*bow+pull*4.5*sin(a);
    const z=mix(-h*1.8,q.z*.55,lift)+q.z*.45*pull+dz*bow+3*sin(a*.87)*pull;
    return [x,y,z+recoil*2.5];
  }
  function loose(q,t,[x,y,z],spin=0){
    const age=t-q.rise, rate=(q.i%2?-1:1)*(.04-q.w*.0019);
    const turn=age*rate+rate*24*ease(age,1,16);
    return orient(q,x,y,z,q.i*.91+turn+spin,.65*sin(q.i+t*.039)+.3*spin,
      .41*cos(t*.059+q.i*2)+.22*spin);
  }
  // Street only. Rotate ground coordinates before projecting height.
  // Keep the local .48 depth units for mesh faces and the painter's sort.
  function streetSpace(c,p,s) {
    const q=s.sequence, space=A.direction.space(p,q);
    const o=q.launch, dx=o?.dx??q.dx,dy=o?.dy??q.dy,side=dx<0?-1:1;
    const lift=q.id==='stratalift', ground=q.id==='stratabreak';
    // Source marks for the radial epicentre, throw and travelling break.
    const ref=ground?408:lift?354:404;
    const limit=o && Number.isFinite(q.endX)?
      max(0,(q.endX-o.x)*dx+(q.endY-o.y)*dy):Infinity;
    const end=lift && o && {x:q.endX,y:q.endY};
    const hit=q.hits?.find(h=>h.at<=q.t);
    const victim=hit && s.targets.find(v=>v.id===hit.targetId);
    const reaction=victim?.reaction;
    // The last grit stays on the same seat when the pin clears. A new
    // reaction, a removed actor or immunity cannot inherit that pile.
    const landed=!!reaction && (reaction.trialControl?.castId===q.castId ||
      (q.t>=159 && reaction.age===q.t-hit.at));
    // Keep the head opening camera-facing while the ground plane turns.
    const pivot=lift ? (landed?victim:hit??end??p) : o??p;
    const origin=lift?464:ref;
    c.translate(pivot.x,pivot.y);
    c.scale(side,1);c.translate(-origin,0);
    function local(v) {
      return [origin+side*(v.x-pivot.x),(v.y-pivot.y)/.48,v.z];
    }
    function point(x,y,z=0) {
      if(!o)return local(space.point(x,232+.48*y,z));
      const d=min(x-ref,limit);
      return local({x:o.x+d*dx-.48*y*dy,y:o.y+d*dy+.48*y*dx,z});
    }
    // Dig sites never walk with the caster. Pull the reserve in over
    // the planted stance before release, even on a point-blank throw.
    function pickup(piece,x,y,z,t) {
      const tuck=ease(t,piece.rise+6,scoops[piece.i][0])*(lift?1:1-ease(t,75,97));
      return point(x-tuck*(14+.47*(piece.x-354)),y,z);
    }
    const site=(x,y)=>local(space.offset(x-354,.48*y,0,0));
    function project(b) {
      const world={x:pivot.x+side*(b.x-origin),y:pivot.y+.48*b.y,z:b.z};
      return A.projected(world).z;
    }
    return {q,hit,landed,limit,ref,point,pickup,site,project,local};
  }
  function place(b,[x,y,z],rig) {
    const dz=rig.project({x,y,z})-b.z;
    for(const v of b.vertices){v[0]+=x-b.x;v[1]+=y-b.y;v[2]+=dz;}
    b.x=x;b.y=y;b.z+=dz;b.depth=y+.48*b.z;
    return b;
  }
  function street(c,p,s,front,on) {
    const q=s.sequence;
    if(q.guard || (q.detached || q.id==='stratabreak') && !q.launch)return;
    c.save();
    const rig=streetSpace(c,p,s);
    if(q.id==='stratalift')drawLift(c,p,s,front,on,rig);
    else if(q.id==='stratabreak')drawBreak(c,p,s,front,on,rig);
    else draw(c,p,s,front,on,rig);
    c.restore();
  }

  function collect(c,t,world,holes,dust,rig) {
    if(t>106)return;
    for(const q of stock){
      const age=t-q.rise;
      if(age<0)continue;
      const [sx,sy]=rig?rig.site(q.sx,q.sy):[q.sx,q.sy];
      if(holes){
        c.save();c.globalAlpha*=ease(age,0,8)*(1-ease(t,58,98));
        scar(c,sx,sy,q.w*1.23,q.i);c.restore();
      }
      if(!dust)continue;
      puff(c,sx,.48*sy,(world-q.rise)/24,q.sx<360?1:-1,q.w*.52);
      const v=ease(age,0,17)*(1-ease(t,58,73));
      if(!v)continue;
      const held=reserve(q,t);
      const [x,y,z]=rig?rig.pickup(q,...held,t):held;
      if(z<=0)continue;
      for(let j=0;j<5;j++){
        const a=world*(.09+j*.012)+q.i+j*2.31;
        const px=x+(q.w+4+j)*cos(a), py=.48*y-z+q.h+5*sin(a)+j*2;
        const r=(1.7+j%3*.7)*v;
        poly(c,j%2?'#cebb9b':'#81705a',[[px-r,py],[px,py-r],[px+r,py],[px,py+r]]);
      }
    }
  }
  // K3 only. The nine straight approaches fold into one compact pile.
  // The high left shoulder rises behind the mark. The broad front
  // stone and the broken street close over the sunken body.
  const volley=[
    // cast, hit, contact xyz, rest tick, seat x/depth, support, spin, split, brake
    [74, 86,443,14,28, 100,463, 7, 0,    1.20,151, 1.52],
    [76, 92,441, 1,20, 101,450, 7, 1.2,  1.76,152, 3.7],
    [80, 95,452,-5,20, 102,464,-3, 8,   -2.51,148, 1.44],
    [83, 99,433,24,12, 105,444,15, 0,    1.20,151, 1.95],
    [85,103,438,12,23, 108,446, 7,13,   -0.83,149, 1.85],
    [81,107,451,23,20, 115,458,28, 0,    1.60,146, 3.25],
    [93,110,449,32,11, 117,462,34, 2,    1.84,150, 1.28],
    [90,115,449,-5,30, 121,455, 3,12,    0.43,147, 1.78],
    [96,118,452,-6,27, 124,462,-2,20,   -1.83,145, 1.65]
  ].map(([cast,hit,tx,ty,tz,rest,rx,ry,support,spin,split,brake],i)=>{
    const q=stock[i], from=reserve(q,cast);
    const seat=loose(q,rest,[rx,ry,0],spin);
    const rz=support-min(...seat.vertices.map(v=>v[2]));
    // Size sets the pickup time and how much rotation is left for the skid.
    const mass=unit((Math.cbrt(q.w*q.h*q.d)-4)/8), accent=i===0 || mass>.72;
    const drive=.2+.72*mass, inertia=.3+.65*mass;
    const height=from[2]-tz;
    const drop=min(.015*(hit-cast)**2,.8*max(0,min(height,height-.48*(from[1]-ty))));
    return {...q,cast,hit,tx,ty,tz,rest,rx,ry,rz,spin,split,from,drop,drive,inertia,brake,mass,accent};
  });
  function streetLane(q,rig) {
    const {t,launch:o}=rig.q;
    if(!o || t<=q.cast)return q;
    const from=rig.pickup(q,...q.from,q.cast);
    // Give the leading edge a clear line to the locked ground stop.
    // Short lanes have less room to skid. Keep the final mound local
    // to the confirmed mark, never to the player's subsequent position.
    const [ex,ey]=rig.local(rig.hit??{x:rig.q.endX,y:rig.q.endY});
    const vx=abs(o.dx),vy=o.dy;
    const distance=max(0,(ex-from[0])*vx+(ey-from[1])*.48*vy);
    const scale=unit(distance/38);
    const tx=ex+(q.tx-458)*scale, ty=ey+q.ty*vx;
    const spare=(tx-from[0])*vx+(ty-from[1])*.48*vy;
    const seat=distance+(q.rx-464)*vx+q.ry*.48*vy;
    const along=max(0,min(distance-2,seat-1,max(distance*.55,spare)));
    const x=tx+(along-spare)*vx,y=ty+(along-spare)*vy/.48;
    const tz=max(q.h*.7,q.tz+min(0,(y-ey-q.ty)*.48));
    // On a miss the same approach finishes in the pavement. No impact
    // effects or mound. At close range shorten the skid, never reverse it.
    if(!rig.landed)return {...q,from,tx:x,ty:y,tz,rx:ex,ry:ey,rz:-q.h*2};
    const correction=max(0,-seat);
    return {...q,from,tx:x,ty:y,tz,rx:q.rx+correction*vx,ry:q.ry+correction*vy/.48};
  }
  function launch(q,t) {
    if(t<q.cast)return loose(q,t,reserve(q,t));
    const r=ramp(t,q.cast,q.hit), v=ramp(t,q.hit,q.rest);
    // Integrate the speed ramp up to free flight. Normalizing the area
    // keeps each hit on its cue without easing out before collision.
    const a=min(r,q.drive);
    const u=(r-q.inertia*a*(1-.5*a/q.drive))/(1-.5*q.inertia*q.drive);
    // Carry speed across the contact plane, then jam into the seat.
    // A loose skid runs longer than a strike into the heart of the pile.
    const [x,y,z]=q.from, wedge=1-(1-v)**q.brake;
    const px=mix(x,q.tx,u)+(q.rx-q.tx)*wedge;
    const py=mix(y,q.ty,u)+(q.ry-q.ty)*wedge;
    const pz=mix(z,q.tz,u)+q.drop*u*(1-u)+(q.rz-q.tz)*wedge;
    // The heavy faces turn less in flight and tip as their edges catch.
    const turn=mix(u,wedge,.1+.21*q.mass);
    return loose(q,min(t,q.rest),[px,py,pz],q.spin*turn);
  }
  function trail(c,q,b,old) {
    const x=b.x,y=.48*b.y-b.z, dx=old.x-x, dy=.48*old.y-old.z-y;
    const speed=Math.hypot(dx,dy);
    if(speed<4)return;
    for(let j=-1;j<=1;j++){
      const w=j*q.w*.65/speed, a=.65+.16*((q.i+j+5)%4);
      const px=x+dy*w,py=y-dx*w;
      poly(c,j?'#dec495a6':'#937c64bb',[[px,py],[px+dx*a,py+dy*a],
        [px+dy*2.3/speed,py-dx*2.3/speed]]);
    }
  }
  function shadow(c,b) {
    if(b.z<=0)return;
    const r=b.piece.w*(.96-.34*unit(b.z/100));
    oval(c,'#101a23a3',b.x,b.y*.48,r,r*.34);
  }
  // Draw high airborne stones over the street's background barrier.
  const aboveRail=b=>b.x<369 && b.z-.48*b.y>54;
  // Street slabs rise in place as the target sinks. The near lip and
  // the far buttress share a dark core under the overlapping boulders.
  const lip=[
    [mesh(10,11,10,8), 476,-4, 7, .7, .28,-.2, 88,148],
    [mesh(11,11, 8,7), 479,14, 1,-.3,-.28, .5, 91,151],
    [mesh(12, 8, 6,5), 470,22, 5, .5, .16,-.3, 96,150]
  ];
  function heave(c,t,front,shapes) {
    const k=ease(t,86,95)*(1-ease(t,149,160));
    if(!k)return;
    if(!front){
      oval(c,'#101a23b8',463,3,30*k,11*k);
      scar(c,463,0,22*k,1);
      c.save();c.translate(463,1);c.scale(k,k);
      poly(c,'#514737',[[-22,0],[-11,-11],[3,-15],[18,-10],[22,3],[6,9],[-13,7]]);
      c.restore();
    }else{
      c.save();c.translate(463,0);c.scale(k,k);
      poly(c,'#302b28',[[-16,1],[-8,-2],[3,0],[12,-2],[18,1],[6,7],[-10,5]]);
      poly(c,'#ab9777',[[-16,1],[-8,-2],[3,0],[-7,0],[-10,2]]);
      c.restore();
    }
    for(const [q,x,y,z,a,b,d,start,end] of lip){
      if(front!==(y>0))continue;
      const u=ease(t,start,start+8)*(1-ease(t,end,end+8));
      if(u)shapes.push(orient(q,x,y,mix(-14,z,u),a+.28*(1-u),b,d));
    }
  }
  function drawLift(c,p,s,front,on,rig) {
    const {t,worldTick}=s.sequence, shapes=[];
    const held=!rig || rig.landed, lanes=rig && rig.q.launch?volley.map(q=>streetLane(q,rig)):volley;
    c.save();if(!rig)c.translate(0,p.y);
    if(!front)collect(c,t,rig?t:worldTick,on('lift-bed'),on('lift-grit'),rig);
    if(held && on('lift-guard'))heave(c,t,front,shapes);
    for(const q of lanes){
      if(t<q.rise || t>=q.split || !held && t>=q.rest)continue;
      const b=launch(q,t);
      if(rig)place(b,t<=q.cast?rig.pickup(q,b.x,b.y,b.z,t):[b.x,b.y,b.z],rig);
      if(!front && on('lift-flight') && t>q.cast && t<=q.hit){
        const old=launch(q,max(q.cast,t-4+q.mass));
        if(rig)old.z=rig.project(old);
        trail(c,q,b,old);
      }
      if(on('lift-guard')){
        if(!front)shadow(c,b);
        // Leave the far wedges behind the head as the front slabs close.
        const near=rig ? t>q.cast && b.y>1 :
          aboveRail(b) || (b.y>1 && (b.x>406 || b.z-.48*b.y<8));
        if(near===front)shapes.push(b);
      }
    }
    paint(c,shapes);
    if(held)for(const q of lanes){
      if(front && on('lift-crush')){
        const age=t-q.hit;
        // The first strike and the two heavy blows drive dust out early.
        // Small chips only spit grit as they seat between larger faces.
        shock(c,q.tx+q.w*.55,.48*q.ty-q.tz+q.h*.35,age,q.accent?19:6+6*q.mass);
        const dust=q.accent?age-2:t-q.rest;
        puff(c,q.rx,.48*q.ry,dust/17,1,q.w*(q.accent ? .62 : .5));
        for(let j=0;j<(q.accent?2:1);j++)
          debris(c,q.i*3+j,age,q.tx,q.ty,q.tz*.65,10+8*j,9-j*12,5+j*3,15+j*3);
      }
      if(on('lift-break') && t>=q.split-8 && t<q.split+32){
        const age=t-q.split, b=launch(q,q.rest);
        if(age<0){
          if(!front)continue;
          const x=b.x,y=.48*b.y-b.z;
          line(c,[x-3,y-q.h*.73],[x+1,y],1.5,'#231e1b');
          line(c,[x+1,y],[x-3,y+q.h*.64],1,'#f9e5c1');
        }else{
          if(!front)puff(c,b.x,b.y*.48,age/23,1,q.w*.61);
          // High splinters fall behind the rising head.
          for(let j=0;j<5;j++){
            if(front!==(j>2 && b.z<=11))continue;
            const side=(j+q.i)%2?1:-1;
            debris(c,q.i*5+j,age,b.x,b.y,b.z,side*(12+(j*9+q.i*5)%24),
              (j-2)*15,4+(q.i*5+j*7)%10,23+j*2);
          }
        }
      }
    }
    c.restore();
  }

  const first=volley[0].hit;
  function crush(age,base) {
    const t=first+round(age), trapped=t>=101 && t<148;
    const count=volley.filter(q=>t>=q.hit).length;
    const impact=volley[count-1], since=t-impact.hit;
    // Lower the same upright rig through its street clip. Keep its lean
    // independent of the brief hit flashes so the head stays on the slope.
    const sink=ease(age,0,8)*(1-ease(t,146,159));
    const flash=max(0,(impact.accent?23:17)-since*5,16*sink);
    const lean=.77*ease(age,0,4)*(1-ease(t,148,159));
    const advance=1-(1-ramp(t,first,99))**2;
    return {x:base.x+6*advance,y:base.y,z:0,bury:16.5*sink,
      dx:lean*23/max(1,flash),dy:0,flash,stun:max(0,148-t),
      pulse:count,control:trapped?'pinned':null,recover:0};
  }
  arts.stratalift={
    id:'stratalift',parent:'strata',title:'浮岩',tier:3,element:'E-05',kind:'single',ready:readyAt,
    idea:'站稳托掌，四方散石浮到身前。双手一推，首块飞岩将对手砸入地面，后续群岩交错垒成小山，只露出斜探的头。岩堆崩开，对手随地面升回原位。',
    scale:'K3 · 群岩从一侧冲来，借翻起的地块垒成岩堆，短暂困住一个目标。',
    poseNote:'双脚站定，托掌引岩。送掌后随即收腕屈肘，重心回正时飞石仍在对手身前层层垒高。',
    study:{
      join:0,contact:first,hold:3,peak:116,end:190,focus:[29,43,63,76,.85],
      inputs:[[1,'浮岩',0]],beats:[[0,'站稳沉肩'],[13,'托掌引岩'],[33,'悬掌稳住'],[55,'聚岩身前'],
        [69,'推掌'],[74,'发石'],[81,'收腕'],[86,'先石命中'],[92,'半身陷地'],[101,'叠岩围身'],
        [107,'重岩斜入'],[119,'垒成岩丘'],[122,'回到守势'],[139,'岩体开裂'],[148,'崩散解缚'],[159,'升回地面'],[167,'碎石落地'],[190,'平息']],
      x:[...opening,[190,354]],z:[[0,0],[190,0]],response:{push:6,span:13,lift:0,hang:0},dust:[]
    },
    poses(h){
      const {key,ready}=h;
      return [...liftKeys(h),
        key(76,[0,2,13.5],[.48,.05,-.32,-.07,0],[8,23,26],[-8,21,26]),
        key(80,[0,2,13],[.51,.05,-.32,-.07,0],[8,23,25],[-8,21,25]),
        key(87,[0,2,13.4],[.46,.05,-.27,-.05,0],[9,16,23],[-8,17,24]),
        key(96,[0,1,14.4],[.3,.04,-.08,.06,0],[9,8,20],[-7,12,24]),
        key(106,[0,0,15.6],[.16,.02,.12,.14,0],[8,4,20],[-6,10,24]),
        ready(122),ready(190)];
    },
    layers:[{id:'lift-guard',name:'飞岩与岩丘',at:111},{id:'lift-bed',name:'拔石浅坑',at:41},
      {id:'lift-grit',name:'悬砂与落尘',at:54},{id:'lift-flight',name:'飞岩轨迹',at:91},
      {id:'lift-crush',name:'撞击崩屑',at:109},{id:'lift-break',name:'解缚碎石',at:157}],
    react:crush,draw:drawLift,drawLive:street
  };

  // A fissure is a torn strip of street. The back lip exposes a sloped
  // interior wall while the near edge cuts across it. Each vertex opens
  // independently, starting at the load point and ending at a hairline.
  function fissure(c,t,path,end) {
    c.save();c.globalAlpha*=1-ease(t,end+3,end+15);
    const points=path.map(([x,y,at,r],i)=>{
      const a=path[max(0,i-1)], b=path[min(path.length-1,i+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],s=Math.hypot(dx,dy)||1;
      const open=ease(t,at,at+6)*(1-ease(t,end-i,end+15));
      const w=r*open, nx=-dy/s*w,ny=dx/s*w;
      return {at,x,y:y*.48,left:[x-nx,(y-ny)*.48],right:[x+nx,(y+ny)*.48],w};
    });
    for(let i=1;i<points.length;i++){
      const a=points[i-1], b=points[i], u=ease(t,a.at,b.at);
      if(!u || t>end+15)continue;
      const l=mid(a.left,b.left,u), r=mid(a.right,b.right,u);
      const center=[mix(a.x,b.x,u),mix(a.y,b.y,u)];
      poly(c,'#10161c',[a.left,l,r,a.right]);
      const edge=a.left[1]<a.right[1]?a.left:a.right,side=edge===a.left?l:r;
      poly(c,i%2?'#51493f':'#65594a',[edge,side,mid(side,center,.6),mid(edge,[a.x,a.y],.72)]);
      line(c,edge,side,i%2?1:1.8,'#cfb999');
      line(c,mid(a.left,a.right,.63),mid(l,r,.72),1.6,'#10151b');
      if(i%2 && a.w>2)line(c,a.right,[a.x+a.w*1.2,a.y+4+a.w*.5],1.2,'#2e2a26');
    }
    c.restore();
  }

  // Offsets in the horizontal street plane, delay relative to the palm
  // strike, then width, height, cant and duration of the rising stroke.
  // Rear boulders turn out of the pavement. A few small ones leave it.
  function outcrop(origin,rows) {
    return rows.map(([dx,y,at,w,h,lean,rise,hop=0],i)=>({
      ...mesh(i+13,w,h,5+(i*7)%9,true),x:origin+dx,y,at,lean,rise,hop,
      yaw:.15*((i*3)%7-3),fall:rise+9+(i*7)%11
    }));
  }
  function upthrust(q,age){
    const lift=ramp(age,0,q.rise), u=1-(1-lift)**3;
    const topple=ease(age,q.fall,q.fall+15), move=u*(1-topple);
    const jump=ramp(age,q.rise*.48,q.fall+4);
    const z=q.h*(-1.84+2.57*move)+4*q.hop*jump*(1-jump);
    return orient(q,q.x+q.lean*(8*u+14*topple+q.hop*.37*jump),
      q.y+Math.sign(q.y)*(6+q.i%7)*u,z,
      -PI/2+q.lean*(1.8-u+.95*topple)+q.hop*.068*jump,
      .24*sin(q.i+u*2)+.35*topple,q.yaw*(1.5-u)+q.hop*.035*jump);
  }

  // In the forward slam each lip unrolls from its lower edge. A sharp
  // rise overtakes the incoming rubble, then tips into the next break.
  function overturn(q,age){
    const u=ramp(age,0,q.rise), lift=1-(1-u)**2.6;
    const roll=ease(age,q.rise-2,q.fall+8), sink=ease(age,q.fall,q.fall+12);
    const free=ramp(age,q.rise*.45,q.fall+7), side=Math.sign(q.y);
    const h=q.h*(-1.8+2.64*lift*(1-sink)-.14*roll)+4*q.hop*free*(1-free);
    const angle=q.lean*(1.36-1.12*lift)+(.68+q.lean*.5)*roll;
    const x=q.x+lift*4+roll*(q.w*.62+3)+q.hop*.53*free;
    return orient(q,x,q.y+side*((4+q.i%7)*lift+6*roll),h,
      -PI/2+angle+q.hop*.051*free,.3*sin(q.i+u+roll*2),q.yaw*(1.5-u)+q.hop*.033*free);
  }

  function cracks(c,t,paths,end,rig) {
    for(const path of paths){
      const marks=rig?path.filter(([x])=>x<=rig.ref+rig.limit)
        .map(([x,y,at,w])=>[...rig.point(x,y).slice(0,2),at,w]):path;
      if(marks.length>1)fissure(c,t,marks,end);
    }
  }
  function impacts(c,p,s,rig,age,r) {
    const {launch:o,t,hits}=s.sequence;
    if(!o)return;
    if(age<7){
      // Both grounded strikes are palm-led. Reconstruct that sample at
      // the frozen launch, even if a new action now owns the player.
      const back=rig.ref-A.sequence.rootAt(A.sequence.studyFor(rig.q.id),o.at).x;
      const root={...p,x:o.x-back*o.dx,y:o.y-back*o.dy,z:0};
      const {rh,lh}=A.performance.joints(root,{...rig.q,t:o.at});
      const [x,y]=rig.local({x:(rh.x+lh.x)/2,y:(rh.y+lh.y)/2});
      shock(c,x,.48*y,age,r);
    }
    for(const h of hits){
      if(t-h.at>=7 || !s.targets.some(v=>v.id===h.targetId))continue;
      const [x,y,z]=rig.local(h);
      shock(c,x,.48*y-z-8,t-h.at,r+2);
    }
  }

  function burst(c,t,quarry,front,rocks,chips,smoke,forward=false,rig) {
    const shapes=[];
    for(const q of quarry){
      const age=t-q.at;
      if(age<0 || age>q.fall+20)continue;
      if(rig && q.x>rig.ref+rig.limit)continue;
      const [x,y]=rig?rig.point(q.x,q.y):[q.x,q.y];
      const near=y>=24;
      if(rocks && !front && age<q.fall+15){
        c.save();c.globalAlpha*=ease(age,0,3)*(1-ease(age,q.fall,q.fall+14));
        scar(c,x,y,q.w*1.43,q.i);c.restore();
      }
      if(rocks && near===front && age<q.fall+15){
        const b=forward?overturn(q,age):upthrust(q,age);
        shapes.push(rig?place(b,rig.point(b.x,b.y,b.z),rig):b);
      }
    }
    paint(c,shapes);
    for(const q of quarry){
      const age=t-q.at, side=q.lean<0?-1:1;
      if(age<0 || age>q.fall+26 || rig && q.x>rig.ref+rig.limit)continue;
      const [x,y]=rig?rig.point(q.x,q.y):[q.x,q.y];
      if((y>=16)!==front)continue;
      const fragments=forward?1+q.i%2:3;
      if(chips)for(let k=0;k<fragments;k++){
        const flight=16+(q.i*3+k*5)%13;
        debris(c,q.i*7+k,age-k-1,x,y,1,side*(5+(q.i*7+k*11)%20),
          k*12-11,min(74,q.h*1.3+8+(q.i*9+k*7)%23),flight);
      }
      if(smoke && (!forward || q.i%2===0)){
        puff(c,x,.48*y,(age-3)/(19+q.i%11),side,4+q.w*.42);
        if(q.w>=10)puff(c,x,.48*y,(age-q.fall-5)/19,forward?side:-side,5+q.w*.22);
      }
    }
  }

  // Short-range single. Plant both feet, load the hips, then break the
  // rear shelf ahead of the flanks with one two-handed strike.
  const quakeAt=57;
  const local=outcrop(408,[
    [ 13, -8, 0, 8,11, .46, 6],[-18,-23, 1,10,14,-.53, 5],
    [  1,-46, 3, 7,12, .31, 7,14],[-33,-31,4, 7,22,-.41, 9],
    [ 24,-34, 5,12,16, .22, 7],[-31, 20, 5, 9, 9,-.61, 6,9],
    [ 11, 49, 6,11,10, .31, 6],[-12, 62, 7, 8, 7,-.22, 9],
    [ 42,  4, 8, 9,14, .46, 6],[-47,  1, 8,10,15,-.23, 7],
    [-15,-64, 9,10,11, .25, 5],[-56,-40,10,10,18,-.67,10,8],
    [ 47,-54,11, 7,12, .59, 6,11],[ 35, 41,11,10,11, .6, 8],
    [-39, 57,12, 9, 9,-.35, 8,7],[ 57, 21,13, 7,16, .43, 8],
    [-54, 42,15, 6, 8,-.64, 6],[ 20, 74,15, 5, 7, .42, 6,7]
  ]);
  const seams=[
    [[421,0,0,7],[406,-13,2,9],[384,-11,4,5],[372,-31,7,8],[353,-33,9,4],[337,-58,13,0]],
    [[419,0,0,5],[429,-20,3,7],[425,-39,5,6],[444,-60,9,4],[445,-83,13,0]],
    [[422,0,0,5],[430,15,3,4],[441,8,5,7],[458,6,8,5],[471,29,13,2],[486,31,16,0]],
    [[419,0,1,6],[407,27,4,8],[414,49,7,7],[394,68,10,4],[388,91,15,0]],
    [[405,24,4,6],[383,26,7,7],[374,51,10,3],[350,62,14,0]]
  ];
  function drawBreak(c,p,s,front,on,rig){
    const age=s.sequence.t-quakeAt;
    if(age<0 || age>78)return;
    c.save();if(!rig)c.translate(0,p.y);
    if(!front && on('break-crack'))cracks(c,age,seams,58,rig);
    burst(c,age,local,front,on('break-row'),on('break-spray'),on('break-dust'),false,rig);
    if(front && on('break-spray')){
      if(rig)impacts(c,p,s,rig,age,20);
      else {shock(c,421,-2,age,20);shock(c,458,-7,age-9,18);}
    }
    c.restore();
  }
  arts.stratabreak={
    id:'stratabreak',parent:'strata',title:'撼地',tier:3,element:'E-05',kind:'single',ready:readyAt,
    idea:'双脚扎稳，双臂举起蓄势，双掌砸下。身后地皮先翻起，脚边和身前的岩块紧接着错层迸出，掀开近身的对手。',
    scale:'K3 · 短促震开身边一圈地面。近处碎岩低飞，后方大石翻起，随即散落。',
    poseNote:'屈膝坐胯，双臂举过头顶。腰背先折，双掌紧跟着砸地。撑地卸力，一手先提，收肘回到守势。',
    study:{
      join:0,contact:quakeAt+9,peak:quakeAt+18,hold:4,end:147,focus:[13,22,39,48,.69],inputs:[[3,'撼地',0]],
      beats:[[0,'站稳'],[8,'屈膝提臂'],[24,'举过头顶'],[38,'沉肩下砸'],[quakeAt,'双掌撼地'],[61,'后侧翻岩'],
        [64,'提腕'],[66,'近身掀击'],[75,'错层迸发'],[84,'收肘回防'],[91,'碎岩落地'],
        [97,'回到守势'],[115,'裂纹合拢'],[147,'平息']],
      x:[[0,403],[147,403]],z:[[0,0],[147,0]],response:{push:23,span:28,lift:19,hang:32},dust:[]
    },
    poses({key,ready}){
      return [ready(0),
        // Fold into the back leg, then open the hips. The elbows lead
        // the hands up and the wrists continue behind the crown.
        key(9,[1,-2.4,12.5],[.38,.09,.36,.3,-1],[10,3,15.4],[-7,10,20]),
        key(18,[.5,-1.5,14.6],[.14,.05,.14,.24,0],[10,12,27],[-8,13,32]),
        key(25,[0,0,16.9],[-.07,-.03,.07,.18,1],[10,8,39],[-8,2,42]),
        key(33,[.3,.8,17.3],[-.24,-.07,.32,.16,2,-.6],[8,-5,43],[-7,-9,41]),
        // The knees unlock under the loaded shoulders before the hands
        // tip forward. Open the elbows into a single descending arc.
        key(39,[.4,-.4,15.7],[-.11,.02,.35,-.03,1],[9,-13,38],[-7,-10,37]),
        key(44,[0,-1.2,14.2],[.23,.05,.14,-.12,0],[9,-3,40],[-8,3,40]),
        key(49,[-.4,.4,12.8],[.57,.07,-.05,-.12,-2],[9,16,33],[-8,18,32]),
        key(53,[-.5,1.8,11.1],[.83,.06,-.1,-.07,-3],[9,23,21],[-8,23,19]),
        key(56,[-.4,2.3,9.4],[1,.05,-.08,.01,-3.5],[9,20,7.6],[-8,23,7]),
        // Palms stay down as the shoulder line gives and the hips fold.
        key(quakeAt,[-.3,2.4,8.7],[1.06,.04,-.06,.03,-3.5],[9,18,2.5],[-8,22,2.5]),
        key(61,[.3,2,6.5],[1.23,.12,.05,.12,-3.8,-.5],[9,18,2.5],[-8,22,2.5]),
        key(65,[.8,.4,6.9],[1.08,.12,.24,.24,-2],[9,17,5],[-8,20,8]),
        key(73,[1,-1.7,10.2],[.68,.13,.42,.31,-1],[10,7,13],[-7,15,19]),
        key(83,[.5,-.8,14.6],[.22,.03,.3,.22,.3],[9,2,18],[-6,10,25]),
        ready(97),ready(147)];
    },
    layers:[{id:'break-row',name:'四面翻岩',at:75},{id:'break-crack',name:'脚下裂纹',at:76},
      {id:'break-spray',name:'震击飞石',at:72},{id:'break-dust',name:'近地尘团',at:79}],draw:drawBreak,drawLive:street
  };

  // Keep the reserve moving during the grounded choice. At takeoff the
  // palms rise first and the nine masses roll over in one unbroken arc.
  // Each stone has its own lift delay, crest in world space and strike.
  const slam=121;
  const drives=[
    // lag   crest: t,x,depth,z     landing: t,x,depth
    [0,[ 96,409, 23,101],[121,431, 26]],
    [2,[101,352,-21, 88],[122,406,-27]],
    [0,[ 95,417,-25, 70],[122,433,-24]],
    [4,[102,374, 18,111],[124,412, 42]],
    [1,[ 97,359, 11, 90],[121,422, 10]],
    [2,[103,398,  3,102],[123,419, -4]],
    [4,[100,418, 31, 81],[125,432, 47]],
    [1,[100,379,-24, 95],[124,417,-36]],
    [0,[ 94,349,-42, 58],[120,414,-12]]
  ].map(([lag,crest,[land,x,y]],i)=>{
    const q=stock[i], lift=76+lag, start=[lift,...reserve(q,lift)];
    const span=land-crest[0], end=[land,x,y,q.h*.62];
    const previous=[lift-1,...reserve(q,lift-1)];
    // Forward momentum persists as vertical speed passes through zero.
    const slope=k=>((crest[k]-start[k])/(crest[0]-lift)+(end[k]-crest[k])/span)*.5;
    return {start,crest,land,end,pickup:start.map((v,i)=>v-previous[i]),
      release:[0,slope(1),slope(2),0],hit:[0,(x-crest[1])*1.84/span,0,-2.24*crest[3]/span]};
  });

  function sweepPoint(a,b,t,from,to) {
    const span=b[0]-a[0], u=ramp(t,a[0],b[0]), v=1-u;
    return [1,2,3].map(k=>mix(a[k],b[k],u*u*(1+2*v))+
      span*u*v*(v*(from?.[k]||0)-u*(to?.[k]||0)));
  }
  function carry(q,t) {
    const {start,crest,land,end,pickup,release,hit}=drives[q.i];
    if(t<=start[0])return loose(q,t,reserve(q,t));
    const a=t-land, through=ramp(a,0,10), step=ramp(t,crest[0],land);
    let xyz;
    if(t<=crest[0])xyz=sweepPoint(start,crest,t,pickup,release);
    else if(t<land)xyz=sweepPoint(crest,end,t,release,hit);
    else xyz=[end[1]+hit[1]*3*(1-(1-through)**3),end[2],
      end[3]+q.h*(.37*sin(PI*ramp(a,0,5))-2.65*ease(a,3,12))];
    const spin=(q.i%2?-.9:1)*(.53*ease(t,start[0],crest[0])+step*step*(1.1+q.i%4*.51)+.59*through);
    return loose(q,t,xyz,spin);
  }
  function falling(c,p,t,front,on,rig) {
    const stones=[];
    for(const q of stock){
      const {land}=drives[q.i];
      if(t<q.rise || t>land+12)continue;
      const sample=at=>{
        const b=carry(q,at);
        return rig?place(b,rig.pickup(q,b.x,b.y,b.z,at),rig):b;
      };
      const b=sample(t);
      if(!front && on('strata-slip') && t>103 && t<=land)
        trail(c,q,b,sample(t-3));
      if(!on('strata-store'))continue;
      if(!front)shadow(c,b);
      // Let the rear stones pass behind the lifted arms. They cross the
      // background rail only once the face and shoulder are clear.
      const height=b.z-.48*b.y;
      const near=rig ? b.y>10 && (abs(b.x-rig.ref)>18 || height<7) :
        (b.y>1 && (b.x>p.x+30 || height<7)) ||
        (aboveRail(b) && (b.x<p.x-17 || height>p.z+55));
      if(near===front)stones.push(b);
    }
    paint(c,stones);
  }

  // One travelling break drives the crack, both banks and the smaller
  // ejecta. Farther reaches open at shorter intervals. The exposed edges
  // fall over in the direction of travel after the next reach has risen.
  // Each station is x, depth, time, opening, followed by irregular masses
  // with local x/depth/lag, half-width/height, lean, rise time and hop.
  const reaches=[
    [409,  2, 0, 8,[
      [-7,-29,0, 8,12, .42, 6], [ 1, 44,1, 9, 8, .57, 6, 6], [ 6,-15,2, 7,17, .32, 6]]],
    [427, -6, 3,15,[
      [-7,-42,0,10,18, .23, 7], [-2, 34,1, 9,10, .69, 7],
      [ 1, 11,1, 6,12, .38, 5, 6], [ 4, 62,2,11,12, .48, 8]]],
    [445,  6, 7,19,[
      [-7,-53,0,10,22, .34, 7], [ 0, 26,1,12,13, .25, 6],
      [ 2,-10,0,10,21, .49, 7, 8], [ 5, 63,3, 6,13, .77, 6, 9]]],
    [462,-10,11,24,[
      [-7,-19,0,12,28, .59, 9], [-3, 65,1,13,18, .37, 7],
      [ 2,-59,2,11,23, .25, 8], [ 5,  4,3, 8,16, .65, 6,14]]],
    [482,  5,15,28,[
      [-8,-61,0,12,31, .39, 9], [-4, 49,0,11,22, .68, 7],
      [ 1,-22,1,14,18, .23, 6,13], [ 5, 72,2, 7,11, .12, 7, 8]]],
    [502,-12,18,24,[
      [-9, 49,0,13,14, .45, 7], [-6,-37,1,15,32, .24,10],
      [ 2, 81,1, 8,12, .66, 7], [ 6, -8,2,10,20, .76, 8,15]]],
    [523,-27,21,29,[
      [-8,-41,0, 9,23, .65, 7,11], [-6, 44,1,15,27, .39, 9],
      [ 1,-12,1,12,34, .24,10], [ 5, 82,2,12,17, .74, 8]]],
    [542,-17,24,18,[
      [-7,-46,0,10,28, .41, 8], [-2, 46,1,10,19, .23, 8, 9],
      [-5, -9,1,11,29, .58, 9], [ 5, 75,2, 7,15, .31, 8]]],
    [564,-32,27,0,[]]
  ];
  const rift=[reaches.map(([x,y,t,w])=>[x,y,t,w])];
  const shattered=[];
  for(const [x,y,t,w,bank] of reaches){
    for(const [dx,dy,lag,width,h,lean,rise,hop=0] of bank){
      const i=shattered.length;
      shattered.push({...mesh(i+13,width,h,5+(i*7)%9,true),
        x:x+dx,y:y+dy,at:t+lag,lean,rise,hop,yaw:.18*((i*3)%7-3),
        fall:rise+5+i*3%4});
    }
    if(!w)continue;
    const side=rift.length%2?1:-1;
    rift.push([[x,y,t,w*.54],[x+4,y+side*22,t+1,w*.36],
      [x-2,y+side*48,t+3,w*.26],[x+11,y+side*70,t+6,0]]);
  }
  function draw(c,p,s,front,on,rig) {
    const {t,worldTick}=s.sequence, age=t-slam;
    c.save();if(!rig)c.translate(0,p.y);
    if(!front){
      collect(c,t,rig?t:worldTick,on('strata-bed'),on('strata-draw'),rig);
      if(age>=0 && age<=96 && on('strata-rift'))cracks(c,age,rift,81,rig);
    }
    falling(c,p,t,front,on,rig);
    if(age>=0 && age<96)
      burst(c,age,shattered,front,on('strata-heave'),on('strata-grind'),on('strata-wake'),true,rig);
    if(on('strata-grind') && age>=-1 && age<34){
      if(front && rig)impacts(c,p,s,rig,age,29);
      else if(front){shock(c,421,-3,age,29);shock(c,458,-9,age-8,32);}
      for(const [i,{end:[land,along,lateral]}] of drives.entries()){
        const [x,y]=rig?rig.point(along,lateral):[along,lateral];
        if((y>=24)!==front)continue;
        const a=t-land;
        if(i%2===0)puff(c,x,.48*y,a/16,1,stock[i].w*.75);
        for(let j=0;j<2;j++)debris(c,i*5+j,a,x,y,1,13+j*22+i*3,14*j-8,
          18+(i*5+j*14)%33,20+j*3);
      }
    }
    c.restore();
  }
  arts.strata={
    id:'strata',title:'崩岳裂地',tier:4,element:'E-05',kind:'combo',ready:readyAt,
    idea:'站定托掌，四方碎岩浮到身前。起跳前选定撼地，双臂带岩举过头顶，随前跃之势俯冲重砸。地面顺着冲势一路翻起，把对手抛向空中。',
    scale:'K4 · 浮岩的储石随撼地的掌势砸入路面，深壑一路向前裂开。近处岩块倾倒时，远端的岩壁才刚翻起。',
    poseNote:'与浮岩同起。屈膝时接撼地，向前跃起，双手托岩过顶。俯身重砸，双腕借反震离地，肘先收、肩背随后回正，断层继续向前翻起。',
    study:{
      join:74,contact:129,hold:5,peak:149,end:231,
      // The shared clock owns the player's input budget. This span only
      // identifies the ten grounded samples before the committed jump.
      decisionSpan:[64,74],focus:[64,66,72,74,1],
      inputs:[[1,'浮岩',0],[2,'跳跃',64],[3,'撼地',74]],
      beats:[[0,'站稳沉肩'],[13,'托掌引岩'],[33,'悬掌稳住'],[55,'聚岩身前'],[64,'屈膝待发'],
        [74,'接撼地'],[76,'蹬地前跃'],[89,'举岩过顶'],[103,'俯身前扑'],[115,'群岩俯冲'],
        [121,'双掌触地'],[126,'卸力提腕'],[129,'裂地掀击'],[137,'岩层前涌'],[149,'远端崩起'],
        [153,'收肘回防'],[165,'岩壁倾塌'],[168,'回到守势'],[183,'落岩回填'],[201,'地壑合拢'],[231,'平息']],
      x:[...opening,[75,354],[76,355,1],[98,376,1.02],[111,392,1.47],
        [120,403,1],[121,404],[231,404]],
      z:[[0,0],[75,0],[76,3,3.12],[89,37,1.89],[99,47],[105,44,-1],
        [112,33,-2.27],[118,15,-4.4],[120,6,-5.4],[121,0],[231,0]],
      dust:[],response:{push:52,span:51,lift:49,hang:56}
    },
    poses(h){
      const {key,ready}=h;
      return [...liftKeys(h),
        key(74,[0,-1,11],[.3,.02,-.14,.08,1],[9,16,28],[-9,13,30]),
        key(79,[0,1,16],[.22,.02,-.08,.07,1],[9,15,34],[-9,12,36],[5,-10,3],[-6,7,6]),
        key(89,[0,1,17],[.01,.02,.1,.07,1],[8,10,40],[-8,5,41],[6,-13,6],[-6,6,11]),
        key(98,[0,0,17],[-.15,.03,.2,.08,2],[7,4,43],[-7,-3,43],[6,-13,9],[-6,4,13]),
        key(105,[0,1,16],[.13,.04,.05,-.06,1],[7,9,40],[-7,4,42],[6,-13,9],[-6,3,11]),
        key(113,[0,3,13],[.78,.08,-.29,-.14,-1],[9,25,24],[-8,23,25],[6,-13,6],[-5,4,7]),
        key(118,[0,3,10],[1.04,.09,-.31,.01,-2],[9,23,11],[-8,21,12],[6,-9,3],[-5,5,3]),
        press(key,slam),...rebound(key,ready,125,131,140,153,168),ready(231)];
    },
    layers:[{id:'strata-heave',name:'断层翻涌',at:149},{id:'strata-store',name:'蓄岩同坠',at:99},
      {id:'strata-rift',name:'深壑与支裂',at:161},{id:'strata-bed',name:'拔石浅坑',at:44},
      {id:'strata-draw',name:'引石悬砂',at:54},{id:'strata-slip',name:'坠岩尾迹',at:119},
      {id:'strata-wake',name:'崩塌尘浪',at:155},{id:'strata-grind',name:'震击飞石',at:141}],
    draw,drawLive:street
  };
})();
