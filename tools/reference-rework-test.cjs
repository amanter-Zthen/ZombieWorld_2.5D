'use strict';
const assert=require('node:assert/strict');
const guide=require('./guide.cjs'),refs=require('./references.cjs');
const review=require('./reference-review.cjs'),cycle=require('./reference-rework.cjs');
const A=guide.loadArena(),index=review.store(),lib=A.skillLibrary,owners=A.artLibrary;
// Isolate lifecycle probes from any real in-progress work.
A.referenceReview.holds={};
A.artLibrary=owners.map(m=>({...m,pendingRevision:false}));
A.revisions=[];
const base=refs.dataset(A,index).data,cards=structuredClone(base.cards);
const work=area=>review.workset(area,A,index,cards);
const update=(op,scope,id)=>A.referenceReview.holds=cycle.update(A,cards,op,scope,id,'Fixture');
const revision=(id,n)=>{
  const wrap=r=>r?.id===id?{...r,acceptedRevision:n}:r;
  A.skillLibrary={...lib,ability:k=>wrap(lib.ability(k)),combo:k=>wrap(lib.combo(k)),
    abilities:lib.abilities.map(wrap),combos:lib.combos.map(wrap)};
};
const before=JSON.stringify([A.artLibrary,A.trials.list(),A.skillLibrary.abilities,A.skillLibrary.combos]);
const redraw=structuredClone(base.redraw);
const motion=op=>A.referenceReview.holds=cycle.update(A,cards,op,'motion','M-0006','Retest push-off',{redraw});
motion('begin');
assert(A.references.book(base).lookup('M-0006').held);
assert(!refs.search(A,refs.dataset(A,index).data,['M-0006']).candidates.some(c=>c.id==='M-0006'));
assert(review.active(A,index).watch.some(r=>r.ids.includes('M-0006')));
assert.throws(()=>motion('return'),/fresh analysis/);
redraw['M-0006'].check+=' Reviewed support foot.';
motion('return');
assert(!A.references.held('M-0006'));
// A non-Arena topic uses its own finding revisions and role routes.
const note={...review.template('field','crossing',{history:[]}),topic:'Landing',basis:'retained',
  target:'Field/README.md',at:'test',result:'initial',limits:'example',note:'foot contact',
  sources:[{title:'Source',url:'Field/README.md',type:'local',at:'gate',evidence:'inspected'}],
  steps:['Place','Check'],features:['support'],files:{'Field/README.md':'0000000000000000'}};
const prior={'field.crossing.r1':note};
const fixture=records=>review.assemble(records,()=>note.files[note.target]);
const topic=(op,records)=>A.referenceReview.holds=cycle.update(A,cards,op,'topic','field.crossing','Retest',{index:fixture(records)});
topic('begin',prior);
const view=records=>review.brief('world',review.active(A,fixture(records)));
assert.equal(view(prior).findings.length,0);
assert.equal(view(prior).watch.length,1);
assert.throws(()=>topic('return',prior),/reassessed/);
const later={...prior,'field.crossing.r2':{...note,revision:2,result:'tested in both directions'}};
assert.equal(view(later).candidates.length,0);
topic('return',later);
assert.equal(view(later).candidates[0].check,'tested in both directions');
assert.equal(view(later).findings[0].support,1);
const all=review.overview(A,A.tierGuide.disciplines.map(d=>d.id),index);
assert.equal(all.reduce((n,s)=>n+s.branches,0),lib.abilities.length+lib.combos.length);
assert.deepEqual(all.flatMap(s=>s.missingBranches),[]);
assert(!review.cohort(A,'all').tiers.some(t=>t.findings.some(f=>f.examples.some(e=>e.id==='windpunch'))));
assert(review.cohort(A,'wind').tiers.some(t=>t.findings.some(f=>f.examples.some(e=>e.id==='windpunch'))));
const short=review.coverage(A,'metal',work('metal').filter(r=>r.id!=='metalstrike'));
assert.deepEqual(Array.from(short.missingBranches),['metalstrike']);
assert.equal(short.missing.length,0);
// The same ID can be the headline and an owner. Only the requested scope leaves.
update('begin','branch','metal');
assert(!work('metal').some(r=>r.id==='metal'));
assert(work('metal').some(r=>r.id==='metalstrike'));
assert.throws(()=>update('begin','family','metal'),/already withdrawn/);
assert.throws(()=>update('return','branch','metal'),/fresh analysis/);
update('cancel','branch','metal');
update('begin','family','metal');
assert.deepEqual(Object.keys(A.referenceReview.holds).sort(),['metal','metalcut','metalform','metalstrike']);
assert(!work('metal').some(r=>r.family==='metal'));
assert(work('metal').some(r=>r.id==='lance'));
update('cancel','family','metal');
// Legacy family admission excludes all owned branches, even an omitted
// finisher. A borrowed ability is owned by a different family.
for(const m of A.artLibrary)m.pendingRevision=['falling','wake'].includes(m.id);
assert(A.references.held('quake')&&A.references.held('falling')&&A.references.held('wake'));
assert(!A.references.held('tidecall'));
for(const m of A.artLibrary)m.pendingRevision=false;
let inspected=0;
A.revisions=['tidecall','metalstrike'].map((id,i)=>({id:'test-'+id,revises:id,ready:1-i,change(){inspected++}}));
assert(!A.references.held('metalstrike'));
assert(A.references.held('tidecall'));
assert(!A.references.held('tide'));
assert.equal(inspected,0);
assert(!A.references.picks('water').some(p=>p.id==='tidecall'));
assert.throws(()=>update('begin','branch','unknown'),/Unknown accepted/);
update('sync');
assert.throws(()=>update('cancel','branch','tidecall'),/pending/);
A.revisions=[];
assert(A.references.held('tidecall'),'Removing a draft cannot silently restore a teaching example');
const isolated=refs.dataset(A,index),book=A.references.book(isolated.data);
assert.deepEqual(isolated.missing,[]);
assert(!book.lookup('tidecall').own&&book.lookup('tidecall').cards.length);
assert(book.lookup('tide').own&&book.lookup('tidecall').downstream.includes('breaker'));
assert(!book.comparison('breaker').inputs.includes('tidecall'));
assert(!isolated.data.findings.some(f=>f.examples.some(e=>e.id==='tidecall')));
assert(isolated.data.watch.some(r=>r.ids.includes('tidecall')));
assert(!isolated.data.methods.some(r=>r.ids.includes('tidecall')));
assert(!refs.search(A,isolated.data,['water']).candidates.some(r=>r.id==='tidecall'));
const plan=guide.checkPlan(A,guide.example(A,'tide'));
assert(plan.ok&&!plan.candidates.some(r=>r.id==='tidecall')&&plan.warnings.some(w=>w.includes('tidecall')));
assert(!guide.intent(A,['water']).flatMap(r=>r.picks||[]).some(r=>r.id==='tidecall'));
assert.equal(JSON.stringify([A.artLibrary,A.trials.list(),A.skillLibrary.abilities,A.skillLibrary.combos]),before);
// A projected zero overrides an inherited positive revision. A positive
// override on a zero-revision owner also retires the original evidence.
const entry=cards.find(c=>c.recipe?.id==='tidecall').recipe;
revision('tidecall',0);
assert.throws(()=>update('return','branch','tidecall'),/matching accepted/);
assert.throws(()=>update('cancel','branch','tidecall'),/matching accepted/);
entry.revision=0;
assert.throws(()=>update('return','branch','tidecall'),/fresh analysis/);
entry.features=['Rechecked crest'];
entry.fit='Rechecked application';
A.referenceReview.versions.tidecall=0;
assert(!work('water').some(r=>r.id==='tidecall'));
update('return','branch','tidecall');
const revised=review.distribution('water',work('water'));
assert.equal(revised.find(f=>f.title==='Rechecked crest').support,1);
assert.equal(revised.flatMap(f=>f.examples).filter(e=>e.id==='tidecall').length,1);
assert.equal(revised[0].total,new Set(work('water').map(r=>r.family)).size);
assert(A.references.picks('water').some(p=>p.id==='tidecall'));
assert.equal(A.references.book({...base,cards}).lookup('tidecall').own.fit,entry.fit);
assert.throws(()=>update('return','branch','tidecall'),/no open hold/);
revision('metalcut',1);
assert(!work('metal').some(r=>r.id==='metalcut'));
assert(work('metal').some(r=>r.id==='metalform'));
assert(!A.references.book(base).lookup('metalcut').own);
console.log('Reference rework passed scoped withdrawal, linked findings, stale branches, fresh return and cancellation.');
