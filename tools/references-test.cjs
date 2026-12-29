'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const guide=require('./guide.cjs'),refs=require('./references.cjs');
const A=guide.loadArena(),{data,missing}=refs.dataset(A);
assert.deepEqual(missing,[]);
const book=A.references.book(data);
for(const m of data.moves){
  const info=book.lookup(m.id);
  assert(info.cards.length||info.familyCards.length,m.id);
  if(m.status==='approved'&&!info.held)assert(info.own?.fit&&info.own.steps.length>1&&info.own.check,m.id);
  if(m.status==='pending'){
    const cmp=book.comparison(m.id);
    assert(!info.own,m.id);
    if(cmp)for(const id of [...cmp.inputs,cmp.peer].filter(Boolean))
      assert(book.lookup(id).own&&!book.lookup(id).own.archived,m.id+' compared to '+id);
  }
  for(const key of info.upstream)assert(book.lookup(key).downstream.includes(m.id),key+' → '+m.id);
  for(const code of m.direct)assert(book.lookup(code).directUsers.includes(m.id));
}
const combo=book.lookup('vault');
assert.equal(combo.blows.length,7);
assert.equal(combo.blows[3].variants[3].kind,'right-step-kick');
assert(!book.lookup('M-0006').directUsers.includes('vault'));
assert(book.lookup('M-0006').comparisons.includes('vault'));
assert(book.lookup('tidecall').downstream.includes('breaker'));
if(book.lookup('sunfall'))assert(book.lookup('emberwheel').downstream.includes('sunfall'));
const plan=guide.checkPlan(A,guide.example(A,'tide'));
const availablePicks=A.intent.find(row=>row.id==='water').picks.filter(p=>!A.references.held(p.id));
assert.deepEqual(plan.referencePicks,availablePicks);
if(availablePicks.length)assert.equal(plan.referencePicks[0].id,book.ranked('water')[0].id);
const initial=refs.search(A,data,['water']);
for(const id of ['updraft','kiln','geyser','emberstock']){
  const routes=refs.search(A,data,[id]).candidates;
  if(A.references.held(id)){assert(!routes.some(c=>c.id===id));continue}
  const route=routes[0];
  assert.equal(route.id,id);
  assert(route.steps.length&&route.sources.length&&route.check&&route.target);
}
const updraft=guide.checkPlan(A,guide.example(A,'updraft'));
if(A.references.held('kiln'))assert(!updraft.candidates.some(c=>c.id==='kiln'));
else assert.equal(updraft.candidates[0].id,'kiln');
assert(!A.references.candidates('fire',data.cards,data.moves.map(m=>m.id==='geyser'?{...m,status:'candidate'}:m))
  .some(c=>c.id==='geyser'));
assert.equal(plan.candidates[0]?.id,initial.candidates[0]?.id);
if(initial.candidates.length)assert.deepEqual(Array.from(plan.candidates[0].steps),Array.from(initial.candidates[0].steps));
for(const board of A.intent)for(const pick of A.references.picks(board.id)){
  const example=A.references.candidates(board.id,data.cards,data.moves).find(c=>c.id===pick.id);
  assert(example?.sources.length&&example.steps.length>1&&example.check&&example.target,pick.id);
}
for(const code of Object.keys(data.names)){
  const r=refs.search(A,data,[code]).candidates.find(c=>c.id===code);
  if(A.references.held(code))assert.equal(r,undefined,code);
  else assert(r?.sources.some(s=>s.evidence==='frames')&&r.check===data.redraw[code].check,code);
}
const original=A.intent, oldOrder=JSON.stringify([A.artLibrary,A.trials.list()]);
const card=data.cards.find(c=>c.section==='water'&&c.recipe&&c.recipe.id!==initial.picks[0]?.id&&!A.references.held(c.recipe.id));
if(card)try{
  const candidate=card.recipe.id;
  A.intent=original.map(r=>r.id==='water'?{...r,picks:[{id:candidate,focus:'review cue'}]}:r);
  assert.equal(guide.checkPlan(A,guide.example(A,'tide')).referencePicks[0].id,candidate);
  assert.equal(refs.search(A,data,['water']).moves[0].id,candidate);
  assert.equal(book.ranked('water')[0].id,candidate);
  const revised=refs.search(A,data,['water']);
  assert.notEqual(revised.stamp,initial.stamp);
  assert.equal(revised.candidates[0].id,candidate);
  assert.equal(revised.candidates[0].steps[0],card.recipe.steps[0]);
  assert(guide.checkPlan(A,guide.example(A,'tide')).candidates.some(c=>c.id===candidate));
  assert.equal(JSON.stringify([A.artLibrary,A.trials.list()]),oldOrder);
}finally{ A.intent=original; }
const impact=refs.changes(A,data,{}, {'Arena/samples/tide.js':'new','Kinetics/poses.js':'new'});
assert(impact[0].affected.includes('breaker'));
assert(impact[1].affected.includes('tidecall')&&impact[1].comparisons.includes('vault'));
assert.equal(A.references.picks('wind').length,0);
const current=fs.readFileSync(path.resolve(__dirname,'../Arena/ui/reference-data.js'),'utf8').replaceAll('\r\n','\n');
assert(current===refs.compile(data),'Run node tools/references.cjs --write to refresh the drawer after checking changes');
const invalid=structuredClone(data.cards[0]), ids=new Set(invalid.ids);
for(const url of ['file:///temp/private','https://localhost/api','https://127.0.0.1/','https://user:secret@example.org/','javascript:bad()']){
  invalid.sources[0]={url,type:'data',title:'Demo',evidence:'lead'};
  assert.throws(()=>refs.verifyCard(invalid,ids,'fixture'));
}
for(const url of ['Arena/../AGENTS.md','WorkspaceData/Share/Linjiang.html','Arena/ui/Missing.js','Arena/index.HTML']){
  assert(!refs.publicFile(url));
}
assert(refs.scanSamples().some(h=>h.url.includes("Kai'Sa")));
// Exercise actual drawer code without touching the player's game or loading media.
const ctx=vm.createContext({Arena:A});ctx.window=ctx;
vm.runInContext(current,ctx);
vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../Arena/ui/references.js'),'utf8'),ctx);
const host={querySelector(){return panel;}},panel={querySelector(){return results;}},results={};
const ui={escape:s=>String(s).replaceAll('<','&lt;'),tune:(name,f)=>f(host)};
const click=dataset=>panel.onclick({target:{closest:()=>({dataset})}});
const open=id=>ctx.ArenaReferences.open(ui,id);
open('water');
if(initial.candidates.length){
  assert.match(host.innerHTML,/优先参考/);
  assert.match(host.innerHTML,/已采用方案的交集与取舍/);
  if(initial.findings.some(f=>f.title==='两侧展开'))assert.match(host.innerHTML,/两侧展开/);
  assert(host.innerHTML.includes(initial.candidates[0].steps[0]));
  assert(host.innerHTML.includes(initial.candidates[0].sources[0].at));
}
for(const id of Object.keys(data.holds)){
  if(book.lookup(id)){
    open(id);assert.match(host.innerHTML,/暂停引用/);
    assert(!book.lookup(id).own&&!data.findings.some(f=>f.examples.some(e=>e.id===id)));
  }else assert(!data.methods.some(m=>m.id.startsWith(id+'.r')));
}
open('water');
click({ref:'tidecall'});assert.match(host.innerHTML,/掠水卷潮/);
click({return:''});assert.match(host.innerHTML,/水系|水源/);
open('M-0006');assert.match(host.innerHTML,/PE4/);assert.match(host.innerHTML,/错步连环击/);
open('vault');click({variation:'3'});
assert.match(host.innerHTML,/右进步踢/);assert.match(host.innerHTML,/第|首击/);
click({ref:'M-0007'});assert.match(host.innerHTML,/KG18/);
click({return:''});assert.match(host.innerHTML,/右进步踢/);
open();panel.oninput({target:{type:'search',value:'错步连环击'}});
assert.match(results.innerHTML,/data-ref="vault"/);
open('windpunch');
if(!A.references.held('windpunch')){
  assert.match(host.innerHTML,/历史拆解 · 暂停制作/);
  assert(host.innerHTML.includes(book.lookup('windpunch').own.fit));
}
if(book.lookup('budtrap')?.status==='pending'){
  open('budtrap');
  assert.match(host.innerHTML,/待审核 · 设计意图/);
  if(!A.references.held('briarbind')){
    assert.match(host.innerHTML,/入库组成招式/);
    assert(host.innerHTML.includes(book.lookup('briarbind').own.fit));
  }
  assert.match(host.innerHTML,/data-ref="M-0009"/);
  assert.match(host.innerHTML,/data-ref="M-0007"/);
}
for(const id of [...Object.keys(data.names),...data.moves.map(r=>r.id),...Object.keys(data.sections)]){
  open(id);
  assert(!host.innerHTML.includes('undefined'),'Missing reference fields in '+id);
}
console.log('References OK',data.cards.length,'cards,',data.moves.length,'moves,',Object.keys(data.names).length,'redraw briefs');
