// One visual selection per study. No progression, collision, input or replay state.
(() => {
  'use strict';
  const A=globalThis.Arena;
  // Fixed source rectangles in the 800 × 450 rehearsal stage. The drawer
  // and the inline viewer share the same view for the entire performance.
  const standard=Object.freeze({x:290,y:103,width:290,height:188});
  // Both branches share the airborne flame and the same landing plane.
  const fireJump=Object.freeze({...standard,y:74});
  // The bird runs on far past its target. This wider cut has the same proportions
  // and keeps the standing point and the landing plane of the jump.
  const fireFlight=Object.freeze({x:281,y:34,width:364,height:236});
  const framing=new Map([
    // Wave 04. Allow for the full approach and the detached effect after control returns.
    ['budtrap',Object.freeze({x:293,y:112,width:272,height:176})],
    ['bramble',Object.freeze({x:306,y:131,width:232,height:150})],
    ['vinehook',Object.freeze({x:206,y:92,width:316,height:205})],
    ['heartwood',Object.freeze({x:385,y:167,width:170,height:110})],
    ['undertow',Object.freeze({x:305,y:146,width:242,height:157})],
    ['floe',Object.freeze({x:285,y:147,width:246,height:159})],
    ['sluice',Object.freeze({x:246,y:62,width:406,height:263})],
    ['fountain',Object.freeze({x:347,y:152,width:190,height:123})],
    ['scree',Object.freeze({x:270,y:120,width:308,height:200})],
    ['keystone',Object.freeze({x:171,y:71,width:374,height:242})],
    ['outcrop',Object.freeze({x:260,y:117,width:256,height:166})],
    ['drumrock',Object.freeze({x:273,y:114,width:272,height:176})],
    ['relay',Object.freeze({x:281,y:117,width:324,height:210})],
    ['fulgur',Object.freeze({x:202,y:76,width:350,height:227})],
    ['flashpoint',Object.freeze({x:256,y:96,width:322,height:209})],
    ['firebrand',Object.freeze({x:272,y:131,width:282,height:183})],
    ['firedance',Object.freeze({x:290,y:112,width:244,height:158})],
    ['emberwake',Object.freeze({x:303,y:103,width:276,height:179})],
    ['rivet',Object.freeze({x:278,y:83,width:412,height:267})],
    ['glint',Object.freeze({x:275,y:114,width:286,height:185})],
    ['seedwake',Object.freeze({x:218,y:96,width:290,height:188})],
    ['stormline',Object.freeze({x:189,y:100,width:361,height:234})],
    ['heelrift',Object.freeze({x:282,y:100,width:290,height:188})],
    ['giltfall',Object.freeze({x:223,y:58,width:330,height:214})],
    ['backwash',Object.freeze({x:274,y:116,width:336,height:218})],
    ['rime',Object.freeze({x:326,y:147,width:210,height:136})],
    ['spark',Object.freeze({x:365,y:172,width:174,height:113})],
    // Keep the same ground line at y=232 and frame the final launch of the seven-hit rush.
    ['vault',Object.freeze({x:275,y:5,width:480,height:311})],
    ['pulse',Object.freeze({x:190,y:52,width:416,height:270})],
    ['updraft',Object.freeze({x:293,y:94,width:344,height:223})],
    ['emberwheel',Object.freeze({x:204,y:16,width:450,height:292})],
    ['sunfall',Object.freeze({x:218,y:0,width:582,height:377})],
    ['geyser',Object.freeze({x:246,y:58,width:399,height:259})],
    ['rootrun',Object.freeze({x:338,y:103,width:290,height:188})],
    ['breaker',Object.freeze({x:294,y:102,width:316,height:205})],
    // Include the material forming behind the caster before the staggered release.
    ['edgecall',Object.freeze({x:208,y:62,width:416,height:270})],
    ['lance',Object.freeze({x:312,y:124,width:230,height:149})],
    ['cinderjump',fireJump],['cinder',fireFlight],
    ['windstep',Object.freeze({x:290,y:64,width:290,height:188})],
    // Include the first diagonal's sky entry and the last strike's runoff.
    ['thunderfall',Object.freeze({x:210,y:0,width:520,height:337})]
  ]);
  const reviewFrame=id=>framing.get(id) ?? standard;
  const kits=new Map([['rising',A.liftFX],['falling',A.diveFX],['drive',A.punchFX]]);
  const rows=new Map(), enabled=new Map();
  const reduce=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  for(const [id,kit] of kits) {
    const list=Object.freeze([...(A.wind?.layers(id) || []),...A.accents.layers(id),...kit.layers,...A.joins.byId(id).fx,
      Object.freeze({id:'echo',name:'人物残影'}),Object.freeze({id:'camera',name:'命中轻震'})]);
    rows.set(id,list);
  }
  // The seed has its own mask and no movement bridge or physical recipe.
  if(A.wind)rows.set('orb',A.wind.layers('orb'));
  // Preserve authored order (main first) and the representative solo beat.
  for(const art of Object.values(A.arts || {}))
    rows.set(art.id,Object.freeze(art.layers.map(layer=>Object.freeze({...layer}))));
  for(const [id,list] of rows)enabled.set(id,new Set(list.map(f=>f.id)));
  // A saved inspection mask can hide every effect in the viewer. Street
  // practice always uses the complete registered art without editing that mask.
  const complete = new Map(enabled);
  const maskFor = (id,sequence) => (sequence?.live ? complete : enabled).get(id);
  function read(id) {
    if(!rows.has(id)) return;
    return {blend:kits.has(id)?A.joins.read(id).blend:0,effects:[...enabled.get(id)]};
  }
  function apply(id,patch) {
    if(!rows.has(id))return;
    const list=rows.get(id).map(f=>f.id);
    const effects=patch==null?list:Array.isArray(patch.effects)?list.filter(key=>patch.effects.includes(key)):read(id).effects;
    enabled.set(id,new Set(effects));
    if(kits.has(id))A.joins.preview(id,patch==null?null:{blend:patch.blend,effects});
    return read(id);
  }
  // Transform authored ground marks, not a flattened canvas. The lateral
  // sign is the caster's right. Height stays vertical, even on north shots.
  // Each emitted strand samples the collision offset from its birth tick.
  function space(p,q) {
    const study=A.sequence.studyFor(q.id), start=study.x[0][1];
    const length=q.live && Math.hypot(q.dx,q.dy);
    const dx=length?q.dx/length:1,dy=length?q.dy/length:0;
    const shifts=q.corrections || [];
    const shiftAt=t=>shifts.findLast(step=>step.at<=t);
    const d=A.sequence.rootAt(study,q.t).x-start, current=shiftAt(q.t);
    const ox=q.live ? q.originX ?? p.x-d*dx-(current?.x??0) : start;
    const oy=q.live ? q.originY ?? p.y-d*dy-(current?.y??0) : 232;
    function offset(along,lateral=0,z=0,at=q.t) {
      const shift=q.live && shiftAt(at);
      return {x:ox+dx*along-dy*lateral+(shift?.x??0),
        y:oy+dy*along+dx*lateral+(shift?.y??0),z};
    }
    function point(x,y=232,z=0,at=q.t) {
      return q.live ? offset(x-start,y-232,z,at) : {x,y,z};
    }
    function root(at=q.t) {
      const v=A.sequence.rootAt(study,at);
      return point(v.x,232,v.z,at);
    }
    function project(v) {
      const {x,y,z}=A.projected(v.z==null?{...v,z:0}:v);
      return {x,y:y-z};
    }
    return {point,offset,root,project};
  }

  // Keep actual cast order and drop stale or immune actors. An aimed end
  // point alone is never proof of contact.
  function confirmed(s) {
    const q=s.sequence;
    if(!q?.live)return s.targets;
    const ids=new Set(q.confirmedTargets || []);
    for(const hit of q.hits || [])if(hit.at<=q.t)ids.add(hit.targetId);
    if(q.vine?.targetId!=null)ids.add(q.vine.targetId);
    const targets=[];
    for(const id of ids){
      const actor=s.targets.find(t=>t.id===id);
      if(actor && !actor.tags?.['tag:invulnerable'])targets.push(actor);
    }
    return targets;
  }
  function studyPass(c,p,s,front,actors) {
    const q=s.sequence, art=A.arts?.[q?.id];
    // A rehearsal paints a scripted pair. If the preview loses its dummy
    // during a seek, leave the body visible until the pair is available.
    // Street effects below always run, including on an empty lane.
    if(!art || (!q.live && !s.targets?.length))return;
    const mask=maskFor(art.id,q);
    if(!mask?.size)return;
    const draw=q.live && art.drawLive || art.draw;
    // Background masks can test every projected body without acquiring
    // target references. A detached cast still paints from its own anchor.
    function someBody(test) {
      actors??=[p,...s.targets.map(A.projected)];
      return actors.some(({x,y,z})=>test(x,y-z));
    }
    const state=q.live?{...s,targets:confirmed(s),someBody}:s;
    const empty=q.live && !state.targets.length && !art.drawLive;
    // Original rehearsal-only layers assume a fixed training dummy. New
    // live painters can use their real impacts and a separate miss pass.
    function on(key) {
      if(!mask.has(key))return false;
      if(empty && (key==='metal-contact' || key==='cinder-light' || key==='cinder-break' ||
          key==='lift-crush' || key==='lift-break' ||
          key==='metal-shadow' && q.contact>=0 && q.t>=q.contact ||
          key==='cinder-ash' && q.id==='cinder' && q.t>=q.contact))return false;
      return true;
    }
    c.save();
    try { draw.call(art,c,p,state,front,on); }
    finally { c.restore(); }
  }
  const nudge=[2,2,1,0,-1,-1];
  function camera(c,p,a,sequence) {
    if(sequence?.detached || sequence?.idle)return;
    if(!maskFor(a?.routeId,sequence)?.has('camera') || !a.confirmedTargets?.length || reduce?.matches)return;
    const t=sequence?sequence.t-sequence.contact:a.age-A.motionById(a.motionId).wind-1;
    // One short offset in the line of force, with a one-pixel return.
    // Draw the exposed street edge explicitly to keep seeks independent.
    const d=nudge[t];
    if(!d)return;
    const dx=a.routeId==='drive'?Math.round(d*a.dx):0;
    const dy=a.routeId==='drive'?Math.round(d*a.dy):a.routeId==='rising'?-d:d;
    c.save();c.fillStyle='#17272f';
    if(dx)c.fillRect(dx<0?800+dx:0,0,Math.abs(dx),450);
    if(dy)c.fillRect(0,dy<0?450+dy:0,800,Math.abs(dy));
    c.restore();
    c.translate(dx,dy);
  }
  function echo(c,p,a,tick,figure,join,sequence) {
    if(sequence?.detached || sequence?.idle || sequence?.bridge || sequence?.settle)return;
    if(!maskFor(a?.routeId,sequence)?.has('echo'))return;
    if(sequence){
      // Rewind both the pose and its root. Only the impulse gets a second
      // silhouette. The planted gather and the recovery stay single.
      const dt=sequence.t-sequence.contact, lag=5;
      if(dt < -12 || dt >= 10 || !A.performance)return;
      const q={...p,x:p.x-lag*p.vx,y:p.y-lag*p.vy,z:Math.max(0,p.z-lag*p.vz)};
      c.save();
      c.globalAlpha*=.22*Math.min(1,(dt+13)/8,(10-dt)/9);
      A.performance.draw(c,q,{...sequence,t:sequence.t-lag});
      c.restore();
      return;
    }
    if(!a.transition?.player)return;
    const old=a.transition,m=A.motionById(a.motionId);
    if(a.age>m.wind+10)return;
    for(const lag of [7,4]){
      const t=a.age-lag, prev=t<=0, ref=prev?old:a, src=prev?old.player:p;
      const q=prev?src:{...src,x:p.x-lag*p.vx,y:p.y-lag*p.vy,z:Math.max(0,p.z-lag*p.vz)};
      c.save();c.globalAlpha*=(lag===7?.13:.26)*Math.min(1,(m.wind+11-a.age)/6);
      figure(c,q,{...ref,age:prev?Math.max(1,old.age+t):t},A.motionById(ref.motionId),tick-lag,prev?null:join);
      c.restore();
    }
  }
  function draw(c,p,s,project) {
    const a=s.action,kit=kits.get(a?.routeId);
    if(!kit)return;
    const on=maskFor(a.routeId,s.sequence);
    if(!kit.layers.some(f=>on.has(f.id)))return;
    const m=A.motionById(a.motionId), o=A.outcomeById(a.outcomeId);
    const targets=s.targets.filter(t=>a.confirmedTargets?.includes(t.id) && !t.tags?.['tag:invulnerable']).map(project);
    c.save();
    // Keep the old glints, arc and ground ring under the new leading edge.
    if(s.sequence?.id==='rising'){
      const after=Math.max(0,a.age-m.wind-1);
      c.globalAlpha*=.17+.36*Math.max(0,1-after/3);
    }
    kit.draw(c,{x:p.x,y:p.y,z:p.z,dx:a.dx,dy:a.dy,age:a.age,wind:m.wind,active:m.active,
      duration:m.duration,reach:o.hit.reach,enabled:key=>on.has(key),hit:targets.length>0,targets,
      seed:(a.castId*131+17)>>>0,sequence:s.sequence});
    c.restore();
  }
  function accents(c,p,a,sequence){
    const on=maskFor(a?.routeId,sequence);
    if(!on)return;
    if(sequence?.detached){
      A.accents.paint(c,p,a,key=>key!=='light' && on.has(key),sequence);
      return;
    }
    if(sequence?.id==='rising'){
      // The original broad curl opens on contact, clears the knuckles, then
      // leaves a softer light pool. These are draw-only ages on the same cast.
      const start=A.motionById(a.motionId).wind+1, beat=a.age-start;
      const burst={...a,age:start+beat+1.7*Math.max(0,beat)};
      A.accents.paint(c,p,a,key=>key==='light' && on.has(key),sequence);
      A.accents.paint(c,p,burst,key=>key==='mass' && on.has(key),sequence);
      // Only the thinning end of the legacy particle shower remains, as
      // displaced air at contact. Do not put a spark field over the gather.
      if(beat>=0 && beat<4 && on.has('sparks'))
        A.accents.paint(c,p,{...a,age:start+15+1.25*beat},key=>key==='sparks',sequence);
    }else A.accents.paint(c,p,a,key=>on.has(key),sequence);
  }
  A.direction=Object.freeze({layers:id=>rows.get(id),has:(id,key,sequence)=>maskFor(id,sequence)?.has(key),
    reviewFrame,read,apply,space,confirmed,studyPass,accents,camera,echo,draw});
})();
