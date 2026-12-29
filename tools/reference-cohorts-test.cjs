'use strict';
const assert=require('node:assert/strict');
const {compare,format}=require('./reference-cohorts.cjs');
const {distribution}=require('./reference-review.cjs');

// Synthetic observations only. A second description or a related branch
// must not turn a lone owner into evidence from two independent families.
const work=(id,family,kind,tier,features,area='fire')=>
  ({id,family,kind,tier,features,area,title:id,revision:1,note:'fixture'});
const start=work('a','alpha','single',1,['core','edge',['trail','add','show the path']]);
const works=[
  start,{...start},
  work('a2','alpha','single',3,['core','edge',['trail','reduce','clear the exit']]),
  work('a3','alpha','branch',3,['core',['edge','omit','clear the hand']]),
  work('b','beta','single',3,[['core','keep','retain the source'],'burst']),
  work('c','gamma','combo',5,['burst',['edge','add','mark impact']]),
  work('d','delta','single',null,['echo']),
  work('e','extra','single',2,[]),
  work('w','water','single',2,['edge'],'water')
];
const snapshot=JSON.stringify(works);
const report=filter=>compare(works,{area:'fire',...filter},distribution);
const singles=report({kind:'single'});
assert.equal(singles.total,3);
assert.equal(singles.unranked,1);
assert.deepEqual(singles.tiers.map(t=>[t.tier,t.total]),[[1,1],[2,0],[3,2],[4,0],[5,0]]);
assert.deepEqual(singles.common.map(f=>[f.title,f.support,f.unreported]),[['core',2,1]]);
assert.deepEqual(singles.changes.map(c=>[c.id,c.tier,c.title,c.change,c.why]),[
  ['a',1,'trail','add','show the path'],['a2',3,'trail','reduce','clear the exit']
]);
const summary=format(singles);
for(const s of ['单招','K1 · 单一来源','K2 · 暂无记录','K3 · 2 组','未标阶位','echo','clear the exit'])
  assert(summary.includes(s),s);
assert.doesNotMatch(summary,/mark impact|clear the hand/);

const all=report({});
assert.equal(all.total,4);
assert.equal(all.tiers[2].total,2);
const edge=all.tiers[2].findings.find(f=>f.title==='edge');
assert.deepEqual([edge.support,edge.exceptions,edge.unreported],[1,1,1]);
assert.deepEqual(all.changes.map(c=>c.change),['add','reduce','omit','add']);
assert.equal(report({kind:'branch'}).changes[0].why,'clear the hand');
const combos=report({kind:'combo',tier:5});
assert.deepEqual(combos.tiers.map(t=>t.tier),[5]);
assert.equal(combos.total,1);
assert.equal(combos.common.length,0);
assert.equal(combos.changes[0].id,'c');
const missing=report({kind:'single',tier:2});
assert.deepEqual(missing.tiers,[{tier:2,total:0,findings:[]}]);
assert.equal(missing.unranked,0);
assert.deepEqual(missing.changes,[]);
assert.doesNotMatch(format(missing),/K[1345]/);
assert.throws(()=>report({tier:0}),/tier/);
assert.throws(()=>report({tier:6}),/tier/);
assert.deepEqual(JSON.parse(JSON.stringify(all)),all);
assert.equal(JSON.stringify(works),snapshot);
console.log('reference-cohorts OK');
