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
      {id:'fire',name:'火系双连（测试）',slots:['dash','attack','fire'],description:'以火焰替换跳跃，供两条三键连招试用。'}
    ],
    rules:[
      {id:'awakened',name:'一阶觉醒',routeId:'drive',patch:trial('drive'),description:'试算达到短连条件后的两类体术衔接。'},
      {id:'breakthrough',name:'二阶突破',routeId:'breakthrough',patch:trial('breakthrough'),description:'试算熟练度达到进阶门槛后的招式替换。'},
      {id:'fire',name:'二阶控火',routeId:'ember',patch:{...trial('ember'),fire:true,proficiency:100,mastery:100},
        description:'模拟取得火系并提高熟练度和精通度。实际配招仍由战力分配决定。'}
    ]
  };
})();
