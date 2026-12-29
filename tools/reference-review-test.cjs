'use strict';
const assert=require('node:assert/strict');
const h=require('./reference-review.cjs'),refs=require('./references.cjs'),guide=require('./guide.cjs');
const A=guide.loadArena(),live=h.store(),{data}=refs.dataset(A,live);
const fireOnly=h.cohort(A,'fire','single');
const singlesAt=(area,tier)=>new Set(A.skillLibrary.abilities.filter(m=>
  m.tier===tier&&A.references.discipline(m.element)===area&&!A.references.held(m.id)).map(m=>m.ownerId)).size;
assert.equal(fireOnly.tiers.find(t=>t.tier===2).total,singlesAt('fire',2));
assert(h.cohort(A,'all','single',2).total>=fireOnly.tiers.find(t=>t.tier===2).total);
assert.equal(h.directions('skill','fire','single',2).some(r=>r.kind==='combo'||r.tier===3),false);
assert(h.directions('skill','fire','combo',3).some(r=>r.kind==='combo'));
for(const role of Object.keys(require('../workspaces.json').tasks)){
  const t=guide.role(role);
  assert(t.requires.includes(t.workflow.entry),role);
  assert.equal(t.workflow.version,h.version);
}
const example={...h.template('field','crossing',{history:[]}),topic:'Crossing',basis:'retained',
  ids:['crossing-A'],target:'Field/README.md',at:'gate',note:'Anchor to the sidewalk.',
  result:'Try each facing.',limits:'Only on level ground.',steps:['Locate edge','Check both sides'],
  sources:[{title:'Field source',type:'local',evidence:'inspected',url:'Field/README.md',at:'gate'}],
  files:{'Field/README.md':'ea00000000000000'}};
const hash=file=>example.files[file];
const rows={'field.crossing.r1':example};
const first=h.assemble(rows,hash);
const observed={...example,work:'street',features:['anchor',['veil','omit','Leave the corner open.']]};
const adopted=h.assemble({'field.crossing.r1':observed},hash);
assert.equal(h.brief('field',adopted).findings[0].support,1);
assert.equal(h.brief('field',h.assemble({'field.crossing.r1':{...observed,basis:'tested'}},hash)).findings.length,0);
const fire=h.workset('fire',A,live,h.sectionCards('fire'));
assert.equal(fire.some(r=>r.id==='updraft'&&r.kind==='combo'&&r.tier===3),!A.references.held('updraft'));
assert.equal(fire.some(r=>r.id==='kiln'&&r.kind==='single'&&r.tier===2),!A.references.held('kiln'));
const past=structuredClone(h.sectionCards('fire'));
past.find(c=>c.recipe?.id==='kiln').recipe.revision+=1;
assert(!h.workset('fire',A,live,past).some(r=>r.id==='kiln'));
const sample=fire.length?fire:[{id:'fixture-base',family:'fixture-base',area:'fire',features:['fixture feature']}];
const baseline=h.distribution('fire',sample);
const branch=sample.find(w=>w.id==='cindercoat')||sample[0];
assert.deepEqual(h.distribution('fire',[...sample,branch]).map(f=>f.share),baseline.map(f=>f.share));
const next=h.distribution('fire',[...sample,{...branch,id:'fixture',family:'extra',features:['fixture-only']}]);
assert.equal(next.find(f=>f.title==='fixture-only').support,1);
assert.equal(next[0].total,baseline[0].total+1);
assert(next[0].share<baseline[0].share);
assert.equal(h.cohort(A,'water','single',2).tiers[0].total,singlesAt('water',2));
const priorWater=h.scopeVersion('water'),priorStory=h.scopeVersion('story'),previous=h.flow.guidance.story;
try{
  h.flow.guidance.story+=' updated';
  assert.notEqual(h.scopeVersion('story'),priorStory);
  assert.equal(h.scopeVersion('water'),priorWater);
}finally{h.flow.guidance.story=previous}
assert.equal(first.current[0].basis,'retained');
assert.equal(h.brief('world',first).candidates[0].steps.length,2);
assert.equal(h.brief('story',first).candidates.length,0);
const second={...example,revision:2,basis:'issue',result:'A changed slope breaks the second step.'};
const problem=h.assemble({...rows,'field.crossing.r2':second},hash);
assert.equal(problem.current.length,0);
assert.equal(problem.watch[0].previous,'field.crossing.r1');
assert.equal(h.brief('field',problem).candidates.length,0);
const fixed={...example,revision:3,basis:'creator',note:'Use the landing edge.',result:'Checked the corrected path.'};
Object.assign(rows,{'field.crossing.r2':second,'field.crossing.r3':fixed});
const index=h.assemble(rows,hash),retired=h.assemble({...rows,'field.crossing.r4':{...fixed,revision:4,basis:'retired'}},hash);
assert.deepEqual(index.current.map(r=>r.id),['field.crossing.r3']);
assert.equal(index.current[0].previous,'field.crossing.r2');
assert.notEqual(h.brief('world',first).stamp,h.brief('world',index).stamp);
assert.equal(retired.current.length,0);
assert.equal(retired.retired.length,1);
assert.equal(h.trace('Field/README.md',index,A,data).history.length,3);
assert.equal(h.assemble(rows,()=>null).watch.length,1);
assert.equal(h.assemble(rows,()=>null).current.length,0);
assert.equal(h.assemble({'field.crossing.r1':{...example,workflow:'0000000000000000'}},hash).watch.length,1);
assert.throws(()=>h.assemble({'field.crossing.r2':second},hash),/Revision gap/);
for(const bad of [{target:''},{at:''},{sources:[]},{note:''},{steps:[]},{basis:'approved'}])
  assert.throws(()=>h.assemble({'field.crossing.r1':{...example,...bad}},hash));
const t=h.trace('tidecall',live,A,data);
assert(t.affected.includes('breaker')&&t.destinations.some(d=>d.id==='tidecall'));
assert(h.trace('M-0006',live,A,data).comparisons.includes('vault'));
const water=refs.search(A,data,['water']),fireBrief=refs.search(A,data,['fire']);
const old=A.intent;
try{
  A.intent=old.map(b=>b.id==='water'?{...b,picks:b.picks.map(p=>({...p,focus:p.focus+' · test'}))}:b);
  assert.notEqual(water.stamp,refs.search(A,data,['water']).stamp);
  assert.equal(fireBrief.stamp,refs.search(A,data,['fire']).stamp);
}finally{A.intent=old}
console.log('Reference workflow passed role routing, changes, reuse, correction, retirement and source tracing.');
