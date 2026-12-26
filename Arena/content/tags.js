// Arena target traits. This list owns both the controls and the spawn defaults.
(() => {
  'use strict';
  const A = globalThis.Arena = globalThis.Arena || {};

  A.tags = [
    {id:'tag:armored', name:'护甲', default:0, description:'目标穿戴护甲或具有坚硬外壳，材质另行标记。'},
    {id:'tag:metal', name:'金属', default:0, description:'目标带有金属构件，可与护甲同时开启。'},
    {id:'tag:human', name:'人类', default:0, player:1, description:'将目标标记为人类，用于区分目标身份。'},
    {id:'tag:training', name:'训练', default:0, target:1, description:'供练习接触与击退使用，命中不计熟练度。'},
    {id:'tag:invulnerable', name:'无敌', default:0, description:'用于检验免疫判定，命中不计熟练度。'},
    {id:'tag:boss', name:'首领', default:0, description:'将目标标记为首领，护甲与无敌仍需单独设置。'}
  ];
  const seen = new Set();
  for (const tag of A.tags) {
    if (!/^tag:[a-z][a-z0-9-]*$/.test(tag.id) || seen.has(tag.id) ||
        ![tag.default, tag.player ?? tag.default, tag.target ?? tag.default].every(v => v === 0 || v === 1))
      throw new Error('标签标识或默认值有误 · ' + tag.id);
    seen.add(tag.id);
  }
})();
