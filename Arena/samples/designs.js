// Art direction for the current studies. See Story/GameSystems/战斗与成长体系.md
// §§1.2, 3.1, 6.2. The creator groups A/C under wind and B under earth.
// The tiers and proposed inputs describe the rehearsal. The street keeps
// its original slots, outcomes, permissions and replay identities.
(() => {
  'use strict';
  const A=globalThis.Arena;
  const studies=new Map([
    ['rising',{
      elements:['E-06'], proposal:['BP-DASH','E-06','BP-JUMP'],
      visualTier:4,structureTier:4,family:'回旋上升',intent:'贴身挑空',shape:'螺旋上冲',
      situation:'对手顶住了我的冲势，我想从下方把他挑起来。',
      idea:'冲到身前，双方顶住一拍。掌心聚风，拧腰把气流带到身后。蹬地打出上勾拳，风从下方卷起对手，越过头顶后分股散开。',
      distinction:'「掌中孕风」暂估 K3–K4。单练时跨步把风球掷向远处的目标。接上跳跃，风球就在身前展开，沿拳路向上冲。',
      scale:'主创暂定 K4。风势从掌心扩到两人周围，挑空后很快散去。',
      misread:'看掌心这股风怎样绕过肩背、掠过靶心，再向上翻卷。气流之间留出空隙，看清人和靶子。',
      question:'关掉镜头和碎光，还能看出哪股风把对手托起来了吗？'
    }],
    ['falling',{
      elements:['E-05'], proposal:['BP-JUMP','BP-DASH','E-05'],
      visualTier:3,structureTier:3,family:'重压震地',intent:'落点破围',shape:'岩层翻起',
      situation:'敌人挤成一团，我想落进人群，给自己震出一块空地。',
      idea:'蹬地前扑，在空中收膝引臂，双手砸地。肩先承力，重心随后沉下。路面从落点向外断开，石板翻飞，落下时又扬起一层尘。',
      distinction:'从起跳到着地走一条抛物线。落地前看人，触地后看脚下。',
      scale:'空中变招按 K3 设计。落点的岩层翻起时，分量接近 K4。',
      misread:'用灰褐岩面、断层和沉重的落石表现土石。裂缝泛红容易像熔岩。',
      question:'只开主层，能看出近处先裂、远处后翻，石块落回地面时还有多重吗？'
    }],
    ['drive',{
      elements:['E-06'], proposal:['BP-DASH','E-06'],
      visualTier:3,structureTier:2,family:'直线风压',intent:'贴身抢位',shape:'分流破风',
      situation:'对手刚露出空隙，我想抢进一拳之内，站稳了打穿他的架势。',
      idea:'冲近扎步，后脚蹬地，先转胯再送肩。拳面顶住人偶，手臂继续伸展，把风从人偶两侧挤出去。',
      distinction:'A 借起跳把人挑空。C 贴地出拳，风越过人偶后还在向前走。',
      scale:'两步短连按 K2 设计。上股风翻过肩头，下股风贴地追上，观感约 K3。',
      misread:'浅绿标出风头，白色细流沿风路追上去。收拳时，远端的风卷才散开。',
      question:'只留主效，能看出两股风先后越过人偶吗？'
    }]
  ]);
  const names=new Map(A.tierGuide.disciplines.map(d=>[d.storyId,d.name]));
  for(const ability of A.catalog.abilities)if(ability.kind==='body')names.set(ability.storyId,ability.name);
  const label=id=>names.get(id)||id;
  for(const [id,row] of studies) {
    row.id=id;
    row.status='sample';row.approved=false;
    Object.freeze(row.elements);Object.freeze(row.proposal);
    Object.freeze(row);
  }
  // Unclassified recipes inherit their actual elemental inputs. A repeated
  // invocation of one element still counts as a single element.
  function describe(route) {
    const abilities=route.path.map(id=>A.catalog.abilities.find(a=>a.id===id));
    if(abilities.some(a=>!a))return null;
    const installed=[...new Set(abilities.filter(a=>a.kind==='element').map(a=>a.storyId))];
    const pillars=abilities.filter(a=>a.kind==='body').map(a=>a.storyId);
    const brief=route.extension?undefined:studies.get(route.id);
    const elements=brief?.elements||installed;
    const axis=elements.length?elements:['E-08'];
    return {id:route.id,order:abilities.map(a=>a.name),pillars,installed,elements,names:axis.map(label),axis,
      proposal:brief?.proposal.map(label),brief};
  }
  function atTier(storyId,tier) {
    return [...studies.values()].filter(row=>row.visualTier===tier && row.elements.includes(storyId));
  }
  A.designs=Object.freeze({describe,atTier,byId:id=>studies.get(id),label});
})();
