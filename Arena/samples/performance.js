/* BODY-001 rehearsal. One scrubbable performance per cut, in Kinetics/poses.js
   body space. The clock supplies only the root travel and the sample time. */
(() => {
  'use strict';
  const A = globalThis.Arena;
  const clamp = x => Math.min(1, Math.max(0, x));
  const add = (a,b,k=1) => [a[0]+k*b[0], a[1]+k*b[1], a[2]+k*b[2]];
  const dot = (a,b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const unit = a => { const n = Math.hypot(...a) || 1; return a.map(x => x/n); };

  // Values are [across, forward, height]. Turns are spine pitch, roll, shoulder
  // and pelvis yaw in radians, then two offsets for independent head tracking.
  const rear = [5,-6,1], lead = [-5,6,1];
  function key(t, pelvis, [pitch,roll,yaw,hip,gaze=0,lift=0], right, left, rf=rear, lf=lead) {
    return {t, q:[...pelvis,pitch,roll,yaw,hip,gaze,lift,...right,...left,...rf,...lf]};
  }
  const ready = t => key(t,[0,0,16.8],[.07,0,.22,.19],[8,4,20],[-6,10,24]);
  const load = (t,shift=0) => key(t,[1,-3,12],[.48,.09,.61,.33,-1],[8,-4,15],[-5,10,23],[5,-6+shift,1],[-5,6+shift,1]);
  // A and C share the opening push. The stepping foot swings ahead of the
  // centre of mass before the heel catches it. The rear leg trails in flight.
  const push = t => key(t,[0,2,14],[.64,.02,.44,.23,-3],[8,-7,17],[-7,16,21],[5,-9,2],[-4,3,6]);
  const pass = t => key(t,[0,3,14],[.73,0,-.08,-.04,-3],[10,6,14],[-9,7,14],[5,-13,6],[-4,-3,6]);
  // Counter the root's small weight transfers at the two planted ankles.
  const brace = (t,shift,hip,turn,r,l) => key(t,hip,turn,r,l,[6,-10+shift,1],[-5,10+shift,1]);
  const gather = t => brace(t,1.2,[.6,0,14],[.16,.1,.04,.26,-.4],[9,14,21],[-5,10,26]);
  const tracks = {
    rising:[
      ready(0), load(7,3), push(12), pass(16),
      key(20,[0,2,15],[.69,-.05,-.58,-.29,-3],[5,18,20],[-8,-7,18],[4,-13,7],[-4,-5,4]),
      key(28,[0,1,13],[.55,-.04,-.68,.06,-2],[4,17,21],[-7,-6,16],[5,-9,5],[-4,10,5]),
      key(33,[0,3,12],[.44,-.06,-.38,.13,-2],[6,16,18],[-10,4,15],[6,-9,2],[-5,11,1]),
      brace(36,0,[0,4,11],[.37,-.08,-.2,.19,-1],[8,14,18],[-8,11,20]),
      brace(42,1.1,[0,3,10],[.34,.03,.16,.23,-1],[10,11,14],[-5,13,22]),
      gather(58),
      brace(67,1,[1,-1,14.4],[.08,.13,.15,.31],[10,12,23],[-5,12,25]),
      // Pull the cupped hand back in an arc. The hips reverse first while
      // the shoulder and elbow keep winding over the loaded rear foot.
      brace(79,3,[2,-3,12],[.29,.27,.83,.58,-.5],[12,2,16],[-4,15,24]),
      brace(88,3.1,[2,-4,9],[.57,.32,1.04,.38,-1,1],[10,-8,9],[-4,16,20]),
      brace(91,2,[1,-2,9.6],[.56,.28,.93,.06,-1,1],[9,-9,8],[-6,15,20]),
      key(95,[0,2,12],[.34,.12,.26,-.28,-1],[8,4,8],[-10,8,20],[5,-12,2],[-5,6,1]),
      key(98,[0,3,15],[.17,0,-.41,-.45],[5,15,11],[-9,1,20],[4,-9,3],[-5,1,1]),
      key(100,[0,3,17],[.06,-.09,-.79,-.5],[4,19,18],[-9,-4,19],[4,-5,5],[-5,-2,1]),
      key(105,[0,3,19],[-.15,-.16,-1.11,-.73,1],[3,17,40],[-8,-9,18],[4,5,10],[-5,-7,2]),
      key(111,[0,2,19],[-.22,-.14,-1.16,-.82,2],[2,12.5,47.7],[-8,-10,20],[4,9,13],[-5,-8,3]),
      key(127,[0,1,18.5],[-.17,-.04,-.84,-.53,1],[4,12.5,46],[-10,-6,23],[4,7,11],[-5,-10,5]),
      key(142,[0,0,17],[.03,.05,-.32,-.24],[9,16,34],[-10,0,25],[5,1,7],[-5,-7,4]),
      key(153,[0,-1,16.5],[.15,.03,.08,.18],[10,10,24],[-8,10,25],[5,-7,3],[-5,7,2]),
      key(158,[0,0,15],[.22,0,.23,.21],[10,8,19],[-7,13,23]),
      key(163,[0,2,10.7],[.49,-.08,.39,.3,-2],[11,7,12],[-6,16,19]),
      key(175,[0,-.6,15],[.18,0,.3,.22],[8,3,17],[-6,11,22]),
      ready(186)
    ],
    falling:[
      ready(0),
      key(5,[0,-2,12],[.45,.03,.17,.22,-1],[10,-3,15],[-9,2,14],[5,-5,1],[-5,7,1]),
      key(9,[0,-3,9],[.66,.04,.22,.27,-2],[8,-9,15],[-7,-6,16],[5,-4,1],[-5,8,1]),
      key(12,[0,-2,11],[.48,0,.05,.17,-1],[9,-2,10],[-8,0,11],[5,-4,1],[-5,8,1]),
      key(16,[0,2,18],[.18,-.04,-.18,.02],[7,13,23],[-6,14,28],[4,-6,2],[-4,4,1]),
      key(25,[0,1,18.5],[.23,-.08,-.35,-.19],[8,14,33],[-7,13,38],[5,-10,7],[-4,7,11]),
      key(36,[0,1,17],[.08,-.1,.08,.23,1],[11,11,36],[-8,2,42],[5,-10,8],[-5,7,14]),
      // Gather the lead knee before the shoulders finish the backswing.
      key(43,[0,0,15.5],[-.08,-.08,.41,.4,2,-1],[12,1,41],[-6,-6,42],[6,-11,9],[-6,10,15]),
      key(48,[0,-1,15],[-.24,-.03,.56,.34,3,-1],[9,-9,42],[-6,-14,39],[6,-7,12],[-5,7,16]),
      // Carry the hammer past the crown as the chest tips over the knees.
      key(55,[0,-1,17],[-.36,.07,.42,.18,4,-2],[7,-15,39],[-7,-12,41],[5,-9,11],[-5,-3,12]),
      key(66,[0,1,17],[.07,.03,.25,.08,2,-1],[8,-7,44],[-7,-5,44],[6,-12,9],[-6,-7,12]),
      key(72,[0,2,16],[.45,-.04,.04,-.07,-1],[8,13,40],[-7,15,39],[6,-11,7],[-6,-3,9]),
      key(77,[0,3,14],[.76,-.04,-.11,-.14,-2],[8,24,24],[-7,23,21],[7,-9,4],[-7,1,5]),
      key(80,[0,2,11],[.98,0,-.08,-.07,-3],[9,22,10],[-9,21,9],[7,-8,2],[-7,3,2]),
      key(82,[0,2,9],[1.06,0,-.04,0,-3,1],[9,18,2.5],[-9,17,2.5],[7,-8,1],[-7,3,1]),
      // Hands stay planted as the shoulders take the blow, hips sink last.
      key(86,[.5,2,7.6],[1.26,.13,-.1,.04,-4,-1],[9,15.9,2.5],[-9,14.9,2.5],[7,-10.1,1],[-7,.9,1]),
      key(94,[0,-1,6.3],[1.13,.07,.16,.21,-3,0],[9,15.6,2.5],[-9,14.6,2.5],[7,-10.4,1],[-7,.6,1]),
      key(102,[-1,-2,7.4],[.97,.04,.29,.26,-1,1],[9,16,2.5],[-9,15,2.5],[7,-10,1],[-7,1,1]),
      key(109,[.5,-1,8.7],[.87,.16,.41,.26,-1,1],[9,16.3,2.5],[-9,14,6],[7,-9.7,1],[-7,1.3,1]),
      key(117,[1,-2,10],[.72,.12,.39,.31,-2,1],[10,13,5],[-9,11,10],[7,-9,1],[-6,5,3]),
      key(127,[.5,-2,13],[.38,.07,.38,.28,-1],[10,6,10],[-7,11,18],[7,-9,1],lead),
      key(140,[0,0,16.1],[.14,0,.18,.1],[9,1,16],[-6,10,23],[5,-6,2],lead),
      ready(157)
    ],
    drive:[
      ready(0), load(7,2), push(11), pass(15),
      key(18,[0,3,13],[.79,-.04,-.59,-.33,-4],[5,17,17],[-9,-5,18],[5,-10,8],[-4,-7,4]),
      key(25,[0,2,12],[.62,.04,-.31,.05,-3],[7,15,16],[-7,2,16],[6,-10,6],[-5,11,4]),
      key(28,[0,3,11],[.57,.03,-.11,.1,-2],[8,13,15],[-10,7,15],[6,-9,4],[-5,12,2]),
      brace(32,0,[0,4,11],[.46,.04,.16,.15,-2],[8,10,15],[-5,16,22]),
      brace(38,1.5,[0,3,10.6],[.3,.03,.37,.26,-1],[9,4,17],[-5,18,21]),
      brace(48,3.3,[1,-2,13],[.14,.14,.82,.57],[11,-6,18],[-4,16,25]),
      brace(55,4,[2,-4,11.3],[.27,.22,1.15,.62,-1],[10,-11,17],[-4,14,24]),
      // Unseat the rear heel and drive the hip before the fist clears the ribs.
      brace(60,2.5,[1,-2,10.1],[.41,.17,1.17,.04,-1],[10,-12,17],[-5,16,22]),
      key(63,[0,1,11.4],[.5,.08,.82,-.32,-2],[11,-8,19],[-8,17,21],[5,-12,2],[-5,12,4]),
      key(66,[0,3,12.6],[.56,-.01,.05,-.61,-3],[9,5,22],[-10,7,21],[5,-15,4],[-5,14,3]),
      key(69,[0,3,13],[.46,-.09,-.78,-.68,-2],[5,19,24],[-7,-4,20],[5,-15,5],[-5,10,1]),
      // Brief give against the target, then extend through it over the lead foot.
      key(70,[0,3,12.6],[.52,-.08,-.92,-.67,-2],[4,21,23],[-7,-6,20],[5,-15,5],[-5,8.4,1]),
      key(74,[0,5,14],[.48,-.11,-1.18,-.56,-3],[3,32,24],[-6,-8,20],[5,-13,5],[-5,4.3,1]),
      key(79,[0,5.5,13],[.57,-.06,-1.06,-.38,-4],[3,31,23],[-7,-5,23],[5,-12,4],[-5,3,1]),
      key(85,[0,2,11],[.45,.02,-.62,-.13,-2],[8,19,18],[-6,3,22],[6,-10,1],[-5,5,1]),
      key(94,[0,-2,14],[.15,.13,.26,.08],[10,1,19],[-6,12,24],[6,-6,1],[-5,8,1]),
      key(104,[0,-1,15.1],[.1,.03,.32,.25],[8,2,20],[-5,11,25]),
      ready(118)
    ],
    orb:[
      ready(0),
      key(13,[1,-1,14.6],[.21,.12,.44,.27],[10,3,14],[-6,11,25]),
      key(28,[1,0,14],[.21,.13,.19,.25],[10,11,15],[-5,12,24]),
      key(48,[0,1,15],[.14,.06,-.09,.12],[8,16,21],[-7,8,25]),
      key(64,[0,1,16],[.03,-.02,-.31,.02],[6,17,26],[-8,3,23]),
      // Load the rear heel. Wind the shoulder across the ribs, then cut
      // straight from waist height through the center of the target.
      key(69,[1,-1,14.8],[.02,.12,.15,.29],[11,10,24],[-6,10,25],[5,-8,3],[-5,11,1]),
      key(75,[2,-3,12.4],[.09,.18,.81,.45,1],[10,-10,22],[-5,14,25],[5,-8,1],[-5,13,1]),
      key(79,[2,-1,13.6],[.04,.16,1.03,.43,2],[8,-14,21],[-4,16,26],[5,-8,1],[-4,14,4]),
      key(82,[0,1,14],[.19,.03,.53,.02,1],[12,-1,22],[-7,12,23],[5,-10,1],[-6,14,3]),
      key(84,[0,2,14.5],[.27,-.06,-.24,-.35],[9,10,24],[-8,3,20],[5,-12,2],[-6,12.5,1]),
      key(86,[0,3,15],[.34,-.09,-.78,-.55],[5,19,24],[-7,-4,20],[5,-13,3],[-6,10.5,1]),
      key(89,[0,4,13],[.53,-.08,-1.14,-.71],[2,28,23],[-7,-10,18],[5,-14,4],[-6,9,1]),
      // Keep the front foot at x=369 until the rear heel catches the step.
      // Let the shoulder rebound before drawing the lead foot back under it.
      key(93,[1,1,13],[.23,.08,-.72,-.45],[5,21,21],[-7,-5,22],[5,-15.5,3],[-6,13.4,1]),
      key(96,[1,-2,11.3],[-.09,.14,-.23,-.16,1],[9,12,18],[-5,6,23],[5,-13.7,1],[-6,16.3,1]),
      key(100,[1,-2,12.7],[-.14,.1,.05,.14,1],[10,5,18],[-5,12,24],[5,-12,1],[-6,14,4]),
      key(105,[0,0,13.5],[.07,.04,.11,.13],[9,6,19],[-6,13,24],[5,-13,1],[-5,9,1]),
      key(112,[0,1,14],[.19,.05,-.04,.07],[8,8,18],[-6,12,24],[5,-14,1],[-5,8,1]),
      key(121,[0,1,15],[.15,.03,.05,.11],[8,7,19],[-6,11,24],[5,-9,3],[-5,5.5,1]),
      key(132,[0,0,15.6],[.12,.01,.11,.12],[8,5,21],[-6,11,24],[5,-5.8,1],[-5,6,2]),
      key(142,[0,0,15.2],[.1,0,.17,.17],[8,4,19],[-6,10,24]),
      ready(154)
    ]
  };

  // Compile drafts as well as published studies. Each track uses the same
  // reach-limited body for hand anchors, drawing and frame-by-frame seeking.
  const copyTrack = track => track.map(({t,q})=>({t,q:q.slice()}));
  const helpers = Object.freeze({key,ready,load,push,pass,brace,gather,
    original:id=>copyTrack(tracks[id])});
  for (const art of Object.values(A.arts || {})) tracks[art.id] = art.poses(helpers);

  // Shape-preserving cubic tangents. A channel can run through a passing key
  // while a planted heel or a loaded shoulder stays exactly on its plateau.
  function compile(track) {
    track.forEach((key,i) => {
      const a = track[i-1], b = track[i+1];
      key.slope = key.q.map((x,j) => {
        if (!a || !b) return 0;
        const u = (x-a.q[j])/(key.t-a.t), v = (b.q[j]-x)/(b.t-key.t);
        return u*v > 0 ? 2*u*v/(u+v) : 0;
      });
    });
    return track;
  }
  for (const track of Object.values(tracks)) compile(track);

  // Trial-only replacements stay isolated. Authored strikes may also use
  // their own cast-selected pose after admission, with no revision required.
  const candidates=new Map();
  function trackFor(id,trial,variant) {
    if (trial!==true && !Number.isInteger(variant)) return tracks[id];
    const art=A.arts?.[id], variants=art?.variantPoses;
    const cut=Array.isArray(variants) && Number.isInteger(variant) ? variants[variant] : null;
    if (trial!==true && (typeof cut!=='function' ||
        (typeof art?.variantFor!=='function' && !art?.study?.strides && !(variant===0 && art?.study?.airFallback)))) return tracks[id];
    const build=cut ?? art?.trialPoses ?? A.wind?.trialPoses?.[id];
    if (!build) return tracks[id];
    const name=cut ? id+':'+variant : id;
    const saved=candidates.get(name);
    if (saved?.build===build) return saved.track;
    const track=compile(copyTrack(build(helpers)));
    candidates.set(name,{build,track});
    return track;
  }
  function sample({id,t,trial,variant}) {
    const keys = trackFor(id,trial,variant);
    let i = 1;
    while (i < keys.length-1 && keys[i].t < t) i++;
    const a = keys[i-1], b = keys[i], dt = b.t-a.t;
    const u = clamp((t-a.t)/dt), v = 1-u, s = u*u*(3-2*u);
    return a.q.map((x,j) => x+(b.q[j]-x)*s + dt*u*v*(v*a.slope[j]-u*b.slope[j]));
  }

  // Interpolate the same 21 body-space channels that drive the drawn joints.
  // There is only one rig, including during a turn or an interrupted recovery.
  // Guard effects can borrow the visible body's pose without drawing it again.
  function frame(p,s) {
    if (s.guardPose) return s.guardPose;
    const {dx=1,dy=0,bridge,settle}=s;
    const q=sample(s), u=clamp(settle ?? bridge?.weight ?? 0);
    if (!u) return {q,dx,dy,native:0};
    // Re-entry can interrupt a walking guard or a partial return. Its
    // captured channels already include the outgoing native blend.
    const prev = settle != null ? A.nativePose(p,null,s.worldTick??s.t)
      : bridge.pose ? bridge.pose
      : bridge.action ? A.nativePose(bridge.player,bridge.action,bridge.tick)
      : {q:sample({...bridge,trial:bridge.trial??s.trial}),dx:bridge.dx??dx,dy:bridge.dy??dy,native:0};
    if (u===1) return prev;
    const k=u*u*(3-2*u);
    for(let i=0;i<q.length;i++)q[i]+=(prev.q[i]-q[i])*k;
    const turn=Math.atan2(dx*prev.dy-dy*prev.dx,dx*prev.dx+dy*prev.dy)*k;
    const a=Math.cos(turn),b=Math.sin(turn);
    return {q,dx:dx*a-dy*b,dy:dy*a+dx*b,native:prev.native*k};
  }

  // MannequinPoses exposes clip playback, but has no pelvis/roll override.
  // Use the same two-bone reach, tilt frame and right-facing projection here.
  // Solve the end cap before projecting it, including the rig's reach limit.
  function limb(root, target, length, pole) {
    const delta = add(target,root,-1), dir = unit(delta);
    const d = Math.max(2, Math.min(length*2.4, Math.hypot(...delta)));
    const bend = pole(dir), normal = unit(add(bend,dir,-dot(bend,dir)));
    const mid = add(add(root,dir,d/2),normal,Math.sqrt(Math.max(0,length*length-d*d/4)));
    return {root,mid,end:add(root,dir,d)};
  }
  function body({q,native}) {
    const pelvis = q.slice(0,3);
    const angle = Math.hypot(q[3],q[4]), k = angle ? Math.sin(angle)/angle : 1;
    const up = [q[4]*k,q[3]*k,Math.cos(angle)], chest = add(pelvis,up,10);
    const tilt = v => add(v,add([0,0,1],up),-dot(v,up)/(1+up[2]));
    const right = tilt([Math.cos(q[5]),-Math.sin(q[5]),0]);
    const front = tilt([Math.sin(q[5]),Math.cos(q[5]),0]);
    const across = [Math.cos(q[6]),-Math.sin(q[6]),0];
    const forward = [Math.sin(q[6]),Math.cos(q[6]),0];
    const head = add(add(add(chest,unit(add(up,[0,0,.5])),9),front),[0,q[7],q[8]]);
    function arm(side,i) {
      const target = q.slice(i,i+3);
      const shrug = clamp((target[2]-chest[2]-4)/10)*(1-native);
      const shoulder = add(add(chest,right,side*6),up,shrug*1.8);
      return limb(shoulder,target,7.4,d => add(add(add([0,-.25,-.3],front,d[2]),[0,0,1],-dot(d,front)),right,side*(.65-.15*native)));
    }
    function leg(side,i) {
      const hip = add(pelvis,across,side*3.1);
      const bend=.25+2*clamp((14-pelvis[2])/7);
      const leg = limb(hip,q.slice(i,i+3),9.2,d => add(add([0,0,dot(d,forward)],forward,-d[2]),across,side*(bend+(.18-bend)*native)));
      const shin = unit(add(leg.end,leg.mid,-1)), raised = clamp((leg.end[2]-1.5)/5);
      const toe = add([0,0,raised*dot(shin,forward)],forward,1-raised*(1+shin[2]));
      leg.toe = add(leg.end,unit(toe),3.4);
      return leg;
    }
    return {pelvis,chest,head,right,front,yaw:q[5],rh:arm(1,9),lh:arm(-1,12),rf:leg(1,15),lf:leg(-1,18)};
  }

  // Turn in the ground plane before projecting height. The review defaults
  // keep its original right-facing rig, including the reach-limited palm.
  function projection({dx,dy,native}) {
    if (native) return v => [dx*v[1]-dy*v[0], .53*dx*v[0]+(.53+.03*native)*dy*v[1]-v[2]];
    return v => [dx*v[1]-dy*v[0], .53*(dx*v[0]+dy*v[1])-v[2]];
  }
  function absolute(p,pose) {
    const project=projection(pose);
    return v=>{
      const [x,y]=project(v);
      return {x:p.x+x,y:p.y-(p.z||0)+y};
    };
  }
  function hand(p,sequence,side=1) {
    const pose=frame(p,sequence), arm=body(pose)[side<0?'lh':'rh'];
    return absolute(p,pose)(arm.end);
  }
  // x/y are the reach-limited cap. Use forearm for a tool axis, and front
  // to split the hilt around the torso when the hand crosses in depth.
  function grip(p,sequence,side=1) {
    const pose=frame(p,sequence), rig=body(pose), at=absolute(p,pose);
    const arm=side<0?rig.lh:rig.rh, palm=at(arm.end), elbow=at(arm.mid);
    let x=palm.x-elbow.x,y=palm.y-elbow.y;
    if (Math.hypot(x,y)<1e-6) {x=pose.dx;y=pose.dy;}
    const n=Math.hypot(x,y)||1;
    const offset=add(arm.end,rig.chest,-1);
    const depth=pose.dx*offset[0]+pose.dy*offset[1];
    return {...palm,palm,elbow,forearm:{x:x/n,y:y/n},angle:Math.atan2(y,x),
      side:side<0?-1:1,front:depth>=0,depth};
  }
  function joints(p,sequence) {
    const pose=frame(p,sequence), rig=body(pose), at=absolute(p,pose);
    return {pelvis:at(rig.pelvis),chest:at(rig.chest),head:at(rig.head),
      rh:at(rig.rh.end),lh:at(rig.lh.end),rf:at(rig.rf.end),lf:at(rig.lf.end)};
  }

  const ink = '#0d1b26', ivory = '#fff8de', mint = '#71f6d1', slate = '#8ba7ae', light = '#eaf2ea';
  const near = [slate,light], far = ['#617887','#a6bdc0'];
  function draw(c,p,sequence) {
    // Some painters relight the model through this function. A released
    // effect may still query joints, but cannot redraw its former owner.
    if(sequence.detached)return;
    const pose=frame(p,sequence);
    const {pelvis,chest,head,right,front,yaw,rh,lh,rf,lf} = body(pose);
    const {dx,dy} = pose, project = projection(pose);
    const parts = [], depth = a => (dx*a[0]+dy*a[1])*.83+a[2]*.55;
    const put = (a,b,paint) => parts.push({depth:(depth(a)+depth(b))/2,paint});
    function oval([x,y],w,h,color,dx=0,dy=0) {
      c.fillStyle=color; c.beginPath(); c.ellipse(x+dx,y+dy,w,h,0,0,Math.PI*2); c.fill();
    }
    function line([x,y],[u,v],width,color,dx=0,dy=0) {
      c.lineWidth=width; c.strokeStyle=color; c.beginPath();
      c.moveTo(x+dx,y+dy); c.lineTo(u+dx,v+dy); c.stroke();
    }
    function bone(a,b,width,tone) {
      line(a,b,width+2.8,ink); line(a,b,width,tone[0]); line(a,b,width*.64,tone[1],-.6,-.9);
    }
    for (const segment of [lf,rf,lh,rh]) {
      const {root,mid,end,toe} = segment;
      const tone = (segment===lf || segment===lh) === (dx>=0) ? far : near;
      const a = project(root), b = project(mid), e = project(end);
      put(root,mid,() => {
        bone(a,b,toe?5.3:4.6,tone);
        if (!toe) oval(a,3.5,3.5,tone[1]);
      });
      put(mid,end,() => {
        bone(b,e,toe?4.3:4.2,tone);
        if (toe) {
          line(e,project(toe),5.8,ink); line(e,project(toe),3.1,tone[1],0,-.4);
          oval(b,2.5,2.2,ink);
        } else {
          oval(e,3.4,3.5,ink); oval(e,2.1,2.2,ivory,-.4,-.5);
        }
      });
    }
    put(pelvis,chest,() => {
      const a = project(pelvis), b = project(chest);
      const l = project(add(chest,right,-5)), r = project(add(chest,right,5));
      line(a,b,13.5,ink); line(l,r,8.6,ink); oval(b,7.8,6.8,ink);
      line(a,b,9.6,slate); line(l,r,5.6,slate,0,-.4); oval(b,6.7,5.5,light,0,-.8);
      const torsoX=b[0]-a[0], torsoY=b[1]-a[1], n=Math.hypot(torsoX,torsoY)||1;
      line([a[0]+torsoY*5/n,a[1]-torsoX*5/n],[a[0]-torsoY*5/n,a[1]+torsoX*5/n],3.4,ink);
      if (front[0]*dx+front[1]*dy>-.3) {
        const mark = add(chest,front,3.6);
        line(project(add(mark,right,-2.6)),project(add(mark,right,2.6)),2.2,'#387477',0,1);
      } else line(b,[(a[0]+b[0])/2,(a[1]+b[1])/2],1.8,slate);
    });
    put(head,head,() => {
      const h = project(head), x=h[0]+2.5*dx*Math.cos(yaw*.3), y=h[1]+2.7*Math.sin(yaw*.3)+.5+dy*1.6;
      oval(h,7.2,7.9,ink,0,.4); oval(h,6,6.6,slate,0,-.4); oval(h,5.1,5.3,ivory,-1,-1.5);
      if (dy>-.8) { oval([x,y],4.5,2.7,ink); line([x-2,y-.5],[x+2,y-.5],1.3,mint); }
    });
    c.save();
    c.translate(p.x,p.y-(p.z||0));
    c.lineJoin=c.lineCap='round';
    for (const part of parts.sort((a,b) => a.depth-b.depth)) part.paint();
    c.restore();
  }
  A.performance = Object.freeze({draw,hand,grip,joints,frame});
})();
