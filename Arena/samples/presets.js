// Exploratory preset data only. The rule values are sourced from the same
// trial routes that the simulation resolves. Applying a preset is explicit.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const need=id=>A.catalog.routes.find(r=>r.id===id).requirements;
  function trial(id) {
    const {tier,awakened,story,proficiency}=need(id);
    return {tier,awakened,story,proficiency};
  }
  A.presets={
    kits:[
      {id:'body',name:'基础体术',slots:['dash','attack','jump'],description:'位移、攻击、跳跃，每种体术占用一个键位。'},
      {id:'fire',name:'火系双连（测试）',slots:['dash','attack','fire'],description:'以火焰替换跳跃，供两条三键连招试用。'},
      {id:'blaze',name:'灼炎斩',slots:['dash','attack','fire'],description:'K2 · 按 3 横斩成阵，5 秒内按 2 普攻命中引剑灼烧。再按 3 斜劈，余剑齐射的目标按剑数结算已有灼烧。零剑仍可斜劈，保留原灼烧。'},
      {id:'wheel',name:'赤焰坠轮',slots:['dash','attack','fire'],description:'K3 · 按 3 举起高速旋涡，火轮逐渐扩大，持续吸附周围人偶。落地时冲击波震退目标，留下 3 秒火场。'}
    ],
    rules:[
      {id:'awakened',name:'一阶觉醒',routeId:'drive',patch:trial('drive'),description:'试算达到短连条件后的两类体术衔接。'},
      {id:'breakthrough',name:'二阶突破',routeId:'breakthrough',patch:trial('breakthrough'),description:'试算熟练度达到进阶门槛后的招式替换。'},
      {id:'fire',name:'二阶控火',routeId:'ember',patch:{...trial('ember'),fire:true,proficiency:100,mastery:100},
        description:'模拟取得火系并提高熟练度和精通度。实际配招仍由战力分配决定。'}
    ]
  };

  // Each comparison changes the loadout. The three combat inputs and the
  // recorded input order remain the same for keyboard, touch and replay.
  A.fireTrials = [
    {id:'spray',key:'Z',type:'单招'},
    {id:'ember',key:'X',type:'连招'},
    {id:'blaze',key:'C',type:'二段'},
    {id:'wheel',key:'V',type:'单招'}
  ].map(row=>{
    const route=A.catalog.routes.find(r=>r.id===row.id);
    const move=A.catalog.outcomes.find(o=>o.id===row.id);
    return {...row,name:move.name,tier:route?.requirements.tier ?? move.hit.tier ?? 1,
      path:route ? [...route.path] : ['fire']};
  });
  const singles=A.catalog.abilities.find(a=>a.id==='fire').outcomes;
  A.fireWeights = id => Object.fromEntries(singles.map(o=>[o,o===(id==='ember'?'spray':id)?100:0]));
  A.equippedFire = c => {
    if (!c.slots.includes('fire')) return null;
    const active=singles.filter(id=>c.weights[id]>0);
    if (active.length!==1) return null;
    if (active[0]==='spray' && (c.mode==='free' || c.fireChoice==='ember') && A.gate(c,'ember').ok) return 'ember';
    return active[0];
  };
  // A live switch operates on the existing fire key. The comparison presets
  // below are complete kits, used only at launch or on explicit kit selection.
  A.fireSelection = (c,id) => {
    if (!A.fireTrials.some(row=>row.id===id)) throw new RangeError('未知火系试招');
    if (!c.slots.includes('fire')) return {reason:'请先装配火焰'};
    if (id==='ember') {
      if (!c.slots.includes('attack')) return {reason:'焰弧横扫需装备攻击键'};
      if (!A.weightTotal(c,'attack')) return {reason:'请先启用攻击键的招式'};
    }
    const patch=c.mode==='growth' ? {fireChoice:id} : {...(c.guided?{fireChoice:id}:{}),weights:A.fireWeights(id)};
    if (c.mode==='free' && (id==='ember' || id==='spray')) patch.routes={ember:id==='ember'};
    const gate=A.gate(A.settings(c,patch),id);
    return gate.ok ? {patch} : {reason:gate.reasons.join('，')};
  };
  A.fireTrial = (id,fixedPunch=false) => {
    if (!A.fireTrials.some(row=>row.id===id)) throw new RangeError('未知火系试招');
    const {slots} = A.presets.kits.find(kit => kit.id === 'blaze');
    const routes = Object.fromEntries(A.catalog.routes
      .filter(r => r.path.every(id => slots.includes(id))).map(r => [r.id, id==='ember' && r.id==='ember']));
    const weights = A.fireWeights(id);
    for (const a of A.catalog.abilities) if (a.kind === 'body' && slots.includes(a.id))
      for (const id of a.outcomes) weights[id] = A.catalog.policy.weights[id];
    if (fixedPunch) Object.assign(weights,{punch:100,kick:0,sweep:0});
    return {slots:[...slots], weights, routes};
  };
  A.blazeTrial = fixedPunch => A.fireTrial('blaze',fixedPunch);
  // This shared setup is applied once, before the first input. The front
  // target supports all three punches. The flanks and rear target stay clear
  // of the cuts while remaining inside the wheel's attraction radius.
  A.prepareFireTrial = game => {
    const s=game.state;
    if (s.mapId!=='city-07' || s.player.x!==360 || s.player.y!==232 || s.clock || s.replaying) return false;
    const placements=[['near',387,261,394],['center',470,232,532]];
    const targets=placements.map(([id,x,y])=>s.targets.find(t=>t.placementId===id && t.x===x && t.y===y));
    if (!targets.every(Boolean) || !placements.every(([,,,x])=>A.canPlace(s,x,s.player.y))) return false;
    for (const [i,dummy] of targets.entries()) {
      if (game.place(placements[i][3],s.player.y,dummy.tags)) game.remove(dummy.id);
    }
    game.reset({keepTargets:true});
    return true;
  };
})();
