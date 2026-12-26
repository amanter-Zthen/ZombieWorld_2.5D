// One visual selection per study. No progression, collision, input or replay state.
(() => {
  'use strict';
  const A=globalThis.Arena;
  // Fixed source rectangles in the 800 × 450 rehearsal stage. The drawer
  // and the inline viewer share the same view for the entire performance.
  const standard=Object.freeze({x:290,y:103,width:290,height:188});
  const framing=new Map([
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
  function studyPass(c,p,s,front) {
    const art=A.arts?.[s.sequence?.id];
    if(!art)return;
    const mask=maskFor(art.id,s.sequence);
    if(!mask?.size)return;
    c.save();
    try { art.draw(c,p,s,front,key=>mask.has(key)); }
    finally { c.restore(); }
  }
  const nudge=[2,2,1,0,-1,-1];
  function camera(c,p,a,sequence) {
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
    const targets=s.targets.filter(t=>a.confirmedTargets.includes(t.id)).map(project);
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
    reviewFrame,read,apply,studyPass,accents,camera,echo,draw});
})();
