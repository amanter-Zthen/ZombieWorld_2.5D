// Read the authored vault performance on demand. These labels and comparison
// slots are for motion review only. The street never reads this adapter.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const vocabulary={
    1:{lh:['left-body','punch']},
    2:{rh:['right-uppercut','uppercut'],rf:['right-low-kick','kick']},
    3:{lf:['left-air-kick','kick'],lh:['left-overhand']},
    4:{rh:['right-straight','punch'],rf:['right-step-kick','kick']},
    5:{lf:['left-snap-kick','kick'],lh:['left-hook']},
    6:{rh:['right-uppercut','uppercut']},
    7:{lh:['left-cross','punch'],lf:['left-thrust-kick','kick']}
  };

  // Only fresh diagnostic values enter here. The plan and study stay owned
  // by the sample, including when a revision is being previewed.
  function freeze(value){
    if(value && typeof value==='object'){
      for(const child of Object.values(value))freeze(child);
      Object.freeze(value);
    }
    return value;
  }
  function pose(index,t){
    const {q,native}=A.performance.frame(null,{id:'vault',variant:index,t});
    return {channels:q,body:globalThis.MannequinPoses.solveBody(q,native)};
  }
  // Vault-specific observation, verified against the artist's private cuts
  // in vault-motion-test.cjs. The attacking socket leads in body-space
  // forward reach throughout every active interval, even on a mirrored cast.
  function strike(group,body){
    const [joint,next]=['lh','rh','lf','rf'].sort((a,b)=>body[b].end[1]-body[a].end[1]);
    const label=vocabulary[group]?.[joint];
    if(!label || body[joint].end[1]<=body[next].end[1])
      throw Error('Check vault contact socket for group '+group);
    const [kind,role]=label;
    return {joint,kind,slot:role ? A.motionById('motion.'+role).code : null};
  }
  function inspect(){
    const {plan,study,variantPoses}=A.arts.vault;
    if(variantPoses.length!==study.strides.length)throw Error('Check vault pose and stride counts');
    const rows=[];
    for(const {group,at,until} of plan.contact.zones){
      const prior=rows.at(-1);
      if(prior?.group===group){
        // The forearm and fist are adjacent windows on the same hit ledger.
        if(prior.until+1!==at)throw Error('Check vault contact continuity for group '+group);
        prior.until=until;
        continue;
      }
      const variants=variantPoses.map((_,index)=>{
        const {kind,slot}=strike(group,pose(index,at).body);
        return {index,kind,slot};
      });
      rows.push({group,at,until,variants});
    }
    return freeze(rows);
  }

  // Source ticks are independent of hit stop, input focus and collision.
  // Keep the individual footprint here so an artist can see the change in
  // reach inside group one. Release is the final controlled sample.
  function sample(index,t){
    const {plan,study,variantPoses}=A.arts.vault;
    if(!Number.isInteger(index) || index<0 || index>=variantPoses.length)
      throw new RangeError('Invalid vault variant');
    if(!Number.isInteger(t) || t<0 || t>study.end)throw new RangeError('Invalid vault tick');
    const {channels,body}=pose(index,t);
    const {zones}=plan.contact, zone=zones.find(z=>z.at<=t && t<=z.until);
    const release=A.practice.releaseFrame('vault',study);
    const phase=zone ? 'contact' : t<study.join ? 'opening' : t<study.contact ? 'commit' :
      t<=zones.at(-1).until ? 'transfer' : t<release ? 'recover' : t===release ? 'release' : 'tail';
    const beat=study.beats.findLast(([at])=>at<=t)[1];
    const base=A.sequence.rootAt(study,t), x=A.sequence.strideAt(study,index,t);
    const root={x,z:base.z,offset:x-base.x};
    const active=zone ? strike(zone.group,body) : {joint:null,kind:null,slot:null};
    const window=zone ? {at:zone.at,until:zone.until,anchor:zone.anchor,reach:zone.reach} : null;
    return freeze({index,t,phase,beat,group:zone?.group??null,...active,window,root,channels,body});
  }
  A.vaultMotion=Object.freeze({inspect,sample});
})();
